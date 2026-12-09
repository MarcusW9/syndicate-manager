// E1 (DESIGN.md 2026-11-14 "E1"): houses have habits. How a tong runs its people: who it lets go, who it wants.
// Pure rules over `state.rivals`; no rng here except the habit draw, which has its own key and never moves rngCounter.
// A habit is hidden in state (`tong.habit`, an id) and never changes. Wording is data/rivals.js `HABITS`.

import { hashRng } from './rng.js';
import { cardRating } from './rating.js';
import { houseRung } from './tong.js';
import { HABITS, HABIT_IDS, HABIT, WATCH, RIVALS } from '../data/rivals.js';
import { DIVISIONS, PYRAMID } from '../data/pyramid.js';

const DAYS_PER_WEEK = 7;
const SEASON_DAYS = 364;
const byId = (a, b) => (a.id < b.id ? -1 : 1);
const low = (list) => [...list].sort((a, b) => cardRating(a) - cardRating(b) || byId(a, b))[0] ?? null;

// An upstart tong in the pyramid's two lowest divisions keeps two or three named people (data/pyramid.js lightRoster).
export const ceilingOf = (t) => (DIVISIONS[t.division]?.light ? PYRAMID.lightRoster[1] : HABITS[t.habit]?.roster[1] ?? 6);
/** The table a house is known for: it refills up to this and lets nobody go by habit at or under it (an upstart division keeps two or three). */
export const floorOf = (t) => (DIVISIONS[t.division]?.light ? PYRAMID.lightRoster[0] : HABITS[t.habit]?.roster[0] ?? 3);
export const rosterOf = (r, t) => r.cards.filter((c) => c.tongId === t.id);
/** Every house's roster at once, as rosterOf gives each (same order): tongId -> names. For a read of many houses with nothing moving in between. */
export function rostersOf(r) {
  const m = new Map();
  for (const c of r.cards) if (c.tongId) { const a = m.get(c.tongId); if (a) a.push(c); else m.set(c.tongId, [c]); }
  return m;
}
/** A house's rung for where its names may go: its division (2026-12-09), its halls where it has none. */
export const tierIndexOf = houseRung;
export const seasonOf = (day) => Math.floor((day - 1) / SEASON_DAYS);

/** Is this house selling (E2): its overreach story is at Selling, so a buyout from it costs less. */
export const isSelling = (r, t) => !!r?.threads?.some((x) => x.open && x.tongId === t.id && x.family === 'overreach' && x.stage === 'selling');
/** Is this house falling apart (selling or broken, E2)? Only then will its head listen to an offer (owner, 2026-12-09). */
export const isFailing = (r, t) => !!r?.threads?.some((x) => x.open && x.tongId === t.id && x.family === 'overreach' && (x.stage === 'selling' || x.stage === 'broken'));

/** A new tong's habit: weighted, never more than two active tongs with the same one, never `avoid` (the house a founder left). */
export function pickHabit(seed, r, tongId, avoid = null) {
  const rng = hashRng(seed, 'habit:' + tongId);
  const used = (h) => r.tongs.filter((t) => t.status === 'active' && t.id !== tongId && t.habit === h).length;
  const total = HABIT_IDS.reduce((n, h) => n + HABITS[h].weight, 0);
  for (let i = 0; i < 24; i++) {
    let x = rng() * total;
    const h = HABIT_IDS.find((id) => (x -= HABITS[id].weight) < 0) ?? HABIT_IDS[HABIT_IDS.length - 1];
    if (h !== avoid && used(h) < HABIT.maxShared) return h;
  }
  return HABIT_IDS.filter((h) => h !== avoid).sort((a, b) => used(a) - used(b) || (a < b ? -1 : 1))[0];
}

/** Keep a card's best mark: raised only by a real rise (2 or more), so "stalled" means no rise for half a year. */
export function noteBest(card, day) {
  if (card.best === undefined || card.rating >= card.best + HABIT.stallGain) { card.best = card.rating; card.bestDay = day; }
}

export const stalled = (card, day) => card.age >= HABIT.stallAge && day - (card.bestDay ?? day) >= HABIT.stallWeeks * DAYS_PER_WEEK;

export const average = (r, t, rosters = null) => {
  const names = rosters ? rosters.get(t.id) ?? [] : rosterOf(r, t);
  return names.length ? names.reduce((n, c) => n + cardRating(c), 0) / names.length : 20 + t.prestige * 0.8;
};

