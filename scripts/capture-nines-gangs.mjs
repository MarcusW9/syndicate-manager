// Capture (2026-12-29, gangs and neighbours in the Nines; core/ninesMood.js): the evening before a gang (at a crossing, and with the Nines on the
// player's side), the evening before a favour, the plan, the big fight's call and the fight itself with two neighbours in it, on a phone (390x844), on its side
// (844x390) and wide. Says so if a page throws, scrolls sideways or a button is under 44px. Run: node scripts/capture-nines-gangs.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, EXPEDITION_RESOLVER } from '../src/core/expeditions.js';
import { crossingAhead } from '../src/core/ninesMaze.js';
import { meetingAhead } from '../src/core/ninesMood.js';
import { copyState } from '../src/core/copy.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const trip = (s) => expeditionById(s, 'x1');
function find(kind, mood, cross) { // the first journey with such an evening
  for (let seed = 1; ; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); s = sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    while (trip(s) && !trip(s).waiting) {
      if (kind !== 'call' && meetingAhead(s, trip(s))?.kind === kind && (!cross || crossingAhead(s, trip(s)))) { s.nines.mood = mood; return s; }
      s.nines.mood = mood; s = advanceDay(s);
    }
    if (kind === 'call' && trip(s)) return s;
  }
}
const states = { gang: find('gang', 0, true), side: find('gang', 9), against: find('gang', -9), favour: find('favour', 0), call: find('call', 10) };
states.fight = copyState(states.call); EXPEDITION_RESOLVER(states.fight, states.fight.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'fight');

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].map(async ([viewport, name]) => {
    for (const [k, st] of Object.entries(states)) {
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto('http://localhost:5197/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
      await p.reload(); await p.waitForTimeout(700);
      const tap = async (q) => { await p.evaluate((x) => document.querySelector(x)?.click(), q); await p.waitForTimeout(250); };
      if (k === 'fight') { await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/85-fight-${name}.png` }); await c.close(); continue; }
      for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) await tap(q);
      await p.waitForSelector('.nz.is-in', { timeout: 60000 }); await tap('.nz__skip'); await p.waitForTimeout(1500);
      const n = { gang: 80, side: 81, against: 82, favour: 83, call: 84 }[k];
      await p.screenshot({ path: `${out}/${n}-${k}-${name}.png`, fullPage: name === 'phone' });
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('.jny button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 20)}`)].filter(Boolean));
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      await c.close();
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
