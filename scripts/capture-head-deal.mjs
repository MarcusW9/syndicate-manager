// A failing house's head (2026-12-09): the Deal panel for a head whose house is selling (the line on why they'd come, the
// doubled buyout), at phone width and phone landscape. The selling story is set for the capture.
// Usage: node scripts/capture-head-deal.mjs <out dir/> [weeks=20]  (files 64-01, 64-02)
import { playWeeks } from '../tests/play.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 20);
const { state: g } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }
g.cash = Math.max(g.cash, 60000);
const t = g.rivals.tongs.find((x) => x.status === 'active' && x.division === g.pyramid.division && g.rivals.cards.filter((c) => c.tongId === x.id).length >= 2);
g.rivals.threads.push({ id: 'cap-selling', family: 'overreach', tongId: t.id, stage: 'selling', open: true, day: g.day, beats: [] });
const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5214', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [w, h, n] of [[390, 844, '01-phone'], [844, 390, '02-landscape']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://localhost:5214/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, g);
    await p.reload(); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
    await p.evaluate((id) => { const el = document.createElement('button'); el.dataset.action = 'lead-name'; el.dataset.id = id; el.id = 'cap-lead'; document.getElementById('app').append(el); el.click(); }, t.headId);
    await p.waitForTimeout(500);
    await p.locator('.cx-deal').first().evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}64-${n}-head-deal.png` });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
