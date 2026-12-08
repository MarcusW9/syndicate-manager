// The recruit intake (2026-12-06; data/intake.js): new names start their careers on the street every month, any age from 18,
// and the tongs pick them up, the best houses first, by what each house guesses they could become. With the city pyramid only.
// Pure over state.rivals; hashRng only, so no roll moves. core/rivals.js calls intakeStep each Sunday and hands in its kit
// (makeCard, moveCard, say), so this file never reaches back into rivals.js.

import { hashRng } from './rng.js';
import { cardRating } from './rating.js';
import { ceilingOf, rosterOf, seasonOf, isSelling, tierIndexOf, topTierFor } from './houses.js';
import { buyoutAmount, dossierOf } from './dossier.js';
import { peakBand } from './pyramid.js';
import { INTAKE, ORIGINS } from '../data/intake.js';
import { HABIT, RIVALS } from '../data/rivals.js';
import { DIVISIONS, PYRAMID } from '../data/pyramid.js';

const DAYS_PER_WEEK = 7;
const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));
const weighted = (rng, weights) => { let x = rng() * weights.reduce((a, b) => a + b, 0); return weights.findIndex((w) => (x -= w) < 0); };
const byId = (a, b) => (a.id < b.id ? -1 : 1);

/** A name that went up on the street lately and nobody has signed: the intake's rules, not the free pool's, decide where they go. */
export const isFresh = (card, day) => card.debut != null && !card.tongId && day - card.debut < INTAKE.freshWeeks * DAYS_PER_WEEK;

/** The line on where a new name comes from ('' for anyone else). */
export const originLine = (card) => ORIGINS.find((o) => o.id === card?.origin)?.line ?? '';

/** A house's guess at a new name's ceiling: the true one, off by up to its division's spread (a hash of the house and the name). */
export function houseGuess(seed, t, card) {
  const spread = INTAKE.guessSpread[t.division ?? 0] ?? INTAKE.guessSpread[0];
  return Math.round(card.peak + (hashRng(seed, 'intake-guess', t.id, card.id)() * 2 - 1) * spread);
}

/** What the street says about a new name before we send anyone: 'buzz', 'watch' or null (its own guess, a hash). */
export function talkOf(seed, card) {
  if (card?.debut == null) return null;
  const g = streetGuess(seed, card);
  return g >= INTAKE.talk.buzz ? 'buzz' : g >= INTAKE.talk.watch ? 'watch' : null;
}
const streetGuess = (seed, card) => card.peak + (hashRng(seed, 'intake-street', card.id)() * 2 - 1) * INTAKE.streetSpread;

/** How many go up this month: the city's working names over a career, a month, plus a pull back to the size it started at. */
function howMany(r) {
  const signed = r.cards.filter((c) => c.tongId).length;
  const want = r.intake.carry + r.intake.target / INTAKE.career / 13 + (r.intake.target - signed) * INTAKE.pull;
  const n = Math.max(0, Math.min(INTAKE.most, Math.floor(want)));
  r.intake.carry = Math.max(0, Math.min(1, want - n)); // a fraction carried to next month, never a debt
  return n;
}

/** One new name: an age, a district and a line that suit each other, a ceiling drawn for the whole city, a raw start. */
/** Someone starting out (the intake, and any house's new face): an age from the intake's spread and a line that suits it. */
export function startingOut(rng) {
  const [lo, hi] = INTAKE.ages[weighted(rng, INTAKE.ages.map((a) => a[2]))];
  const age = between(rng, [lo, hi]);
  const fits = ORIGINS.filter((o) => age >= o.age[0] && age <= o.age[1]);
  return { age, origin: fits[Math.floor(rng() * fits.length)] ?? ORIGINS[0] };
}

function newName(state, r, rng, day, kit) {
  const { age, origin } = startingOut(rng);
  const drop = INTAKE.lateDrop.reduce((n, [from, by]) => (age >= from ? by : n), 0);
  const band = Math.max(0, weighted(rng, INTAKE.bands) - drop);
  const peak = between(rng, DIVISIONS[band].peak);
  return kit.makeCard({ age, peak, rookie: INTAKE.rookie, home: origin.home, day, origin: origin.id, debut: day });
}

/** Will this house take this new name, on its guess: room, one a season, the division's band, and the habit's taste. */
function takes(state, r, t, card, day) {
  if (t.status !== 'active' || rosterOf(r, t).length >= ceilingOf(t) || t.rookieSeason === seasonOf(day)) return null;
  if (r.threads?.some((x) => x.open && x.tongId === t.id && x.family === 'overreach')) return null; // a house in trouble is not shopping
  if (tierIndexOf(t) > topTierFor(r, card, day)) return null; // a new name let go this season does not climb past its rung
  const g = houseGuess(state.seed, t, card); const band = peakBand(state, t.division ?? 0);
  if (g < band[0] - PYRAMID.signBelow) return null;
  switch (t.habit) {
    case 'grinder': return card.age <= INTAKE.grinderAge ? g : null;
    case 'oldhouse': return card.home === t.home ? g : null;
    case 'boutique': return g >= band[1] - INTAKE.boutiqueTop ? g : null;
    case 'workshop': return card.age >= INTAKE.workshopAge || cardRating(card) >= HABIT.workshopSteady ? g : null;
    default: return g;
  }
}

