// The other tongs (DESIGN.md 2026-11-08 "No league"; drafts/PROPOSAL-phase-3.md part C; slice C1).
// Peers, not gangs: they never raid, never touch heat, halls or opening favours. The player sees
// no table, rating or position: `rivalView` is the one view the UI reads (word keys, never
// sentences; no number values). Read-only for play: nothing here moves a roll, pay or heat.
//
// ISOLATION: everything here uses `hashRng` only, never `nextRng`, so `state.rngCounter` and every
// other roll stay exactly where they were. The weekly step runs on its own key, 'rivals:<day>'.
// Pure logic: 32-bit integer hashing over ASCII keys, whole numbers stored (C.1 rule 7).

import { hash, hashRng, pick } from './rng.js';
import { CULTURES, ROLE_PROFILES } from '../data/recruitPools.js';
import { HABIT, HABITS, NAMING, RIVAL_HOMES, RIVALS, STYLES, BRASS_ANCHOR, RESERVED_NAMES, THREAD_CONTINUES, FORMER_KINDS, BOOK_LEAD, FEUD_KINDS } from '../data/rivals.js';
import { cardRating, ratingOf, ratingWord, tierWord } from './rating.js';
import { rankOf } from './tong.js';
import { publishBook } from './book.js';
import { overreachStep, noteBooks, wageBill, upkeepOf, inSale, addToSale, salesInView } from './overreach.js';
import { pickHabit, topTierFor, carryCap, floorOf, tierIndexOf, noteBest, releaseFor, placeFor, wants, pushPath, ceilingOf, rosterOf, seasonOf, stalled, isQuiet, quietStep, houseShape, lookingFor, unsettledOf } from './houses.js';
import { houseLevel, houseReadOf, ageOf as readAge } from './reads.js';
import { scoutRank } from './dossier.js';
import { chooseStars, starsStep } from './stars.js';
import { fameOf } from './fame.js';
import { TONG_RANKS } from '../data/tong.js';
import { NAMES } from '../config/names.js';
import { DIVISIONS, PYRAMID } from '../data/pyramid.js';
import { pyramidWeek, peakBand, isLight, newPyramid } from './pyramid.js';
import { intakeStep, isFresh, originLine, talkOf, startingOut, ageWord, houseGuess } from './intake.js';
import { INTAKE } from '../data/intake.js';
import { noteJobMeeting } from './feuds.js';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));
const DAYS_PER_SEASON = 364;
const absWeek = (day) => Math.floor((day - 1) / 7);
const isSeasonEnd = (day) => (day - 1) % DAYS_PER_SEASON === DAYS_PER_SEASON - 1; // the Sunday before a new season
const takenNames = (state, r) => new Set([...r.cards.map((c) => c.name), ...(state.crew ?? []).map((o) => o.name)]);
const slug = (name) => name.replace(/^\w+ \w+(?= )/, (first) => NAMING.corporate.ids[first] ?? first).toLowerCase().replace(/&/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

function shuffle(rng, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// --- Halls, tiers ---

/** How many halls a tong's prestige and wealth support (1-5). */
export function hallsFor(prestige, wealth) {
  let n = 1;
  while (n < RIVALS.marks.length && prestige >= RIVALS.marks[n].prestige && wealth >= RIVALS.marks[n].wealth) n++;
  return n;
}
export const tongTier = (tong) => tierWord(tong);

// --- Cards ---

const ageCurve = (age) => (age <= 24 ? 0.7 : age <= 29 ? 0.85 : age <= 37 ? 1 : age <= 44 ? 0.95 : 0.85);
const fameForRating = (r) => (r < 25 ? 'unknown' : r < 45 ? 'known' : r < 65 ? 'respected' : 'elite');

function makeName(rng, taken) {
  const ok = (s) => !RESERVED_NAMES.includes(s);
  for (let i = 0; i < 40; i++) {
    const culture = pick(rng, CULTURES);
    const given = pick(rng, culture.given.filter(ok));
    const name = `${given} ${pick(rng, culture.surnames.filter(ok))}`;
    if (!taken.has(name)) { taken.add(name); return name; }
  }
  return `${pick(rng, CULTURES[0].given)} ${pick(rng, CULTURES[0].surnames)}`;
}

function makeCard(r, rng, taken, { tong = null, home, day, head = false, young = false, base, peakRange = null, age: ageGiven = null, peak: peakGiven = null, rookie = 1, origin = null, debut = null }) {
  r.seq += 1;
  const age = ageGiven ?? (head ? between(rng, [40, 54]) : young ? between(rng, [18, 24]) : between(rng, [22, 50]));
  // The city pyramid (2026-12-05): a name drawn for a division takes its peak from that division's band (a head a little above it).
  const peak = peakGiven ?? (peakRange ? clamp(between(rng, peakRange) + (head ? 4 : 0), 12, 92) : clamp(Math.round((base ?? 30 + rng() * 30) + (rng() * 20 - 5)), 12, 92));
  const rating = clamp(Math.round(peak * ageCurve(age) * rookie), 5, 95); // the intake (2026-12-06): a new name starts raw
  return {
    ...(origin ? { origin } : {}), ...(debut != null ? { debut } : {}), // the intake: where they come from; the day they went up on the street
    id: `c${r.seq}`, name: makeName(rng, taken), tongId: tong, home, role: pick(rng, Object.keys(ROLE_PROFILES)),
    rating, age, peak, form: between(rng, [-2, 2]), fame: fameForRating(rating), since: day,
    runnerId: `c${r.seq}`, formerOf: null, best: rating, bestDay: day, path: [],
  };
}

// --- Seeding ---

/**
 * The city pyramid (2026-12-05): 72 houses can use up a style's names (the quiet kit has 21), so a style that has none left
 * hands the house to the next style that has. Without the pyramid this is tongNameFor exactly. Returns { named, style }.
 */
function houseNameFor(rng, style, used, pyramid) {
  const named = tongNameFor(rng, style, used, pyramid);
  if (named || !pyramid) return { named, style };
  for (const other of STYLES.filter((x) => x !== style)) { const n = tongNameFor(rng, other, used, true); if (n) return { named: n, style: other }; }
  return { named: null, style };
}
function tongNameFor(rng, style, used, pyramid = false) {
  for (let i = 0; i < 60; i++) {
    const kit = pyramid ? { ...NAMING[style], last: [...NAMING[style].last, ...(NAMING[style].more ?? [])] } : NAMING[style];
    if (style === 'street') {
      const place = pick(rng, kit.places);
      const name = `${place.name} ${pick(rng, kit.last)}`;
      if (!used.has(name)) return { name, home: place.home };
    } else {
      const name = `${pick(rng, kit.first)} ${pick(rng, kit.last)}`;
      if (!used.has(name)) return { name, home: null };
    }
  }
  return null;
}

/** A new set of rivals for this game, from hashRng(seed, 'rivals'). Same seed, same tongs. */
export function seedRivals(state) {
  const rng = hashRng(state.seed, 'rivals');
  const r = { tongs: [], cards: [], word: [], threads: [], book: null, seq: 0, offer: null, scouted: {}, houseRead: {}, quietSince: 0, keptSeason: null, sales: [], lastScout: null, offerSeq: 0, nextOfferDay: 0 };
  const styles = shuffle(rng, [...STYLES, ...Array.from({ length: Math.max(0, RIVALS.tongs - STYLES.length) }, () => pick(rng, STYLES))]);
  const homes = shuffle(rng, [...RIVAL_HOMES, ...RIVAL_HOMES]);
  const usedNames = new Set(); const takenPeople = new Set((state.crew ?? []).map((o) => o.name));
  // The city pyramid (2026-12-05): each division filled to its size (ours counts in its own), styles drawn per tong.
  const plan = state.pyramid
    ? DIVISIONS.flatMap((d, i) => Array.from({ length: d.size - (state.pyramid.division === i ? 1 : 0) }, () => ({ style: pick(rng, STYLES), division: i })))
    : styles.slice(0, RIVALS.tongs).map((style) => ({ style, division: null }));
  const ctx = { usedNames, takenPeople, homes, h: 0 };
  for (const { style, division } of plan) seedTong(state, r, rng, style, division, ctx);
  for (let i = 0; i < RIVALS.freeNames; i++) {
    r.cards.push(makeCard(r, rng, takenPeople, { home: pick(rng, RIVAL_HOMES), day: state.day ?? 1, young: rng() < 0.6, base: 24 + rng() * 26 }));
  }
  r.nextOfferDay = (state.day ?? 1) + offerGap(state, r);
  chooseStars(state, r); // the city's ten or so S-ranks (core/stars.js); its own order, no roll
  return r;
}


/** One seeded tong (seedRivals, and joinPyramid's fill): its name, prestige by division, its habit and its names. */
function seedTong(state, r, rng, styleWanted, division, ctx) {
  const { named, style } = houseNameFor(rng, styleWanted, ctx.usedNames, !!state.pyramid);
  if (!named) return null;
  ctx.usedNames.add(named.name);
  const home = named.home ?? ctx.homes[ctx.h++ % ctx.homes.length];
  const prestige = between(rng, division == null ? RIVALS.startPrestige : DIVISIONS[division].prestige);
  const wealth = between(rng, RIVALS.startWealth) + prestige * 60;
  const habit = pickHabit(state.seed, r, slug(named.name));
  const tong = {
    id: slug(named.name), name: named.name, home, style, habit, releasedDay: null, signedSeason: null, strain: 0, bills: [], income: [], shoppedDay: null, prestige, wealth, halls: hallsFor(prestige, wealth),
    depth: 0, regard: 0, poorWeeks: 0, splitDay: 0, foldedDay: null, headId: null, status: 'active', formedDay: state.day ?? 1,
    aim: between(rng, RIVALS.styles[style].aim), aimDay: state.day ?? 1,
  };
  if (division != null) tong.division = division;
  tong.depth = Math.round(2 + tong.halls * 3 + rng() * 3);
  const n = between(rng, division != null && isLight(division) ? PYRAMID.lightRoster : HABITS[habit].roster);
  const base = 20 + prestige * 0.8;
  const peakRange = division != null ? peakBand(state, division) : null;
  for (let i = 0; i < n; i++) {
    const card = makeCard(r, rng, ctx.takenPeople, { tong: tong.id, home, day: state.day ?? 1, head: i === 0, base: i === 0 ? base + 8 : base, peakRange });
    r.cards.push(card);
    if (i === 0) tong.headId = card.id;
  }
  r.tongs.push(tong);
  return tong;
}

/**
 * Step 2's migration (save v105, 2026-12-05): a game made before the pyramid joins it. We are placed by rank and fame
 * (`division`, from core/pyramid.js startDivisionFor); the tongs we know are spread by prestige, each into the highest
 * division whose starting band it reaches, a full division sending the overflow down; then every division is filled
 * to its size with new houses drawn for it. Own key ('pyramid-join'): no roll moves.
 */
export function joinPyramid(state, division = 0) {
  const r = state.rivals;
  if (!r || state.pyramid) return state;
  state.pyramid = newPyramid(division);
  const rng = hashRng(state.seed, 'pyramid-join');
  const room = DIVISIONS.map((d, i) => d.size - (i === division ? 1 : 0));
  const wanted = (t) => DIVISIONS.reduce((best, d, i) => (t.prestige >= d.prestige[0] ? i : best), 0);
  const active = r.tongs.filter((t) => t.status === 'active').sort((a, b) => b.prestige - a.prestige || (a.id < b.id ? -1 : 1));
  for (const t of active) {
    let d = wanted(t);
    while (d > 0 && room[d] <= 0) d -= 1;
    if (room[d] <= 0) d = room.findIndex((n) => n > 0);
    if (d < 0) { t.division = 0; continue; }
    t.division = d; room[d] -= 1;
  }
  const ctx = { usedNames: new Set(r.tongs.map((t) => t.name)), takenPeople: new Set([...r.cards.map((c) => c.name), ...(state.crew ?? []).map((o) => o.name)]), homes: shuffle(rng, [...RIVAL_HOMES, ...RIVAL_HOMES]), h: 0 };
  room.forEach((n, d) => { for (let i = 0; i < n; i++) seedTong(state, r, rng, pick(rng, STYLES), d, ctx); });
  return state;
}

/** Days until the next free name is put forward: 3 to 6 weeks, from a hash (so it is random but never moves a roll). */
export const offerGapFor = (state, r) => offerGap(state, r);
function offerGap(state, r) {
  const weeks = RIVALS.freeGap[0] + Math.floor(hashRng(state.seed, 'free-name', r.offerSeq++)() * (RIVALS.freeGap[1] - RIVALS.freeGap[0] + 1));
  return weeks * 7;
}

// --- The weekly step ---

const tongById = (r, id) => r.tongs.find((t) => t.id === id);
const cardsOf = (r, tongId) => r.cards.filter((c) => c.tongId === tongId);
/** Add talk, unless the same thing was said about the same tong or name in the last four weeks. */
const say = (r, day, kind, refs) => {
  if (r.word.some((w) => w.kind === kind && w.refs[0] === refs[0] && day - w.day < RIVALS.wordWeeks * 7)) return;
  r.word.push({ day, kind, refs });
};

// --- C4 (DESIGN.md 2026-11-09 "C4: rivals feel alive"): stories told in beats, and names we let go. ---
// No roll here: every beat is read off state the weekly step already changed. Keys are absolute weeks.

const FAME_ORDER = ['unknown', 'known', 'respected', 'elite'];
const bandOf = (rating) => RIVALS.cardBands.filter((b) => rating >= b).length; // matches dossier.js tierForRating (a test checks)
const openThread = (r, tongId, family) => r.threads.find((t) => t.open && t.tongId === tongId && t.family === family);
/** Open a thread, unless this tong already has an open one in this family (one at a time). */
function startThread(r, day, tongId, family, stage) {
  if (openThread(r, tongId, family)) return null;
  const th = { id: `${tongId}:${family}:${absWeek(day)}`, tongId, family, stage, startWeek: absWeek(day), lastBeatWeek: absWeek(day), open: true, calm: 0 };
  r.threads.push(th);
  return th;
}
/** A thread moves on: it says its next beat, and may close. */
function beat(r, th, day, stage, kind, refs, close = false) {
  th.stage = stage; th.lastBeatWeek = absWeek(day); th.open = !close;
  say(r, day, kind, refs);
}
/** A card joins a tong: a beat for an open founding or rise story there, else ordinary talk; and a line if it was ours. */
export function moveCard(r, day, card, to, kind = null) {
  const from = card.tongId ?? card.fromTong;
  if (card.tongId) pushPath(card, card.tongId, day);
  carryCap(r, card, day);
  delete card.quiet; card.tongId = to.id; card.home = to.home; card.since = day; delete card.fromTong; delete card.fromTier; card.bestDay = day; to.signedSeason = seasonOf(day); // a new house, a fresh half-year before a name counts as stalled
  const story = openThread(r, to.id, 'founding') ?? openThread(r, to.id, 'rise');
  if (story?.family === 'founding') beat(r, story, day, 'first_runner', 'founding_end', [to.id, card.id], true);
  else if (story) beat(r, story, day, 'poaching', 'rise_end', [to.id, card.id], true);
  else if (!card.formerOf && kind !== false) { if (kind) say(r, day, kind, from ? [to.id, card.id, 'from:' + from] : [to.id, card.id]); else if (from && from !== to.id) say(r, day, 'landed', [card.id, to.id, 'from:' + from]); else say(r, day, 'name_travelling', [card.id, to.id]); }
  if (card.formerOf) say(r, day, 'former_signed', [card.id, to.id]);
}
/** A card leaves a tong for the free pool. */
function release(r, day, card, tongId, kind = 'went_free') {
  delete card.quiet; delete card.listedDay; card.tongId = null; card.fromTong = tongId; card.since = day; // a listed name let go is a free name on the sale, no longer the house's
  const origin = tongById(r, tongId); if (origin) card.fromTier = tierIndexOf(origin); // the rung they left from
  pushPath(card, tongId, day);
  say(r, day, kind, [card.id, tongId]);
  if (card.formerOf) say(r, day, 'former_free', [card.id]);
}
/** End of the week: calm ends a decline, a new tong's first room, timeouts, and a bounded list. */
function threadsStep(r, day) {
  const w = absWeek(day);
  for (const th of r.threads) {
    if (!th.open) continue;
    const t = tongById(r, th.tongId);
    if (!t || t.status !== 'active') { th.open = false; continue; }
    if (th.family === 'decline' && w > th.startWeek) {
      th.calm = t.poorWeeks === 0 ? (th.calm ?? 0) + 1 : 0;
      if (th.calm >= RIVALS.calmWeeks) { beat(r, th, day, 'recovered', 'decline_recovered', [t.id], true); continue; }
    }
    if (th.family === 'founding' && th.stage === 'begin' && w > th.startWeek) { beat(r, th, day, 'first_hall', 'founding_middle', [t.id]); continue; }
    if (th.family !== 'overreach' && w - th.lastBeatWeek >= RIVALS.threadTimeout) th.open = false; // an overreach story ends by calm, a break or the house going
  }
  while (r.threads.length > (r.tongs.length > 2 * RIVALS.tongs ? RIVALS.threadKeepPyramid : RIVALS.threadKeep)) { // the city pyramid keeps more
    const i = r.threads.findIndex((t) => !t.open);
    if (i < 0) break;
    r.threads.splice(i, 1);
  }
}

// What core/overreach.js needs from this file (handed in, so the two do not import each other).
const KIT = { say, openThread, startThread, beat, release, moveCard, foldTong, placeFor };

/** Sundays, after weeklyFame. Own key per day; never moves rngCounter. Fixed array order throughout. */
export function weeklyRivals(state) {
  const r = state.rivals;
  if (!r) return state;
  const day = state.day;
  r.threads ??= [];
  const rng = hashRng(state.seed, 'rivals:' + absWeek(day));

  // 1. Work
  for (const t of r.tongs) {
    if (t.status !== 'active') continue;
    const conf = RIVALS.styles[t.style];
    if (absWeek(day) - absWeek(t.aimDay) >= RIVALS.aimEvery) { t.aim = between(rng, conf.aim); t.aimDay = day; }
    const names = cardsOf(r, t.id);
    const bench = names.length ? names.reduce((n, c) => n + cardRating(c), 0) / names.length + (t.habit === 'workshop' ? HABIT.workshopKit : 0) : t.prestige;
    const before = t.prestige; const hallsBefore = t.halls;
    t.prestige = clamp(Math.round(t.prestige + (t.aim - t.prestige) * conf.pull + (bench - t.prestige) * 0.02 + (rng() * 2 - 1) * conf.noise), 0, 100);
    const income = Math.round(t.prestige * conf.wealth); const bill = wageBill(r, t) + upkeepOf(t); // E2: wages on top of hall upkeep
    t.wealth = Math.max(0, Math.round(t.wealth + income - bill + (rng() * 2 - 1) * 300));
    noteBooks(t, bill, income);
    if (t.halls < RIVALS.marks.length && t.prestige >= RIVALS.marks[t.halls].prestige && t.wealth >= RIVALS.marks[t.halls].wealth) t.halls += 1;
    else if (t.halls > 1 && t.prestige < RIVALS.marks[t.halls - 1].prestige - RIVALS.closeBelow) t.halls -= 1;
    t.depth = clamp(Math.round(t.depth + (t.halls * 3 + 3 - t.depth) * 0.2), 1, 40);
    // A hall lost or gained is talked about (a house's rung is its division since 2026-12-09; only the settle moves it).
    const decline = openThread(r, t.id, 'decline');
    if (t.halls < hallsBefore) {
      const th = startThread(r, day, t.id, 'decline', 'lost_hall');
      if (th) say(r, day, 'decline_begin', [t.id]); else say(r, day, 'slipped', [t.id]);
    } else if (t.halls > hallsBefore) {
      if (decline) beat(r, decline, day, 'recovered', 'decline_recovered', [t.id], true);
      else if (startThread(r, day, t.id, 'rise', 'tier_up')) say(r, day, 'rise_begin', [t.id]);
      else say(r, day, 'stepped_up', [t.id]);
    } else if (decline?.stage === 'lost_hall' && t.prestige - before >= 2) beat(r, decline, day, 'taking_work', 'decline_middle', [t.id]);
    else if (t.prestige - before >= 5) say(r, day, 'took_work', [t.id]);
    else if (before - t.prestige >= 5) say(r, day, 'gone_quiet', [t.id]);
  }

  // 2. Growth: cards move toward their peak on the age curve; form drifts.
  for (const c of r.cards) {
    const fameBefore = c.fame; const bandBefore = bandOf(c.rating);
    const target = clamp(Math.round(c.peak * ageCurve(c.age)) + c.form, 5, 95);
    c.rating = clamp(c.rating + clamp(target - c.rating, -2, 2), 5, 95);
    c.form = clamp(c.form + between(rng, [-1, 1]), -5, 5);
    c.fame = fameForRating(c.rating);
    noteBest(c, day);
    if (c.formerOf) {
      if (bandOf(c.rating) > bandBefore) say(r, day, 'former_tier', [c.id]);
      else if (FAME_ORDER.indexOf(c.fame) > FAME_ORDER.indexOf(fameBefore)) say(r, day, 'former_fame', [c.id]);
    }
  }

  // 3. Drift: young names move as rumours; a free name nobody signs for six weeks goes to the house that wants it and fits (E1).
  for (const c of r.cards) {
    if (c.age > 27 || rng() >= RIVALS.driftChance || inSale(r, c) || isFresh(c, day)) continue; // a new name's first weeks are the intake's (2026-12-06)
    if (c.tongId && tongById(r, c.tongId)?.headId === c.id) continue; // a house's head never drifts (the pyramid's upstarts have young founders)
    const top = topTierFor(r, c, day);
    const others = r.tongs.filter((t) => t.id !== c.tongId && tierIndexOf(t) <= top && wants(r, t, c, day));
    if (!others.length) continue;
    const to = pick(rng, others);
    moveCard(r, day, c, to);
  }
  for (const c of r.cards) {
    if (c.tongId || inSale(r, c) || absWeek(day) - absWeek(c.since) < 6) continue;
    const to = placeFor(r, c, day); // E1: by fit (the house's habit and tier), not by wealth
    if (to) moveCard(r, day, c, to);
  }

  // 4. Age: at the season's end names grow a year older, the oldest retire, young names appear.
  if (isSeasonEnd(day)) {
    const taken = new Set([...r.cards.map((c) => c.name), ...(state.crew ?? []).map((o) => o.name)]);
    const quitting = r.cards.filter((c) => { c.age += 1; return c.age >= between(rng, RIVALS.cardAgeRetire) + (tongById(r, c.tongId)?.habit === 'oldhouse' ? HABIT.oldHouseRetire : 0); });
    r.cards = r.cards.filter((c) => !quitting.includes(c));
    for (const t of r.tongs) if (!r.cards.some((c) => c.id === t.headId)) t.headId = [...cardsOf(r, t.id)].sort((a, b) => cardRating(b) - cardRating(a))[0]?.id ?? null;
    for (let i = 0; i < (state.pyramid ? 0 : quitting.length); i++) { // with the pyramid, new names come from the monthly intake (core/intake.js)
      // E1: a grinder with room takes the season's new faces first.
      const grinder = r.tongs.filter((t) => t.status === 'active' && t.habit === 'grinder' && rosterOf(r, t).length < ceilingOf(t)).sort((a, b) => (a.id < b.id ? -1 : 1))[0];
      const card = makeCard(r, rng, taken, { tong: grinder?.id ?? null, home: grinder?.home ?? pick(rng, RIVAL_HOMES), day, young: true, base: 22 + rng() * 26, peakRange: state.pyramid ? peakBand(state, grinder?.division ?? 0) : null });
      r.cards.push(card);
      say(r, day, 'new_face', [card.id]);
    }
    // A house whose names all retired and then took the season's new faces: its best new face is its head.
    for (const t of r.tongs) if (t.status === 'active' && !r.cards.some((c) => c.id === t.headId && c.tongId === t.id)) t.headId = [...cardsOf(r, t.id)].sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1))[0]?.id ?? null;
    // A house whose last name retired is not left empty: the best free name sits at its head (a house with nobody is not a house).
    fillEmptyHouses(r, day);
  }

  if (isSeasonEnd(day) && state.pyramid) pruneCity(state, r, day); // the city pyramid: a long game's city stays its size

  // 4a. E2: wages, strain, the sale and shopping (core/overreach.js). Before the free name, so the sale's names are not put forward twice.
  overreachStep(state, r, day, KIT);

  // 4b. C3: regard eases, poor tongs fold and their names go free, new tongs form, a free name is put forward.
  freeNamesStep(state, r, day);

  // 4c. The recruit intake (2026-12-06, the pyramid only): new names go up monthly and the houses sign them (core/intake.js).
  if (state.pyramid) intakeStep(state, r, day, { makeCard: (o) => { const c = makeCard(r, hashRng(state.seed, 'intake-card', r.seq + 1), takenNames(state, r), o); r.cards.push(c); return c; }, moveCard, say: (kind, refs) => say(r, day, kind, refs) });

  // 4d. The city's S-ranks (2026-12-31): when it is short of them, a promising name may step up.
  starsStep(state, r, day, say);

  // 5. The player's own name, now and then, once a runner of theirs is talked about.
  if (!r.word.some((w) => w.kind === 'your_name' && day - w.day < 28)) {
    const names = namesOnTheStreet(state);
    if (names.some((n) => n.own) && rng() < 0.5) say(r, day, 'your_name', [(state.halls ?? [])[0]?.district ?? 'oldTown']);
  }

  // 5b. (retired 2026-12-09) The street no longer says our rank went up: the rank is the division, and the settle's season review and the Word's table lines say it.

  // 6. Bound the talk like the inbox: old entries go, never more than wordMax.
  threadsStep(r, day);
  quietStep(state, r); // E3: a house may keep one rising name off the street (before the Book is chalked)
  publishBook(state); // C5: the Anchor's slate, on the Sunday before a month's first Monday (core/book.js)
  pyramidWeek(state, day, pyramidKit(state, r, day)); // the city pyramid (core/pyramid.js): standing, and the settle every half-season; no-op without it
  fillEmptyHouses(r, day); // and again at the week's end (2026-12-07): names that left later this week, the intake's names to fill from
  r.word = r.word.filter((w) => day - w.day <= RIVALS.wordWeeks * 7).slice(-(state.pyramid ? RIVALS.wordMaxPyramid : RIVALS.wordMax));
  return state;
}


