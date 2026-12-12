// The Frag Grenade (2026-12-11; docs/BATTLES.md "The Frag Grenade"): once a fight, in place of a shot, every enemy up in the target's group
// takes the blast (no roll), a plate taking its share as from a shot. A Grenadier's goes off twice. It holds no shot: the survivors fire.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { roundView } from '../src/core/fightview.js';
import { ENEMY_HIT, FIGHT } from '../src/data/fights.js';
import { MOVES } from '../src/data/builds.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: 40, max: 40, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim', 'aim', 'aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const FRAG = { move: 'fragGrenade', payload: null };
const BLAST = MOVES.fragGrenade.pieces[0].what.blast;

function fixture({ trait = false } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].gear = bag('pistol');
  Object.assign(crew[0].stats, { endurance: 30, combat: 30, marksmanship: 4, closeCombat: 2, cool: 40 });
  crew[0].traits = [...crew[0].traits.filter((t) => t !== 'grenadier'), ...(trait ? ['grenadier'] : [])];
  crew[0].build = FRAG;
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {}; b.arriving = []; b.nextPressure = 99;
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}
function aimAll(b, ns) {
  b.round = Math.max(1, b.round);
  b.threats = ns.map((n) => {
    const e = b.enemies.find((x) => x.n === n);
    return { id: `${b.round}.${n}`, kind: 'aim', enemy: n, target: 'jax', shieldedBy: null, cancelled: false, shown: F.aimChance(b, R(b, 'jax')), hit: ENEMY_HIT[e.kind] };
  });
  b.drawn = true;
  return b;
}

test('the Frag Grenade: a move with a low bar, its words, its badge', () => {
  const m = MOVES.fragGrenade;
  assert.equal(m.slot, 'move'); assert.equal(m.uses, 1);
  assert.ok(Object.values(m.needs).every((v) => v <= 6), 'a low bar: the first step of a Grenadier\'s path');
  assert.ok(BLAST > 0 && BLAST < FIGHT.hit, 'each takes less than a plain hit');
  for (const k of ['fragGrenade', 'fragAgain', 'fragHit', 'fragCrack', 'fragOut', 'intent.frag', 'intent.fragTwice', 'stage.fragGrenade']) assert.ok(FIGHT_TEXT[k], k);
  assert.ok(SKILL_KIND.fragGrenade);
});

test('thrown at the group: every one of it takes the blast, no roll; another group untouched; the survivors still shoot', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2), foe(3, 'corp', { group: 1 })];
  aimAll(b, [1, 2, 3]);
  const res = F.playRound(b, always(0.99)); // a roll that would miss any attack: the blast needs none
  assert.ok(res.lines.some((l) => l.key === 'fragGrenade'));
  assert.equal(res.lines.filter((l) => l.key === 'fragHit').length, 2);
  assert.ok(b.enemies[0].hp < 40 && b.enemies[1].hp < 40 && b.enemies[2].hp === 40);
  assert.ok(!res.lines.some((l) => l.kind === 'attack'), 'no shot that round');
  assert.equal(res.lines.filter((l) => l.kind === 'shot').length, 3, 'it holds no shot');
  assert.equal(R(b, 'jax').used.fragGrenade, 1);
  assert.equal(b.enemies[0].chilled, null);
});

test('a plate takes its share: a plated body is cracked; a weak one goes down', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { absorb: 1 }), foe(2, 'corp', { hp: 3, max: 20 })];
  aimAll(b, [1, 2]);
  const res = F.playRound(b, always(0.5));
  assert.ok(res.lines.some((l) => l.key === 'fragCrack' && l.enemy === 1));
  assert.equal(b.enemies[0].absorb, 0); assert.equal(b.enemies[0].hp, 40);
  assert.ok(res.lines.some((l) => l.key === 'fragOut' && l.enemy === 2)); assert.ok(b.enemies[1].out);
});

test('a Grenadier\'s goes off twice: two blasts on each, the plate cracked by the first and the body hurt by the second', () => {
  const b = fixture({ trait: true });
  b.enemies = [foe(1, 'corp', { absorb: 1 }), foe(2)];
  aimAll(b, [1, 2]);
  const pv = F.previewRound(b);
  const a = pv.actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'throw'); assert.equal(a.move, 'fragGrenade'); assert.equal(a.pop, true);
  assert.ok(pv.exposure.every((x) => !x.heldBy && !x.frozenBy), 'a frag holds nothing');
  assert.match(JSON.stringify(roundView(b)), /As a Grenadier, it goes off twice/);
  const res = F.playRound(b, always(0.5));
  const keys = res.lines.map((l) => l.key);
  assert.ok(keys.indexOf('fragGrenade') < keys.indexOf('fragAgain'));
  assert.ok(b.enemies[0].hp < 40, 'the second blast bites past the cracked plate');
  assert.ok(b.enemies[1].hp <= 40 - 2 * (BLAST - 2), 'two blasts');
});

test('once a fight; never at a group of one', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2, 'corp', { group: 1 })];
  aimAll(b, [1, 2]);
  assert.equal(F.previewRound(b).actions.find((a) => a.who === 'jax').kind, 'attack');
  const c = fixture();
  c.enemies = [foe(1), foe(2)];
  aimAll(c, [1, 2]); F.playRound(c, always(0.5));
  aimAll(c, [1, 2]); c.drawn = false;
  const res = F.playRound(c, always(0.5));
  assert.ok(!res.lines.some((l) => l.key === 'fragGrenade'), 'spent');
});

test('whole fights with a Grenadier\'s Frag Grenade play to an end, and nobody dies on steady without a call', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const crew = createNewGame({ seed }).crew.slice(0, 3);
    crew[0].build = FRAG; crew[0].traits = [...crew[0].traits, 'grenadier'];
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 4, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(seed));
    const rng = makeRng(seed * 7);
    for (let i = 0; i < 40 && !b.end; i++) F.playRound(b, rng);
    assert.ok(b.end, `seed ${seed} ended`);
    assert.ok(!b.runners.some((r) => r.dead), `seed ${seed}: nobody dead`);
  }
});
