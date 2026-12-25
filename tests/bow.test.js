// The folding bow (2026-12-06; docs/mockups/2026-12-06-cyber-bow): the item, its generated looks and drawings, which weapon fights,
// and its three pieces in the fight engine (Through and Through, Pinning Shot, Surge Arrow) with the `pinned` status. The pieces are learned
// with a bow and, since 2026-12-11 (owner: "less restrictive and more overlapping combinations"), work with any weapon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { weaponOf } from '../src/core/battle.js';
import { rollLook, lookText } from '../src/core/looks.js';
import { offTarget, immuneTo } from '../src/core/builds.js';
import { buildRead } from '../src/core/fightview.js';
import { GEAR } from '../src/data/gear.js';
import { ENEMIES, ENEMY_HIT } from '../src/data/fights.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';
import { BOW_LOOKS, ARMOURY_STOCK } from '../src/data/gearLooks.js';
import { gearArt } from '../src/ui/art.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { skillMenu } from '../src/core/abilities.js';
import { eligiblePieces } from '../src/core/builds.js';
import { noteBowJob, kitJobs } from '../src/core/specialisations.js';
import { ghostOf } from '../src/core/runfight.js';
import { SPECIALISATIONS } from '../src/data/specialisations.js';
import { BOW_JOBS } from '../src/data/builds.js';
import { FIGHT_TEXT, FIGHT_TEXT_VARIANTS } from '../src/data/fightText.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, ...o });

/** A yard fight with jax carrying a bow (or `weapon`), a sure eye, and `build`. */
function fixture({ build = null, weapon = 'bow', set = {}, spec = null, approach = 'loud' } = {}) {
  const crew = crewOf().filter((o) => o.id === 'jax');
  crew[0].gear = bag(weapon);
  Object.assign(crew[0].stats, { endurance: 20, marksmanship: 30, combat: 4, closeCombat: 2, cool: 40, ...set });
  if (build) crew[0].build = build;
  if (spec) crew[0].spec = { id: spec, day: 1 };
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach, risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {};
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

// --- the item --------------------------------------------------------------------------------------------------------------------------

test('the folding bow: ¥1,400, damage 4 on Marksmanship, +1 Stealth, −1 up close, shop only', () => {
  const g = GEAR.bow;
  assert.equal(g.price, 1400);
  assert.equal(g.damage, 4);
  assert.equal(g.aim, 'marksmanship');
  assert.equal(g.bonus.stealth, 1);
  assert.equal(g.closeRange, 1);
  assert.equal(g.bow, true);
  assert.ok(ARMOURY_STOCK.bow.standard + ARMOURY_STOCK.bow.verified > 0, 'on the armoury shelf');
});

test('which weapon fights: a gun before a bow, a bow before a close weapon', () => {
  const op = crewOf()[0];
  assert.equal(weaponOf({ ...op, gear: bag('bow') }).bow, true);
  assert.equal(weaponOf({ ...op, gear: bag('bow', 'nunchaku') }).bow, true, 'the bow over the rods');
  assert.ok(!weaponOf({ ...op, gear: bag('bow', 'pistol') }).bow, 'a sidearm first');
  assert.ok(!weaponOf({ ...op, gear: bag('bow', 'rifle') }).bow, 'a rifle first');
  const b = fixture();
  const r = R(b, 'jax');
  assert.equal(r.bow, true);
  assert.equal(r.aim, 'marksmanship');
  assert.equal(r.closeRange, 1);
  assert.equal(F.attackStat(r), 'marksmanship');
});

// --- looks and drawings ----------------------------------------------------------------------------------------------------------------

test('a bow rolls one of the five frames, a finish of its tier and a two-part name, the same for the same key', () => {
  const s = createNewGame({ seed: 5 });
  const frames = new Set();
  for (let i = 0; i < 300; i++) {
    const tier = i % 2 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `bow${i}`, tier, 'bow');
    assert.ok(BOW_LOOKS.frames[look.frame], look.frame);
    if (BOW_LOOKS.frames[look.frame].tier) assert.equal(BOW_LOOKS.frames[look.frame].tier, tier, 'the Railwire is pro only');
    assert.equal(BOW_LOOKS.finishes[look.finish].tier, tier);
    assert.ok(look.glow, 'every bow has a lit string');
    assert.match(name, /^\S.* \S.*$/);
    frames.add(look.frame);
  }
  assert.equal(frames.size, 5, 'all five frames turn up');
  assert.deepEqual(rollLook(s, 'same', 'standard', 'bow'), rollLook(s, 'same', 'standard', 'bow'));
  const shelf = s.armoury.offers.filter((o) => o.type === 'bow');
  assert.equal(shelf.length, ARMOURY_STOCK.bow.standard + ARMOURY_STOCK.bow.verified);
  for (const o of shelf) assert.match(lookText(o), /string/);
});

