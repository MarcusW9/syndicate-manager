// The back office (the stat line's slice 5, 2026-12-02; core/backroom.js, core/seats.js, data/backroom.js): our own runners in four
// seats, one last job, and what each seat does. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { freshRecord } from '../src/core/record.js';
import { canOfferSeat, takeSeat, oneLastJob, returnLastJobs, letSeatGo, openSeats, backroomWages } from '../src/core/backroom.js';
import { seatSteps, seatPower, fixerPrice, fixerJobs, trainerRate, medicRate, medicExtra, scoutCut, seated } from '../src/core/seats.js';
import { arrivalsPerWeek } from '../src/core/jobs.js';
import { weeklyBill } from '../src/core/time.js';
import { checkRetirement } from '../src/core/retirement.js';
import { resolveDecision } from '../src/core/decisions.js';
import { gainXp } from '../src/core/development.js';
import { BACKROOM, SEAT_IDS } from '../src/data/backroom.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const S = await import('../src/save/save.js');

const game = (seed = 1) => createNewGame({ seed, startCrew: 'fresh' });
const old = (op, age = 40) => { op.age = age; op.record = { ...freshRecord(), activeWeeks: 10, jobs: 3 }; return op; };

test('a new game has four empty seats, and nobody young and new can take one', () => {
  const s = game();
  assert.deepEqual(Object.keys(s.backroom.seats), SEAT_IDS);
  assert.ok(SEAT_IDS.every((k) => seated(s, k) === null));
  assert.deepEqual(openSeats(s), SEAT_IDS);
  const op = s.crew[0];
  op.age = 24; op.record = freshRecord();
  assert.equal(canOfferSeat(s, op).ok, false);
  op.age = BACKROOM.offer.age;
  assert.equal(canOfferSeat(s, op).ok, true, 'old enough');
  op.age = 24; op.record = { ...freshRecord(), activeWeeks: BACKROOM.offer.weeks };
  assert.equal(canOfferSeat(s, op).ok, true, 'served long enough');
  op.record = { ...freshRecord(), seriousInjuries: BACKROOM.offer.serious };
  assert.equal(canOfferSeat(s, op).ok, true, 'worn down by injury');
  op.record = freshRecord(); op.earned = [{ id: 'scarred', day: 1 }];
  assert.equal(canOfferSeat(s, op).ok, true, 'scarred');
});

test('taking a seat: off the crew, gear to the stash, half the wage on the bill; the seat works by their strength', () => {
  let s = game();
  const op = old(s.crew[0]);
  op.stats.social = 16;
  op.gear = { armour: null, implants: [], bag: [{ item: { uid: 'x1', type: 'pistol', tier: 'standard' }, at: [0, 0] }] };
  const billBefore = weeklyBill(s).wages;
  s = takeSeat(s, op.id, 'fixer');
  assert.ok(!s.crew.some((o) => o.id === op.id), 'off the crew');
  assert.equal(seated(s, 'fixer').id, op.id);
  assert.ok(s.stash.some((i) => i.uid === 'x1'), 'their gear is in the stash');
  assert.equal(weeklyBill(s).wages, billBefore - op.wage + Math.round(op.wage * BACKROOM.wageShare));
  assert.equal(backroomWages(s), Math.round(op.wage * BACKROOM.wageShare));
  assert.equal(seatPower(seated(s, 'fixer'), 'fixer'), 16);
  assert.equal(seatSteps(s, 'fixer'), 3);
  assert.ok(fixerPrice(s, 1500) < 1500 && fixerPrice(s, 1500) % 50 === 0);
  assert.equal(fixerJobs(s), BACKROOM.fixerJobs);
  assert.equal(arrivalsPerWeek(s), arrivalsPerWeek({ ...s, backroom: { seats: {}, reserved: {} } }) + 1, 'one more job a week');
  assert.equal(takeSeat(s, s.crew[0].id, 'fixer'), s, 'a seat holds one');
});

test('each seat does its one thing, and an empty seat does nothing', () => {
  let s = game();
  assert.equal(trainerRate(s), 1); assert.equal(medicRate(s), 0); assert.equal(scoutCut(s), 0); assert.equal(fixerPrice(s, 1000), 1000);
  const [a, b, c] = s.crew;
  for (const o of [a, b, c]) old(o);
  a.stats.medical = 12; b.stats.judgement = 10; b.stats.awareness = 10; c.stats.leadership = 8;
  s = takeSeat(s, a.id, 'medic'); s = takeSeat(s, b.id, 'scout'); s = takeSeat(s, c.id, 'trainer');
  assert.equal(medicRate(s), BACKROOM.medicRate[2]);
  assert.equal([1, 2, 3, 4].reduce((n, d) => n + medicExtra(s, d), 0), 4 * BACKROOM.medicRate[2], 'a Good medic: a day off a day');
  assert.equal(scoutCut(s), BACKROOM.scoutSteps[1]);
  assert.ok(trainerRate(s) > 1);
  // The Trainer: focus growth is faster, the rest is not.
  const op = structuredClone(s.crew[0]); op.focus = ['stealth']; op.progress = {};
  const plain = structuredClone(op);
  gainXp(op, [op], 'stealth', 3, s.day, trainerRate(s));
  gainXp(plain, [plain], 'stealth', 3, s.day, 1);
  assert.ok((op.progress.stealth ?? 0) + op.stats.stealth * 100 > (plain.progress.stealth ?? 0) + plain.stats.stealth * 100, 'a focus stat grows faster');
});

