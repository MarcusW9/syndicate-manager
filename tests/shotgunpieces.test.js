// The shotgun's pieces (2026-12-17; the owner's picks of 2026-12-16; data/builds.js slug, knockedBack, bothBarrels; docs/BATTLES.md
// "The shotgun's pieces"): Slug, one shot past the plate in place of the spread; Knocked Back, the aimed body hit up close has its cover a
// step worse next round; Both Barrels, the spread twice in one round. Each needs a shotgun in hand, and jobs carrying one before it is offered.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { ENEMIES } from '../src/data/fights.js';
import { MOVES, pieceKit, SHOTGUN_JOBS } from '../src/data/builds.js';
import { statusesView } from '../src/core/fightview.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, o = {}) => ({ n, kind: 'corp', hp: 900, max: 900, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, ...o });
const SPOTS = (guards) => ({ crew: [{ at: [20, 120], cover: 'half' }], guards, anchors: { crew: [20, 120], guards: [300, 120] }, entrances: [[350, 120]], van: [10, 230], perch: null, target: null });

function fixture(moves, { weapon = 'shotgun', guards, foes } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].gear = bag(weapon);
  Object.assign(crew[0].stats, { endurance: 20, marksmanship: 30, combat: 30, closeCombat: 2, cool: 40 });
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.hiredTotal = {};
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  b.risk = { ...b.risk, level: 'cautious' }; // from cover: the runner stays put
  R(b, 'jax').build = { moves };
  b.spots = SPOTS(guards); b.enemies = foes;
  return b;
}
const round = (b, n) => { b.round = n; b.threats = []; b.drawn = true; return F.playRound(b, always(0.5)); };

test('the three pieces: shotgun only, learned after jobs carrying one, made of the vocabulary\'s words', () => {
  for (const id of ['slug', 'knockedBack', 'bothBarrels']) {
    assert.equal(MOVES[id].shotgun, true, id);
    assert.deepEqual(pieceKit(MOVES[id]), { kit: 'shotgun', need: SHOTGUN_JOBS }, id);
  }
  for (const w of ['heavy', 'knock', 'barrels']) assert.ok(F.VOCAB.what.includes(w), w);
  assert.ok(F.VOCAB.if.includes('groupUp'));
  const b = fixture(['slug', 'knockedBack', 'bothBarrels'], { weapon: 'pistol', guards: [], foes: [foe(1)] });
  assert.deepEqual(F.movesOf(R(b, 'jax')), [], 'no shotgun in hand: none of them plays');
  const s = fixture(['slug'], { guards: [], foes: [foe(1)] });
  assert.deepEqual(F.movesOf(R(s, 'jax')).map((m) => m.id), ['slug']);
});

test('Slug: on the first shot at a plated enemy, one shot at the full hit whatever the range, through the plate, cracking it; once a fight', () => {
  const b = fixture(['slug'], { guards: [{ at: [170, 120], cover: 'open' }, { at: [175, 130], cover: 'open' }], foes: [foe(1, { absorb: 2 }), foe(2)] });
  b.round = 1; b.threats = []; b.drawn = true;
  const shown = F.previewRound(b).actions.find((a) => a.who === 'jax');
  assert.equal(shown.kind, 'slug'); assert.equal(shown.cone, undefined, 'no spread');
  const res = round(b, 1);
  const line = res.lines.find((l) => l.kind === 'attack' && l.enemy === 1);
  assert.equal(line.slug, true);
  assert.ok(!res.lines.some((l) => l.kind === 'cone'), 'no blast');
  assert.ok(!res.lines.some((l) => l.kind === 'attack' && l.enemy === 2), 'nobody else is hit');
  assert.ok(line.success, 'it lands (a sure roll)');
  {
    assert.equal(b.enemies[0].absorb, 1, 'the plate cracks');
    assert.equal(line.cracked, true);
    if (!line.strong) assert.ok(Math.abs(line.damage - R(b, 'jax').hit) <= 3, `a full hit, past the plate (${line.damage})`);
  }
  assert.ok(F.spent(R(b, 'jax'), MOVES.slug));
  const next = round(b, 2);
  assert.ok(next.lines.some((l) => l.kind === 'cone'), 'then the spread again');
});

