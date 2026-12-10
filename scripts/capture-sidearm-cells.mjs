// Capture (2026-12-10, a sidearm takes two bag cells and sits in a two-cell frame): 80 a runner's Gear tab with two sidearms side by
// side and a rifle below; 81 another with a sidearm, a rifle and a trauma kit; 82 the Armoury's carried rows; 83 the Shop's sidearms;
// each at 390 and 360 wide, checked for sideways overflow and page errors.
// Run: node scripts/capture-sidearm-cells.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { buyGear, equip } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let s = createNewGame({ seed: 3 });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 60000;
for (const t of ['pistol', 'pistol', 'rifle', 'pistol', 'rifle', 'medkit']) s = buyGear(s, t, 'verified');
const [p1, p2, r1, p3, r2, kit] = s.stash;
const [a, b] = s.crew;
for (const [it, op] of [[p1, a], [p2, a], [r1, a], [p3, b], [r2, b], [kit, b]]) s = equip(s, it.uid, op.id);

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
const problems = [];
try {
  for (const w of [390, 360]) {
    const p = await br.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await p.goto('http://localhost:5199/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(600);
    const tap = (sel) => p.locator(sel).filter({ visible: true }).first().click();
    const armoury = async () => {
      await tap('[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(300);
      await tap('[data-action="tong-tab"][data-id="armoury"]'); await p.waitForTimeout(400);
      await tap('[data-action="armoury-tab"][data-id="carried"]'); await p.waitForTimeout(400);
    };
    const openGear = async (id) => {
      await armoury();
      await tap(`[data-action="open-op"][data-id="${id}"]`); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('.bag')?.scrollIntoView({ block: 'center' }));
    };
    await armoury();
    await p.evaluate(() => document.querySelector('.gearrow, .carried, [data-action="open-op"]')?.scrollIntoView({ block: 'center' }));
    await p.screenshot({ path: `${out}/82-armoury-carried-${w}.png` });
    await openGear(a.id); await p.screenshot({ path: `${out}/80-bag-two-sidearms-${w}.png` });
    await openGear(b.id); await p.screenshot({ path: `${out}/81-bag-sidearm-rifle-kit-${w}.png` });
    await armoury();
    await tap('[data-action="armoury-tab"][data-id="shop"]'); await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll('h3.tx-grp, h3.gear__slot')].find((h) => /sidearms/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/83-shop-sidearms-${w}.png` });
    const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (scroll > 0) problems.push(`${w} overflow ${scroll}`);
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await br.close();
  process.kill(-srv.pid);
}
