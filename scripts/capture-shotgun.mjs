// Capture (2026-12-16, the shotgun): the screens a scripted run doesn't reach. The Shop's "This week's shotguns" shelf, the stash's
// shotguns group with a shotgun's sheet, and a runner carrying one. Checks each at 360 and 390 wide for sideways overflow, and a
// gallery of 32 rolls built from parts across the six frames (75).
// Run: node scripts/capture-shotgun.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { rollLook } from '../src/core/looks.js';
import { shotgunBuild } from '../src/ui/shotgunart.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;
const op = s.crew[0];
op.gear = { armour: makeItem(s, 'vest', 'standard'), implants: [], bag: [{ item: makeItem(s, 'shotgun', 'verified'), x: 0, y: 0 }] };
Object.assign(op.stats, { marksmanship: 12, cool: 9, tech: 9 });
s.stash = [makeItem(s, 'shotgun', 'standard'), makeItem(s, 'shotgun', 'verified'), makeItem(s, 'shotgun', 'standard'), makeItem(s, 'shotgun', 'verified'), makeItem(s, 'shotgun', 'verified'), makeItem(s, 'shotgun', 'standard'), makeItem(s, 'pistol', 'standard')];

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5198/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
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
    await p.evaluate(() => [...document.querySelectorAll('h3.gear__slot, h3.tx-grp')].find((h) => /shotguns/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/70-shop-shotguns-${w}.png` });
    await audit(p, 'the shop\'s shotguns', w);
    await tap(p, '[data-action="armoury-tab"][data-id="stash"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/71-stash-shotguns-${w}.png` });
    await audit(p, 'the stash with shotguns', w);
    await p.locator('.stashrow').filter({ visible: true }).nth(1).click(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/72-shotgun-sheet-${w}.png` });
    await audit(p, 'a shotgun\'s sheet', w);
    await tap(p, '.sheet__x[data-action="stash-close"]'); await p.waitForTimeout(300);
    await tap(p, '[data-action="armoury-tab"][data-id="carried"]'); await p.waitForTimeout(300);
    await tap(p, `[data-action="open-op"][data-tab="gear"][data-id="${op.id}"]`); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.bag__list, .bag')?.scrollIntoView({ block: 'center' }));
    await p.screenshot({ path: `${out}/73-runner-shotgun-${w}.png` });
    await audit(p, 'a runner carrying a shotgun', w);
    await p.close();
  }
  // 75: a gallery of 32 rolls (street and pro by turns), each shotgun built from its own parts.
  const cells = Array.from({ length: 32 }, (_, i) => { const { look, name } = rollLook(s, `g${i}`, i % 2 ? 'verified' : 'standard', 'shotgun'); return `<div style="color:#ccc;font:12px sans-serif"><svg viewBox="0 0 96 32" width="300" style="background:#0d1016;border:1px solid #333">${shotgunBuild({ light: '#f2b544', neon: '#3de8d8', look })}</svg><br>${name} · ${look.frame}</div>`; });
  const g = await b.newPage({ viewport: { width: 1250, height: 900 }, deviceScaleFactor: 2 });
  await g.setContent(`<body style="background:#0a0c0f;display:grid;grid-template-columns:repeat(4,300px);gap:8px;margin:8px">${cells.join('')}</body>`);
  await g.screenshot({ path: `${out}/75-shotgun-gallery.png`, fullPage: true });
  await g.close();
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
