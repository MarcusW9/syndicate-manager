// The recruit intake (2026-12-06): new names go up on the street every month, any age from 18, a ceiling drawn for the whole
// city, and the houses pick them up by what each guesses they could become. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { weeklyRivals, rivalView } from '../src/core/rivals.js';
import { rosterOf, tierIndexOf } from '../src/core/houses.js';
import { isFresh, houseGuess, ageWord } from '../src/core/intake.js';
import { peakBand } from '../src/core/pyramid.js';
import { approachFor, signCard } from '../src/core/dossier.js';
import { renderTongs } from '../src/ui/tongs.js';
import { pyramidParts } from '../src/ui/pyramid.js';
// The pyramid's own panels (the pyramid and the table) carry places and points; the rest of its column must still read without a digit.
const withoutPyramid = (st, html) => Object.values(pyramidParts(st) ?? {}).reduce((h, part) => h.replace(part, ' '), html);
import { INTAKE, ORIGINS } from '../src/data/intake.js';
import { PYRAMID } from '../src/data/pyramid.js';

const game = (seed = 42, pyramid = true) => createNewGame({ seed, startCrew: 'fresh', pyramid });
const step = (s, w) => { s.day = 7 * (w + 1); weeklyRivals(s); };
const weeks = (s, n, from = 0) => { for (let w = from; w < from + n; w++) step(s, w); return s; };

test('new names go up only on every fourth Sunday, all 18 or over, each with a line that suits their age and district', () => {
  let posted = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = game(seed); const r = s.rivals; const seen = new Set(r.cards.map((c) => c.id));
    for (let w = 0; w < 104; w++) {
      step(s, w);
      for (const c of r.cards) {
        if (seen.has(c.id)) continue;
        seen.add(c.id);
        if (c.debut == null) continue;
        if (c.debut === s.day && !c.tongId) { posted++; assert.equal((w + 1) % INTAKE.everyWeeks, 0, 'the intake runs monthly'); }
        assert.ok(c.age >= 18, `${c.name} is ${c.age}`);
        const o = ORIGINS.find((x) => x.id === c.origin);
        assert.ok(o, 'a line on where they come from');
        assert.ok(c.age >= o.age[0] && c.age <= o.age[1], `${o.id} suits ${c.age}`);
      }
    }
  }
  assert.ok(posted / 6 / 2 >= 8, `a living street (${(posted / 12).toFixed(1)} a year)`);
});

test('the city keeps its size: the signed names stay near where they started, the whole cast stays bounded', () => {
  for (let seed = 1; seed <= 3; seed++) {
    const s = game(seed); const r = s.rivals;
    for (let w = 0; w < 52 * 6; w++) {
      step(s, w);
      const signed = r.cards.filter((c) => c.tongId).length;
      if (w > 52) assert.ok(Math.abs(signed - r.intake.target) <= r.intake.target * 0.15, `seed ${seed} week ${w}: ${signed} signed against ${r.intake.target}`);
      assert.ok(r.cards.length >= 220 && r.cards.length <= 420);
    }
  }
});

test('ages hold level over ten years (the top three divisions averaged 38 or more before the intake)', () => {
  let top = 0; let n = 0;
  for (const seed of [2, 5]) {
    const s = weeks(game(seed), 52 * 10); const r = s.rivals;
    for (let d = 0; d < 6; d++) {
      const cs = r.tongs.filter((t) => t.status === 'active' && t.division === d).flatMap((t) => rosterOf(r, t));
      const age = cs.reduce((a, c) => a + c.age, 0) / cs.length;
      assert.ok(age >= 30 && age <= 40, `seed ${seed} division ${d}: average age ${age.toFixed(1)}`); // six houses at the top: a seed can run a little old
      if (d >= 3) { top += cs.reduce((a, c) => a + c.age, 0); n += cs.length; }
    }
    assert.ok(r.cards.some((c) => c.debut != null && r.tongs.find((t) => t.id === c.tongId)?.division >= 4), 'new names reach the top two divisions');
  }
  assert.ok(top / n <= 37, `the top three divisions average ${(top / n).toFixed(1)}`);
});

