// A great hall (owner, 2026-11-29): City and Harbour tongs show their hall at the top of their page on City › Tongs.
// Decoration only: no rule reads it and no save changes. These tests hold the promises: only the great tiers get one,
// the words say what it shows, it is the same every time for a house and differs between houses, and it adds no numbers.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals, rivalView } from '../src/core/rivals.js';
import { renderTongs, greatHallBlock } from '../src/ui/tongs.js';
import { greatHallScene } from '../src/ui/greatHallArt.js';
import { GREAT_HALL } from '../src/data/rivals.js';

const game = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const weeks = (s, n) => { for (let w = 0; w < n; w++) { s.day = 7 * (w + 1); weeklyRivals(s); } return s; };
const visibleText = (html) => html.replace(/<[^>]+>/g, ' ');

test('a tong page shows the great hall and its line for City and Harbour tongs only', () => {
  let great = 0; let small = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const s = weeks(game(seed), 40);
    for (const { tier, tongs } of rivalView(s).tiers) {
      for (const t of tongs) {
        const page = renderTongs(s, t.id);
        const has = page.includes('class="greathall"');
        if (GREAT_HALL.tiers.includes(tier)) {
          great++;
          assert.ok(has, `${t.name} (${tier}) shows its hall`);
          assert.ok(page.includes(GREAT_HALL.line), 'the line says in words what the picture shows');
          assert.match(page, /class="greathall" aria-hidden="true"/, 'the picture is decorative');
        } else {
          small++;
          assert.ok(!has, `${t.name} (${tier}) has no great hall`);
        }
        assert.doesNotMatch(page, /undefined|NaN|\[object|\{\w+\}/);
      }
    }
  }
  assert.ok(great > 0 && small > 0, `both kinds seen (great ${great}, small ${small})`);
});

test('a house\'s hall is the same every time, lit in its own colour with its own seal; two houses differ', () => {
  const a = { id: 'tong-a', letters: 'BH', light: '#ff3d5f' };
  const one = greatHallScene(a);
  assert.equal(greatHallScene({ ...a }), one, 'same house, same picture');
  assert.match(one, /^<svg viewBox="0 0 720 360"/); // taller since the street and skyline (2026-11-29)
  assert.ok(one.includes('#ff3d5f') && one.includes('>BH</text>'), 'its light and its letters');
  assert.notEqual(greatHallScene({ ...a, id: 'tong-b' }), one, 'another house, another hall');
  const both = greatHallScene({ id: 'tong-c', letters: 'KW', light: '#3de8d8' });
  const ids = (svg) => new Set([...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const id of ids(both)) assert.ok(!ids(one).has(id), `no shared element id between two halls (${id})`);
});

test('the hall adds no numbers to the page, and the art draws without Math.random', () => {
  const block = greatHallBlock({ id: 'x', name: 'Black Heron Hand', style: 'loud' }, 'harbour');
  assert.ok(block.length > 1000);
  assert.doesNotMatch(visibleText(block), /\d/, 'no digits in what the page says');
  assert.equal(greatHallBlock({ id: 'x', name: 'Basin Lot', style: 'street' }, 'district'), '');
  assert.doesNotMatch(readFileSync(new URL('../src/ui/greatHallArt.js', import.meta.url), 'utf8'), /Math\.random/);
});
