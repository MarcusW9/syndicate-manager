import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { homeHall, openHall, syncHalls } from '../src/core/halls.js';
import { districtOpen, jobUnlocked, postJobs, tickJobs, SILT_HALLS } from '../src/core/jobs.js';
import { exitRun, fillBrief, fill, startMission } from '../src/core/mission.js';
import { beatFor, behindOf, endingOf, oppositionOf } from '../src/core/endings.js';
import { checkJob } from '../src/core/jobcheck.js';
import { addOffer, jobAvailable, templateById } from '../src/core/jobs.js';
import { pickSite } from '../src/data/sites.js';
import { autoRun, sendOff } from '../src/core/autorun.js';
import { definingTemplates } from '../src/core/legend.js';

const FILTERS = 'above_the_waterline';
const SURVEY = 'before_the_survey';
const DEEDS = 'land_under_water';
const offer = (state, id) => state.jobs.find((j) => j.templateId === id);
const crew = (state) => state.crew.slice(0, 3).map((op) => op.id);

function nearPromotion() {
  const state = createNewGame({ seed: 1 });
  state.halls.push({ ...homeHall(2, 500), district: 'nightMarket' });
  syncHalls(state);
  state.cash = 30000;
  state.reputation = 99;
  state.openings = { heights: { status: 'done' } };
  return state;
}

test('the third hall opens the Silt and the jobs follow each completed lead in order', () => {
  let state = nearPromotion();
  assert.equal(state.halls.length, 2, 'one hall short of the Silt');
  assert.equal(districtOpen(state, 'silt'), false);
  state.jobGates = false;
  for (const id of [FILTERS, SURVEY, DEEDS]) assert.equal(jobUnlocked(state, id), false);
  const board = structuredClone(state);
  postJobs(board, 20);
  for (const id of [FILTERS, SURVEY, DEEDS]) assert.equal(offer(board, id), undefined);
  assert.ok(definingTemplates({ ...state, jobGates: true, reputation: 0 }).every((tpl) => ![FILTERS, SURVEY, DEEDS].includes(tpl.id)));

  state = openHall(state, 'heights');
  assert.equal(state.halls.length, SILT_HALLS, 'the third hall opens the Silt');
  assert.equal(districtOpen(state, 'silt'), true);
  assert.equal(districtOpen(state, 'amberReach'), false);
  assert.equal(districtOpen(state, 'ironPeak'), false);
  assert.equal(offer(state, FILTERS)?.clientId, 'ferryman');
  assert.match(offer(state, FILTERS).id, /d$/, 'the Ferryman\'s introduction is to the Pump House');
  assert.equal(offer(state, SURVEY), undefined);

  for (const [id, client, stage] of [[FILTERS, 'ferryman', 'survey'], [SURVEY, 'okonkwo', 'deeds'], [DEEDS, 'fung', 'open']]) {
    state.activeMission = null;
    for (const op of state.crew) { op.condition.injury = 'healthy'; op.condition.fatigue = 0; }
    assert.equal(offer(state, id)?.clientId, client);
    state = autoRun(startMission(state, offer(state, id).id, crew(state), 'stealth'), 'steady');
    assert.equal(state.activeMission.result.outcome, 'completed');
    assert.equal(state.siltProgress, stage);
  }
  assert.equal(jobUnlocked(state, FILTERS), true);
  assert.equal(jobUnlocked(state, SURVEY), true);
  assert.equal(jobUnlocked(state, DEEDS), false);
});

test('expired leads return, but a lead already in progress is not reposted', () => {
  let state = openHall(nearPromotion(), 'heights');
  const first = offer(state, FILTERS);
  state.day = first.expiresDay + 1;
  tickJobs(state);
  assert.notEqual(offer(state, FILTERS)?.id, first.id);
  state = sendOff(state, offer(state, FILTERS).id, crew(state), 'stealth', 'steady');
  assert.equal(state.awayJobs[0].mission.templateId, FILTERS);
  state.day += 1;
  tickJobs(state);
  assert.equal(offer(state, FILTERS), undefined);
  assert.equal(offer(state, SURVEY), undefined);
});

test('abandoning the filter run does not close the Silt or reveal the survey', () => {
  let state = openHall(nearPromotion(), 'heights');
  state = startMission(state, offer(state, FILTERS).id, crew(state), 'stealth');
  exitRun(state, state.activeMission, { text: 'Leave', choice: 'Leave', report: 'The crew left.' });
  assert.equal(state.activeMission.result.outcome, 'aborted');
  assert.equal(state.siltProgress, 'filters');
  assert.equal(districtOpen(state, 'silt'), true);
  state.activeMission = null;
  state.day += 1;
  tickJobs(state);
  assert.ok(offer(state, FILTERS));
  assert.equal(offer(state, SURVEY), undefined);
});

