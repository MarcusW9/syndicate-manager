// The city pyramid, step 1 (drafts/PROPOSAL-city-pyramid.md; owner 2026-12-05). The promises: six divisions wider at the
// foot, 72 tongs with ours at the foot of the Back Rooms; names drawn stronger up the pyramid; standing from our jobs by
// threat (half when far under the division, a point off for pulling out); the table settles every half-season, top two up
// and bottom two down, the foot refilled and the pyramid kept at 72; we never fold; it moves no roll. Step 2 (2026-12-05):
// it is live for new games, an old save joins it by rank and fame, the foot is kept full between settles, the table has
// a form, the Word says who passed us, a season review lands in the inbox, and the view the screen reads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { DIVISIONS, PYRAMID, STAKES } from '../src/data/pyramid.js';
import { tableOf, ourPlace, jobPoints, notePyramidJob, settle, YOU, TOP, startDivisionFor, peakBand, pyramidView, tongPlace, formOf, noteMonth, refillFoot } from '../src/core/pyramid.js';
import { joinPyramid } from '../src/core/rivals.js';
import { SAVE_VERSION } from '../src/core/state.js';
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
  const off = createNewGame({ seed: 1, startCrew: 'fresh', pyramid: false });
  assert.equal(off.pyramid, undefined, 'a game made without it (tests) has none');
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

// Step 3 (2026-12-07, decision log): the stakes lean the board in every division, the Back Rooms included (owner: the
// stronger work table, and big-house clients calling half as often at the foot), so a game with the pyramid deals other
// jobs. The pyramid itself still draws no roll: with the board's leans set to 1, the same seed plays the same.
test('the pyramid moves no roll: with the board\'s leans at 1, the same seed plays the same with it on or off', () => {
  const work = STAKES.work.map((row) => [...row]); const prefers = JSON.parse(JSON.stringify(STAKES.prefers));
  STAKES.work.forEach((row) => row.fill(1)); Object.values(STAKES.prefers).forEach((row) => row.fill(1));
  try {
    const a = playWeeks(6, 4, undefined, { startCrew: 'fresh', pyramid: false });
    const b = playWeeks(6, 4, undefined, { startCrew: 'fresh', pyramid: true });
    assert.equal(b.state.rngCounter, a.state.rngCounter);
    assert.equal(b.state.cash, a.state.cash);
    assert.ok(b.state.pyramid.standing[YOU] > 0, 'our jobs counted');
  } finally {
    work.forEach((row, i) => { STAKES.work[i] = row; }); Object.assign(STAKES.prefers, prefers);
  }
});

// --- Step 2 (2026-12-05): live, old saves, the foot, the form, the talk, the review, the view ---

test('step 2: the pyramid is live for a new game', () => {
  const s = createNewGame({ seed: 9, startCrew: 'fresh' });
  assert.ok(s.pyramid, 'a new game is made with it');
  assert.equal(active(s).length + 1, 72);
});

test('an old save joins the pyramid: placed by rank and fame, its tongs spread by prestige, 72 in all', async () => {
  const { importSave } = await import('../src/save/save.js');
  const old = createNewGame({ seed: 4, startCrew: 'fresh', pyramid: false });
  const known = active(old).map((t) => t.id);
  old.version = 104; old.rank = 'district';
  const s = await importSave({ text: async () => JSON.stringify(old) });
  assert.equal(s.version, SAVE_VERSION);
  assert.equal(s.pyramid.division, 2, 'a District tong starts in the Street');
  DIVISIONS.forEach((d, i) => assert.equal(count(s, i), d.size, d.id));
  for (const id of known) assert.ok(s.rivals.tongs.find((t) => t.id === id).division != null, `${id} has a division`);
  assert.equal(new Set(s.rivals.tongs.map((t) => t.id)).size, s.rivals.tongs.length, 'ids are unique');
  assert.equal(new Set(s.rivals.tongs.map((t) => t.name)).size, s.rivals.tongs.length, 'names are unique');
  const again = JSON.parse(JSON.stringify(s));
  joinPyramid(again, 0);
  assert.deepEqual(again.pyramid, s.pyramid, 'joining twice changes nothing');
});

test('a fold between settles is filled at the foot', () => {
  const s = game(6);
  const kit = { formUpstart: () => { const t = { id: `up-${s.rivals.tongs.length}`, name: 'x', status: 'active', division: 0, halls: 1 }; s.rivals.tongs.push(t); return t; } };
  active(s).filter((t) => t.division === 0).slice(0, 2).forEach((t) => { t.status = 'folded'; });
  assert.equal(count(s, 0), DIVISIONS[0].size - 2);
  refillFoot(s, kit);
  assert.equal(count(s, 0), DIVISIONS[0].size);
  const real = runWeeks(game(6), 30);
  assert.equal(count(real, 0), DIVISIONS[0].size, 'the Back Rooms are full on a Sunday');
});

