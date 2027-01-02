// Runner levels (core/runnerLevel.js, save v165): every kind of work counts, nothing else changes, and old saves start from the jobs done.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { createNewGame, SAVE_VERSION } = await import('../src/core/state.js');
const { importSave } = await import('../src/save/save.js');
const { xpFor, startXp, levelOf, levelRead, ownLevel, addWork, addWorkAway } = await import('../src/core/runnerLevel.js');
const { WORK_XP, START_LEVEL } = await import('../src/data/runnerLevel.js');
const { operativeToCard, cardToOperative } = await import('../src/core/dossier.js');
const { playWeeks } = await import('./play.js');
const { advanceDay } = await import('../src/core/time.js');
const { risesText } = await import('../src/core/development.js');
const { sendOnSideTask } = await import('../src/core/sidetasks.js');

const { SIDE_TASKS } = await import('../src/data/sideTasks.js');

const jobs = (n) => n * WORK_XP.job;

test('the pace: 4 main jobs for the first level, rising to 6 and never more', () => {
  assert.equal(xpFor(2), jobs(4));
  for (const [level, n] of [[10, 40], [20, 94], [40, 214], [100, 574]]) assert.equal(levelOf({ xp: jobs(n) }), level, `${n} jobs`);
  for (let n = 1; n < 150; n++) { const c = xpFor(n + 1) - xpFor(n); assert.ok(c >= jobs(4) && c <= jobs(6)); assert.equal(levelOf({ xp: xpFor(n) }), n); if (n > 1) assert.equal(levelOf({ xp: xpFor(n) - 1 }), n - 1); }
  assert.deepEqual(levelRead({ xp: 0 }), { level: 1, share: 0, jobs: 4 });
  assert.equal(levelRead({ xp: xpFor(2) - 1 }).jobs, 1, 'never 0 jobs to go');
});

test('sitting away never beats working: a year of quiet days is under a year of evenly shared jobs', () => {
  assert.ok(364 * WORK_XP.day < 62 * WORK_XP.job - 62 * 0.22 * (WORK_XP.job - WORK_XP.out), 'docs/sims/levels-2027-01-01.md: 62 to 67 jobs, a fifth pulled out of');
  assert.ok(WORK_XP.out < WORK_XP.job);
});

test('where a runner starts: by tier, or by the jobs they have done if that is more; hired help has none', () => {
  for (const [tier, level] of Object.entries(START_LEVEL)) assert.equal(levelOf({ tier, xp: startXp({ tier }) }), level);
  assert.equal(levelOf({ tier: 'pro', xp: startXp({ tier: 'pro', jobsWithCrew: 94 }) }), 20);
  assert.equal(ownLevel({ tier: 'pro', freelance: true }), null);
  const f = { freelance: true }; assert.equal(addWork(f, 500), null); assert.equal(f.xp, undefined);
});

test('a level gained away is one rise in the report, first level to last', () => {
  const op = { id: 'a', handle: 'Mei', tier: 'rookie', xp: xpFor(2) - 1 }; const into = [];
  addWorkAway(op, 1, into); addWorkAway(op, 1, into); addWorkAway(op, xpFor(4) - xpFor(2), into);
  assert.deepEqual(into, [{ opId: 'a', handle: 'Mei', stat: 'level', from: 1, to: 4 }]);
  assert.equal(risesText(into), 'Mei level 1→4');
});

test('playing: experience only goes up, a job adds a job, and the report tags exactly who levelled up', () => {
  const { state: s } = playWeeks(16, 3); let tags = 0;
  for (const op of s.crew) {
    assert.ok(op.xp > 0);
    assert.ok(op.xp <= xpFor(START_LEVEL.veteran) + jobs(op.jobsWithCrew ?? 0) + 16 * 7 * (WORK_XP.day + WORK_XP.fight));
  }
  for (const m of s.inbox) for (const p of m.timeline?.people?.people ?? []) tags += p.grew.filter((g) => /^Level \d+$/.test(g.text)).length;
  assert.ok(tags > 0, 'someone levelled up in sixteen weeks');
  assert.ok(!s.inbox.some((m) => /levelled up/.test(m.subject ?? '')), 'no message for a level');
});

test('a side task counts its days', () => {
  let s = createNewGame({ seed: 4 }); const task = s.sideBoard?.[0];
  s = advanceDay(s); const id = (s.sideBoard ?? [])[0] ?? task; assert.ok(id, 'a side task on the board');
  const t = SIDE_TASKS.find((x) => x.id === (id.id ?? id.taskId ?? id));
  const who = s.crew.slice(0, t.crew).map((o) => o.id); const before = s.crew.find((o) => o.id === who[0]).xp;
  let n = sendOnSideTask(s, t.id, who); assert.notEqual(n, s);
  for (let i = 0; i < t.days; i++) n = advanceDay(n);
  assert.equal(n.crew.find((o) => o.id === who[0]).xp, before + t.days * WORK_XP.day);
});

test('someone who leaves and comes back keeps their level', () => {
  const { state: s } = playWeeks(4, 3); const op = { ...s.crew[0], xp: xpFor(30) };
  const back = cardToOperative(s, operativeToCard(s, op));
  assert.equal(levelOf(back), 30);
});

test('an old save: levels from the jobs done, with no new messages', async () => {
  const { state: s } = playWeeks(6, 5); s.version = 164;
  for (const op of s.crew) delete op.xp;
  s.crew[0].jobsWithCrew = 94; s.crew[0].tier = 'pro'; s.crew[1].jobsWithCrew = 0; s.crew[1].tier = 'veteran';
  const before = s.inbox.length;
  const load = (x) => importSave({ text: async () => JSON.stringify(x) });
  const loaded = await load(s);
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(levelOf(loaded.crew[0]), 20); assert.equal(levelOf(loaded.crew[1]), 12);
  assert.equal(loaded.inbox.length, before + 1); assert.match(loaded.inbox[0].id, /^veterans-/, 'nothing about levels: only the pro past level 10, a veteran since v167');
  const again = await load(loaded); assert.deepEqual(again.crew.map((o) => o.xp), loaded.crew.map((o) => o.xp));
});

test('an old save: pros past level 10 become veterans, with one message and no moments; nobody loses the title', async () => {
  const { state: s } = playWeeks(6, 5); s.version = 166; delete s.newVeterans;
  const [a, b, c] = s.crew; for (const o of s.crew) { o.tier = 'pro'; o.xp = 0; }
  a.xp = xpFor(10); b.xp = xpFor(25); c.tier = 'veteran'; c.xp = xpFor(12);
  const load = (x) => importSave({ text: async () => JSON.stringify(x) });
  const before = s.inbox.length; const up = await load(s);
  assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual(up.crew.slice(0, 3).map((o) => o.tier), ['veteran', 'veteran', 'veteran']);
  assert.ok(up.crew.slice(3).every((o) => o.tier === 'pro'));
  assert.equal(up.inbox.length, before + 1); assert.ok(up.inbox[0].body.includes(a.handle) && up.inbox[0].body.includes(b.handle) && !up.inbox[0].body.includes(c.handle));
  assert.deepEqual(up.newVeterans, []);
  assert.equal((await load(up)).inbox.length, before + 1, 'once');
});
