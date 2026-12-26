// A long job's days on the street (core/jobroad.js, ui/jobroad.js, 2026-12-26): which stop is on which day and how each went, read from what the
// job recorded and never from its words; the page says so, answers the crew's call, and hands over to the report; and every stop has somewhere
// to stand in the pictures. The street itself is a picture (scripts/capture-jobroad.mjs looks at it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { sendOff, autoStep } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { letThemFight, crewsOut, takeCall, canLetRun } from '../src/core/away.js';
import { jobRoad } from '../src/core/jobroad.js';
import { hashRng } from '../src/core/rng.js';
import { PREP_STOPS, prepStopById } from '../src/data/prepStops.js';
import { MISSIONS } from '../src/data/missions.js';
import { V } from '../src/ui/view.js';
import { STREETS, STANDS, ORDINARY, SPOTLIT, roadStreet, LONG } from '../src/ui/journeyStreet.js';

/** A crew sent on `id`, or null when it can't be. */
function sent(id, seed, opts = {}) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  for (const o of s.crew) for (const k in o.stats) o.stats[k] += 4;
  addOffer(s, id, { rng: hashRng('road-test', seed) });
  const job = s.jobs.at(-1);
  s = sendOff(s, job.id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', 'steady', { callIn: 'never', watchFights: true, ...opts });
  return s.awayJobs?.length ? { s, id: job.id, prep: job.prep ?? [] } : null;
}
/** Every day of a job, as its screen reads it; fights let go. */
function days(run) {
  const out = []; let { s } = run;
  for (let d = 0; d < 12 && s.awayJobs.length; d++) {
    const r = jobRoad(s, run.id); out.push({ s, r });
    s = r.fight ? letThemFight(s, run.id) : r.waiting ? { ...s, awayJobs: [] } : advanceDay(s);
  }
  return { out, end: s };
}
const runs = (id, n = 6) => Array.from({ length: n }, (_, i) => sent(id, i + 1)).filter(Boolean);

test('a job with stops has a road; a day job has none', () => {
  const s = createNewGame({ seed: 3, startCrew: 'fresh' });
  assert.equal(jobRoad(s, 'nothing'), null);
  assert.ok(runs('protection').length, 'the job can be sent');
  for (const { s: st, id } of runs('protection')) { assert.ok(jobRoad(st, id)); assert.equal(crewsOut(st)[0].road, true); }
});

test('one stop a day in the order planned, told only once it is reached, and how it went is what the job recorded', () => {
  let told = 0;
  for (const run of runs('protection', 12)) {
    for (const { s, r } of days(run).out) {
      const am = s.awayJobs[0].mission;
      assert.deepEqual(r.stops.map((x) => x.id), run.prep);
      r.stops.forEach((x, i) => {
        assert.equal(x.day, Math.min(r.days, i + 1));
        assert.equal(x.district, prepStopById(x.id).districts?.[0] ?? r.district);
        if (x.day > r.day) assert.ok(!x.reached && !x.done && x.report === null, 'a day ahead says nothing');
        if (!x.done) return;
        told += 1;
        const roll = am.events.find((e) => e.crisis === prepStopById(x.id).crisis.id && ['roll', 'sure'].includes(e.kind));
        assert.equal(x.won, roll.success); assert.equal(x.report, roll.report);
        const choice = prepStopById(x.id).crisis.choices.find((c) => c.id === roll.choiceId); const cost = (x.won ? choice.successCost : choice.failureCost) ?? {};
        assert.deepEqual(x.effect, { easier: cost.ease ?? 0, fewer: cost.dropCrisis ?? 0, alert: cost.alert ?? 0 });
      });
      assert.equal(r.easier, r.stops.reduce((n, x) => n + x.effect.easier, 0));
      if (r.day < r.days) assert.equal(r.did.length, 0, 'the job itself waits for its day');
    }
  }
  assert.ok(told > 10, `stops told: ${told}`);
});

test('a job with its own route shows the stops reached so far and the one they are on their way to, no further', () => {
  let more = 0; const routed = MISSIONS.filter((m) => m.maps).map((m) => m.id); assert.ok(routed.length >= 8);
  for (const id of routed) assert.ok(runs(id).length, `${id} can be sent`);
  for (const id of routed) for (const run of runs(id)) for (const { s, r } of days(run).out) {
    const been = s.awayJobs[0].mission.maps.path ?? [], ids = r.stops.map((x) => x.id);
    assert.deepEqual(ids.slice(0, been.length), been); assert.ok(ids.length <= been.length + 1); assert.deepEqual(r.stops.filter((x) => x.reached).map((x) => x.id), been);
    more += r.stops.length;
    for (const x of r.stops) assert.ok(typeof x.place === 'string' && !!x.arrive === x.reached, 'a place in words');
  }
  assert.ok(more > 0);
});

