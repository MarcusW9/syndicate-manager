// Capture (2026-12-31, the people aboard the Lucky Tide; core/shipPeople.js): the evenings before a stuck door in the holds and on a dry deck, before a neighbour's
// favour at low and high water, and before the wreckers who take money; then the day after each: the door forced and blown open, the neighbour's thanks, the
// wreckers paid. On a phone (390x844), on its side (844x390) and wide. Says so if a page throws, scrolls sideways or a button is under 44px.
// Run: node scripts/capture-tide-people.mjs <out dir> [phone|side|wide] [video]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { chooseWay, shipCrossing } from '../src/core/luckyTide.js';
import { answerShip, shipMeeting } from '../src/core/shipPeople.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';

const [out, only, video] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const trip = (s) => expeditionById(s, 'x1');
const next = (s) => { for (const m of s.inbox) m.blocking = false; return advanceDay(s); };
/** The first evening before such a meeting, wet or dry; `cross`: at some stairs too. */
function find(kind, wet, cross = false) {
  for (let seed = 1; seed < 400; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); s.siltProgress = 'open'; s.cash = 5000;
    s = sendExpedition(s, { goal: 'recruit', district: 'silt', place: 'luckyTide', tide: wet ? 'low' : 'high', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    while (trip(s) && !trip(s).waiting) {
      const m = shipMeeting(s, trip(s)), at = shipCrossing(s, trip(s));
      if (m?.kind === kind && !!at === cross && (kind === 'toll' || m.wet === wet)) { for (const x of s.inbox) x.blocking = false; return s; }
      if (at && wet && at.chosen !== 'on') s = chooseWay(s, 'x1', 'on');
      s = next(s);
    }
  }
  throw new Error(`no ${kind}`);
}
const told = (s, id) => next(id ? answerShip(s, 'x1', id) : s);
const door = find('door', true), dry = find('door', false), low = find('favour', true, true), high = find('favour', false), toll = find('toll', false);
const EVE = { '1-stuck-door': door, '2-stuck-door-dry': dry, '3-favour-low': low, '4-favour-high': high, '5-wreckers': toll };
const DAY = { '6-door-forced': told(door), '7-door-blown': told(door, 'blow'), '8-thanks-low': told(low), '9-thanks-high': told(high), '10-paid': told(toll, 'pay') };

const root = new URL('..', import.meta.url).pathname, port = 5198;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']].filter(([, n]) => !only || n === only).map(async ([viewport, name]) => {
    for (const [k, s] of Object.entries({ ...EVE, ...DAY })) {
      if (video && !(k in DAY)) continue;
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true, ...(video ? { recordVideo: { dir: out, size: viewport } } : {}) }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, k, e.message); });
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(700);
      const tap = async (q) => { await p.evaluate((x) => { const el = document.querySelector(x); if (el && !el.hidden) el.click(); }, q); await p.waitForTimeout(250); };
      for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) await tap(q);
      await p.waitForSelector('.nz.is-in', { timeout: 60000 });
      const shot = (tag = '') => p.screenshot({ path: `${out}/${k}${tag}-${name}.png` });
      if (video) await p.waitForTimeout(12000);
      else if (k in EVE) { for (let i = 0; i < 3; i++) await tap('.nz__skip'); await p.waitForTimeout(1500); await shot(); if (name !== 'wide') { await p.evaluate(() => document.querySelector(':is(.jny__turn, .jny__meet)')?.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70)); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/${k}-choices-${name}.png` }); } if (!(await p.$('.jny__meet')) || !(await p.evaluate(() => document.querySelector('.jny__meet').offsetParent))) { bad += 1; console.log(name, k, 'no choice to see'); } }
      else {
        if (/door/.test(k)) { // as they see to it, and just after
          await p.waitForFunction(() => /open$/.test(document.querySelector('.jny__say')?.textContent ?? ''), null, { timeout: 30000, polling: 30 }).catch(() => { bad += 1; console.log(name, k, 'the door was never seen to'); });
          await p.waitForTimeout(150); await shot('-open');
        } else { await tap('.nz__skip'); await p.waitForTimeout(1500); await shot(); }
      }
      const wrong = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('.jny button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 20)}`)].filter(Boolean));
      if (wrong.length) { bad += 1; console.log(name, k, wrong.join(', ')); }
      const film = p.video(); await c.close(); if (film) renameSync(await film.path(), `${out}/${k}-${name}.webm`);
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
