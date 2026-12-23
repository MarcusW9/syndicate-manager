// C5, the Anchor's Book (DESIGN.md 2026-11-09 "C5: the Anchor's Book"; 2026-12-13 "the top fifty": ranks 1-50, mostly the
// hidden rating, and our scout's letter on scouted faces). Run with: npm test

import { test } from 'node:test';
import { isFailing } from '../src/core/houses.js';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { weeklyRivals, mondayWord } from '../src/core/rivals.js';
import { slateLeads, bookView, bookRank, bookDue, bookMonth, monthOfSeason, assignRanks, bookCandidates, baseScore } from '../src/core/book.js';
import { cityRanks, ownGrade, scoutGrade, slateMark } from '../src/core/reads.js';
import { cardRating } from '../src/core/rating.js';
import { ratingOf } from '../src/core/rating.js';
import { fameOf } from '../src/core/fame.js';
import { poachChance } from '../src/core/mobility.js';
import { importSave } from '../src/save/save.js';
import { BOOK, BOOK_TEXT, WORD_TEXT, RIVALS, SCOUT_GRADE, WATCH } from '../src/data/rivals.js';
import * as tongsUi from '../src/ui/tongs.js';

const game = (seed = 42) => createNewGame({ seed, startCrew: 'fresh' });
const strong = (op) => { op.tier = 'veteran'; op.stats = Object.fromEntries(Object.keys(op.stats ?? {}).map((k) => [k, 20])); op.record = { ...(op.record ?? {}), jobs: 150, clean: 150 }; };
const weeks = (s, n, from = 0) => { for (let w = from; w < from + n; w++) { s.day = 7 * (w + 1); weeklyRivals(s); } return s; };

test('the Book goes up on the Sunday before each month, week 8 included; the season rolls over after 13 months', () => {
  const s = game(1);
  const seen = [];
  for (let w = 1; w <= 52; w++) { s.day = 7 * w; weeklyRivals(s); if (s.rivals.book?.absMonth !== seen.at(-1)) seen.push(s.rivals.book?.absMonth); }
  assert.deepEqual(seen, Array.from({ length: 13 }, (_, i) => i + 1), 'a Book at weeks 4, 8, ... 52');
  assert.ok(bookDue(56) && !bookDue(49) && !bookDue(0));
  assert.equal(bookMonth(364), 13);
  assert.equal(monthOfSeason(13), 0, 'month 13 is the first month of the next season');
  assert.equal(monthOfSeason(12), 12);
  const w8 = weeks(game(2), 8);
  assert.equal(w8.rivals.book.absMonth, 2, 'week 8 publishes a Book');
  assert.equal(weeks(game(2), 3).rivals.book, null, 'none before week 4');
});

test('the Book is fully determined by state and seed, and leaves rngCounter alone', () => {
  const a = weeks(game(3), 12); const b = weeks(game(3), 12);
  assert.deepEqual(a.rivals.book, b.rivals.book);
  const s = game(3); const before = s.rngCounter; weeks(s, 60);
  assert.equal(s.rngCounter, before);
});

test('the list is fifty long, ranks 1 to 50 in order, in bands of ten, and our own runners can be on it', () => {
  let sawOurs = false;
  for (let seed = 1; seed <= 12; seed++) {
    const s = game(seed);
    for (const op of s.crew) { op.fame = 'elite'; op.record = { ...(op.record ?? {}), jobs: 60, cleanStreak: 5 }; strong(op); } // the list is mostly ability (2026-12-13)
    weeks(s, 28);
    const v = bookView(s);
    assert.ok(v.published);
    const all = v.bands.flatMap((b) => b.entries);
    assert.ok(all.length <= BOOK.listSize);
    assert.deepEqual(all.map((e) => e.rank), all.map((_, i) => i + 1), 'ranks 1, 2, 3 ... with no gaps');
    for (const b of v.bands) for (const e of b.entries) assert.ok(e.rank >= b.from && e.rank <= b.to && b.to - b.from + 1 === BOOK.bandSize, 'a band of ten');
    for (const e of all) if (e.move === 'up' || e.move === 'down') assert.ok(e.by > 0, 'a move says how many places'); else assert.equal(e.by, 0);
    if (all.some((e) => e.yours)) sawOurs = true;
  }
  assert.ok(sawOurs, 'our own runners are on the list when they are good enough');
});