test('every frame, finish, mod and charm draws open and folded', () => {
  const F_ = Object.keys(BOW_LOOKS.frames); const fin = Object.keys(BOW_LOOKS.finishes);
  const mods = [null, ...Object.keys(BOW_LOOKS.mods)]; const charms = [null, ...Object.keys(BOW_LOOKS.charms)];
  let i = 0;
  for (const frame of F_) for (const finish of fin) {
    const look = { frame, finish, mod: mods[i % mods.length], charm: charms[i % charms.length], glow: 'cyan' }; i += 1;
    const item = { uid: `x${i}`, type: 'bow', tier: BOW_LOOKS.finishes[finish].tier, look };
    const open = gearArt(item, { width: 96 });
    const folded = gearArt(item, { width: 96, folded: true });
    assert.match(open, /<svg/); assert.match(folded, /<svg/);
    assert.ok(!/NaN|undefined/.test(open + folded), `${frame} ${finish}`);
  }
});

// --- Through and Through ---------------------------------------------------------------------------------------------------------------

test('Through and Through: a killing arrow carries on into the next enemy of the group, once a fight', () => {
  assert.ok(MOVES.throughAndThrough.bow);
  const b = fixture({ build: { move: 'throughAndThrough', payload: null } });
  b.enemies = [foe(1, 'corp', { hp: 1, max: 1 }), foe(2, 'corp', { hp: 200, max: 200 }), foe(3, 'corp', { hp: 1, max: 1, group: 1 })];
  draw(b, []);
  const res = F.playRound(b, always(0.5));
  const t = res.lines.filter((l) => /^through/.test(l.key));
  assert.equal(t.length, 1, 'one carry-on');
  assert.equal(t[0].enemy, 2, 'into the next of the same group');
  assert.equal(t[0].burst, true, 'drawn as the move');
  assert.equal(t[0].jumpFrom, 1, 'from the body that fell');
  assert.ok(b.enemies[1].hp < 200);
  assert.equal(R(b, 'jax').used.throughAndThrough, 1);
  b.enemies[1].hp = 1; b.enemies.push(foe(4, 'corp', { hp: 200, max: 200 }));
  b.orders.jax.target = 2;
  draw(b, []);
  assert.ok(!F.playRound(b, always(0.5)).lines.some((l) => /^through/.test(l.key)), 'once a fight');

});

test('Through and Through works with any weapon (2026-12-11): a round from a sidearm, a blow up close, each in its own words', () => {
  const gun = fixture({ build: { move: 'throughAndThrough', payload: null }, weapon: 'pistol', set: { combat: 30 } });
  gun.enemies = [foe(1, 'corp', { hp: 1, max: 1 }), foe(2, 'corp', { hp: 200, max: 200 })];
  draw(gun, []);
  assert.equal(F.moveOf(R(gun, 'jax'))?.id, 'throughAndThrough');
  const g = F.playRound(gun, always(0.5)).lines.filter((l) => /^through/.test(l.key));
  assert.equal(g.length, 1, 'the round carries on');
  assert.match(g[0].key, /^throughRound/);
  assert.equal(g[0].enemy, 2); assert.equal(g[0].burst, true);
  assert.ok(gun.quiet === false, 'a gun is still heard');

  const blade = fixture({ build: { move: 'throughAndThrough', payload: null }, weapon: 'nunchaku', set: { closeCombat: 30 } });
  blade.enemies = [foe(1, 'corp', { hp: 1, max: 1 }), foe(2, 'corp', { hp: 200, max: 200 })];
  R(blade, 'jax').close = 0;
  draw(blade, []);
  const c = F.playRound(blade, always(0.5)).lines.filter((l) => /^through/.test(l.key));
  assert.equal(c.length, 1, 'the blow carries on');
  assert.match(c[0].key, /^throughBlow/);
  assert.equal(c[0].close, true, 'rolled up close');
  assert.equal(c[0].stat, 'closeCombat');
});

