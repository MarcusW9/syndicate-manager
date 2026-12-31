// The other tongs' S-ranks (2026-12-31; drafts/PROPOSAL-ranks-levels-power.md section 4): about ten in the city, chosen on purpose, at least six
// of them fighters. A chosen card carries `star`: 'fight' or 'work', for as long as they are on the street. Everyone else's stats stop at
// A-rank (fitRank, used by core/dossier.js). Own hash keys only, so no roll moves. Never changes a card's hidden rating.

import { hashRng } from './rng.js';
import { STARS, RANKS } from '../data/rank.js';
import { STAT_INFO } from '../data/stats.js';
import { ROLE_PROFILES } from '../data/recruitPools.js';
import { rankParts, isFighter, rankOf } from './rank.js';
import { cardRating } from './rating.js';

const S_FROM = RANKS[0].from;
const CORE = ['combat', 'stealth', 'tech', 'social', 'piloting', 'medical', 'cool', 'endurance']; // the eight the hidden rating reads
/** Roles that can be a fighter: weapons first (muscle), then the ones with Shooting among their best stats. */
const FIGHTS = (role) => (ROLE_PROFILES[role].primary === 'combat' ? 2 : ROLE_PROFILES[role].secondary.includes('combat') ? 1 : 0);

export const starsOf = (r) => (r?.cards ?? []).filter((c) => c.star);
const divisionOf = (r, c) => r.tongs.find((t) => t.id === c.tongId && t.status === 'active')?.division ?? null;

/** How many S-ranks a city this size should have, by division (null: no divisions). */
function aimFor(state) {
  if (state.pyramid) return { total: STARS.aim, fighters: STARS.fighters, spread: STARS.spread };
  const total = Math.max(1, Math.round((state.rivals?.cards.length ?? 0) / STARS.perNames));
  return { total, fighters: Math.ceil(total * STARS.fighters / STARS.aim), spread: null };
}

/** The best name to be the next S-rank, in this division (or anywhere): a fighter when we are short of them. No roll. */
function nextStar(r, division, fighter) {
  const count = new Map();
  for (const c of starsOf(r)) count.set(c.tongId, (count.get(c.tongId) ?? 0) + 1);
  const pool = r.cards.filter((c) => !c.star && c.tongId && !c.formerOf && c.age >= STARS.ages[0] && c.age <= STARS.ages[1]
    && (division == null || divisionOf(r, c) === division) && (count.get(c.tongId) ?? 0) < STARS.perTong && (!fighter || FIGHTS(c.role)));
  // The strongest name, with a lean to muscle for a fighter: a weak name can't carry S-rank stats inside its hidden rating.
  const worth = (c) => cardRating(c) + (fighter ? STARS.lean * FIGHTS(c.role) : 0);
  const order = (a, b) => (count.get(a.tongId) ?? 0) - (count.get(b.tongId) ?? 0) || worth(b) - worth(a) || (a.id < b.id ? -1 : 1);
  return pool.sort(order)[0] ?? null;
}
const mark = (card, fighter) => { card.star = fighter || FIGHTS(card.role) === 2 ? 'fight' : 'work'; return card; };

/** The division furthest short of its share, top first; null when every share is filled (or there are no divisions). */
function shortOf(r, spread) {
  if (!spread) return null;
  const have = spread.map(() => 0);
  for (const c of starsOf(r)) { const d = divisionOf(r, c); if (d != null) have[d] += 1; }
  let best = null;
  spread.forEach((n, i) => { if (n - have[i] > 0 && (best == null || n - have[i] >= spread[best] - have[best])) best = i; });
  return best;
}

/** One more S-rank, where the city is shortest of them. Mutates the card; returns it, or null. */
function addStar(state, r) {
  const aim = aimFor(state);
  const now = starsOf(r);
  const left = Math.max(1, aim.total - now.length);
  const missing = aim.fighters - now.filter((c) => c.star === 'fight').length;
  // Fighters first until there are enough of them; the last places go to anyone.
  const fighter = missing > 0 && (now.length % 2 === 0 || missing >= left);
  const d = shortOf(r, aim.spread);
  const card = nextStar(r, d, fighter) ?? nextStar(r, null, fighter) ?? nextStar(r, null, false);
  return card && mark(card, fighter);
}

/** A new city's S-ranks (a new game, and the save that brought ranks in). Mutates `r`. */
export function chooseStars(state, r = state.rivals) {
  if (!r) return;
  const s = { ...state, rivals: r };
  for (const c of r.cards) delete c.star;
  const { total } = aimFor(s);
  for (let i = 0; i < total && addStar(s, r); i++);
}

/** Sundays: when the city is short of S-ranks a promising name may step up, and the street says so. Mutates; own hash. */
export function starsStep(state, r, day, say) {
  const aim = aimFor(state);
  const n = starsOf(r).length;
  if (n >= aim.total) return;
  const low = n < Math.round(aim.total * STARS.low / STARS.aim);
  if (hashRng(state.seed, 'star', day)() >= (low ? STARS.chance.low : STARS.chance.aim)) return;
  const card = addStar(state, r);
  if (card) say(r, day, 'new_star', [card.id]);
}

/** The mark a runner of ours takes with them when they leave: an S-rank stays one. */
export const starFor = (op) => (rankOf(op) === 'S' ? (isFighter(op.stats) ? 'fight' : 'work') : null);

/** Does this set of stats suit the card: S-rank (with weapons in it for a fighter) for a star, A-rank at most for the rest? */
export const suits = (card, stats) => {
  const s = rankParts(stats).score >= S_FROM;
  return card.star ? s && (card.star !== 'fight' || isFighter(stats)) : !s;
};

/** A card's finished stats brought to the rank it should have, a point at a time, the stats the hidden rating doesn't read first. Returns new stats. */
export function fitRank(card, given) {
  const stats = { ...given };
  for (let i = 0; i < 80 && !suits(card, stats); i++) {
    if (card.star) {
      const { primary } = ROLE_PROFILES[card.role];
      const k = card.star === 'fight' && !isFighter(stats) ? 'combat' : primary;
      if (stats[k] >= 20) break;
      stats[k] += 1;
      continue;
    }
    const p = rankParts(stats);
    const top = Math.max(...[p.best, ...p.adds].map((a) => a.n));
    const near = Object.keys(STAT_INFO).filter((k) => [p.best, ...p.adds].some((a) => a.area === STAT_INFO[k].group && stats[k] >= a.n));
    const k = near.find((x) => !CORE.includes(x)) ?? near.find((x) => stats[x] === top);
    stats[k] -= 1;
  }
  return stats;
}
