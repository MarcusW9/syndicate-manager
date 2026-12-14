// E1 (2026-11-14): houses have habits. (The city pyramid, 2026-12-05: 72 tongs, so habits spread evenly and the card total is larger.) A habit is fixed, two houses at most share one, a house lets names go by its habit and
// signs by fit, a released name does not climb inside a season, and nothing moves a roll. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { weeklyRivals, rivalView, tongTier } from '../src/core/rivals.js';
import { ceilingOf, rosterOf, tierIndexOf, releaseFor, stalled, pickHabit } from '../src/core/houses.js';
import { buyoutAmount, persuasion, cardToOperative, readFor, findCard } from '../src/core/dossier.js';
import { baseScore } from '../src/core/book.js';
import { HABITS, HABIT_IDS, HABIT, BOOK } from '../src/data/rivals.js';

const game = (seed = 42, pyramid = true) => createNewGame({ seed, startCrew: 'fresh', pyramid });
const step = (s, w) => { s.day = 7 * (w + 1); weeklyRivals(s); };

test('a habit never changes, every tong has one, and no more than two active tongs share it (the pyramid: spread evenly)', () => {
  // The pyramid (2026-12-05): 72 tongs cannot keep to two a habit, so the habits spread evenly: no habit more than two past an even share (one, until the intake changed the draws, 2026-12-06).
  for (const pyramid of [false, true]) for (let seed = 1; seed <= (pyramid ? 6 : 12); seed++) {
    const s = game(seed, pyramid); const r = s.rivals;
    const habits = new Map(r.tongs.map((t) => [t.id, t.habit]));
    for (let w = 0; w < 104; w++) {
      step(s, w);
      for (const t of r.tongs) { if (!habits.has(t.id)) habits.set(t.id, t.habit); assert.equal(t.habit, habits.get(t.id), 'a habit never changes'); assert.ok(HABIT_IDS.includes(t.habit)); }
      const live = r.tongs.filter((t) => t.status === 'active').length;
      const most = pyramid ? Math.ceil(live / HABIT_IDS.length) + 2 : HABIT.maxShared; // 2026-12-06: folds can thin one habit for a while; new houses take the least used, so it comes back
      for (const h of HABIT_IDS) assert.ok(r.tongs.filter((t) => t.status === 'active' && t.habit === h).length <= most, `seed ${seed} week ${w}: ${h}`);
    }
  }
});

test('the habit draw is a hash of the seed and the tong, never the rng counter', () => {
  const s = game(5);
  const before = s.rngCounter;
  const a = pickHabit(s.seed, s.rivals, 'some-house');
  assert.equal(pickHabit(s.seed, s.rivals, 'some-house'), a);
  assert.notEqual(pickHabit(s.seed, s.rivals, 'some-house', a), a, 'a founder\'s new house differs from the one it left');
  for (let w = 0; w < 30; w++) step(s, w);
  assert.equal(s.rngCounter, before);
});

test('releases: never a head, never twice in four weeks, only by the habit, an old house lets nobody go (a house over its ceiling sheds one a week)', () => {
  let released = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = game(seed); const r = s.rivals; const lastRelease = new Map();
    for (let w = 0; w < 156; w++) {
      const before = new Map(r.cards.map((c) => [c.id, c.tongId]));
      const divisionWas = new Map(r.tongs.map((t) => [t.id, t.division]));
      step(s, w);
      for (const c of r.cards) {
        const was = before.get(c.id);
        const line = r.word.find((x) => x.kind === 'let_go' && x.day === s.day && x.refs[0] === c.id);
        if (!was || c.tongId || !line) continue;
        const by = line.refs[1]; // the house that let them go (with 72 tongs a name can move and be let go in one week)
        if (r.tongs.find((x) => x.id === by)?.division < divisionWas.get(by)) continue; // the pyramid's drop: a house that goes down loses its best name, whatever its habit
        released++;
        const t = r.tongs.find((x) => x.id === by);
        assert.notEqual(t.headId, c.id, 'a head is never released');
        const had = [...before.values()].filter((id) => id === t.id).length;
        assert.ok(t.habit !== 'oldhouse' || had > ceilingOf(t), 'an old house lets nobody go (but over its ceiling)');
        assert.ok(had > ceilingOf(t) || !lastRelease.has(t.id) || s.day - lastRelease.get(t.id) >= HABIT.releaseGapWeeks * 7, 'no house releases twice inside four weeks (but over its ceiling: one a week)');
        lastRelease.set(t.id, s.day);
        assert.equal(c.fromTong, t.id);
        assert.equal(c.path.at(-1).tongId, t.id, 'the trail remembers the house they left');
      }
    }
  }
  assert.ok(released > 20, `releases happen (${released})`);
});