/** The one name a house lets go this Sunday, or null. Never the head; not twice inside four weeks; one at most. */
export function releaseFor(r, t, day) {
  const roster = rosterOf(r, t);
  const pool = roster.filter((c) => c.id !== t.headId);
  if (!pool.length) return null;
  if (roster.length > ceilingOf(t)) return low(pool); // over its ceiling (a house dropped into the upstart divisions): one a week until it fits
  if (t.releasedDay != null && day - t.releasedDay < HABIT.releaseGapWeeks * DAYS_PER_WEEK) return null;
  if (roster.length <= floorOf(t)) return null; // a house keeps at least the table it is known for
  switch (t.habit) {
    case 'grinder': return low(pool.filter((c) => stalled(c, day)));
    case 'boutique': { const best = Math.max(...roster.map(cardRating)); return low(pool.filter((c) => best - cardRating(c) >= HABIT.boutiqueBehind)); }
    case 'workshop': return low(pool.filter((c) => stalled(c, day) && c.age >= HABIT.workshopStalledAge));
    default: return null; // an old house lets nobody go
  }
}

/** Does this house want this card: room, and the habit's taste. */
export function wants(r, t, card, day, rosters = null) {
  if (t.status !== 'active' || (rosters ? rosters.get(t.id) ?? [] : rosterOf(r, t)).length >= ceilingOf(t)) return false;
  // The city pyramid: a house won't sign a name whose peak is well under its division's band (the top stays strong).
  if (t.division != null && card.peak < DIVISIONS[t.division].peak[0] - PYRAMID.signBelow) return false;
  switch (t.habit) {
    case 'grinder': return card.age <= HABIT.grinderAge;
    case 'boutique': return Math.abs(cardRating(card) - average(r, t, rosters)) <= HABIT.boutiqueNear;
    case 'workshop': return cardRating(card) >= HABIT.workshopSteady;
    case 'oldhouse': return card.home === t.home && t.signedSeason !== seasonOf(day);
    default: return true;
  }
}

/**
 * The highest tier a card may land in: a name a house has let go does not climb for a season (the trickle-down: a name a
 * Harbour house drops is usually too good for the bottom and lands a tier lower). Infinity for any other card.
 */
export function topTierFor(r, card, day) {
  const cap = card.capUntil > day ? card.capTier : Infinity; // signed again inside the season: the rung still holds (no laundering through a small house)
  if (!card.fromTong || card.tongId || day - card.since >= SEASON_DAYS) return cap;
  const origin = r.tongs.find((t) => t.id === card.fromTong);
  return Math.min(cap, card.fromTier ?? (origin ? tierIndexOf(origin) : Infinity)); // the rung they left from, kept at the day they left
}

/** When a card signs: carry the rung it may not climb past until the season since it was let go is out (absent fields: no rung). */
export function carryCap(r, card, day) {
  const cap = topTierFor(r, card, day);
  const until = !card.tongId && card.fromTong && day - card.since < SEASON_DAYS ? Math.max(card.since + SEASON_DAYS, card.capUntil ?? 0) : card.capUntil;
  if (cap === Infinity || !(until > day)) { delete card.capTier; delete card.capUntil; return; }
  card.capTier = cap; card.capUntil = until;
}

/**
 * Where a card goes: among the houses that want it, the highest tier whose average rating it is within 8 of; ties by
 * wealth, then id. Null when nobody wants it (it stays free). `exclude` is the house it is leaving.
 */
export function placeFor(r, card, day, exclude = null) {
  const top = topTierFor(r, card, day);
  const rosters = rostersOf(r); // every house's names in one pass (2026-12-09: rosterOf per house was most of a week of the city)
  const fits = r.tongs.filter((t) => t.id !== exclude && tierIndexOf(t) <= top && wants(r, t, card, day, rosters) && Math.abs(cardRating(card) - average(r, t, rosters)) <= HABIT.fitTier);
  return fits.sort((a, b) => tierIndexOf(b) - tierIndexOf(a) || b.wealth - a.wealth || byId(a, b))[0] ?? null;
}

/** A card remembers its last houses and the day it left each (newest last, free spells left out). */
export function pushPath(card, tongId, day) {
  card.path = [...(card.path ?? []), { tongId, day }].slice(-HABIT.trail);
}