/**
 * The city pyramid's housekeeping (2026-12-05): with 72 tongs the foot folds about ten houses a year and their people go
 * free, so a long game would grow without end. At a season's end, a house folded more than a season ago with nobody left
 * goes (its closed stories and our read of it with it; talk and paths that name it already read a missing house as gone),
 * and the free names are kept to RIVALS.freePoolMax: the weakest, oldest first leave the city. Never one of ours once,
 * the name on offer, a name on sale or a name we have scouted. No roll.
 */
/**
 * Every active house with nobody in it takes the best free name that fits as its head (a house with nobody is not a house).
 * The name put forward to us only when no other fits; that offer then lapses.
 * A house that has names but no head (its head retired with nobody left, then a name joined later that week) makes its best
 * name the head (2026-12-08: a 52-week test after the busy-crew retune).
 * No roll. Run after the season's retirements and again at the end of the weekly step, after the sale, the intake and the
 * settle, which can empty a house or bring the names to fill it from (a house was left empty in a 52-week test, 2026-12-07).
 */
function fillEmptyHouses(r, day) {
  for (const t of r.tongs.filter((x) => x.status === 'active' && !r.cards.some((c) => c.id === x.headId && c.tongId === x.id))) {
    const best = [...cardsOf(r, t.id)].sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1))[0];
    if (best) t.headId = best.id;
  }
  for (const t of r.tongs.filter((x) => x.status === 'active' && !cardsOf(r, x.id).length).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const fit = r.cards.filter((c) => !c.tongId && !inSale(r, c) && tierIndexOf(t) <= topTierFor(r, c, day)).sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1));
    const free = fit.find((c) => c.id !== r.offer?.cardId) ?? fit[0];
    if (!free) continue;
    if (r.offer?.cardId === free.id) r.offer = null; // the name put forward to us signed elsewhere: the offer lapses now
    moveCard(r, day, free, t); t.headId = free.id;
  }
}

