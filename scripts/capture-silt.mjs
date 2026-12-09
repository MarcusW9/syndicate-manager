// The Silt (2026-12-05; save v108): a played tong one hall short of District rank, then the same tong after its third
// hall opens and the Ferryman's first lead lands. City › Districts with the Silt locked, then open; the Silt's own page
// with Above the Waterline on it (phone and phone landscape); the job board with the lead; the Ferryman's inbox note.
// Usage: node scripts/capture-silt.mjs <out dir/> [weeks=12]  (files 63-01..63-07)
import { playWeeks } from '../tests/play.js';
import { homeHall, openHall, syncHalls } from '../src/core/halls.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 12);

const { state: base } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
// One hall short of District rank (two halls), as a tong would be just before the Silt.
const locked = structuredClone(base);
if (locked.halls.length < 2) { locked.halls.push({ ...homeHall(2, 500), district: 'nightMarket' }); syncHalls(locked); }
locked.cash = Math.max(locked.cash, 30000);
locked.reputation = Math.max(locked.reputation ?? 0, 99);
locked.openings = { ...(locked.openings ?? {}), heights: { status: 'done' } };
for (const m of locked.inbox ?? []) { m.read = true; m.blocking = false; }
// The third hall: District rank, and the Ferryman's first lead.
const open = openHall(structuredClone(locked), 'heights');
for (const m of open.inbox ?? []) if (!String(m.id).startsWith('silt-')) { m.read = true; m.blocking = false; }
if (!open.siltProgress) throw new Error(`the Silt did not open (rank ${open.rank})`);

const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5212', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  const load = async (st, w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://localhost:5212/');
    await p.evaluate((s) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(s)); }, st);
    await p.reload(); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
    return p;
  };
  const tapper = (p) => async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); };
  const toDistricts = async (p) => {
    const tap = tapper(p);
    await tap('[data-action="nav"][data-id="city"]');
    const tab = p.locator('[data-action="city-tab"][data-id="districts"]').filter({ visible: true });
    if (await tab.count()) await tap('[data-action="city-tab"][data-id="districts"]');
    await p.locator('[data-action="district-open"][data-id="silt"]').filter({ visible: true }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(200);
  };

  let p = await load(locked, 390, 844);
  await toDistricts(p);
  await p.screenshot({ path: `${out}63-01-districts-silt-locked.png` });
  await p.close();

  p = await load(open, 390, 844);
  await toDistricts(p);
  await p.screenshot({ path: `${out}63-02-districts-silt-open.png` });
  await tapper(p)('[data-action="district-open"][data-id="silt"]');
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}63-03-silt-page.png` });
  await p.screenshot({ path: `${out}63-04-silt-page-full.png`, fullPage: true });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}63-05-silt-page-landscape.png` });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  await tapper(p)('[data-action="nav"][data-id="jobs"]');
  const lead = p.locator('[data-id="' + open.jobs.find((j) => j.templateId === 'above_the_waterline').id + '"]').filter({ visible: true }).first();
  if (await lead.count()) await lead.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}63-06-board-ferryman-lead.png` });
  await p.close();

  p = await load(open, 390, 844);
  const msg = open.inbox.find((m) => String(m.id).startsWith('silt-'));
  const tap = tapper(p);
  await tap('[data-action="nav"][data-id="inbox"]').catch(() => {});
  const row = p.locator(`[data-id="${msg.id}"]`).filter({ visible: true }).first();
  if (await row.count()) { await row.click(); await p.waitForTimeout(400); }
  await p.screenshot({ path: `${out}63-07-ferryman-note.png` });
  await p.close();
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
