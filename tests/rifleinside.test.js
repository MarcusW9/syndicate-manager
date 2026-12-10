// Rifles fighting inside (owner, 2026-12-02; docs/BATTLES.md "Rifles inside") and the nunchaku's own blow on the stage (picture only).
// A rifle carried into a fight is a heavy gun: damage 5, rolled on Marksmanship, −2 to hit at close range (a closed zone, or an enemy
// whose group the shooter is in among); a sidearm still comes first. The v100 save: tests/saves.test.js upgrades every older save.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { weaponOf } from '../src/core/battle.js';
import { blowLook } from '../src/core/fightmap.js';
import { GEAR } from '../src/data/gear.js';
import { ENEMIES } from '../src/data/fights.js';
import { ZONES } from '../src/data/incidents.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const holding = (op, ...items) => ({ ...op, gear: { weapon: items[0] ? { uid: 'w1', type: items[0], tier: items[2] ?? 'standard' } : null, armour: null, tool: items[1] ? { uid: 'w2', type: items[1], tier: 'standard' } : null, implant: null } });
const foe = (n, o = {}) => ({ n, kind: 'corp', hp: ENEMIES.corp.hp, max: ENEMIES.corp.hp, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, ...o });

function fight({ closed = false, approach = 'loud' } = {}) {
  const op = crewOf().find((o) => o.id === 'jax');
  Object.assign(op.stats, { endurance: 20, combat: 4, marksmanship: 12, closeCombat: 2 });
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: [holding(op, 'rifle')], approach, risk: 'steady', closed }, makeRng(3));
  b.enemies = [foe(1)]; b.hiredTotal = {};
  b.round = 1; b.threats = []; b.drawn = true;
  return b;
}
const attack = (b) => F.playRound(b, () => 0.5).lines.find((l) => l.kind === 'attack');

test('a rifle carried inside is a heavy gun on Marksmanship, damage 5 as its overwatch shot', () => {
  assert.equal(GEAR.rifle.damage, GEAR.rifle.overwatch.damage);
  assert.equal(GEAR.rifle.aim, 'marksmanship');
  assert.equal(GEAR.rifle.closeRange, 3, 'the long rifle (2026-12-10; was 2)');
  const op = crewOf()[0];
  const w = weaponOf(holding(op, 'rifle'));
  assert.equal(w.name, 'Long rifle');
  assert.equal(w.damage, 5);
  assert.equal(w.aim, 'marksmanship');
  assert.ok(!w.close);
  const r = F.runnerOf(holding(op, 'rifle'), 'loud');
  assert.equal(r.hit, F.hitOf(5));
  assert.equal(r.aim, 'marksmanship');
  assert.equal(F.attackStat(r), 'marksmanship');
});

test('a sidearm in the bag still comes first; a rifle comes before a nunchaku', () => {
  const op = crewOf()[0];
  assert.equal(weaponOf(holding(op, 'rifle', 'pistol')).name, 'Sidearm');
  assert.equal(weaponOf(holding(op, 'pistol', 'rifle')).name, 'Sidearm');
  assert.equal(weaponOf(holding(op, 'nunchaku', 'rifle')).name, 'Long rifle');
  assert.equal(F.runnerOf(holding(op, 'pistol', 'rifle'), 'loud').closeRange, 0, 'a sidearm carrier has no close-range penalty');
});

test('in the open the long rifle rolls Marksmanship at full odds; in a closed zone or in close, −3 (2026-12-10; was −2)', () => {
  assert.equal(ZONES.target.open, false, 'the target room is the closed zone');
  const open = attack(fight());
  assert.equal(open.stat, 'marksmanship');
  assert.equal(open.roll.value, 12);
  assert.ok(!open.closeRange);
  const room = attack(fight({ closed: true }));
  assert.equal(room.roll.value, 9, 'closed zone: Marksmanship 12 − 3');
  assert.equal(room.closeRange, 3);
  const quiet = fight({ approach: 'stealth' }); // a stealth start puts the crew in among the first group
  assert.equal(quiet.runners[0].close, 0);
  assert.equal(attack(quiet).roll.value, 9, 'in among the group: − 3');
  const other = fight({ approach: 'stealth' });
  other.enemies = [foe(1, { group: 1 })];
  assert.equal(attack(other).roll.value, 12, 'an enemy of another group is not close range');
});

test('the planning read sees the closed zone: a rifle crew does worse in the target room than in the open', () => {
  const crew = crewOf().slice(0, 3).map((op) => { Object.assign(op.stats, { endurance: 14, marksmanship: 12, combat: 6, closeCombat: 4 }); return holding(op, 'rifle'); });
  const args = { type: 'holdYard', diff: 16, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' };
  const open = F.fightOddsFor(args, { builds: 4, runs: 20 }).win;
  const room = F.fightOddsFor({ ...args, closed: true }, { builds: 4, runs: 20 }).win;
  assert.ok(room < open, `closed ${room} < open ${open}`);
});

test('the nunchaku has its own blow on the stage; a Verified pair is lit; bare hands and guns have none', () => {
  const op = crewOf()[0];
  assert.deepEqual(blowLook(holding(op, 'nunchaku'), true), { look: 'rods', lit: null });
  assert.deepEqual(blowLook(holding(op, 'nunchaku', null, 'verified'), true), { look: 'rods', lit: 'green' });
  assert.equal(blowLook(holding(op, null), true), null);
  assert.equal(blowLook(holding(op, 'rifle'), false), null);
  Object.assign(op.stats, { closeCombat: 12, combat: 4 });
  assert.deepEqual(F.runnerOf(holding(op, 'nunchaku', null, 'verified'), 'loud').blow, { look: 'rods', lit: 'green' });
});