function pruneCity(state, r, day) {
  const held = new Set(r.cards.map((c) => c.tongId).filter(Boolean));
  const gone = new Set(r.tongs.filter((t) => t.status === 'folded' && day - (t.foldedDay ?? day) > DAYS_PER_SEASON && !held.has(t.id) && !r.threads.some((th) => th.open && th.tongId === t.id)).map((t) => t.id));
  if (gone.size) {
    r.tongs = r.tongs.filter((t) => !gone.has(t.id));
    r.threads = r.threads.filter((th) => !gone.has(th.tongId));
    for (const id of gone) delete r.houseRead?.[id];
  }
  const keep = (c) => c.formerOf || c.id === r.offer?.cardId || inSale(r, c) || r.scouted?.[c.id] != null || isFresh(c, day);
  const free = r.cards.filter((c) => !c.tongId && !keep(c));
  const over = free.length + r.cards.filter((c) => !c.tongId && keep(c)).length - RIVALS.freePoolMax;
  if (over > 0) {
    const leave = new Set(free.sort((a, b) => a.peak - b.peak || b.age - a.age || (a.id < b.id ? -1 : 1)).slice(0, over).map((c) => c.id)); // the intake (2026-12-06): the ones going nowhere give up first, not the raw newcomers
    r.cards = r.cards.filter((c) => !leave.has(c.id));
  }
}

