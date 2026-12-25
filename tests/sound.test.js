// Fight sound (2026-12-11, ui/sound.js): which sounds a stage step makes, and when the setting and the pace let one play.
// The sounds themselves are the owner's picks from docs/mockups/2026-12-11-fight-sound/.
import { test } from 'node:test';
import { readdirSync } from 'node:fs';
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

test('the small people raise the gun first, and the shot sounds as the round leaves it', () => {
  const at = (from, to) => stepSounds({ do: 'fire', from, to, hit: true, dur: 240, leaves: 130 }, units).map((x) => x.at);
  assert.deepEqual(at('a', 'e:1'), [130, 240]); assert.deepEqual(at('e:1', 'a'), [130, 240]);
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

test('the shotgun: one blast for the cone, whoever it takes; a slug is a shot of its own', () => {
  const u = { ...units, a: { ...units.a, gun: 'shotgun' } };
  const at = (s) => stepSounds(s, u).map((x) => x.id);
  assert.deepEqual(at({ do: 'coneBlast', id: 'a', dur: 420 }), ['shotgun']);
  assert.deepEqual(at({ do: 'fire', from: 'a', to: 'e:1', cone: true, hit: true, dur: 240 }), ['hitThem']);
  assert.deepEqual(at({ do: 'fire', from: 'a', to: 'e:1', slug: true, hit: true, strong: true, dur: 240 }), ['shotgun', 'crit']);
});

test('a grenade bursts when the picture bursts, and a cut picture still bursts once', () => {
  assert.deepEqual(stepSounds({ do: 'fragBlast', from: 'a', targets: ['e:1'], dur: 1000 }, units).map((x) => [x.id, x.at]), [['fragToss', 0], ['frag', 700]]);
  assert.deepEqual(ids({ do: 'fragBlast', from: 'a', targets: ['e:1'], again: true, dur: 700 }), ['frag']);
  assert.deepEqual(ids({ do: 'fragBlast', from: 'a', targets: ['e:1'], dur: 0 }), ['frag']);
});

test('the rest of what a fight can do has a sound, and every one of them exists', () => {
  const steps = { spread: {}, frostCloud: {}, shockwave: {}, blastHit: { fell: true }, chainHit: { crack: true }, cryo: { key: 'freeze' }, shatter: { fell: true }, shard: { fell: true }, shatterPane: { at: [1, 1] }, melt: {}, ping: { ok: true }, jumpStart: {}, dome: {}, knock: {}, rush: {}, special: {}, van: { mode: 'in' }, helpDoor: {}, helpShot: { fell: true }, tick: { burn: true } };
  for (const [what, more] of Object.entries(steps)) { const got = ids({ do: what, id: 'a', from: 'b', to: 'e:1', dur: 500, ...more }); assert.ok(got.length, what); for (const id of got) assert.ok(SOUNDS[id], id); }
  assert.deepEqual(ids({ do: 'van', mode: 'board', dur: 0 }), []);
});

test('every take the player asks for is a file, and every file is asked for', () => {
  const want = Object.entries(SOUNDS).filter(([, d]) => d).flatMap(([id, d]) => [[id, d.n], ...(d.theirs ? [[d.theirs.id, d.theirs.n]] : [])]).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => `${id}-${i + 1}.mp3`));
  assert.deepEqual(readdirSync(new URL('../src/ui/sounds/', import.meta.url)).filter((f) => f.endsWith('.mp3')).sort(), want.sort());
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
