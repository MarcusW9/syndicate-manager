// Five shared ability slots (save v127, 2026-12-12; DESIGN.md 2026-12-12 "Five shared ability slots"; docs/BATTLES.md "Several moves").
// Moves, payloads and passives share five places, any mix, one payload at most; the specialisation sits outside them. In a fight a runner
// may hold several moves: each keeps its own uses, one action fires at most one of them, and a reaction (Counter, Jump Start) still fires
// beside an attack move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import * as S from '../src/save/save.js';
import { ABILITY_SLOTS, PAYLOAD_MAX, buildMoves, slotsUsed, MOVES } from '../src/data/builds.js';
import { buildOf, roomFor, withBuild } from '../src/core/builds.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, o = {}) => ({ n, kind: 'corp', hp: 60, max: 60, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim', 'aim', 'aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const asFile = (s) => ({ text: async () => JSON.stringify(s) });

/** jax alone with a pistol and the given moves; enemies set by the test, no waves. */
function fixture(moves, { payload = null } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].gear = bag('pistol');
  Object.assign(crew[0].stats, { endurance: 30, combat: 30, marksmanship: 4, closeCombat: 2, cool: 40, agility: 20 });
  crew[0].traits = crew[0].traits.filter((t) => t !== 'grenadier');
  crew[0].build = { moves, payload, passives: [] };
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.hiredTotal = {}; b.arriving = []; b.nextPressure = 99;
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}

test('the rule in numbers: five shared slots, one payload at most', () => {
  assert.equal(ABILITY_SLOTS, 5);
  assert.equal(PAYLOAD_MAX, 1);
  assert.equal(slotsUsed({ moves: ['ricochet', 'counter'], payload: 'cytotoxic', passives: [] }), 3);
  assert.deepEqual(buildMoves({ move: 'ricochet', payload: null }), ['ricochet'], 'the older form still reads');
  const op = { build: { moves: ['ricochet'], payload: 'cytotoxic', passives: [] } };
  assert.equal(roomFor(op, MOVES.counter), true);
  assert.equal(roomFor(op, MOVES.ricochet), false, 'not twice');
  assert.equal(roomFor(op, { id: 'contagion', slot: 'payload' }), false, 'one payload at most');
  const full = { build: { moves: ['ricochet', 'counter', 'fragGrenade', 'jumpStart', 'frostGrenade'], payload: null, passives: [] } };
  assert.equal(roomFor(full, MOVES.overcharge), false, 'five slots full');
  assert.equal(roomFor(full, { id: 'contagion', slot: 'payload' }), false, 'a payload needs a free slot too');
});

test('buildOf: real ids in the order learned, repeats and unknown ids dropped; withBuild gives the new form', () => {
  assert.deepEqual(buildOf({ build: { moves: ['fragGrenade', 'nope', 'ricochet', 'fragGrenade'], payload: 'cytotoxic' } }), { moves: ['fragGrenade', 'ricochet'], payload: 'cytotoxic', passives: [] });
  assert.equal(buildOf({ build: { moves: [], payload: null } }), null);
  const [op] = withBuild([{ id: 'a', stats: { combat: 9 } }], { move: 'ricochet', payload: null });
  assert.deepEqual(op.build, { moves: ['ricochet'], payload: null, passives: [] });
});

test('two attack moves: one an action, each once a fight, tried in the order learned', () => {
  for (const [moves, order] of [[['ricochet', 'fragGrenade'], ['burst', 'frag']], [['fragGrenade', 'ricochet'], ['frag', 'burst']]]) {
    const b = fixture(moves);
    b.enemies = [foe(1), foe(2), foe(3), foe(4)];
    const kinds = [];
    for (let i = 0; i < 6 && !b.end; i++) {
      const res = F.playRound(b, always(0.3));
      const mine = res.lines.filter((l) => l.actor === 'jax');
      kinds.push(mine.some((l) => l.key === 'fragGrenade') ? 'frag' : mine.some((l) => l.burst) ? 'burst' : 'shot');
      assert.ok(!(mine.some((l) => l.key === 'fragGrenade') && mine.some((l) => l.burst)), 'never both in one action');
      if (b.enemies.filter((e) => !e.out && !e.fled).length < 2) break;
    }
    assert.deepEqual(kinds.slice(0, 2), order, `${moves.join(', ')}: ${kinds.join(' ')}`);
    assert.deepEqual(R(b, 'jax').used, { fragGrenade: 1, ricochet: 1 });
    assert.equal(kinds.filter((k) => k === 'frag').length, 1);
    assert.equal(kinds.filter((k) => k === 'burst').length, 1);
  }
});

