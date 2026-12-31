// Ranks, D to S (core/rank.js), the other tongs' S-ranks (core/stars.js), and the screens that show them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { createNewGame, SAVE_VERSION } = await import('../src/core/state.js');
const { importSave } = await import('../src/save/save.js');
const { rankParts, rankFor, rankOf, ownRank, callingOf, waysUp, noteRanks, dailyRanks, sMoment, seenS, isFighter } = await import('../src/core/rank.js');
const { starsOf, chooseStars } = await import('../src/core/stars.js');
const { dossierOf, cardToOperative, operativeToCard } = await import('../src/core/dossier.js');
const { ratingOf, cardRating } = await import('../src/core/rating.js');
const { generateRecruit } = await import('../src/core/recruits.js');
const { weeklyRivals, wordFor } = await import('../src/core/rivals.js');
const { CALLINGS, STARS } = await import('../src/data/rank.js');
const { STAT_INFO } = await import('../src/data/stats.js');
const { ROLE_PROFILES } = await import('../src/data/recruitPools.js');
const { gainXp } = await import('../src/core/development.js');

const low = Object.fromEntries(Object.keys(STAT_INFO).map((k) => [k, 5]));
const st = (over) => ({ ...low, ...over });

test('the bars: best stat alone', () => {
  for (const [n, r] of [[11, 'D'], [12, 'C'], [14, 'C'], [15, 'B'], [16, 'B'], [17, 'A'], [18, 'A'], [19, 'S'], [20, 'S']]) assert.equal(rankFor(st({ tech: n })), r, `Hacking ${n}`);
});

test('a related area within a point adds 1, up to 2; the same area, an unrelated one and a far one add nothing', () => {
  assert.equal(rankFor(st({ combat: 18, tech: 18 })), 'S', "the owner's example: 18 Shooting and 18 Hacking");
  assert.equal(rankParts(st({ combat: 18, tech: 17 })).score, 19);
  assert.equal(rankParts(st({ combat: 18, tech: 16 })).score, 18, 'two points off');
  assert.equal(rankParts(st({ combat: 18, closeCombat: 18, marksmanship: 18 })).score, 18, 'one talent, not three');
  assert.equal(rankParts(st({ tech: 18, medical: 18 })).score, 18, 'not related');
  assert.equal(rankParts(st({ combat: 16, tech: 16, stealth: 16, cool: 16 })).score, 18, 'never more than 2');
  assert.equal(rankParts(st({ medical: 17, tech: 17, stealth: 17 })).score, 18, 'level at the top: the area with company leads');
});

test("traits, gear, wounds and tiredness don't count, and hired help and the dead have no letter", () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' }); const op = s.crew[0]; const before = rankOf(op);
  const worn = { ...op, traits: ['chromed'], condition: { ...op.condition, fatigue: 100, injury: 'light', injuryDays: 4 } };
  assert.equal(rankOf(worn), before);
  assert.equal(ownRank({ ...op, freelance: true }), null);
  assert.equal(ownRank({ ...op, condition: { ...op.condition, injury: 'dead' } }), null);
});

test('every way up offered is enough on its own, and none is offered at S', () => {
  const s = createNewGame({ seed: 9, startCrew: 'fresh' });
  for (let i = 0; i < 60; i++) {
    const r = generateRecruit(s, {}); const { next, ways } = waysUp(r.stats);
    assert.ok(ways.length >= 1);
    for (const w of ways) { const up = rankFor({ ...r.stats, [w.stat]: w.to }); assert.ok(up <= next || up === 'S', `${rankFor(r.stats)} to ${next}: ${w.stat} ${w.to} gives ${up}`); assert.notEqual(up, rankFor(r.stats)); }
  }
  assert.deepEqual(waysUp(st({ tech: 19 })), { next: null, ways: [] });
});

test('going up is news once; slipping back and climbing again is not; S is for life and waits for its moment', () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' }); const op = s.crew[0];
  op.stats = st({ [ROLE_PROFILES[op.role].primary]: 16 }); op.rankBest = 'C'; s.crew = [op];
  const ups = noteRanks(s);
  assert.deepEqual(ups.map((u) => [u.from, u.to]), [['C', 'B']]);
  assert.match(op.history.at(-1), /reached B-rank/);
  op.stats = st({ tech: 13 }); assert.equal(rankOf(op), 'C', 'B can slip'); assert.equal(noteRanks(s).length, 0);
  op.stats = st({ tech: 15 }); assert.equal(noteRanks(s).length, 0, 'no second message for the same letter');
  assert.equal(sMoment(s), null);
  op.stats = st({ tech: 19 }); dailyRanks(s);
  assert.equal(s.inbox[0].id, `rank-${op.id}-S-${s.day}`);
  assert.equal(sMoment(s), op);
  op.stats = st({ tech: 12 }); assert.equal(rankOf(op), 'S', 'for life');
  assert.equal(sMoment(seenS(s, op.id)), null);
});

