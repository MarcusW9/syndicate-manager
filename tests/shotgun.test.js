// The shotgun (2026-12-16; docs/mockups/2026-12-16-shotgun/, the owner's picks): the item, the weapon order, its looks built from
// parts, its drawings, and the heat it draws. The cone itself is tested with the fight rules that make it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { weaponOf } from '../src/core/battle.js';
import { rollLook, lookText, shotgunParts, partsText } from '../src/core/looks.js';
import { GEAR, CELLS } from '../src/data/gear.js';
import { ENEMIES } from '../src/data/fights.js';
import { SHOTGUN_LOOKS, SHOTGUN_PARTS, ARMOURY_STOCK } from '../src/data/gearLooks.js';
import { gearArt } from '../src/ui/art.js';
import { shotgunBuild } from '../src/ui/shotgunart.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, ...o });

function fixture({ weapon = 'shotgun' } = {}) {
  const crew = crewOf().filter((o) => o.id === 'jax');
  crew[0].gear = bag(weapon);
  Object.assign(crew[0].stats, { endurance: 20, marksmanship: 30, combat: 30, closeCombat: 2, cool: 40 });
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {};
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}
const round = (b) => { b.round = Math.max(1, b.round); b.threats = []; b.drawn = true; return F.playRound(b, always(0.5)); };

// --- the item --------------------------------------------------------------------------------------------------------------------------

test('the shotgun: ¥1,200, damage 5 on Shooting, no close-range penalty, 2 bag cells, heat 1, on the weekly shelf', () => {
  const g = GEAR.shotgun;
  assert.equal(g.name, 'Shotgun');
  assert.equal(g.slot, 'weapon');
  assert.equal(g.price, 1200);
  assert.equal(g.damage, 5);
  assert.equal(g.aim, undefined, 'Shooting: no aim stat of its own');
  assert.equal(g.closeRange, 0);
  assert.equal(g.heat, 1);
  assert.equal(CELLS.shotgun, 2);
  assert.ok(ARMOURY_STOCK.shotgun.standard + ARMOURY_STOCK.shotgun.verified > 0, 'on the armoury shelf');
  assert.ok(createNewGame({ seed: 2 }).armoury.offers.some((o) => o.type === 'shotgun'), 'a new game stocks it');
});

test('which weapon fights: a shotgun first, even beside a sidearm or a rifle', () => {
  const op = crewOf()[0];
  for (const other of ['pistol', 'rifle', 'assault', 'liner', 'bow', 'nunchaku']) {
    const w = weaponOf({ ...op, gear: bag('shotgun', other) });
    assert.equal(w.shotgun, true, `over a ${other}`);
    assert.equal(w.damage, GEAR.shotgun.damage);
  }
  const r = R(fixture(), 'jax');
  assert.equal(r.shotgun, true);
  assert.equal(F.attackStat(r), 'combat', 'it rolls on Shooting');
  assert.equal(r.closeRange, 0);
  assert.equal(R(fixture({ weapon: 'pistol' }), 'jax').shotgun, false);
});

test('a fight where a shotgun fires draws its heat once, however many shots', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 })];
  const h0 = b.heat;
  round(b); round(b);
  assert.equal(b.heat - h0, GEAR.shotgun.heat);
  const g = fixture({ weapon: 'pistol' });
  g.enemies = [foe(1, 'corp', { hp: 200, max: 200 })];
  const g0 = g.heat; round(g);
  assert.equal(g.heat, g0, 'a sidearm draws no shotgun heat');
});

// --- looks and drawings ----------------------------------------------------------------------------------------------------------------