// --- Pinning Shot and the pinned status ------------------------------------------------------------------------------------------------

test('Pinning Shot: a hit past the plate pins the target and its shot this round is lost', () => {
  const b = fixture({ build: { move: 'pinningShot', payload: null } });
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200, absorb: 0 })];
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(b, always(0.1)); // a sure hit, and a shot that would land
  assert.ok(res.lines.some((l) => l.key === 'pin' && l.status === 'pinned'), 'said');
  assert.ok(b.threats[0].cancelled, 'its shot is lost');
  assert.ok(!res.lines.some((l) => l.kind === 'shot'), 'no shot at the runner');
  assert.equal(b.enemies[0].pinned, null, 'used up at the round\'s end');
  assert.ok(F.VOCAB.status.includes('pinned'));
});

test('a pin on a body with no shot left this round costs it the next round\'s card, then it is gone', () => {
  const b = fixture({ build: { move: 'pinningShot', payload: null } });
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200, absorb: 0, deck: ['aim', 'aim'] })];
  draw(b, []); // nothing drawn this round (an arrival's round, say)
  F.playRound(b, always(0.1));
  assert.ok(b.enemies[0].pinned && b.enemies[0].pinned.spent == null, 'the pin waits');
  b.drawn = false; b.orders.jax = { duty: 'hold', target: null, fallback: null, priority: ['low'], byStage: null };
  const res = F.playRound(b, makeRng(9));
  assert.equal(b.threats.length, 0, 'its card is spent unplayed');
  assert.ok(res.lines.some((l) => l.key === 'pinnedRound'), 'and the log says so');
  assert.equal(b.enemies[0].pinned, null);
});

