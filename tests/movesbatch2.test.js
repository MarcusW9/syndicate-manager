// Moves, batch 2 (2026-12-24; drafts/PROPOSAL-moves-batch-2.md): Payback, I've Got You and Stare Down, and the orders rule that a move with no
// use limit does not keep a medic off Protect. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { MOVES } from '../src/data/builds.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';
import { SKILL_KIND, skillIcon } from '../src/ui/skillicons.js';
import { eligiblePieces } from '../src/core/builds.js';

const foe = (n, o = {}) => ({ n, kind: 'corp', hp: 200, max: 200, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null, ...o });
const shot = (id, target, o = {}) => ({ id, kind: 'aim', enemy: 1, target, shieldedBy: null, cancelled: false, shown: 1, hit: 10, ...o });
const LAND = () => 0.1; // every shot lands, theirs and ours (combat 30)
/** jax, mei and wing keep their heads down; `builds` by id; enemy 1 shoots as `threats` says. */
function fight(builds, threats, foes = [foe(1), foe(2)]) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => ['jax', 'mei', 'wing'].includes(o.id));
  for (const o of crew) { o.stats.combat = 30; o.build = builds[o.id] ? { moves: [], payload: null, passives: [], ...builds[o.id] } : null; }
  const b = F.buildFight({ type: 'holdYard', diff: 10, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) { Object.assign(r, { melee: false, hit: 20, hp: 200, max: 200, soak: 0 }); F.setOrder(b, r.id, { duty: 'hunker', target: null, fallback: null }); }
  b.enemies = foes; b.hiredTotal = {}; b.round = 1; b.threats = threats; b.drawn = true;
  return b;
}
const R = (b, id) => b.runners.find((r) => r.id === id);
const answers = (res, id) => res.lines.filter((l) => l.answer === id && l.kind === 'attack');
const again = (b, threats) => { b.round += 1; b.threats = threats; b.drawn = true; return F.playRound(b, LAND); };

test('the three are offered for their stats, with a badge that draws and every line they say', () => {
  const op = structuredClone(createNewGame({ seed: 1 }).crew[0]);
  op.build = null; for (const k of Object.keys(op.stats)) op.stats[k] = 20;
  const offered = eligiblePieces(op).map((p) => p.id);
  for (const id of ['payback', 'gotYou', 'stareDown']) {
    assert.ok(offered.includes(id), id); assert.ok(SKILL_KIND[id]); assert.ok(!skillIcon(id).includes('undefined'), `${id} badge`);
  }
  for (const id of ['payback', 'gotYou']) for (const k of ['Hit', 'Crack', 'Out', 'Miss']) assert.ok(FIGHT_TEXT[id + k], id + k);
  assert.ok(FIGHT_TEXT.stareDown && FIGHT_TEXT['stage.payback'] && FIGHT_TEXT['stage.gotYou']);
});

test('every badge draws its own picture (Spike, Corrosive Rounds, Adrenaline Rush and Chain Reaction were blank until 2026-12-24)', () => {
  for (const id of Object.keys(SKILL_KIND).filter((x) => !x.startsWith('cashIn'))) assert.ok(!skillIcon(id).includes('undefined'), id);
});

test('Payback: a runner hurt by a shot is answered once a round, twice a fight, by another runner and with their payload', () => {
  const b = fight({ jax: { moves: ['payback'], payload: 'incendiary' } }, [shot('a', 'mei'), shot('b', 'wing')]);
  const res = F.playRound(b, LAND);
  const a = answers(res, 'payback');
  assert.equal(a.length, 1, 'once a round, though two runners were hurt');
  assert.equal(a[0].actor, 'jax'); assert.equal(a[0].enemy, 1); assert.match(a[0].key, /^payback/);
  assert.ok(b.enemies[0].burning, 'the free shot carries the payload');
  assert.equal(answers(again(b, [shot('c', 'mei')]), 'payback').length, 1);
  assert.equal(answers(again(b, [shot('d', 'mei')]), 'payback').length, 0, 'two a fight');
  assert.equal(R(b, 'jax').used.payback, MOVES.payback.uses);
});

