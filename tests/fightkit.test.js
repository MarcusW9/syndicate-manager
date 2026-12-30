// What a runner of ours is seen to carry on the small-people maps (2026-12-29, ui/fightkit.js): read from their real bag, and each kind of kit
// looks different from the rest. Picture only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kitOf, lookOf, wornOf } from '../src/ui/fightkit.js';
import { createNewGame } from '../src/core/state.js';
import { loadoutOf } from '../src/core/gear.js';
import { helpersFor } from '../src/core/ninesMood.js';
import { fightsClose } from '../src/core/fight.js';
import { GEAR } from '../src/data/gear.js';

const state = createNewGame({ seed: 3, startCrew: 'fresh' });
const runner = (...types) => ({ ...state.crew[0], gear: loadoutOf(state, types) });

test('the weapon drawn is the one in the bag, whichever it is', () => {
  for (const type of Object.keys(GEAR).filter((t) => GEAR[t].slot === 'weapon')) assert.equal(kitOf(runner(type)).weapon?.type, type);
  assert.equal(kitOf(runner()).weapon, null);
});

test('every tool and the vest show, each in its own way', () => {
  const looks = Object.keys(GEAR).filter((t) => ['tool', 'armour'].includes(GEAR[t].slot)).map((t) => [t, JSON.stringify(kitOf(runner(t)))]);
  const none = JSON.stringify(kitOf(runner()));
  for (const [t, k] of looks) assert.notEqual(k, none, `${t} is not drawn`);
  assert.equal(new Set(looks.map(([, k]) => k)).size, looks.length);
});

test('a hacker works with the deck, a medic carries the bag, and with both the deck comes first', () => {
  assert.equal(kitOf(runner('deck', 'pistol')).tool, 'deck');
  assert.equal(kitOf(runner('medkit')).tool, 'medkit');
  assert.equal(kitOf(runner('medkit', 'deck')).tool, 'deck');
  assert.equal(kitOf(runner('drone')).tool, null);
});

test('with no weapon they put up their fists only when that is how they fight', () => {
  for (const op of state.crew) assert.equal(kitOf({ ...op, gear: loadoutOf(state, []) }).fists, fightsClose({ ...op, gear: loadoutOf(state, []) }), op.handle);
  assert.equal(kitOf(runner('nunchaku')).fists, false);
});

test('a tech looks like one with no gear at all, and nobody else does', () => {
  for (const op of state.crew) {
    const l = lookOf({ ...op, gear: loadoutOf(state, []) }), tech = op.role === 'tech';
    assert.equal(!!l.wrist, tech, op.handle);
    assert.equal(!!(l.face || (l.up && l.down)), tech, op.handle);
  }
});

test('an implant shows on whoever has it, tech or not', () => {
  for (const op of state.crew) {
    const wear = (...t) => lookOf({ ...op, gear: loadoutOf(state, t) }), none = wear();
    assert.notEqual(wear('cortex').face, none.face, op.handle);
    assert.ok(wear('reflex').spine && !none.spine, op.handle);
  }
});

test('side on, a tech keeps the look everywhere but in bed, and gear shows only when it is with them', () => {
  const tech = { ...state.crew.find((o) => o.role === 'tech'), gear: loadoutOf(state, ['deck', 'drone', 'cortex']) };
  const home = wornOf(tech), out = wornOf(tech, { kit: true }), bed = wornOf(tech, { asleep: true });
  assert.ok(home.face && home.wrist && !home.back && !home.by, 'off duty: the look, no gear');
  assert.ok(out.back && out.by, 'out on a job: the deck and the drone too');
  assert.ok(!bed.wrist && bed.face && bed.face.length < home.face.length, 'asleep: only the implant');
  assert.equal(wornOf(tech, { kit: true, drone: false }).by, '');
});

test('a rival on a roof is drawn from their card alone: no gear, no condition on file', () => {
  const cards = state.rivals.cards.filter((c) => c.tongId).slice(0, 40);
  assert.ok(cards.some((c) => c.role === 'tech'));
  for (const c of cards) {
    const w = wornOf({ id: c.id, name: c.name, role: c.role }, { kit: true, drone: false });
    assert.equal(!!w.wrist, c.role === 'tech');
  }
});

test('the neighbours who fight beside them in the Nines can be drawn on both screens', () => {
  const seen = new Map();
  for (let n = 0; n < 60; n++) for (const o of helpersFor(n, { id: `trip-${n}`, startDay: 1 })) seen.set(o.id, o);
  assert.ok(seen.size > 1);
  for (const o of seen.values()) { assert.doesNotThrow(() => { kitOf(o); lookOf(o); wornOf(o, { kit: true }); }, o.id); }
});
