// The Frost Grenade (2026-12-11; docs/BATTLES.md "The Frost Grenade"): once a fight, in place of a shot, every enemy up in the target's group
// is chilled (no roll, no damage), so their shots this round come next round. With Ice Rounds the next hit on any of them freezes it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { roundView } from '../src/core/fightview.js';
import { ENEMY_HIT, CRYO } from '../src/data/fights.js';
import { MOVES } from '../src/data/builds.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: 200, max: 200, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim', 'aim', 'aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const GREN = { move: 'frostGrenade', payload: null };
const BOTH = { move: 'frostGrenade', payload: 'iceRounds' };

/** A yard fight: jax with a sidearm, a sure eye, and `build`; enemies replaced by the test. */
function fixture({ build = GREN } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].gear = bag('pistol');
  Object.assign(crew[0].stats, { endurance: 30, combat: 30, marksmanship: 4, closeCombat: 2, cool: 40 });
  if (build) crew[0].build = build;
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {}; b.arriving = []; b.nextPressure = 99;
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}
function draw(b, threats) {
  b.round = Math.max(1, b.round);
  b.threats = threats.map((t) => {
    const e = b.enemies.find((x) => x.n === t.enemy);
    const x = { id: `${b.round}.${t.enemy}`, kind: t.kind, enemy: t.enemy, target: t.target ?? null, shieldedBy: null, cancelled: false, shown: null, hit: 0 };
    if (t.kind === 'aim') { x.shown = F.aimChance(b, R(b, t.target)); x.hit = ENEMY_HIT[e.kind]; }
    return x;
  });
  b.drawn = true;
  return b;
}
const attack = (b, n = 1) => { b.orders.jax = { ...b.orders.jax, duty: 'attack', target: n }; };
const next = (b, rng = always(0.1)) => { b.drawn = false; return F.playRound(b, rng); };
const aimAll = (b, ns) => draw(b, ns.map((n) => ({ enemy: n, kind: 'aim', target: 'jax' })));

test('the Frost Grenade: a move, its words, its badge and its look', () => {
  const m = MOVES.frostGrenade;
  assert.equal(m.slot, 'move'); assert.equal(m.uses, 1);
  assert.deepEqual(m.pieces.map((p) => [p.when, p.who, p.what.throw]), [['onAttack', 'group', 'chilled']]);
  assert.ok(F.VOCAB.who.includes('group') && F.VOCAB.what.includes('throw'));
  assert.ok(SKILL_KIND.frostGrenade, 'a badge');
  for (const k of ['frostGrenade', 'chillCloud', 'intent.throw', 'threat.held', 'stage.frostGrenade']) assert.ok(FIGHT_TEXT[k], k);
  assert.equal(CRYO.grenadeMin, 2);
});

test('thrown at the target\'s group: every one of it chilled, no roll, no damage, and its shots this round held; another group untouched', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2), foe(3, 'corp', { group: 1 })];
  aimAll(b, [1, 2, 3]);
  const res = F.playRound(b, always(0.99)); // a roll that would miss any attack: the throw needs none
  assert.ok(res.lines.some((l) => l.key === 'frostGrenade'));
  assert.ok(!res.lines.some((l) => l.kind === 'attack'), 'no shot that round');
  assert.ok(b.enemies[0].chilled && b.enemies[1].chilled && !b.enemies[2].chilled);
  assert.deepEqual(b.enemies.map((e) => e.hp), [200, 200, 200]);
  assert.deepEqual(res.lines.filter((l) => l.kind === 'shot').map((l) => l.enemy), [3], 'only the other group fires');
  assert.equal(R(b, 'jax').used.frostGrenade, 1);
});

test('the round screen says the throw and that each shot it reaches is held; what it shows is what happens', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2)];
  aimAll(b, [1, 2]);
  const pv = F.previewRound(b);
  assert.equal(pv.actions.find((a) => a.who === 'jax').kind, 'throw');
  assert.ok(pv.exposure.every((x) => x.heldBy === 'jax'));
  const v = roundView(b);
  for (const e of v.enemies) assert.match(e.threats[0].text, /Frost Grenade delays this enemy's turn by a round/);
  const res = F.playRound(b, always(0.1));
  assert.equal(res.lines.filter((l) => l.kind === 'shot').length, 0);
});

test('once a fight; never at a group of one; never on a body already chilled', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2, 'corp', { group: 1 })];
  aimAll(b, [1, 2]);
  assert.equal(F.previewRound(b).actions.find((a) => a.who === 'jax').kind, 'attack', 'each group is one body');
  const c = fixture();
  c.enemies = [foe(1), foe(2), foe(3)];
  c.enemies[2].chilled = { by: 'x', round: 0, payload: 'iceRounds', held: null, heldRound: null, late: null, fired: false };
  aimAll(c, [1, 2]);
  F.playRound(c, always(0.1));
  assert.ok(c.enemies[0].chilled && c.enemies[1].chilled && !c.enemies[2].frozen, 'the chilled one is left as it was');
  aimAll(c, []);
  const res = next(c);
  assert.ok(!res.lines.some((l) => l.key === 'frostGrenade'), 'spent');
});

test('with Ice Rounds: the next hit on a body the cloud chilled freezes it', () => {
  const b = fixture({ build: BOTH });
  b.enemies = [foe(1), foe(2)];
  aimAll(b, [1, 2]);
  F.playRound(b, always(0.1)); // the throw
  attack(b, 1);
  const res = next(b);
  assert.ok(res.lines.some((l) => l.key === 'freeze' && l.enemy === 1));
  assert.ok(b.enemies[0].frozen);
});

test('the planning odds see the throw spent', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2)];
  const k0 = F.oddsKey(b); R(b, 'jax').used = { frostGrenade: 1 };
  assert.notEqual(F.oddsKey(b), k0);
});

test('whole fights with the Frost Grenade and Ice Rounds play to an end, and nobody dies on steady without a call', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const crew = createNewGame({ seed }).crew.slice(0, 3);
    crew[0].build = BOTH;
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 4, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(seed));
    const rng = makeRng(seed * 7);
    for (let i = 0; i < 40 && !b.end; i++) F.playRound(b, rng);
    assert.ok(b.end, `seed ${seed} ended`);
    assert.ok(!b.runners.some((r) => r.dead), `seed ${seed}: nobody dead`);
  }
});