test('rosters stay inside their ceiling and the card total stays bounded over ten seasons', () => {
  // The pyramid (2026-12-05): about 300 cards for 72 tongs, and a house dropped into an upstart division (two or three names) is over
  // its ceiling for a few weeks: it sheds one a week until it fits.
  for (const pyramid of [false, true]) for (let seed = 1; seed <= 4; seed++) {
    const s = game(seed, pyramid); const r = s.rivals; const last = new Map();
    const [lo, hi] = pyramid ? [220, 420] : [34, 46];
    for (let w = 0; w < 52 * 10; w++) {
      step(s, w);
      assert.ok(r.cards.length >= lo && r.cards.length <= hi, `seed ${seed} week ${w}: ${r.cards.length} cards`);
      for (const t of r.tongs.filter((x) => x.status === 'active')) {
        const n = rosterOf(r, t).length; const was = last.get(t.id);
        const shedding = pyramid && was && (was.division !== t.division || n < was.n);
        assert.ok(n <= Math.max(ceilingOf(t), 3) || shedding, `${t.name} (${t.habit}) has ${n}`);
      }
      for (const t of r.tongs) last.set(t.id, { n: rosterOf(r, t).length, division: t.division });
    }
  }
});

test('a released name does not land at a higher tier than it left inside a season', () => {
  // The pyramid (2026-12-05): the rung follows the name for the season, even through a small house that signs and sells it on, and the
  // house it lands at is judged by the size it had while the name was there (a house can grow a tier in the same week).
  let landed = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = game(seed); const r = s.rivals; const pending = new Map(); const tiers = new Map(); // tong -> lowest tier seen since a week
    for (let w = 0; w < 156; w++) {
      const before = new Map(r.cards.map((c) => [c.id, c.tongId]));
      const was0 = new Map(r.tongs.map((t) => [t.id, tierIndexOf(t)]));
      step(s, w);
      for (const t of r.tongs) { const ix = Math.min(was0.get(t.id) ?? Infinity, tierIndexOf(t)); tiers.set(t.id, [...(tiers.get(t.id) ?? []), [w, ix]]); }
      const lowSince = (id, w0) => Math.min(...(tiers.get(id) ?? []).filter(([x]) => x >= w0).map(([, ix]) => ix));
      for (const c of r.cards) {
        const was = before.get(c.id);
        if (was && !c.tongId && r.word.some((x) => x.kind === 'let_go' && x.day === s.day && x.refs[0] === c.id)) pending.set(c.id, { ix: c.fromTier, day: s.day, w, n: c.path.length });
        if (pending.has(c.id) && (c.tongId || c.path.length > pending.get(c.id).n)) {
          const p = pending.get(c.id); pending.delete(c.id); landed++;
          const at = c.path[p.n]?.tongId ?? c.tongId; // the first house after the release (it may have sold them on already)
          if (s.day - p.day < 364) assert.ok(lowSince(at, p.w) <= p.ix, `seed ${seed}: ${c.id} climbed`);
        }
      }
    }
  }
  assert.ok(landed > 10, `released names land somewhere (${landed})`);
});

test('a stalled name needs half a year with no rise, and a fresh house starts the clock again', () => {
  const card = { age: 30, rating: 50, best: 50, bestDay: 1 };
  assert.equal(stalled(card, 100), false);
  assert.equal(stalled(card, 1 + HABIT.stallWeeks * 7), true);
  assert.equal(stalled({ ...card, age: 22 }, 400), false, 'the young are never stalled');
});

