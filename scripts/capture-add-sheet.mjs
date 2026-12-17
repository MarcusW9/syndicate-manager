// Capture (2026-12-16, owner: "ghost kit is too big, trauma kit too"; "gun should be centered in the container"): the sheet an empty
// bag cell opens, with a rifle, an assault rifle, sidearms, a ghost kit and a trauma kit in the stash, and the Shop's kits,
// each at 390 and 360 wide and on a desktop, checked for sideways overflow and page errors.
// Run: node scripts/capture-add-sheet.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { buyGear, equip } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let s = createNewGame({ seed: 3 });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 90000;
for (const t of ['rifle', 'pistol', 'picks', 'pistol', 'medkit', 'assault']) s = buyGear(s, t, 'verified');
const a = s.crew[0];
s = buyGear(s, 'medkit', 'standard');
s = equip(s, s.stash.at(-1).uid, a.id); // carrying something puts her on the Carried tab

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
const problems = [];
try {
  for (const w of [390, 360, 1280]) {
    const p = await br.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await p.goto('http://localhost:5198/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(600);
    const tap = (sel) => p.locator(sel).filter({ visible: true }).first().click();
    await tap('[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(300);
    await tap('[data-action="tong-tab"][data-id="armoury"]'); await p.waitForTimeout(400);
    await tap('[data-action="armoury-tab"][data-id="carried"]'); await p.waitForTimeout(400);
    await tap(`[data-action="open-op"][data-id="${a.id}"]`); await p.waitForTimeout(500);
    await tap('[data-action="bag-cell"]:not([disabled])'); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.sheet .gearlist')?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/90-add-sheet-${w}.png` });
    const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (scroll > 0) problems.push(`${w} overflow ${scroll}`);
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await br.close();
  process.kill(-srv.pid);
}
