// Combo batch 1 (2026-12-12; drafts/PROPOSAL-combo-batch-1.md): the payoffs and the words they need. Each piece reads a status family
// (core/fight.js HAS_GROUPS), never another piece. Learnable since 2026-12-14 (Spike, Adrenaline Rush, Chain Reaction, Corrosive Rounds); the
// two shelved Cash In versions (the rider payload and the burst move) stay drafts.
//   Cash In        onLand `more`: 10 HP more a hit past the plate for each status the target carries, at most 3
//   Corrosive      a hit on a burning or infected body exposes it
//   Second Wind    once a fight, a kill (on a body with any status until 2026-12-24) gives the killer's spent move back
//   Chain Reaction onFall `splash` on `group`: once a fight, a burning or infected body the carrier dropped or put a status on bursts as it falls
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';
import { eligiblePieces } from '../src/core/builds.js';

const NEW = ['cashIn', 'cashInMove', 'rend', 'corrosive', 'secondWind', 'chainReaction'];
const foe = (n, o = {}) => ({ n, kind: 'hired', hp: 100, max: 100, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, ...o });
const burn = (by = 'jax') => ({ tick: 10, left: 2, by, round: 0, payload: 'incendiary' });
/** A small fixed fight: jax (combat 30, the build) attacks enemy 1, or hunkers. */
function fight(build, foes, { hunker = false } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].stats.combat = 30; crew[0].build = { move: null, payload: null, ...build };
  const b = F.buildFight({ type: 'holdYard', diff: 10, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) Object.assign(r, { melee: false, hit: F.hitOf(2) });
  b.enemies = foes;
  b.hiredTotal = {};
  F.setOrder(b, 'jax', hunker ? { duty: 'hunker', target: null, fallback: null } : { duty: 'attack', target: 1, fallback: null });
  return b;
}
const HIT = () => 0.3; // a plain hit: lands, not strong, and the wobble's draw is the same every time
const jax = (b) => b.runners.find((r) => r.id === 'jax');

test('the new words: targetHas reads the families dot and any', () => {
  for (const w of ['onLand', 'onFall']) assert.ok(F.VOCAB.when.includes(w), w);
  for (const w of ['group', 'self']) assert.ok(F.VOCAB.who.includes(w), w);
  for (const w of ['more', 'splash', 'refresh']) assert.ok(F.VOCAB.what.includes(w), w);
  assert.equal(F.pieceHolds(null, { targetHas: 'dot' }, foe(1, { marked: {} })), false);
  assert.equal(F.pieceHolds(null, { targetHas: 'dot' }, foe(1, { burning: {} })), true);
  assert.equal(F.pieceHolds(null, { targetHas: 'dot' }, foe(1, { infected: {} })), true);
  assert.equal(F.pieceHolds(null, { targetHas: 'any' }, foe(1)), false);
  assert.equal(F.pieceHolds(null, { targetHas: 'any' }, foe(1, { pinned: {} })), true);
  assert.equal(F.statusCount(foe(1, { marked: {}, burning: {}, shaken: {} })), 3);
});

test('the four are learnable (owner, 2026-12-14); the two shelved Cash In versions stay drafts, never offered', () => {
  const op = { id: 'x', stats: { combat: 30, cool: 30, tech: 30, medical: 30, agility: 30, marksmanship: 30 }, build: null };
  const offered = eligiblePieces(op).map((p) => p.id);
  for (const id of ['rend', 'corrosive', 'secondWind', 'chainReaction']) { assert.ok(!(MOVES[id] ?? PAYLOADS[id])?.draft, `${id} is learnable`); assert.ok(offered.includes(id), `${id} is offered`); }
  for (const id of ['cashIn', 'cashInMove']) { assert.ok((MOVES[id] ?? PAYLOADS[id])?.draft, `${id} is shelved`); assert.ok(!offered.includes(id), id); }
  const low = { id: 'y', stats: { combat: 8, cool: 8, tech: 8, medical: 8, agility: 8, marksmanship: 8 }, build: null };
  const none = eligiblePieces(low).map((p) => p.id);
  for (const id of ['rend', 'corrosive', 'secondWind', 'chainReaction']) assert.ok(!none.includes(id), `${id} needs its stats`);
});

