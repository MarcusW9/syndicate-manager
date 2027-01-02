// Capture (2027-01-01, ui/ninesRun.js mountNines, ui/cutaway.js `roam`): runners exploring the Nines, watched. A calm day, a scuffle won and one lost, at
// 390x844, 844x390, 1280x860 and 360x740, with three, two and one runner, and with reduced motion. Then the days they reach a new part of the block: a
// picture on each flight of stairs, and then a lap to see that they take the stairs once. Waits for what the day brought to show, and prints anything wrong. Run: node scripts/capture-nines-watch.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability } from '../src/core/crew.js';
import { ninesOf, newsOf, sendRun, dayIn, zoneOn } from '../src/core/nines.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
/** The first day of a run by `size` runners that `want` says yes to. */
function day(size, want) {
  for (let seed = 1; seed < 200; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < 8) s = advanceDay(s);
    Object.assign(s.crew[0], { tier: 'veteran', traits: ['veteran'] });
    s = sendRun(s, s.crew.filter((o) => availability(s, o).ok).slice(0, size).map((o) => o.id), 'call');
    for (let i = 0; i < 14 && ninesOf(s).crewIds.length; i++) { s = advanceDay(s); if (ninesOf(s).crewIds.length && want(newsOf(s), dayIn(s))) return s; }
  }
  throw new Error('no such day');
}
const calm = (n) => n.got && !n.fight, won = (n) => n.fight === 'won', lost = (n) => n.fight === 'lost';
const SHOTS = [['phone', 390, 844, 3, calm], ['phone-won', 390, 844, 3, won], ['side-won', 844, 390, 3, won], ["side-lost", 844, 390, 2, lost], ['desk-won', 1280, 860, 3, won], ['desk-lost', 1280, 860, 3, lost],
  ['small-two', 360, 740, 2, won], ['one-won', 390, 844, 1, won], ['one-lost', 390, 844, 1, lost], ['still', 390, 844, 3, won, 'reduce']];
const on = (day, like = (n) => n.got) => (n, d) => d === day && like(n);
// The days of stairs: [name, width, height, runners, the day, reduced motion]
const STAIRS = [['up-works', 390, 844, 3, on(4)], ['up-flats', 390, 844, 3, on(8)], ['down-cellars', 390, 844, 3, on(13)], ['side-cellars', 844, 390, 3, on(13)], ['side-works', 844, 390, 2, on(4)], ['desk-flats', 1280, 860, 3, on(8)], ['desk-cellars', 1280, 860, 3, on(13, won)],
  ['still-cellars', 390, 844, 3, on(13), 'reduce']];
