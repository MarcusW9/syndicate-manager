// Capture (2026-12-30, a journey aboard the Lucky Tide; core/luckyTide.js, ui/luckyTide.js): the plan with its tide, then the ship day by day. Setting out, a run,
// a crossing with its choice and the whole ship, a small fight, the open deck before the big one, and the crane once it is won; both tides; on a phone
// (390x844), on its side (844x390) and wide. Says so if a page throws, scrolls sideways or a button is under 44px. Run: node scripts/capture-lucky-tide.mjs <out dir> [seed] [phone|side|wide]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, EXPEDITION_RESOLVER } from '../src/core/expeditions.js';
import { shipCrossing } from '../src/core/luckyTide.js';
import { copyState } from '../src/core/copy.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, seed = 5, only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const start = createNewGame({ seed: Number(seed), startCrew: 'fresh' }); start.siltProgress = 'open';
function journey(from, tide) {
  let s = sendExpedition(from, { goal: 'cash', district: 'silt', place: 'luckyTide', tide, crewIds: from.crew.slice(0, 3).map((o) => o.id) });
  const id = s.expeditions.active.at(-1).id, trip = (x) => expeditionById(x, id), states = { out: s };
  while (trip(s) && !trip(s).waiting) {
    s = advanceDay(s); const e = trip(s); if (!e) break;
    if (shipCrossing(s, e)) states.crossing ??= s;
    if (e.fights.some((f) => f.replay && f.day === s.day - e.startDay)) states.fight = s;
  }
  if (!trip(s)) return states;
  states.deck = s;
  for (let n = 0; n < 12 && !states.home; n++) { // won, on some day's luck
    const x = copyState(s); x.seed += n; EXPEDITION_RESOLVER(x, x.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'auto');
    if (trip(x)) { x.seed = s.seed; states.home = x; }
  }
  return states;
}
const low = journey(start, 'low'), high = journey(start, 'high');
const TRIPS = { plan: start, 'low-out': low.out, 'low-crossing': low.crossing, 'low-fight': low.fight, 'low-deck': low.deck, 'low-home': low.home, 'high-out': high.out, 'high-crossing': high.crossing };
for (const k in TRIPS) if (!TRIPS[k]) console.log('no', k, 'with this seed');

const root = new URL('..', import.meta.url).pathname, port = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
const STEPS = { out: [[1500, '1-setting-out']], crossing: [[3000, '2-running'], ['skip', '3-stairs'], ['far', '4-whole-ship']], fight: [['skip', '5a'], [2500, '5-small-fight']], deck: [['skip', '6-open-deck']], home: [['skip', '7a'], ['skip', '7b'], [1500, '7-crane']] };
const click = (p, q) => p.evaluate((x) => { const el = document.querySelector(x); if (!el) throw new Error(`nothing at ${x}`); if (!el.hidden) el.click(); }, q);
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].filter(([, n]) => !only || n === only).map(async ([viewport, name]) => {
    for (const [k, s] of Object.entries(TRIPS)) {
      if (!s) continue;
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(700);
      for (const sel of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', ...(k === 'plan' ? ['[data-action="exp-open"][data-id="cash"]', '[data-action="exp-district"][data-id="luckyTide"]', '[data-action="exp-tide"][data-id="low"]', '[data-action="exp-add"]'] : ['[data-action="journey-open"]'])]) { await click(p, sel); await p.waitForTimeout(250); }
      if (k === 'plan') await p.screenshot({ path: `${out}/0-plan-${name}.png`, fullPage: true });
      else {
        const [tide, what] = k.split('-'); await p.waitForSelector('.nz.is-in', { timeout: 60000 });
        for (const [wait, shot] of STEPS[what]) {
          if (typeof wait === 'number') await p.waitForTimeout(wait); else { await click(p, wait === 'skip' ? '.nz__skip' : '.nz__far'); await p.waitForTimeout(1800); }
          if (!/[ab]$/.test(shot)) await p.screenshot({ path: `${out}/${tide}-${shot}-${name}.png` });
        }
      }
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll(':is(.jny, .postplan) button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 20)}`)].filter(Boolean));
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      await c.close();
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
