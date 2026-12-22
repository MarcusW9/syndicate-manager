// Who enemies shoot at, and the prototype for traits that change it (2026-12-22; drafts/PROPOSAL-draw-fire.md): core/fight.js pickTarget
// (`notice` on a fight's runner: nobody in the game has one yet) and targetShares, the same rule worked out for the planning read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';

const crew = createNewGame({ seed: 1 }).crew.slice(0, 3);
const TYPES = ['holdYard', 'holdHack', 'holdExtract'];
const LOUD = { draw: 0.4 }; const MISSED = { evade: 0.5 }; const WALL = { draw: 0.4, above: 0.5 };
const build = (type, risk, seed, notices = [], diff = 12) => {
  const b = F.buildFight({ type, diff, threat: 4, site: 'docks', crew, approach: 'loud', risk }, makeRng(seed));
  notices.forEach((n, i) => { if (n) b.runners[i].notice = n; });
  return b;
};
const shareOf = (b) => Object.fromEntries(F.targetShares(b).map((x) => [x.id, x.share]));

test('what the planning read would say is what the fight rolls: targetShares matches the picks', () => {
  const crews = [[], [LOUD], [null, LOUD], [LOUD, LOUD], [MISSED], [null, MISSED, LOUD], [MISSED, MISSED, MISSED], [WALL, null, MISSED]];
  for (const type of TYPES) for (const notices of crews) for (const hurt of [false, true]) {
    const b = build(type, 'steady', 3, notices);
    if (hurt) b.runners[0].hp = Math.floor(b.runners[0].max / 2); // a Wall at half HP no longer draws, and is often the weakest
    b.round = 1;
    const want = shareOf(b);
    assert.ok(Math.abs(Object.values(want).reduce((a, x) => a + x, 0) - 1) < 1e-9);
    const got = {}; let n = 0; const rng = makeRng(77);
    for (let i = 0; i < 4000; i++) for (const t of F.telegraph(b, rng)) if (t.target) { got[t.target] = (got[t.target] ?? 0) + 1; n++; }
    for (const [id, share] of Object.entries(want)) assert.ok(Math.abs((got[id] ?? 0) / n - share) < 0.03, `${type} ${JSON.stringify(notices)} hurt ${hurt}: ${got[id] / n} against ${share}`);
  }
});

test('drawing fire and being missed do what they say, and two who draw share it rather than adding up', () => {
  const at = (notices, i, type = 'holdYard') => { const b = build(type, 'steady', 3, notices); return shareOf(b)[b.runners[i].id]; };
  const plain = at([], 0);
  assert.ok(Math.abs(at([LOUD], 0) - (plain + 0.4 * (1 - plain))) < 1e-9);
  assert.ok(Math.abs(at([MISSED], 0) - plain / 2) < 1e-9);
  const rest = at([], 2);
  assert.ok(Math.abs(at([LOUD, LOUD], 2) - rest * 0.6) < 1e-9, 'the third runner is no safer behind two than behind one');
  const hack = build('holdHack', 'steady', 3); const tech = hack.runners.findIndex((r) => r.id === hack.goal.protect);
  const on = []; on[tech] = MISSED;
  assert.equal(at(on, tech, 'holdHack'), at([], tech, 'holdHack'), 'nobody overlooks the technician at the hack');
});

test('nobody dies on cautious or steady with any of them in the crew', () => {
  for (const type of TYPES) for (const risk of ['cautious', 'steady']) for (const notices of [[LOUD], [MISSED], [{ draw: 1 }], [LOUD, WALL, MISSED]]) for (let i = 1; i <= 60; i++) {
    const b = build(type, risk, i, notices, 16);
    F.playFight(b, makeRng(900 + i));
    assert.ok(b.end && !b.runners.some((r) => r.dead), `${type} ${risk} ${i}`);
  }
});

test('the plan\'s odds are worked out with it, and a fight saved halfway goes on the same', () => {
  assert.notEqual(F.oddsKey(build('holdYard', 'steady', 3)), F.oddsKey(build('holdYard', 'steady', 3, [LOUD])));
  const b = build('holdYard', 'committed', 5, [LOUD, null, MISSED]);
  F.playRound(b, makeRng(1));
  const saved = JSON.parse(JSON.stringify(b));
  F.playFight(b, makeRng(2)); F.playFight(saved, makeRng(2));
  assert.deepEqual(saved, JSON.parse(JSON.stringify(b)));
});
