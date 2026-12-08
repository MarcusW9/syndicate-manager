// The city pyramid's stakes (step 3, 2026-12-07): a tong in the Street after careful play, at phone width. City › Tongs'
// table with its stakes line, a big-house client's page (Mr. Szeto) and a street client's (Auntie Fung), each with its type
// line. Usage: node scripts/capture-stakes.mjs <out dir/> [weeks=20]  (files 62-01..62-03)
import { playWeeks } from '../tests/play.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 20);
const { state: g } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }
g.pyramid.division = 2; // the Street, so the stakes line reads above the foot (a capture only; the tables count us there)
const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5211', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5211/');
  await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, g);
  await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
  const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); };
  await tap('[data-action="nav"][data-id="city"]'); await tap('[data-action="city-tab"][data-id="tongs"]');
  // The table's foot (where we stand, then the stakes line) in the middle of the screen, clear of the bars.
  await p.locator('.py-foot').first().evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}62-01-street-table-stakes.png` });
  for (const [n, id] of [['02', 'szeto'], ['03', 'fung']]) {
    await tap('[data-action="nav"][data-id="jobs"]'); await tap('[data-action="jobs-tab"][data-id="clients"]');
    await tap(`[data-action="client-open"][data-id="${id}"]`);
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}62-${n}-client-${id}.png` });
  }
  await p.close();
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
