// Call me to watch fights (2026-12-14, save v129; DESIGN.md "Call me to watch fights"; core/away.js fight call). Run with: npm test
//
// A crew sent away with watchFights calls when a fight starts. The call never stops the clock: Watch the fight puts it on screen,
// Let them fight it plays it on their orders exactly as a crew that never called (same seed, same result), and a call nobody answers
// is fought on their own the next day. The death rule holds either way.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { sendOff, needsPlayer, autoStep, fightCallDue } from '../src/core/autorun.js';
import { takeCall, letThemFight, letThemRun, canLetRun, fightCallOpen } from '../src/core/away.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { upcoming } from '../src/core/upcoming.js';
import { closeMission, currentStep, resolvePending, resolveCritical, describePending, chooseOption, crisisOdds } from '../src/core/mission.js';
import { handOffFight } from '../src/core/runbattle.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const JOB = 'warehouse';

function sent(seed, watchFights) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, JOB);
  return sendOff(s, s.jobs[0].id, s.crew.slice(0, 4).map((o) => o.id), 'loud', 'steady', { callIn: 'risky', watchFights });
}

const openCall = (s) => s.inbox.find((m) => m.kind === 'callin' && !m.resolved);

/** Days pass until the crew calls or is back. */
function untilCall(s, most = 8) {
  for (let d = 0; d < most && !openCall(s) && s.awayJobs.length; d++) s = advanceDay(s);
  return s;
}

/** A seed whose crew calls about a fight (a loud run meets guards; most seeds do). */
function fightSeed(from = 1) {
  for (let seed = from; seed < from + 60; seed++) {
    const s = untilCall(sent(seed, true));
    if (openCall(s)?.payload?.fight) return { seed, s };
  }
  throw new Error('no seed called about a fight');
}

/** Play days out with no call answered by hand except as `answer` says; returns the state once the crew is home. */
function playOut(s, answer) {
  for (let day = 0; day < 20 && ((s.awayJobs ?? []).length || s.activeMission); day++) {
    for (let g = 0; g < 400 && s.activeMission; g++) {
      if (s.activeMission.done) { s = closeMission(s); break; }
      if (canLetRun(s)) { s = letThemRun(s); break; }
      if (!needsPlayer(s)) { s = autoStep(s); continue; }
      const am = s.activeMission;
      if (am.critical) s = resolveCritical(s, 'extract');
      else if (am.pending) { const v = describePending(s); s = resolvePending(s, (v.choices.find((c) => c.exit) ?? v.choices.find((c) => !c.push) ?? v.choices[0]).id); }
      else if (currentStep(am)?.type === 'battle') s = handOffFight(s);
      else if (currentStep(am)?.type === 'crisis') { // the careful way, as tests/away.test.js answers
        const odds = crisisOdds(s);
        const pick = odds.filter((o) => !o.exit).sort((a, b) => b.chance - a.chance)[0];
        s = chooseOption(s, (pick && pick.chance >= 0.5 ? pick : odds.find((o) => o.exit) ?? pick).choice.id);
      } else s = autoStep(s);
    }
    const call = openCall(s);
    if (call) { s = answer(s, call); if (s.activeMission || openCall(s) !== call) continue; }
    s = advanceDay(s);
  }
  return s;
}

/** What a finished job left: money, the report's lines, the crew's wounds. */
const outcome = (s) => ({
  cash: s.cash, heat: s.heat,
  report: s.inbox.find((m) => m.type === 'report')?.timeline?.steps,
  crew: s.crew.map((o) => [o.id, o.condition.injury, o.condition.injuryDays]),
});

test('a crew sent to call about fights calls when one starts, and the call never stops the clock', () => {
  const { s } = fightSeed();
  const call = openCall(s);
  assert.equal(call.payload.fight, true);
  assert.equal(call.blocking, false, 'watching is optional: the call does not block');
  assert.equal(isBlocked(s), false);
  assert.ok(fightCallOpen(s, call.payload.jobId));
  const j = s.awayJobs[0];
  assert.ok(fightCallDue(j.mission));
  for (const id of j.mission.crewIds) assert.ok(s.crew.find((o) => o.id === id).condition.awayUntil > s.day, 'the crew stays out while the call is open');
});

test('a crew sent without it never calls about a fight', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let s = sent(seed, false);
    for (let d = 0; d < 8 && s.awayJobs.length; d++) {
      assert.ok(!s.inbox.some((m) => m.payload?.fight), `seed ${seed}`);
      const call = openCall(s);
      if (call) break;
      s = advanceDay(s);
    }
  }
});