test('a shotgun rolls one of the six frames, a finish of its tier, parts from its frame and a two-part name; the Duckbill is pro only', () => {
  const s = createNewGame({ seed: 5 });
  const frames = { standard: new Set(), verified: new Set() };
  for (let i = 0; i < 400; i++) {
    const tier = i % 2 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `t${i}`, tier, 'shotgun');
    frames[tier].add(look.frame);
    const fin = SHOTGUN_LOOKS.finishes[look.finish];
    assert.ok(!fin.tier || fin.tier === tier, `${look.finish} on a ${tier} shotgun`);
    assert.ok(look.parts, 'built from parts');
    const fam = SHOTGUN_PARTS.families[look.frame];
    for (const slot of Object.keys(SHOTGUN_PARTS.names)) assert.ok(fam[slot][look.parts[slot]], `${look.frame}'s ${slot} is one of its family's`);
    assert.match(name, /^\S+( \S+)* \S+/);
  }
  assert.deepEqual([...frames.verified].sort(), Object.keys(SHOTGUN_LOOKS.frames).sort(), 'every frame on a Verified shotgun');
  assert.ok(!frames.standard.has('duckbill'), 'no street Duckbill');
  assert.equal(frames.standard.size, Object.keys(SHOTGUN_LOOKS.frames).length - 1);
});

test('the same key gives the same shotgun; the parts come from a seed of their own', () => {
  const s = createNewGame({ seed: 9 });
  assert.deepEqual(rollLook(s, 'k', 'verified', 'shotgun'), rollLook(s, 'k', 'verified', 'shotgun'));
  const a = shotgunParts({ frame: 'crane', finish: 'ceramic' }, makeRng(4));
  assert.deepEqual(a, shotgunParts({ frame: 'crane', finish: 'ceramic' }, makeRng(4)));
});

test('every frame, finish and part draws: no NaN, no undefined, an SVG for the stash and a runner', () => {
  const s = createNewGame({ seed: 11 });
  for (let i = 0; i < 300; i++) {
    const tier = i % 3 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `d${i}`, tier, 'shotgun');
    const svg = shotgunBuild({ light: '#f2b544', neon: '#3de8d8', look });
    assert.ok(!/NaN|undefined/.test(svg), `${name}: ${svg.match(/.{40}(NaN|undefined).{20}/)?.[0]}`);
    assert.ok(gearArt({ type: 'shotgun', tier, look }).startsWith('<svg'));
  }
  assert.ok(gearArt({ type: 'shotgun', tier: 'standard' }), 'a bare item draws (a Gangway)');
  // Each slot's every choice is drawn once at least: force them one by one on a Gangway.
  for (const [slot, opts] of Object.entries(SHOTGUN_PARTS.names)) for (const v of Object.keys(opts)) {
    const parts = { ...shotgunParts({ frame: 'gangway', finish: 'gunmetal' }, makeRng(1)), [slot]: v };
    assert.ok(!/NaN|undefined/.test(shotgunBuild({ light: '#f2b544', neon: '#3de8d8', look: { frame: 'gangway', finish: 'gunmetal', glow: 'cyan', parts } })), `${slot} ${v}`);
  }
});

test('a shotgun says what it is made of: its frame, finish and the parts that stand out', () => {
  const look = { frame: 'pug', finish: 'blackgold', mod: null, charm: null, glow: 'gold', parts: { ...shotgunParts({ frame: 'pug', finish: 'blackgold' }, makeRng(2)), shroud: 'rail', top: 'fin' } };
  const t = lookText({ type: 'shotgun', look });
  assert.match(t, /^Hand shotgun in black lacquer and gold/);
  assert.match(partsText(look.parts, 'shotgun'), /a looping rail/);
  assert.match(partsText(look.parts, 'shotgun'), /a fin/);
  assert.match(t, /gold lights/);
});

// --- the cone (2026-12-16; docs/BATTLES.md "The shotgun's cone") ------------------------------------------------------------------------

import { coneShare, shotgunCone, layoutFight, enemyUnit } from '../src/core/fightmap.js';
import { FIGHT } from '../src/data/fights.js';

// A hand-made map: the runner's one spot, and one guard spot per cover, so everyone's place is fixed whatever the bound roll.
const SPOTS = (guards) => ({ crew: [{ at: [20, 120], cover: 'half' }], guards, anchors: { crew: [20, 120], guards: [300, 120] }, entrances: [[350, 120]], van: [10, 230], perch: null, target: null });
const mapped = (b, guards, foes) => { b.spots = SPOTS(guards); b.enemies = foes; return b; };
const S = FIGHT.shotgun;