test('every stop has somewhere to stand: a section of its district, the tagged ones their own', () => {
  for (const [stop, at] of Object.entries(STANDS)) {
    const p = prepStopById(stop); assert.ok(p, stop);
    for (const [d, sec] of typeof at === 'string' ? p.districts.map((x) => [x, at]) : Object.entries(at)) assert.ok(STREETS[d].includes(sec), `${stop} ${d} ${sec}`);
  }
  for (const s of SPOTLIT) assert.ok(prepStopById(s));
  assert.deepEqual(Object.keys(ORDINARY).sort(), Object.keys(STREETS).sort());
  for (const [d, list] of Object.entries(ORDINARY)) assert.ok(list.every((x) => STREETS[d].includes(x)));
  for (const d of Object.keys(STREETS)) {
    const fits = PREP_STOPS.filter((p) => !p.districts || p.districts.includes(d)).map((p) => p.id);
    for (let i = 0; i < 60; i++) {
      const stops = [0, 7, 13].map((k) => fits[(i * 5 + k) % fits.length]).filter((x, n, a) => a.indexOf(x) === n);
      const st = roadStreet(9, `job-${i}`, d, stops);
      assert.deepEqual(st, roadStreet(9, `job-${i}`, d, stops), 'a job keeps its street');
      assert.equal(new Set(st.sections).size, LONG);
      for (const s of stops) {
        assert.ok(st.at[s] >= 0 && st.at[s] < LONG);
        const own = typeof STANDS[s] === 'object' ? STANDS[s][d] : STANDS[s];
        if (own) assert.equal(st.sections[st.at[s]], `street-${d}-${own}`);
      }
      assert.ok(st.door >= 0 && !Object.values(st.at).includes(st.door), 'the way in is a place of its own');
    }
  }
});

test('Watch them opens it, a past stop can be seen again, and Back goes where it was opened', async () => {
  const run = runs('protection').find((x) => x.prep.length && days(x).out.some(({ r }) => r.day === 2 && r.stops[0].done && !r.waiting));
  const at = days(run).out.find(({ r }) => r.day === 2 && !r.waiting);
  const app = await boot({ state: at.s });
  app.click('nav', 'city').click('city-tab', 'map');
  assert.match(app.html(), new RegExp(`data-action="road-open" data-id="${run.id}"`));
  app.click('road-open', run.id);
  assert.equal(app.tab(), 'jobs');
  assert.match(app.html(), /class="jny jrd/); assert.match(app.html(), new RegExp(`Day 2 of ${at.r.days}`));
  assert.ok(app.html().includes(at.r.stops[0].report.split('’')[0]));
  assert.match(app.html(), new RegExp(`data-action="road-again" data-id="${run.id}\\|${run.prep[0]}"`));
  app.click('road-again', `${run.id}|${run.prep[0]}`);
  assert.ok(app.html().toLowerCase().includes(prepStopById(run.prep[0]).place.slice(3).toLowerCase().replaceAll("'", '&#39;')));
  app.click('back');
  assert.equal(app.tab(), 'city'); assert.ok(!app.html().includes('jrd'));
});

test('a fight call is answered on the page, and when the job is over its report opens', async () => {
  const pick = runs('protection', 20).map((x) => ({ x, d: days(x) })).find(({ d }) => d.out.some(({ r }) => r.fight) && !d.end.awayJobs.length && d.end.inbox.some((m) => m.id.startsWith('report-')));
  assert.ok(pick, 'a run with a fight that ends');
  const at = pick.d.out.find(({ r }) => r.fight);
  const app = await boot({ state: at.s });
  app.click('nav', 'city').click('road-open', pick.x.id);
  assert.match(app.html(), /is-calling/); assert.match(app.html(), /Watch the fight/); assert.match(app.html(), /Let them fight it/);
  for (let i = 0; i < 6 && app.html().includes('class="jny jrd'); i++) app.click('let-fight', pick.x.id);
  assert.equal(app.tab(), 'inbox'); assert.match(app.html(), /Protection Run/);
  app.click('back'); assert.ok(!app.html().includes('jrd'));
});

test('a call taken on their page and handed back leads to their page again; taken anywhere else, to the city', async () => {
  let hit = null;
  for (let seed = 1; seed < 12 && !hit; seed++) {
    const run = sent('protection', seed, { callIn: 'every', watchFights: false }); if (!run) continue;
    let s = advanceDay(run.s); if (!crewsOut(s)[0]?.waiting) continue;
    const calling = s; s = takeCall(s, run.id);
    for (let i = 0; i < 20 && !canLetRun(s) && !s.activeMission.done; i++) s = autoStep(s, { force: true });
    if (canLetRun(s)) hit = { id: run.id, calling, live: s };
  }
  assert.ok(hit);
  let app = await boot({ state: hit.calling });
  app.click('nav', 'city').click('road-open', hit.id); assert.match(app.html(), /Take the call/);
  app.click('take-call', hit.id); assert.equal(V.road, hit.id, 'their page is kept while the call is on');
  app = await boot({ state: hit.live }); V.road = hit.id; V.screen = 'jobs';
  app.click('let-run'); assert.match(app.html(), /class="jny jrd/);
  app = await boot({ state: hit.live }); V.road = null;
  app.click('let-run'); assert.equal(app.tab(), 'city');
});