test('a reaction beside an attack move: Counter fires on a miss in the same round Ricochet bounces', () => {
  const b = fixture(['ricochet', 'counter']);
  b.enemies = [foe(1), foe(2), foe(3)];
  b.round = 1;
  b.threats = [{ id: '1.1', kind: 'aim', enemy: 1, target: 'jax', shieldedBy: null, cancelled: false, shown: 0, hit: 5 }];
  b.drawn = true;
  const res = F.playRound(b, always(0.99)); // the enemy's shot misses; jax's own rolls miss too, but a bounce is still fired
  assert.ok(res.lines.some((l) => l.actor === 'jax' && l.burst), 'Ricochet fired');
  assert.ok(res.lines.some((l) => l.actor === 'jax' && l.order === 'counter'), 'Counter fired');
  assert.deepEqual(R(b, 'jax').used, { ricochet: 1, counter: 1 });
});

test('a move the hand cannot play waits while another fires: a Liner move with a pistol, Ricochet still goes', () => {
  const b = fixture(['overcharge', 'ricochet']);
  b.enemies = [foe(1), foe(2), foe(3)];
  assert.deepEqual(F.movesOf(R(b, 'jax')).map((m) => m.id), ['ricochet']);
  F.playRound(b, always(0.3));
  assert.deepEqual(R(b, 'jax').used, { ricochet: 1 });
});

test('the planning advice names every move they hold', async () => {
  const { buildRead } = await import('../src/core/fightview.js');
  const b = fixture(['ricochet', 'fragGrenade'], { payload: 'cytotoxic' });
  b.enemies = [foe(1), foe(2), foe(3)];
  const read = buildRead(b);
  assert.deepEqual(read.answers[0].tags.slice(0, 2), ['Ricochet', 'Frag Grenade'], 'the moves in the order learned, then the payload');
  assert.equal(read.answers[0].tags.length, 3);
  assert.ok(read.answers[0].text.includes('Ricochet') && read.answers[0].text.includes('Frag Grenade'));
});

test('the odds see which move is spent', () => {
  const b = fixture(['ricochet', 'fragGrenade']);
  b.enemies = [foe(1), foe(2), foe(3)];
  const k0 = F.oddsKey(b);
  R(b, 'jax').used = { fragGrenade: 1 };
  const k1 = F.oddsKey(b);
  R(b, 'jax').used = { ricochet: 1 };
  assert.ok(k0 !== k1 && k1 !== F.oddsKey(b));
});

test('v127 (v123 on its branch): a runner\'s { move, payload } becomes { moves, payload, passives }; a fight in progress keeps its spent move spent', async () => {
  const old = createNewGame({ seed: 1 });
  old.crew[0].build = { move: 'ricochet', payload: 'cytotoxic' };
  old.crew[1].build = { move: null, payload: 'contagion' };
  old.crew[2].build = null;
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: [old.crew[0], old.crew[1]], approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) { r.build = r.id === old.crew[0].id ? { move: 'ricochet', payload: 'cytotoxic' } : { move: null, payload: 'contagion' }; r.moved = r.id === old.crew[0].id; delete r.used; }
  old.version = 126;
  old.activeMission = { battle: b };
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.crew[0].build, { moves: ['ricochet'], payload: 'cytotoxic', passives: [] });
  assert.deepEqual(loaded.crew[1].build, { moves: [], payload: 'contagion', passives: [] });
  assert.equal(loaded.crew[2].build, null);
  const [r0, r1] = loaded.activeMission.battle.runners;
  assert.deepEqual(r0.build, { moves: ['ricochet'], payload: 'cytotoxic', passives: [] });
  assert.deepEqual(r0.used, { ricochet: 1 }, 'spent before the load, spent after');
  assert.deepEqual(r1.used, {});
  assert.ok(!('moved' in r0) && !('moved' in r1));
  assert.ok(F.playFight(loaded.activeMission.battle, makeRng(5)).end);
});
