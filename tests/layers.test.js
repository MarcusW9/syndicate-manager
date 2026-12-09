// The layers in CLAUDE.md "Architecture" hold (2026-12-09, after data/places.js was found importing ui/furniture.js):
// core and data never import a ui or save file, core never touches the page, storage or Math.random, and only
// save/save.js touches storage. A static read of the source: comments are dropped first, so prose may name them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.js') ? [join(dir, e.name)] : []));
const code = (file) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const layerOf = (file) => relative(SRC, file).split('/')[0];
const importsOf = (file) => [...code(file).matchAll(/(?:^|\n)\s*(?:import|export)\b[^'"`;]*?from\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)]
  .map((m) => m[1] ?? m[2]).filter((p) => p.startsWith('.')).map((p) => resolve(dirname(file), p));
const files = walk(SRC);

test('core and data never import a ui or save file', () => {
  const bad = [];
  for (const f of files.filter((f) => ['core', 'data'].includes(layerOf(f)))) {
    for (const dep of importsOf(f)) if (['ui', 'save'].includes(layerOf(dep))) bad.push(`${relative(SRC, f)} -> ${relative(SRC, dep)}`);
  }
  assert.deepEqual(bad, []);
});

test('core never touches the page, storage or Math.random', () => {
  const bad = [];
  for (const f of files.filter((f) => layerOf(f) === 'core')) {
    const src = code(f);
    for (const word of ['document.', 'window.', 'localStorage', 'sessionStorage', 'indexedDB', 'Math.random']) if (src.includes(word)) bad.push(`${relative(SRC, f)}: ${word}`);
  }
  assert.deepEqual(bad, []);
});

test('only save/save.js touches storage', () => {
  const bad = files.filter((f) => relative(SRC, f) !== 'save/save.js' && /\b(localStorage|sessionStorage|indexedDB)\b/.test(code(f))).map((f) => relative(SRC, f));
  assert.deepEqual(bad, []);
});