const metal = (n) => n.got && n.room === 'metal' && !n.fight, SPARKS = [['sparks', 390, 844, 1, metal], ['sparks-desk', 1280, 860, 1, metal], ['sparks-still', 390, 844, 1, metal, 'reduce']];
/** How many flights that day has: 0 on any but the first in a new part. */
const flightsOn = (s) => { const d = dayIn(s), f = { market: 0, works: 1, flats: 2, cellars: 0 }; return d < 2 ? 0 : Math.abs(f[zoneOn(d).id] - f[zoneOn(d - 1).id]); };
const root = new URL('..', import.meta.url).pathname, bad = [];
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch();
/** The page open on the run. The clock is ours: nothing moves but in `until`, so a minute of it takes a second or two and is the same every time. */
async function open([name, width, height, size, want, reducedMotion]) {
  const s = day(size, want), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion })).newPage(), say = (m) => bad.push(`${name}: ${m}`);
  p.on('pageerror', (e) => say(e.message));
  await p.addInitScript(() => {
    let now = 0, due = []; window.requestAnimationFrame = (fn) => due.push(fn);
    const q = (x) => document.querySelector(x), shown = (x) => { const el = q(x); return !!el && !el.hidden; };
    /** A runner on a stair has no shadow: how many of the first `k` are on one. */
    const climbing = (k) => [...document.querySelectorAll('.nz .nz__shade')].slice(0, k).filter((x) => x.style.visibility === 'hidden').length;
    const is = { got: () => shown('.nz__talk.is-got'), hurt: () => shown('.nz__talk.is-hurt'), news: () => shown('.nz__talk:is(.is-got, .is-hurt)'), down: () => !!q('.nz .rd-fig.is-shut'), stair: (k) => climbing(k) === k, flat: (k) => !climbing(k), never: () => false };
    /** How far along each of the first `k` runners is from the first of them. */
    const apart = (k) => { const x = [...document.querySelectorAll('.nz .nz__at')].slice(0, k).map((el) => Number(/translate3d\((-?[\d.]+)px/.exec(el.style.transform)?.[1])); return x.map((v) => v - x[0]); };
    /** Run the scene until that is so, or for so many seconds. { ok, climbed: was anybody on a stair, jump: the furthest a runner moved in one frame, beside the first } */
    window.lines = []; let up = ''; // what people have said to them, in order
    const hear = () => { const el = q('.nz__talk'), t = shown('.nz__talk') && !el.matches('.is-got, .is-hurt') ? el.textContent : ''; if (t && t !== up) window.lines.push(t); up = t; };
    window.until = (what, secs, k) => {
      let climbed = false, jump = 0, was = null;
      for (let n = 0; n < secs * 25; n++) {
        const run = due; due = []; now += 40; for (const fn of run) fn(now); hear();
        const at = apart(k); if (was) jump = Math.max(jump, ...at.map((x, i) => Math.abs(x - was[i]))); was = at; climbed ||= climbing(k) > 0;
        if (is[what](k)) return { ok: true, climbed, jump };
      }
      return { ok: false, climbed, jump };
    };
  });
  await p.goto('http://localhost:5195/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s); await p.reload();
  const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(150); };
  const until = (what, secs = 60) => p.evaluate(([w, n, k]) => window.until(w, n, k), [what, secs, size]), shot = (n) => p.screenshot({ path: `${out}/${name}-${n}.png` });
  await tap('[data-action="nav"][data-id="jobs"]'); await tap('[data-action="jobs-tab"][data-id="side"]'); await tap('[data-action="nines-open"]');
  await p.waitForSelector('.ninesview .nz.is-in', { timeout: 20000 }); await p.waitForTimeout(500); // the block fades in
  const treads = await p.evaluate(() => document.querySelectorAll('.nz .nz-tread').length), flights = flightsOn(s);
  if (treads !== flights) say(`${treads} flights of stairs, not ${flights}`);
  return { s, p, say, tap, until, shot, flights };
}
/** What the day brought, over their heads and all of it on the screen, with nobody left lying down. */
async function news({ s, p, say, until, shot }, n) {
  if (!(await until(newsOf(s).got ? 'got' : 'hurt')).ok) say('the day’s news never came');
  await until('never', 0.7); await shot(n);
  const f = await p.evaluate(() => { const v = document.querySelector('.ninesview').getBoundingClientRect(), t = document.querySelector('.nz__talk').getBoundingClientRect(); return { wide: document.documentElement.scrollWidth - innerWidth, out: t.left < v.left - 1 || t.right > v.right + 1 || t.top < v.top - 1 || t.bottom > v.bottom + 1, down: document.querySelectorAll('.nz .rd-fig.is-shut').length }; });
  if (f.wide > 0 || f.out || f.down) say(JSON.stringify(f));
}
async function one(x) {
  const o = await open(x), { s, p, say, tap, until, shot } = o;
  await p.evaluate(() => { window.stage = document.querySelector('.ninesview .nz'); });
  await tap('[data-action="nines-back"][data-id="full"]'); if (!(await p.evaluate(() => document.querySelector('.ninesview .nz') === window.stage))) say('a redraw started the scene again');
  await p.evaluate(() => window.scrollTo(0, 0));
  if (newsOf(s).fight && !x[5]) { if (!(await until('down')).ok) say('nobody went down'); await shot(1); }
  await news(o, 2); await p.close();
}
/** The metal shop: its sparks fly (two looks a moment apart differ), and with reduced motion they hang there. */
async function sparks(x) {
  const { p, say, until, shot } = await open(x), look = () => p.evaluate(() => [...document.querySelectorAll('.nz-sparks > i')].map((el) => getComputedStyle(el).transform).join());
  await p.evaluate(() => window.scrollTo(0, 0)); await until('news'); const a = await look(); await shot(1); await p.waitForTimeout(250); const b2 = await look(); await shot(2); await p.waitForTimeout(250); await shot(3);
  if (!a || (a === b2) !== !!x[5]) say('the sparks are wrong');
  await p.close();
}
/** A day of stairs: a picture before them, one on each flight and one of the news, then a lap (about 75 seconds) with no stairs in it, nobody jumping about and nobody saying the same thing twice. */
async function stairs(x) {
  const o = await open(x), { p, say, until, shot, flights } = o, still = x[5];
  await p.evaluate(() => window.scrollTo(0, 0)); await until('never', 0.1); if (!still) await shot(0);
  for (let n = 1; n <= flights && !still; n++) {
    if (!(await until('stair', 20)).ok) say(`never all on flight ${n}`); await shot(n);
    if (!(await until('flat', 20)).ok) say(`never came off flight ${n}`);
  }
  await news(o, 'news');
  const after = await until('never', still ? 10 : 90); const lines = await p.evaluate(() => window.lines), twice = lines.filter((t, i) => lines.indexOf(t) !== i); if (twice.length || (!still && lines.length < 8)) say(`${lines.length} lines, said twice: ${twice.join(' / ')}`);
  if (after.climbed) say('took the stairs again'); if (after.jump > 25) say(`somebody jumped ${after.jump.toFixed(0)}`);
  await p.close();
}
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5195/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const all = [...SHOTS.map((x) => () => one(x)), ...STAIRS.map((x) => () => stairs(x)), ...SPARKS.map((x) => () => sparks(x))];
  await Promise.all([0, 1, 2].map(async () => { while (all.length) await all.shift()(); }));
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
console.log(bad.length ? bad.join('\n') : 'All fine');
