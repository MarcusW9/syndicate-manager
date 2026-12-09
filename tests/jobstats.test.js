// The stat line's slice 4 (2026-12-01; drafts/PROPOSAL-stats.md section 13): the job reads the new stats. Teamwork lends a hand on a job
// roll; breaching charges let a crew take a Demolitions roll (alarm up a step each, the job one heat more, once); Awareness spots a twist
// coming (its rolls a step easier); Judgement softens a failed roll's injury a grade, and a leader's hard calls follow it. Growth and focus.
// The v97 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { crewRoll } from '../src/core/crew.js';
import { leadDecide } from '../src/core/autorun.js';
import { misread, softerInjury } from '../src/core/judgement.js';
import { toggleFocus, focusOf, FOCUS_STATS, JOB_GROWN, JOB_STATS, ageCrew } from '../src/core/development.js';
import { checkJob } from '../src/core/jobcheck.js';
import { PENTHOUSE } from '../src/data/missions/penthouse.js';
import { TEAMWORK, CHARGES, AWARE, JUDGE } from '../src/data/jobStats.js';
import { ALERT_MAX } from '../src/data/incidents.js';
import { makeRng } from '../src/core/rng.js';

const charges = { uid: 'c1', type: 'charges', tier: 'standard' };
const arm = (op) => { op.gear = { ...op.gear, bag: [...(op.gear?.bag ?? []), { item: charges, x: 3, y: 1 }] }; return op; };

/** A fresh run of container409 for these runners, stood at the given queue. */
function runAt(queue, { seed = 1, ids = null, set = () => {} } = {}) {
  let s = createNewGame({ seed });
  set(s);
  s.jobs = []; addOffer(s, 'container409');
  s = M.startMission(s, s.jobs[0].id, ids ?? [s.crew[0].id], 'stealth', { callIn: 'every' });
  Object.assign(s.activeMission, { queue, step: 0, focusOp: s.activeMission.crewIds[0] });
  return s;
}

test('Teamwork: the roller and the best Teamwork beside them work as a pair; their Teamwork together gives +1 from 16 and +2 from 24, never on side work', () => {
  const [a, b, c] = createNewGame({ seed: 1 }).crew;
  for (const o of [a, b, c]) { o.stats.stealth = 5; o.stats.teamwork = 1; o.condition.fatigue = 0; o.condition.injury = 'healthy'; }
  a.stats.stealth = 15; // the roller
  const lent = () => crewRoll([a, b, c], 'stealth', { recommended: 3 });
  const plain = lent().value;
  b.stats.teamwork = 14;
  assert.equal(lent().value, plain, 'a pair of 15: no boost yet');
  assert.equal(lent().helper, null);
  assert.equal(lent().mate.id, b.id, 'but they are the one beside the roller (both practise)');
  a.stats.teamwork = 2;
  assert.equal(lent().value, plain + 1, "the roller's own Teamwork counts: 2 + 14");
  assert.ok(lent().notes.includes(`teamwork with ${b.handle} +1`));
  assert.equal(lent().helper.id, b.id);
  c.stats.teamwork = 22;
  assert.equal(lent().value, plain + 2, 'the best Teamwork beside them is the pair: 2 + 22');
  assert.equal(lent().helper.id, c.id);
  a.stats.teamwork = 1; c.stats.teamwork = 1; b.stats.teamwork = 1;
  a.stats.teamwork = 20;
  assert.equal(lent().value, plain + 1, 'a team player with a poor partner: 20 + 1, +1 only');
  assert.equal(crewRoll([a, b, c], 'stealth', { recommended: 3, job: { side: true } }).value, plain, 'side work: no boost');
  assert.equal(crewRoll([a], 'stealth', { recommended: 1 }).helper, null, 'alone: no pair');
  assert.deepEqual(TEAMWORK.lend.map(([min, n]) => [min, n]), [[24, 2], [16, 1], [0, 0]]);
});

test('Teamwork grows in both of the pair on a crisis roll', () => {
  const q = [{ type: 'crisis', id: 'twist_more_guards' }, { type: 'beat', index: 0 }];
  let s = runAt(q, { ids: ['teo', 'mei'], set: (g) => {
    const [teo, mei] = ['teo', 'mei'].map((id) => g.crew.find((o) => o.id === id));
    teo.stats.stealth = 18; teo.stats.teamwork = 1; mei.stats.stealth = 1; mei.stats.teamwork = 15; mei.progress = { ...mei.progress, teamwork: 0 };
  } });
  assert.equal(M.crisisOdds(s).find((o) => o.choice.id === 'adapt').roller.helper.id, 'mei');
  s = M.chooseOption(s, 'adapt');
  const mei = s.crew.find((o) => o.id === 'mei');
  assert.ok((mei.progress?.teamwork ?? 0) > 0 || mei.stats.teamwork > 15, 'the helper learned Teamwork');
  const teo = s.crew.find((o) => o.id === 'teo');
  assert.ok((teo.progress?.teamwork ?? 0) > 0 || teo.stats.teamwork > 1, 'so did the roller');
});