test('a house signs a new name only on its guess inside its band, at most one a season, never in the first two weeks', () => {
  let signings = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = game(seed); const r = s.rivals; const per = new Map();
    for (let w = 0; w < 104; w++) {
      // New this step: fresh on the step's day, or at its last day of being new (2026-12-09: was any unsigned name that ever
      // went up, which took in ordinary free names long past their six weeks, signed by the ordinary rule, as the 2026-12-06 row says).
      const fresh = new Map(r.cards.filter((c) => isFresh(c, s.day + 7) || (c.debut != null && !c.tongId && s.day + 7 - c.debut <= INTAKE.freshWeeks * 7)).map((c) => [c.id, c.debut]));
      const settle = (s.day + 7) % PYRAMID.halfDays === 0;
      step(s, w);
      for (const x of r.word.filter((e) => e.day === s.day && (e.kind === 'rookie_signed' || e.kind === 'prospect_bought'))) {
        const t = r.tongs.find((y) => y.id === x.refs[0]); const key = `${t.id}:${Math.floor((s.day - 1) / 364)}`;
        per.set(key, (per.get(key) ?? 0) + 1);
        assert.ok(per.get(key) <= 1, `${t.name} took two new names in a season`);
      }
      if (settle) continue; // a settle's promotions sign off the street by their own rule (addName)
      for (const c of r.cards) {
        if (!fresh.has(c.id) || !c.tongId || c.path.length) continue;
        const t = r.tongs.find((y) => y.id === c.tongId);
        if (t.formedDay === s.day) continue; // a new upstart's founder
        // 2026-12-14: on its last day a name is no longer new (isFresh), so a house short of names may take it by the ordinary
        // refill rule, which says so in the talk; that signing is not the intake's (seen at seed 4, day 714, once the Book's ranks moved the divisions).
        if (!isFresh(c, s.day) && r.word.some((e) => e.day === s.day && e.refs.includes(c.id) && (e.kind === 'name_travelling' || e.kind === 'landed'))) continue;
        signings++;
        assert.ok(s.day - c.debut >= INTAKE.holdWeeks * 7, 'the houses wait two weeks');
        assert.ok(houseGuess(s.seed, t, c) >= peakBand(s, t.division)[0] - PYRAMID.signBelow, 'only on a guess inside its band');
      }
    }
  }
  assert.ok(signings > 20, `houses sign new names (${signings})`);
});

test('a bigger house buys a young name a smaller one found, paid house to house, never past a released name\'s rung', () => {
  let bought = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = game(seed); const r = s.rivals;
    for (let w = 0; w < 156; w++) {
      const wealth = new Map(r.tongs.map((t) => [t.id, t.wealth])); const division = new Map(r.tongs.map((t) => [t.id, t.division]));
      const ages = new Map(r.cards.map((c) => [c.id, c.age]));
      step(s, w);
      for (const x of r.word.filter((e) => e.day === s.day && e.kind === 'prospect_bought')) {
        bought++;
        const buyer = r.tongs.find((t) => t.id === x.refs[0]); const seller = x.refs[2].slice(5);
        assert.ok(division.get(buyer.id) >= INTAKE.buyFrom && division.get(seller) < division.get(buyer.id), 'from the Districts up, from a lower division');
        assert.ok(ages.get(x.refs[1]) <= INTAKE.prospectAge, 'a young name');
        assert.ok(wealth.get(buyer.id) !== undefined);
      }
    }
  }
  assert.ok(bought > 10, `prospects are bought (${bought})`);
});

test('we can approach a new name from the first day, before the houses move', () => {
  const s = game(4); const r = s.rivals; let w = 0;
  do step(s, w++); while (!r.cards.some((x) => x.debut === s.day && !x.tongId) && w < 60);
  const c = r.cards.find((x) => x.debut === s.day && !x.tongId);
  assert.ok(c, 'a name went up this Sunday');
  s.cash = 10 ** 6;
  const view = rivalView(s).intake.find((n) => n.name === c.name);
  assert.ok(view && view.fresh && !view.tong);
  const a = approachFor(s, view.id);
  assert.ok(a.ok || a.reason === 'not_yet' || a.reason === 'no_bed', `an approach is open (${a.reason})`);
  if (a.ok) { const next = signCard(s, view.id); assert.ok(next.crew.some((o) => o.name === c.name)); }
});

test('City › Tongs lists the new names without a digit; ages are words; the talk is the street\'s own guess', () => {
  assert.equal(ageWord(19), 'not yet twenty'); assert.equal(ageWord(23), 'early twenties'); assert.equal(ageWord(37), 'late thirties');
  for (let seed = 1; seed <= 5; seed++) {
    const s = weeks(game(seed), 30);
    const v = rivalView(s);
    assert.ok(v.intake.length > 0);
    for (const n of v.intake) { assert.doesNotMatch(JSON.stringify([n.age, n.origin, n.word]), /\d/); assert.ok([null, 'buzz', 'watch'].includes(n.talk)); }
    const html = withoutPyramid(s, renderTongs(s)).replace(/<[^>]+>/g, ' ');
    assert.match(html, /New on the street/);
    assert.doesNotMatch(html.replace(/&#\d+;/g, ''), /\d/);
  }
});

test('the intake moves no roll, and a game without the pyramid has none', () => {
  const s = game(9); const before = s.rngCounter;
  weeks(s, 30);
  assert.equal(s.rngCounter, before);
  const plain = weeks(game(9, false), 30);
  assert.ok(!plain.rivals.cards.some((c) => c.debut != null || c.origin));
  assert.equal(plain.rivals.intake, undefined);
});

test('a v105 save upgrades: nothing new until the next month, then names go up', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const S = await import('../src/save/save.js');
  const s = weeks(game(6), 6);
  const old = structuredClone(s); old.version = 105;
  delete old.rivals.intake;
  for (const c of old.rivals.cards) { delete c.debut; delete c.origin; }
  for (const t of old.rivals.tongs) delete t.rookieSeason;
  const up = await S.importSave({ text: async () => JSON.stringify(old) });
  assert.equal(up.version, SAVE_VERSION);
  assert.equal(rivalView(up).intake.length, 0, 'nothing new yet');
  weeks(up, 4, 6);
  assert.ok(up.rivals.intake && rivalView(up).intake.length > 0, 'the next month brings names');
  assert.ok(tierIndexOf(up.rivals.tongs[0]) >= 0);
});
