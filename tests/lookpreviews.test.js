// Save › Look's previews (ui/lookpreviews.js, 2026-12-27): every choice has a picture on disk, one choice is marked as on, and the bigger
// pictures' sheet offers every choice, says which is in use, and picks only what was asked for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { LOOKS, lookNow, lookChoices, lookSheet } from '../src/ui/lookpreviews.js';

const ART = new URL('../src/ui/art/look/', import.meta.url).pathname;

test('every choice has its picture, no picture is left over, and they stay small', () => {
  const want = Object.entries(LOOKS).flatMap(([k, l]) => l.options.map(([id]) => `look-${k}-${id}.webp`)).sort();
  for (const f of want) assert.ok(existsSync(ART + f), `${f}: run node scripts/bake-look-previews.mjs`);
  assert.deepEqual(readdirSync(ART).sort(), want);
  assert.ok(want.reduce((n, f) => n + statSync(ART + f).size, 0) < 300_000);
});

test('one choice is on, and each keeps the action that picks it', () => {
  for (const [kind, { action, options }] of Object.entries(LOOKS)) {
    assert.ok(options.some(([id]) => id === lookNow(kind)), `${kind}: what is on is one of the choices`);
    for (const [on] of options) {
      const html = lookChoices(kind, on);
      assert.equal(html.match(/aria-pressed="true"/g).length, 1);
      assert.equal(html.split(`data-action="${action}"`).length - 1, options.length);
      assert.match(html, new RegExp(`data-id="${on}" aria-pressed="true"`));
    }
  }
});

test('the sheet flips between every choice; the one in use is kept, any other can be used', () => {
  for (const [kind, { options }] of Object.entries(LOOKS)) for (const [id] of options) {
    const on = options[0][0], html = lookSheet({ kind, id }, on);
    assert.equal(html.split('data-action="look-show"').length - 1, options.length);
    assert.equal(html.includes('data-action="look-use"'), id !== on);
    assert.equal(html.split('In use').length - 1, 1);
  }
  assert.equal(lookSheet(null), ''); assert.equal(lookSheet({ kind: 'nothing', id: 'x' }), '');
});