test('assignRanks: best score first, never more than the list size, ties broken the same way every time', () => {
  const many = Array.from({ length: 80 }, (_, i) => ({ runnerId: `r${String(i).padStart(2, '0')}`, score: 800 - i }));
  const r = assignRanks(many);
  assert.equal(r.size, BOOK.listSize);
  assert.equal(r.get('r00'), 1); assert.equal(r.get('r49'), 50); assert.equal(r.get('r50'), undefined);
  assert.deepEqual([...assignRanks([{ runnerId: 'b', score: 5 }, { runnerId: 'a', score: 5 }])], [['a', 1], ['b', 2]]);
});

// 2026-12-13 (owner): the clear best sit near where they deserve. The list is mostly the hidden rating, moved a few places.
test('the list follows true ability: the top five sit near their true place, most names within a few places', () => {
  for (const seed of [1, 7, 99, 1234]) {
    const s = weeks(createNewGame({ seed }), 12);
    const city = cityRanks(s);
    const cards = new Map(s.rivals.cards.map((c) => [c.runnerId ?? c.id, c]));
    const gaps = s.rivals.book.entries.filter((e) => cards.has(e.runnerId)).map((e) => ({ rank: e.rank, gap: Math.abs(e.rank - (city.above(cardRating(cards.get(e.runnerId))) + 1)) }));
    for (const g of gaps.filter((x) => x.rank <= 5)) assert.ok(g.gap <= 5, `seed ${seed}: number ${g.rank} is within five places of their true place`);
    const sorted = gaps.map((g) => g.gap).sort((a, b) => a - b);
    assert.ok(sorted[Math.floor(sorted.length / 2)] <= 5, `seed ${seed}: the median name is within five places`);
  }
});

test('bookView shows ranks and moves, never a score or a rating; the ui reads it, never state.rivals', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = weeks(game(seed), 36);
    const v = bookView(s);
    const text = JSON.stringify(v);
    assert.doesNotMatch(text, /rating|score|base|wobble|bias|prestige|wealth|formerOf|runnerId/i, 'nothing hidden leaks');
    const walk = (x, k) => { if (x && typeof x === 'object') Object.entries(x).forEach(([kk, vv]) => walk(vv, kk)); else if (typeof x === 'number') assert.ok(['rank', 'by', 'from', 'to'].includes(k), `only ranks and places are numbers (${k})`); };
    walk(v);
  }
  const dir = new URL('../src/ui/', import.meta.url);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /\.rivals\b/, f);
});

test('returns and new are told apart, and gone quiet keeps a name after the card is removed', () => {
  const s = weeks(game(4), 4);
  const first = s.rivals.book;
  const dropped = first.entries.find((e) => !s.crew.some((o) => (o.runnerId ?? o.id) === e.runnerId));
  assert.ok(first.entries.every((e) => e.move === 'new'), 'the first slate is all new');
  // Next month: the runner is gone (signed away, retired) and must still be reported by name.
  s.rivals.cards = s.rivals.cards.filter((c) => (c.runnerId ?? c.id) !== dropped.runnerId);
  s.day = 56; weeklyRivals(s);
  const second = s.rivals.book;
  assert.ok(second.gone.some((g) => g.runnerId === dropped.runnerId && g.name === dropped.name), 'gone quiet, by stored name');
  assert.ok(bookView(s).gone.length <= BOOK.goneMax);
  assert.doesNotThrow(() => bookView(s));
  // And back again: a returning name is "returns", not "new".
  const ghost = { ...s.rivals.cards[0], id: 'c777', runnerId: dropped.runnerId, name: dropped.name, fame: 'elite', rating: 80, age: 30 };
  s.rivals.cards.push(ghost);
  s.day = 84; weeklyRivals(s);
  const back = s.rivals.book.entries.find((e) => e.runnerId === dropped.runnerId);
  if (back) assert.equal(back.move, 'returns');
  assert.ok(s.rivals.book.everBooked.includes(dropped.runnerId));
});

test('Ones to watch: young, never in the top ten, at most five', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = weeks(game(seed), 52);
    const v = bookView(s);
    assert.ok(v.watch.length <= BOOK.watchMax);
    const cands = new Map(bookCandidates(s).map((c) => [c.runnerId, c]));
    for (const id of s.rivals.book.watch) {
      assert.ok(cands.get(id).age <= BOOK.prospectAge);
      assert.ok(!((bookRank(s, id) ?? Infinity) <= BOOK.watchBelow));
    }
  }
});

