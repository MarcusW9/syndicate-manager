// The Liner, the laser blaster (2026-12-10; docs/mockups/2026-12-10-laser-blaster, the owner's picks): the item, the weapon order, its
// looks and drawings, Bank on every hit, the heat it draws, Ricochet from a Liner, and Overcharge with its vent and its jobs gate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { weaponOf } from '../src/core/battle.js';
import { rollLook, lookText, linerParts } from '../src/core/looks.js';
import { hitOf } from '../src/core/fight.js';
import { GEAR } from '../src/data/gear.js';
import { ENEMIES, LINER, FIGHT } from '../src/data/fights.js';
import { MOVES, LINER_JOBS } from '../src/data/builds.js';
import { LINER_LOOKS, LINER_PARTS, ARMOURY_STOCK } from '../src/data/gearLooks.js';
import { SPECIAL_MOVES } from '../src/data/fightLooks.js';
import { gearArt } from '../src/ui/art.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { skillMenu } from '../src/core/abilities.js';
import { eligiblePieces } from '../src/core/builds.js';
import { noteBowJob } from '../src/core/specialisations.js';
import { lineText } from '../src/core/fighttext.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, ...o });

/** A yard fight with jax carrying a Liner (or `weapon`), a sure eye, and `build`. */
function fixture({ build = null, weapon = 'liner', set = {} } = {}) {
  const crew = crewOf().filter((o) => o.id === 'jax');
  crew[0].gear = bag(weapon);
  Object.assign(crew[0].stats, { endurance: 20, marksmanship: 30, combat: 30, closeCombat: 2, cool: 40, ...set });
  if (build) crew[0].build = build;
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {};
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}
const round = (b) => { b.round = Math.max(1, b.round); b.threats = []; b.drawn = true; return F.playRound(b, always(0.5)); };

// --- the item --------------------------------------------------------------------------------------------------------------------------

test('the Liner: ¥1,800, damage 3 on Marksmanship, pierce 1, no close-range penalty, 3 bag cells, heat 1, shop only', () => {
  const g = GEAR.liner;
  assert.equal(g.name, 'Liner');
  assert.equal(g.price, 1800);
  assert.equal(g.damage, 3);
  assert.equal(g.aim, 'marksmanship');
  assert.equal(g.pierce, 1);
  assert.equal(g.closeRange, 0);
  assert.equal(g.heat, 1);
  assert.ok(ARMOURY_STOCK.liner.standard + ARMOURY_STOCK.liner.verified > 0, 'on the armoury shelf');
});

test('which weapon fights: a sidearm or rifle before a Liner, a Liner before a bow or a close weapon', () => {
  const op = crewOf()[0];
  assert.equal(weaponOf({ ...op, gear: bag('liner') }).liner, true);
  assert.equal(weaponOf({ ...op, gear: bag('liner') }).pierce, 1, 'it burns through a plate');
  assert.equal(weaponOf({ ...op, gear: bag('liner', 'bow') }).liner, true, 'over a bow');
  assert.equal(weaponOf({ ...op, gear: bag('liner', 'nunchaku') }).liner, true, 'over the rods');
  assert.ok(!weaponOf({ ...op, gear: bag('liner', 'pistol') }).liner, 'a sidearm first');
  assert.ok(!weaponOf({ ...op, gear: bag('liner', 'rifle') }).liner, 'a rifle first');
  const r = R(fixture(), 'jax');
  assert.equal(r.liner, true);
  assert.equal(r.aim, 'marksmanship');
  assert.equal(r.closeRange, 0);
  assert.equal(r.ap, true);
  assert.equal(r.bankHit, hitOf(GEAR.liner.damage - LINER.bankLess));
  assert.equal(r.overHit, hitOf(GEAR.liner.damage + LINER.overMore));
  assert.ok(r.beam && r.beam.glow, 'the stage gets its beam colour');
});

// --- looks and drawings ----------------------------------------------------------------------------------------------------------------

