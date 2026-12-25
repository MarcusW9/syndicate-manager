// A journey's street (ui/journeyStreet.js, 2026-12-25): it keeps its own, streets differ, and every picture it can name is there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { STREETS, LONG, LIGHTS, CLOSE, streetOf } from '../src/ui/journeyStreet.js';
import { EXPEDITION_DISTRICTS } from '../src/data/expeditions.js';
import { SECTIONS, CLOSE as SHAPES } from '../scripts/journey-sections.mjs';

const ART = new URL('../src/ui/art/journey/', import.meta.url);

test('every district a journey goes to has its sections drawn, and its pictures are made', () => {
  assert.deepEqual(Object.keys(STREETS).sort(), [...EXPEDITION_DISTRICTS].sort());
  const named = [];
  for (const d of EXPEDITION_DISTRICTS) {
    assert.deepEqual(SECTIONS[d].map((s) => s.id), STREETS[d]);
    assert.equal(SHAPES[d].length, CLOSE);
    for (const s of SECTIONS[d]) assert.doesNotMatch(s.draw(), /undefined|NaN|\[object/, `${d} ${s.id}`);
    named.push(`far-${d}`, `floor-${d}`, ...STREETS[d].map((s) => `street-${d}-${s}`), ...SHAPES[d].map((_, i) => `front-${d}-${i}`));
  }
  assert.deepEqual(fs.readdirSync(ART).sort(), named.map((n) => `${n}.webp`).sort(), 'no picture missing and none left over');
});

test('a journey keeps its street: six different sections of its own district', () => {
  for (const d of EXPEDITION_DISTRICTS) for (let i = 1; i <= 40; i++) {
    const a = streetOf(7, `x${i}`, d);
    assert.deepEqual(a, streetOf(7, `x${i}`, d));
    assert.equal(new Set(a.sections).size, LONG);
    assert.ok(a.sections.every((s) => STREETS[d].includes(s.slice(`street-${d}-`.length))));
    assert.ok(LIGHTS.includes(a.light)); assert.equal(new Set(a.close).size, CLOSE);
  }
});

test('one journey after another looks different, and every section and light comes up', () => {
  for (const d of EXPEDITION_DISTRICTS) {
    const all = Array.from({ length: 200 }, (_, i) => streetOf(3, `x${i + 1}`, d));
    assert.ok(new Set(all.map((s) => s.sections.join())).size > 190);
    assert.equal(new Set(all.flatMap((s) => s.sections)).size, STREETS[d].length);
    for (const l of LIGHTS) assert.ok(all.filter((s) => s.light === l).length > 25, `${d} ${l}`);
  }
});