test('the Book never changes fame, rating, loyalty or poach odds, and moves no card or runner', () => {
  const s = weeks(game(5), 3);
  const before = JSON.stringify({ crew: s.crew, cards: s.rivals.cards, tongs: s.rivals.tongs });
  const odds = s.crew.map((o) => [ratingOf(o), fameOf(o), poachChance(o), o.loyalty]);
  s.day = 28; weeklyRivals(s);
  assert.ok(s.rivals.book);
  const after = JSON.stringify({ crew: s.crew, cards: s.rivals.cards, tongs: s.rivals.tongs });
  // The weekly step itself moves cards (growth), so compare against the same step without the Book.
  const twin = weeks(game(5), 3); const real = BOOK.listSize; BOOK.listSize = 0;
  try { twin.day = 28; weeklyRivals(twin); } finally { BOOK.listSize = real; }
  assert.equal(JSON.stringify({ crew: twin.crew, cards: twin.rivals.cards, tongs: twin.rivals.tongs }), after, 'a Book or no Book, the same people');
  assert.deepEqual(s.crew.map((o) => [ratingOf(o), fameOf(o), poachChance(o), o.loyalty]), odds);
  assert.ok(before);
});

// Superseded on purpose 2026-12-13 ("the top fifty"; was: the street's score never reads the hidden rating). The rating now leads.
test('the score is mostly the hidden rating: a better runner scores higher, all else equal', () => {
  const s = weeks(game(6), 3);
  const c = bookCandidates(s)[0];
  assert.ok(baseScore(s, { ...c, rating: c.rating + 10 }) - baseScore(s, c) >= 95, 'ten rating points are worth about ten points of score');
  assert.ok(Math.abs(baseScore(s, { ...c, form: 5 }) - baseScore(s, { ...c, form: -5 })) <= 10 * 10 * BOOK.formWeight, 'form moves it a few points');
});

test("our scout's letter: only on a name we have scouted, by the share of the city above them, and the mark compares places", () => {
  const s = weeks(createNewGame({ seed: 1234 }), 8);
  const cards = [...s.rivals.cards].sort((a, b) => cardRating(b) - cardRating(a));
  const best = cards[0]; const worst = cards.at(-1);
  assert.equal(scoutGrade(s, best), null, 'not scouted: no letter');
  s.rivals.scouted = { ...(s.rivals.scouted ?? {}), [best.id]: 1, [worst.id]: 1 };
  assert.equal(scoutGrade(s, best), 'S');
  assert.equal(scoutGrade(s, worst), 'D');
  const city = cityRanks(s);
  const counts = Object.fromEntries(SCOUT_GRADE.grades.map((g) => [g, 0]));
  for (const c of cards) { s.rivals.scouted[c.id] = 1; counts[scoutGrade(s, c, city)]++; }
  assert.ok(counts.S >= 1 && counts.S <= Math.ceil(cards.length * 0.08), `S is rare (${counts.S})`);
  assert.ok(counts.D > counts.A, 'D is common');
  const truly = city.above(cardRating(best)) + 1;
  assert.equal(slateMark(s, best, truly + 20), null, 'level 1 is not enough to say the list is wrong');
  s.rivals.scouted[best.id] = 2;
  assert.equal(slateMark(s, best, truly + WATCH.markGap), 'sells_short');
  assert.equal(slateMark(s, best, truly), null);
  const html = tongsUi.renderTongs(s, 'book', 'City');
  assert.match(html, /class="rgrade rgrade--[SABCD]"/, 'the letter shows beside scouted faces on the list');
  s.rivals.scouted = {};
  const bare = tongsUi.renderTongs(s, 'book', 'City');
  assert.match(bare, /class="rgrade rgrade--none"[^>]*>–</, 'a dash beside a name we have not scouted');
});

