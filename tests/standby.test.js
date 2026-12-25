// Wheels and standby (PLAN-CORE-LOOP.md, slice 3): Wheels takes every piloting roll from the van;
// standby waits at the van until called in at max alert (they join; the alert stays) or to rescue
// someone badly hurt (they take their place). The death rule and the exits still hold.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { crewRoll } from '../src/core/crew.js';
import { autoStep, autoRun, sendOff } from '../src/core/autorun.js';
import { ordersDecision, ALERT_MAX } from '../src/core/incidents.js';
import { APPROACHES } from '../src/data/approaches.js';
import { MISSIONS } from '../src/data/missions.js';
import { pinToEngine1 } from './engine1.js';
pinToEngine1(...MISSIONS.filter((m) => m.rookie).map((m) => m.id), 'courier'); // these tests are of engine 1's rules (tests/engine1.js)
import { playMission, toCrisis, randomPolicy, carefulPolicy, arm } from './play.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const APPROACH_IDS = Object.keys(APPROACHES);

/** A fresh game with one offer; n inside, then (optionally) Wheels and standby from the rest. */
function begin(seed, templateId, approach = 'stealth', { n, wheels = false, standby = false, opts = {} } = {}) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  const size = n ?? templateById(templateId).crewSize;
  const rest = s.crew.slice(size);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), approach, {
    ...opts, wheels: wheels ? rest[0].id : null, standby: standby ? rest[wheels ? 1 : 0].id : null,
  });
}

/** Step a run on its own until it stops for a decision of this kind (or ends). Other decisions
 * are taken without spending standby (carry on; go loud), so it's still there for this one. */
function toPending(s, kind, { clear = false } = {}) {
  for (let g = 0; g < 160 && !s.activeMission.done; g++) {
    const p = s.activeMission.pending;
    if (p?.kind === kind) return s;
    if (p) { s = M.resolvePending(s, p.kind === 'injury' ? 'keep' : p.kind === 'alert' ? 'loud' : p.kind === 'standoff' ? 'press' : clear && p.kind === 'door' && M.describePending(s).choices.some((c) => c.id === 'clear') ? 'clear' : 'out'); continue; }
    if (s.activeMission.critical) return s;
    const next = autoStep(s, { force: true });
    if (next === s) return s;
    s = next;
  }
  return s;
}