test('one last job: the sitter rejoins the crew, the seat waits idle, and they go back once home from a job', () => {
  let s = game();
  const op = old(s.crew[0]);
  op.stats.medical = 14;
  s = takeSeat(s, op.id, 'medic');
  s = oneLastJob(s, 'medic');
  const back = s.crew.find((o) => o.id === op.id);
  assert.ok(back, 'back on the crew');
  assert.equal(seated(s, 'medic'), null);
  assert.equal(s.backroom.reserved.medic, op.id);
  assert.ok(!openSeats(s).includes('medic'), 'the seat is held');
  assert.equal(medicRate(s), 0, 'and does nothing meanwhile');
  assert.equal(canOfferSeat(s, back).ok, false);
  returnLastJobs(s);
  assert.ok(s.crew.some((o) => o.id === op.id), 'no job yet: still out');
  back.record.jobs += 1;
  const lines = returnLastJobs(s);
  assert.equal(lines.length, 1);
  assert.equal(seated(s, 'medic').id, op.id, 'home from the job: back in the seat');
  assert.ok(!s.crew.some((o) => o.id === op.id));
  assert.deepEqual(s.backroom.reserved, {});
});

test('a sitter who does not come home from their last job leaves the seat free', () => {
  let s = game();
  const op = old(s.crew[0]);
  s = takeSeat(s, op.id, 'scout');
  s = oneLastJob(s, 'scout');
  s.crew = s.crew.filter((o) => o.id !== op.id);
  returnLastJobs(s);
  assert.ok(openSeats(s).includes('scout'));
});

test('letting a sitter go empties the seat, and a long career goes on the wall', () => {
  let s = game();
  const op = old(s.crew[0]);
  op.record.activeWeeks = 60;
  s = takeSeat(s, op.id, 'trainer');
  s = letSeatGo(s, 'trainer');
  assert.equal(seated(s, 'trainer'), null);
  assert.ok(s.hall.some((h) => h.id === op.id));
});

test('a runner who asks to retire can be kept on in an open seat', () => {
  const s = game();
  const op = s.crew[0];
  op.record = { ...freshRecord(), activeWeeks: 200, jobs: 300, seriousInjuries: 5 };
  let msg = null;
  for (let i = 1; i < 120 && !msg; i++) { s.day = i * 7; checkRetirement(s); msg = s.inbox.find((m) => m.kind === 'retirement'); }
  assert.ok(msg, 'a request came');
  assert.deepEqual(msg.options.filter((o) => o.id.startsWith('seat:')).map((o) => o.id), SEAT_IDS.map((k) => `seat:${k}`));
  const t = resolveDecision(s, msg.id, 'seat:medic');
  assert.equal(seated(t, 'medic').id, msg.payload.opId);
  assert.ok(!t.crew.some((o) => o.id === msg.payload.opId));
});

test('a v98 save gets four empty seats', async () => {
  const s = createNewGame({ seed: 3 });
  delete s.backroom;
  s.version = 98;
  const loaded = await S.importSave(new File([JSON.stringify(s)], 'save.json', { type: 'application/json' }));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.backroom, { seats: { scout: null, trainer: null, medic: null, fixer: null }, reserved: {} });
});

// 2026-12-22: the screens' bill left out the elders' pay, so Sunday took more than the top bar said.
test('the bill the screens show includes the elders, and is what Sunday takes', async () => {
  const { billDue } = await import('../src/core/week.js');
  const { seatIn, backroomWages } = await import('../src/core/backroom.js');
  const { createNewGame } = await import('../src/core/state.js');
  const s = structuredClone(createNewGame({ seed: 11, startCrew: 'fresh' }));
  s.crew[0].wage = 800;
  const before = billDue(s).total;
  seatIn(s, s.crew.shift(), 'scout');
  assert.equal(backroomWages(s), 200);
  assert.equal(billDue(s).total, before - 800 + 200);
  assert.deepEqual(billDue(s), weeklyBill(s));
});
