// Capture (2026-12-10, the two rifles): the Shop's "This week's rifles" shelf with long and assault rifles, the stash's Rifles group,
// a rifle's sheet, and a runner carrying one (two bag cells) beside a long rifle (three). Checks each at 360 and 390 wide for
// sideways overflow. Run: node scripts/capture-rifles.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;
const op = s.crew[0];
op.gear = { armour: makeItem(s, 'vest', 'standard'), implants: [], bag: [{ item: makeItem(s, 'assault', 'verified'), x: 0, y: 0 }, { item: makeItem(s, 'rifle', 'standard'), x: 0, y: 1 }] };
Object.assign(op.stats, { marksmanship: 12, cool: 9 });
s.stash = [makeItem(s, 'assault', 'standard'), makeItem(s, 'rifle', 'verified'), makeItem(s, 'assault', 'verified')];

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5197/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
const tap = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();
const problems = [];
const audit = async (p, label, w) => {
  const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`${w}px ${label}: page overflow ${scroll}px`);
  if (scroll > 0) problems.push(`${w} ${label}`);
};
try {
  for (const w of [390, 360]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => { console.error('page error', e.message); problems.push(e.message); });
    await load(p, s);
    await tap(p, '[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(300);
    await tap(p, '[data-action="tong-tab"][data-id="armoury"]'); await p.waitForTimeout(400);
    await tap(p, '[data-action="armoury-tab"][data-id="shop"]'); await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll('h3.gear__slot')].find((h) => /rifles/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/60-shop-rifles-${w}.png` });
    await audit(p, 'the shop\'s rifles', w);
    await tap(p, '[data-action="armoury-tab"][data-id="stash"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/61-stash-rifles-${w}.png` });
    await audit(p, 'the stash with rifles', w);
    await p.locator('.stashrow').filter({ visible: true }).first().click(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/62-rifle-sheet-${w}.png` });
    await audit(p, 'a rifle\'s sheet', w);
    await tap(p, '.sheet__x[data-action="stash-close"]'); await p.waitForTimeout(300);
    await tap(p, '[data-action="armoury-tab"][data-id="carried"]'); await p.waitForTimeout(300);
    await tap(p, `[data-action="open-op"][data-tab="gear"][data-id="${op.id}"]`); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.bag__list, .bag')?.scrollIntoView({ block: 'center' }));
    await p.screenshot({ path: `${out}/63-runner-two-rifles-${w}.png` });
    await audit(p, 'a runner carrying both rifles', w);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