test('a Liner rolls one of the six frames (the Spine since round 3), a finish of its tier, a beam colour (red on the street) and a two-part name', () => {
  const s = createNewGame({ seed: 5 });
  const frames = new Set();
  for (let i = 0; i < 300; i++) {
    const tier = i % 2 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `liner${i}`, tier, 'liner');
    assert.ok(LINER_LOOKS.frames[look.frame], look.frame);
    if (LINER_LOOKS.frames[look.frame].tier) assert.equal(LINER_LOOKS.frames[look.frame].tier, tier, 'the Prism is pro only');
    assert.equal(LINER_LOOKS.finishes[look.finish].tier, tier);
    assert.ok(look.glow, 'every Liner has a beam colour');
    if (tier === 'standard') assert.equal(look.glow, 'red', 'a street diode is red');
    assert.match(name, /^\S.* \S.*$/);
    frames.add(look.frame);
  }
  assert.equal(frames.size, 6, 'all six frames turn up');
  assert.deepEqual(rollLook(s, 'same', 'standard', 'liner'), rollLook(s, 'same', 'standard', 'liner'));
  const shelf = s.armoury.offers.filter((o) => o.type === 'liner');
  assert.equal(shelf.length, ARMOURY_STOCK.liner.standard + ARMOURY_STOCK.liner.verified);
  for (const o of shelf) assert.match(lookText(o), /beam/);
});

test('every frame, finish, mod and charm draws, and a Liner with no look draws too', () => {
  const fr = Object.keys(LINER_LOOKS.frames); const fin = Object.keys(LINER_LOOKS.finishes);
  const mods = [null, ...Object.keys(LINER_LOOKS.mods)]; const charms = [null, ...Object.keys(LINER_LOOKS.charms)];
  let i = 0;
  for (const frame of fr) for (const finish of fin) {
    const look = { frame, finish, mod: mods[i % mods.length], charm: charms[i % charms.length], glow: 'cyan' }; i += 1;
    const art = gearArt({ uid: `x${i}`, type: 'liner', tier: LINER_LOOKS.finishes[finish].tier, look }, { width: 96 });
    assert.match(art, /<svg/);
    assert.ok(!/NaN|undefined/.test(art), `${frame} ${finish}`);
  }
  assert.match(gearArt({ uid: 'bare', type: 'liner', tier: 'standard' }, { width: 96 }), /<svg/);
});

// --- Built from parts (2026-12-10, round 3; looks only) ---------------------------------------------------------------------------------
test('a Liner is built from parts: its frame sets the odds, a street one wears tape and a salvaged part, and the name can come from a part', () => {
  const s = createNewGame({ seed: 9 });
  const seen = { stock: new Set(), body: new Set(), cell: new Set(), barrel: new Set(), emitter: new Set(), top: new Set() };
  let fromPart = 0;
  for (let i = 0; i < 400; i++) {
    const tier = i % 2 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `parts${i}`, tier, 'liner');
    const p = look.parts; const fam = LINER_PARTS.families[look.frame];
    for (const slot of Object.keys(seen)) {
      assert.ok(fam[slot][p[slot]] || (slot === 'top' && p.top === 'sight' && look.mod === 'sight'), `${look.frame} ${slot} ${p[slot]}`);
      seen[slot].add(p[slot]);
    }
    assert.ok(p.nums.body >= fam.bodyLen[0] && p.nums.body <= fam.bodyLen[1]);
    if (look.mod === 'sight') assert.equal(p.top, 'sight', 'a bank sight mod sits on top');
    if (tier === 'standard') { assert.ok(p.dress.includes('tape')); assert.ok(p.nums.salvage); } else assert.ok(!p.dress.includes('tape') && p.dress.length >= 1);
    assert.match(lookText({ type: 'liner', look }), /: .*beam$/, 'the sheet names its parts');
    if (Object.values(LINER_PARTS.standout).some((w) => name.startsWith(w))) fromPart += 1;
  }
  for (const [slot, ids] of Object.entries(seen)) for (const id of Object.keys(LINER_PARTS.names[slot])) if (id !== 'none' || slot !== 'top') assert.ok(ids.has(id) || slot === 'top', `${slot} ${id} turns up`);
  assert.ok(fromPart > 10, 'some names come from a part');
  assert.deepEqual(rollLook(s, 'p', 'verified', 'liner').look.parts, rollLook(s, 'p', 'verified', 'liner').look.parts, 'from its own seed');
});