test('Wheels and standby are crew of your own, one place each', () => {
  const s = createNewGame({ seed: 4, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, 'courier');
  const [a, b, c, d] = s.crew.map((o) => o.id);
  arm(s, c, 'rifle');
  const job = s.jobs[0].id;
  assert.notEqual(M.startMission(s, job, [a, b], 'stealth', { wheels: c, standby: d }), s, 'a full squad starts');
  assert.equal(M.startMission(s, job, [a, b], 'stealth', { wheels: a }), s, 'not inside and in the van');
  // One seat in the van (2026-12-04): the same person drives and stands by.
  const van = M.startMission(s, job, [a, b], 'stealth', { van: c });
  assert.notEqual(van, s, 'one person in the van');
  assert.equal(van.activeMission.wheels, c);
  assert.equal(van.activeMission.standby.id, c);
  assert.notEqual(M.startMission(s, job, [a, b], 'stealth', { wheels: c, standby: c }), s, 'the same seat, named twice');
  assert.equal(M.startMission(s, job, [a, b], 'stealth', { van: a }), s, 'not inside and in the van');
  assert.equal(M.startMission(s, job, [a, b], 'stealth', { overwatch: { id: c, kit: 'rifle' }, standby: c }), s, 'not overwatch and standby');
  assert.equal(M.startMission(s, job, [a, b], 'stealth', { wheels: 'nobody' }), s, 'someone real');
});

test('Wheels takes a piloting roll from the van when that beats the team, and the read says so (2026-12-04)', () => {
  let checked = 0, van = 0, team = 0;
  for (let seed = 1; seed <= 60 && checked < 10; seed++) {
    let s = begin(seed, 'courier', APPROACH_IDS[seed % 4], { wheels: true });
    s = toCrisis(s);
    const odds = M.crisisOdds(s) ?? [];
    for (const o of odds.filter((x) => x.roller && x.choice.stat === 'piloting')) {
      if (o.roller.op.id === s.activeMission.wheels) {
        assert.ok(o.roller.notes.includes('Wheels'), 'the note says who');
        assert.ok(!o.roller.notes.some((n) => /short-handed|backs up/.test(n)), 'alone at the wheel: no backup, no short-handed');
        van++;
      } else {
        // The team kept the roll: only because it beat the one in the van.
        const w = s.crew.find((x) => x.id === s.activeMission.wheels);
        // As mission.js rollerFor rolls the van (never Lone Wolf), with the job's alert and its rolls so far: Redliner and Perfectionist
        // (2026-12-10) read the alert, First Through the Door and Slow Starter (2026-12-11) which roll of the job this is for the driver.
        const rolled = s.activeMission.events.filter((e) => e.kind === 'roll' && e.actor).map((e) => e.actor.id);
        const alone = crewRoll([w], 'piloting', { wheel: true, approach: s.activeMission.approach, alert: s.activeMission.alert ?? 0, job: { rolled } });
        assert.ok(o.roller.value > alone.value, `seed ${seed}: the team (${o.roller.value}) out-drives the van (${alone.value})`);
        team++;
      }
      checked++;
    }
  }
  assert.ok(checked >= 3, `saw ${checked} piloting choices`);
  assert.ok(van >= 1, `the van drove ${van} times`);
});

test('standby at max alert: they join the team, the alert stays up, and the next call has no standby', () => {
  let seen = 0;
  for (let seed = 1; seed <= 400 && seen < 6; seed++) {
    let s = toPending(begin(seed, 'courier', APPROACH_IDS[seed % 4], { n: 1, standby: true }), 'alert');
    if (s.activeMission.pending?.kind !== 'alert') continue;
    const view = M.describePending(s);
    assert.ok(view.choices.some((c) => c.id === 'standby'), 'standby is offered');
    assert.ok(view.choices.some((c) => c.exit), 'and an exit');
    const sb = s.activeMission.standby.id;
    s = M.resolvePending(s, 'standby');
    const am = s.activeMission;
    assert.ok(am.crewIds.includes(sb), 'standby is inside now');
    assert.equal(am.alert, ALERT_MAX, 'the alert stays up');
    assert.equal(am.standby.used, true);
    assert.equal(am.pending, null);
    s = toPending(s, 'alert');
    if (s.activeMission.pending?.kind === 'alert') assert.ok(!M.describePending(s).choices.some((c) => c.id === 'standby'), 'standby only once');
    seen++;
  }
  assert.ok(seen >= 3, `saw ${seen}`);
});

test('a rescue: standby gets the wounded out and takes their place', () => {
  let seen = 0;
  // Out of the job after a fight, or down in one (slice 6): standby can go in either way. After a fight that is someone who went down and
  // was dragged clear (since 2026-12-25 a runner still standing at its end stays on the job), so those runs are engine 2's.
  for (let seed = 1; seed <= 800 && seen < 5; seed++) {
    const kind = seed % 2 ? 'door' : 'injury';
    let s = toPending(begin(seed, kind === 'door' ? 'courier' : 'data_pull', APPROACH_IDS[(seed >> 1) % 4], { n: kind === 'door' ? 2 : 3, standby: true }), kind, { clear: true });
    if (s.activeMission.pending?.kind !== kind) continue;
    const patient = s.activeMission.pending.opId;
    assert.ok(M.describePending(s).choices.some((c) => c.id === 'rescue'));
    const sb = s.activeMission.standby.id;
    s = M.resolvePending(s, 'rescue');
    const am = s.activeMission;
    assert.ok(am.crewIds.includes(sb));
    assert.ok(am.out.includes(patient), 'the wounded sit the rest out');
    const ev = am.events.findLast((e) => e.kind === 'decision');
    assert.equal(ev.rescued.id, patient);
    seen++;
  }
  assert.ok(seen >= 2, `saw ${seen}`);
});

test('once standby is in, a failed save gets a second try from them, never more', () => {
  let second = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const s = begin(seed, 'courier', 'loud', { n: 2, standby: true });
    // Committed: on Steady orders a lost fight ends the job before standby meets another incident (slice 6).
    const am = autoRun(s, 'committed').activeMission;
    const ev = am.events;
    for (let i = 0; i < ev.length; i++) {
      if (ev[i].kind !== 'save' || ev[i].via !== 'standby') continue;
      second++;
      const prev = ev[i - 1];
      assert.ok(prev.kind === 'roll' || (prev.kind === 'save' && !prev.success), `seed ${seed}: standby tries after a miss or when nobody could`);
      assert.notEqual(ev[i + 1]?.via, 'standby', 'one try');
    }
  }
  assert.ok(second > 0, 'standby saved at least once');
});

