// Grenadier (a born trait, 2026-12-11; docs/BATTLES.md "Grenadier"): a runner with it whose Frost Grenade is thrown has it go off twice. The
// first burst chills the group as the plain grenade does; the second chills each again, and a second chill freezes (never a boss), so the
// shot the first burst held is lost. The round screen says so before the round is played. The v126 save (v122 on its branch): tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { roundView } from '../src/core/fightview.js';
import { ENEMY_HIT, ENEMIES } from '../src/data/fights.js';
import { TRAITS } from '../src/data/traits.js';
import { TRAIT_TAGS } from '../src/data/tags.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';
import { grenadier } from '../src/core/crew.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const bag = (...types) => ({ armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `b${i}`, type, tier: 'standard' }, x: i * 3, y: 0 })) });
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: 200, max: 200, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim', 'aim', 'aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const GREN = { move: 'frostGrenade', payload: null };

function fixture({ trait = true, build = GREN } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => o.id === 'jax');
  crew[0].gear = bag('pistol');
  Object.assign(crew[0].stats, { endurance: 30, combat: 30, marksmanship: 4, closeCombat: 2, cool: 40 });
  crew[0].traits = [...crew[0].traits.filter((t) => t !== 'grenadier'), ...(trait ? ['grenadier'] : [])];
  if (build) crew[0].build = build;
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  b.enemies = []; b.hiredTotal = {}; b.arriving = []; b.nextPressure = 99;
  b.orders = { jax: { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null } };
  return b;
}
function aimAll(b, ns) {
  b.round = Math.max(1, b.round);
  b.threats = ns.map((n) => {
    const e = b.enemies.find((x) => x.n === n);
    return { id: `${b.round}.${n}`, kind: 'aim', enemy: n, target: 'jax', shieldedBy: null, cancelled: false, shown: F.aimChance(b, R(b, 'jax')), hit: ENEMY_HIT[e.kind] };
  });
  b.drawn = true;
  return b;
}

test('Grenadier is a born trait recruits can roll, with its words', () => {
  assert.equal(TRAITS.grenadier.name, 'Grenadier');
  assert.ok(['common', 'uncommon', 'rare', 'exotic'].includes(TRAITS.grenadier.tier));
  assert.ok(TRAIT_TAGS.grenadier?.length);
  for (const k of ['grenadierPop', 'freezeCloud', 'intent.throwTwice', 'threat.frozenBy', 'stage.grenadierPop']) assert.ok(FIGHT_TEXT[k], k);
  const op = createNewGame({ seed: 1 }).crew[0];
  assert.equal(grenadier({ ...op, traits: ['grenadier'] }), true);
  assert.equal(grenadier({ ...op, traits: [] }), false);
  assert.equal(fixture().runners[0].grenadier, true);
  assert.equal(fixture({ trait: false }).runners[0].grenadier, false);
});

test('a Grenadier\'s grenade goes off twice: the group frozen, their shots lost, no damage; another group untouched', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2), foe(3, 'corp', { group: 1 })];
  aimAll(b, [1, 2, 3]);
  const res = F.playRound(b, always(0.99));
  const keys = res.lines.map((l) => l.key);
  assert.ok(keys.indexOf('frostGrenade') < keys.indexOf('grenadierPop'), 'the first burst, then the second');
  assert.equal(res.lines.filter((l) => l.key === 'freezeCloud').length, 2);
  assert.ok(b.enemies[0].frozen && b.enemies[1].frozen && !b.enemies[0].chilled && !b.enemies[2].frozen && !b.enemies[2].chilled);
  assert.deepEqual(b.enemies.map((e) => e.hp), [200, 200, 200]);
  assert.deepEqual(res.lines.filter((l) => l.kind === 'shot').map((l) => l.enemy), [3], 'only the other group fires');
  assert.ok(b.enemies.slice(0, 2).every((e) => !e.chilled?.held), 'no shot held over: it is lost, not late');
  // Next round they are still brittle: the runner's hit lands double and shatters the ice.
  b.orders.jax = { ...b.orders.jax, duty: 'attack', target: 1 };
  b.drawn = false;
  const res2 = F.playRound(b, always(0.1));
  assert.ok(res2.lines.some((l) => l.key === 'shatter' || l.key === 'shatterOut'), 'the brittle hit shatters');
});

test('without the trait the grenade chills only; with the trait a boss stays chilled', () => {
  const plain = fixture({ trait: false });
  plain.enemies = [foe(1), foe(2)];
  aimAll(plain, [1, 2]);
  const r0 = F.playRound(plain, always(0.5));
  assert.ok(!r0.lines.some((l) => l.key === 'grenadierPop'));
  assert.ok(plain.enemies.every((e) => e.chilled && !e.frozen));
  const was = ENEMIES.police.foeTags;
  ENEMIES.police.foeTags = ['boss'];
  try {
    const b = fixture();
    b.enemies = [foe(1), foe(2, 'police')];
    aimAll(b, [1, 2]);
    const pv = F.previewRound(b);
    assert.equal(pv.exposure.find((x) => x.enemy === 1).frozenBy, 'jax');
    assert.equal(pv.exposure.find((x) => x.enemy === 2).heldBy, 'jax', 'a boss: held only');
    F.playRound(b, always(0.5));
    assert.ok(b.enemies[0].frozen && b.enemies[1].chilled && !b.enemies[1].frozen);
  } finally { ENEMIES.police.foeTags = was; }
});

test('the round screen says the grenade goes off twice and that each shot is lost; what it shows is what happens', () => {
  const b = fixture();
  b.enemies = [foe(1), foe(2)];
  aimAll(b, [1, 2]);
  const pv = F.previewRound(b);
  const a = pv.actions.find((x) => x.who === 'jax');
  assert.equal(a.kind, 'throw'); assert.equal(a.pop, true);
  assert.ok(pv.exposure.every((x) => x.frozenBy === 'jax'));
  const v = roundView(b);
  for (const e of v.enemies) assert.match(e.threats[0].text, /goes off twice and freezes/);
  assert.match(JSON.stringify(v), /As a Grenadier/);
  const res = F.playRound(b, always(0.1));
  assert.equal(res.lines.filter((l) => l.kind === 'shot').length, 0);
});

test('a Grenadier with no Frost Grenade fights as anyone else', () => {
  const b = fixture({ build: null });
  b.enemies = [foe(1), foe(2)];
  aimAll(b, [1, 2]);
  const res = F.playRound(b, always(0.1));
  assert.ok(!res.lines.some((l) => l.rule === 'throw' || l.key === 'grenadierPop'));
});

test('whole fights with a Grenadier\'s grenade play to an end, and nobody dies on steady without a call', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const crew = createNewGame({ seed }).crew.slice(0, 3);
    crew[0].build = { move: 'frostGrenade', payload: 'iceRounds' }; crew[0].traits = [...crew[0].traits, 'grenadier'];
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 4, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(seed));
    const rng = makeRng(seed * 7);
    for (let i = 0; i < 40 && !b.end; i++) F.playRound(b, rng);
    assert.ok(b.end, `seed ${seed} ended`);
    assert.ok(!b.runners.some((r) => r.dead), `seed ${seed}: nobody dead`);
  }
});
