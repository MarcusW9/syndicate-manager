// Capture (2026-12-29, shop talk in the Nines; data/ninesTalk.js): somebody speaking as the crew runs past (86) and where they stop for the night (87),
// for each way the Nines can feel, on a phone (390x844), on its side (844x390) and wide. Says so if a page throws or a line leaves the picture or runs under a button.
// Run: node scripts/capture-nines-talk.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { BAY, mazeOf, spotOn } from '../src/core/ninesMaze.js';
import { moodWord, shopTalk } from '../src/core/ninesMood.js';
import { SHOP_TALK } from '../src/data/ninesTalk.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
function find(mood, from) { // the first journey that stops for the night by a shop with something to say, on the first day
  for (let seed = from; seed < from + 200; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); s = sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    for (let day = 1; day <= 1; day++) {
      s.nines.mood = mood; s = advanceDay(s); s.nines.mood = mood; const e = expeditionById(s, 'x1'); if (!e || e.waiting) break;
      const M = mazeOf(s.seed, e, day), c = Math.floor(spotOn(M, M.stops.at(-1).to).x / BAY), w = M.way[c];
      if (!e.fights.some((f) => f.day === day) && e.favour.day !== day && !M.crossings.some(([x, f]) => x === c && f === w.s) && SHOP_TALK[M.rooms[w.s][c]] && shopTalk(s.seed, e, c, w.s, M.rooms[w.s][c], moodWord(s))) return s;
    }
  }
}
const states = { stranger: find(0, 1), side: find(9, 20), against: find(-9, 40) };
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
const up = () => { const q = document.querySelector('.nz__talk'), s = document.querySelector('.nz'); if (!q || q.hidden || q.style.visibility === 'hidden') return null; const a = q.getBoundingClientRect(), z = s.getBoundingClientRect(); return { t: q.textContent, off: a.left < z.left - 1 || a.right > z.right + 1 || a.top < z.top - 1 || [...s.querySelectorAll('button, .nz__where')].some((x) => { const y = x.getBoundingClientRect(); return y.width && a.left < y.right && a.right > y.left && a.top < y.bottom && a.bottom > y.top; }) }; };
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].map(async ([viewport, name]) => {
    for (const [k, st] of Object.entries(states)) {
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto('http://localhost:5198/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
      await p.reload(); await p.waitForTimeout(700);
      const tap = async (q) => { await p.evaluate((x) => document.querySelector(x)?.click(), q); await p.waitForTimeout(150); };
      for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) await tap(q);
      await p.waitForSelector('.nz.is-in', { timeout: 60000 });
      const look = async (n, what) => { await p.waitForTimeout(250); const at = await p.evaluate(up); if (!at || at.off) { bad += 1; } console.log(name, k, what, at ? `${at.t}${at.off ? ' OFF THE PICTURE OR UNDER A BUTTON' : ''}` : 'nobody speaks'); await p.screenshot({ path: `${out}/${n}-${what}-${k}-${name}.png` }); };
      const passing = await p.waitForFunction(() => { const q = document.querySelector('.nz__talk'), s = document.querySelector('.nz__skip'); return s.hidden ? 'late' : q && !q.hidden ? 'up' : false; }, null, { timeout: 20000, polling: 50 }).then((h) => h.jsonValue());
      if (passing === 'up') await look(86, 'running'); else console.log(name, k, 'running: nobody spoke');
      await tap('.nz__skip'); await p.waitForTimeout(800); await look(87, 'evening');
      await c.close();
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All fine');
