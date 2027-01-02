// Capture (2027-01-02, the Lucky Tide's rooms worth finding; core/shipRooms.js): a special room as they find it, the stairs and the whole ship with the captain's
// plan, where the boat can land after the first win, the walk home through each deck of the bow, and the report. On a phone (390x844), on its side (844x390)
// and wide. Says so if a page throws, scrolls sideways or a button is under 44px. Run: node scripts/capture-tide-rooms.mjs <out dir> [phone|side|wide] [shots, as 1,4,8]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { copyState } from '../src/core/copy.js';
import { sendExpedition, expeditionById, pullOutExpedition, EXPEDITION_RESOLVER } from '../src/core/expeditions.js';
import { shipCrossing, shipOf } from '../src/core/luckyTide.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, only, some] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const trip = (s) => expeditionById(s, 'x1'), next = (s) => { for (const m of s.inbox) m.blocking = false; return advanceDay(s); };
function send(seed, { wins = 0, tide = 'high', plan = false } = {}) {
  const s = createNewGame({ seed, startCrew: 'fresh' }); s.siltProgress = 'open'; s.cash = 5000; s.luckyTide.wins = wins; s.luckyTide.asked = 1;
  for (const o of s.crew) for (const k of Object.keys(o.stats)) o.stats[k] = Math.min(18, o.stats[k] + 4);
  if (plan) s.luckyTide.found[shipOf(seed).special.captain] = 'x0|3';
  return sendExpedition(s, { goal: 'cash', district: 'silt', place: 'luckyTide', tide, crewIds: s.crew.slice(0, 3).map((o) => o.id) });
}
/** The first journey on which `ok` is true of some evening. */
function find(opts, ok) { for (let seed = 1; seed < 300; seed++) { let s = send(seed, opts); while (trip(s)) { if (ok(s, trip(s))) return s; if (trip(s).waiting) break; s = next(s); } } throw new Error('none'); }
/** The boss beaten, on some day's luck. */
function win(opts, ok = () => true) { for (let seed = 1; seed < 300; seed++) { let s = send(seed, opts); while (trip(s) && !trip(s).waiting) s = next(s); if (!trip(s)) continue; s = copyState(s); EXPEDITION_RESOLVER(s, s.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'auto'); if (trip(s) && ok(trip(s))) return s; } throw new Error('no win'); }
const today = (s, e) => s.day - e.startDay, room = (id) => find({ tide: ['gold', 'purser'].includes(id) ? 'low' : 'high' }, (s, e) => e.rooms?.some((r) => r.id === id) && e.log.some((l) => l.day === today(s, e) && e.rooms.at(-1).id === id && l.word && /safe|dealer|bird|arcade|captain/.test(l.word)));
const won = win({}, (e) => e.rooms?.length > 1), home = pullOutExpedition(won, 'x1');
const SHOTS = {
  ...Object.fromEntries(['purser', 'gold', 'birds', 'arcade', 'captain'].map((id) => [`1-${id}`, room(id)])),
  '2-plan': find({ plan: true }, (s, e) => shipCrossing(s, e)?.options.some((o) => o.special) && today(s, e) > 0),
  '3-landing': send(3, { wins: 1 }),
  '4-bow-cabins': win({}), '5-bow-homes': win({ wins: 1 }), '6-bow-holds': win({ wins: 2, tide: 'low' }), '7-crane': win({ wins: 3 }),
  '8-report': home,
};
const root = new URL('..', import.meta.url).pathname, port = 5199;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].filter(([, n]) => !only || n === only).map(async ([viewport, name]) => {
    const jobs = Object.entries(SHOTS).filter(([k]) => !some || some.split(',').includes(k[0])), one = async ([k, s]) => {
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(700);
      const tap = async (q) => { await p.evaluate((x) => { const el = document.querySelector(x); if (el && !el.hidden) el.click(); }, q); await p.waitForTimeout(250); };
      const shot = (tag = '') => p.screenshot({ path: `${out}/${k}${tag}-${name}.png` });
      if (k === '8-report') {
        const id = s.inbox.find((m) => m.timeline?.expedition).id; await p.evaluate((x) => { const el = document.createElement('button'); el.dataset.action = 'open-message'; el.dataset.id = x; (document.querySelector('#app') ?? document.body).append(el); el.click(); }, id);
        await p.waitForSelector('.shiprep', { timeout: 10000 }); await p.waitForTimeout(1200);
        await p.evaluate(() => { document.querySelector('.shiprep').scrollIntoView({ block: 'start' }); scrollBy(0, -80); }); await p.waitForTimeout(200); await shot();
      } else {
        for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) await tap(q);
        await p.waitForSelector('.nz.is-in', { timeout: 60000 });
        if (k[0] === '1') { await p.waitForFunction(() => /safe|dealer|bird|arcade|captain/.test(document.querySelector('.jny__say')?.textContent ?? ''), null, { timeout: 60000, polling: 30 }).catch(() => { bad += 1; console.log(name, k, 'the room was never stopped in'); }); await p.waitForTimeout(250); await shot(); }
        else if (/^[4567]/.test(k)) { // the run to the deck, the fight, then the way home
          for (let i = 0; i < 2; i++) { await tap('.nz__skip'); await p.waitForTimeout(600); } await p.waitForTimeout(4200); await shot('-walk'); await tap('.nz__skip'); await p.waitForTimeout(1500); await shot();
        }
        else {
          for (let i = 0; i < 3; i++) await tap('.nz__skip'); await p.waitForTimeout(1500); await shot();
          if (/^[23]/.test(k)) { await tap('.nz__far'); await p.waitForTimeout(1600); await shot('-whole-ship'); if (name !== 'wide') { await p.evaluate(() => { document.querySelector('.jny__turn')?.scrollIntoView({ block: 'start' }); scrollBy(0, -70); }); await p.waitForTimeout(200); await shot('-choices'); } if (!(await p.$('.jny__turn'))) { bad += 1; console.log(name, k, 'no choice to see'); } }
        }
      }
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('.jny button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 20)}`)].filter(Boolean));
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      await c.close();
    };
    await Promise.all([0, 1].map(async () => { while (jobs.length) await one(jobs.shift()); }));
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
