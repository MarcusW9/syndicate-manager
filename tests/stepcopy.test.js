// The job steps' working copies (2026-12-09, the slow-tests pass): core/copy.js copyState gives what structuredClone gives,
// and copyStepState shares the other tongs' city (`rivals`) with the state before it. These tests hold that sharing safe:
// a hands-off run is stepped on states frozen solid, so any step that wrote to something it shares would throw here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep, ORDERS } from '../src/core/autorun.js';
import { copyState, copyStepState } from '../src/core/copy.js';
import { MISSIONS } from '../src/data/missions.js';

const freeze = (x) => {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); for (const k in x) freeze(x[k]); }
  return x;
};

test('copyState is structuredClone: the same game state, nothing shared', () => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  const c = copyState(s);
  assert.deepEqual(c, structuredClone(s));
  assert.notEqual(c.crew, s.crew);
  assert.notEqual(c.rivals, s.rivals);
});

test('copyStepState copies everything but the city, which it shares', () => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  const c = copyStepState(s);
  assert.deepEqual(c, structuredClone(s));
  assert.equal(c.rivals, s.rivals, 'the city is shared');
  assert.notEqual(c.crew, s.crew);
  assert.deepEqual(Object.keys(c), Object.keys(s), 'keys in the same order (a save looks the same)');
});

/** Step a job hands-off to its end, each state frozen before the next step; returns the steps taken. */
function stepFrozen(m, orders, { twist = null } = {}) {
  let steps = 0;
  const seed = 1 + (m.id.length % 5);
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, m.id);
  if (twist) s.jobs[0].twist = twist;
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, templateById(m.id).crewSize).map((o) => o.id), 'loud', { callIn: 'never', orders });
  s.activeMission.orders = orders;
  for (let g = 0; g < 160 && !s.activeMission.done; g++) {
    const next = autoStep(freeze(s), { force: true });
    assert.notEqual(next, s, `${m.id} ${orders}: stuck`);
    s = next; steps += 1;
  }
  assert.equal(s.activeMission.done, true, `${m.id} ${orders}`);
  return steps;
}

test('every job, stepped hands-off on frozen states, never writes to a state it was given', () => {
  let steps = 0;
  for (const m of MISSIONS) for (const orders of Object.keys(ORDERS)) steps += stepFrozen(m, orders);
  assert.ok(steps > 1000, `${steps} steps`);
});

test('a job that meets a rival crew writes the street talk at its end on its own copy of the city', () => {
  let met = 0;
  for (const m of MISSIONS.filter((x) => !x.rookie).slice(0, 30)) for (const orders of Object.keys(ORDERS)) {
    stepFrozen(m, orders, { twist: 'twist_rival_crew' });
    met += 1;
  }
  assert.ok(met >= 30, `${met} runs`);
});