test('let them fight it plays exactly as a crew that never called', () => {
  let checked = 0;
  for (let from = 1; checked < 5 && from < 200; ) {
    const { seed } = fightSeed(from);
    from = seed + 1;
    const letGo = playOut(sent(seed, true), (s, call) => (call.payload.fight ? letThemFight(s, call.payload.jobId) : takeCall(s, call.payload.jobId)));
    const never = playOut(sent(seed, false), (s, call) => takeCall(s, call.payload.jobId));
    assert.ok(outcome(letGo).report?.length, `seed ${seed}: the job finished and reported`);
    assert.ok(letGo.inbox.some((m) => m.payload?.fight), `seed ${seed}: it did call about a fight`);
    assert.deepEqual(outcome(letGo), outcome(never), `seed ${seed}`);
    checked++;
  }
  assert.equal(checked, 5);
});

test('a fight call nobody answers is fought on their own the next day', () => {
  const { s } = fightSeed();
  const jobId = openCall(s).payload.jobId;
  const next = advanceDay(s);
  assert.ok(!next.inbox.some((m) => m.payload?.fight && m.payload.jobId === jobId && !m.resolved && m.day === s.day), 'the old call is closed');
  const j = (next.awayJobs ?? []).find((x) => x.mission.jobId === jobId);
  if (j) assert.ok(j.mission.battle?.asked || !j.mission.battle, 'the fight was theirs');
});

test('watch the fight: it waits for your orders, and the job is theirs again after it', () => {
  const { s } = fightSeed();
  const taken = takeCall(s, openCall(s).payload.jobId);
  const am = taken.activeMission;
  assert.equal(currentStep(am).type, 'battle');
  assert.equal(am.battle.watch, true);
  assert.ok(needsPlayer(taken), 'the fight waits for orders');
  assert.ok(!fightCallDue(am), 'and does not call again');
  // A careful player hands it to the crew (Auto fight) and lets them carry on: nobody dies on steady.
  const done = playOut(taken, (x, call) => takeCall(x, call.payload.jobId));
  assert.ok(!done.activeMission && !(done.awayJobs ?? []).length, 'the job finished');
  assert.ok(!done.crew.some((o) => o.condition.dead), 'nobody died');
});

test('no death on steady whether the fights are watched (on auto), let go or left unanswered', () => {
  for (let seed = 1; seed <= 30; seed++) {
    for (const answer of [
      (s, call) => takeCall(s, call.payload.jobId),
      (s, call) => (call.payload.fight ? letThemFight(s, call.payload.jobId) : takeCall(s, call.payload.jobId)),
      (s, call) => (call.payload.fight ? advanceDay(s) : takeCall(s, call.payload.jobId)),
    ]) {
      const done = playOut(sent(seed, true), answer);
      const report = done.inbox.find((m) => m.type === 'report');
      assert.ok(report, `seed ${seed}: the job finished`);
      assert.deepEqual(report.timeline?.deaths ?? [], [], `seed ${seed}`);
      assert.ok(!(done.memorial ?? []).length, `seed ${seed}: nobody on the Wall`);
    }
  }
});

test('a v128 save: crews already out keep fighting on their own', async () => {
  const { s } = fightSeed();
  const old = structuredClone(s);
  old.version = 128;
  delete old.awayJobs[0].mission.watchFights;
  const blob = { text: async () => JSON.stringify(old) };
  const loaded = await importSave(blob);
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.awayJobs[0].mission.watchFights, false);
});

test('a crew held on a fight call on its last day is never promised for tomorrow: it is free the day the call is answered (#402)', () => {
  let held = 0;
  for (let seed = 1; seed <= 10; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = [];
    addOffer(s, 'clinic'); // the job in the report: two runners, and the fight comes on its last day
    s = untilCall(sendOff(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'loud', 'steady', { callIn: 'risky', watchFights: true }));
    const job = s.awayJobs[0];
    if (!openCall(s)?.payload?.fight || job.returnDay > s.day) continue;
    held += 1;
    const ids = job.mission.crewIds;
    const names = ids.map((id) => s.crew.find((o) => o.id === id).handle);
    assert.ok(ids.every((id) => s.crew.find((o) => o.id === id).condition.awayUntil === s.day + 1), 'held out until the call is answered');
    assert.deepEqual(upcoming(s).filter((i) => i.kind === 'back' && names.includes(i.name)), [], `seed ${seed}`);
    const after = letThemFight(s, job.mission.jobId);
    if (after.awayJobs.length) continue; // it called again
    for (const id of ids) {
      const op = after.crew.find((o) => o.id === id);
      if (op && !op.condition.missing) assert.ok(op.condition.awayUntil <= after.day, 'home the same day');
    }
  }
  assert.ok(held, 'some crew called on its last day');
});