test('Pinning Shot works with any weapon (2026-12-11): a sidearm pins as an arrow does', () => {
  const gun = fixture({ build: { move: 'pinningShot', payload: null }, weapon: 'pistol', set: { combat: 30 } });
  gun.enemies = [foe(1, 'corp', { hp: 200, max: 200, absorb: 0 })];
  draw(gun, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(gun, always(0.1));
  assert.ok(res.lines.some((l) => l.key === 'pin' && l.status === 'pinned'));
  assert.equal(gun.threats[0].cancelled, true, 'its shot is lost');
});

test('Surge Arrow works with any weapon (2026-12-11): a sidearm shorts a drone out', () => {
  const gun = fixture({ build: { move: null, payload: 'surgeArrow' }, weapon: 'pistol', set: { combat: 30 } });
  gun.enemies = [foe(1, 'drone', { hp: 200, max: 200 })];
  draw(gun, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(gun, always(0.5));
  assert.ok(res.lines.some((l) => l.key === 'shortOut' && l.enemy === 1));
  assert.equal(gun.threats[0].cancelled, true);
});

test('no pin or shock line names an arrow: any weapon says them (2026-12-11)', () => {
  for (const k of ['pin', 'shortOut']) {
    const all = [FIGHT_TEXT[k], FIGHT_TEXT_VARIANTS[k]].flat().filter(Boolean);
    assert.ok(all.length, k);
    for (const t of all) assert.doesNotMatch(t, /arrow/i, k);
  }
});

// --- Surge Arrow -------------------------------------------------------------------------------------------------------------------

test('Surge Arrow: shorts out a machine even on a cracked plate, and says nothing to a person', () => {
  assert.deepEqual(PAYLOADS.surgeArrow.only, ['synthetic']);
  assert.ok(offTarget('corp', 'surgeArrow') && !offTarget('drone', 'surgeArrow'));
  assert.ok(!immuneTo('corp', 'surgeArrow'), 'not a shrug: the person is simply not its kind');
  const b = fixture({ build: { move: null, payload: 'surgeArrow' } });
  b.enemies = [foe(1, 'drone', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200, absorb: 0 })];
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }, { enemy: 2, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(b, always(0.5));
  assert.ok(res.lines.some((l) => l.key === 'shortOut' && l.enemy === 1));
  assert.ok(b.threats[0].cancelled, 'the drone loses its shot');
  b.orders.jax.target = 2;
  draw(b, [{ enemy: 2, kind: 'aim', target: 'jax' }]);
  const res2 = F.playRound(b, always(0.1));
  assert.ok(!res2.lines.some((l) => ['shortOut', 'immune', 'pin'].includes(l.key)), 'a person: no pin, no shrug line');
  assert.equal(b.enemies[1].pinned, null);
});

test('the planning read: Surge Arrow with no machines has nothing to work on; a bow piece counts with any weapon', () => {
  const b = fixture({ build: { move: null, payload: 'surgeArrow' } });
  b.enemies = [foe(1, 'corp')];
  const read = buildRead(b);
  assert.match(read.answers[0].text, /nothing to work on/);
  const gun = fixture({ build: { move: 'throughAndThrough', payload: null }, weapon: 'pistol' });
  gun.enemies = [foe(1), foe(2)];
  assert.match(buildRead(gun).answers[0].text, /Through and Through/);
});

test('every bow piece has a badge, a slot, needs and wording', () => {
  for (const p of [MOVES.throughAndThrough, MOVES.pinningShot, PAYLOADS.surgeArrow]) {
    assert.ok(SKILL_KIND[p.id], `${p.id} badge`);
    assert.ok(p.slot && p.needs && p.desc && p.offer && p.bow, p.id);
  }
});

// --- the Stringer (2026-12-07: the bow's archetype, an inside runner, not an overwatch slot) ---------------------------------------------

test('the Stringer: Marksmanship 10 and three jobs inside carrying a bow, counted by noteBowJob', () => {
  const st = SPECIALISATIONS.stringer;
  assert.equal(st.kit, 'bow'); assert.equal(st.inside, true); assert.equal(st.jobs, 3);
  const op = crewOf().find((o) => o.id === 'jax');
  op.stats.marksmanship = 12; delete op.spec;
  const item = () => skillMenu(op).items.find((i) => i.id === 'stringer');
  assert.equal(item().state, 'locked');
  assert.deepEqual(item().kit, { kit: 'bow', inside: true, need: 3, have: 0 });
  for (let i = 0; i < 3; i++) noteBowJob(op);
  assert.equal(kitJobs(op, st), 3);
  assert.equal(op.track.overwatch?.bow, undefined, 'not an overwatch count');
  assert.equal(item().state, 'ready');
});

test('the bow pieces are offered only after jobs carrying a bow (BOW_JOBS), whatever the stats', () => {
  const op = crewOf().find((o) => o.id === 'jax');
  Object.assign(op.stats, { marksmanship: 20, combat: 20, tech: 20, agility: 20, closeCombat: 20, judgement: 20, cool: 20 });
  op.build = { move: null, payload: null }; delete op.track;
  const bowIds = [...Object.values(MOVES), ...Object.values(PAYLOADS)].filter((p) => p.bow && !p.draft).map((p) => p.id);
  assert.ok(bowIds.length >= 3);
  const ready = () => skillMenu(op).items.filter((i) => bowIds.includes(i.id) && i.state === 'ready').length;
  assert.equal(ready(), 0);
  assert.ok(!eligiblePieces(op).some((p) => p.bow));
  for (const i of skillMenu(op).items.filter((x) => bowIds.includes(x.id))) assert.deepEqual(i.kit, { kit: 'bow', inside: true, need: BOW_JOBS, have: 0 });
  for (let i = 0; i < BOW_JOBS; i++) noteBowJob(op);
  assert.equal(ready(), bowIds.length);
  assert.ok(eligiblePieces(op).some((p) => p.bow));
});

test('First arrow: on a stealth approach a Stringer with a bow looses one free shot before the crew acts, once', () => {
  const b = fixture({ spec: 'stringer', approach: 'stealth' });
  assert.equal(R(b, 'jax').stringer, true);
  assert.equal(b.firstArrow, 'jax');
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200 }), foe(2, 'corp', { hp: 200, max: 200 })];
  draw(b, [{ enemy: 2, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(b, always(0.1));
  const keys = res.lines.filter((l) => l.actor === 'jax' && (l.kind === 'attack')).map((l) => l.key);
  assert.match(keys[0], /^first(Hit|Crack|Out)$/, 'the free arrow comes first');
  assert.equal(res.lines.find((l) => /^first/.test(l.key)).enemy, 2, 'at the one about to shoot');
  assert.ok(keys.slice(1).some((k) => /^attack/.test(k)), 'and their own action still comes');
  assert.equal(b.firstArrow, null);
  draw(b, []);
  assert.ok(!F.playRound(b, always(0.1)).lines.some((l) => /^first/.test(l.key)), 'once');

  assert.equal(fixture({ spec: 'stringer', approach: 'loud' }).firstArrow, null, 'not on a loud approach');
  assert.equal(fixture({ spec: 'stringer', approach: 'stealth', weapon: 'pistol' }).firstArrow, null, 'not without a bow');
  assert.equal(fixture({ approach: 'stealth' }).firstArrow, null, 'not without the specialisation');
});

test('Ghost kills: a fight with no gun fired and a bow kill takes a heat off the job; a gun, a raid or no heat earned keep it', () => {
  const quiet = fixture({ spec: 'stringer' });
  quiet.enemies = [foe(1, 'corp', { hp: 1, max: 1 })];
  draw(quiet, []);
  F.playRound(quiet, always(0.1));
  assert.equal(quiet.quiet, true); assert.equal(quiet.bowDrops, 1);
  assert.equal(ghostOf({ extraHeat: 2 }, quiet).off, SPECIALISATIONS.stringer.effect.ghost);
  assert.equal(ghostOf({ extraHeat: 0 }, quiet), null, 'only heat the job has earned comes off');
  assert.equal(ghostOf({ extraHeat: 2, raid: {} }, quiet), null, 'not a raid');

  const plain = fixture();
  plain.enemies = [foe(1, 'corp', { hp: 1, max: 1 })];
  draw(plain, []);
  F.playRound(plain, always(0.1));
  assert.equal(ghostOf({ extraHeat: 2 }, plain), null, 'no Stringer, no ghost kills');

  const loud = fixture({ spec: 'stringer', weapon: 'pistol', set: { combat: 30 } });
  loud.enemies = [foe(1, 'corp', { hp: 1, max: 1 })];
  draw(loud, []);
  F.playRound(loud, always(0.1));
  assert.equal(loud.quiet, false, 'a gun went off');
  assert.equal(ghostOf({ extraHeat: 2 }, loud), null);
});

test('the odds key tells a Stringer, a bow and a first arrow apart (cached odds never cross)', () => {
  const plain = fixture({ approach: 'stealth' });
  const str = fixture({ spec: 'stringer', approach: 'stealth' });
  const gun = fixture({ approach: 'stealth', weapon: 'pistol' });
  assert.notEqual(F.oddsKey(plain), F.oddsKey(str));
  assert.notEqual(F.oddsKey(plain), F.oddsKey(gun));
  const spent = structuredClone(str); spent.firstArrow = null;
  assert.notEqual(F.oddsKey(str), F.oddsKey(spent));
});

test('every skill has a badge, Counter included (owner\'s pick "Sidestep", 2026-12-08)', async () => {
  const { SPECIALISATIONS } = await import('../src/data/specialisations.js');
  for (const id of [...Object.keys(MOVES), ...Object.keys(PAYLOADS), ...Object.keys(SPECIALISATIONS)]) assert.ok(SKILL_KIND[id], `${id} badge`);
});

test('Surge Arrow: the shock jumps to the next machine of the group from a hit, a crack or a drop, never from or to a person (owner, 2026-12-25)', () => {
  const at = (first, second) => {
    const b = fixture({ build: { move: null, payload: 'surgeArrow' } });
    b.enemies = [first, second]; b.orders.jax.target = 1;
    draw(b, [{ enemy: 2, kind: 'aim', target: 'jax' }]);
    return { b, res: F.playRound(b, always(0.1)) };
  };
  const big = { hp: 200, max: 200 };
  for (const [why, first] of [['hit', foe(1, 'drone', { ...big, absorb: 0 })], ['crack', foe(1, 'drone', { ...big, absorb: 1 })], ['drop', foe(1, 'drone', { hp: 1, max: 10, absorb: 0 })]]) {
    const { b, res } = at(first, foe(2, 'drone', big));
    assert.ok(res.lines.some((l) => l.key === 'shortOutNext' && l.enemy === 2), why);
    assert.ok(b.threats[0].cancelled, `${why}: the second machine loses its shot`);
  }
  assert.ok(!at(foe(1, 'corp', { hp: 1, max: 10, absorb: 0 }), foe(2, 'drone', big)).res.lines.some((l) => l.status === 'pinned'), 'a person dropped shocks no machine');
  assert.ok(!at(foe(1, 'drone', { hp: 1, max: 10, absorb: 0 }), foe(2, 'corp', big)).res.lines.some((l) => l.status === 'pinned'), 'nor does it reach a person');
});
