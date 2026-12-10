import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { homeHall, openHall, syncHalls } from '../src/core/halls.js';
import { districtOpen, jobUnlocked, postJobs, tickJobs, SILT_HALLS } from '../src/core/jobs.js';
import { exitRun, startMission } from '../src/core/mission.js';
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
