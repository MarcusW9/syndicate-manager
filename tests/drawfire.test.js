// Who enemies shoot at (2026-12-22; docs/BATTLES.md "Who enemies shoot at"): Loudmouth, Over Here and Quiet Company in core/fight.js
// (noticeOf, pickTarget), targetShares, the same rule worked out for the plan, and the plan's line (core/fightview.js aimLine).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { aimLine, planView } from '../src/core/fightview.js';
import { PASSIVES } from '../src/data/builds.js';
import { TRAITS } from '../src/data/traits.js';
import { skillMenu, abilitiesOf } from '../src/core/abilities.js';
import { learnSkill } from '../src/core/levelup.js';
import { buildOf, buildPieces, roomFor } from '../src/core/builds.js';
import { pickTraits } from '../src/core/recruits.js';
import * as S from '../src/save/save.js';

const crew = createNewGame({ seed: 1 }).crew.slice(0, 3);
const TYPES = ['holdYard', 'holdHack', 'holdExtract'];
const LOUD = { draw: 0.15 }; const MISSED = { evade: 0.5 }; const WALL = { draw: 0.15, ability: 0.4, above: 0.5 };
const build = (type, risk, seed, notices = [], diff = 12) => {
  const b = F.buildFight({ type, diff, threat: 4, site: 'docks', crew, approach: 'loud', risk }, makeRng(seed));
  for (const r of b.runners) r.notice = null;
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
  assert.ok(Math.abs(at([LOUD], 0) - (plain + 0.15 * (1 - plain))) < 1e-9);
  assert.ok(Math.abs(at([MISSED], 0) - plain / 2) < 1e-9);
  const rest = at([], 2);
  assert.ok(Math.abs(at([LOUD, LOUD], 2) - rest * 0.85) < 1e-9, 'the third runner is no safer behind two than behind one');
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

const bare = (op, traits = [], passives = []) => ({ ...op, traits, build: passives.length ? { moves: [], payload: null, passives } : null });

test('what each of them holds: Loudmouth and Over Here add up on one runner, and only Loudmouth is left at half HP', () => {
  const op = crew[0];
  assert.equal(F.noticeOf(bare(op)), null);
  assert.equal(TRAITS.loudmouth.effects.draw, 0.15);
  assert.deepEqual(F.noticeOf(bare(op, ['loudmouth'], ['overHere'])), { draw: 0.15, ability: 0.4, above: 0.5, evade: 0 });
  assert.deepEqual(F.noticeOf(bare(op, ['quiet_company'])), { draw: 0, ability: 0, above: 0, evade: 0.5 });
  const r = F.runnerOf(bare(op, ['loudmouth'], ['overHere']), 'loud');
  assert.ok(Math.abs(F.drawOf(r) - 0.55) < 1e-9);
  r.hp = r.max / 2;
  assert.ok(Math.abs(F.drawOf(r) - 0.15) < 1e-9);
  delete r.notice; // a fight saved before v143
  assert.equal(F.drawOf(r), 0);
});

test('Over Here is an always-on ability: learned at a level-up, in one of the five slots, once', () => {
  const s = createNewGame({ seed: 1 });
  const op = s.crew[0];
  Object.assign(op, { jobsWithCrew: 4, build: null }); op.stats.endurance = 9;
  const row = (o) => skillMenu(o).items.find((i) => i.id === 'overHere');
  assert.equal(row(op).state, 'locked');
  op.stats.endurance = 10;
  assert.equal(row(op).state, 'ready');
  const next = learnSkill(s, op.id, 'passive', 'overHere').crew[0];
  assert.deepEqual(next.build, { moves: [], payload: null, passives: ['overHere'] });
  assert.deepEqual(buildOf(next), next.build);
  assert.equal(row(next).state, 'held');
  assert.deepEqual(skillMenu(next).held[0], { slot: 'passive', id: 'overHere' });
  assert.equal(roomFor(next, PASSIVES.overHere), false);
  assert.ok(buildPieces(next).some((p) => p.id === 'overHere') && abilitiesOf(next).held.some((h) => h.id === 'overHere'));
  assert.equal(roomFor({ build: { moves: ['ricochet', 'counter', 'fragGrenade', 'jumpStart', 'frostGrenade'], payload: null, passives: [] } }, PASSIVES.overHere), false);
});

test('the plan says who will be shot at, and who draws fire', () => {
  const ops = crew.map((o, i) => ({ ...bare(o), stats: { ...o.stats, endurance: [18, 8, 12][i] } }));
  const args = (list, type = 'holdYard') => ({ type, diff: 12, threat: 3, site: 'docks', crew: list, approach: 'loud' });
  const [a, b2] = ops.map((o) => o.handle);
  const plain = planView(args(ops)).aim;
  assert.equal(plain, `At the start of a fight, enemies will shoot at ${b2} most often, because ${b2} has the least HP.`);
  const loud = planView(args([{ ...ops[0], traits: ['loudmouth'] }, ops[1], ops[2]])).aim;
  assert.equal(loud, `${plain} ${a} will draw some of the shots.`);
  const both = planView(args([bareWith(ops[0]), ops[1], ops[2]])).aim;
  assert.equal(both, `At the start of a fight, enemies will shoot at ${a} most often, because ${a} draws their fire.`);
  assert.match(planView(args(ops, 'holdHack')).aim, /is working the hack/);
  assert.equal(planView(args([ops[0]])).aim, '');
  // The reason given is always true (text review, 2026-12-22).
  const tough = (o) => ({ ...o, stats: { ...o.stats, endurance: 18 } });
  assert.match(planView(args([ops[0], { ...ops[1], traits: ['quiet_company'] }])).aim, new RegExp(`shoot at ${a} most often, because ${b2} is easy to overlook`));
  assert.match(planView(args(ops.map(tough))).aim, /because no one has less HP\.$/);
  const two = planView(args([ops[0], ops[1], ops[2]].map((o, i) => (i === 1 ? o : { ...o, build: { moves: [], payload: null, passives: ['overHere'] } })))).aim;
  assert.match(two, /shoot at everyone about equally often\. .* will draw some of the shots\.$/);
  assert.equal(typeof aimLine, 'function');
});
const bareWith = (o) => ({ ...o, traits: ['loudmouth'], build: { moves: [], payload: null, passives: ['overHere'] } });

test('recruits can be born Loudmouths, never with Quiet Company', () => {
  let seen = 0;
  for (let i = 1; i <= 4000; i++) { const p = pickTraits(makeRng(i), []); if (p.includes('loudmouth')) { seen++; assert.ok(!p.includes('quiet_company')); } }
  assert.ok(seen > 0);
});

test('a v142 save loads, its runners\' builds ready for always-on abilities and its fight untouched', async () => {
  const s = createNewGame({ seed: 5 });
  s.version = 142;
  s.crew[0].build = { moves: ['ricochet'], payload: null };
  const loaded = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.crew[0].build, { moves: ['ricochet'], payload: null, passives: [] });
});
