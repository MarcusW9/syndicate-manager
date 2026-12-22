// The small details on weapons (2026-12-22, ui/gundetail.js): every kind, frame, finish and part draws with them, the same every time;
// they can be turned off; near-black colours are lifted in order; a sidearm's charm hangs whole below its grip.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gearArt, sidearmCharm } from '../src/ui/art.js';
import { lift } from '../src/ui/gundetail.js';
import { HAS_LOOKS, rollParts } from '../src/core/looks.js';
import { makeRng } from '../src/core/rng.js';
import { SHOTGUN_PARTS, LINER_PARTS, RIFLE_PARTS, SIDEARM_PARTS } from '../src/data/gearLooks.js';

const PARTS = { rifle: RIFLE_PARTS, pistol: SIDEARM_PARTS, shotgun: SHOTGUN_PARTS, liner: LINER_PARTS };
const clean = (svg) => svg.replace(/(ga|rb|sb|sg|lg)\d+/g, 'x');

test('every frame, finish and part draws with the details, the same every time, and plain without them', () => {
  let i = 0;
  for (const type of ['rifle', 'pistol', 'shotgun', 'liner', 'bow']) for (const frame of Object.keys(HAS_LOOKS[type].frames)) {
    const swaps = PARTS[type] ? Object.entries(PARTS[type].names).flatMap(([slot, v]) => Object.keys(v).map((c) => [slot, c])) : [null];
    const finishes = Object.keys(HAS_LOOKS[type].finishes);
    for (let j = 0; j < Math.max(swaps.length, finishes.length); j++) {
      i += 1;
      const look = { frame, finish: finishes[j % finishes.length], glow: 'cyan' };
      const swap = swaps[j % swaps.length];
      if (swap) { look.parts = rollParts(type, look, makeRng(i)); look.parts[swap[0]] = swap[1]; }
      const item = { uid: `d${i}`, type, tier: 'standard', look };
      const on = gearArt(item); const off = gearArt(item, { detail: false });
      const what = `${type} ${frame} ${look.finish} ${swap}`;
      assert.ok(!/NaN|undefined|null|Infinity/.test(on + off), what);
      assert.ok(on.length > off.length, `${what}: the details add to it`);
      assert.equal(clean(on), clean(gearArt(item)), `${what}: the same every time`);
      for (const [, id] of on.matchAll(/url\(#([^)]+)\)/g)) assert.ok(on.includes(`id="${id}"`), `${what}: clip ${id} exists`);
    }
  }
});

test('near-black finishes are lifted off the frame, the darkest still the darkest; other colours are left alone', () => {
  const light = (c) => [1, 3, 5].reduce((a, k) => a + parseInt(c.slice(k, k + 2), 16), 0);
  const from = ['#0d0e11', '#16171b', '#1d2129'];
  const to = from.map(lift);
  to.forEach((c, k) => assert.ok(light(c) > light(from[k]), from[k]));
  assert.ok(light(to[0]) < light(to[1]) && light(to[1]) < light(to[2]));
  assert.equal(lift('#a8261e'), '#a8261e');
});

test('a sidearm\'s bell hangs below the lanyard, not up over the grip', () => {
  const c = { neon: '#3de8d8', light: '#f2b544', floor: 38 };
  const cord = sidearmCharm('bell', { lanyard: [25, 31], face: [30, 24] }, c).match(/^<path d="M25 31 Q[-\d.]+ [-\d.]+ [-\d.]+ ([\d.]+)"/);
  assert.ok(Number(cord[1]) > 31);
});
