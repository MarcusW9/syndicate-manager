// Lone Wolf (a born trait, 2026-12-09; data/traits.js): +2 on every roll when they are the only one on the work still able (inside a main
// job, or out alone on side work), and in a fight they go into alone, +2 to hit and +2 Nerve against shots. Not Wheels at the wheel, not
// with anyone else along. The v113 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { crewRoll, loneWolf } from '../src/core/crew.js';
import { TRAITS } from '../src/data/traits.js';
import * as F from '../src/core/fight.js';

const crew = () => createNewGame({ seed: 1 }).crew;
const wolf = (op) => ({ ...op, traits: [...op.traits.filter((t) => t !== 'lone_wolf'), 'lone_wolf'] });
const plain = (op) => ({ ...op, traits: op.traits.filter((t) => t !== 'lone_wolf') });
const E = TRAITS.lone_wolf.effects;

test('Lone Wolf is a born trait recruits can roll, with its numbers on the trait', () => {
  assert.equal(TRAITS.lone_wolf.name, 'Lone Wolf');
  assert.ok(['common', 'uncommon', 'rare', 'exotic'].includes(TRAITS.lone_wolf.tier));
  assert.deepEqual(loneWolf(wolf(crew()[0])), E);
  assert.equal(loneWolf(plain(crew()[0])), null);
  assert.ok(E.loneRoll >= 2 && E.loneHit >= 2 && E.loneNerve >= 2, 'a decent buff, not a +1');
});

test('alone on a roll: +loneRoll, noted; a plain runner alone gets nothing', () => {
  const op = crew()[0];
  const alone = crewRoll([wolf(op)], 'stealth', { recommended: 2 });
  const without = crewRoll([plain(op)], 'stealth', { recommended: 2 });
  assert.equal(alone.value - without.value, E.loneRoll);
  assert.ok(alone.notes.some((n) => n.startsWith('Lone Wolf')), alone.notes.join(' | '));
  assert.ok(!without.notes.some((n) => n.startsWith('Lone Wolf')));
});

test('side work alone counts; with someone else along it does not', () => {
  const [a, b] = crew();
  const side = (c) => crewRoll(c, 'social', { recommended: 1, job: { side: true, solo: c.length === 1 } });
  assert.equal(side([wolf(a)]).value - side([plain(a)]).value, E.loneRoll);
  const pair = side([wolf(a), b]);
  assert.ok(!pair.notes.some((n) => n.startsWith('Lone Wolf')), 'not alone with a crewmate');
});

test('the only one inside still able counts (a crewmate critical); Wheels at the wheel does not', () => {
  const [a, b] = crew();
  const down = { ...b, condition: { ...b.condition, injury: 'critical' } };
  const r = crewRoll([wolf(a), down], 'stealth', { recommended: 2 });
  assert.ok(r.notes.some((n) => n.startsWith('Lone Wolf')), r.notes.join(' | '));
  const wheel = crewRoll([wolf(a)], 'piloting', { wheel: true });
  assert.ok(!wheel.notes.some((n) => n.startsWith('Lone Wolf')), 'the van is a seat on a team');
});

const fight = (c) => {
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: c, approach: 'loud', risk: 'steady' }, makeRng(3));
  return b;
};

test('in a fight alone: aloneIn, +Nerve against shots, and better odds; with a crewmate in it, nothing', () => {
  const [a, b] = crew();
  const solo = fight([wolf(a)]);
  const same = fight([plain(a)]);
  const r = solo.runners[0];
  assert.ok(F.aloneIn(solo, r));
  assert.ok(!F.aloneIn(same, same.runners[0]));
  assert.ok(F.dodgeOf(r, solo) > F.dodgeOf(same.runners[0], same), 'harder to hit');
  assert.ok(F.aimChance(solo, r) < F.aimChance(same, same.runners[0]));
  const pair = fight([wolf(a), b]);
  assert.ok(!F.aloneIn(pair, pair.runners[0]), 'not alone with a crewmate');
  assert.equal(F.dodgeOf(pair.runners[0], pair), F.dodgeOf(fight([plain(a), b]).runners[0], fight([plain(a), b])));
  assert.notEqual(F.oddsKey(solo), F.oddsKey(same), 'the odds read knows the trait');
  const odds = (bb) => F.fightOdds(bb, 120);
  assert.ok(odds(solo).win >= odds(same).win, `alone ${odds(solo).win} vs ${odds(same).win}`);
});

test('a reinforcement joining ends it', () => {
  const [a] = crew();
  const solo = fight([wolf(a)]);
  solo.runners.push({ ...solo.runners[0], id: 'someone', lone: null });
  assert.ok(!F.aloneIn(solo, solo.runners[0]));
});
