// The one main-action button (ui/keybtn.js; DESIGN.md 2026-12-23): every screen draws it from here, so they all look the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { keyBtn } from '../src/ui/keybtn.js';

test('the red key: label, arrow, its own attributes; no arrow while it cannot be pressed; text is escaped', () => {
  assert.match(keyBtn('Send', 'data-action="x"'), /^<button class="btn btn--key" data-action="x" >Send<span class="btn__arr" aria-hidden="true">›<\/span><\/button>$/);
  const off = keyBtn('Pick someone', '', { disabled: true });
  assert.match(off, / disabled>/); assert.doesNotMatch(off, /btn__arr/);
  assert.match(keyBtn('Working', '', { busy: true }), /disabled aria-busy="true"/);
  assert.match(keyBtn('<A & B>', '', { aria: '"q"', sub: '<s>' }), /aria-label="&quot;q&quot;"><span>&lt;A &amp; B&gt; <small>&lt;s&gt;<\/small><\/span>/);
});

test('no screen writes the red key by hand, and the older red button stays only where it is meant', () => {
  const dir = new URL('../src/ui/', import.meta.url);
  const old = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.js') && x !== 'keybtn.js')) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.doesNotMatch(src, /class="btn btn--key/, `${f}: use keyBtn`);
    const n = (src.match(/btn--primary/g) ?? []).length; if (n) old[f] = n;
  }
  // The top bar's Advance and Review decisions; cards in a list, where every row can have one (Today's, a raid's, a kept save's).
  assert.deepEqual(old, { 'app.js': 2, 'messages.js': 1, 'raidcards.js': 1, 'settings.js': 1, 'today.js': 2 });
});
