// What a runner of ours is seen to carry on the small-people maps (2026-12-29, ui/fightkit.js): read from their real bag, and each kind of kit
// looks different from the rest. Picture only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kitOf } from '../src/ui/fightkit.js';
import { createNewGame } from '../src/core/state.js';
import { loadoutOf } from '../src/core/gear.js';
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

test('a hacker walks with the deck in hand, a medic with the bag, and with both the deck comes first', () => {
  assert.equal(kitOf(runner('deck', 'pistol')).tool, 'deck');
  assert.equal(kitOf(runner('medkit')).tool, 'medkit');
  assert.equal(kitOf(runner('medkit', 'deck')).tool, 'deck');
  assert.equal(kitOf(runner('drone')).tool, null);
});

test('with no weapon they put up their fists only when that is how they fight', () => {
  for (const op of state.crew) assert.equal(kitOf({ ...op, gear: loadoutOf(state, []) }).fists, fightsClose({ ...op, gear: loadoutOf(state, []) }), op.handle);
  assert.equal(kitOf(runner('nunchaku')).fists, false);
});
