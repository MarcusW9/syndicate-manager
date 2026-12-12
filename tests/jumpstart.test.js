// Jump Start (2026-12-12; docs/BATTLES.md "Jump Start"): once a fight, the moment a crewmate goes down, the runner who carries it jolts them
// back up with the piece's HP. No roll, not the runner's action, not on themselves. The first move that protects the crew.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { MOVES } from '../src/data/builds.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';

const always = (v) => () => v;
const R = (b, id) => b.runners.find((r) => r.id === id);
const HP = MOVES.jumpStart.pieces[0].what.revive;
const foe = (n, o = {}) => ({ n, kind: 'corp', hp: 200, max: 200, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });

/** Two runners, jax and the next; `who` carries Jump Start. One enemy; its shot this round at `at`, sure to hit and to drop them. */
function fixture({ who = 'jax', at = null, risk = 'committed' } = {}) {
  const crew = createNewGame({ seed: 1 }).crew.slice(0, 2);
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk }, makeRng(3));
  b.enemies = [foe(1)]; b.hiredTotal = {}; b.arriving = []; b.nextPressure = 99;
  const [a, c] = b.runners;
  b.orders = Object.fromEntries(b.runners.map((r) => [r.id, { duty: 'attack', target: 1, fallback: null, priority: ['low'], byStage: null }])); // nobody shields: the shot lands on whom it aims at
  if (who) R(b, who === 'jax' ? a.id : who).build = { move: 'jumpStart', payload: null };
  const v = at ?? c.id;
  R(b, v).hp = 5;
  b.round = 1;
  b.threats = [{ id: '1.1', kind: 'aim', enemy: 1, target: v, shieldedBy: null, cancelled: false, shown: 1, hit: 30 }];
  b.drawn = true;
  return { b, a, c, v };
}

test('Jump Start: a move, its words, its badge', () => {
  const m = MOVES.jumpStart;
  assert.equal(m.slot, 'move'); assert.equal(m.uses, 1);
  assert.deepEqual(m.pieces.map((p) => [p.when, p.who]), [['onDowned', 'downed']]);
  assert.ok(HP > 0);
  assert.ok(FIGHT_TEXT.jumpStart && FIGHT_TEXT['stage.jumpStart']);
  assert.ok(SKILL_KIND.jumpStart);
});

test('a crewmate who goes down is jolted back up with its HP, said after the down; spent for the fight', () => {
  const { b, a, v } = fixture();
  const res = F.playRound(b, always(0.01));
  const keys = res.lines.map((l) => l.key);
  assert.ok(keys.indexOf('shotDown') >= 0 && keys.indexOf('jumpStart') > keys.indexOf('shotDown'), keys.join(' '));
  const t = R(b, v);
  assert.equal(t.down, false); assert.equal(t.downRound, null); assert.ok(t.hp >= Math.min(t.max, HP), 'back up with its HP (a medic\'s aura may add after)');
  assert.ok(!res.down.includes(v), 'not counted as down');
  assert.equal(R(b, a.id).used.jumpStart, 1);
  // A second drop the same fight stays down.
  t.hp = 5; b.threats = [{ id: '2.1', kind: 'aim', enemy: 1, target: v, shieldedBy: null, cancelled: false, shown: 1, hit: 30 }]; b.round = 2; b.drawn = true;
  F.playRound(b, always(0.01));
  assert.equal(R(b, v).down, true);
});

test('it does not use the runner\'s action: they still attack that round', () => {
  const { b, a } = fixture();
  const res = F.playRound(b, always(0.01));
  assert.ok(res.lines.some((l) => l.kind === 'attack' && l.actor === a.id));
});

test('never on themselves; nobody carrying it, nothing happens', () => {
  const { b } = fixture();
  const carrier = b.runners[0].id;
  const own = fixture({ at: carrier });
  F.playRound(own.b, always(0.01));
  assert.equal(R(own.b, carrier).down, true, 'the carrier who drops stays down');
  const none = fixture({ who: null });
  const res = F.playRound(none.b, always(0.01));
  assert.ok(!res.lines.some((l) => l.key === 'jumpStart'));
  assert.equal(R(none.b, none.v).down, true);
});

test('whole fights with Jump Start play to an end, and nobody dies on steady without a call', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const crew = createNewGame({ seed }).crew.slice(0, 3);
    crew[0].build = { move: 'jumpStart', payload: null };
    const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 5, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(seed));
    const rng = makeRng(seed * 7);
    for (let i = 0; i < 40 && !b.end; i++) F.playRound(b, rng);
    assert.ok(b.end, `seed ${seed} ended`);
    assert.ok(!b.runners.some((r) => r.dead), `seed ${seed}: nobody dead`);
  }
});
