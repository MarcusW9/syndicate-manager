// The Ability Lab's wording (docs/mockups/ability-lab/abilities/*.js, each ability's `text:` block) uses the game's own placeholders
// (owner, 2026-12-13). The lab had made up its own ({fallen}, {first}, {ally}) and used {target} for enemies, though in the game
// {target} is a crewmate; the lab's sample names hid it. This loads every ability with a stand-in Kit and checks its wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { FIGHT_TEXT, FIGHT_TEXT_VARIANTS } from '../src/data/fightText.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';

const dir = new URL('../docs/mockups/ability-lab/abilities/', import.meta.url);
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any });
const abilities = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const Kit = new Proxy({}, { get: (t, k) => (k === 'ability' ? (a) => abilities.push({ file: f, ...a }) : any) });
  vm.runInNewContext(readFileSync(new URL(f, dir), 'utf8'), { Kit, window: { Kit }, document: any, console });
}
const linesOf = (t) => [t.desc, t.offer, ...[].concat(t.word || []), ...(t.feed || []), ...(t.rows || []).flatMap((r) => r[1])].filter(Boolean);
const slots = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

// Every placeholder the game's fight text and skill cards use, plus {op} (the runner in an offer).
const gameText = [...Object.values(FIGHT_TEXT), ...Object.values(FIGHT_TEXT_VARIANTS).flat(),
  ...Object.values({ ...MOVES, ...PAYLOADS }).flatMap((m) => [m.desc, m.offer])].filter((x) => typeof x === 'string');
const GAME = new Set(gameText.flatMap(slots));

test('the lab loads every ability, and some have wording to check', () => {
  assert.ok(abilities.length > 20, `${abilities.length} abilities`);
  assert.ok(abilities.filter((a) => a.text).length >= 10, 'abilities with a text block');
});

test('lab wording uses only placeholders the game has', () => {
  assert.ok(GAME.has('enemy') && GAME.has('target') && GAME.has('op'), 'the game words were read');
  for (const a of abilities.filter((x) => x.text)) for (const line of linesOf(a.text)) for (const s of slots(line))
    assert.ok(GAME.has(s), `${a.file}: {${s}} is not a placeholder the game uses, in "${line}"`);
});

test('a scene\'s own sample names are placeholders the game has, each a different name', () => {
  for (const a of abilities.filter((x) => x.text)) {
    for (const k of Object.keys(a.text.names ?? {})) assert.ok(GAME.has(k), `${a.file}: names.${k}`);
    const n = a.text.names ?? {}; const vals = Object.values(n);
    assert.equal(new Set(vals).size, vals.length, `${a.file}: names gives two placeholders the same name`);
  }
});