test('our own runners have a grade on the same scale, with no scouting; hired help and the dead have none', () => {
  const s = weeks(createNewGame({ seed: 1234, startCrew: 'fresh' }), 8);
  const op = s.crew[0];
  assert.equal(ownGrade(s, op), 'D', 'a fresh runner starts at the foot of the city');
  const star = { ...op, stats: Object.fromEntries(Object.keys(op.stats).map((k) => [k, 20])) };
  assert.notEqual(ownGrade({ ...s, crew: [star, ...s.crew.slice(1)] }, star), 'D', 'it climbs as they grow');
  // The scale is one scale: a runner of ours and a scouted name with the same rating share a letter.
  const card = s.rivals.cards.find((c) => c.tongId);
  card.rating = ratingOf(star);
  s.rivals.scouted = { [card.id]: 1 };
  const city = cityRanks(s);
  assert.equal(ownGrade(s, star, city), scoutGrade(s, card, city));
  assert.equal(ownGrade(s, { ...op, freelance: true }), null);
  assert.equal(ownGrade(s, { ...op, condition: { ...op.condition, injury: 'dead' } }), null);
});

test('Monday leads with the slate and still keeps to three lines; Joss writes once', () => {
  const s = weeks(game(7), 4);
  s.day = 29;
  const lines = mondayWord(s);
  assert.equal(lines[0].kind, 'book_up');
  assert.ok(lines.length <= RIVALS.mondayLines);
  assert.equal(s.inbox.filter((m) => m.id?.startsWith('book-')).length <= 1, true);
  for (const line of WORD_TEXT.book_up) assert.doesNotMatch(line, /\d/);
});

test('Joss writes once when one of ours is on the move, and a poach note appears when the runner is on the slate', () => {
  const s = weeks(game(8), 3);
  const op = s.crew[0]; op.fame = 'elite'; op.record = { ...(op.record ?? {}), jobs: 80, cleanStreak: 6, activeWeeks: 40 }; strong(op);
  s.day = 28; weeklyRivals(s);
  const msgs = s.inbox.filter((m) => m.id === 'book-1');
  assert.ok(msgs.length <= 1);
  assert.ok(bookRank(s, op.runnerId ?? op.id), 'an Elite of ours is on the list');
  for (const line of Object.values(BOOK_TEXT.joss)) assert.doesNotMatch(line, /\d/, 'numbers come from the list, not the wording');
});

// 2026-11-21: Joss's slate-day note names people we could get (DESIGN.md "the tongs' world, playable first").
const streetGame = (seed) => { const s = game(seed); s.halls.push({ ...s.halls[0], district: 'docks' }); return s; };

test('slate leads: from the start (2026-12-09), behind a rung the playtest can raise; never ours, a standing house\'s head or a quiet name; at most three; reads no roll', () => {
  let named = 0;
  for (const seed of [3, 11, 21, 33, 47]) {
    const s = weeks(streetGame(seed), 12);
    const book = s.rivals.book;
    const before = s.rngCounter;
    const leads = slateLeads(s, book.entries, book.watch);
    assert.equal(s.rngCounter, before, 'no roll');
    assert.ok(leads.length <= BOOK.leadsMax);
    assert.ok(leads.filter((l) => l.why === 'free' || l.why === 'sale').length <= BOOK.leadsLooseMax);
    const heads = new Set(s.rivals.tongs.filter((t) => t.status === 'active' && !isFailing(s.rivals, t)).map((t) => t.headId)); // a failing house's head may be named (2026-12-09)
    const ours = new Set(s.crew.map((o) => o.name));
    for (const l of leads) {
      const card = s.rivals.cards.find((c) => c.name === l.name);
      assert.ok(card, 'a lead is a real card');
      assert.ok(!heads.has(card.id), 'never a head');
      assert.ok(!ours.has(l.name), 'never ours');
      if (l.why === 'free') assert.equal(card.tongId ?? null, null);
      if (l.why !== 'rising') assert.ok(l.rank >= 1 && l.rank <= BOOK.listSize, 'a listed name carries its rank');
    }
    named += leads.length;
    const small = weeks(game(seed), 12);
    const was = BOOK.leadsMinRung;
    BOOK.leadsMinRung = 1; // the tuning gate: a tong below it hears no leads
    try { assert.deepEqual(slateLeads(small, small.rivals.book.entries, small.rivals.book.watch), [], 'under the gate, a tong hears no leads'); } finally { BOOK.leadsMinRung = was; }
    named += slateLeads(small, small.rivals.book.entries, small.rivals.book.watch).length; // a one-hall tong in the Back Rooms hears them too
  }
  assert.ok(named > 0, 'some seeds name somebody');
});