test('Payback: nothing for a shot at the carrier, a miss, or a carrier who is down', () => {
  const own = fight({ jax: { moves: ['payback'] } }, [shot('a', 'jax')]);
  assert.equal(answers(F.playRound(own, LAND), 'payback').length, 0, 'not for themselves');
  const miss = fight({ jax: { moves: ['payback'] } }, [shot('a', 'mei', { shown: 0 })]);
  const res = F.playRound(miss, () => 0.99);
  assert.ok(res.lines.some((l) => l.key === 'shotMiss'));
  assert.equal(answers(res, 'payback').length, 0, 'nobody was hurt');
  const down = fight({ jax: { moves: ['payback'] } }, [shot('a', 'mei')]); R(down, 'jax').down = true;
  assert.equal(answers(F.playRound(down, LAND), 'payback').length, 0);
});

test('Payback answers a shot that drops a runner too', () => {
  const b = fight({ jax: { moves: ['payback'] } }, [shot('a', 'mei')]); R(b, 'mei').hp = 5;
  const res = F.playRound(b, LAND);
  assert.ok(R(b, 'mei').down);
  assert.equal(answers(res, 'payback').length, 1);
});

test('Payback with a close weapon needs the shooter within reach', () => {
  const b = fight({ jax: { moves: ['payback'] } }, [shot('a', 'mei')]);
  Object.assign(R(b, 'jax'), { melee: true, close: null });
  assert.equal(answers(F.playRound(b, LAND), 'payback').length, 0);
  R(b, 'jax').close = 0;
  assert.equal(answers(again(b, [shot('b', 'mei')]), 'payback').length, 1);
});

test('I’ve Got You: the runner covered answers the shooter, with their own payload; an unshielded shot brings nothing', () => {
  const shielded = (id) => shot(id, 'mei', { shieldedBy: 'mei', covering: 'jax' });
  const b = fight({ mei: { moves: ['gotYou'] }, jax: { payload: 'incendiary' } }, [shielded('a'), shielded('b')]);
  const a = answers(F.playRound(b, LAND), 'gotYou');
  assert.equal(a.length, 1, 'once a round');
  assert.equal(a[0].actor, 'jax'); assert.equal(a[0].answerBy, 'mei');
  assert.ok(b.enemies[0].burning, 'the covered runner’s payload');
  assert.equal(R(b, 'mei').used.gotYou, 1); assert.equal(R(b, 'jax').used?.gotYou ?? 0, 0, 'it is the protector’s move');
  assert.equal(answers(again(b, [shot('c', 'mei')]), 'gotYou').length, 0, 'nobody was shielded');
  assert.equal(answers(again(b, [shielded('d')]), 'gotYou').length, 1);
  assert.equal(answers(again(b, [shielded('e')]), 'gotYou').length, 0, 'two a fight');
});

test('Stare Down: a drop pins the next of the same group, every time, and wakes a teammate’s Spike', () => {
  const b = fight({ jax: { moves: ['stareDown'] }, wing: { moves: ['rend'] } }, [], [foe(1, { hp: 5 }), foe(2, { group: 1 }), foe(3)]);
  F.setOrder(b, 'jax', { duty: 'attack', target: 1, fallback: null });
  const res = F.playRound(b, LAND);
  assert.ok(b.enemies[0].out);
  assert.ok(res.lines.some((l) => l.key === 'stareDown' && l.enemy === 3 && l.status === 'pinned'));
  assert.equal(b.enemies[1].pinned, null, 'not another group');
  assert.ok(res.lines.some((l) => l.rend && l.actor === 'wing' && l.enemy === 3), 'pinned is a status');
});

test('orders: a fighter holding an attack move stays on the attack; a medic protects unless the move has a use still to spend (2026-12-24)', () => {
  const duty = (move, medic = false) => {
    const crew = createNewGame({ seed: 1 }).crew.filter((o) => ['jax', 'mei', 'wing', 'teo'].includes(o.id));
    crew.forEach((o) => { Object.assign(o.stats, { combat: 15, cool: 40, endurance: o.id === 'jax' ? 40 : 8 }); o.build = o.id === 'jax' ? { moves: [move], payload: null, passives: [] } : null; });
    if (medic) crew.find((o) => o.id === 'jax').role = 'medic';
    const b = F.buildFight({ type: 'holdHack', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud' }, makeRng(3));
    return F.orderOf(b, R(b, 'jax')).duty;
  };
  for (const m of ['payback', 'gotYou']) assert.equal(duty(m), 'protect', m);
  for (const m of ['pinningShot', 'stareDown']) { assert.equal(duty(m), 'attack', m); assert.equal(duty(m, true), 'protect', `${m}, a medic`); }
  for (const m of ['ricochet', 'throughAndThrough']) { assert.equal(duty(m), 'attack', m); assert.notEqual(duty(m, true), 'protect', m); }
});