test('the house rules: a short table asks more to let one go, an old house asks more to be convinced, a workshop name brings kit, the slate flatters a workshop', () => {
  const s = game(7); s.cash = 90000; const r = s.rivals;
  const pick = (habit) => r.tongs.find((t) => t.habit === habit);
  const base = r.tongs[0];
  const plain = { ...base, habit: 'grinder' };
  assert.equal(buyoutAmount({ ...plain, habit: 'boutique' }, 1000) > buyoutAmount(plain, 1000), true);
  assert.ok(Math.abs(buyoutAmount({ ...plain, habit: 'boutique' }, 2000) / buyoutAmount(plain, 2000) - HABIT.buyoutBoutique) < 0.05);
  const card = r.cards.find((c) => c.tongId && c.id !== r.tongs.find((t) => t.id === c.tongId).headId);
  const t = r.tongs.find((x) => x.id === card.tongId);
  t.habit = 'grinder'; const p1 = persuasion(s, card).premium;
  t.habit = 'oldhouse'; const p2 = persuasion(s, card).premium;
  assert.equal(p2, Math.min(0.35, Math.round((p1 + HABIT.oldHousePremium) * 100) / 100));
  // A workshop name brings one piece of standard-tier kit, for a role that has some.
  t.habit = 'workshop';
  const kitRole = r.cards.find((c) => ['muscle', 'tech', 'medic', 'face', 'driver'].includes(c.role));
  const kitTong = pick('workshop') ?? t;
  kitRole.tongId = kitTong.id; kitTong.habit = 'workshop';
  const op = cardToOperative(s, kitRole);
  assert.ok(op.gear.armour || op.gear.implants.length || op.gear.bag.length, 'a workshop name brings kit');
  kitTong.habit = 'grinder';
  const bare = cardToOperative(s, kitRole);
  assert.ok(!bare.gear?.armour && !(bare.gear?.implants ?? []).length && !(bare.gear?.bag ?? []).length, 'other houses bring none');
  // The slate flatters a workshop.
  const cand = { runnerId: 'x', fame: 'known', form: 0, age: 30, style: null, habit: null };
  assert.equal(baseScore(s, { ...cand, habit: 'workshop' }) - baseScore(s, cand), 10 * BOOK.habitSkew.workshop); // the score is in tenths since 2026-12-13
  assert.equal(HABIT.workshopKit, 6);
});

test('the view shows a house\'s habit as an id and the profile notes a workshop or an old house', () => {
  const s = game(9);
  for (let w = 0; w < 10; w++) step(s, w);
  const v = rivalView(s);
  for (const t of v.tiers.flatMap((x) => x.tongs)) assert.ok(HABITS[t.habit], 'a habit id the wording knows');
  const t = s.rivals.tongs.find((x) => x.habit);
  const card = s.rivals.cards.find((c) => c.tongId === t.id && c.id !== t.headId);
  t.habit = 'workshop';
  assert.equal(readFor(s, card).note, null, 'nothing until the name has been watched');
  s.rivals.scouted[card.id] = 1;
  assert.equal(readFor(s, card).note, 'workshop');
  t.habit = 'oldhouse';
  assert.equal(readFor(s, card).note, 'oldhouse');
  t.habit = 'boutique';
  assert.equal(readFor(s, card).note, null);
});

test('a v66 save upgrades: every tong gets a habit (two at most alike), every card its best and trail', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const S = await import('../src/save/save.js');
  const s = game(3, false); // a v66 save had no pyramid
  for (let w = 0; w < 12; w++) step(s, w);
  const old = structuredClone(s);
  old.version = 66;
  for (const t of old.rivals.tongs) { delete t.habit; delete t.releasedDay; delete t.signedSeason; }
  for (const c of old.rivals.cards) { delete c.best; delete c.bestDay; delete c.path; }
  delete old.rivals.keptSeason;
  const freeCard = old.rivals.cards.find((c) => !c.tongId); if (freeCard) freeCard.fromTong = old.rivals.tongs[0].id;
  const up = await S.importSave({ text: async () => JSON.stringify(old) });
  assert.equal(up.version, SAVE_VERSION);
  for (const t of up.rivals.tongs) assert.ok(HABIT_IDS.includes(t.habit));
  const had = new Set(old.rivals.tongs.map((t) => t.id)); // the save then joins the pyramid (v105): the city's new tongs come after
  const theirs = up.rivals.tongs.filter((t) => had.has(t.id));
  for (const h of HABIT_IDS) assert.ok(theirs.filter((t) => t.status === 'active' && t.habit === h).length <= HABIT.maxShared);
  for (const c of up.rivals.cards) { assert.equal(c.best, c.rating); assert.equal(c.bestDay, old.day); assert.ok(Array.isArray(c.path)); }
  if (freeCard) assert.equal(up.rivals.cards.find((c) => c.id === freeCard.id).path[0].tongId, old.rivals.tongs[0].id);
  assert.ok(theirs.every((t) => t.habit === pickHabit(up.seed, { tongs: theirs.filter((x) => theirs.indexOf(x) < theirs.indexOf(t)) }, t.id)), 'the same rule as a new game, in order');
});

test('the Come and gone strip carries a let go and a landing, never a folded tong as a destination', () => {
  let letGo = 0; let landed = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = game(seed);
    for (let w = 0; w < 80; w++) {
      step(s, w);
      for (const m of rivalView(s).moves) {
        if (m.word === 'let_go') letGo++;
        if (m.from && m.to) landed++;
        if (m.to) assert.equal(s.rivals.tongs.find((t) => t.id === m.to.id).status, 'active');
      }
    }
  }
  assert.ok(letGo > 0 && landed > 0, `saw ${letGo} let go and ${landed} landings`);
});
