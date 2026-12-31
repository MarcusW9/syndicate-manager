// Capture (2026-12-30): Today's Out now slide with one, three and five crews out and with a row open, on a tablet on its side,
// a desktop, a phone and a phone on its side. Also prints how much of the panel the map and the rows fill, and any row whose
// words run under its link. Then Where they went today, with two crews back and their reports read. Run: node scripts/capture-today-feed.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const out = process.argv[2];
if (!out) throw new Error('Usage: node scripts/capture-today-feed.mjs <out dir>');
mkdirSync(out, { recursive: true });

/** `jobs` hands-off jobs and a journey if there is room, a day in. */
function crewsOut(n) {
  let s = createNewGame({ seed: 3, startCrew: 'fresh' });
  const base = structuredClone(s.crew);
  for (let k = 0; k < 4; k++) s.crew.push(...structuredClone(base).map((o, i) => ({ ...o, id: `${o.id}-${k}`, handle: `${o.handle}${k}${i}` })));
  const free = () => s.crew.filter((o) => !o.condition.awayUntil || o.condition.awayUntil <= s.day).map((o) => o.id);
  const keep = s.jobs;
  for (const t of ['container409', 'penthouse', 'clinic', 'kidnap'].slice(0, n > 2 ? n - 1 : n)) {
    s.jobs = [];
    addOffer(s, t);
    s = sendOff(s, s.jobs[0].id, free().slice(0, templateById(t).crewSize), 'stealth', 'steady', { callIn: 'never' });
  }
  s.jobs = keep;
  if (n > 2) s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: free().slice(0, 2) });
  return advanceDay(s);
}

/** Two short jobs, played until both are home the same day, their reports read. */
function crewsBack() {
  for (let seed = 1; seed < 40; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    const free = () => s.crew.filter((o) => !o.condition.awayUntil || o.condition.awayUntil <= s.day).map((o) => o.id), keep = s.jobs;
    for (const t of ['container409', 'clinic']) { s.jobs = []; addOffer(s, t); s = sendOff(s, s.jobs[0].id, free().slice(0, templateById(t).crewSize), 'stealth', 'steady', { callIn: 'never' }); }
    s.jobs = keep;
    for (let i = 0; i < 4; i++) {
      s = advanceDay(s);
      const home = s.inbox.filter((m) => m.type === 'report' && m.back?.away && m.day === s.day);
      if (home.length === 2) { for (const m of home) m.read = true; return s; }
    }
  }
  throw new Error('no day with two crews back');
}

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const browser = await chromium.launch();
try {
  for (let i = 0; i < 60; i++) { if (await fetch('http://localhost:5193/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const states = { one: crewsOut(1), three: crewsOut(3), five: crewsOut(5) }, back = crewsBack();
  const sizes = { tablet: [1210, 834], wide: [1440, 900], phone: [390, 844], side: [844, 390] };
  let n = 80;
  for (const [size, [width, height]] of Object.entries(sizes)) {
    const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5193/');
    for (const [name, s] of Object.entries(states)) {
      if (name !== 'three' && (size === 'wide' || size === 'side')) continue;
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload();
      await p.waitForSelector('.dfeed');
      const slide = await p.evaluate(() => [...document.querySelectorAll('.dfeed__slide')].findIndex((e) => e.querySelector('.dfeed__out')));
      const pick = p.locator('.dfeed__dot').nth(slide);
      if (await pick.count()) await pick.click();
      const look = async (tag) => {
        await p.waitForTimeout(700);
        await p.evaluate(() => { const y = document.querySelector('.dfeed').getBoundingClientRect(); if (y.bottom > innerHeight) document.querySelector('.dfeed').scrollIntoView({ block: 'start' }); if (y.bottom > innerHeight && innerWidth < 1100) scrollBy(0, -110); });
        await p.screenshot({ path: `${out}/${n++}-out-now-${tag}-${size}.png` });
        console.log(size, tag, JSON.stringify(await p.evaluate(() => {
          const h = (q) => { const e = [...document.querySelectorAll('.dfeed__slide')].find((x) => x.querySelector('.dfeed__out')).querySelector(q); return Math.round(e.getBoundingClientRect().height); };
          const under = [...document.querySelectorAll('.dfeed__out .outrow')].filter((r) => {
            const a = r.querySelector('.outrow__act, .outrow__back'), t = r.querySelector('.outrow__mid');
            if (!a || !t) return false;
            const range = document.createRange(); range.selectNodeContents(a);
            const x = range.getBoundingClientRect(), y = t.getBoundingClientRect();
            return x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top;
          }).length;
          const cut = [...document.querySelectorAll('.dfeed__out .outrow__name, .dfeed__out .outrow__sub')].filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent);
          return { slide: h('.dfeed__mapwrap') + h('.dfeed__open'), feed: h('.dfeed__mapwrap'), map: h('.dfeed__map'), rows: h('.outrows'), overlaps: under, cut };
        })));
      };
      await look(name);
      if (name === 'three') { await p.locator('.dfeed__out .outrow__row').first().click(); await look('open'); }
    }
    if (size === 'tablet') { // turned upright and back: the painted city must still sit under its drawing
      const at = () => p.evaluate(() => { const m = document.querySelector('.dfeed__out').closest('.dfeed__mapwrap').querySelector('.dfeed__map'), v = m.querySelector('svg').getAttribute('viewBox').split(' ').map(Number); return { box: [m.clientWidth, m.clientHeight], shape: +(m.clientWidth / m.clientHeight - v[2] / v[3]).toFixed(3), scale: +(new DOMMatrix(getComputedStyle(m.querySelector('.cm-model__world')).transform).a - m.clientWidth / v[2]).toFixed(3) }; });
      for (const v of [[834, 1210], [1210, 834]]) { await p.setViewportSize({ width: v[0], height: v[1] }); await p.waitForTimeout(400); console.log('turned', v.join('x'), JSON.stringify(await at())); }
    }
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, back);
    await p.reload();
    await p.waitForSelector('.dfeed');
    await p.locator('.dfeed__dot').nth(await p.evaluate(() => [...document.querySelectorAll('.dfeed__slide')].findIndex((e) => e.querySelector('.dfeed__list')))).click();
    await p.waitForTimeout(700);
    await p.evaluate(() => { if (innerWidth < 1100) { document.querySelector('.dfeed').scrollIntoView({ block: 'start' }); scrollBy(0, -110); } });
    await p.screenshot({ path: `${out}/9${2 + Object.keys(sizes).indexOf(size)}-where-they-went-${size}.png` });
    console.log(size, 'back', JSON.stringify(await p.evaluate(() => { const w = document.querySelector('.dfeed__list').closest('.dfeed__mapwrap'), h = (e) => Math.round(e.getBoundingClientRect().height); return { slide: h(w.parentElement), beside: h(w), map: h(w.querySelector('.dfeed__map')), gap: Math.round(w.nextElementSibling.getBoundingClientRect().top - w.querySelector('.dfeed__map').getBoundingClientRect().bottom) }; })));
    await p.close();
  }
} finally {
  await browser.close();
  process.kill(-srv.pid);
}
