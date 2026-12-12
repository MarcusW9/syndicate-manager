// The stat line's slice 2 (2026-12-01; drafts/PROPOSAL-stats.md section 11): fights read the new stats. Bare hands as a close weapon
// (Close combat, no cover, a round to close in, Strength's HP), the dodge from Nerve and Agility, Speed first, the Counter, Ricochet
// needing a gun, rifle overwatch on Marksmanship, Short Fuse and Corner Fighter on either weapon, growth from the fights and monks. The v95 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { weaponOf, overwatchOf } from '../src/core/battle.js';
import { FIGHT, ENEMIES, ENEMY_HIT } from '../src/data/fights.js';
import { MOVES, GIVEN_BUILD } from '../src/data/builds.js';
import { growsOf } from '../src/core/runfight.js';
import { withBackground, generateRecruit } from '../src/core/recruits.js';
import { BACKGROUNDS } from '../src/data/recruitPools.js';
import { ageCrew, FIGHT_GROWN } from '../src/core/development.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, cover: ENEMIES[kind].cover, out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, ...o });
const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
/** A yard fight with the named runners, no gear and Close combat above Shooting (so they brawl), `set` stats on top. */
function fixture(who, { set = {}, approach = 'loud', build = null, type = 'holdYard' } = {}) {
  const crew = crewOf().filter((o) => who.includes(o.id)).sort((a, b) => who.indexOf(a.id) - who.indexOf(b.id));
  for (const o of crew) Object.assign(o.stats, { endurance: 20, closeCombat: 12, combat: 4, ...(set[o.id] ?? {}) });
  if (build) crew[0].build = build;
  const b = F.buildFight({ type, diff: 14, threat: 3, site: 'docks', crew, approach, risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {};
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
const sidearm = (op) => ({ ...op, gear: { ...op.gear, weapon: { uid: 'g1', type: 'pistol', tier: 'standard' } } });

// --- the weapon decides the stat ------------------------------------------------------------------------

test('no gun is bare hands, a close weapon as hard as the street piece; a sidearm shoots; a rifle alone fights as a heavy gun (since 2026-12-02, tests/rifleinside.test.js)', () => {
  const op = crewOf()[0];
  const hands = weaponOf({ ...op, gear: { weapon: null, armour: null, tool: null, implant: null } });
  assert.equal(hands.close, true);
  assert.equal(hands.name, 'Bare hands');
  assert.equal(hands.damage, 2, 'as hard as the street piece engine 1 gave (owner: not weaker than a gun by design)');
  assert.ok(!weaponOf(sidearm(op)).close);
  const rifle = weaponOf({ ...op, gear: { ...op.gear, weapon: { uid: 'g2', type: 'rifle', tier: 'standard' } } });
  assert.ok(!rifle.close);
  assert.equal(rifle.name, 'Long rifle', 'was the street piece until rifles fought inside (owner, 2026-12-02); the long rifle since 2026-12-10');
});

test('no gun: fists only when Close combat beats Shooting, else the street piece as before (owner, 2026-12-01)', () => {
  const at = (cqc, sho) => { const op = crewOf().find((o) => o.id === 'jax'); Object.assign(op.stats, { closeCombat: cqc, combat: sho }); return F.runnerOf(op, 'stealth'); };
  const brawler = at(12, 8);
  assert.equal(brawler.melee, true);
  assert.equal(brawler.weapon, 'Bare hands');
  for (const [cqc, sho] of [[8, 8], [7, 12]]) {
    const r = at(cqc, sho);
    assert.equal(r.melee, false, `${cqc} against ${sho}: shoots`);
    assert.equal(r.weapon, 'Street piece');
    assert.equal(r.hit, F.hitOf(2), 'the street piece hits as it always did, no Strength');
  }
});

test('Strength adds max(0, floor((Str - 10) / 4)) x 3 HP to a close hit, never to a gun\'s, and never HP', () => {
  assert.deepEqual([1, 10, 13, 14, 17, 18, 20].map(F.bodyHp), [0, 0, 0, 3, 3, 6, 6]);
  const b = fixture(['jax', 'mei'], { set: { jax: { strength: 18 }, mei: { strength: 18 } } });
  const jax = R(b, 'jax');
  assert.equal(jax.melee, true);
  assert.equal(jax.hit, F.hitOf(2) + 6, 'bare hands: the base hit and Strength');
  assert.equal(F.maxHp({ stats: { endurance: 20, strength: 20 } }), F.maxHp({ stats: { endurance: 20, strength: 1 } }), 'Strength never adds HP');
  const shooter = F.runnerOf(sidearm(crewOf().find((o) => o.id === 'mei')), 'loud');
  assert.equal(shooter.melee, false);
  assert.equal(shooter.hit, F.hitOf(3), 'a gun hits with its own damage, no Strength');
});

test('closeBonus is the one place a close attack\'s extras gather: Strength today, an item\'s `close` later', () => {
  const op = crewOf()[0];
  const cb = F.closeBonus(op, { strength: { value: 18 } });
  assert.deepEqual({ roll: cb.roll, hp: cb.hp }, { roll: 0, hp: 6 });
  assert.ok(cb.notes.some((n) => n.startsWith('Strength')));
});

// --- closing in -----------------------------------------------------------------------------------------

test('a bare-handed runner out of reach spends the round closing in (no roll, no damage), then strikes on Close combat, ignoring cover', () => {
  const b = fixture(['jax'], { set: { jax: { closeCombat: 9, combat: 1 } } });
  b.enemies = [foe(1, 'corp', { cover: 'full' })]; b.hiredTotal = {};
  draw(b, []);
  const pv = F.previewRound(b);
  assert.equal(pv.actions[0].kind, 'closeIn', 'the preview says so (shown = used)');
  const r1 = F.playRound(b, always(0.5));
  assert.ok(r1.lines.some((l) => l.key === 'closeIn'));
  assert.ok(!r1.lines.some((l) => l.kind === 'attack'), 'no attack roll while closing in');
  assert.equal(R(b, 'jax').close, 0, 'in among the first group');
  assert.equal(b.enemies[0].hp, ENEMIES.corp.hp);
  draw(b, []);
  const r2 = F.playRound(b, always(0.5)); // d20 = 11
  const hit = r2.lines.find((l) => l.kind === 'attack');
  assert.ok(hit, 'the next round they strike');
  assert.equal(hit.stat, 'closeCombat');
  assert.equal(hit.close, true);
  // 11 + Close combat 9 against 10 + attackDiff(14) + attackStep, and no +4 for the full cover the enemy stands in.
  assert.equal(hit.roll.need, 10 + F.attackDiff(14) + FIGHT.attackStep);
  assert.equal(hit.roll.value, 9);
  assert.match(hit.key, /^close/);
});

test('a stealth approach or an ambush starts the crew close: no round spent getting in', () => {
  const quiet = fixture(['jax'], { approach: 'stealth' });
  assert.equal(R(quiet, 'jax').close, 0);
  quiet.enemies = [foe(1, 'corp')];
  draw(quiet, []);
  assert.equal(F.previewRound(quiet).actions[0].kind, 'attack');
  const loud = fixture(['jax']);
  assert.equal(R(loud, 'jax').close, null);
  F.startClose(loud);
  assert.equal(R(loud, 'jax').close, 0, 'the ambush (runfight.js startFight) starts them close');
});

test('a close fighter takes whoever is in reach first; a new group (arrivals) needs closing in again', () => {
  const b = fixture(['jax'], { approach: 'stealth' });
  b.enemies = [foe(1, 'corp', { group: 1 }), foe(2, 'corp', { group: 0 })];
  draw(b, []);
  const a = F.previewRound(b).actions[0];
  assert.equal(a.kind, 'attack');
  assert.equal(a.target, 2, 'enemy 2 is in their group, so it goes first');
  b.enemies[1].out = true;
  draw(b, []);
  const next = F.previewRound(b).actions[0];
  assert.deepEqual([next.kind, next.target], ['closeIn', 1]);
});

// --- the dodge ------------------------------------------------------------------------------------------

test('dodge: (2 x Nerve + Agility) / 3 where the shot read cool; Agility equal to Nerve changes nothing; a saved fight without Agility reads Nerve', () => {
  const b = fixture(['jax'], { set: { jax: { cool: 12, agility: 12 } } });
  const r = R(b, 'jax');
  const nerve = r.stats.cool.value; // after their traits
  const at = (agi) => { r.stats.agility = { value: agi, notes: [] }; return F.aimChance(b, r); };
  const same = at(nerve);
  delete r.stats.agility;
  assert.equal(F.aimChance(b, r), same, 'no Agility on a saved fight: Nerve alone, as before');
  assert.equal(F.dodgeOf({ stats: { cool: { value: 12 }, agility: { value: 12 } } }), 12);
  assert.equal(F.dodgeOf({ stats: { cool: { value: 12 }, agility: { value: 18 } } }), 14);
  assert.ok(Math.abs((same - at(nerve + 6)) - 2 / 20) < 1e-9, 'six more Agility is two points of dodge: 10% off the shot');
});

// --- speed ----------------------------------------------------------------------------------------------

test('Speed decides who acts first in a round: the faster attacker plans and strikes first, whatever their seat', () => {
  const b = fixture(['jax', 'mei'], { approach: 'stealth', set: { jax: { speed: 5 }, mei: { speed: 15 } } });
  b.enemies = [foe(1, 'hired'), foe(2, 'hired')]; b.hiredTotal = { 0: 2 };
  b.orders = { jax: { duty: 'attack', target: null, fallback: null, priority: ['low'], byStage: null }, mei: { duty: 'attack', target: null, fallback: null, priority: ['low'], byStage: null } };
  draw(b, []);
  const { actions } = F.resolveOrders(b);
  assert.deepEqual(actions.map((a) => a.r.id), ['mei', 'jax']);
  assert.equal(actions[0].enemy, 1, 'the fast one takes the first target');
});

// --- the Counter and Ricochet's gun ---------------------------------------------------------------------

test('Counter: a shot that misses its carrier brings a close strike on the shooter, with Agility in Strength\'s units; once a fight', () => {
  assert.ok(MOVES.counter.pieces.some((p) => p.when === 'onMissed' && p.what === 'strike'));
  const b = fixture(['jax'], { build: { move: 'counter', payload: null }, set: { jax: { closeCombat: 10, agility: 18, strength: 10, cool: 40 } } });
  b.enemies = [foe(1, 'corp', { hp: 200, max: 200, cover: 'full' })];
  b.orders = { jax: { duty: 'hold', target: null, fallback: null, priority: ['low'], byStage: null } };
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const res = F.playRound(b, always(0.5)); // the shot misses (chance well under 0.5 at Nerve 40); a d20 of 11 + 10 just lands, not strong
  const c = res.lines.find((l) => /^counter/.test(l.key));
  assert.ok(c, 'the counter strikes');
  assert.equal(c.stat, 'closeCombat');
  assert.equal(c.counter, true, 'the stage draws it as the Counter (its own look, not a burst)');
  assert.ok(!c.burst);
  assert.equal(R(b, 'jax').close, 0, 'and leaves them close to the shooter');
  assert.equal(R(b, 'jax').used.counter, 1);
  const taken = 200 - b.enemies[0].hp;
  const size = F.hitOf(2) + F.bodyHp(18);
  assert.ok(Math.abs(taken - size) <= Math.round(size * FIGHT.hitSpreadShare), `about ${size} HP (${taken})`);
  draw(b, [{ enemy: 1, kind: 'aim', target: 'jax' }]);
  const again = F.playRound(b, always(0.5));
  assert.ok(!again.lines.some((l) => /^counter/.test(l.key)), 'once a fight');
});

test('Ricochet needs a gun (owner, 2026-12-01): a bare-handed carrier never fires it, a sidearm carrier does', () => {
  assert.equal(MOVES.ricochet.gun, true);
  const b = fixture(['jax'], { build: GIVEN_BUILD });
  b.enemies = [foe(1), foe(2), foe(3)];
  draw(b, []);
  assert.equal(F.moveReady(b, R(b, 'jax')), null);
  R(b, 'jax').melee = false;
  assert.equal(F.moveReady(b, R(b, 'jax'))?.id, 'ricochet');
});

// --- Marksmanship, traits -------------------------------------------------------------------------------

test('rifle overwatch rolls Marksmanship', () => {
  const op = { ...crewOf()[0], gear: { weapon: { uid: 'r1', type: 'rifle', tier: 'standard' }, armour: null, tool: null, implant: null } };
  op.stats = { ...op.stats, combat: 4, marksmanship: 15 };
  const ow = overwatchOf(op, { kit: 'rifle', left: 2 }, 'in');
  assert.equal(ow.stat, 'marksmanship');
  assert.equal(ow.value, 15);
});

test('Short Fuse and Corner Fighter are +1 to the attack roll with either weapon (Corner Fighter once someone is hurt)', () => {
  const roll = (earned, hurt, close) => {
    const crew = crewOf().filter((o) => o.id === 'jax');
    crew[0].earned = earned.map((id) => ({ id, day: 0 }));
    Object.assign(crew[0].stats, { combat: 5, closeCombat: close ? 10 : 5, endurance: 20 }); // close: Close combat well above Shooting (after traits), so they brawl
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: close ? 'stealth' : 'loud', risk: 'steady' }, makeRng(3));
    if (!close) Object.assign(b.runners[0], { melee: false });
    if (hurt) b.runners[0].hp -= 10;
    b.enemies = [foe(1, 'corp')]; b.hiredTotal = {};
    draw(b, []);
    const line = F.playRound(b, always(0.5)).lines.find((l) => l.kind === 'attack');
    assert.equal(line.stat, close ? 'closeCombat' : 'combat');
    return line.roll.value;
  };
  for (const close of [false, true]) {
    assert.equal(roll(['short_fuse'], false, close), roll([], false, close) + 1, `Short Fuse, ${close ? 'close' : 'gun'}`);
    assert.equal(roll(['corner_fighter'], false, close), roll([], false, close), 'Corner Fighter waits for someone to be hurt');
    assert.equal(roll(['corner_fighter'], true, close), roll([], true, close) + 1, `Corner Fighter, ${close ? 'close' : 'gun'}`);
  }
});

// --- growth, monks, the save ----------------------------------------------------------------------------

test('the fights grow the four stats: Close combat on a close roll, Strength on a close blow that lands, Agility on a shot that misses, Speed on closing in', () => {
  assert.deepEqual(growsOf({ kind: 'attack', actor: 'a', roll: {}, stat: 'closeCombat', close: true, success: true }), [['a', 'closeCombat'], ['a', 'strength']]);
  assert.deepEqual(growsOf({ kind: 'attack', actor: 'a', roll: {}, stat: 'combat', success: true }), [['a', 'combat']]);
  assert.deepEqual(growsOf({ kind: 'shot', key: 'shotMiss', targetId: 'b' }), [['b', 'agility']]);
  assert.deepEqual(growsOf({ kind: 'close', actor: 'a' }), [['a', 'speed']]);
  assert.deepEqual(FIGHT_GROWN, ['closeCombat', 'strength', 'agility', 'speed']);
});

test('ageing reaches the four fight stats after the old eight', () => {
  const op = { ...crewOf()[0], age: 60 };
  const before = { ...op.stats };
  ageCrew([op], always(0), 0); // every roll under the chance: every stat loses a point
  for (const k of FIGHT_GROWN) assert.equal(op.stats[k], Math.max(1, before[k] - (before[k] > 1 ? 1 : 0)), k);
});

test('monks: a background, not a role; about one lead in twelve; the lift on stats and ceilings; others untouched', () => {
  const op = { id: 'r1', role: 'muscle', stats: { closeCombat: 10, agility: 9, cool: 8, combat: 11 }, potential: { closeCombat: 14, agility: 12, cool: 12, combat: 15 } };
  const monk = withBackground(op, always(0), { district: 'Old Town', young: true });
  assert.equal(monk.background, 'monk');
  assert.deepEqual([monk.stats.closeCombat, monk.stats.agility, monk.stats.cool, monk.stats.combat], [12, 10, 9, 11]);
  assert.deepEqual([monk.potential.closeCombat, monk.potential.agility, monk.potential.cool], [16, 13, 13]);
  assert.match(monk.origin, /Cloud Stair/);
  assert.equal(withBackground(op, always(0.99)), op, 'no monk: the same runner back');
  const rates = Object.values(BACKGROUNDS.monk.chance);
  const mean = rates.reduce((a, x) => a + x, 0) / rates.length;
  assert.ok(mean > 1 / 14 && mean < 1 / 10, `about one in twelve (${mean.toFixed(3)})`);
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  let monks = 0;
  for (let i = 0; i < 300; i++) if (generateRecruit(s).background === 'monk') monks += 1;
  assert.ok(monks > 10 && monks < 45, `${monks} of 300`);
});

// 2026-12-02 (owner): the nunchaku, the first close weapon: shop only, a close weapon in a fight, Close combat +1.
test('the nunchaku is a close weapon: it fights up close with Close combat, adds 1 to it, and is sold, never dropped', async () => {
  const { GEAR, LOOT } = await import('../src/data/gear.js');
  const { weaponOf } = await import('../src/core/battle.js');
  const { runnerOf } = await import('../src/core/fight.js');
  const { effectiveStat } = await import('../src/core/crew.js');
  const { createNewGame } = await import('../src/core/state.js');
  const op = createNewGame({ seed: 1 }).crew[0];
  const plain = effectiveStat(op, 'closeCombat', {}).value;
  op.gear = { armour: null, implants: [], bag: [{ item: { uid: 'n1', type: 'nunchaku', tier: 'standard' }, at: [0, 0] }] };
  assert.equal(weaponOf(op).close, true);
  assert.equal(runnerOf(op, 'loud').melee, true, 'it fights in close, whatever their Shooting');
  assert.equal(effectiveStat(op, 'closeCombat', {}).value, plain + 1);
  assert.equal(GEAR.nunchaku.slot, 'weapon');
  for (const pool of Object.values(LOOT.pool)) assert.ok(!('nunchaku' in pool), 'not in the loot pools');
  op.gear.bag.push({ item: { uid: 'p1', type: 'pistol', tier: 'standard' }, at: [2, 0] });
  assert.ok(!weaponOf(op).close, 'a gun in the bag still comes first');
});
