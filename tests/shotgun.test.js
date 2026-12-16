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