test('the cone\'s falloff: whole within 60, a quarter at the reach of 160, in a straight line between, nothing past it', () => {
  assert.equal(coneShare(0), 1); assert.equal(coneShare(S.full), 1);
  assert.equal(coneShare(S.reach), S.edge);
  assert.equal(coneShare((S.full + S.reach) / 2), (1 + S.edge) / 2);
  assert.equal(coneShare(S.reach + 1), 0);
});

test('the cone takes every body up inside 25° and 160 of the line to the target, nearest first; the target always, past the reach at a quarter', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2), foe(3), foe(4), foe(5, 'corp', { out: true })];
  const lay = { units: { jax: { at: [0, 100], out: false }, [enemyUnit(1)]: { at: [100, 100] }, [enemyUnit(2)]: { at: [140, 110] }, [enemyUnit(3)]: { at: [100, 180] }, [enemyUnit(4)]: { at: [200, 100] }, [enemyUnit(5)]: { at: [90, 100] } } };
  const c = shotgunCone(b, lay, R(b, 'jax'), 1);
  assert.deepEqual(c.bodies.map((x) => x.n), [1, 2], 'in: the target and the one beside it; out: wide (3), too far (4), down (5)');
  assert.equal(c.half, S.half);
  assert.ok(Math.abs(c.bodies[1].share - coneShare(Math.hypot(140, 10))) < 1e-9);
  const far = shotgunCone(b, lay, R(b, 'jax'), 4);
  assert.deepEqual(far.bodies.map((x) => [x.n, x.share]).find((x) => x[0] === 4), [4, S.edge], 'the target past the reach is fired at anyway, at the edge share');
});

test('in a round the blast rolls each body in the cone, each with its share of the hit, and the preview names the same bodies', () => {
  const b = mapped(fixture(), [{ at: [110, 120], cover: 'full' }, { at: [150, 130], cover: 'half' }, { at: [110, 220], cover: 'open' }],
    [foe(1, 'corp', { hp: 400, max: 400, cover: 'full' }), foe(2, 'corp', { hp: 400, max: 400, cover: 'half' }), foe(3, 'corp', { hp: 400, max: 400, cover: 'open' })]);
  b.risk = { ...b.risk, level: 'cautious' }; // from cover
  b.round = 1; b.threats = []; b.drawn = true;
  const shown = F.previewRound(b).actions.find((a) => a.who === 'jax');
  assert.equal(shown.kind, 'attack'); assert.equal(shown.out, false); assert.equal(shown.call, 'cautious');
  const res = F.playRound(b, always(0.5));
  const blast = res.lines.find((l) => l.kind === 'cone');
  assert.ok(blast, 'a blast line');
  assert.deepEqual(blast.targets, shown.cone.targets, 'shown = used');
  assert.deepEqual([...blast.targets].sort(), [1, 2]);
  const hit = (n) => res.lines.find((l) => l.kind === 'attack' && l.enemy === n);
  const hp = R(b, 'jax').hit;
  for (const n of blast.targets) {
    const share = shown.cone.shares[shown.cone.targets.indexOf(n)];
    assert.equal(hit(n).cone, 1); assert.equal(hit(n).share, share);
    if (hit(n).success && !hit(n).strong) assert.equal(hit(n).damage, Math.max(1, Math.round(hp * share)), `enemy ${n}: its share of the hit`);
  }
  assert.ok(!res.lines.some((l) => l.enemy === 3 && l.kind === 'attack'), 'the body outside the cone is not shot at');
});

