// The rank is the division (2026-12-09): the Tong screen's badge ("Back Rooms tong, 4th of 20") closed and tapped open
// (Joss's explainer and See the table ›), a rival's page (its division), and a free name's Deal panel ("What draws them"),
// at phone width (390×844) and phone landscape (844×390). A clinic is built in Old Town so the rooms part shows.
// Usage: node scripts/capture-rank-division.mjs <out dir/> [weeks=20]  (files 63-01..63-08)
import { playWeeks } from '../tests/play.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { putRoom } from '../src/core/hallrooms.js';
const out = process.argv[2] ?? './';
const weeks = Number(process.argv[3] ?? 20);
const { state: g } = playWeeks(weeks, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }
g.cash = Math.max(g.cash, 60000); // so the Deal panel can sign (a capture only)
const home = g.halls.find((h) => h.district === 'oldTown') ?? g.halls[0];
putRoom(home, 'clinic', 'room', 3, { day: 1 }); // rooms are slots since save v117
const free = g.rivals.cards.filter((c) => !c.tongId).sort((a, b) => (a.home === home.district ? -1 : 0) - (b.home === home.district ? -1 : 0))[0];
const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5213', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [w, h, tag, first] of [[390, 844, 'phone', 1], [844, 390, 'landscape', 5]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://localhost:5213/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, g);
    await p.reload(); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
    const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); };
    const n = (i) => String(first + i).padStart(2, '0');
    await tap('[data-action="nav"][data-id="tong"]'); await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({ path: `${out}63-${n(0)}-${tag}-tong-rank.png` });
    await tap('[data-action="info"][data-id="tong"]');
    await p.screenshot({ path: `${out}63-${n(1)}-${tag}-tong-explainer.png` });
    await tap('[data-action="our-table"]');
    await tap('[data-action="tong-page"][data-style]:not([data-id="book"])'); await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({ path: `${out}63-${n(2)}-${tag}-rival-page.png` });
    await tap('[data-action="nav"][data-id="crew"]');
    await p.evaluate((id) => { const el = document.createElement('button'); el.dataset.action = 'lead-name'; el.dataset.id = id; el.id = 'cap-lead'; document.getElementById('app').append(el); }, free.id);
    await p.evaluate(() => document.getElementById('cap-lead').click()); await p.waitForTimeout(400);
    await p.locator('.cx-deal').first().evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}63-${n(3)}-${tag}-deal-draws.png` });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
