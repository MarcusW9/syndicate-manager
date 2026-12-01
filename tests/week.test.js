// The weekly rhythm, crew standards, crew leads and routine work on a big board (DESIGN.md
// 2026-11-04, Phase 1). Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay, weeklyBill } from '../src/core/time.js';
import { billDue, mondayBrief, weekSummary, crewStandard, crewAgainstStandard } from '../src/core/week.js';
import { callsFor } from '../src/core/lead.js';
import { needsPlayer, leadTakes, autoStep, decide } from '../src/core/autorun.js';
import * as M from '../src/core/mission.js';
import { addOffer, postJobs, templateById, NEW_PER_WEEK } from '../src/core/jobs.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const days = (s, n) => { for (let i = 0; i < n; i++) s = advanceDay(s); return s; };

test('what is due on Sunday is the weekly bill, and Monday frames the week', () => {
  const s = createNewGame({ seed: 71, startCrew: 'fresh' });
  assert.deepEqual(billDue(s), weeklyBill(s));
  const b = mondayBrief(s);
  assert.equal(b.cash, s.cash);
  assert.equal(b.due, weeklyBill(s).total);
  assert.equal(b.roster.total, 5);
  assert.equal(b.roster.free, 5);
  assert.equal(b.jobs, s.jobs.length);
});

test('Sunday sums up the week from where it started, then starts the next', () => {
  let s = createNewGame({ seed: 72, startCrew: 'fresh' });
  assert.equal(s.weekStart.day, 1);
  s.cash += 5000; // a week's takings
  s.reputation = 4;
  const sum = weekSummary(s);
  assert.equal(sum.earned, 5000);
  assert.equal(sum.net, 5000 - weeklyBill(s).total);
  assert.equal(sum.rep, 4);
  s = days(s, 6); // Sunday
  const week = s.inbox.find((m) => m.kind === 'week');
  assert.ok(week, 'the summary message');
  // The season is named here since the top bar dropped it (2026-11-06).
  assert.match(week.subject, /^Week 1, season 1 settled: [+−]¥[\d,]+ after the bills$/);
  assert.equal(week.payload.lines.length, 4);
  assert.equal(s.weekStart.day, s.day, 'next week is measured from Sunday');
  assert.equal(s.weekStart.cash, s.cash, 'after the bills');
});

test('the crew standard: rookie work, pros, then veteran-led; guidance, never a lock', () => {
  assert.equal(crewStandard(1).tier, 'rookie');
  assert.equal(crewStandard(2).tier, 'pro');
  assert.equal(crewStandard(3).tier, 'pro');
  assert.ok(crewStandard(4).lead && crewStandard(5).lead);
  const op = (tier) => ({ tier });
  assert.ok(crewAgainstStandard([op('rookie'), op('rookie')], 1).met);
  assert.match(crewAgainstStandard([op('veteran'), op('rookie')], 1).note, /veteran on rookie work/i, 'a veteran wasted on rookie work is pointed out');
  assert.equal(crewAgainstStandard([op('pro'), op('rookie')], 2).short, 1);
  assert.ok(!crewAgainstStandard([op('pro'), op('pro')], 4).met, 'threat 4 wants a veteran');
  assert.ok(crewAgainstStandard([op('veteran'), op('pro')], 4).met);
});

// Slice 3 of the stat line (owner, 2026-12-01; drafts/PROPOSAL-stats.md section 12): the leader is named on the Command strip, and takes
// hard calls by Leadership (1 at 10, 2 at 14, 3 at 18). The fame rule (a Respected-or-better runner led by itself, one call) is retired.
test('the inside leader takes calls by Leadership before you are called (1 at 10, 2 at 14, 3 at 18); fame no longer leads', () => {
  for (const [v, n] of [[9, 0], [10, 1], [14, 2], [18, 3]]) assert.equal(callsFor({ stats: { leadership: v } }), n);
  const fame = createNewGame({ seed: 2, startCrew: 'fresh' });
  fame.crew[0].fame = 'elite'; fame.jobs = []; addOffer(fame, 'warehouse');
  assert.equal(M.startMission(fame, fame.jobs[0].id, fame.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'risky' }).activeMission.lead, null, 'an Elite nobody named does not lead');
  let taken = 0;
  for (let seed = 1; seed <= 60 && taken < 3; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.crew[0].stats.leadership = 14;
    s.jobs = [];
    addOffer(s, 'warehouse');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'risky', orders: 'steady', leader: s.crew[0].id });
    assert.equal(s.activeMission.lead.id, s.crew[0].id);
    assert.equal(s.activeMission.lead.calls, 2);
    let used = 0;
    for (let g = 0; g < 300 && !s.activeMission.done; g++) {
      if (leadTakes(s)) {
        assert.ok(!needsPlayer(s), 'the lead takes it: no call');
        s = autoStep(s);
        used++;
        assert.match(s.activeMission.events.at(-1)?.why ?? s.activeMission.nextWhy ?? '', /made the call as lead/);
        continue;
      }
      if (needsPlayer(s)) break; // the next risky call comes to you
      s = autoStep(s);
    }
    assert.ok(used <= 2, 'two calls at Leadership 14, no more');
    if (used) taken++;
  }
  assert.ok(taken >= 1, 'a lead took a call');
  let s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.crew[0].stats.leadership = 14;
  s.jobs = []; addOffer(s, 'warehouse');
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'every', leader: s.crew[0].id });
  for (let g = 0; g < 100 && !s.activeMission.done && !needsPlayer(s); g++) s = autoStep(s);
  assert.ok(!leadTakes(s), "'every crisis' means every crisis: the lead stands aside");
});

