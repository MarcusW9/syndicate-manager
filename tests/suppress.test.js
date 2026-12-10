// Suppress (owner, 2026-12-10, "keep it as is"; docs/BATTLES.md "Suppress", docs/sims/suppress-2026-12-10.md): an assault rifle's
// player order. It pins the group whose aimed shots threaten most: on a landed roll their shots this round are at half chance.
// Two magazines a fight, and the suppressor is in the open that round. The crew never picks it on its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { orderChoices, roundView } from '../src/core/fightview.js';
import { FIGHT, ENEMIES, ENEMY_HIT } from '../src/data/fights.js';

const always = (v) => () => v;
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, cover: ENEMIES[kind].cover, out: false, fled: false, deck: ['aim'], di: 0, group: 0, ...o });
const R = (b, id) => b.runners.find((r) => r.id === id);
/** The player's order, as the screen sets it (editOrder makes it, setOrder stores it). */
const order = (b, id, duty) => { const o = F.editOrder(b, id, { duty }); F.setOrder(b, id, o); return o.byStage ? o.byStage[b.stage] : o; };

function fixture(assault = true, aim = 20) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => ['jax', 'wing'].includes(o.id));
  
  const b = F.buildFight({ type: 'holdHack', diff: 14, threat: 3, site: 'heights', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.hiredTotal = {};
  for (const r of b.runners) Object.assign(r, { melee: false, hit: F.hitOf(4), aim: 'marksmanship', assault: false });
  R(b, 'jax').assault = assault;
  R(b, 'jax').stats.marksmanship = { ...R(b, 'jax').stats.marksmanship, value: aim }; // 20 lands on a 20 on the die, 0 misses on a 1
  b.enemies = [foe(1), foe(2), foe(3)];
  return b;
}
function draw(b, threats) {
  b.round = Math.max(1, b.round);
  b.threats = threats.map((t) => {
    const e = b.enemies.find((x) => x.n === t.enemy);
    return { id: `${b.round}.${t.enemy}`, kind: 'aim', enemy: t.enemy, target: t.target, shieldedBy: null, cancelled: false, shown: F.aimChance(b, R(b, t.target)), hit: ENEMY_HIT[e.kind] };
  });
  b.drawn = true;
  return b;
}

test('Suppress is on, as shipped: halve, two magazines, open ground, an assault rifle only', () => {
  const S = FIGHT.suppress;
  assert.deepEqual([S.on, S.mode, S.uses, S.open, S.onlyAssault, S.minGroup], [true, 'halve', 2, true, true, 2]);
});

test('only an assault rifle offers the order, with its magazines counted down', () => {
  const b = fixture();
  assert.equal(F.suppressLeft(R(b, 'wing')), 0);
  assert.ok(!orderChoices(b, R(b, 'wing')).some((d) => d.duty === 'suppress'), 'no assault rifle, no Suppress');
  assert.equal(F.suppressLeft(R(b, 'jax')), 2);
  assert.equal(orderChoices(b, R(b, 'jax')).find((d) => d.duty === 'suppress').label, 'Suppress (2 left)');
  R(b, 'jax').suppressUsed = 2;
  assert.equal(F.suppressLeft(R(b, 'jax')), 0);
  assert.ok(!orderChoices(b, R(b, 'jax')).some((d) => d.duty === 'suppress'), 'out of magazines');
  R(b, 'jax').melee = true; R(b, 'jax').suppressUsed = 0;
  assert.equal(F.suppressLeft(R(b, 'jax')), 0, 'bare hands cannot suppress');
});

test('the crew never suppresses on its own; ordered, it falls back to attack without a group of two', () => {
  const b = draw(fixture(), [{ enemy: 1, target: 'jax' }, { enemy: 2, target: 'wing' }]);
  assert.notEqual(F.previewRound(b).actions.find((a) => a.who === 'jax').kind, 'suppress', 'not picked by default');
  assert.deepEqual(order(b, 'jax', 'suppress').fallback, { duty: 'attack', target: null }, 'Suppress falls back to attack');
  const a = F.previewRound(b).actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'suppress');
  assert.deepEqual([...a.targets].sort(), [1, 2], 'both shooters of the group');
  // One aimed shot is not a group worth a magazine: the order falls back to attack.
  const one = draw(fixture(), [{ enemy: 1, target: 'jax' }]);
  order(one, 'jax', 'suppress');
  assert.equal(F.previewRound(one).actions.find((x) => x.who === 'jax').kind, 'attack');
});

test('shown = used: a landed Suppress halves the group\'s shots, and the suppressor stands in the open', () => {
  const b = draw(fixture(), [{ enemy: 1, target: 'jax' }, { enemy: 2, target: 'wing' }]);
  order(b, 'jax', 'suppress');
  const pv = F.previewRound(b);
  const onJax = pv.exposure.find((x) => x.target === 'jax');
  assert.equal(onJax.chance, F.aimChance(b, R(b, 'jax'), { open: true }), 'the suppressor is shown in the open');
  const view = roundView(b);
  assert.ok(JSON.stringify(view).includes('suppression lands'), 'the round screen says what a landed Suppress does to each shot');
  const res = F.playRound(b, always(0.999)); // a 20 on the die: the suppression lands; every shot misses
  const sup = res.lines.find((l) => l.kind === 'suppress');
  assert.equal(sup.success, true);
  assert.deepEqual([...sup.targets].sort(), [1, 2]);
  const shotJax = res.lines.find((l) => l.key.startsWith('shot') && l.target === 'jax');
  const shotWing = res.lines.find((l) => l.key.startsWith('shot') && l.target === 'wing');
  assert.equal(shotJax.chance, F.aimChance(b, R(b, 'jax'), { open: true }) / 2, 'half of the open-ground chance');
  assert.equal(shotWing.chance, F.aimChance(b, R(b, 'wing')) / 2);
  assert.equal(R(b, 'jax').suppressUsed, 1, 'one magazine spent');
});

test('a missed Suppress still spends the magazine and leaves the shots whole', () => {
  const b = draw(fixture(true, 0), [{ enemy: 1, target: 'jax' }, { enemy: 2, target: 'wing' }]);
  order(b, 'jax', 'suppress');
  const res = F.playRound(b, always(0)); // a 1 on the die: the suppression misses
  const sup = res.lines.find((l) => l.kind === 'suppress');
  assert.equal(sup.success, false);
  const shotWing = res.lines.find((l) => l.key.startsWith('shot') && l.target === 'wing');
  assert.equal(shotWing.chance, F.aimChance(b, R(b, 'wing')));
  assert.equal(R(b, 'jax').suppressUsed, 1);
});
