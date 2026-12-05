// The city pyramid, step 1 (drafts/PROPOSAL-city-pyramid.md; owner 2026-12-05). The promises: six divisions wider at the
// foot, 72 tongs with ours at the foot of the Back Rooms; names drawn stronger up the pyramid; standing from our jobs by
// threat (half when far under the division, a point off for pulling out); the table settles every half-season, top two up
// and bottom two down, the foot refilled and the pyramid kept at 72; we never fold; it moves no roll; and, until its screens
// ship, a game without it is untouched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { DIVISIONS, PYRAMID } from '../src/data/pyramid.js';
import { tableOf, ourPlace, jobPoints, notePyramidJob, settle, YOU, TOP, startDivisionFor, peakBand } from '../src/core/pyramid.js';
import { playWeeks } from './play.js';

const game = (seed = 1) => createNewGame({ seed, startCrew: 'fresh', pyramid: true });
const active = (s) => s.rivals.tongs.filter((t) => t.status === 'active');
const count = (s, d) => active(s).filter((t) => t.division === d).length + (s.pyramid.division === d ? 1 : 0);
const runWeeks = (s, n) => { for (let w = 1; w <= n; w++) { s.day = 7 * w; weeklyRivals(s); } return s; };

test('six divisions, wider at the foot, 72 tongs, ours at the foot of the Back Rooms', () => {
  assert.equal(DIVISIONS.length, 6);
  for (let i = 1; i < DIVISIONS.length; i++) assert.ok(DIVISIONS[i].size < DIVISIONS[i - 1].size);
  assert.equal(DIVISIONS.reduce((n, d) => n + d.size, 0), 72);
  const s = game(3);
  DIVISIONS.forEach((d, i) => assert.equal(count(s, i), d.size, d.id));
  assert.deepEqual(ourPlace(s), { division: 0, place: 20, of: 20 });
  assert.equal(new Set(s.rivals.tongs.map((t) => t.id)).size, s.rivals.tongs.length, 'ids are unique');
  assert.equal(new Set(s.rivals.tongs.map((t) => t.name)).size, s.rivals.tongs.length, 'names are unique');
});