test('stepping out is the runner\'s call: never on cautious; on steady above half their HP with three of the group up; on committed above a quarter; the player\'s word first', () => {
  const b = mapped(fixture(), [], [foe(1), foe(2), foe(3), foe(4, 'corp', { group: 1 })]);
  const r = R(b, 'jax'); const e = b.enemies[0];
  const call = (level, hp) => { b.risk = { ...b.risk, level }; r.hp = Math.round(r.max * hp); return F.stepCall(b, r, e); };
  assert.deepEqual(call('cautious', 1), { out: false, why: 'cautious' });
  assert.deepEqual(call('steady', 1), { out: true, why: 'call' });
  assert.deepEqual(call('steady', 0.5), { out: false, why: 'hurt' });
  b.enemies[2].out = true;
  assert.deepEqual(call('steady', 1), { out: false, why: 'few' }, 'two of the group up');
  assert.deepEqual(call('committed', 0.3), { out: true, why: 'call' });
  assert.deepEqual(call('committed', 0.25), { out: false, why: 'hurt' });
  F.setStepCall(b, 'jax', 'out'); assert.deepEqual(call('cautious', 0.1), { out: true, why: 'ordered' });
  F.setStepCall(b, 'jax', 'cover'); assert.deepEqual(call('committed', 1), { out: false, why: 'ordered' });
  F.setStepCall(b, 'jax', null); assert.deepEqual(call('cautious', 1).why, 'cautious');
  b.spots = null; assert.deepEqual(call('committed', 1), { out: false, why: 'nomap' }, 'no map: nowhere to step to');
});

test('with move and fire off: a step out is a round moving up in the open with no shot; then the blast from 50 short of the group\'s middle, 30° either side, still in the open', (t) => {
  const sw = S.moveAndFire; S.moveAndFire = false; t.after(() => { S.moveAndFire = sw; });
  const guards = [{ at: [250, 100], cover: 'full' }, { at: [260, 140], cover: 'half' }, { at: [240, 120], cover: 'open' }];
  const b = mapped(fixture(), guards, [foe(1, 'corp', { hp: 900, max: 900, cover: 'full' }), foe(2, 'corp', { hp: 900, max: 900, cover: 'half' }), foe(3, 'corp', { hp: 900, max: 900, cover: 'open' })]);
  b.risk = { ...b.risk, level: 'steady' };
  const r = R(b, 'jax');
  b.round = 1; b.drawn = true; b.threats = [{ id: 't1', kind: 'aim', enemy: 1, target: 'jax', hit: 10, shown: 0.5 }];
  const p1 = F.previewRound(b);
  assert.equal(p1.actions.find((a) => a.who === 'jax').kind, 'stepOut');
  assert.equal(p1.exposure[0].chance, F.aimChance(b, r, { open: true }), 'the shot at them is against open ground, shown');
  const r1 = F.playRound(b, always(0.99));
  assert.ok(r1.lines.some((l) => l.key === 'stepOut'));
  assert.ok(!r1.lines.some((l) => l.kind === 'attack'), 'no shot the round they move up');
  assert.equal(r.stepOut, 0);
  const lay = layoutFight(b, b.spots, { bound: true });
  const mid = [250, 120];
  assert.ok(Math.abs(Math.hypot(lay.units.jax.at[0] - mid[0], lay.units.jax.at[1] - mid[1]) - S.outShort) <= 1, 'they stand 50 short of the middle');
  assert.equal(lay.units.jax.cover, 'open');
  b.drawn = true; b.threats = [{ id: 't2', kind: 'aim', enemy: 1, target: 'jax', hit: 10, shown: 0.5 }];
  const p2 = F.previewRound(b);
  const a2 = p2.actions.find((a) => a.who === 'jax');
  assert.equal(a2.kind, 'attack'); assert.equal(a2.out, true); assert.equal(a2.cone.half, S.outHalf);
  assert.deepEqual([...a2.cone.targets].sort(), [1, 2, 3], 'the whole group, close');
  assert.equal(p2.exposure[0].chance, F.aimChance(b, r, { open: true }));
  const r2 = F.playRound(b, always(0.99));
  assert.equal(r2.lines.find((l) => l.kind === 'cone').key, 'coneBlastOut');
  assert.equal(r.stepOut, 0, 'still out');
});