/**
 * What the city pyramid's settle may do to the tongs (core/pyramid.js settle): fold one, form an upstart at the foot, give
 * a promoted house a name from its new division's band, and let a relegated house's best name go. Own key per day.
 */
function pyramidKit(state, r, day) {
  const rng = hashRng(state.seed, 'pyramid-kit:' + absWeek(day));
  const taken = () => new Set([...r.cards.map((c) => c.name), ...(state.crew ?? []).map((o) => o.name)]);
  return {
    say: (kind, refs) => say(r, day, kind, refs),
    foldTong: (t) => { if (t?.status === 'active') foldTong(state, r, rng, day, t); },
    formUpstart: () => {
      // The recruit intake (2026-12-06): a new name nobody has signed starts their own upstart, the longest waiting first.
      const waiting = r.cards.filter((c) => c.debut != null && !c.tongId && c.id !== r.offer?.cardId && r.scouted?.[c.id] == null && !inSale(r, c))
        .sort((a, b) => a.debut - b.debut || cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1));
      const drawn = !waiting[0];
      const start = startingOut(rng);
      const founder = waiting[0] ?? makeCard(r, rng, taken(), { home: start.origin.home, day, peakRange: peakBand(state, 0), age: start.age, rookie: INTAKE.rookie, origin: start.origin.id, debut: day });
      if (drawn) r.cards.push(founder);
      const t = formTong(state, r, rng, day, { founder });
      if (!t) { if (drawn) r.cards = r.cards.filter((c) => c !== founder); return null; }
      t.division = 0;
      const other = waiting[1];
      if (other) { other.tongId = t.id; other.home = t.home; other.since = day; return t; }
      const two = startingOut(rng);
      const mate = makeCard(r, rng, taken(), { tong: t.id, home: t.home, day, peakRange: peakBand(state, 0), age: two.age, rookie: INTAKE.rookie, origin: two.origin.id, debut: day });
      r.cards.push(mate);
      return t;
    },
    addName: (t) => {
      if (rosterOf(r, t).length >= ceilingOf(t)) return null;
      // The recruit intake (2026-12-06): a house's new name comes off the street, the one it rates highest that fits its division;
      // if nobody on the street does, someone starting out who suits it goes up and signs the same day.
      const band = peakBand(state, t.division);
      const street = r.cards.filter((c) => c.debut != null && !c.tongId && c.id !== r.offer?.cardId && r.scouted?.[c.id] == null && !inSale(r, c) && tierIndexOf(t) <= topTierFor(r, c, day) && houseGuess(state.seed, t, c) >= band[0] - PYRAMID.signBelow)
        .sort((a, b) => houseGuess(state.seed, t, b) - houseGuess(state.seed, t, a) || (a.id < b.id ? -1 : 1));
      const headless = !r.cards.some((c) => c.id === t.headId && c.tongId === t.id); // a house whose names all retired: the new name is its head
      if (street[0]) { moveCard(r, day, street[0], t, false); if (headless) t.headId = street[0].id; return street[0]; }
      const start = startingOut(rng);
      const card = makeCard(r, rng, taken(), { tong: t.id, home: t.home, day, peakRange: band, age: start.age, rookie: INTAKE.rookie, origin: start.origin.id, debut: day });
      r.cards.push(card);
      if (headless) t.headId = card.id;
      return card;
    },
    loseName: (t) => {
      const best = rosterOf(r, t).filter((c) => c.id !== t.headId).sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1))[0];
      if (best && rosterOf(r, t).length > floorOf(t)) release(r, day, best, t.id, 'let_go');
      return best ?? null;
    },
  };
}

