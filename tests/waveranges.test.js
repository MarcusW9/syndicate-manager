// Wave ranges (2026-12-03): a recipe's wave may give its round and count as [min, max] and its kind as a list; each offer draws its own
// once (core/fight.js resolveWaves, from the job and the offer's id). The planning read and the run pass the same id, so the waves shown
// are the waves met; the fight keeps plain numbers, so the save shape is unchanged. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { FIGHT, ENEMIES, FIGHT_RECIPES, FIGHT_JOBS, OPPOSITION } from '../src/data/fights.js';

const RANGED = [{ round: [3, 4], count: [2, 3], kind: ['hired', 'enforcer'] }, { round: 5, count: 2 }];
const keys = Array.from({ length: 60 }, (_, i) => `offer-${i}`);

test('a squad wave arrives as its leader and grunts, the same round (2026-12-11)', () => {
  assert.deepEqual(F.resolveWaves([{ round: 4, count: 3, kind: 'riot' }], 'any', 'offer-1'), [{ round: 4, count: 1, kind: 'riotPolice' }, { round: 4, count: 2, kind: 'police' }]);
  assert.deepEqual(F.resolveWaves([{ round: 4, count: 1, kind: 'riot' }], 'any', 'offer-1'), [{ round: 4, count: 1, kind: 'riotPolice' }], 'a squad of one is its leader');
  assert.deepEqual(F.resolveWaves([{ round: 4, count: 2, kind: 'police' }], 'any', 'offer-1'), [{ round: 4, count: 2, kind: 'police' }], 'police is an enemy, not the force');
});

test('a fixed wave comes through as written', () => {
  assert.deepEqual(F.resolveWaves([{ round: 3, count: 2, kind: 'hired' }], 'any', 'offer-1'), [{ round: 3, count: 2, kind: 'hired' }]);
  assert.deepEqual(F.resolveWaves([{ round: 4, count: 2 }], 'any', 'offer-1'), [{ round: 4, count: 2 }], 'no kind stays no kind');
});

test('the same job and offer always draw the same waves; different offers draw across the whole range', () => {
  for (const k of keys) assert.deepEqual(F.resolveWaves(RANGED, 'job', k), F.resolveWaves(RANGED, 'job', k));
  const drawn = keys.map((k) => F.resolveWaves(RANGED, 'job', k)[0]);
  for (const w of drawn) {
    assert.ok(w.round >= 3 && w.round <= 4 && w.count >= 2 && w.count <= 3 && ['hired', 'enforcer'].includes(w.kind), JSON.stringify(w));
  }
  assert.deepEqual(new Set(drawn.map((w) => w.round)), new Set([3, 4]));
  assert.deepEqual(new Set(drawn.map((w) => w.count)), new Set([2, 3]));
  assert.deepEqual(new Set(drawn.map((w) => w.kind)), new Set(['hired', 'enforcer']));
});

test('most and least take the hard and easy ends: most enemies earliest, fewest latest, the first kind', () => {
  assert.deepEqual(F.resolveWaves(RANGED, 'job', 'most')[0], { round: 3, count: 3, kind: 'hired' });
  assert.deepEqual(F.resolveWaves(RANGED, 'job', 'least')[0], { round: 4, count: 2, kind: 'hired' });
});

test('drawn waves come out in round order', () => {
  const crossing = [{ round: [5, 6], count: 2 }, { round: [2, 6], count: 2 }];
  for (const k of keys) {
    const w = F.resolveWaves(crossing, 'job', k);
    assert.ok(w[0].round <= w[1].round);
  }
});

test('buildFight keeps the drawn waves as plain numbers, the same for the same offer (what the planning read shows is what the run meets)', () => {
  const crew = createNewGame({ seed: 3 }).crew.slice(0, 4);
  const args = (waveKey) => ({ type: 'holdYard', diff: 12, threat: 4, site: 'nightMarket', job: 'whose_book', waveKey, crew, approach: 'loud' });
  for (const k of keys.slice(0, 10)) {
    const a = F.buildFight(args(k), makeRng(1)).recipe.waves;
    const b = F.buildFight(args(k), makeRng(99)).recipe.waves; // the run's own stream does not move the draw
    assert.deepEqual(a, b);
    assert.ok(a.every((w) => Number.isInteger(w.round) && Number.isInteger(w.count)), JSON.stringify(a));
  }
});

test('every recipe is well formed: ranges low to high, at least one enemy, known kinds, and a holdHack wave can still arrive', () => {
  const num = (v) => Number.isInteger(v) && v >= 1;
  const range = (v) => num(v) || (Array.isArray(v) && v.length === 2 && num(v[0]) && num(v[1]) && v[0] < v[1]);
  for (const [job, recipe] of Object.entries(FIGHT_RECIPES)) {
    for (const w of recipe.waves ?? []) {
      assert.ok(range(w.round), `${job}: round ${JSON.stringify(w.round)}`);
      assert.ok(range(w.count), `${job}: count ${JSON.stringify(w.count)}`);
      const kinds = w.kind == null ? [] : [w.kind].flat();
      // A kind is an enemy, or a squad (2026-12-11): a force with a leader (OPPOSITION.riot), which arrives as its leader and grunts.
      assert.ok(kinds.every((k) => ENEMIES[k] || OPPOSITION[k]?.leader), `${job}: kind ${JSON.stringify(w.kind)}`);
      if (Array.isArray(w.kind)) assert.ok(w.kind.length >= 2, `${job}: a kind list needs two kinds or more`);
      const latest = Array.isArray(w.round) ? w.round[1] : w.round;
      if (FIGHT_JOBS[job] === 'holdHack') assert.ok(latest < FIGHT.deadline.holdHack, `${job}: a holdHack wave at round ${latest} never comes`);
    }
  }
});

test('every job with waves varies from offer to offer (all converted, 2026-12-03)', () => {
  const withWaves = Object.keys(FIGHT_RECIPES).filter((j) => FIGHT_RECIPES[j].waves?.length);
  assert.equal(withWaves.length, 20); // grows on purpose: +4 threat-4 jobs (2026-12-04), +2 drone extractions (2026-12-06), +2 threat-5 jobs (2026-12-10), +3 police and +2 drone waves (2026-12-11)
  for (const job of withWaves) {
    assert.ok(F.wavesVary(FIGHT_RECIPES[job].waves), job);
    const seen = new Set(keys.map((k) => JSON.stringify(F.resolveWaves(FIGHT_RECIPES[job].waves, job, k))));
    assert.ok(seen.size >= 3, `${job}: ${seen.size} different line-ups over ${keys.length} offers`);
  }
});
