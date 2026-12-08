// The recruit intake (2026-12-06): New on the street on City › Tongs and the new names in Crew › Leads, at phone width.
// Usage: node scripts/capture-intake.mjs <out dir/> [weeks=30]  (files 61-01..61-03)
import { playWeeks } from '../tests/play.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 30);
const { state: g } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }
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
  for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]']) { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); }
  const head = p.locator('h2', { hasText: 'New on the street' });
  await head.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 200)); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}61-01-new-on-the-street.png` });
  await p.locator('.tongs__list [data-action="lead-name"]').filter({ hasText: /Unsigned|talk|watch/i }).first().click(); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}61-02-new-name-lead.png` });
  for (const sel of ['[data-action="nav"][data-id="crew"]', '[data-action="crew-tab"][data-id="leads"]']) { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); }
  const names = p.locator('h2', { hasText: 'Names' });
  if (await names.count()) { await names.first().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 150)); }
  await p.screenshot({ path: `${out}61-03-leads-new-names.png` });
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