// --- C3 (2026-11-08): regard, folding and forming, the free name. Own stream; no existing draw moves. ---

const activeCount = (r) => r.tongs.filter((t) => t.status === 'active').length;
const clampRegard = (n) => Math.max(RIVALS.regard.min, Math.min(RIVALS.regard.max, n));

const dayLetters = (day) => { let s = ''; for (let n = day; n > 0 || !s; n = Math.floor(n / 26)) s = String.fromCharCode(97 + (n % 26)) + s; return s; };

function formTong(state, r, rng, day, { founder, mates = [], styleHint = null }) {
  const wanted = styleHint ?? pick(rng, STYLES);
  // With the pyramid, upstarts come and go all the time: a name folded a season ago may be taken again.
  const used = new Set(r.tongs.filter((t) => !state.pyramid || t.status === 'active' || day - (t.foldedDay ?? day) < DAYS_PER_SEASON).map((t) => t.name));
  const { named, style } = houseNameFor(rng, wanted, used, !!state.pyramid);
  if (!named) return null;
  const conf = RIVALS.styles[style];
  const home = named.home ?? founder.home ?? pick(rng, RIVAL_HOMES);
  const avoid = tongById(r, founder.tongId)?.habit ?? tongById(r, founder.fromTong)?.habit ?? null; // a new house runs its people differently from the one it left
  // The pyramid tidies old folded houses away, so an id is never used twice: the founding day goes on the end, in letters (no digits in a read).
  let id = state.pyramid ? `${slug(named.name)}-${dayLetters(day)}` : slug(named.name);
  for (let n = 2; r.tongs.some((t) => t.id === id); n++) id = `${slug(named.name)}-${n}`; // a name taken again keeps a new id
  const tong = {
    id, name: named.name, home, style, habit: pickHabit(state.seed, r, id, avoid), releasedDay: null, signedSeason: null, strain: 0, bills: [], income: [], shoppedDay: null, prestige: RIVALS.newTong.prestige, wealth: RIVALS.newTong.wealth,
    halls: 1, depth: 3, regard: 0, poorWeeks: 0, splitDay: 0, foldedDay: null, headId: founder.id, status: 'active', formedDay: day,
    aim: between(rng, conf.aim), aimDay: day,
  };
  if (state.pyramid) tong.division = 0; // a new tong starts at the foot of the pyramid
  r.tongs.push(tong);
  for (const c of [founder, ...mates]) { if (c.tongId) pushPath(c, c.tongId, day); c.tongId = tong.id; c.home = home; c.since = day; delete c.fromTong; }
  if (startThread(r, day, tong.id, 'founding', 'begin')) say(r, day, 'founding_begin', [tong.id, founder.id]);
  else say(r, day, 'formed', [tong.id, founder.id]);
  return tong;
}

/** A house shuts for good: the talk, its stories closed, and its best name may form a house of their own (the rng is handed in). */
function foldTong(state, r, rng, day, t) {
  t.status = 'folded'; t.foldedDay = day;
  const sliding = openThread(r, t.id, 'decline');
  if (sliding) beat(r, sliding, day, 'folded', 'decline_folded', [t.id], true); else say(r, day, 'folded', [t.id]);
  for (const th of r.threads) if (th.open && th.tongId === t.id) th.open = false;
  const names = r.cards.filter((c) => c.tongId === t.id);
  const best = [...names].sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1))[0];
  // Some of them may form their own: the best name and one or two others (a hash).
  if (best && cardRating(best) >= RIVALS.formRating && rng() < RIVALS.formChance) {
    const mates = names.filter((c) => c !== best).sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1)).slice(0, 1 + Math.floor(rng() * 2));
    formTong(state, r, rng, day, { founder: best, mates });
  }
}