test('every part, dress, finish and number draws without a gap', () => {
  const fin = Object.keys(LINER_LOOKS.finishes);
  let i = 0;
  for (const frame of Object.keys(LINER_LOOKS.frames)) for (let k = 0; k < 40; k++) {
    const finish = fin[(i += 1) % fin.length];
    const look = { frame, finish, mod: [null, 'stripes', 'tape', 'circuit', 'clouds', 'sight'][i % 6], charm: [null, 'tassel', 'coin', 'cube'][i % 4], glow: 'green' };
    look.parts = linerParts(look, makeRng(i * 31));
    look.parts.dress = [...LINER_PARTS.dress.slice(0, 1 + (i % 5)), 'tape'];
    const art = gearArt({ uid: `p${i}`, type: 'liner', tier: LINER_LOOKS.finishes[finish].tier, look }, { width: 96 });
    assert.ok(!/NaN|undefined|null/.test(art), `${frame} ${finish} ${JSON.stringify(look.parts)}`);
  }
});

// --- Bank --------------------------------------------------------------------------------------------------------------------------------

test('Bank: a Liner hit banks into one more enemy, the same group first, for one less damage, and a bank never banks again', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200, group: 1 }), foe(3, 'corp', { hp: 200, max: 200 })];
  const res = round(b);
  const shot = res.lines.find((l) => l.key === 'attackHit' && l.enemy === 1);
  const banks = res.lines.filter((l) => /^bank/.test(l.key));
  assert.ok(shot && shot.beam, 'the shot is a beam');
  assert.equal(banks.length, 1, 'one bank');
  assert.equal(banks[0].enemy, 3, 'into the same group first');
  assert.equal(banks[0].bank, true);
  assert.equal(banks[0].bankFrom, 1);
  const size = (l, hit) => hit * (l.strong ? FIGHT.strongMult : 1); // a strong hit lands double
  assert.equal(b.enemies[2].hp, 200 - size(banks[0], R(b, 'jax').bankHit), 'one damage less');
  assert.equal(b.enemies[0].hp, 200 - size(shot, R(b, 'jax').hit));
  assert.ok(R(b, 'jax').bankHit < R(b, 'jax').hit);
  assert.equal(b.enemies[1].hp, 200, 'nothing banks on from the bank');
});

test('Bank: on a kill too; never with nobody else up, never onto a body still coming in, and only with a Liner', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 1, max: 1 }), foe(2, 'corp', { hp: 200, max: 200, approaching: true }), foe(3, 'corp', { hp: 200, max: 200, group: 2 })];
  const res = round(b);
  assert.ok(res.lines.some((l) => l.key === 'attackOut' && l.enemy === 1));
  assert.equal(res.lines.find((l) => /^bank/.test(l.key))?.enemy, 3, 'a kill banks too, past the one still coming in');

  const alone = fixture();
  alone.enemies = [foe(1, 'corp', { hp: 200, max: 200 })];
  assert.ok(!round(alone).lines.some((l) => /^bank/.test(l.key)), 'nothing to bank into');

  const gun = fixture({ weapon: 'pistol' });
  gun.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 })];
  assert.ok(!round(gun).lines.some((l) => /^bank/.test(l.key) || l.beam), 'a sidearm does not bank');
});

test('a fight where a Liner fires draws its heat once, however many beams', () => {
  const b = fixture();
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 })];
  const h0 = b.heat;
  round(b); round(b);
  assert.equal(b.heat - h0, GEAR.liner.heat);
  assert.equal(b.quiet, false, 'the beam is seen: not a ghost fight');
});

// --- Ricochet from a Liner ---------------------------------------------------------------------------------------------------------------