/**
 * Each Sunday with the pyramid. Every fourth Sunday a few new names go up (a Word line about the one the street talks about most);
 * then, from their second week, the houses sign them: the top division first, richest first in a division, each house the name it
 * rates highest. A name nobody takes stays free; after six weeks the free pool's rules have it.
 */
export function intakeStep(state, r, day, kit) {
  r.intake ??= { target: r.cards.filter((c) => c.tongId).length, carry: 0 };
  if (Math.round(day / DAYS_PER_WEEK) % INTAKE.everyWeeks === 0) {
    const rng = hashRng(state.seed, 'intake', day);
    const fresh = [];
    for (let i = howMany(r); i > 0; i--) fresh.push(newName(state, r, rng, day, kit));
    const talked = fresh.filter((c) => talkOf(state.seed, c)).sort((a, b) => streetGuess(state.seed, b) - streetGuess(state.seed, a) || byId(a, b))[0] ?? null;
    if (fresh.length) kit.say(talked ? 'intake_talk' : 'intake_month', talked ? [talked.id] : []);
  }
  if (Math.round(day / DAYS_PER_WEEK) % INTAKE.everyWeeks === 2) buyProspects(state, r, day, kit); // mid-month: the bigger houses look down the table
  const open = r.cards.filter((c) => isFresh(c, day) && day - c.debut >= INTAKE.holdWeeks * DAYS_PER_WEEK && c.id !== r.offer?.cardId);
  if (!open.length) return;
  const houses = r.tongs.filter((t) => t.status === 'active').sort((a, b) => (b.division ?? 0) - (a.division ?? 0) || b.wealth - a.wealth || byId(a, b));
  for (const t of houses) {
    let best = null; let bestGuess = -Infinity;
    for (const c of open) {
      if (c.tongId) continue;
      const g = takes(state, r, t, c, day);
      if (g != null && (g > bestGuess || (g === bestGuess && byId(c, best) < 0))) { best = c; bestGuess = g; }
    }
    if (!best) continue;
    kit.moveCard(r, day, best, t, talkOf(state.seed, best) ? 'rookie_signed' : false);
    t.rookieSeason = seasonOf(day);
  }
}

/**
 * A bigger house buys a young name a smaller house found (FM's wonderkid): from the Districts up, top division first, a house with
 * room and money to spare looks for a name of 24 or under at a house in a lower division whose ceiling it guesses inside its own
 * division's band, and pays the buyout, house to house. It counts as the house's new name for the season.
 */
function buyProspects(state, r, day, kit) {
  const season = seasonOf(day);
  const buyers = r.tongs.filter((t) => t.status === 'active' && (t.division ?? 0) >= INTAKE.buyFrom)
    .sort((a, b) => (b.division ?? 0) - (a.division ?? 0) || b.wealth - a.wealth || byId(a, b));
  for (const t of buyers) {
    if (rosterOf(r, t).length >= ceilingOf(t) || t.rookieSeason === season) continue;
    if (r.threads?.some((x) => x.open && x.tongId === t.id && x.family === 'overreach')) continue;
    const band = peakBand(state, t.division);
    let best = null; let bestGuess = -Infinity; let seller = null;
    for (const c of r.cards) {
      if (!c.tongId || c.age > INTAKE.prospectAge || c.listedDay != null) continue;
      const s = r.tongs.find((x) => x.id === c.tongId);
      if (!s || s.status !== 'active' || (s.division ?? 0) >= t.division || s.headId === c.id) continue;
      if (tierIndexOf(t) > topTierFor(r, c, day)) continue; // a name let go this season still does not climb past its rung
      const g = houseGuess(state.seed, t, c);
      if (g < band[0] || g < bestGuess || (g === bestGuess && byId(c, best) > 0)) continue;
      best = c; bestGuess = g; seller = s;
    }
    if (!best) continue;
    const mark = (RIVALS.marks[t.halls] ?? RIVALS.marks.at(-1)).wealth;
    const price = buyoutAmount(seller, dossierOf(state, best).wage, isSelling(r, seller));
    if (t.wealth - price < mark) continue;
    t.wealth -= price; seller.wealth += price;
    kit.moveCard(r, day, best, t, 'prospect_bought');
    t.rookieSeason = season;
  }
}

/** An age as the street says it: "not yet twenty", "early thirties" (no digits on City › Tongs). */
export function ageWord(age) {
  if (age < 20) return 'not yet twenty';
  const decade = ['twenties', 'thirties', 'forties', 'fifties'][Math.min(3, Math.floor(age / 10) - 2)];
  const part = age % 10 <= 3 ? 'early' : age % 10 <= 6 ? 'mid' : 'late';
  return `${part} ${decade}`;
}