function freeNamesStep(state, r, day) {
  const rng = hashRng(state.seed, 'rivals-c3:' + absWeek(day));
  const isNewSeason = isSeasonEnd(day);

  // Regard eases one step toward 0 every other Sunday; the talk turns cooler or warmer, and says so once.
  for (const t of r.tongs) {
    if (t.status !== 'active') continue;
    if (absWeek(day) % 2 === 0 && t.regard) t.regard += t.regard > 0 ? -1 : 1;
    if (t.regard <= RIVALS.regard.cold) say(r, day, 'cold_shoulder', [t.id]);
    else if (t.regard >= RIVALS.regard.warm) say(r, day, 'warm_nod', [t.id]);
  }

  // Folding: poor, small and unloved for foldWeeks Sundays in a row; never below minTongs.
  for (const t of r.tongs) {
    if (t.status !== 'active') continue;
    const poor = t.halls === 1 && t.prestige < RIVALS.foldPrestige && t.wealth < RIVALS.foldWealth;
    t.poorWeeks = poor ? (t.poorWeeks ?? 0) + 1 : 0;
    if (t.poorWeeks < RIVALS.foldWeeks || activeCount(r) <= RIVALS.minTongs) continue;
    foldTong(state, r, rng, day, t);
  }

  // A folded tong's names go free over time: one each Sunday, the lowest rated first and the head last.
  for (const t of r.tongs) {
    if (t.status !== 'folded') continue;
    const left = r.cards.filter((c) => c.tongId === t.id);
    if (!left.length) continue;
    const next = [...left].sort((a, b) => (a.id === t.headId) - (b.id === t.headId) || cardRating(a) - cardRating(b) || (a.id < b.id ? -1 : 1))[0];
    release(r, day, next, t.id);
    if (r.threads.some((x) => x.tongId === t.id && x.family === 'overreach' && x.stage === 'broken')) addToSale(r, day, t.id, next); // E2: a house that broke has its names on sale
  }

  // E1: each house may let one name go this Sunday, by its habit (never a head, never twice in four weeks).
  for (const t of r.tongs.filter((x) => x.status === 'active').sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const gone = releaseFor(r, t, day);
    if (!gone) continue;
    release(r, day, gone, t.id, 'let_go');
    t.releasedDay = day;
  }
  // E1: an old house keeping someone past their best is colour, at most one a season.
  if (r.keptSeason !== seasonOf(day)) {
    for (const t of r.tongs.filter((x) => x.status === 'active' && x.habit === 'oldhouse').sort((a, b) => (a.id < b.id ? -1 : 1))) {
      const kept = r.cards.find((c) => c.tongId === t.id && c.id !== t.headId && c.age >= 36 && stalled(c, day));
      if (kept) { say(r, day, 'kept_on', [kept.id, t.id]); r.keptSeason = seasonOf(day); break; }
    }
  }

  // A season's end with too few tongs: a good free name forms one.
  if (isNewSeason && activeCount(r) < RIVALS.tongs) {
    const free = r.cards.filter((c) => !c.tongId && cardRating(c) >= RIVALS.formSeasonRating).sort((a, b) => cardRating(b) - cardRating(a) || (a.id < b.id ? -1 : 1));
    if (free.length) formTong(state, r, rng, day, { founder: free[0], mates: free.slice(1, 2).filter((c) => c.home === free[0].home) });
  }

  // The free name: one put forward every 3-6 weeks (a hash), a folded tong's names first; left alone, a rival signs it.
  if (r.offer && !r.cards.some((c) => c.id === r.offer.cardId && !c.tongId)) r.offer = null;
  if (r.offer && day >= r.offer.expiresDay) {
    // Left alone, a rival signs the name if a house wants it and it fits (E1); else it stays free and can be put forward again.
    const card = r.cards.find((c) => c.id === r.offer.cardId);
    const to = card ? placeFor(r, card, day) : null;
    if (card && to) moveCard(r, day, card, to);
    r.lastOffer = r.offer.cardId;
    r.offer = null;
  }
  if (!r.offer && day >= (r.nextOfferDay ?? 0)) {
    // A folded tong's names first, then the better rated; between equals, a name of ours may go first (its own key).
    const formerFirst = hashRng(state.seed, 'freename-former:' + absWeek(day))() < RIVALS.formerFreeWeight;
    // The city pyramid (step 3, proposal section 5): the free name comes from our division and the one above first (a name off the
    // street, or from a house now gone without a place, counts as the foot's).
    const ours = state.pyramid?.division ?? null;
    const near = (c) => { if (ours == null) return 1; const d = tongById(r, c.fromTong)?.division ?? 0; return d >= ours && d <= ours + 1 ? 1 : 0; };
    const free = r.cards.filter((c) => !c.tongId && c.id !== r.lastOffer && !inSale(r, c)).sort((a, b) => (near(b) - near(a)) || (!!b.fromTong - !!a.fromTong) || cardRating(b) - cardRating(a) || (formerFirst ? !!b.formerOf - !!a.formerOf : 0) || (a.id < b.id ? -1 : 1));
    if (!free.length) free.push(...r.cards.filter((c) => !c.tongId && !inSale(r, c)));
    if (free.length) {
      r.offer = { cardId: free[0].id, day, expiresDay: day + RIVALS.freeWeeks * 7 };
      r.nextOfferDay = day + offerGap(state, r);
      say(r, day, 'free_name', [free[0].id]);
    }
  }
}

// --- Views (the only thing the UI reads) ---

const tierIndex = (id) => TONG_RANKS.findIndex((k) => k.id === id);

/** One stored word entry as a view entry: keys only. A line comes from data/rivals.js wordLine. */
export function wordFor(state, w) {
  const r = state.rivals;
  const out = { kind: w.kind, v: String.fromCharCode(97 + (hash(w.kind, w.refs.join(','), w.day) % 5)) }; // a letter, not a number
  for (const ref of w.refs) {
    if (ref.startsWith('rank:')) { out.tier = ref.slice(5); continue; }
    if (ref.startsWith('from:')) { const t = tongById(r, ref.slice(5)); if (t) out.from = t.name; else return null; continue; }
    if (ref.startsWith('ours:')) { const op = (state.crew ?? []).find((o) => o.id === ref.slice(5)); if (op) out.runner = op.handle; else return null; continue; } // one of our runners (core/feuds.js)
    if (ref.startsWith('div:')) { out.division = ref.slice(4); continue; } // the city pyramid: a division's id (the UI names it)
    const tong = tongById(r, ref); const card = r.cards.find((c) => c.id === ref);
    if (tong) { out.tong = tong.name; out.home = tong.home; out.tier = tierWord(tong); out.tongId = tong.id; }
    else if (card) { out.name = card.name; out.home ??= card.home; if (card.origin) out.origin = originLine(card); if (card.formerOf) out.former = true; const t = tongById(r, card.tongId); if (t) { out.tong = t.name; out.tongId = t.id; } }
    else if (RIVAL_HOMES.includes(ref) || NAMES.districts?.[ref]) out.home = ref; // 'your_name' and 'same_door' carry a district id
    else return null; // a name or a tong that is gone (signed, retired): nothing to say about them now
  }
  return out;
}

/**
 * Talk for Monday, at most `max` lines (C4.4), in this order: one about a runner of ours and one of theirs (core/feuds.js), one story continuing, one name of ours,
 * then ordinary talk (a story beginning is ordinary), different kinds first. Continuing beats starting.
 */
export function mondayWord(state, max = RIVALS.mondayLines) {
  const r = state.rivals; if (!r) return [];
  const recent = r.word.filter((w) => state.day - w.day < 7).reverse();
  const lead = recent.filter((w) => w.kind === BOOK_LEAD).slice(0, 1); // C5: the Anchor's slate leads, and counts in the cap
  const views = (list, n) => list.map((w) => wordFor(state, w)).filter(Boolean).slice(0, n);
  const talk = recent.filter((w) => FEUD_KINDS.includes(w.kind)); // about one of our runners: at most one line, ahead of the city's news
  const continuing = recent.filter((w) => THREAD_CONTINUES.includes(w.kind));
  const ours = recent.filter((w) => FORMER_KINDS.includes(w.kind));
  const seen = new Set(); const first = []; const rest = [];
  for (const w of recent.filter((x) => !continuing.includes(x) && !ours.includes(x) && !lead.includes(x) && !talk.includes(x))) (seen.has(w.kind) ? rest : first).push(w) && seen.add(w.kind);
  return [...views(lead, 1), ...views(talk, 1), ...views(continuing, RIVALS.threadMonday), ...views(ours, RIVALS.formerMonday), ...views([...first, ...rest], max)].slice(0, max);
}

