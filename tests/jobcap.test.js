// What one job can teach (core/development.js JOB_CAP, 2026-12-31): the rules behind the even climb (tests/climb.test.js plays it out).
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { gainXp, jobCap, growAway, JOB_CAP, XP, FOCUS } = await import('../src/core/development.js');
const { grow } = await import('../src/core/run.js');
const { createNewGame, SAVE_VERSION } = await import('../src/core/state.js');
const M = await import('../src/core/mission.js');
const { importSave } = await import('../src/save/save.js');
const { makeRookie } = await import('./develop-sim.js');
const { sendExpedition, expeditionsOut } = await import('../src/core/expeditions.js');
const { advanceDay } = await import('../src/core/time.js');
const { toCrisis, playMission, isExit } = await import('./play.js');

// 28 with no mentor: points land one for one, so banked progress reads as raw points.
const pro = (n, over = {}) => Object.assign(makeRookie({ role: 'muscle', age: 28, start: n, ceiling: 20, ...over }), { tier: 'pro' });

test('the cap shrinks as the stat grows, never under the least, and a focus stretches it', () => {
  assert.deepEqual([11, 14, 15, 19].map((n) => jobCap(pro(n), 'combat')), [11, 5, 3, JOB_CAP.least]);
  assert.equal(jobCap(pro(16, { focus: ['combat'] }), 'combat'), JOB_CAP.least * JOB_CAP.focus);
});

test('one job banks at most the cap in a stat, however many rolls it had; the next job starts again', () => {
  const s = createNewGame({ seed: 3 }); const op = pro(16); s.crew.push(op);
  const job = () => ({ crewIds: [op.id], log: [] });
  const am = job();
  for (let i = 0; i < 20; i++) grow(s, am, op, 'combat', XP.incident);
  assert.equal(op.progress.combat, JOB_CAP.least);
  grow(s, am, op, 'tech', XP.roll);
  assert.equal(op.progress.tech, 4, 'another stat has a cap of its own');
  grow(s, job(), op, 'combat', XP.roll);
  assert.equal(op.progress.combat, 2 * JOB_CAP.least);
});

test('a focus takes its share up to its own cap, and what it cannot take stays with the stat that earned it', () => {
  const op = pro(16, { focus: ['combat'] });
  const learned = {};
  gainXp(op, [op], 'stealth', 4, 1, 1, learned);
  assert.ok(Math.abs(learned.combat - 4 * FOCUS.divert) < 1e-9);
  gainXp(op, [op], 'combat', 10, 1, 1, learned);
  assert.ok(Math.abs(learned.combat - JOB_CAP.least * JOB_CAP.focus) < 1e-9);
  gainXp(op, [op], 'stealth', 4, 1, 1, learned);
  assert.ok(Math.abs(learned.combat - JOB_CAP.least * JOB_CAP.focus) < 1e-9);
  assert.ok(Math.abs(learned.stealth - (4 * (1 - FOCUS.divert) + 4)) < 1e-9);
});

test('a quiet day away holds to a share of the cap; a trip fight has the whole of it, less what the fight taught', () => {
  const s = createNewGame({ seed: 3 }); const op = pro(16); s.crew.push(op);
  growAway(s, op, [op], 'combat', 8, 1, [], 'a trip');
  const day = Math.round(JOB_CAP.least * JOB_CAP.day * 100) / 100;
  assert.equal(op.progress.combat, day);
  growAway(s, op, [op], 'combat', 8, 1, [], 'a trip', { combat: 1.5 });
  assert.ok(Math.abs(op.progress.combat - (day + JOB_CAP.least - 1.5)) < 0.02);
  growAway(s, op, [op], 'medical', 1, 1, [], 'a trip');
  assert.equal(op.progress.medical, 1, 'a weak stat learns the whole of a day');
});

test('pulling out teaches half the craft of a finished job, once the job had taught them something', () => {
  const out = { crisis: (choices) => choices.find(isExit), critical: () => 'extract', pending: (o) => (o.includes('keep') ? 'keep' : 'out') };
  let checked = 0;
  for (let seed = 1; seed <= 12 && checked < 3; seed++) {
    let s = createNewGame({ seed }); s.crew.push(makeRookie({ role: 'medic' }));
    s = toCrisis(M.startMission(s, s.jobs[0].id, ['rookie', 'teo'], 'stealth'));
    if (!M.describeCrisis(s)) continue;
    const kid = s.crew.find((o) => o.id === 'rookie');
    for (const taught of [false, true]) {
      const from = structuredClone(s);
      from.activeMission.learned = taught ? { rookie: { cool: 1 } } : {};
      const done = playMission(from, out).state;
      if (!done.activeMission.aborted || (!taught && done.activeMission.learned.rookie)) continue;
      const gain = (done.activeMission.learned.rookie?.medical ?? 0) - (from.activeMission.learned.rookie?.medical ?? 0);
      assert.equal(gain, taught ? XP.craftOut : 0, `seed ${seed}, taught ${taught}, from ${kid.stats.medical}`);
      checked += 1;
    }
  }
  assert.ok(checked >= 3, `checked ${checked}`);
});

test('a save from before keeps every stat and all banked progress, and a job already out starts counting from nothing', async () => {
  let s = createNewGame({ seed: 5 });
  Object.assign(s.crew[0].stats, { combat: 19 }); s.crew[0].progress = { combat: 41.5 };
  const [stats, progress] = [structuredClone(s.crew[0].stats), { combat: 41.5 }];
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
  delete s.activeMission.learned; s.version = 159;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.crew[0].stats, stats); assert.deepEqual(loaded.crew[0].progress, progress);
  assert.deepEqual(loaded.activeMission.learned, {});
});

test('a journey holds to the cap every day, fights included, in a district and aboard the Lucky Tide', () => {
  for (const where of [{ district: 'docks' }, { district: 'silt', place: 'luckyTide' }]) {
    let s = createNewGame({ seed: 7, startCrew: 'fresh' });
    s.siltProgress = 'open';
    const ids = s.crew.slice(0, 3).map((o) => o.id);
    for (const op of s.crew) { op.age = 28; op.tier = 'pro'; op.traits = []; op.focus = []; op.progress = {}; for (const k of Object.keys(op.stats)) { op.stats[k] = 16; op.potential[k] = 20; } }
    s = sendExpedition(s, { goal: 'cash', crewIds: ids, callIn: 'never', ...where });
    assert.equal(expeditionsOut(s).length, 1, 'they set out');
    let most = 0;
    for (let d = 0; d < 9 && expeditionsOut(s).length; d++) {
      const before = new Map(s.crew.map((o) => [o.id, { ...o.progress }]));
      s = advanceDay(s);
      for (const op of s.crew.filter((o) => ids.includes(o.id))) for (const k of Object.keys(op.progress)) most = Math.max(most, op.progress[k] - (before.get(op.id)[k] ?? 0));
    }
    assert.ok(Math.abs(most - JOB_CAP.least) < 0.02, `${where.place ?? where.district}: the most a stat banked in a day was ${most}`);
  }
});

test('a save from main at v160 (the Lucky Tide) opens, and keeps what has been found aboard', async () => {
  let s = createNewGame({ seed: 5 });
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
  s.luckyTide = { ...s.luckyTide, found: { '2,1': 'x|4' } };
  delete s.activeMission.learned; s.version = 160;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.luckyTide.found, { '2,1': 'x|4' });
  assert.deepEqual(loaded.activeMission.learned, {});
});
