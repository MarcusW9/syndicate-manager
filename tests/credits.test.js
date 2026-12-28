// Save › Credits must carry what the shipped fonts' licence asks for (2026-12-28): each font's copyright line and the licence text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FONTS, OFL, oflText } from '../src/ui/fontLicences.js';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('every font we ship is credited, and the licence text is whole', () => {
  const deps = Object.keys(JSON.parse(read('package.json')).dependencies).filter((d) => d.startsWith('@fontsource/'));
  const files = readdirSync(new URL('../src/ui/fonts/', import.meta.url)).filter((f) => /\.(woff2?|ttf|otf)$/.test(f));
  assert.equal(FONTS.length, deps.length + files.length, 'a font was added or removed: update src/ui/fontLicences.js');
  for (const f of FONTS) assert.match(f.copyright, /\(c\)/i, f.name);
  for (const part of ['Version 1.1 - 26 February 2007', 'PERMISSION & CONDITIONS', 'TERMINATION', 'DISCLAIMER', 'FROM, OUT OF THE USE']) assert.ok(OFL.includes(part), part);
  const words = (s) => s.replace(/-{5,}/g, ' ').split(/\s+/).filter(Boolean).join(' ');
  assert.equal(words(oflText()), words(OFL), 'the readable version keeps every word');
});
