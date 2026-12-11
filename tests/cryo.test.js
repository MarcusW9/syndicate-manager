// Ice Rounds and the cryo statuses (2026-12-11; docs/BATTLES.md "Cryo: chilled and frozen"; drafts/PROPOSAL-elements.md 4.4).
// chilled: the enemy's shot is held a round (held as the threats resolve, or at the draw), then comes late instead of a new card.
// frozen: a second chill; the enemy loses its next action, and the next hit on it ignores the plate, lands double and shatters it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { roundView } from '../src/core/fightview.js';
import { ENEMIES, ENEMY_HIT, CRYO } from '../src/data/fights.js';
import { PAYLOADS } from '../src/data/builds.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: 200, max: 200, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim', 'aim', 'aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const ICE = { move: null, payload: 'iceRounds' };

/** A yard fight: jax with a sidearm, a sure eye, and `build`; enemies replaced by the test. */
function fixture({ build = ICE } = {}) {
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
const hold = (b) => { b.orders.jax = { ...b.orders.jax, duty: 'hold', target: null }; };
const attack = (b, n = 1) => { b.orders.jax = { ...b.orders.jax, duty: 'attack', target: n }; };
const next = (b, rng = always(0.1)) => { b.drawn = false; return F.playRound(b, rng); };
const shotsAt = (res) => res.lines.filter((l) => l.kind === 'shot');

test('Ice Rounds: the payload, its words, its badge and its two statuses', () => {
  const p = PAYLOADS.iceRounds;
  assert.equal(p.slot, 'payload');
  assert.deepEqual(p.pieces.map((x) => [x.when, x.what.apply]), [['onHit', 'chilled'], ['onCrack', 'chilled']]);
  assert.ok(F.VOCAB.status.includes('chilled') && F.VOCAB.status.includes('frozen'));
  assert.ok(SKILL_KIND.iceRounds, 'a badge');
  for (const k of ['chill', 'freeze', 'shatter', 'shatterOut', 'chillHeld', 'frozenRound', 'neverFired', 'shardHit', 'shardOut', 'view.status.chilled', 'view.status.frozen', 'view.threat.late', 'stage.late', 'stage.frozen']) assert.ok(FIGHT_TEXT[k], k);
  assert.equal(CRYO.shard, 10);
});

test('a chill holds the enemy\'s shot this round; next round the same shot comes late, at the same runner, with no new card', () => {
  const b = fixture();
  b.enemies = [foe(1)];
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(b, always(0.1));
  const e = b.enemies[0];
  assert.ok(res.lines.some((l) => l.key === 'chill' && l.status === 'chilled'), 'the chill is said');
  assert.ok(res.lines.some((l) => l.key === 'chillHeld'), 'the hold is said');
  assert.equal(shotsAt(res).length, 0, 'no shot at the runner this round');
  assert.ok(b.threats[0].held && b.threats[0].cancelled);
  assert.deepEqual(e.chilled.held, { kind: 'aim', target: 'jax', hit: ENEMY_HIT.corp });
  assert.equal(res.unanswered.length, 0, 'a held shot is not an unanswered threat');
  const di = e.di;
  hold(b);
  const res2 = next(b);
  assert.equal(e.di, di, 'no new card was drawn');
  assert.equal(b.threats.length, 1);
  assert.ok(b.threats[0].late && b.threats[0].target === 'jax', 'the held shot, late');
  assert.equal(shotsAt(res2).length, 1, 'and it is fired');
  assert.equal(e.chilled, null, 'the chill is spent');
  hold(b);
  next(b);
  assert.ok(e.di > di, 'the round after, it draws again');
});

test('a held shot\'s runner gone down: the late shot turns to the lowest standing runner', () => {
  const b = fixture();
  b.enemies = [foe(1)];
  b.enemies[0].chilled = { by: 'jax', round: 1, payload: 'iceRounds', held: { kind: 'aim', target: 'nobody', hit: 10 }, heldRound: 1, late: null, fired: false };
  b.round = 1; hold(b);
  next(b);
  assert.equal(b.threats[0].target, 'jax');
});

test('chilled before its card came up: the card is held at the draw and never shows as incoming', () => {
  const b = fixture();
  b.enemies = [foe(1)];
  draw(b, []); // nothing drawn this round
  F.playRound(b, always(0.1));
  assert.ok(b.enemies[0].chilled && !b.enemies[0].chilled.held, 'chilled, nothing to hold yet');
  hold(b);
  b.drawn = false;
  const lines = F.startRound(b, always(0.1)); // the round screen's moment: drawn, not yet played
  b.drawn = true;
  assert.equal(b.threats.length, 0, 'its card is held, not shown');
  assert.equal(F.previewRound(b).threats.length, 0, 'nothing incoming in the preview');
  assert.ok(lines.some((l) => l.key === 'chillHeld' && l.atDraw), 'the round says it is held');
  assert.ok(b.enemies[0].chilled.held);
  const view = roundView(b);
  assert.ok(view.enemies[0].statuses.some((s) => s.st === 'chilled' && /held/i.test(s.label)), 'its card says the shot is held');
  F.playRound(b, always(0.1));
  const res2 = next(b);
  assert.ok(b.threats[0]?.late, 'it comes the round after, late');
  assert.equal(shotsAt(res2).length, 1);
});

test('a second chill freezes: the late shot is lost, and the next hit ignores the plate, lands double and shatters', () => {
  const plain = fixture({ build: null });
  plain.enemies = [foe(1)];
  draw(plain, []);
  const base = F.playRound(plain, always(0.1)).lines.find((l) => l.key === 'attackHit').damage;

  const b = fixture();
  b.enemies = [foe(1, 'corp', { absorb: 1 })];
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  F.playRound(b, always(0.1)); // round 1: chilled, shot held
  const e = b.enemies[0];
  const res = next(b); // round 2: the late shot is on the board; the hit freezes it first
  assert.ok(res.lines.some((l) => l.key === 'freeze' && l.status === 'frozen'));
  assert.ok(b.threats[0].late && b.threats[0].cancelled, 'the late shot is lost');
  assert.equal(shotsAt(res).length, 0);
  assert.equal(e.chilled, null);
  assert.ok(e.frozen && e.frozen.spent === b.round);
  const hp = e.hp; const plates = e.absorb;
  const res3 = next(b); // round 3: brittle
  const hit = res3.lines.find((l) => l.kind === 'attack' && l.shatter);
  assert.ok(hit, 'the hit is flagged as a shatter');
  assert.equal(hit.damage, base * 2, 'double, the plate skipped');
  assert.equal(e.absorb, plates, 'the plate is skipped, not cracked');
  assert.equal(hp - e.hp, base * 2);
  assert.ok(res3.lines.some((l) => l.key === 'shatter'), 'the shatter is said');
  assert.equal(e.frozen, null, 'the shatter ends the freeze');
});

test('a shatter that drops its enemy throws shards into the next of the group, past the plate', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 20, max: 30 }), foe(2, 'corp', { absorb: 1 }), foe(3, 'corp', { group: 1 })];
  b.enemies[0].frozen = { by: 'jax', round: 1, payload: 'iceRounds', spent: 1 };
  draw(b, []);
  const res = F.playRound(b, always(0.1));
  assert.ok(b.enemies[0].out);
  assert.ok(res.lines.some((l) => l.key === 'shatterOut'));
  const shard = res.lines.find((l) => l.key === 'shardHit');
  assert.ok(shard && shard.enemy === 2 && shard.jumpFrom === 1, 'into the next of its group');
  assert.equal(b.enemies[1].hp, 200 - CRYO.shard);
  assert.equal(b.enemies[1].absorb, 1, 'past the plate');
  assert.equal(b.enemies[2].hp, 200, 'never into another group');
});

