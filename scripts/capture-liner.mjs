// Capture (2026-12-10, the Liner): the screens a scripted run doesn't reach. The Shop's "This week's Liners" shelf, the stash's
// Liners group with a Liner's sheet, a runner carrying one, and their skills list with Overcharge. Checks each at 360 and 390
// wide for sideways overflow, and a gallery of 24 rolls built from parts (65). The fight's beam: node scripts/preview-livebattle.mjs --effect beam.
// Run: node scripts/capture-liner.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { rollLook } from '../src/core/looks.js';
import { linerBuild } from '../src/ui/linerart.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;
const op = s.crew[0];
op.gear = { armour: makeItem(s, 'vest', 'standard'), implants: [], bag: [{ item: makeItem(s, 'liner', 'verified'), x: 0, y: 0 }] };
op.build = { move: 'overcharge' };
op.track = { ...(op.track ?? {}), liner: 2 };
Object.assign(op.stats, { marksmanship: 12, cool: 9, tech: 9 });
s.stash = [makeItem(s, 'liner', 'standard'), makeItem(s, 'liner', 'verified'), makeItem(s, 'liner', 'standard'), makeItem(s, 'liner', 'verified'), makeItem(s, 'liner', 'verified'), makeItem(s, 'liner', 'standard'), makeItem(s, 'pistol', 'standard')];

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
    await p.evaluate(() => [...document.querySelectorAll('h3.gear__slot, h3.tx-grp')].find((h) => /Liners/.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/60-shop-liners-${w}.png` });
    await audit(p, 'the shop\'s Liners', w);
    await tap(p, '[data-action="armoury-tab"][data-id="stash"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/61-stash-liners-${w}.png` });
    await audit(p, 'the stash with Liners', w);
    await p.locator('.stashrow').filter({ visible: true }).nth(1).click(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/62-liner-sheet-${w}.png` });
    await audit(p, 'a Liner\'s sheet', w);
    await tap(p, '.sheet__x[data-action="stash-close"]'); await p.waitForTimeout(300);
    await tap(p, '[data-action="armoury-tab"][data-id="carried"]'); await p.waitForTimeout(300);
    await tap(p, `[data-action="open-op"][data-tab="gear"][data-id="${op.id}"]`); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.bag__list, .bag')?.scrollIntoView({ block: 'center' }));
    await p.screenshot({ path: `${out}/63-runner-liner-${w}.png` });
    await audit(p, 'a runner carrying a Liner', w);
    await p.close();
    const q = await b.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    q.on('pageerror', (e) => { console.error('page error', e.message); problems.push(e.message); });
    await load(q, s);
    await tap(q, '[data-action="nav"][data-id="tong"]'); await q.waitForTimeout(300);
    await tap(q, '[data-action="tong-tab"][data-id="armoury"]'); await q.waitForTimeout(400);
    await tap(q, '[data-action="armoury-tab"][data-id="carried"]'); await q.waitForTimeout(300);
    await tap(q, `[data-action="open-op"][data-id="${op.id}"]`); await q.waitForTimeout(500);
    const skills = q.locator('[data-tab="skills"], [data-action="op-tab"][data-id="skills"]').filter({ visible: true });
    if (await skills.count()) { await skills.first().click(); await q.waitForTimeout(400); }
    await q.evaluate(() => [...document.querySelectorAll('h2, h3')].find((h) => /skill/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await q.screenshot({ path: `${out}/64-skills-overcharge-${w}.png` });
    await audit(q, 'the skills list', w);
    await q.close();
  }
  // 65: a gallery of 24 rolls (street and pro by turns), each Liner built from its own parts (2026-12-10).
  const cells = Array.from({ length: 24 }, (_, i) => { const { look, name } = rollLook(s, `g${i}`, i % 2 ? 'verified' : 'standard', 'liner'); return `<div style="color:#ccc;font:12px sans-serif"><svg viewBox="0 0 96 32" width="300" style="background:#0d1016;border:1px solid #333">${linerBuild({ light: '#f2b544', neon: '#3de8d8', look })}</svg><br>${name} · ${look.frame}</div>`; });
  const g = await b.newPage({ viewport: { width: 1250, height: 700 }, deviceScaleFactor: 2 });
  await g.setContent(`<body style="background:#0a0c0f;display:grid;grid-template-columns:repeat(4,300px);gap:8px;margin:8px">${cells.join('')}</body>`);
  await g.screenshot({ path: `${out}/65-liner-gallery.png`, fullPage: true });
  await g.close();
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