/** Tiers, high to low, each with its tongs sorted by name. No order beyond tier (C.1 rule 2). */
export function tongsByTier(state) {
  const r = state.rivals; if (!r) return [];
  const out = [];
  for (const rank of [...TONG_RANKS].reverse()) {
    const tongs = r.tongs.filter((t) => t.status === 'active' && tongTier(t) === rank.id).sort((a, b) => (a.name < b.name ? -1 : 1));
    if (tongs.length) out.push({ tier: rank.id, tongs });
  }
  return out;
}

/** Every named runner's name and card id, nothing hidden: for the ui to link a name in a message to their page (ui/messages.js crewLinks). */
export function cardNames(state) {
  return (state.rivals?.cards ?? []).filter((c) => c.name).map((c) => ({ name: c.name, id: c.id }));
}

/** 6-10 talked-about runners, unranked (sorted by name). The player's own crew can be among them. */
export function namesOnTheStreet(state) {
  const r = state.rivals; if (!r) return [];
  const bonus = { unknown: 0, known: 5, respected: 10, elite: 18, legend: 25 };
  const pool = r.cards.filter((c) => !isQuiet(c)).map((c) => { // E3: a quiet name is not on the street
    const tong = tongById(r, c.tongId);
    return { score: cardRating(c) + bonus[c.fame], id: slug(c.name), name: c.name, own: false, former: !!c.formerOf, tong: tong?.name ?? null, fame: c.fame, home: c.home, role: c.role, word: ratingWord(cardRating(c), c) };
  });
  for (const op of state.crew ?? []) {
    if (op.freelance || op.condition?.injury === 'dead') continue;
    const rating = ratingOf(op);
    pool.push({ score: rating + (bonus[fameOf(op)] ?? 0), id: null, name: op.name, own: true, tong: null, fame: fameOf(op), home: op.hall ?? 'oldTown', role: op.role, word: ratingWord(rating, op) });
  }
  // The street talks about other people too: the player's own runners take at most half the list.
  const ownMax = Math.floor(RIVALS.namesMax / 2);
  let own = 0;
  return pool.sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1))
    .filter((n) => !n.own || ++own <= ownMax).slice(0, RIVALS.namesMax)
    .map(({ score, ...n }) => n).sort((a, b) => (a.name < b.name ? -1 : 1));
}

const STORY_BEAT = { lost_hall: 'first', taking_work: 'second', tier_up: 'first', poaching: 'second', begin: 'first', first_hall: 'second', stretched: 'first', selling: 'second', broken: 'third' };
const sealOf = (t) => ({ id: t.id, name: t.name, style: t.style });

/** The six rungs, the Great Houses at the top: every active tong once on the rung tongTier gives, sorted by name; ours on our rank (E0). */
export function ladderView(state) {
  const r = state.rivals; if (!r) return [];
  return [...TONG_RANKS].reverse().map((rank) => ({
    tier: rank.id,
    tongs: r.tongs.filter((t) => t.status === 'active' && tongTier(t) === rank.id).sort((a, b) => (a.name < b.name ? -1 : 1)).map(sealOf),
    ours: rankOf(state).id === rank.id,
  }));
}

const MOVE_KINDS = { name_travelling: 'moved', landed: 'moved', bought: 'moved', prospect_bought: 'moved', let_go: 'let_go', went_free: 'let_go', rise_end: 'signed', rookie_signed: 'signed', founding_end: 'signed', former_signed: 'signed', former_free: 'let_go' };
/** Come and gone (E0): this month's movement of names, newest first, at most six, read off The Word. Only the side an entry carries is shown. */
export function movesView(state, max = 6) {
  const r = state.rivals; if (!r) return [];
  const out = [];
  for (const w of [...r.word].reverse()) {
    const word = MOVE_KINDS[w.kind];
    if (!word || state.day - w.day > 28) continue;
    const card = r.cards.find((c) => w.refs.includes(c.id));
    if (!card) continue;
    const tong = w.refs.filter((ref) => !ref.startsWith('from:')).map((ref) => tongById(r, ref)).find(Boolean) ?? null;
    let from = null; let to = null;
    if (w.kind === 'went_free' || w.kind === 'let_go') from = tong;
    else if (w.kind !== 'former_free') { if (!tong || tong.status !== 'active') continue; to = tong; }
    if (w.kind === 'landed' || w.kind === 'bought' || w.kind === 'prospect_bought') { const f = tongById(r, (w.refs.find((x) => x.startsWith('from:')) ?? '').slice(5)); from = f ?? null; }
    if (out.some((m) => m.id === slug(card.name) && m.word === word)) continue;
    out.push({ id: slug(card.name), name: card.name.split(' ')[0], word, from: from ? sealOf(from) : null, to: to ? sealOf(to) : null, free: w.kind === 'went_free' || w.kind === 'let_go' || w.kind === 'former_free' });
    if (out.length >= max) break;
  }
  return out;
}

/** A tong's open story thread as word keys, never a number: { family, beat }. */
function storyOf(r, tongId) {
  const th = r.threads.find((x) => x.open && x.tongId === tongId);
  return th ? { family: th.family, beat: STORY_BEAT[th.stage] ?? 'first' } : null;
}

/** How long ago a line of talk was: a word, never a count. */
const whenWord = (days) => (days < 7 ? 'week' : days < 28 ? 'month' : 'earlier');

/** A tong's file (E0): its story as a track of talk, newest first, and the whole table as tiles. Public names only. */
function fileOf(state, t, head, level) {
  const r = state.rivals;
  const all = cardsOf(r, t.id);
  // E3: without a read of the tong only what is public shows (its head, and names on the slate or at least known); a quiet name only at level 1.
  const onSlate = (c) => !!r.book?.entries.some((e) => e.runnerId === (c.runnerId ?? c.id));
  const cards = level >= 1 ? all : all.filter((c) => c === head || (!isQuiet(c) && (onSlate(c) || c.fame !== 'unknown')));
  const others = cards.length < all.length;
  const unsettled = level >= 2 ? new Set(unsettledOf(r, t, state.day).map((c) => c.id)) : new Set();
  const ids = new Set(cards.map((c) => c.id));
  const track = [...r.word].reverse().filter((w) => w.kind !== BOOK_LEAD && (w.refs.includes(t.id) || w.refs.some((x) => ids.has(x))))
    .map((w) => { const e = wordFor(state, w); return e ? { ...e, when: whenWord(state.day - w.day) } : null; }).filter(Boolean).slice(0, 6);
    const table = [...cards].sort((a, b) => (a.name < b.name ? -1 : 1)).map((c) => ({ id: slug(c.name), name: c.name, role: c.role, head: c === head, scout: scoutRank(state, c), former: !!c.formerOf, quiet: level >= 1 && isQuiet(c), unsettled: unsettled.has(c.id) }));
  return { track, table, others, cards };
}

/**
 * Everything the UI may show about the other tongs. Word keys and values only: tier ids, styles,
 * district ids, rating-word keys, proper names. No number values, no digits outside proper names.
 */