test('falling with a late shot still to come: never fired', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 10, max: 30 })];
  b.enemies[0].chilled = { by: 'jax', round: 1, payload: 'iceRounds', held: { kind: 'aim', target: 'jax', hit: 10 }, heldRound: 1, late: null, fired: false };
  b.round = 1;
  const res = next(b);
  assert.ok(b.enemies[0].out);
  assert.ok(res.lines.some((l) => l.key === 'neverFired'));
  assert.equal(shotsAt(res).length, 0);
});

test('a frozen enemy with no shot this round loses next round\'s card, then thaws the round after', () => {
  const b = fixture();
  b.enemies = [foe(1)];
  b.enemies[0].frozen = { by: 'jax', round: 1, payload: 'iceRounds', spent: null };
  draw(b, []); hold(b);
  F.playRound(b, always(0.1));
  const res = next(b);
  assert.equal(b.threats.length, 0, 'its card is spent unplayed');
  assert.ok(res.lines.some((l) => l.key === 'frozenRound'));
  assert.ok(b.enemies[0].frozen, 'still brittle through that round');
  next(b);
  assert.equal(b.enemies[0].frozen, null, 'thawed');
});

test('a kind tagged to never freeze chills but does not freeze', () => {
  const kind = 'enforcer'; const tags = ENEMIES[kind].foeTags;
  ENEMIES[kind].foeTags = ['boss'];
  try {
    const b = fixture();
    b.enemies = [foe(1, kind)];
    b.enemies[0].chilled = { by: 'jax', round: 1, payload: 'iceRounds', held: null, heldRound: null, late: null, fired: false };
    draw(b, []);
    F.playRound(b, always(0.1));
    assert.equal(b.enemies[0].frozen, null);
    assert.ok(b.enemies[0].chilled, 'still chilled');
  } finally { ENEMIES[kind].foeTags = tags; }
});

test('the planning odds see the cryo statuses', () => {
  const b = fixture();
  b.enemies = [foe(1)];
  draw(b, []);
  const k0 = F.oddsKey(b);
  b.enemies[0].chilled = { by: 'jax', round: 1, payload: 'iceRounds', held: null, heldRound: null, late: null, fired: false };
  assert.notEqual(F.oddsKey(b), k0);
});

test('whole fights with Ice Rounds play to an end, and nobody dies on steady without a call', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const crew = createNewGame({ seed }).crew.slice(0, 3);
    crew[0].build = ICE;
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(seed));
    const rng = makeRng(seed * 7);
    for (let i = 0; i < 40 && !b.end; i++) F.playRound(b, rng);
    assert.ok(b.end, `seed ${seed} ended`);
    assert.ok(!b.runners.some((r) => r.dead), `seed ${seed}: nobody dead`);
  }
});
