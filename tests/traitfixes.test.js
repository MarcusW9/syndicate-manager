// Traits do what their cards say (2026-12-23): Redliner and Perfectionist on a loud job, Silver Tongue under threat, Steady Hands off the
// medic role and in fights, and a Veteran's and a Synergy partner's Nerve in fights. (The very hard bar: bornbatch3 and earned tests.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { crewRoll, stabiliserIn, canStabilise } from '../src/core/crew.js';
import { runnerOf, buildFight, resolveOrders } from '../src/core/fight.js';
import { runnerOf as oldRunnerOf } from '../src/core/battle.js';
import { makeRng } from '../src/core/rng.js';
import { addOffer } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';

const crew = () => createNewGame({ seed: 1 }).crew.map((o) => ({ ...o, traits: [], earned: [] }));
const as = (op, ...traits) => ({ ...op, traits });
const gap = (op, id, stat, ctx) => crewRoll([as(op, id)], stat, ctx).value - crewRoll([as(op)], stat, ctx).value;

test('Redliner and Perfectionist: a loud job, or one gone loud, counts as one step of alert from the start', () => {
  const op = crew()[0];
  for (const ctx of [{ approach: 'loud', alert: 0 }, { approach: 'loud', alert: 1 }, { approach: 'stealth', alert: 0, job: { loud: true } }]) {
    assert.equal(gap(op, 'redliner', 'tech', ctx), 1); assert.equal(gap(op, 'perfectionist', 'tech', ctx), -1);
  }
  assert.equal(gap(op, 'redliner', 'tech', { approach: 'loud', alert: 3 }), 3);
  assert.equal(gap(op, 'redliner', 'tech', { approach: 'stealth', alert: 0 }), -1);
  assert.equal(gap(op, 'perfectionist', 'tech', { approach: 'stealth', alert: 0 }), 1);
  assert.equal(gap(op, 'redliner', 'tech', { approach: 'loud', job: { side: true } }), 0, 'never on side work');
  assert.match(crewRoll([as(op, 'redliner')], 'tech', { approach: 'loud' }).notes.join('; '), /Redliner, a loud job \+1/);
});

test('Silver Tongue: +2 Social under threat, and only there', () => {
  const op = crew()[0]; const at = (stat, ...situations) => gap(op, 'silver_tongue', stat, { job: { situations } });
  assert.equal(at('social', 'threat'), 2); assert.equal(at('social', 'crowd'), 0); assert.equal(at('cool', 'threat'), 0);
});

test('Steady Hands: anyone with it can keep a crewmate alive; the medic does it unless they are better', () => {
  const all = crew(); const medic = all.find((o) => o.role === 'medic'); const other = all.find((o) => o.role !== 'medic');
  medic.stats.medical = 12; other.stats.medical = 5;
  assert.ok(!canStabilise(as(other)) && canStabilise(as(other, 'steady_hands')));
  assert.equal(stabiliserIn([as(other)]), undefined);
  assert.equal(stabiliserIn([as(other, 'steady_hands')]).id, other.id);
  assert.equal(stabiliserIn([as(other, 'steady_hands'), medic]).id, medic.id);
  other.stats.medical = 11; // 11 + 2 beats 12
  assert.equal(stabiliserIn([as(other, 'steady_hands'), medic]).id, other.id);
});

test('Steady Hands on a job with no medic: the critical screen offers it, with the +2 in the shown risk, and it can be taken', () => {
  let s = createNewGame({ seed: 5 }); s.jobs = []; addOffer(s, 'clinic');
  const [a, b] = s.crew.filter((o) => o.role !== 'medic');
  a.traits = []; b.traits = [];
  s = M.startMission(s, s.jobs[0].id, [a.id, b.id], 'stealth');
  s.crew.find((o) => o.id === b.id).condition.injury = 'critical'; s.activeMission.critical = b.id;
  const pick = (st) => M.describeCritical(st).choices.find((c) => c.id === 'stabilise');
  assert.equal(pick(s).available, false);
  s.crew.find((o) => o.id === a.id).traits = ['steady_hands'];
  assert.ok(pick(s).available); assert.match(pick(s).riskReason, /Steady Hands \+2/);
  const ev = M.resolveCritical(s, 'stabilise').activeMission.events.at(-1);
  assert.equal(ev.actor.id, a.id);
});

test('in a fight: Steady Hands makes a healer and is held apart from the stat; a medic keeps the aura to themselves', () => {
  const op = crew().find((o) => o.role !== 'medic'); op.gear = null;
  const plain = runnerOf(as(op), 'loud'), steady = runnerOf(as(op, 'steady_hands'), 'loud');
  assert.deepEqual([plain.healer, plain.steady], [false, 0]);
  assert.deepEqual([steady.healer, steady.steady, steady.medic], [true, 2, false]);
});

test('in a fight: a Veteran and a Synergy partner lend their +1 Nerve, in both engines, and never to themselves', () => {
  const [a, b, c] = crew(); const vet = as(a, 'veteran');
  const cool = (r) => r.stats.cool.value;
  for (const make of [(op, team) => runnerOf(op, 'loud', 0, team), (op, team) => oldRunnerOf(op, 'loud', team)]) {
    assert.equal(cool(make(b, [vet, b])) - cool(make(b, [a, b])), 1);
    assert.equal(cool(make(vet, [vet, b])), cool(make(a, [a, b])));
    const bonded = { ...b, earned: [{ id: 'crew_anchor', day: 1, partner: c.id }] };
    assert.equal(cool(make(bonded, [bonded, c])) - cool(make(bonded, [bonded, a])), 1);
  }
  const fight = buildFight({ type: 'holdYard', diff: 14, threat: 3, crew: [vet, b], approach: 'loud' }, makeRng(1));
  assert.equal(cool(fight.runners[1]) - b.stats.cool, cool(runnerOf(b, 'loud')) - b.stats.cool + 1);
});

test('in a fight: poor hands with Steady Hands do not spend turns on it by themselves; good ones do, and by hand anyone does', () => {
  const acts = (medical, byHand) => {
    const [a, b, c] = crew(); a.role = 'muscle'; b.role = 'muscle'; c.role = 'muscle'; a.stats.medical = medical;
    const f = buildFight({ type: 'holdYard', diff: 16, threat: 3, crew: [as(a, 'steady_hands'), b, c], approach: 'loud' }, makeRng(1));
    f.runners[1].hp = 10;
    f.orders[a.id] = { ...(f.orders[a.id] ?? {}), duty: 'support', target: null, byStage: null, fallback: null, byHand };
    return resolveOrders(f).actions.find((x) => x.r.id === a.id)?.kind;
  };
  assert.notEqual(acts(3, false), 'patch');
  assert.equal(acts(16, false), 'patch');
  assert.equal(acts(3, true), 'patch');
});
