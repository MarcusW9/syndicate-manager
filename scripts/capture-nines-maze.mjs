// Capture (2026-12-29, the way through the Nines; core/ninesMaze.js, ui/ninesMaze.js): a journey there on its own screen, day by day. The day they
// set out, a run, a crossing with its choice, a small fight, the yard before the big one, and the way out over the roofs once it is won, on a
// phone (390x844), on its side (844x390) and on a wide screen. Says so if a page throws, scrolls sideways or a button is under 44px.
// Run: node scripts/capture-nines-maze.mjs <out dir> [seed]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, EXPEDITION_RESOLVER } from '../src/core/expeditions.js';
import { crossingAhead } from '../src/core/ninesMaze.js';
import { copyState } from '../src/core/copy.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, seed = 5] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const start = createNewGame({ seed: Number(seed), startCrew: 'fresh' });
let s = sendExpedition(start, { goal: 'recruit', district: 'oldTown', place: 'nines', crewIds: start.crew.slice(0, 3).map((o) => o.id) });
const id = s.expeditions.active[0].id, trip = (x) => expeditionById(x, id), states = { out: s };
while (trip(s) && !trip(s).waiting) {
  s = advanceDay(s); const e = trip(s); if (!e) break;
  if (crossingAhead(s, e) && !e.fights.some((f) => f.day === s.day - e.startDay)) states.crossing ??= s;
  if (e.fights.some((f) => f.replay && f.day === s.day - e.startDay)) states.fight ??= s;
}
if (!trip(s)) throw new Error('home before the yard: try another seed');
states.yard = s;
for (let n = 0; n < 12 && !states.home; n++) { // won, on some day's luck
  const x = copyState(s); x.seed += n; EXPEDITION_RESOLVER(x, x.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'auto');
  if (trip(x)) { x.seed = s.seed; states.home = x; }
}
if (!states.home) console.log('the big fight was never won: no way out to look at');

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
const STEPS = { out: [[1500, '70-setting-out']], crossing: [[2200, '71-running'], ['skip', '72-crossing'], ['far', '73-step-back']], fight: [[9000, '74-small-fight']], yard: [['skip', '75-yard']], home: [[5000, '76-way-out'], ['skip', '77-the-car']] };
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].map(async ([viewport, name]) => {
    for (const [k, steps] of Object.entries(STEPS)) {
      if (!states[k]) continue;
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto('http://localhost:5196/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, states[k]);
      await p.reload(); await p.waitForTimeout(700);
      for (const sel of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) { await p.evaluate((q) => document.querySelector(q).click(), sel); await p.waitForTimeout(250); }
      await p.waitForSelector('.nz.is-in', { timeout: 60000 });
      for (const [wait, shot] of steps) {
        if (typeof wait === 'number') await p.waitForTimeout(wait);
        else { await p.evaluate((q) => { const x = document.querySelector(q); if (!x.hidden) x.click(); }, wait === 'skip' ? '.nz__skip' : '.nz__far'); await p.waitForTimeout(1800); }
        await p.screenshot({ path: `${out}/${shot}-${name}.png` });
      }
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('.jny button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 20)}`)].filter(Boolean));
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      await c.close();
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
