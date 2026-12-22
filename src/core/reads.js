// E3 (DESIGN.md 2026-11-14 "E3"; drafts/PROPOSAL-tong-depth.md section 4): what we know has a date.
// A read of a name is `{ level, day, band, tongId }`; a read of a tong is `{ level, day }`. The level in effect falls with time and
// with change; only a good trip raises it. A dossier is never saved (docs/RIVAL-TONGS.md rule 6), so a stale read loses detail
// instead of showing old figures. Pure functions over state; no roll here (the trips' rolls are in dossier.js).
// Nothing in this file is shown as a number: the screen gets a level word, an age word and yes/no.

import { RIVALS, WATCH, SCOUT_GRADE } from '../data/rivals.js';
import { cardRating, ratingOf } from './rating.js';
import { unsettledOf } from './houses.js';

const DAYS_PER_WEEK = 7;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
/** A card's band as a read remembers it: the rating cut-offs of core/dossier.js tierForRating. */
export const bandOfCard = (card) => { const x = cardRating(card); return x < RIVALS.cardBands[0] ? 'rookie' : x < RIVALS.cardBands[1] ? 'pro' : 'veteran'; };

/** A name's stored read, as `{ level, day, band, tongId }`; a bare number (a save from before E3, or a test) is a fresh read of today. */
export function readOf(state, card) {
  const raw = state.rivals?.scouted?.[card.id];
  if (raw == null) return null;
  if (typeof raw === 'number') return raw > 0 ? { level: raw, day: state.day, band: bandOfCard(card), tongId: card.tongId ?? null } : null;
  return raw.level > 0 ? raw : null;
}

/** Has this name changed band or tong since we looked? */
export const changedSince = (card, read) => !!read && (read.band !== bandOfCard(card) || (read.tongId ?? null) !== (card.tongId ?? null));

/** The level of a read of a name in effect today (0-3): one off for every `staleWeeks` since the last good trip, one more if they have changed. */
export function levelInEffect(state, card) {
  const read = readOf(state, card);
  if (!read) return 0;
  const stale = Math.floor((state.day - read.day) / (WATCH.staleWeeks * DAYS_PER_WEEK));
  return clamp(read.level - stale - (changedSince(card, read) ? 1 : 0), 0, RIVALS.scoutMax);
}

/** How old a read is, as a word key: month, season or long. null when nothing has been watched. */
export function ageOf(state, read) {
  if (!read) return null;
  const days = state.day - read.day;
  return days < WATCH.ageDays[0] ? 'month' : days < WATCH.ageDays[1] ? 'season' : 'long';
}

/** The read after a good trip: one above what is in effect today, dated today, of the name as they are now. */
/** A good trip's read, one level above what is in effect, dated today, with the scout's Judgement (2026-12-02: a sharp scout's read errs less, core/dossier.js scoutErrorAt). */
export const raisedRead = (state, card, scout = null) => ({ level: clamp(levelInEffect(state, card) + 1, 1, RIVALS.scoutMax), day: state.day, band: bandOfCard(card), tongId: card.tongId ?? null, judgement: scout?.stats?.judgement ?? 0 });

// --- Reading a tong ---

export const houseReadOf = (state, tongId) => { const x = state.rivals?.houseRead?.[tongId]; return x && x.level > 0 ? x : null; };
/** The level of a read of a tong in effect today (0-2): one off every `houseStaleWeeks`. */
export function houseLevel(state, tongId) {
  const read = houseReadOf(state, tongId);
  if (!read) return 0;
  return clamp(read.level - Math.floor((state.day - read.day) / (WATCH.houseStaleWeeks * DAYS_PER_WEEK)), 0, WATCH.houseMax);
}
export const raisedHouseRead = (state, tongId) => ({ level: clamp(houseLevel(state, tongId) + 1, 1, WATCH.houseMax), day: state.day });

/** Is this name unsettled, and do we know it (a read of their tong at level 2 in effect)? Used by the price (dossier.js) and the screen. */
export function isUnsettled(state, card) {
  const r = state.rivals;
  const t = r?.tongs.find((x) => x.id === card.tongId && x.status === 'active');
  if (!t || houseLevel(state, t.id) < 2) return false;
  return unsettledOf(r, t, state.day).some((c) => c.id === card.id);
}

// --- Where a runner truly stands in the city (2026-12-13: the top fifty and our scout's letter) ---

/**
 * Every runner in the city as hidden ratings, best first: every rival card (quiet ones too) and our own living runners.
 * Used only to place one runner we have scouted against the rest; never shown as a number. { ratings, above(x) }.
 */
export function cityRanks(state) {
  const ratings = (state.rivals?.cards ?? []).map(cardRating);
  for (const op of state.crew ?? []) if (!op.freelance && op.condition?.injury !== 'dead') ratings.push(ratingOf(op));
  ratings.sort((a, b) => b - a);
  return { ratings, above: (x) => { let n = 0; while (n < ratings.length && ratings[n] > x) n++; return n; } };
}

/**
 * Our scout's letter for a name (S to D): how good they are right now against every runner in the city, by the share of the
 * city above them (SCOUT_GRADE.cuts). Only for a name we have scouted (a read in effect at level 1 or more); the read shows
 * true stats from level 1 (dossier.js readFor), so the letter is exact. null otherwise. One of ours: ownGrade.
 */
export function scoutGrade(state, card, city = null) {
  if (!card || levelInEffect(state, card) < 1) return null;
  return gradeIn(city ?? cityRanks(state), cardRating(card));
}
/** The letter for a rating against the city: by the share of the city above it (SCOUT_GRADE.cuts). */
function gradeIn(city, rating) {
  const share = city.above(rating) / Math.max(1, city.ratings.length);
  return SCOUT_GRADE.grades.find((g) => SCOUT_GRADE.cuts[g] === undefined || share < SCOUT_GRADE.cuts[g]);
}
/**
 * The same letter for a runner of ours (2026-12-22): the same scale, the whole city, and always known, since we need no scout for
 * our own. null for hired help (they are not in the count) and the dead.
 */
export function ownGrade(state, op, city = null) {
  if (!op || op.freelance || op.condition?.injury === 'dead') return null;
  return gradeIn(city ?? cityRanks(state), ratingOf(op));
}

// --- The list against what we know (rule 7) ---

/**
 * 'flatters' or 'sells_short' when the Anchor's rank and where we have seen they truly stand in the city differ by
 * WATCH.markGap places or more, and our read is level 2 or more. Else null.
 */
export function slateMark(state, card, rank, city = null) {
  if (!rank || levelInEffect(state, card) < 2) return null;
  const truly = (city ?? cityRanks(state)).above(cardRating(card)) + 1;
  const gap = rank - truly; // positive: the list puts them lower than what we saw
  if (Math.abs(gap) < WATCH.markGap) return null;
  return gap > 0 ? 'sells_short' : 'flatters';
}