test('back in cover (move and fire off): once the call turns (hurt on steady) they fire from cover again, and a new step out costs a round again', (t) => {
  const sw = S.moveAndFire; S.moveAndFire = false; t.after(() => { S.moveAndFire = sw; });
  const guards = [{ at: [250, 100], cover: 'full' }, { at: [260, 140], cover: 'half' }, { at: [240, 120], cover: 'open' }];
  const b = mapped(fixture(), guards, [foe(1, 'corp', { hp: 900, max: 900, cover: 'full' }), foe(2, 'corp', { hp: 900, max: 900, cover: 'half' }), foe(3, 'corp', { hp: 900, max: 900, cover: 'open' })]);
  b.risk = { ...b.risk, level: 'steady' };
  const r = R(b, 'jax');
  b.round = 1; b.drawn = true; b.threats = []; F.playRound(b, always(0.99));
  assert.equal(r.stepOut, 0);
  r.hp = Math.floor(r.max * 0.5); const th = F.previewRound(b)?.thresholds?.jax; if (th != null && r.hp <= th) r.hp = th + 1; // not above half, and clear of the pull-out point
  b.drawn = true; b.threats = [];
  const a = F.previewRound(b).actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'attack'); assert.equal(a.out, false); assert.equal(a.call, 'hurt');
  const res = F.playRound(b, always(0.99));
  assert.equal(res.lines.find((l) => l.kind === 'cone').key, 'coneBlast');
  assert.equal(r.stepOut, null);
  r.hp = r.max; b.drawn = true; b.threats = [];
  assert.equal(F.previewRound(b).actions.find((x) => x.who === 'jax').kind, 'stepOut');
});

test('with no map the shotgun fires a plain shot, and only the aimed body carries the gun\'s payload', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 400, max: 400 })];
  b.round = 1; b.threats = []; b.drawn = true;
  const res = F.playRound(b, always(0.5));
  assert.ok(!res.lines.some((l) => l.kind === 'cone'));
  assert.ok(res.lines.some((l) => l.kind === 'attack' && l.enemy === 1));
});

test('the odds key reads the shotgun\'s stance and the map', () => {
  const b = mapped(fixture(), [{ at: [110, 120], cover: 'open' }], [foe(1)]);
  const k0 = F.oddsKey(b);
  R(b, 'jax').stepOut = 0; const k1 = F.oddsKey(b); assert.notEqual(k1, k0);
  F.setStepCall(b, 'jax', 'cover'); assert.notEqual(F.oddsKey(b), k1);
  b.spots = SPOTS([{ at: [120, 120], cover: 'open' }]); assert.notEqual(F.oddsKey(b), k1);
});

test('move and fire (owner, 2026-12-17): the step out and the blast in one round, from the stand, in the open; the preview says so', () => {
  assert.equal(S.moveAndFire, true, 'on in the game');
  const guards = [{ at: [250, 100], cover: 'full' }, { at: [260, 140], cover: 'half' }, { at: [240, 120], cover: 'open' }];
  const b = mapped(fixture(), guards, [foe(1, 'corp', { hp: 900, max: 900, cover: 'full' }), foe(2, 'corp', { hp: 900, max: 900, cover: 'half' }), foe(3, 'corp', { hp: 900, max: 900, cover: 'open' })]);
  b.risk = { ...b.risk, level: 'steady' };
  const r = R(b, 'jax');
  b.round = 1; b.drawn = true; b.threats = [{ id: 't1', kind: 'aim', enemy: 1, target: 'jax', hit: 10, shown: 0.5 }];
  const p = F.previewRound(b);
  const a = p.actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'attack'); assert.equal(a.out, true); assert.equal(a.stepping, true); assert.equal(a.cone.half, S.outHalf);
  assert.equal(p.exposure[0].chance, F.aimChance(b, r, { open: true }), 'in the open, shown');
  const res = F.playRound(b, always(0.99));
  assert.ok(res.lines.some((l) => l.key === 'stepOut'), 'they move up');
  const blast = res.lines.find((l) => l.kind === 'cone');
  assert.equal(blast.key, 'coneBlastOut');
  assert.deepEqual(blast.targets, a.cone.targets, 'shown = used');
  const mid = [250, 120];
  assert.ok(Math.abs(Math.hypot(blast.origin[0] - mid[0], blast.origin[1] - mid[1]) - S.outShort) <= 1, 'fired from 50 short of the middle');
  assert.equal(r.stepOut, 0);
});
