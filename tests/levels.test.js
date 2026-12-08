// Runner levels, step 2 (drafts/PLAN-levels.md; core/levels.js; save v108). The promises: every kind of work adds experience
// (main jobs, side work, trips, posts); age, mentoring and the Trainer don't change it (the level counts work, not youth);
// freelancers have no level; the curve puts level 2 near four careful main jobs and level 10 near 45 to 50; and a save from
// before levels seeds each runner from the jobs they've done with the crew.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { resolveDecision } from '../src/core/decisions.js';
import { availability } from '../src/core/crew.js';
import { gainXp, primaryStat } from '../src/core/development.js';
import { levelOf, levelProgress, xpForLevel, seedXp } from '../src/core/levels.js';
import { LEVELS } from '../src/data/builds.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { takeContract, contractsOf, postsOut } from '../src/core/contracts.js';
import { refreshSideBoard, sendOnSideTask, sideTasksOut } from '../src/core/sidetasks.js';
import { GOALS } from '../src/data/expeditions.js';
import { developRookie, makeRookie } from './develop-sim.js';

const { importSave } = await import('../src/save/save.js');
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const free = (s) => s.crew.filter((o) => availability(s, o).ok);
const xpOf = (s, id) => s.crew.find((o) => o.id === id)?.xp ?? 0;
const answerAll = (s) => {
  for (let m = s.inbox.find((x) => (x.kind === 'expedition' || x.kind === 'contract') && !x.resolved); m;
    m = s.inbox.find((x) => (x.kind === 'expedition' || x.kind === 'contract') && !x.resolved)) s = resolveDecision(s, m.id, 'give');
  return s;
};

test('the curve: level 1 at nothing, each level dearer than the last, level 2 near four jobs and level 10 near 45 to 50', () => {
  assert.equal(xpForLevel(1), 0);
  assert.equal(levelOf({ xp: 0 }), 1);
  let last = 0;
  for (let l = 2; l <= LEVELS.max; l++) {
    const cost = xpForLevel(l) - xpForLevel(l - 1);
    assert.ok(cost > last, `level ${l} costs more than level ${l - 1}`);
    last = cost;
    assert.equal(levelOf({ xp: xpForLevel(l) }), l, `exactly enough reaches level ${l}`);
    assert.equal(levelOf({ xp: xpForLevel(l) - 0.01 }), l - 1, `a hair short stays at ${l - 1}`);
  }
  const jobsTo = (l) => xpForLevel(l) / LEVELS.perJob;
  assert.ok(jobsTo(2) >= 3.5 && jobsTo(2) <= 4.5, `level 2 after ${jobsTo(2)} jobs`);
  assert.ok(jobsTo(10) >= 45 && jobsTo(10) <= 50, `level 10 after ${jobsTo(10)} jobs`);
  assert.equal(levelOf({ xp: 1e6 }), LEVELS.max, 'the curve stops at the top');
  assert.equal(levelOf({ xp: 50, freelance: true }), null, 'freelancers have no level');
  assert.equal(levelProgress({ xp: 1e6 }).share, 1);
  const p = levelProgress({ xp: xpForLevel(3) + (xpForLevel(4) - xpForLevel(3)) / 2 });
  assert.equal(p.level, 3);
  assert.ok(Math.abs(p.share - 0.5) < 1e-9, `halfway to 4: ${p.share}`);
});

test('experience is the raw points: age, mentoring and the Trainer change growth, never the level', () => {
  const young = makeRookie({ age: 19, role: 'infiltrator' });
  const old = makeRookie({ age: 44, role: 'infiltrator' });
  const mentor = { ...makeRookie({ role: 'infiltrator' }), id: 'teo', tier: 'veteran', traits: ['veteran'] };
  gainXp(young, [young, mentor], 'stealth', 6, 0, 1.5);
  gainXp(old, [old], 'stealth', 6, 0, 1);
  assert.equal(young.xp, 6);
  assert.equal(old.xp, 6);
  const hired = { ...makeRookie(), id: 'hire', freelance: true };
  gainXp(hired, [hired], 'stealth', 6, 0);
  assert.equal(hired.xp, 0, 'a freelancer banks none');
});

test('main jobs add experience, about what the curve assumes a careful job is worth', () => {
  const trail = [];
  developRookie(3, { role: 'infiltrator' }, { jobs: 8, onJob: (op) => trail.push(op.xp) });
  assert.equal(trail.length, 8, 'eight jobs played');
  for (let i = 1; i < trail.length; i++) assert.ok(trail[i] > trail[i - 1], `job ${i + 1} added experience`);
  const perJob = trail[7] / 8;
  assert.ok(perJob > LEVELS.perJob * 0.6 && perJob < LEVELS.perJob * 1.6, `${perJob.toFixed(1)} a job, the curve assumes ${LEVELS.perJob}`);
});

test('side work, a trip and a post add experience too', () => {
  let s = fresh(21);
  refreshSideBoard(s);
  const [a, b, c] = free(s);
  const task = s.sideBoard?.[0];
  assert.ok(task, 'a side task on the board');
  s = sendOnSideTask(s, task, [a.id]);
  s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: [b.id] });
  s = takeContract(s, contractsOf(s).offers[0].id, [c.id]);
  assert.ok(sideTasksOut(s).length && expeditionsOut(s).length && postsOut(s).length, 'all three out');
  for (let i = 0; i < GOALS.weapon.days + 9; i++) s = answerAll(advanceDay(s));
  assert.ok(xpOf(s, a.id) > 0, 'side work');
  assert.ok(xpOf(s, b.id) > 0, 'a trip');
  assert.ok(xpOf(s, c.id) > 0, 'a post');
});

test('a v107 save seeds each runner from their jobs with the crew; recruits start at nothing', async () => {
  const s = fresh(31);
  const [vet, mid, kid] = s.crew;
  vet.jobsWithCrew = 48;
  mid.jobsWithCrew = 20;
  kid.jobsWithCrew = 0;
  for (const op of s.crew) delete op.xp;
  mid.xp = 0; // an old migration's prepareOperative leaves 0 behind; the seed still applies
  s.version = 107;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  const by = (id) => loaded.crew.find((o) => o.id === id);
  assert.equal(by(vet.id).xp, 48 * LEVELS.perJob);
  assert.equal(levelOf(by(vet.id)), 10, '48 jobs is past level 10');
  assert.equal(levelOf(by(mid.id)), 5, '20 jobs is level 5');
  assert.equal(levelOf(by(kid.id)), 1);
  for (const r of loaded.recruits ?? []) assert.equal(r.xp, 0, 'a recruit has done no work for us');
  assert.equal(seedXp({ jobsWithCrew: 9, freelance: true }), 0);
  assert.ok(primaryStat(by(vet.id)), 'the runner still reads');
});