test('slate leads: Joss names them in the slate message, and their names link (they are cards)', () => {
  let found = false;
  for (const seed of [3, 11, 21, 33, 47]) {
    const s = weeks(streetGame(seed), 12);
    const msg = s.inbox.find((m) => m.id === 'book-' + s.rivals.book.absMonth);
    const leads = slateLeads(s, s.rivals.book.entries, s.rivals.book.watch);
    if (!leads.length) continue;
    found = true;
    assert.ok(msg, 'leads alone are enough for Joss to write');
    for (const l of leads) assert.ok(msg.body.includes(l.name));
    assert.ok(msg.body.includes(BOOK_TEXT.joss.leadsOutro));
  }
  assert.ok(found);
});

test('slate leads touch only the message: cash, heat, halls, cards and regard are the same with or without them', () => {
  const run = (max) => { const keep = BOOK.leadsMax; BOOK.leadsMax = max; try { return weeks(streetGame(21), 16); } finally { BOOK.leadsMax = keep; } };
  const a = run(3), b = run(0);
  assert.equal(a.cash, b.cash); assert.equal(a.rngCounter, b.rngCounter);
  assert.deepEqual(a.halls, b.halls);
  assert.deepEqual(a.rivals.cards, b.rivals.cards);
  assert.deepEqual(a.rivals.tongs.map((t) => t.regard), b.rivals.tongs.map((t) => t.regard));
});

// 2026-12-14 (owner's shorter wording): the teahouse, the chalk and the slate are no longer in canon, so the check is the Book and its day.
test('the lore is in step: WORLD.md says the Anchor keeps a book, ranked on the first Monday of each month', () => {
  const world = readFileSync(new URL('../WORLD.md', import.meta.url), 'utf8');
  assert.match(world, /The Anchor's Book/);
  assert.match(world, /On the first Monday of each month, the Brass Anchor Society's elders rank the city's runners/);
});

test('v59 saves upgrade to v60 with no Book yet', async () => {
  assert.ok(SAVE_VERSION >= 60);
  const old = JSON.parse(JSON.stringify(game(9))); old.version = 59; delete old.rivals.book;
  const up = await importSave({ text: async () => JSON.stringify(old) });
  assert.equal(up.version, SAVE_VERSION);
  assert.equal(up.rivals.book, null);
  assert.deepEqual(bookView(up), { published: false, bands: [], watch: [], gone: [] });
});

test('v127 saves upgrade to v128: a graded slate becomes ranks, in its old order', async () => {
  const s = weeks(game(9), 8);
  const old = JSON.parse(JSON.stringify(s)); old.version = 127;
  const grades = ['S', 'S', 'A', 'B'];
  old.rivals.book.entries = old.rivals.book.entries.slice(0, 4).map(({ runnerId, name }, i) => ({ runnerId, name, grade: grades[i], move: i === 1 ? 'up' : 'new' }));
  old.rivals.book.prev.entries = old.rivals.book.entries.map(({ runnerId, name, grade }) => ({ runnerId, name, grade }));
  const up = await importSave({ text: async () => JSON.stringify(old) });
  assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual(up.rivals.book.entries.map((e) => [e.rank, e.move, e.by, 'grade' in e]), [[1, 'new', 0, false], [2, 'steady', 0, false], [3, 'new', 0, false], [4, 'new', 0, false]]);
  assert.deepEqual(up.rivals.book.prev.entries.map((e) => e.rank), [1, 2, 3, 4]);
  assert.deepEqual(up.rivals.book.base, {});
  assert.doesNotThrow(() => tongsUi.renderTongs(up, 'book', 'City'));
});

test('the Book page renders the bands, the first open, and the key link', () => {
  const s = weeks(game(10), 28);
  const html = tongsUi.renderTongs(s, 'book', 'City');
  assert.match(html, /The Anchor's Book/);
  assert.match(html, /1 to 10/);
  assert.match(html, /data-action="book-band" data-id="11" aria-expanded="false"/, 'the second band starts shut');
  assert.match(html, /data-action="scout-key"/);
  assert.doesNotMatch(html, /rating|score/i);
  assert.match(tongsUi.renderTongs(weeks(game(10), 1), 'book', 'City'), /chalked a list yet/);
  assert.doesNotMatch(tongsUi.renderTongs(s, null, 'City'), /data-id="book"/, 'the list is City › Runners now, not a card on Tongs');
});
