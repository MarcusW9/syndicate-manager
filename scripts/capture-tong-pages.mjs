// Capture (2026-12-04, City as an instrument): a tong's page (a City tong with its great hall, watched, with unsettled names and the
// quiet one), the Anchor's Book with a slate and Ones to watch, and a name's profile, at phone (390x844) and desktop (1440x900), full
// page. The staged save is scripts/capture-tongs-e3.mjs's (seed 1234, thirty weeks of rivals).
// Run: node scripts/capture-tong-pages.mjs <out dir> [phone,desktop]
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals, rivalView } from '../src/core/rivals.js';
import { unsettledOf, rosterOf } from '../src/core/houses.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, only = 'phone,desktop'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 0; w < 30; w++) { s.day = 7 * (w + 1); weeklyRivals(s); }
s.day += 1;
const r = s.rivals; const act = r.tongs.filter((t) => t.status === 'active');
const big = act.find((t) => unsettledOf(r, t, s.day).length) ?? act[0];
r.houseRead[big.id] = { level: 2, day: s.day - 7 };
const q = rosterOf(r, big).find((c) => c.id !== big.headId); q.quiet = true; q.age = 22;
// The first name on the table is fully scouted, so its profile shows stats, meters and traits.
r.scouted = r.scouted ?? {}; r.scouted[rosterOf(r, big)[0].id] = 3;
s.cash = 60000; // enough to sign the name on the Leads shot
// Prefer a City or Harbour tong for the page, so its great hall shows.
const view = rivalView(s);
const top = view.tiers.find((t) => ['harbour', 'city'].includes(t.tier))?.tongs[0] ?? view.tiers[0].tongs[0];
r.houseRead[top.id] = r.houseRead[top.id] ?? { level: 1, day: s.day - 14 };

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const sizes = { phone: [390, 844], desktop: [1440, 900] };
try {
  for (const name of only.split(',')) {
    const [w, h] = sizes[name];
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5196/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(500);
    const click = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(600); };
    await click('[data-action="nav"][data-id="city"]');
    await click('[data-action="city-tab"][data-id="tongs"]');
    await click(`[data-action="tong-page"][data-id="${top.id}"]`);
    await p.screenshot({ path: `${out}/${name}-1-tong-page.png`, fullPage: true });
    await click('[data-action="back"]');
    await click(`[data-action="tong-page"][data-id="${big.id}"]`);
    await p.screenshot({ path: `${out}/${name}-2-tong-watched.png`, fullPage: true });
    await click('.tile[data-action="tong-name"]');
    await p.screenshot({ path: `${out}/${name}-3-name-profile.png`, fullPage: true });
    await click('[data-action="back"]'); await click('[data-action="back"]');
    await click('[data-action="tong-page"][data-id="book"]');
    await p.screenshot({ path: `${out}/${name}-4-book.png`, fullPage: true });
    // Crew › Leads for the same name (2026-12-05), reached by View in Leads from their profile.
    await click('[data-action="tong-page"][data-id="' + big.id + '"]').catch(async () => { await click('[data-action="nav"][data-id="city"]'); await click('[data-action="city-tab"][data-id="tongs"]'); await click(`[data-action="tong-page"][data-id="${big.id}"]`); });
    // A name who can be signed (not the head), with the cash to do it: the Deal panel with Sign.
    const tiles = await p.locator('.tile[data-action="tong-name"]').filter({ visible: true }).count();
    for (let i = tiles - 1; i >= 0; i--) { // the lowest names first: the likeliest we can sign
      await p.locator('.tile[data-action="tong-name"]').filter({ visible: true }).nth(i).click(); await p.waitForTimeout(500);
      await click('.jx-foot[data-action="lead-name"]');
      if (await p.locator('[data-action="sign-name"]').count()) break;
      await click('[data-action="back"]'); await click('[data-action="back"]');
    }
    await p.screenshot({ path: `${out}/${name}-5-leads.png`, fullPage: true });
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