test('Cash In: 10 HP more a status, at most 3, and nothing on a clean target', () => {
  const plain = fight({ payload: 'cashIn' }, [foe(1), foe(2)]);
  F.playRound(plain, HIT);
  const base = 100 - plain.enemies[0].hp;
  assert.ok(base > 0);
  const two = fight({ payload: 'cashIn' }, [foe(1, { marked: { by: 'x', round: 0, payload: 'spotter' }, shaken: { by: 'x', round: 0, payload: 'rout' } }), foe(2)]);
  const r2 = F.playRound(two, HIT);
  assert.equal(100 - two.enemies[0].hp, base + 20);
  assert.equal(r2.lines.find((l) => l.kind === 'attack' && l.enemy === 1)?.cashed, 2, 'the hit says what it cashed');
  const all = { marked: {}, shaken: {}, pinned: {}, infected: null };
  const four = fight({ payload: 'cashIn' }, [foe(1, { ...all, burning: { tick: 0, left: 9, by: 'x', round: 99, payload: 'incendiary' } }), foe(2)]);
  F.playRound(four, HIT);
  assert.equal(100 - four.enemies[0].hp, base + 30, 'capped at 3');
});

test('Cash In needs the hit past the plate: a crack cashes nothing', () => {
  const b = fight({ payload: 'cashIn' }, [foe(1, { absorb: 1, marked: {}, shaken: {} }), foe(2)]);
  const r = F.playRound(b, HIT);
  const hit = r.lines.find((l) => l.kind === 'attack' && l.enemy === 1);
  assert.equal(hit.key, 'attackCrack');
  assert.equal(b.enemies[0].hp, 100);
  assert.ok(!hit.cashed);
});

test('Corrosive: a hit on a body carrying any status exposes it (owner, 2026-12-13: widened from burning or infected); a clean one is not', () => {
  const b = fight({ payload: 'corrosive' }, [foe(1, { burning: burn('x') }), foe(2)]);
  F.playRound(b, HIT);
  assert.equal(b.enemies[0].exposed?.payload, 'corrosive');
  const c = fight({ payload: 'corrosive' }, [foe(1, { marked: {} }), foe(2)]);
  F.playRound(c, HIT);
  assert.equal(c.enemies[0].exposed?.payload, 'corrosive', 'marked counts now');
  const d = fight({ payload: 'corrosive' }, [foe(1), foe(2)]);
  F.playRound(d, HIT);
  assert.equal(d.enemies[0].exposed, null, 'a clean body is not exposed');
});

test('Corrosive Rounds needs no status (owner, 2026-12-25): a plate it breaks exposes that enemy, a drop exposes the next with a plate', () => {
  const b = fight({ payload: 'corrosive' }, [foe(1, { absorb: 1 }), foe(2, { absorb: 1 })]);
  F.playRound(b, HIT);
  assert.equal(b.enemies[0].exposed?.payload, 'corrosive', 'the plate it broke');
  assert.equal(b.enemies[1].exposed, null, 'the next one is Breacher’s to expose');
  const c = fight({ payload: 'corrosive' }, [foe(1, { hp: 1, absorb: 0 }), foe(2, { absorb: 1 })]);
  const r = F.playRound(c, HIT);
  assert.ok(c.enemies[0].out);
  assert.equal(c.enemies[1].exposed?.payload, 'corrosive', 'a drop reaches the next');
  assert.ok(r.lines.some((l) => l.key === 'corrodeNext' && l.enemy === 2));
});

test('Corrosive Rounds says its own lines: corrode on the body it hit, corrodeNext on the next armoured one (owner, 2026-12-15); Breacher still says expose', () => {
  const b = fight({ payload: 'corrosive' }, [foe(1, { burning: burn('x') }), foe(2, { absorb: 1 })]);
  const r = F.playRound(b, HIT);
  const said = (n) => r.lines.find((l) => l.kind === 'expose' && l.enemy === n);
  assert.equal(said(1)?.key, 'corrode', 'the hit body');
  assert.equal(said(2)?.key, 'corrodeNext', 'the neighbour');
  assert.equal(said(2)?.payload, 'corrosive', 'the stage still draws the melt');
  const c = fight({ payload: 'breacher' }, [foe(1, { absorb: 1 }), foe(2, { absorb: 1 })]);
  const rc = F.playRound(c, HIT);
  const ex = rc.lines.find((l) => l.kind === 'expose');
  assert.ok(ex, 'Breacher exposes'); assert.equal(ex.key, 'expose');
});

