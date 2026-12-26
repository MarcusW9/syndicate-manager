// Capture (journeys, 2026-12-24; their own screen, 2026-12-25): Jobs › Journeys with the three goals; the plan for a weapon with three picked;
// two crews out (one on day 5 with its log opened); Today and the call before the big fight, with a haul; the fight on screen; the finished
// fight; the report when a weapon journey comes home; the journey's own screen: a small fight on the street in each district, on the road,
// the big fight waiting, on the way home, and the report opening when they are brought home from it. Builds the states with the game's own core and loads them into the page.
// Run: node scripts/capture-expeditions.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { resolveDecision } from '../src/core/decisions.js';
import { autoRun } from '../src/core/autorun.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const closeReady = (s) => autoRun(s, 'steady');
const call = (s) => s.inbox.find((m) => m.kind === 'expedition' && !m.resolved);

const trip = (seed, goal, n, days) => {
  let s = fresh(seed);
  s = sendExpedition(s, { goal, district: seed % 2 ? 'docks' : 'nightMarket', crewIds: s.crew.slice(0, n).map((o) => o.id) });
  for (let i = 0; i < days && expeditionsOut(s).length; i++) s = advanceDay(s);
  return s;
};
// Two out: a weapon journey on day 5 and a cash one just gone.
let two = trip(1, 'weapon', 2, 3);
two = sendExpedition(two, { goal: 'cash', district: 'nightMarket', crewIds: two.crew.slice(2, 4).map((o) => o.id) });
two = advanceDay(advanceDay(two));
if (expeditionsOut(two).length !== 2) throw new Error('two out');
const calling = trip(3, 'weapon', 3, 10);
if (!call(calling)) throw new Error('no call on day 10');
const won = closeReady(resolveDecision(calling, call(calling).id, 'fight'));
let home = null;
for (let seed = 1; seed < 40 && !home; seed++) {
  const s = trip(seed, 'weapon', 3, 12);
  const r = s.inbox.find((m) => m.timeline?.expedition?.outcome === 'met');
  if (r) home = { state: s, id: r.id };
}

const street = (seed, district, days) => { let s = fresh(seed); s = sendExpedition(s, { goal: 'weapon', district, crewIds: s.crew.slice(0, 3).map((o) => o.id) }); for (let i = 0; i < days; i++) s = advanceDay(s); return s; };

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5194', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5194/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(400); };
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const toTrips = async (p) => { await vis(p, '[data-action="nav"][data-id="jobs"]').click(); await vis(p, '[data-action="jobs-tab"][data-id="expeditions"]').click(); await p.waitForTimeout(200); };
try {
  await Promise.all([['phone', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]].map(async ([tag, vp]) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); p.on('pageerror', (e) => { console.error(tag, e.stack); process.exitCode = 1; });
    const full = tag === 'phone';
    await load(p, fresh(21));
    await toTrips(p);
    await p.screenshot({ path: `${out}/01-${tag}-trips.png`, fullPage: full });
    await vis(p, '[data-action="exp-open"][data-id="weapon"]').click();
    for (let i = 0; i < 3; i++) await vis(p, '[data-action="exp-add"]:not([disabled])').click();
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/02-${tag}-weapon-plan.png`, fullPage: full });
    await load(p, two);
    await toTrips(p);
    await vis(p, '.outrow summary').click(); await p.waitForTimeout(200); // crews out as rows that open (2026-11-26, ui/outrows.js)
    await vis(p, '.outrow .advlog > summary').click();
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/03-${tag}-two-out-log.png`, fullPage: full });
    await load(p, calling);
    await p.screenshot({ path: `${out}/04-${tag}-today.png` });
    await vis(p, '[data-action="open-message"][data-id^="exp-call-"]').click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/05-${tag}-call.png`, fullPage: full });
    await vis(p, '[data-action="choice-pick"]').click().catch(() => {});
    await vis(p, '[data-action="decide"][data-option="fight"]').click();
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/06-${tag}-fight.png` });
    await load(p, won);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/07-${tag}-fight-won.png` });
    await load(p, home.state);
    await vis(p, `[data-action="open-message"][data-id="${home.id}"]`).click();
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/08-${tag}-report.png`, fullPage: full });
    // the journey's own screen
    const watch = async (st) => { await load(p, st); await toTrips(p); await vis(p, '[data-action="journey-open"]').click(); };
    for (const [i, [seed, d, n]] of [[3, 'docks', 2], [4, 'nightMarket', 4], [5, 'heights', 4], [6, 'oldTown', 4], [7, 'basin', 6]].entries()) {
      await watch(street(seed, d, n)); await p.waitForTimeout(2600);
      await p.screenshot({ path: `${out}/09-${tag}-street-${i + 1}-${d}.png` });
    }
    await vis(p, '[data-journey-skip]').click(); await p.waitForTimeout(3200);
    await p.screenshot({ path: `${out}/10-${tag}-road.png`, fullPage: full });
    await watch(calling); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/11-${tag}-big-fight.png`, fullPage: full });
    await load(p, won); await p.waitForTimeout(800);
    await vis(p, '[data-action="close-mission"]').click(); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/12-${tag}-won-road.png` });
    await watch(street(3, 'docks', 3)); await vis(p, '[data-action="exp-pull"]').click(); await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/13-${tag}-brought-home.png` });
    await p.close();
  }));
} finally {
  await b.close();
  process.kill(-srv.pid);
}
