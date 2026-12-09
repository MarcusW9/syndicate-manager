// The plan's reads off the main thread (2026-12-09, owner: "unacceptable for a 1 second delay on starting missions"):
// ui/boardwork.js sends the worker one ask at a time, the most urgent first, and the fight odds the worker plays come back
// with its answers so the page's own reads find them (core/fight.js and core/battle.js journal*Odds / add*Odds).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker as Thread } from 'node:worker_threads';

// A stand-in for the browser's Worker: keeps what the page posts; the test answers by hand.
const posted = [];
let fake = null;
globalThis.window = globalThis.window ?? {};
globalThis.Worker = class { constructor() { fake = this; } postMessage(m) { posted.push(m); } };
const { ask, hurry, canWork, NOW, SOON, LATER } = await import('../src/ui/boardwork.js');
const answer = (m, result = 'ok', extra = {}) => fake.onmessage({ data: { id: m.id, ok: true, result, ...extra } });
const asks = () => posted.filter((m) => m.type !== 'state');

test('the worker gets one ask at a time, the most urgent first', async () => {
  assert.equal(canWork(), true);
  posted.length = 0;
  const st = { n: 1 };
  const got = [];
  const a = ask(st, { kind: 'board', jobId: 'a' }, LATER).then(() => got.push('a'));
  const b = ask(st, { kind: 'board', jobId: 'b' }, LATER).then(() => got.push('b'));
  const c = ask(st, { kind: 'lean', jobId: 'c', approach: 'loud' }, SOON).then(() => got.push('c'));
  const d = ask(st, { kind: 'board', jobId: 'd' }, NOW).then(() => got.push('d'));
  assert.deepEqual(asks().map((m) => m.jobId), ['a'], 'only the first is sent while the worker is busy');
  assert.equal(posted[0].type, 'state', 'the state goes first, once');
  answer(asks()[0]);
  assert.deepEqual(asks().map((m) => m.jobId), ['a', 'd'], 'the urgent ask jumps the queue');
  answer(asks()[1]);
  answer(asks()[2]);
  answer(asks()[3]);
  await Promise.all([a, b, c, d]);
  assert.deepEqual(asks().map((m) => m.jobId), ['a', 'd', 'c', 'b']);
  assert.deepEqual(got, ['a', 'd', 'c', 'b']);
  assert.equal(posted.filter((m) => m.type === 'state').length, 1);
});

test('hurry moves a held ask up; an ask on an older state is dropped as stale, unsent', async () => {
  posted.length = 0;
  const s1 = { n: 2 };
  const first = ask(s1, { kind: 'board', jobId: 'x' }, LATER);
  const held = ask(s1, { kind: 'board', jobId: 'y' }, LATER);
  const other = ask(s1, { kind: 'board', jobId: 'z' }, LATER);
  hurry({ kind: 'board', jobId: 'z' }, NOW);
  answer(asks()[0]);
  await first;
  assert.equal(asks()[1].jobId, 'z', 'the hurried ask went next');
  const s2 = { n: 3 };
  const fresh = ask(s2, { kind: 'board', jobId: 'y' }, LATER);
  answer(asks()[1]);
  await other;
  await assert.rejects(held, (e) => e.stale === true);
  assert.equal(asks().filter((m) => m.jobId === 'y').length, 1, 'the stale ask was never sent');
  assert.equal(asks().at(-1).seq, posted.filter((m) => m.type === 'state').at(-1).seq, 'the new state went before its ask');
  answer(asks().at(-1), 'read on s2');
  assert.equal(await fresh, 'read on s2');
});

test("the worker's fight odds come back with its answers and the page's reads find them: the same read, no fight played again", async () => {
  // The worker's side, in a thread of its own (its own caches): read every job on the board as ui/boardWorker.js does, keep a
  // journal, send the odds back.
  const src = `
    import { parentPort } from 'node:worker_threads';
    import { createNewGame } from '${new URL('../src/core/state.js', import.meta.url)}';
    import { planRead } from '${new URL('../src/core/squad.js', import.meta.url)}';
    import { journalFightOdds, freshFightOdds } from '${new URL('../src/core/fight.js', import.meta.url)}';
    import { journalBattleOdds, freshBattleOdds } from '${new URL('../src/core/battle.js', import.meta.url)}';
    import { plans } from '${new URL('./boardwork-plans.js', import.meta.url)}';
    journalFightOdds(); journalBattleOdds();
    const s = createNewGame({ seed: 21, startCrew: 'fresh' });
    const reads = plans(s).map(([job, plan]) => planRead(s, job, plan).level);
    parentPort.postMessage({ reads, fight: freshFightOdds(), battle: freshBattleOdds() });`;
  const fromWorker = await new Promise((done, fail) => {
    const t = new Thread(new URL(`data:text/javascript,${encodeURIComponent(src)}`), { eval: false });
    t.once('message', done); t.once('error', fail);
  });
  assert.ok(fromWorker.fight.length + fromWorker.battle.length > 0, 'the worker played fights and kept a journal of them');
  const { createNewGame } = await import('../src/core/state.js');
  const { planRead } = await import('../src/core/squad.js');
  const { journalFightOdds, freshFightOdds } = await import('../src/core/fight.js');
  const { journalBattleOdds, freshBattleOdds } = await import('../src/core/battle.js');
  const { plans } = await import('./boardwork-plans.js');
  // The page's side: take the odds in as ui/boardwork.js does, then read the same plans.
  posted.length = 0;
  const p = ask({ n: 4 }, { kind: 'board', jobId: 'q' }, NOW);
  answer(asks()[0], 'read', { odds: { fight: fromWorker.fight, battle: fromWorker.battle } });
  await p;
  journalFightOdds(); journalBattleOdds();
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  const reads = plans(s).map(([job, plan]) => planRead(s, job, plan).level);
  assert.deepEqual(reads, fromWorker.reads, 'the same read on both sides');
  assert.deepEqual([freshFightOdds().length, freshBattleOdds().length], [0, 0], 'the page played none of the fights again');
});