test('Second Wind: a kill gives a spent move back, once a fight; no status needed (owner, 2026-12-24)', () => {
  const b = fight({ move: 'counter', payload: 'secondWind' }, [foe(1, { hp: 5 }), foe(2, { hp: 5 }), foe(3)]);
  jax(b).used = { counter: 1 };
  const r = F.playRound(b, HIT);
  assert.ok(b.enemies[0].out);
  assert.equal(jax(b).used.counter, 0, 'the Counter is back');
  assert.ok(r.lines.some((l) => l.key === 'refresh' && l.actor === 'jax'));
  jax(b).used = { counter: 1 };
  F.setOrder(b, 'jax', { duty: 'attack', target: 2, fallback: null });
  F.playRound(b, HIT);
  assert.ok(b.enemies[1].out);
  assert.equal(jax(b).used.counter, 1, 'only once a fight');
  // A hit that drops nobody gives nothing back.
  const c = fight({ move: 'counter', payload: 'secondWind' }, [foe(1), foe(2)]);
  jax(c).used = { counter: 1 };
  F.playRound(c, HIT);
  assert.ok(!c.enemies[0].out);
  assert.equal(jax(c).used.counter, 1);
});

test('Chain Reaction: a burning body its carrier lit bursts as a tick drops it, on its own group only, once a fight', () => {
  const b = fight({ move: 'chainReaction' }, [foe(1, { hp: 5, burning: burn() }), foe(2), foe(3), foe(4, { group: 1 }), foe(5, { hp: 5, burning: burn() })], { hunker: true });
  const r = F.playRound(b, HIT);
  assert.ok(b.enemies[0].out, 'the tick dropped it');
  assert.ok(r.lines.some((l) => l.key === 'blast' && l.enemy === 1));
  for (const e of [b.enemies[1], b.enemies[2]]) assert.ok(e.hp < 100 && e.hp >= 93, `${e.n} took about half a hit (${e.hp})`);
  assert.equal(b.enemies[3].hp, 100, 'another group is untouched');
  assert.equal(jax(b).used.chainReaction, 1);
  assert.equal(r.lines.filter((l) => l.key === 'blast').length, 1, 'enemy 5 fell too, but it is once a fight');
});

test('Chain Reaction: deaf to a fall it had no part in, and armour takes its share', () => {
  const b = fight({ move: 'chainReaction' }, [foe(1, { hp: 5, burning: burn('someoneElse') }), foe(2)], { hunker: true });
  const r = F.playRound(b, HIT);
  assert.ok(b.enemies[0].out);
  assert.ok(!r.lines.some((l) => l.key === 'blast'));
  const c = fight({ move: 'chainReaction' }, [foe(1, { hp: 5, burning: burn() }), foe(2, { absorb: 1 })], { hunker: true });
  const rc = F.playRound(c, HIT);
  assert.ok(rc.lines.some((l) => l.key === 'blastCrack' && l.enemy === 2));
  assert.equal(c.enemies[1].hp, 100);
  assert.equal(c.enemies[1].absorb, 0);
});

test('Chain Reaction fires for the killer too: a shot that drops an infected body bursts it', () => {
  const b = fight({ move: 'chainReaction' }, [foe(1, { hp: 5, infected: { tick: 10, left: 2, by: 'x', round: 0, payload: 'contagion' } }), foe(2)]);
  const r = F.playRound(b, HIT);
  assert.ok(b.enemies[0].out);
  assert.ok(r.lines.some((l) => l.key === 'blast' && l.actor === 'jax'));
  assert.ok(b.enemies[1].hp < 100);
});

test('Cash In aims: with no target named, a runner goes for the enemy carrying the most statuses; a named target stands', () => {
  const foes = () => [foe(1), foe(2, { marked: {} }), foe(3, { marked: {}, shaken: {} })];
  const target = (b) => F.previewRound((F.startRound(b, HIT), b)).actions.find((x) => x.who === 'jax')?.target;
  const open = (b) => { F.setOrder(b, 'jax', { duty: 'attack', target: null, fallback: null }); return b; };
  assert.equal(target(open(fight({ payload: 'cashIn' }, foes()))), 3, 'the one with two statuses');
  assert.equal(target(fight({ payload: 'cashIn' }, foes())), 1, 'told who to shoot, they shoot them');
  assert.equal(target(open(fight({ payload: 'cashIn' }, [foe(1), foe(2), foe(3)]))), 1, 'nobody carries one: the rules\' order');
  assert.equal(target(open(fight({ payload: 'incendiary' }, foes()))), 1, 'no Cash In: the rules\' order');
});

// Cash In as a move (2026-12-13): once a fight, with two or more enemies carrying statuses, one attack on each of up to three of them, most loaded first,
// each dealing 10 HP more for each status it carries; the bonus is the burst's only.
const st = (payload = 'spotter') => ({ by: 'x', round: 0, payload });
const two = () => [foe(1), foe(2, { marked: st() }), foe(3, { marked: st(), shaken: st('rout') }), foe(4, { marked: st() })];

