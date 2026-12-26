// Capture (a long job's own screen, ui/jobroad.js, 2026-12-26): in each district, a crew's days on a job with stops: the first stop on the way
// and told, a day after it, the fight's call on the job's day; a stop seen again; a trail job; motion off; the call taken and handed back. Phone and
// landscape. Builds the states with the game's own core and loads them into the page. Run: node scripts/capture-jobroad.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { MISSIONS } from '../src/data/missions.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { letThemFight } from '../src/core/away.js';
import { jobRoad } from '../src/core/jobroad.js';
import { STREETS } from '../src/ui/journeyStreet.js';
import { hashRng } from '../src/core/rng.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
/** A run's days, each { s, r }, fights let go. */
function run(tpl, seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  for (const o of s.crew) for (const k in o.stats) o.stats[k] += 4;
  addOffer(s, tpl, { rng: hashRng('capture', seed) }); const job = s.jobs.at(-1);
  s = sendOff(s, job.id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', 'steady', { callIn: 'never', watchFights: true });
  const days = [];
  for (let d = 0; d < 12 && s.awayJobs?.length; d++) { const r = jobRoad(s, job.id); if (!r) break; days.push({ s, r, id: job.id }); s = r.fight ? letThemFight(s, job.id) : advanceDay(s); }
  return days;
}
/** The first run in a district that has a stop to see, a day after it and a fight that calls. */
function pick(district) {
  const tpls = MISSIONS.filter((t) => t.district === district && !t.maps);
  let best = null;
  for (let seed = 1; seed < 9; seed++) for (const t of tpls) {
    const days = run(t.id, seed); const first = days.find((x) => x.r.stops[0]?.done);
    if (!first) continue; best ??= days;
    if (days.some((x) => x.r.fight) && days.some((x) => x.r.day === 2)) return days;
  }
  return best;
}
const shots = Object.keys(STREETS).map((d) => [d, pick(d)]);
const trail = [1, 2, 3, 4, 5, 6].map((n) => run('kidnap', n)).find((d) => d.some((x) => x.r.stops[0]?.done));

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const load = async (p, st) => { await p.goto('http://localhost:5196/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(400); };
const watch = async (p, { s }) => {
  await load(p, s); await vis(p, '[data-action="nav"][data-id="city"]').click();
  const row = p.locator('.outrow').first(); await row.waitFor();
  if (!(await vis(p, '[data-action="road-open"]').count())) await vis(p, '.outrow summary').click();
  await vis(p, '[data-action="road-open"]').click();
};
try {
  await Promise.all([['phone', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]].map(async ([tag, vp]) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); p.on('pageerror', (e) => { console.error(tag, e.stack); process.exitCode = 1; });
    const full = tag === 'phone', shot = (n, f = full) => p.screenshot({ path: `${out}/${n}-${tag}.png`, fullPage: f });
    for (const [i, [d, days]] of shots.entries()) {
      const first = days.find((x) => x.r.stops[0]?.done), later = days.find((x) => x.r.day === 2 && !x.r.fight), fight = days.find((x) => x.r.fight);
      console.log(tag, d, first.r.name, first.r.stops.map((x) => x.id).join(), later ? 'day 2' : '', fight ? `fight day ${fight.r.day} ${fight.r.foes}` : 'no fight');
      await watch(p, first); await p.waitForTimeout(1500); await shot(`0${i + 1}-${d}-a-going`);
      await p.waitForTimeout(3300); await shot(`0${i + 1}-${d}-b-told`);
      if (later) { await watch(p, later); await p.waitForTimeout(5000); await shot(`0${i + 1}-${d}-c-day-2`); }
      if (fight) { await watch(p, fight); await p.waitForTimeout(1500); await shot(`0${i + 1}-${d}-d-fight`); }
      if (i === 0 && later) {
        await watch(p, later); await vis(p, '[data-action="road-again"]').click(); await p.waitForTimeout(1200); await shot('06-again', false);
        await vis(p, '[data-road-skip]').click(); await p.waitForTimeout(700); await shot('07-again-told', false);
        await p.waitForTimeout(2600); await shot('08-back-to-today', false);
      }
    }
    const t = trail.find((x) => x.r.stops[0]?.done); await watch(p, t); await p.waitForTimeout(5000); await shot('09-trail');
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) { console.error(`${tag}: the page is ${wide}px too wide`); process.exitCode = 1; }
    const small = await p.evaluate(() => [...document.querySelectorAll('.jrd button')].filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.className || x.dataset.action)); if (small.length) { console.error(tag, 'under 44px:', small); process.exitCode = 1; }
    await p.emulateMedia({ reducedMotion: 'reduce' }); await watch(p, shots[1][1].find((x) => x.r.stops[0]?.done)); await p.waitForTimeout(800); await shot('10-motion-off');
    if (await p.locator('[data-road-skip]').count()) { console.error('motion off, and still a walk to skip'); process.exitCode = 1; }
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    const f = shots.map(([, d]) => d.find((x) => x.r.fight)).find(Boolean); await watch(p, f); await vis(p, '[data-action="choice-pick"]').click().catch(() => {});
    await vis(p, '[data-action="take-call"]').click(); await p.waitForTimeout(1500); await shot('11-call-taken', false);
    await p.close();
  }));
} finally {
  await b.close();
  process.kill(-srv.pid);
}
