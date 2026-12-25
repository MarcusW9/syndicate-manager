// Trait balance, round 2 (2026-12-24): Superstitious's lucky days and Greedy's job pay, each by one rule for the run and the plan, each said where
// it counts; and the earned cards in the card style. (Prima Donna, Finisher and Plate Reader: the bornbatch tests.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { crewRoll, availability } from '../src/core/crew.js';
import { addOffer, templateById, jobView, greedyBonus } from '../src/core/jobs.js';
import { planRead, readKey } from '../src/core/squad.js';
import { sendOff } from '../src/core/autorun.js';
import { EARNED_TRAITS } from '../src/data/earnedTraits.js';
import { TRAITS } from '../src/data/traits.js';
import * as M from '../src/core/mission.js';
import { playMission, carefulPolicy, isExit } from './play.js';

const LUCKY = /^Superstitious, a lucky day \+1$/;
/** A game on this day with one offer and these born traits, runner by runner. */
function game(day, traits, seed = 5, job = 'container409') {
  const s = createNewGame({ seed }); s.day = day; s.jobs = []; addOffer(s, job);
  s.crew.forEach((o, i) => { o.traits = [...(traits[i] ?? [])]; o.earned = []; });
  return s;
}
const team = (s) => s.crew.slice(0, templateById(s.jobs[0].templateId).crewSize);

test('Superstitious: +1 on a job started on a day ending in 8, never on side work, still out on a 4', () => {
  const s = game(8, [['superstitious']]); const op = s.crew[0];
  const at = (day) => crewRoll([op], 'tech', { day }).value - crewRoll([{ ...op, traits: [] }], 'tech', { day }).value;
  assert.deepEqual([8, 18, 7, 9, 4, null].map(at), [1, 1, 0, 0, 0, 0]);
  assert.ok(crewRoll([op], 'tech', { day: 28 }).notes.some((n) => LUCKY.test(n)));
  assert.equal(availability({ ...s, day: 14 }, op).ok, false);
  assert.equal(availability({ ...s, day: 18 }, op).ok, true);
});

test('Superstitious: shown risk equals used risk, and the start day counts for a crew away past it', () => {
  let rolls = 0;
  for (const day of [8, 9]) for (let seed = 1; seed <= 6; seed++) {
    let s = game(day, Array(6).fill(['superstitious']), seed);
    const crew = team(s);
    const { cov, read } = planRead(s, s.jobs[0], { crew, approach: 'stealth' });
    const lucky = (notes) => notes.some((n) => LUCKY.test(n));
    for (const row of cov.rows) assert.equal(lucky(row.handler.notes), day === 8, `day ${day}: the plan's row`);
    assert.equal(lucky(read.weakest.notes), day === 8, 'and its crises');
    s = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'stealth');
    s = playMission(s, carefulPolicy).state;
    for (const e of s.activeMission.events.filter((x) => x.kind === 'roll')) { rolls++; assert.equal(lucky(e.notes), day === 8, `day ${day}: ${e.crisis}`); }
  }
  assert.ok(rolls > 20, `${rolls} rolls`);
  // Away: the job keeps its first day while the calendar moves on.
  let s = game(8, Array(6).fill(['superstitious']));
  s = sendOff(s, s.jobs[0].id, team(s).map((o) => o.id), 'stealth', 'steady');
  s = structuredClone(s); s.day = 9; s.activeMission = s.awayJobs[0].mission;
  s = playMission(s, carefulPolicy).state;
  const rolled = s.activeMission.events.filter((x) => x.kind === 'roll');
  assert.ok(rolled.length && rolled.every((e) => e.notes.some((n) => LUCKY.test(n))));
});

test('Superstitious: a kept board read is not carried onto or off a lucky day, and only for a crew with one', () => {
  const key = (day, traits) => { const s = game(8, traits); s.day = day; return readKey(s, s.jobs[0]); };
  assert.notEqual(key(8, [['superstitious']]), key(9, [['superstitious']]));
  assert.equal(key(8, []), key(9, []));
});

/** Play one job with these traits: { pay, line, view }. */
function paid(traits, { abort = false, seed = 5, greedyCrew = true } = {}) {
  let s = game(2, traits, seed);
  const view = jobView(s, s.jobs[0]);
  const crew = greedyCrew ? team(s) : s.crew.slice(-templateById(s.jobs[0].templateId).crewSize);
  s = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'stealth');
  s = playMission(s, abort ? { ...carefulPolicy, crisis: (choices) => choices.find(isExit) } : carefulPolicy).state;
  const line = s.inbox.map((m) => m.timeline?.outcome?.[0]?.text).find((t) => /^Paid/.test(t ?? ''));
  return { pay: s.activeMission.result.pay, outcome: s.activeMission.result.outcome, line, view, handle: s.crew.find((o) => o.traits.includes('greedy'))?.handle };
}

test('Greedy: a job they finish pays 5% more, said on the pay line; two of them add no more than one', () => {
  let seen = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const plain = paid([], { seed }), one = paid([['greedy']], { seed }), two = paid([['greedy'], ['greedy']], { seed });
    if (plain.outcome !== 'completed' || plain.pay < 1000) continue;
    seen++;
    assert.ok(Math.abs(one.pay - plain.pay * 1.05) <= 50, `${plain.pay} to ${one.pay}`);
    assert.ok(one.pay > plain.pay); assert.equal(two.pay, one.pay);
    assert.ok(one.line.includes(`+¥${(one.pay - plain.pay).toLocaleString('en-GB')} because ${one.handle} is Greedy`), one.line);
    assert.ok(!/Greedy/.test(plain.line));
  }
  assert.ok(seen >= 3, `${seen} paid jobs`);
  assert.equal(greedyBonus([{ traits: [] }]), null);
  assert.equal(greedyBonus([{ traits: ['greedy'] }, { traits: ['greedy'] }]).bonus, 0.05);
});

test('Greedy: the pay line adds up, and a job they walk out of gets nothing', () => {
  assert.equal(M.paidLine(4600, 4000, 600), 'Paid ¥4,600 (¥4,000 offered, +¥600 because the client asked for a runner by name).');
  assert.equal(M.paidLine(4200, 4000, 0, { extra: 200, handle: 'Cherry' }), 'Paid ¥4,200 (¥4,000 offered, +¥200 because Cherry is Greedy).');
  assert.equal(M.paidLine(3150, 4000, 0, { extra: 150, handle: 'Cherry' }), 'Paid ¥3,150 (¥4,000 offered, +¥150 because Cherry is Greedy, ¥1,000 lost to what went wrong).');
  const out = paid([['greedy']], { abort: true });
  assert.equal(out.outcome, 'aborted'); assert.ok(!/Greedy/.test(out.line));
});

test('cards lead with the effect: no "They get", no em dash, bare numbers (WRITING_GUIDE.md "Card text")', () => {
  for (const [id, t] of [...Object.entries(EARNED_TRAITS), ...Object.entries(TRAITS)]) {
    assert.ok(!/\b(They|their|them) (get|have|receive)|\bThey\b|—/.test(t.desc), `${id}: ${t.desc}`);
  }
});
