// Growth away from a job (core/development.js growAway; 2026-12-04, docs/research/ac-brotherhood-recruits.md point 1).
// The promises: a trip's report says who grew; a post's week says who grew with its pay, once; a rookie who turns pro
// out there gets a message and a history line, as on a side task; and a v102 save with a trip and a post out upgrades.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { resolveDecision } from '../src/core/decisions.js';
import { availability } from '../src/core/crew.js';
import { growAway, primaryStat, GRADUATE_AT } from '../src/core/development.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { takeContract, contractsOf, postsOut } from '../src/core/contracts.js';
import { GOALS } from '../src/data/expeditions.js';
import { CONTRACT_KINDS } from '../src/data/contracts.js';

const { importSave } = await import('../src/save/save.js');
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const free = (s) => s.crew.filter((o) => availability(s, o).ok);
const answerAll = (s) => {
  for (let m = s.inbox.find((x) => (x.kind === 'expedition' || x.kind === 'contract') && !x.resolved); m;
    m = s.inbox.find((x) => (x.kind === 'expedition' || x.kind === 'contract') && !x.resolved)) s = resolveDecision(s, m.id, m.kind === 'expedition' ? 'auto' : 'give');
  return s;
};
/** Bank enough points in these stats that the next day's experience lifts them. */
const ripe = (op, stats) => { for (const st of stats) { op.potential[st] = 20; op.stats[st] = Math.min(op.stats[st], 12); op.progress[st] = 1000; } };

test('growAway keeps one line per runner and stat, and a rookie who turns pro gets a message and a history line', () => {
  const s = fresh(11);
  const op = s.crew[0];
  const main = primaryStat(op);
  op.tier = 'rookie';
  op.stats[main] = GRADUATE_AT - 1;
  op.potential[main] = 20;
  op.progress[main] = 1000;
  const into = [];
  const first = growAway(s, op, [op], main, 1, 1, into, 'a trip to the Docks');
  assert.ok(first.graduated, 'turned pro');
  op.progress[main] = 1000;
  growAway(s, op, [op], main, 1, 1, into, 'a trip to the Docks');
  const mine = into.filter((r) => r.opId === op.id && r.stat === main);
  assert.equal(mine.length, 1, 'one line for the stat, however many rises');
  assert.equal(mine[0].from, GRADUATE_AT - 1);
  assert.equal(mine[0].to, op.stats[main]);
  assert.equal(op.tier, 'pro');
  assert.ok(op.history.some((h) => h.includes('graduated from rookie')));
  const msg = s.inbox.find((m) => m.id === `graduate-${op.id}-${s.day}`);
  assert.ok(msg && msg.body.startsWith('After a trip to the Docks,'), msg?.body);
});

test('a trip\'s report says who grew out there', () => {
  let s = fresh(12);
  const crew = s.crew.slice(0, 2);
  for (const op of crew) ripe(op, GOALS.weapon.stats);
  s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: crew.map((o) => o.id) });
  for (let i = 0; i < GOALS.weapon.days + 2 && expeditionsOut(s).length; i++) s = answerAll(advanceDay(s));
  const report = s.inbox.find((m) => m.timeline?.expedition);
  assert.ok(report, 'the trip came back');
  const line = report.timeline.outcome.find((r) => r.text.startsWith('Improved: '));
  assert.ok(line, `an Improved line: ${report.timeline.outcome.map((r) => r.text).join(' | ')}`);
  assert.ok(crew.some((o) => line.text.includes(o.handle)), line.text);
  assert.ok(report.body.includes(line.text), 'and in the body');
});

test('a post\'s week says who grew with its pay, then starts the next week empty', () => {
  let s = fresh(13);
  const offer = contractsOf(s).offers.find((o) => o.kind === 'watch');
  const crew = free(s).slice(0, offer.slots);
  for (const op of crew) ripe(op, CONTRACT_KINDS.watch.stats);
  s = takeContract(s, offer.id, crew.map((o) => o.id));
  let lines = null;
  for (let i = 0; i < 8 && !lines; i++) {
    const sunday = calendar(s.day + 1).isSunday;
    s = answerAll(advanceDay(s));
    if (sunday) lines = s.inbox.find((m) => m.kind === 'week')?.payload?.posts?.lines ?? [];
  }
  assert.ok(lines, 'a Sunday came');
  const grew = lines.find((l) => l.startsWith('Improved on the watch post: '));
  assert.ok(grew, lines.join(' | '));
  assert.ok(crew.some((o) => grew.includes(o.handle)), grew);
  for (const c of contractsOf(s).active) assert.deepEqual(c.grew, [], 'cleared once said');
});

test('a v102 save with a trip and a post out upgrades with empty growth lists', async () => {
  let s = fresh(14);
  const offer = contractsOf(s).offers[0];
  const postCrew = free(s).slice(0, 1).map((o) => o.id);
  s = takeContract(s, offer.id, postCrew);
  s = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: free(s).slice(0, 1).map((o) => o.id) });
  assert.equal(expeditionsOut(s).length, 1);
  assert.equal(postsOut(s).length, 1);
  s.version = 102;
  for (const e of s.expeditions.active) delete e.grew;
  for (const c of s.contracts.active) delete c.grew;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.expeditions.active.map((e) => e.grew), [[]]);
  assert.deepEqual(loaded.contracts.active.map((c) => c.grew), [[]]);
});