test('the orders: Cautious never calls standby; Steady and Committed do while they have one', () => {
  assert.equal(ordersDecision('alert', 'cautious', { standby: true }).id, 'out');
  assert.equal(ordersDecision('injury', 'cautious', { standby: true }).id, 'out');
  for (const o of ['steady', 'committed']) {
    assert.equal(ordersDecision('alert', o, { standby: true }).id, 'standby');
    assert.equal(ordersDecision('injury', o, { standby: true }).id, 'rescue');
  }
  assert.equal(ordersDecision('alert', 'committed', { standby: false }).id, 'loud');
  assert.equal(ordersDecision('injury', 'steady', { standby: false }).id, 'keep');
});

test('nobody dies without "push on", and every exit brings everyone home, with Wheels and standby', () => {
  const rookieJobs = MISSIONS.filter((m) => m.rookie).map((m) => m.id);
  for (let seed = 1; seed <= 1500; seed++) {
    const s = begin(seed, seed % 3 ? rookieJobs[seed % rookieJobs.length] : 'courier', APPROACH_IDS[seed % 4], { n: 1 + (seed % 2), wheels: seed % 2 === 0, standby: true });
    const policy = { ...randomPolicy(seed), critical: (o) => (o.includes('extract') ? 'extract' : o[0]) };
    const { state, pushed } = playMission(s, policy);
    if (!pushed) assert.deepEqual(state.activeMission.result.deaths, [], `seed ${seed}`);
    if (state.activeMission.aborted) assert.deepEqual(state.activeMission.result.deaths, [], `seed ${seed}: exits save everyone`);
  }
});

test('the spotted penalty goes once the alert is maxed: nothing left to hide', () => {
  const s = createNewGame({ seed: 9, startCrew: 'fresh' });
  const crew = s.crew.slice(0, 4);
  for (const op of crew) op.traits = []; // the spotted rule alone: a Quiet Company never counts, and born traits that read the alert would move both numbers
  const low = crewRoll(crew, 'stealth', { approach: 'stealth', recommended: 2, alert: 0 });
  const max = crewRoll(crew, 'stealth', { approach: 'stealth', recommended: 2, alert: ALERT_MAX });
  assert.ok(low.notes.some((n) => /inside −/.test(n)));
  assert.ok(!max.notes.some((n) => /inside −/.test(n)));
  assert.equal(max.value, low.value + 2);
});

test('Wheels and standby are on the job: away on a hands-off run, tired and in the history after', () => {
  const s = createNewGame({ seed: 6, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, 'courier');
  const [a, b, c, d] = s.crew.map((o) => o.id);
  const away = sendOff(s, s.jobs[0].id, [a, b], 'stealth', 'steady', { wheels: c, standby: d });
  for (const id of [c, d]) assert.ok(away.crew.find((o) => o.id === id).condition.awayUntil > s.day, `${id} is away`);
  const live = playMission(M.startMission(s, s.jobs[0].id, [a, b], 'stealth', { wheels: c, standby: d }), carefulPolicy).state;
  for (const id of [c, d]) {
    const op = live.crew.find((o) => o.id === id);
    assert.ok(op.condition.fatigue > s.crew.find((o) => o.id === id).condition.fatigue, `${id} is tired`);
    assert.ok(op.history.some((h) => /Data Courier Run/.test(h))); // a milestone line may follow it
  }
});

test('a v21 save upgrades: a job in progress gets no Wheels or standby, and finishes', async () => {
  let s = structuredClone(begin(12, 'courier', 'tech'));
  delete s.activeMission.wheels;
  delete s.activeMission.standby;
  s.version = 21;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.wheels, null);
  assert.equal(loaded.activeMission.standby, null);
  assert.equal(playMission(loaded, carefulPolicy).state.activeMission.done, true);
});