// --- E3 (DESIGN.md 2026-11-14 "E3"): the name a house keeps quiet, how a house is doing, who in it is unsettled. ---
// State only (no roll except the quiet draw, which has its own key 'quiet:' + card.id and never moves rngCounter).

/** A card kept off the street: `quiet` is set, they are still at the house. Leaving it, or turning Elite, ends it (see quietStep, moveCard, release). */
export const isQuiet = (c) => c.quiet === true && !!c.tongId;

/**
 * Each Sunday, before the Book is chalked: a quiet-style or short-table house may keep one rising name off the street. A card is looked at once
 * per stay (`quiet` undefined until then; moveCard and release clear it; `r.quietSince` is the day the rule came to a save: nobody who was already seated is looked at): aged 26 or under and rated above the house's average of the others,
 * the house has no quiet name yet, and a hash says so. An Elite name is out in the open for good.
 */
export function quietStep(state, r) {
  const taken = new Set();
  for (const c of r.cards) if (c.quiet === true && c.fame === 'elite') c.quiet = false;
  for (const c of r.cards) if (isQuiet(c)) taken.add(c.tongId);
  for (const c of [...r.cards].sort(byId)) {
    if (c.quiet !== undefined || !c.tongId || c.since <= (r.quietSince ?? 0)) continue; // a card that was at its house before this rule existed is never looked at
    const t = r.tongs.find((x) => x.id === c.tongId);
    if (!t || t.status !== 'active') continue;
    c.quiet = false;
    if (!(t.style === 'quiet' || t.habit === 'boutique') || taken.has(t.id) || c.id === t.headId) continue;
    const others = rosterOf(r, t).filter((x) => x !== c);
    const avg = others.length ? others.reduce((n, x) => n + cardRating(x), 0) / others.length : 20 + t.prestige * 0.8;
    if (c.age > WATCH.quietAge || cardRating(c) <= avg) continue;
    if (hashRng(state.seed, 'quiet:' + c.id)() < WATCH.quietChance) { c.quiet = true; taken.add(t.id); }
  }
}

/** How a house is doing, as a word: flush, steady, stretched or selling. A little ahead of the street: one strained Sunday already reads as stretched. */
export function houseShape(r, t) {
  const th = r.threads?.find((x) => x.open && x.tongId === t.id && x.family === 'overreach');
  if (th) return th.stage === 'stretched' ? 'stretched' : th.stage === 'steadied' ? 'steady' : 'selling'; // selling and broken both read as selling
  if ((t.strain ?? 0) >= 1) return 'stretched';
  const mark = (RIVALS.marks[t.halls] ?? RIVALS.marks.at(-1)).wealth;
  return t.wealth > WATCH.flushAt * mark ? 'flush' : 'steady';
}

/** What a house is looking for, as a key: young, near, steady, local, any, or full (no room at the table). */
export function lookingFor(r, t) {
  if (rosterOf(r, t).length >= ceilingOf(t)) return 'full';
  return { grinder: 'young', boutique: 'near', workshop: 'steady', oldhouse: 'local' }[t.habit] ?? 'any';
}

/**
 * Who in a house is unsettled, at most two (never the head, never a name already listed for sale): a stalled name at a grinder, the one
 * furthest behind at a short table, and at a house that is stretched or selling its two best names (the ones the money is slipping away from).
 */
export function unsettledOf(r, t, day) {
  const pool = rosterOf(r, t).filter((c) => c.id !== t.headId && c.listedDay == null);
  const low = (a, b) => cardRating(a) - cardRating(b) || byId(a, b);
  const shape = houseShape(r, t);
  if (shape === 'stretched' || shape === 'selling') return [...pool].sort((a, b) => cardRating(b) - cardRating(a) || byId(a, b)).slice(0, WATCH.unsettledMax);
  if (t.habit === 'grinder') return pool.filter((c) => stalled(c, day)).sort(low).slice(0, WATCH.unsettledMax);
  if (t.habit === 'boutique') {
    const best = Math.max(0, ...rosterOf(r, t).map(cardRating));
    const behind = pool.filter((c) => best - cardRating(c) >= WATCH.unsettledBehind).sort((a, b) => cardRating(a) - cardRating(b) || byId(a, b));
    return behind.slice(0, 1);
  }
  return [];
}