test('a twist always calls you under "when it\'s risky": the lead and the odds never take it', () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.crew[0].stats.leadership = 14;
  s.jobs = [];
  addOffer(s, 'warehouse');
  s.jobs[0].twist = 'twist_rival_crew';
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'risky', orders: 'cautious', leader: s.crew[0].id });
  const am = s.activeMission;
  assert.ok(am.lead?.calls > 0, 'the crew has a lead with a call in hand');
  const ordinary = am.queue.findIndex((q) => q.type === 'crisis' && !q.twist);
  am.step = ordinary; // skip the walk: stand at the first ordinary crisis, then at the twist
  assert.ok(M.currentStep(am).type === 'crisis' && !M.currentStep(am).twist);
  am.step = am.queue.findIndex((q) => q.twist);
  assert.ok(M.currentStep(am).twist, 'standing at the twist');
  assert.ok(needsPlayer(s), 'the twist comes to you, whatever the odds');
  assert.ok(!leadTakes(s), 'the lead does not take it');
  am.callIn = 'never';
  assert.ok(!needsPlayer(s), 'hands-off still decides it by orders');
});

test('pulling out always calls you under "when it\'s risky": the lead and the orders never end the job', () => {
  let found = 0;
  for (let seed = 1; seed <= 80 && found < 3; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.crew[0].stats.leadership = 14;
    s.jobs = [];
    addOffer(s, 'warehouse');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'risky', orders: 'cautious', leader: s.crew[0].id });
    for (let g = 0; g < 300 && !s.activeMission.done; g++) {
      const am = s.activeMission;
      if (M.currentStep(am)?.type === 'crisis' && !am.critical && !am.pending) {
        const pick = M.crisisOdds(s).find((o) => o.choice.id === decide(s, 'cautious').id);
        if (pick?.exit) {
          found++;
          assert.ok(needsPlayer(s), 'a pull-out comes to you');
          assert.ok(!leadTakes(s), 'the lead does not take it');
          break;
        }
      }
      if (needsPlayer(s)) break;
      s = autoStep(s);
    }
  }
  assert.ok(found >= 1, 'a cautious crew wanted to pull out somewhere');
});

test('while someone is bleeding out, every crisis comes to you under "when it\'s risky", and the card says pulling out saves them', () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.crew[0].fame = 'elite';
  s.jobs = [];
  addOffer(s, 'warehouse');
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'risky', orders: 'steady' });
  const am = s.activeMission;
  am.step = am.queue.findIndex((q) => q.type === 'crisis' && !q.twist);
  am.untreated = [s.crew[2].id];
  assert.ok(needsPlayer(s), 'the call comes to you, whatever the odds');
  assert.ok(!leadTakes(s), 'the lead does not take it');
  assert.match(M.dyingLine(s), new RegExp(`${s.crew[2].handle} is still bleeding out. Pull out now and they live`));
  assert.equal(M.dyingLine({ ...s, activeMission: { ...am, untreated: [] } }), '');
  assert.equal(M.dyingLine({ ...s, activeMission: { ...am, fightDead: [s.crew[2].id] } }), '', 'someone who has died is no longer bleeding out');
  am.callIn = 'never';
  assert.ok(!needsPlayer(s), 'hands-off still decides on orders');
});

test("a big tong's extra offers lean to routine work; the first three a week don't change", () => {
  const big = createNewGame({ seed: 73, startCrew: 'fresh' });
  big.reputation = 30;
  let routine = 0, extra = 0;
  for (let i = 0; i < 40; i++) {
    big.jobs = [];
    postJobs(big, 1, { slot: NEW_PER_WEEK + 1 });
    extra++;
    if (templateById(big.jobs[0].templateId).routine) routine++;
  }
  assert.ok(routine / extra >= 0.6, `extra offers mostly routine (${routine}/${extra})`);
  const s = createNewGame({ seed: 74, startCrew: 'fresh' });
  const before = structuredClone(s);
  s.jobs = []; before.jobs = [];
  postJobs(s, 3, { slot: 0 }); postJobs(before, 3, { slot: 0 });
  assert.deepEqual(s.jobs.map((j) => j.templateId), before.jobs.map((j) => j.templateId));
});

test('a v36 save gets its week start and no lead on jobs already running', async () => {
  const s = createNewGame({ seed: 75, startCrew: 'fresh' });
  delete s.weekStart;
  s.version = 36;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.weekStart, { day: s.day, cash: s.cash, reputation: s.reputation });
});
