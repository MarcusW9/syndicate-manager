// Fight sound (2026-12-11, ui/sound.js): which sounds a stage step makes, and when the setting and the pace let one play.
// The sounds themselves are the owner's picks from docs/mockups/2026-12-11-fight-sound/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepSounds, heard, panOf, SOUNDS, BIG } from '../src/ui/sound.js';

const units = { a: { side: 'crew', at: [10, 50] }, b: { side: 'crew', at: [30, 50], gun: 'assault' }, 'e:1': { side: 'enemy', at: [90, 40] } };
const ids = (s) => stepSounds(s, units).map((x) => x.id);

test('our shot: the gun, then what lands', () => {
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', hit: true, dur: 240 }), ['pistol', 'hitThem']);
  assert.deepEqual(ids({ do: 'fire', from: 'b', to: 'e:1', hit: true, strong: true, dur: 240 }), ['assault', 'crit']);
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', hit: true, fell: true, dur: 240 }), ['pistol', 'hitThem', 'kill']);
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', cracked: true, dur: 240 }), ['pistol', 'crack']);
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', wide: [0, 0], dur: 240 }), ['pistol', 'miss']);
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', wide: [0.4, 0], dur: 240 }), ['pistol', 'ricochet']);
});

test('the hit sounds when the picture lands it', () => {
  const [gun, hit] = stepSounds({ do: 'fire', from: 'a', to: 'e:1', hit: true, dur: 240 }, units);
  assert.equal(gun.at, 0);
  assert.equal(hit.at, 240);
  const beam = stepSounds({ do: 'fire', from: 'a', to: 'e:1', hit: true, beam: {}, hitAt: 130, dur: 620 }, units);
  assert.deepEqual(beam.map((x) => [x.id, x.at]), [['beam', 0], ['hitThem', 130]]);
});

test('their shot is theirs; one of ours hit or down', () => {
  const s = stepSounds({ do: 'fire', from: 'e:1', to: 'a', foe: true, hit: true, fell: true, dur: 240 }, units);
  assert.deepEqual(s.map((x) => x.id), ['pistol', 'hitUs', 'down']);
  assert.equal(s[0].theirs, true);
});

test('the bow, the rods, the long rifle from the perch', () => {
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', arrow: {}, hit: true, hitAt: 470, dur: 560 }), ['bowDraw', 'bowLoose', 'arrowHit']);
  assert.deepEqual(ids({ do: 'fire', from: 'a', to: 'e:1', close: true, blow: { look: 'rods' }, hit: true, dur: 550 }), ['flurry', 'hitThem']);
  assert.deepEqual(ids({ do: 'fire', from: 'perch', to: 'e:1', hit: true, strong: true, hitAt: 1536, dur: 1600 }), ['glint', 'sniper', 'crit']);
});

test('every sound a step names exists (the draw is silent by the owner\'s pick)', () => {
  const steps = [{ do: 'rake', from: 'b', targets: [] }, { do: 'pin', to: 'e:1' }, { do: 'shock', to: 'e:1', dur: 420 }, { do: 'aura', to: 'a', dur: 1100 }, { do: 'alarm' }, { do: 'fall', id: 'a' }, { do: 'tick', to: 'e:1', fell: true, dur: 700 }];
  for (const s of steps) for (const x of stepSounds(s, units)) assert.ok(x.id in SOUNDS, x.id);
  assert.equal(SOUNDS.bowDraw, null);
});

test('the setting and the pace: Fast and Big moments keep only the big ones; Resolve only the end; Off nothing', () => {
  assert.equal(heard('pistol', { pace: 'watch', mode: 'on' }), true);
  assert.equal(heard('pistol', { pace: 'fast', mode: 'on' }), false);
  assert.equal(heard('crit', { pace: 'fast', mode: 'on' }), true);
  assert.equal(heard('pistol', { pace: 'watch', mode: 'big' }), false);
  assert.equal(heard('down', { pace: 'watch', mode: 'big' }), true);
  assert.equal(heard('crit', { pace: 'resolve', mode: 'on' }), false);
  assert.equal(heard('win', { pace: 'resolve', mode: 'on' }), true);
  for (const id of Object.keys(SOUNDS)) assert.equal(heard(id, { mode: 'off' }), false);
  for (const id of BIG) assert.ok(id in SOUNDS);
});

test('a sound comes from where it happens', () => {
  assert.ok(panOf(units, 'a') < 0);
  assert.ok(panOf(units, 'e:1') > 0);
  assert.equal(panOf(units, 'nobody'), 0);
});
