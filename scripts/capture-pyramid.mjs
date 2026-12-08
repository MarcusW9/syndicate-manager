// City › Tongs with the city pyramid (step 2, 2026-12-05): careful play for some weeks, then the pyramid and our table at
// phone width, phone landscape and desktop, another division's table opened, and a tong's page with its place.
// Usage: node scripts/capture-pyramid.mjs <out dir/> [weeks=20]  (files 60-01..60-05)
import { playWeeks } from '../tests/play.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 20);
const { state: g } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }
const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5210', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://localhost:5210/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, g);
    await p.reload(); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
    for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]']) { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); }
    await p.locator('.py').scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -10));
    if (size === 'phone') {
      await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const pos = getComputedStyle(el).position; if ((pos === 'fixed' || pos === 'sticky') && !el.closest('.py')) el.style.visibility = 'hidden'; } });
      await p.locator('.py').screenshot({ path: `${out}60-01-pyramid-phone.png` });
    } else await p.screenshot({ path: `${out}${size === 'landscape' ? '60-02-pyramid-landscape' : '60-03-pyramid-desktop'}.png` });
    if (size === 'desktop') {
      await p.locator('[data-action="pyramid-open"][data-id="3"]').click(); await p.waitForTimeout(400);
      await p.screenshot({ path: `${out}60-04-pyramid-districts-open.png` });
      await p.locator('.py-tbl button.py-t').first().click(); await p.waitForTimeout(400);
      await p.screenshot({ path: `${out}60-05-tong-place.png` });
    }
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