test('growth itself is noticed on the next look, even a runner first grown today', () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' }); const op = s.crew[0];
  op.stats = st({ tech: 11 }); op.potential = st({ tech: 20 }); delete op.rankBest; op.role = 'tech'; s.crew = [op];
  gainXp(op, s.crew, 'tech', 400, s.day);
  assert.ok(op.stats.tech >= 12);
  assert.equal(noteRanks(s).length, 1);
});

test('what they do: their role until a second area adds and they are B or better; every name fits a card', () => {
  assert.equal(callingOf({ role: 'muscle', stats: st({ combat: 18, tech: 18 }) }), 'combat hacker');
  assert.equal(callingOf({ role: 'muscle', stats: st({ combat: 18 }) }), 'muscle');
  assert.equal(callingOf({ role: 'muscle', stats: st({ combat: 12, tech: 12 }) }), 'muscle', 'not at C');
  for (const [role, names] of Object.entries(CALLINGS)) {
    assert.ok(ROLE_PROFILES[role], role);
    for (const [k, name] of Object.entries(names)) { assert.ok(STAT_INFO[k], k); assert.ok(name.length <= 14, name); }
  }
});

test("the city has ten S-ranks, six or more of them fighters, two at most in a tong, and nobody else's stats reach S", () => {
  for (const seed of [1, 7, 1234]) {
    const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); const stars = starsOf(s.rivals);
    assert.equal(stars.length, STARS.aim);
    assert.ok(stars.filter((c) => c.star === 'fight').length >= STARS.fighters);
    const per = {}; for (const c of stars) per[c.tongId] = (per[c.tongId] ?? 0) + 1;
    assert.ok(Math.max(...Object.values(per)) <= STARS.perTong);
    for (const c of s.rivals.cards) {
      const d = dossierOf(s, c);
      assert.equal(rankFor(d.stats) === 'S', !!c.star, c.name);
      if (c.star === 'fight') assert.ok(isFighter(d.stats), c.name);
      for (const [k, n] of Object.entries(d.stats)) assert.ok(n >= 1 && n <= 20 && d.potential[k] >= n, `${c.name} ${k}`);
    }
    const off = s.rivals.cards.map((c) => { const d = dossierOf(s, c); return Math.abs(ratingOf({ ...d, ...d.career, tier: d.quality }) - cardRating(c)); }).sort((a, b) => a - b);
    assert.ok(off.at(-1) <= 2, `the hidden rating still fits everyone within 2 (worst ${off.at(-1)})`);
  }
});

test('over four years the city keeps 8 to 12, and a new one makes the street talk', () => {
  const s = createNewGame({ seed: 3, startCrew: 'fresh', pyramid: true }); let talked = 0; let short = 0;
  s.rivals.cards = s.rivals.cards.filter((c, i, all) => !c.star || starsOf({ cards: all }).indexOf(c) > 3); // four gone at once
  for (let w = 1; w <= 208; w++) {
    s.day = w * 7; weeklyRivals(s);
    const n = starsOf(s.rivals).length; assert.ok(n <= 12); if (w > 26 && n < 8) short++;
    const say = s.rivals.word.find((x) => x.kind === 'new_star' && x.day === s.day); if (say) { talked++; const v = wordFor(s, say); assert.ok(v?.name && v.tong); }
  }
  assert.ok(talked >= 4, `talked ${talked}`); assert.ok(short <= 10, `${short} weeks under 8`);
});

test("signing a rival's S brings an S; one of ours who leaves stays one", () => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh', pyramid: true }); const card = starsOf(s.rivals)[0];
  const op = cardToOperative(s, card, {});
  assert.equal(rankOf(op), 'S'); assert.equal(op.rankBest, 'S');
  const back = operativeToCard(s, op); assert.ok(back.star);
  assert.equal(rankFor(dossierOf(s, back).stats), 'S');
});

test('no lead walks in at S-rank', () => {
  const s = createNewGame({ seed: 2, startCrew: 'fresh' });
  for (let i = 0; i < 600; i++) assert.notEqual(rankFor(generateRecruit(s, { quality: 'veteran' }).stats), 'S');
});

test('an older save gets its ranks quietly, and the city its S-ranks', async () => {
  const s = createNewGame({ seed: 11, startCrew: 'fresh', pyramid: true });
  s.version = 158; delete s.sRanks; for (const op of s.crew) delete op.rankBest; for (const c of s.rivals.cards) delete c.star;
  s.crew[0].stats = st({ tech: 19 });
  const up = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION);
  assert.equal(up.crew[0].rankBest, 'S'); assert.equal(sMoment(up), null, 'no moment for something that happened long ago');
  assert.equal(starsOf(up.rivals).length, STARS.aim);
  assert.equal(noteRanks(up).length, 0);
  chooseStars(up); assert.equal(starsOf(up.rivals).length, STARS.aim);
});