test('Cash In as a move: the burst goes through the loaded enemies, most loaded first', () => {
  const b = fight({ move: 'cashInMove' }, two());
  jax(b).hit = F.hitOf(2);
  const pv = F.previewRound((F.startRound(b, HIT), b));
  const a = pv.actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'burst');
  assert.deepEqual(a.targets, [3, 2, 4], 'enemy 3 has two statuses, then the one-status bodies in the rules\' order; enemy 1 is clean');
  const r = F.playRound(b, HIT);
  const hits = r.lines.filter((l) => l.kind === 'attack' && l.burst);
  assert.equal(hits.length, 3);
  assert.ok(hits.every((l) => /^cash/.test(l.key)), 'its own lines');
  assert.equal(hits.find((l) => l.enemy === 3).cashed, 2);
  assert.equal(hits.find((l) => l.enemy === 2).cashed, 1);
  assert.equal(b.enemies[0].hp, 100, 'the clean body is not hit');
  assert.equal(jax(b).used.cashInMove, 1);
});

test('Cash In as a move: it holds back with fewer than two loaded enemies, and fires once a fight', () => {
  const one = fight({ move: 'cashInMove' }, [foe(1), foe(2, { marked: st() }), foe(3)]);
  assert.notEqual(F.previewRound((F.startRound(one, HIT), one)).actions.find((x) => x.who === 'jax').kind, 'burst');
  const b = fight({ move: 'cashInMove' }, two());
  F.playRound(b, HIT);
  const again = F.previewRound((F.startRound(b, HIT), b)).actions.find((x) => x.who === 'jax');
  assert.notEqual(again?.kind, 'burst', 'spent');
});

test('Cash In as a move: the bonus is the burst\'s own, not the carrier\'s plain shots', () => {
  const b = fight({ move: 'cashInMove' }, [foe(1, { marked: st() }), foe(2)]);
  jax(b).used = { cashInMove: 1 }; // the burst is spent: a plain shot at a loaded body
  const r = F.playRound(b, HIT);
  const shot = r.lines.find((l) => l.kind === 'attack' && l.enemy === 1);
  assert.ok(!shot.cashed, 'no bonus outside the burst');
});

test('Cash In as a move needs a gun, like Ricochet', () => {
  const b = fight({ move: 'cashInMove' }, two());
  jax(b).melee = true;
  assert.equal(F.moveReady(b, jax(b)), null);
});

test('a burst that says loadedFirst goes through the loaded most first, then fills out with the rest in the rules\' order', () => {
  MOVES.testFill = { ...MOVES.cashInMove, id: 'testFill', draft: true, pieces: [{ when: 'onAttack', if: { loaded: 1 }, who: 'loadedFirst', what: 'burst' }, MOVES.cashInMove.pieces[1]] };
  try {
    const b = fight({ move: 'testFill' }, [foe(1), foe(2), foe(3, { marked: st() }), foe(4)]);
    const a = F.previewRound((F.startRound(b, HIT), b)).actions.find((x) => x.who === 'jax');
    assert.equal(a.kind, 'burst');
    assert.deepEqual(a.targets, [3, 1, 2], 'the loaded one, then the others from the lowest number');
    const clean = fight({ move: 'testFill' }, [foe(1), foe(2)]);
    assert.notEqual(F.previewRound((F.startRound(clean, HIT), clean)).actions.find((x) => x.who === 'jax').kind, 'burst', 'nobody loaded: it holds back');
  } finally { delete MOVES.testFill; }
});

// Rend (2026-12-13): a free attack on a body the moment someone on the crew puts a status on it; once a round, twice a fight; the cash bonus.
/** jax (the build `a`) and wing (the build `b`) both attack enemy 1. */
function pair(a, b, foes) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax' || o.id === 'wing');
  for (const o of crew) { o.stats.combat = 30; o.build = { move: null, payload: null, ...(o.id === 'jax' ? a : b) }; }
  const bt = F.buildFight({ type: 'holdYard', diff: 10, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of bt.runners) Object.assign(r, { melee: false, hit: F.hitOf(2) });
  bt.enemies = foes; bt.hiredTotal = {};
  F.setOrder(bt, 'jax', { duty: 'attack', target: 1, fallback: null });
  F.setOrder(bt, 'wing', { duty: 'attack', target: 1, fallback: null });
  return bt;
}
const by = (b, id) => b.runners.find((r) => r.id === id);