test('Slug waits for a plate: at an unplated enemy the spread fires', () => {
  const b = fixture(['slug'], { guards: [{ at: [170, 120], cover: 'open' }], foes: [foe(1)] });
  const res = round(b, 1);
  assert.ok(res.lines.some((l) => l.kind === 'cone'));
  assert.ok(!F.spent(R(b, 'jax'), MOVES.slug));
});

test('Knocked Back: a hit up close (stepped out) on the aimed body makes its cover a step worse next round only; from cover, nothing', () => {
  const guards = [{ at: [150, 110], cover: 'half' }, { at: [160, 125], cover: 'half' }, { at: [150, 140], cover: 'half' }];
  const b = fixture(['knockedBack'], { guards, foes: [foe(1, { cover: 'half' }), foe(2, { cover: 'half' }), foe(3, { cover: 'half' })] });
  b.risk = { ...b.risk, level: 'committed' }; // their call: step out
  const res = round(b, 1);
  assert.ok(res.lines.some((l) => l.kind === 'cone' && l.out), 'fired up close');
  const hit = res.lines.find((l) => l.kind === 'attack' && l.enemy === 1);
  assert.ok(hit.success && hit.damage > 0, 'it lands past the plate');
  {
    assert.ok(res.lines.some((l) => l.kind === 'knock' && l.knocked));
    const e = b.enemies[0];
    assert.equal(F.coverOf(b, e), 'half', 'this round as it was');
    b.round = 2; assert.equal(F.coverOf(b, e), 'open', 'next round a step worse');
    assert.ok(statusesView(e).some((x) => x.st === 'knocked' && x.label === 'Knocked back' && x.text), 'the enemy card says so');
    b.round = 3; assert.equal(F.coverOf(b, e), 'half', 'then back');
    b.round = 2; e.cover = 'full'; assert.equal(F.coverOf(b, e), 'half');
    e.cover = 'open'; assert.equal(F.coverOf(b, e), 'open', 'never worse than the open');
  }
  const far = fixture(['knockedBack'], { guards: [{ at: [60, 120], cover: 'half' }], foes: [foe(1, { cover: 'half' })] });
  const r2 = round(far, 1); // cautious: from cover, however near
  assert.ok(!r2.lines.some((l) => l.kind === 'knock'), 'from cover: no knock');
  assert.equal(far.enemies[0].knocked ?? null, null);
});

test('Both Barrels: at a group of three or more, the spread twice in one round; once a fight; not at two', () => {
  const guards = [{ at: [150, 110], cover: 'open' }, { at: [160, 125], cover: 'open' }, { at: [150, 140], cover: 'open' }];
  const b = fixture(['bothBarrels'], { guards, foes: [foe(1), foe(2), foe(3)] });
  b.round = 1; b.threats = []; b.drawn = true;
  const shown = F.previewRound(b).actions.find((a) => a.who === 'jax');
  assert.equal(shown.barrels, true);
  const res = round(b, 1);
  assert.equal(res.lines.filter((l) => l.kind === 'cone').length, 2, 'two blasts');
  assert.ok(res.lines.some((l) => l.kind === 'barrels'));
  assert.ok(F.spent(R(b, 'jax'), MOVES.bothBarrels));
  assert.equal(round(b, 2).lines.filter((l) => l.kind === 'cone').length, 1, 'then one a round');
  const two = fixture(['bothBarrels'], { guards: guards.slice(0, 2), foes: [foe(1), foe(2)] });
  assert.equal(round(two, 1).lines.filter((l) => l.kind === 'cone').length, 1, 'two of the group: one blast');
});

test('a blast at someone just dropped, with nobody else in the spread, says so and names no empty list (2026-12-25)', () => {
  const b = fixture([], { guards: [{ at: [170, 120], cover: 'open' }], foes: [foe(1, { hp: 14, max: 14 })] });
  // A sidearm fires first: a plain hit would not drop them, so the shotgun is on them too, and a strong one does.
  const first = structuredClone(R(fixture([], { weapon: 'pistol', guards: [], foes: [] }), 'jax'));
  Object.assign(first, { id: 'first', handle: 'First', combat: 2, strong: 1 });
  b.runners.unshift(first);
  b.orders.first = structuredClone(b.orders.jax);
  b.round = 1; b.threats = []; b.drawn = true;
  const { lines } = F.playRound(b, always(0.97));
  assert.deepEqual(lines.filter((l) => ['cone', 'attack'].includes(l.kind)).map((l) => [l.actor, l.key]), [['first', 'attackOut'], ['jax', 'attackGone']]);
});
