// The stat-usage counter (scripts/lib/stat-usage.mjs, drafts/PLAN-stat-usage.md) only reads what
// a run writes down: the same seed ends with the same cash with and without it, and its reading of
// the guards' attacks is the runner's side of the roll.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playSeason, rollsOf, chanceOf, fightStatOf } from '../scripts/lib/stat-usage.mjs';

test('counting rolls never changes a run: same seed, same cash, with and without the counter', { timeout: 120000 }, () => {
  for (const policy of ['careful', 'mixed', 'tong']) {
    for (const seed of [1, 2]) {
      const counted = playSeason({ seed, weeks: 5, policy });
      const plain = playSeason({ seed, weeks: 5, policy, count: false });
      assert.equal(counted.cash, plain.cash, `${policy} seed ${seed}`);
      assert.equal(counted.deaths, plain.deaths, `${policy} seed ${seed}`);
      assert.ok(counted.run.jobs > 0, `${policy} seed ${seed} counted some jobs`);
      assert.equal(plain.run, null);
    }
  }
});

test('the counter reads a roll as d20 + value >= need, and turns the guards\' attacks round', () => {
  assert.equal(chanceOf(10, 20), 0.55); // needs a 10 or better
  assert.equal(chanceOf(0, 30), 0);
  const events = [
    { kind: 'roll', incident: 'guard', stat: 'stealth', actor: { id: 'a' }, value: 8, need: 16, die: 3, success: false, outcomeCost: { heat: 1 } },
    { kind: 'save', stat: 'combat', actor: { id: 'b' }, value: 9, need: 16, die: 12, success: true },
    { kind: 'battle', phase: 'round', lines: [
      { kind: 'guard', stat: 'cool', targetId: 'a', value: 6, need: 18, die: 15, success: true, damage: 3 },
      { kind: 'turret', value: 6, need: 16, die: 4, success: false },
      { kind: 'shoot', stat: 'combat', actor: { id: 'b' }, value: 9, need: 16, die: 2, success: false },
    ] },
  ];
  const r = rollsOf(events);
  assert.deepEqual(r.map((x) => x.stat), ['stealth', 'combat', 'cool', 'combat'], 'the turret has no runner behind it');
  assert.equal(r[0].costly, false, 'a failed incident a save rescued costs nothing');
  assert.equal(r[2].success, false, 'the guard hit: the runner\'s cool failed');
  assert.equal(r[2].p, 1 - chanceOf(6, 18));
  assert.equal(r[2].costly, true);
  assert.equal(r[3].costly, false, 'a missed shot is not a cost on its own');
});

test('engine-2 fight lines (feedLine: `rule`, no `stat`) read back as the stat they rolled', () => {
  const roll = { die: 10, need: 16, value: 8 };
  const lines = [
    { kind: 'shoot', rule: 'attack', actor: { id: 'a' }, success: true, ...roll },
    { kind: 'shoot', rule: 'attack', close: true, actor: { id: 'a' }, success: false, ...roll },
    { kind: 'overwatch', rule: 'overwatch', kit: 'rifle', actor: { id: 'o' }, success: true, ...roll },
    { kind: 'overwatch', rule: 'overwatch', kit: 'deck', actor: { id: 'o' }, success: false, ...roll },
    { kind: 'note', rule: 'jam', actor: { id: 'b' }, success: true, ...roll },
    { kind: 'stabilise', rule: 'stabilise', actor: { id: 'm' }, success: false, ...roll },
    { kind: 'guard', rule: 'shot', targetId: 'a', success: true, damage: 2 }, // an enemy shot: no roll
    { kind: 'overwatch', rule: 'overwatch', actor: { id: 'o' }, success: true, damage: 2 }, // a taken-over drone's shot: no roll
  ];
  assert.equal(fightStatOf(lines[1]), 'closeCombat');
  const r = rollsOf([{ kind: 'battle', phase: 'round', lines }]);
  assert.deepEqual(r.map((x) => x.stat), ['combat', 'closeCombat', 'marksmanship', 'tech', 'tech', 'medical']);
  assert.equal(r[5].costly, true, 'a failed stabilise is costly');
  assert.ok(r.slice(0, 5).every((x) => !x.costly), 'a missed attack or overwatch is not a cost on its own');
  assert.equal(r[0].op, 'a');
});

test('a hand lent and a Judgement roll read as Teamwork and Judgement, with whether they swung the outcome', () => {
  const r = rollsOf([
    { kind: 'roll', stat: 'stealth', actor: { id: 'a' }, value: 10, need: 20, die: 10, success: true, hand: { id: 'b', handle: 'b', lend: 1 } }, // 20 >= 20, 19 without
    { kind: 'roll', stat: 'stealth', actor: { id: 'a' }, value: 10, need: 15, die: 12, success: true, hand: { id: 'b', handle: 'b', lend: 2 } }, // passes anyway
    { kind: 'roll', stat: 'combat', actor: { id: 'a' }, value: 5, need: 24, die: 3, success: false, outcomeCost: {}, injury: { id: 'a' }, judgement: { die: 18, value: 7, need: 24, success: true } },
  ]);
  const tw = r.filter((x) => x.stat === 'teamwork');
  assert.deepEqual(tw.map((x) => [x.op, x.swung]), [['b', true], ['b', false]]);
  assert.equal(tw[0].p, chanceOf(9, 20), 'the chance without the hand');
  const jd = r.find((x) => x.stat === 'judgement');
  assert.equal(jd.op, 'a');
  assert.equal(jd.swung, true);
  assert.equal(jd.p, chanceOf(7, 24));
});