test('Demolitions: a charge choice needs charges on someone inside; each throw puts the alarm up a step, and the job draws one heat more, once', () => {
  const q = [{ type: 'crisis', id: 'twist_more_guards' }, { type: 'crisis', id: 'twist_more_guards' }, { type: 'beat', index: 0 }];
  const bare = runAt(q);
  const blowBare = M.describeCrisis(bare).choices.find((c) => c.id === 'blow');
  assert.equal(blowBare.available, false);
  assert.match(blowBare.reason, /charges/);
  assert.equal(M.crisisOdds(bare).some((o) => o.choice.id === 'blow'), false, 'the orders never pick it either');
  assert.equal(M.chooseOption(bare, 'blow'), bare);

  let s = runAt(q, { set: (g) => arm(g.crew[0]) });
  const view = M.describeCrisis(s).choices.find((c) => c.id === 'blow');
  assert.equal(view.available, true);
  assert.match(view.cost, new RegExp(`alert goes up by ${CHARGES.alert}`));
  assert.match(view.cost, /heat goes up by \d+ for the job/);
  const heat0 = s.activeMission.extraHeat;
  s = M.chooseOption(s, 'blow');
  const am = s.activeMission;
  assert.equal(am.alert, CHARGES.alert);
  assert.equal(am.blasted, true);
  const failHeat = am.events.at(-1).success ? 0 : 1; // the choice's own failure cost
  assert.equal(am.extraHeat, heat0 + CHARGES.heat + failHeat);
  assert.equal(am.events.at(-1).stat, 'demolitions');
  assert.doesNotMatch(M.describeCrisis(s).choices.find((c) => c.id === 'blow').cost, /heat goes up by \d+ for the job/, 'the heat is once a job');
  const heat1 = am.extraHeat;
  s = M.chooseOption(s, 'blow');
  const fail2 = s.activeMission.events.at(-1).success ? 0 : 1;
  assert.equal(s.activeMission.extraHeat, heat1 + fail2, 'no second job heat');
  assert.equal(s.activeMission.alert, 2 * CHARGES.alert);
});

test('Demolitions: a throw that takes the alarm to the top is the alert call-in, with its way out', () => {
  let s = runAt([{ type: 'crisis', id: 'twist_more_guards' }, { type: 'beat', index: 0 }], { set: (g) => arm(g.crew[0]) });
  s.activeMission.alert = ALERT_MAX - 1;
  s = M.chooseOption(s, 'blow');
  if (s.activeMission.critical) return; // no injury on this choice, but stay honest
  assert.equal(s.activeMission.pending?.kind, 'alert');
  assert.ok(M.describePending(s).choices.some((c) => c.exit), 'the alert call-in keeps a way out');
});

test('Awareness: a good roll as the twist lands makes its rolls a step easier; a poor one does not', () => {
  const at = (awareness) => {
    let s = runAt([{ type: 'beat', index: 0 }, { type: 'crisis', id: 'twist_more_guards', twist: true }], { set: (g) => { g.crew[0].stats.awareness = awareness; g.crew[0].stats.stealth = 8; } });
    s = M.revealBeat(s);
    return s;
  };
  const sharp = at(40), dull = at(-40);
  assert.equal(sharp.activeMission.spotted?.id, 'twist_more_guards');
  assert.equal(dull.activeMission.spotted, null);
  const twistEv = (s) => s.activeMission.events.find((e) => e.kind === 'twist');
  assert.equal(twistEv(sharp).stat, 'awareness');
  assert.equal(twistEv(sharp).success, true);
  assert.ok(twistEv(sharp).spotted);
  assert.equal(twistEv(dull).success, false);
  const chance = (s) => M.crisisOdds(s).find((o) => o.choice.id === 'adapt').chance;
  assert.ok(Math.abs(chance(sharp) - chance(dull) - AWARE.ease / 20) < 1e-9, 'every roll on it is AWARE.ease easier');
  assert.match(M.describeCrisis(sharp).choices.find((c) => c.id === 'adapt').riskReason, /seen coming/);
  // The next twist on the same run is not spotted by the old roll.
  const s = sharp; s.activeMission.queue.push({ type: 'crisis', id: 'twist_tipoff', twist: true });
  assert.equal(s.activeMission.spotted.at, 1);
});

