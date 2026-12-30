// Capture (2026-12-29, the big fight in the Nines from the side; ui/journey.js toYard, ui/ninesMaze.js): the call in the yard, "Let them fight it"
// tapped, the fight as it plays, and how it ends, for a crew that wins and one that is driven off, on a phone (390x844), on its side (844x390) and
// on a wide screen. Says so if a page throws, scrolls sideways, a button is under 44px, or the end never comes.
// Run: node scripts/capture-nines-yard.mjs <out dir> [mood]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { resolveDecision } from '../src/core/decisions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, mood] = process.argv.slice(2); // mood: 9 brings the two neighbours down
mkdirSync(out, { recursive: true });
/** A crew standing in the yard, whose fight goes the way asked for. */
function yard(won) {
  for (let seed = 1; seed < 60; seed++) {
    const start = createNewGame({ seed, startCrew: 'fresh' });
    let s = sendExpedition(start, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: start.crew.slice(0, 3).map((o) => o.id) });
    const id = s.expeditions.active[0].id;
    while (expeditionById(s, id) && !expeditionById(s, id).waiting) { if (mood) s.nines.mood = Number(mood); s = advanceDay(s); }
    const call = s.inbox.find((m) => m.kind === 'expedition' && !m.resolved);
    if (call && !!expeditionById(resolveDecision(s, call.id, 'auto'), id) === won) return s;
  }
  throw new Error('no such fight');
}
const states = { won: yard(true), lost: yard(false) };
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
try {
  for (const [viewport, name] of [[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']]) {
    await Promise.all(Object.entries(states).map(async ([k, s], n) => {
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage(), no = 80 + n * 5;
      const shot = (i, what) => p.screenshot({ path: `${out}/${no + i}-${k}-${what}-${name}.png` }), tap = (q) => p.evaluate((x) => document.querySelector(x).click(), q);
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto('http://localhost:5197/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(700);
      for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) { await tap(q); await p.waitForTimeout(250); }
      await p.waitForSelector('.nz.is-in', { timeout: 60000 }); await tap('.nz__skip'); await p.waitForTimeout(1500); await shot(0, 'call');
      await tap('[data-action="decide"][data-option="auto"]'); await p.waitForTimeout(3500); await shot(1, 'fight'); await p.waitForTimeout(5000); await shot(2, 'later');
      const over = await p.waitForSelector('.jny:not(.is-playing)', { timeout: 60000 }).catch(() => null); if (!over) { bad += 1; console.log('never over:', name, k); }
      await p.waitForTimeout(900); await shot(3, 'over'); await p.waitForTimeout(3500); await shot(4, 'after');
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('.jny button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent}`)].filter(Boolean));
      if (k === 'lost') { await tap('[data-action="journey-report"]'); await p.waitForTimeout(400); if (await p.$('.jny')) wrong.push('the report did not open'); }
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      await c.close();
    }));
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