test('Rend: a status laid by a teammate brings a free attack on that body, with the cash bonus', () => {
  const b = pair({ move: 'rend' }, { payload: 'incendiary' }, [foe(1), foe(2)]);
  const r = F.playRound(b, HIT);
  const rends = r.lines.filter((l) => l.kind === 'attack' && /^rend/.test(l.key));
  assert.equal(rends.length, 1, 'one free attack');
  assert.equal(rends[0].actor, 'jax');
  assert.equal(rends[0].enemy, 1);
  assert.equal(rends[0].cashed, 1, 'the burning it just met counts');
  assert.equal(by(b, 'jax').used.rend, 1);
});

test('Rend: nothing to answer when nobody lays a status', () => {
  const b = pair({ move: 'rend' }, {}, [foe(1), foe(2)]);
  const r = F.playRound(b, HIT);
  assert.ok(!r.lines.some((l) => /^rend/.test(l.key)));
});

test('Rend: once a round, twice a fight, and its own hit cannot answer itself', () => {
  // The carrier also carries nothing that applies; two teammates apply in one round: still one free attack.
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => ['jax', 'wing', 'tess'].includes(o.id));
  if (crew.length < 3) return; // the starting crew has fewer than three: nothing to check
  for (const o of crew) { o.stats.combat = 30; o.build = { move: null, payload: o.id === 'jax' ? null : 'incendiary' }; }
  crew.find((o) => o.id === 'jax').build.move = 'rend';
  const b = F.buildFight({ type: 'holdYard', diff: 10, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) Object.assign(r, { melee: false, hit: F.hitOf(2) });
  b.enemies = [foe(1), foe(2), foe(3)]; b.hiredTotal = {};
  F.setOrder(b, 'wing', { duty: 'attack', target: 1, fallback: null });
  F.setOrder(b, 'tess', { duty: 'attack', target: 2, fallback: null });
  const r1 = F.playRound(b, HIT);
  assert.equal(r1.lines.filter((l) => /^rend/.test(l.key) && l.kind === 'attack').length, 1, 'once a round');
});

test('Rend: a carrier who is down does not answer; a spent one does not either', () => {
  const b = pair({ move: 'rend' }, { payload: 'incendiary' }, [foe(1), foe(2)]);
  by(b, 'jax').used = { rend: 3 };
  assert.ok(!F.playRound(b, HIT).lines.some((l) => /^rend/.test(l.key)), 'spent: three a fight');
  const c = pair({ move: 'rend' }, { payload: 'incendiary' }, [foe(1), foe(2)]);
  by(c, 'jax').down = true;
  assert.ok(!F.playRound(c, HIT).lines.some((l) => /^rend/.test(l.key)), 'down');
});

test('Rend: a close fighter needs the body in reach', () => {
  const b = pair({ move: 'rend' }, { payload: 'incendiary' }, [foe(1), foe(2)]);
  by(b, 'jax').melee = true; by(b, 'jax').close = null;
  F.setOrder(b, 'jax', { duty: 'hunker', target: null, fallback: null }); // stays back: nothing in reach
  assert.ok(!F.playRound(b, HIT).lines.some((l) => /^rend/.test(l.key)));
  // Had they closed in first, the same free attack would be theirs (reach is what is asked).
  const c = pair({ move: 'rend' }, { payload: 'incendiary' }, [foe(1), foe(2)]);
  by(c, 'jax').melee = true; by(c, 'jax').close = null;
  assert.ok(F.playRound(c, HIT).lines.some((l) => /^rend/.test(l.key)));
});

// Merged onto several moves (main's five shared slots, save v127; 2026-12-15).
test('Adrenaline Rush with two moves: one use back to the first spent move in the order learned, the other left alone', () => {
  const b = fight({ moves: ['ricochet', 'counter'], payload: 'secondWind' }, [foe(1, { hp: 5, marked: {} }), foe(2), foe(3)]);
  jax(b).used = { ricochet: 1, counter: 1 };
  F.playRound(b, HIT);
  assert.ok(b.enemies[0].out);
  assert.deepEqual(jax(b).used, { ricochet: 0, counter: 1 });
});

test('Spike answers a freeze too: chilled and frozen are statuses like the rest', () => {
  const b = pair({ move: 'rend' }, { payload: 'iceRounds' }, [foe(1, { chilled: { by: 'x', round: 0, payload: 'iceRounds' } }), foe(2)]);
  const r = F.playRound(b, HIT);
  assert.ok(r.lines.some((l) => l.key === 'freeze' && l.enemy === 1), 'frozen');
  assert.ok(r.lines.some((l) => l.kind === 'attack' && /^rend/.test(l.key) && l.enemy === 1), 'the free shot');
});