export function rivalView(state) {
  const r = state.rivals;
  const view = { elder: { ...BRASS_ANCHOR }, tiers: [], ladder: [], moves: [], names: [], word: [], offer: null, sale: [], gone: [], intake: [] };
  if (!r) return view;
  const day = state.day;
  view.tiers = tongsByTier(state).map(({ tier, tongs }) => ({
    tier,
    tongs: tongs.map((t) => {
      const cards = cardsOf(r, t.id);
      const head = cards.find((c) => c.id === t.headId);
      const latest = [...r.word].reverse().find((w) => w.refs.includes(t.id) || cards.some((c) => w.refs.includes(c.id)));
      const level = houseLevel(state, t.id); // E3: what we know of this tong, 0 to 2
      const file = fileOf(state, t, head, level);
      const { cards: shown, ...rest } = file;
      return {
        id: t.id, name: t.name, home: t.home, style: t.style, habit: t.habit ?? null, head: head?.name ?? null,
        names: shown.filter((c) => c !== head).sort((a, b) => (a.name < b.name ? -1 : 1)).slice(0, 3).map((c) => ({ id: slug(c.name), name: c.name, former: !!c.formerOf })),
        said: latest ? wordFor(state, latest) ?? null : null,
        story: storyOf(r, t.id), ...rest,
        // E3: how we know it. `state` is a word (flush, steady, stretched, selling) once we have watched the tong, else null (the card shows "?").
        read: { level: ['none', 'roster', 'inside'][level], age: readAge(state, houseReadOf(state, t.id)) },
        state: level >= 1 ? houseShape(r, t) : null,
        looking: level >= 1 ? lookingFor(r, t) : null,
      };
    }),
  }));
  view.ladder = ladderView(state);
  view.moves = movesView(state);
  view.names = namesOnTheStreet(state);
  view.word = mondayWord(state);
  // People we let go (C4.3): where they are now. A name, a tong or "free", a fame word. No ratings.
  view.gone = r.cards.filter((c) => c.formerOf).sort((a, b) => (a.name < b.name ? -1 : 1)).slice(0, RIVALS.formerMax)
    .map((c) => ({ id: slug(c.name), name: c.name, role: c.role, tong: tongById(r, c.tongId)?.name ?? null, fame: c.fame, former: true }));
  const offered = r.offer && r.cards.find((c) => c.id === r.offer.cardId && !c.tongId);
  // E2: the names a house in trouble has let go, open to us for three weeks beside the ordinary free name (keys and names only).
  view.sale = salesInView(state).flatMap((x) => x.cardIds).map((id) => r.cards.find((c) => c.id === id && (!c.tongId || c.listedDay != null))).filter(Boolean).sort((a, b) => (a.name < b.name ? -1 : 1))
    .map((c) => ({ id: slug(c.name), name: c.name, role: c.role, fame: c.fame, word: ratingWord(cardRating(c), c), home: c.home, from: tongById(r, c.fromTong)?.name ?? null, listed: c.listedDay != null, tong: c.listedDay != null ? tongById(r, c.tongId)?.name ?? null : null }));
  // The recruit intake (2026-12-06): names gone up this month and last, newest first, signed or not (keys and words only).
  view.intake = state.pyramid ? r.cards.filter((c) => c.debut != null && day - c.debut < INTAKE.listWeeks * 7 && c.debut <= day)
    .sort((a, b) => b.debut - a.debut || (!!a.tongId - !!b.tongId) || (a.id < b.id ? -1 : 1))
    .map((c) => ({ id: slug(c.name), name: c.name, role: c.role, fame: c.fame, word: ratingWord(cardRating(c), c), home: c.home, origin: originLine(c), age: ageWord(c.age), talk: talkOf(state.seed, c), tong: tongById(r, c.tongId)?.name ?? null, fresh: isFresh(c, day) })) : [];
  if (offered) view.offer = { id: slug(offered.name), name: offered.name, role: offered.role, fame: offered.fame, word: ratingWord(cardRating(offered), offered), home: offered.home, from: tongById(r, offered.fromTong)?.name ?? null };
  return view;
}

export { tierIndex as tierRank };

// --- Contact (C2, 2026-11-08): the other tongs on your jobs. Names and talk only; nothing here moves
// a roll, pay, heat or trust, and nobody holds a grudge (DESIGN.md 2026-11-08 "No grudge").

/**
 * The tong and runner a 'Rival crew' twist names for this job: a hash of the seed and the job, so
 * the same job always meets the same people and no roll moves. A tong based in the job's district
 * turns up three times as often as one from elsewhere. Heads are never named (C.12). Returns
 * { tongId, tong, name } or null when the save has no rivals.
 */
export function rivalForJob(state, jobId, district) {
  const r = state.rivals;
  const tongs = (r?.tongs ?? []).filter((t) => t.status === 'active').sort((a, b) => (a.id < b.id ? -1 : 1));
  if (!tongs.length) return null;
  const rng = hashRng(state.seed, 'rival-twist', jobId);
  const weights = tongs.map((t) => (t.home === district ? 3 : 1));
  let roll = rng() * weights.reduce((n, w) => n + w, 0);
  const tong = tongs.find((t, i) => (roll -= weights[i]) < 0) ?? tongs.at(-1);
  const cards = r.cards.filter((c) => c.tongId === tong.id && c.id !== tong.headId).sort((a, b) => (a.id < b.id ? -1 : 1));
  const card = cards.length ? cards[Math.floor(rng() * cards.length)] : null;
  return { tongId: tong.id, tong: tong.name, name: card?.name ?? null };
}

/**
 * A client job in a tong's own district: now and then the client mentions that tong wanted it.
 * Flavour only (the client never hands you a rival's job). { tong, home } or null. A hash of the seed
 * and the offer, so it's stable and moves no roll. Not for opening, heist or defining jobs.
 */
export function clientRival(state, job, tpl) {
  const r = state.rivals;
  if (!r || !job?.clientId || job.heist || job.heistStep || job.defining || tpl?.heistOnly || tpl?.opening) return null;
  const rng = hashRng(state.seed, 'client-rival', job.id);
  if (rng() >= RIVALS.clientChance) return null;
  const home = r.tongs.filter((t) => t.status === 'active' && t.home === tpl?.district).sort((a, b) => (a.id < b.id ? -1 : 1));
  if (!home.length) return null;
  const tong = home[Math.floor(rng() * home.length)];
  // C4.1: the remark follows the tong's real state, as The Word tells it. No threads open, no mood.
  const mood = openThread(r, tong.id, 'decline') || openThread(r, tong.id, 'overreach') ? 'stretched' : openThread(r, tong.id, 'rise') || openThread(r, tong.id, 'founding') ? 'busy' : null;
  return { tong: tong.name, tongId: tong.id, home: tong.home, mood };
}

/** A finished run that met a rival crew: talk about it, never who won (talk, not results). Mutates. */
export function noteRivalEncounter(state, am) {
  const r = state.rivals;
  if (!r || !am?.rival?.tongId || !(am.events ?? []).some((e) => e.kind === 'twist' && e.text === 'Rival crew')) return;
  say(r, state.day, 'same_door', [am.rival.tongId, am.rival.district]);
  noteJobMeeting(state, am); // the two runners who met remember it (core/feuds.js)
  // A split job they agreed to: a little respect, at most once a month per tong (regard moves only on explicit acts).
  const split = (am.events ?? []).some((e) => e.crisis === 'twist_rival_crew' && e.choiceId === 'deal' && e.success);
  const tong = r.tongs.find((t) => t.id === am.rival.tongId);
  if (split && tong && state.day - (tong.splitDay ?? 0) >= RIVALS.regard.splitMonthDays) {
    tong.regard = clampRegard((tong.regard ?? 0) + RIVALS.regard.split);
    tong.splitDay = state.day;
  }
}