test('the upstart divisions keep two or three named people; looking up the pyramid shows stronger names', () => {
  const s = game(5);
  const peaks = DIVISIONS.map((_, d) => {
    const ids = new Set(active(s).filter((t) => t.division === d).map((t) => t.id));
    return s.rivals.cards.filter((c) => ids.has(c.tongId)).map((c) => c.peak);
  });
  for (const t of active(s).filter((x) => DIVISIONS[x.division].light)) {
    const n = s.rivals.cards.filter((c) => c.tongId === t.id).length;
    assert.ok(n >= PYRAMID.lightRoster[0] && n <= PYRAMID.lightRoster[1], `${t.name}: ${n}`);
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  for (let d = 1; d < DIVISIONS.length; d++) assert.ok(mean(peaks[d]) > mean(peaks[d - 1]), `division ${d} is stronger`);
  assert.ok(s.rivals.cards.length < 320, `the cast stays near 250-300 names: ${s.rivals.cards.length}`);
});

test("our standing: a job by its threat, half when far under the division, a point off when pulled out", () => {
  const s = game(1);
  assert.equal(jobPoints(s, 1, 'completed'), 1);
  assert.equal(jobPoints(s, 3, 'completed'), 4);
  assert.equal(jobPoints(s, 5, 'completed'), 11);
  assert.equal(jobPoints(s, 4, 'loss'), 0);
  assert.equal(jobPoints(s, 4, 'aborted'), -1);
  s.pyramid.division = TOP; // the Great Houses work at threat 5
  assert.equal(jobPoints(s, 3, 'completed'), 2, 'threat 3 is two under: half');
  assert.equal(jobPoints(s, 4, 'completed'), 7);
  notePyramidJob(s, 4, 'completed');
  notePyramidJob(s, 4, 'aborted');
  assert.equal(s.pyramid.standing[YOU], 6);
  const off = createNewGame({ seed: 1, startCrew: 'fresh' });
  assert.equal(off.pyramid, undefined, 'dormant: a game is made without it until its screens ship');
  notePyramidJob(off, 5, 'completed');
  assert.equal(off.pyramid, undefined);
});

test('the settle: top two up, bottom two down, the pyramid kept at 72, standing back to nought', () => {
  const s = runWeeks(game(7), 25);
  const tables = DIVISIONS.map((_, d) => tableOf(s, d));
  const up = tables.slice(0, TOP).flatMap((t) => t.slice(0, 2).map((x) => x.id)).filter((id) => id !== YOU);
  const down = tables.slice(1).flatMap((t) => t.slice(-2).map((x) => x.id)).filter((id) => id !== YOU);
  // Make the order safe from the last week's work before the settle.
  for (const id of up) s.pyramid.standing[id] += 1000;
  for (const id of down) s.pyramid.standing[id] -= 1000;
  const before = new Map(active(s).map((t) => [t.id, t.division]));
  s.day = PYRAMID.halfDays;
  weeklyRivals(s); // day 182: the settle
  const t = (id) => s.rivals.tongs.find((x) => x.id === id);
  for (const id of up) assert.ok(t(id).division >= before.get(id) + 1, `${id} went up`);
  for (const id of down) assert.ok(t(id).division <= before.get(id) - 1 || t(id).status !== 'active', `${id} went down`);
  DIVISIONS.forEach((d, i) => assert.equal(count(s, i), d.size, `${d.id} is full again`));
  assert.deepEqual(s.pyramid.standing, {});
  assert.equal(s.pyramid.half, 1);
  assert.equal(s.pyramid.history.length, 1);
});

test('we go up from the top two and never fold; the foot refills with new upstarts', () => {
  const s = game(2);
  s.pyramid.standing[YOU] = 1000;
  const kitFor = (g) => ({ foldTong: (t) => { t.status = 'folded'; }, formUpstart: () => { g.rivals.tongs.push({ id: `new-${g.rivals.tongs.length}`, status: 'active', division: 0, halls: 1 }); }, addName: () => null, loseName: () => null });
  settle(s, PYRAMID.halfDays, kitFor(s));
  assert.equal(s.pyramid.division, 1);
  assert.equal(s.pyramid.history[0].place, 1);
  assert.equal(s.pyramid.history[0].moved, 1);
  // At the foot with nothing: we stay, never fold, never drop below the Back Rooms.
  const low = game(2);
  settle(low, PYRAMID.halfDays, kitFor(low));
  assert.equal(low.pyramid.division, 0);
  assert.equal(count(low, 0), DIVISIONS[0].size);
});

test("the Book's slate reads the house: a name's division counts", () => {
  assert.equal(PYRAMID.bookSkew.length, DIVISIONS.length);
  for (let i = 1; i < PYRAMID.bookSkew.length; i++) assert.ok(PYRAMID.bookSkew[i] > PYRAMID.bookSkew[i - 1]);
});

test('the top keeps pace: the Great Houses band lifts only when our best nears it, capped', () => {
  const s = game(1);
  assert.deepEqual(peakBand(s, TOP), DIVISIONS[TOP].peak);
  s.pyramid.lift = PYRAMID.pace.cap;
  assert.equal(peakBand(s, TOP)[1], DIVISIONS[TOP].peak[1] + PYRAMID.pace.cap);
  assert.deepEqual(peakBand(s, 0), DIVISIONS[0].peak, 'the foot never moves');
});

test('old games are placed by rank and fame, never straight into the Great Houses', () => {
  const s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.rank = 'backroom';
  assert.equal(startDivisionFor(s, () => 'known'), 0);
  s.rank = 'district';
  assert.equal(startDivisionFor(s, () => 'known'), 2);
  s.crew = [{ id: 'a' }, { id: 'b' }];
  assert.equal(startDivisionFor(s, () => 'elite'), 3);
  s.rank = 'harbour';
  assert.equal(startDivisionFor(s, () => 'legend'), TOP - 1);
});

test('the pyramid moves no roll: the same seed plays the same with it on or off', () => {
  const a = playWeeks(6, 4, undefined, { startCrew: 'fresh' });
  const b = playWeeks(6, 4, undefined, { startCrew: 'fresh', pyramid: true });
  assert.equal(b.state.rngCounter, a.state.rngCounter);
  assert.equal(b.state.cash, a.state.cash);
  assert.ok(b.state.pyramid.standing[YOU] > 0, 'our jobs counted');
});