test('Ricochet works with a Liner: drawn as the beam, said as a beam, and its bounces do not bank', () => {
  const b = fixture({ build: { move: 'ricochet', payload: null } });
  const r = R(b, 'jax');
  assert.equal(F.moveOf(r)?.id, 'ricochet');
  assert.equal(r.look, 'beam');
  assert.ok(SPECIAL_MOVES.beam);
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 }), foe(3, 'corp', { hp: 200, max: 200 })];
  const res = round(b);
  const bounces = res.lines.filter((l) => l.burst);
  assert.equal(bounces.length, MOVES.ricochet.reach);
  assert.ok(bounces.every((l) => /^beam/.test(l.key) && l.beam), bounces.map((l) => l.key).join());
  assert.ok(!res.lines.some((l) => /^bank/.test(l.key)), 'a Ricochet does not bank as well');
  assert.equal(R(fixture({ build: { move: 'ricochet', payload: null }, weapon: 'pistol' }), 'jax').look, 'ricochet', 'from a gun it is the round');
});

// --- Overcharge ----------------------------------------------------------------------------------------------------------------------------

test('Overcharge: once a fight, a bigger beam on a target a plain hit would not drop, then the Liner vents a round', () => {
  assert.ok(MOVES.overcharge.liner);
  const b = fixture({ build: { move: 'overcharge', payload: null } });
  const r = R(b, 'jax');
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 })];
  const res = round(b);
  const over = res.lines.find((l) => /^overcharge/.test(l.key));
  assert.ok(over && over.overcharge, 'the Overcharge line');
  assert.equal(b.enemies[0].hp, 200 - r.overHit * (over.strong ? FIGHT.strongMult : 1));
  assert.ok(r.overHit > r.hit);
  assert.ok(res.lines.some((l) => /^bank/.test(l.key)), 'it banks like any Liner shot');
  assert.equal(r.used.overcharge, 1);
  assert.equal(r.vent, b.round + 1);
  const start = F.startRound(b, makeRng(9)); b.threats = [];
  assert.equal(b.round, r.vent);
  assert.ok((Array.isArray(start) ? start : start?.lines ?? []).some((l) => l.key === 'linerVents'), 'the vent is said');
  const next = F.playRound(b, always(0.5));
  assert.ok(!next.lines.some((l) => l.actor === 'jax' && l.kind === 'attack'), 'no shot while it vents');
  assert.match(lineText('linerVents', { who: 'Jax' }), /vents/);
});

test('Overcharge holds on a target a plain hit drops, and needs a Liner in hand', () => {
  const b = fixture({ build: { move: 'overcharge', payload: null } });
  b.enemies = [foe(1, 'corp', { hp: 1, max: 1 }), foe(2, 'corp', { hp: 200, max: 200 })];
  const res = round(b);
  assert.ok(!res.lines.some((l) => /^overcharge/.test(l.key)), 'not spent on a body a plain hit drops');
  assert.equal(R(b, 'jax').used.overcharge ?? 0, 0);
  const gun = fixture({ build: { move: 'overcharge', payload: null }, weapon: 'pistol' });
  assert.equal(F.moveOf(R(gun, 'jax')), null, 'no Liner, no Overcharge');
});

test('Overcharge is offered only after LINER_JOBS jobs carrying a Liner, and has its badge', () => {
  const op = crewOf()[0];
  Object.assign(op.stats, { marksmanship: 20, tech: 20 });
  op.build = null; op.track = {};
  assert.ok(!eligiblePieces(op).some((p) => p.id === 'overcharge'));
  const item = skillMenu(op).items.find((x) => x.id === 'overcharge');
  assert.equal(item?.kit?.kit, 'liner');
  assert.equal(item.kit.need, LINER_JOBS);
  for (let i = 0; i < LINER_JOBS; i++) noteBowJob(op, 'liner');
  assert.equal(op.track.liner, LINER_JOBS);
  assert.ok(eligiblePieces(op).some((p) => p.id === 'overcharge'));
  assert.equal(SKILL_KIND.overcharge, 'move');
});

test('the odds key tells a Liner runner from one without', () => {
  const a = fixture(); const b = fixture({ weapon: 'pistol' });
  a.enemies = [foe(1)]; b.enemies = [foe(1)];
  assert.notEqual(F.oddsKey(a, 1), F.oddsKey(b, 1));
});