test('the filters can go to three places, and the words name the place on the map (2026-12-28)', () => {
  const tpl = templateById(FILTERS), NAMES = { 'pump-house': 'the Pump House', 'high-water-kitchen': 'the High Water Kitchen', 'battery-shed': 'Uncle Po’s Yard' }, seen = new Set();
  const base = openHall(nearPromotion(), 'heights'), others = (at) => Object.entries(NAMES).filter(([k]) => k !== at).map(([, n]) => n.replace('the ', ''));
  for (let n = 0; n < 40; n++) {
    base.jobs = []; addOffer(base, FILTERS);
    const { id } = base.jobs[0], at = pickSite('silt', id, FILTERS).parts.target; seen.add(at);
    assert.match(id, /e$/); assert.equal(endingOf(tpl, id).words.goal, NAMES[at]);
    const brief = fillBrief(tpl, id); assert.doesNotMatch(brief, /[{}]/); for (const o of others(at)) assert.ok(!brief.includes(o), `${at}: ${brief}`);
    const am = startMission(base, id, crew(base), 'stealth').activeMission, run = { ...base, activeMission: am };
    const beats = tpl.beats.map((b, i) => fill(endingOf(tpl, id).beats?.[i] ?? b, run, am)); for (const b of beats) for (const o of others(at)) assert.ok(!b.includes(o), `${at}: ${b}`);
    for (const c of tpl.crises) for (const text of [c.text, ...c.choices.flatMap((ch) => [ch.label, ch.success, ch.failure])]) assert.doesNotMatch(fill(text, run, am), /[{}]/);
    assert.ok(fill(tpl.crises.find((c) => c.id === 'slack_water').text, run, am).includes(`to ${NAMES[at]} goes`));
  }
  assert.equal(seen.size, 3);
  assert.equal(endingOf(tpl, 'job-3d').words.goal, 'the Pump House'); assert.equal(endingOf(tpl, 'job-3').words.goal, 'the Pump House', 'an offer from before the maps');
  assert.equal(endingOf(templateById(SURVEY), 'job-3e'), null);
});

test('the job checker reads the endings', () => {
  const tpl = templateById(FILTERS), bad = { ...tpl, endings: { ...tpl.endings, 'battery-shed': { beats: { 9: 'x' }, words: {} } } };
  assert.deepEqual(checkJob({ ...tpl, crises: tpl.crises.slice(0, 6) }).errors, []);
  assert.ok(checkJob(bad).errors.some((e) => /no beat 9/.test(e))); assert.ok(checkJob(bad).errors.some((e) => /unknown token \{goal\}/.test(e)));
});

const THREE = ['heron_walked_off', 'short_on_the_count', 'high_water_full_house'];

test('the Silt\'s other work comes after the Ferryman\'s filters', () => {
  for (const id of THREE) for (const [stage, open] of [[null, false], ['filters', false], ['survey', true], ['open', true]]) assert.equal(jobAvailable({ siltProgress: stage }, templateById(id)), open, `${id} ${stage}`);
});

test('each of the three draws who is behind it, and the run always gives that answer and no other (2026-12-29)', () => {
  const base = openHall(nearPromotion(), 'heights');
  for (const id of THREE) {
    const tpl = templateById(id), tied = tpl.crises.filter((c) => c.behind), told = {}, stories = new Set();
    for (let n = 0; n < 120; n++) {
      base.jobs = []; addOffer(base, id, { rng: () => 0.5 });
      const job = base.jobs[0], who = behindOf(tpl, job.id), am = startMission(base, job.id, crew(base), 'stealth').activeMission;
      const seen = [...am.queue, ...(am.finale ?? [])].filter((q) => q.type === 'crisis').map((q) => tied.find((c) => c.id === q.id)?.behind).filter(Boolean);
      assert.deepEqual(seen, [who.id], `${id} ${job.id}`); told[who.id] = (told[who.id] ?? 0) + 1;
      const run = { ...base, activeMission: am }, beats = tpl.beats.map((_, i) => fill(beatFor(tpl, i, job.id, job.variant), run, am));
      for (const b of beats) assert.doesNotMatch(b, /[{}]|undefined/); stories.add(beats.join('|'));
      assert.equal(oppositionOf(tpl, job.id), who.opposition ?? null);
    }
    assert.deepEqual(Object.keys(told).sort(), tpl.behind.map((b) => b.id).sort()); for (const n of Object.values(told)) assert.ok(n >= 24, `${id}: ${JSON.stringify(told)}`);
    assert.ok(stories.size >= 50, `${id}: ${stories.size} ways of telling it in 120`);
  }
  assert.equal(behindOf(templateById(SURVEY), 'job-3e'), null); assert.equal(oppositionOf({ opposition: 'police' }, 'job-3e'), 'police');
});

test('the job checker wants one crisis for each answer', () => {
  const tpl = templateById('heron_walked_off'), own = tpl.crises.filter((c) => /^heron/.test(c.id));
  assert.deepEqual(checkJob({ ...tpl, crises: own }).errors, []);
  assert.ok(checkJob({ ...tpl, crises: own.filter((c) => c.behind !== 'scrap') }).errors.some((e) => /behind scrap/.test(e)));
  assert.ok(checkJob({ ...tpl, crises: own, behind: tpl.behind.slice(1) }).errors.some((e) => /nobody called "scrap"/.test(e)));
});