test('Awareness grows in whoever made the spot', () => {
  let s = runAt([{ type: 'beat', index: 0 }, { type: 'crisis', id: 'twist_more_guards', twist: true }], { set: (g) => { g.crew[0].progress = { ...g.crew[0].progress, awareness: 0 }; } });
  const id = s.activeMission.crewIds[0];
  s = M.revealBeat(s);
  const op = s.crew.find((o) => o.id === id);
  assert.ok((op.progress?.awareness ?? 0) > 0 || s.activeMission.growth?.some((g) => g.stat === 'awareness'));
});

test('Judgement: a failed roll lands one grade softer when the roller\'s Judgement holds, and as written when it does not', () => {
  assert.deepEqual(['critical', 'serious', 'light', 'none'].map(softerInjury), ['serious', 'light', 'none', null]);
  const hurt = (judgement) => {
    let s = runAt([{ type: 'crisis', id: 'twist_more_guards' }, { type: 'beat', index: 0 }], { set: (g) => { g.crew[0].stats.combat = -40; g.crew[0].stats.judgement = judgement; } });
    s = M.chooseOption(s, 'push'); // combat 14, a serious injury on a failure
    return s.activeMission.events.at(-1);
  };
  const wise = hurt(40), rash = hurt(-40);
  assert.equal(wise.success, false);
  assert.equal(wise.injury.severity, 'light');
  assert.deepEqual([wise.judged.from, wise.judged.to], ['serious', 'light']);
  assert.equal(rash.injury.severity, 'serious');
  assert.equal(rash.judged, undefined);
});

test('a leader\'s hard calls follow their Judgement: the odds read off by up to JUDGE.blur, exact from JUDGE.clear, and never a way out', () => {
  for (const c of [0, 0.3, 0.55, 1]) assert.equal(misread(c, JUDGE.clear, 1, 'j', 3, 'x'), c);
  const offs = Array.from({ length: 40 }, (_, i) => misread(0.5, 1, i, 'j', 3, 'x') - 0.5);
  assert.ok(offs.every((d) => Math.abs(d) <= JUDGE.blur + 1e-9));
  assert.ok(offs.some((d) => Math.abs(d) > 0.1), 'a rash leader misreads');
  for (const j of [1, 8, 16]) {
    const s = runAt([{ type: 'crisis', id: 'twist_more_guards' }, { type: 'beat', index: 0 }], { set: (g) => { g.crew[0].stats.judgement = j; } });
    s.activeMission.lead = { id: s.activeMission.crewIds[0], handle: 'x', calls: 1, leadership: 10 };
    const pick = leadDecide(s);
    const choice = M.crisisOdds(s).find((o) => o.choice.id === pick.id);
    assert.ok(choice && !choice.exit, `Judgement ${j}: the leader picks a way on, never out`);
    assert.match(pick.why, /judgement/);
  }
});

test('growth and focus: Demolitions, Awareness and Teamwork age; the focus can be any of the new job stats the runner has', () => {
  assert.deepEqual(JOB_GROWN, ['demolitions', 'awareness', 'teamwork']);
  assert.deepEqual(JOB_STATS.slice(-3), ['agility', 'demolitions', 'awareness']);
  for (const k of ['agility', 'demolitions', 'awareness', 'teamwork']) assert.ok(FOCUS_STATS.includes(k));
  let s = createNewGame({ seed: 2 });
  const op = s.crew[0];
  s = toggleFocus(s, op.id, 'teamwork');
  s = toggleFocus(s, op.id, 'demolitions');
  assert.deepEqual(focusOf(s.crew[0]), ['demolitions', 'teamwork']);
  delete s.crew[0].stats.awareness;
  assert.equal(toggleFocus(s, op.id, 'awareness'), s, 'not a stat they have');
  assert.equal(toggleFocus(s, op.id, 'leadership'), s, 'not a training stat');
  const old = structuredClone(s.crew[0]); old.age = 70;
  for (const k of JOB_GROWN) old.stats[k] = 12;
  ageCrew([old], makeRng(1), 0);
  for (const k of JOB_GROWN) assert.ok(old.stats[k] <= 12);
});

test('the checker: a crisis whose only rolls are Demolitions is an error (a crew without charges needs another way through)', () => {
  const job = structuredClone(PENTHOUSE);
  job.id = 'x';
  for (const ch of job.crises[1].choices) if (ch.kind !== 'abort') { ch.stat = 'demolitions'; delete ch.requires; }
  assert.equal(checkJob(PENTHOUSE, { others: [] }).errors.some((e) => /Demolitions/.test(e)), false);
  assert.ok(checkJob(job).errors.some((e) => /every roll is Demolitions/.test(e)));
});