test("the table's form and the month's talk: who passed us, whom we passed", () => {
  const s = game(8);
  const said = [];
  const kit = { say: (kind, refs) => said.push([kind, ...refs]) };
  s.pyramid.standing[YOU] = 0;
  const rows = tableOf(s, 0).filter((x) => !x.you);
  rows.forEach((x, i) => { s.pyramid.standing[x.id] = 100 - i; });
  s.pyramid.standing[YOU] = 90.5; // in the middle
  noteMonth(s, 28, kit);
  const below = tableOf(s, 0).find((x, i, all) => i === all.findIndex((y) => y.you) + 1);
  s.pyramid.standing[below.id] = 95; // the one just under us climbs past
  s.pyramid.standing[rows[0].id] = 0; // the leader falls under us
  noteMonth(s, 56, kit);
  assert.deepEqual(said.find((x) => x[0] === 'passed_us'), ['passed_us', below.id]);
  assert.deepEqual(said.find((x) => x[0] === 'we_passed'), ['we_passed', rows[0].id]);
  assert.deepEqual(formOf(s, rows[0].id).slice(-2), ['down', 'steady'], 'down over the month; the live table is the month just kept');
  assert.deepEqual(formOf(s, below.id).slice(-2), ['up', 'steady']);
});

test('the settle leaves a season review in the inbox, and talk of who left our division', () => {
  const s = runWeeks(game(7), 26);
  const review = s.inbox.find((m) => m.id === 'pyramid-half-0');
  assert.ok(review, 'a season review');
  assert.match(review.body, /We finished \d+(st|nd|rd|th) of \d+ in the Back Rooms/);
  assert.ok(s.rivals.word.some((w) => w.kind === 'div_up'), 'the talk says who went up');
});

test("the screen's view: six divisions, ours open, our place and the line, every row's zone", () => {
  const s = runWeeks(game(10), 10);
  s.pyramid.standing[YOU] = 1;
  const v = pyramidView(s);
  assert.equal(v.divisions.length, 6);
  assert.equal(v.open, 0);
  assert.equal(v.table.rows.length, DIVISIONS[0].size);
  assert.equal(v.table.rows.filter((x) => x.zone === 'up').length, 2);
  assert.equal(v.table.rows.filter((x) => x.zone === 'risk').length, PYRAMID.footFold - (v.ours.place > DIVISIONS[0].size - PYRAMID.footFold ? 1 : 0));
  assert.equal(v.ours.place, ourPlace(s).place);
  assert.equal(v.ours.gap, tableOf(s, 0)[1].standing - 1 + 1);
  const top = pyramidView(s, TOP);
  assert.equal(top.table.rows.filter((x) => x.zone === 'up').length, 0, 'nothing above the Great Houses');
  assert.equal(top.table.rows.filter((x) => x.zone === 'down').length, 2);
  const t = top.table.rows[0];
  assert.deepEqual(tongPlace(s, t.id), { division: TOP, name: top.table.name, place: 1, of: DIVISIONS[TOP].size, standing: t.standing, form: t.form });
  assert.equal(pyramidView(createNewGame({ seed: 1, pyramid: false })), null);
});

// 2026-12-09 (drafts/PROPOSAL-rank-from-division.md): the rank is the division, ours and every house's.
test('a house\'s rung and a tong\'s rank are its division; its halls only where it has none', async () => {
  const { tierIndexOf } = await import('../src/core/houses.js');
  const { tongTier } = await import('../src/core/rivals.js');
  const { rankOf, rankIndexOf } = await import('../src/core/tong.js');
  const { TONG_RANKS } = await import('../src/data/tong.js');
  assert.deepEqual(TONG_RANKS.map((r) => r.id), DIVISIONS.map((d) => d.id), 'the ladder is the six divisions');
  const s = createNewGame({ seed: 9, startCrew: 'fresh' });
  for (const t of active(s)) {
    assert.equal(tierIndexOf(t), t.division);
    assert.equal(tongTier(t), DIVISIONS[t.division].id);
  }
  s.pyramid.division = 3; s.halls = s.halls.slice(0, 1);
  assert.equal(rankIndexOf(s), 3); assert.equal(rankOf(s).id, DIVISIONS[3].id, 'one hall, the Districts: a Districts tong');
  const flat = createNewGame({ seed: 9, startCrew: 'fresh', pyramid: false });
  const t = active(flat)[0]; t.halls = 3;
  assert.equal(tierIndexOf(t), 2, 'no division: its halls');
  assert.equal(rankIndexOf(flat), 0);
});
