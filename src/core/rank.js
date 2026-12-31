// A runner's rank, D to S (2026-12-31; drafts/PROPOSAL-ranks-levels-power.md section 1). Pure logic; numbers and words in data/rank.js.
//
// The score is their best stat, plus 1 for each related area (weapons, tech, physical, mental, support) whose own best stat is within 1 point
// of it, up to 2. Only `op.stats` counts: no gear, traits, wounds or tiredness. It is a bar, not a place, so nobody drops because
// someone else got better. `op.rankBest` is the highest letter they have reached: S is for life, and a letter is only news the first time.

import { STAT_INFO, STAT_GROUPS, statLabel } from '../data/stats.js';
import { RANKS, RANK_PAIRS, RANK_NEAR, RANK_ADDS, CALLINGS, CALLING_FROM, RANK_TEXT } from '../data/rank.js';

/** Do two areas help each other? */
export const related = (a, b) => RANK_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const letterAt = (score) => RANKS.find((r) => score >= r.from).id;
/** How high a letter is: D 0 to S 4 (-1 for none). */
export const rankStep = (id) => { const i = RANKS.findIndex((r) => r.id === id); return i < 0 ? -1 : RANKS.length - 1 - i; };
const fill = (text, v) => text.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

/** { score, best: { stat, area, n }, adds: [the same], areas: [the same, best first] } for a set of stats. */
export function rankParts(stats = {}) {
  const top = {};
  for (const k of Object.keys(STAT_INFO)) {
    const area = STAT_INFO[k].group; const n = stats[k];
    if (n != null && (!top[area] || n > top[area].n)) top[area] = { stat: k, area, n };
  }
  const order = STAT_GROUPS.map((g) => g.id);
  const areas = Object.values(top).sort((a, b) => b.n - a.n || order.indexOf(a.area) - order.indexOf(b.area));
  if (!areas.length) return { score: 0, best: null, adds: [], areas };
  // Two areas level at the top: whichever has more beside it leads, so the order of the areas never costs a point.
  const reads = areas.filter((a) => a.n === areas[0].n).map((best) => {
    const adds = areas.filter((a) => a !== best && related(a.area, best.area) && a.n >= best.n - RANK_NEAR).slice(0, RANK_ADDS);
    return { score: best.n + adds.length, best, adds, areas };
  });
  return reads.reduce((a, b) => (b.score > a.score ? b : a));
}

/** The letter their stats earn today. */
export const rankFor = (stats) => letterAt(rankParts(stats).score);
/** A runner's rank: the letter they earn, or S for good once they have reached it. */
export const rankOf = (op) => (op?.rankBest === 'S' ? 'S' : rankFor(op?.stats));
/** The same for a screen: null for hired help and the dead, who have no letter. */
export const ownRank = (op) => (!op || op.freelance || op.condition?.injury === 'dead' ? null : rankOf(op));
/** An S-rank who fights for a living: weapons are part of what makes their score. */
export const isFighter = (stats) => { const p = rankParts(stats); return [p.best, ...p.adds].some((a) => a?.area === 'weapons'); };

/** What they do, in a word or two: their role, or the name of the two things they are good at once they are B or better at both. */
export function callingOf(op) {
  const p = rankParts(op?.stats);
  if (p.score < CALLING_FROM || !p.best) return op?.role ?? '';
  for (const a of [p.best, ...p.adds]) {
    const name = p.adds.length ? CALLINGS[op.role]?.[a.stat] : null;
    if (name) return name;
  }
  return op.role;
}

/** The nearest ways up: [{ stat, to }], one or two, each enough alone; [] at S. */
export function waysUp(stats) {
  const p = rankParts(stats);
  const next = [...RANKS].reverse().find((r) => r.from > p.score);
  if (!next || !p.best) return { next: null, ways: [] };
  const ways = [];
  const lift = (stat) => { for (let n = stats[stat] + 1; n <= 20; n++) if (rankParts({ ...stats, [stat]: n }).score >= next.from) return { stat, to: n, by: n - stats[stat] }; return null; };
  const main = lift(p.best.stat);
  if (main) ways.push(main);
  const side = p.areas.filter((a) => a.area !== p.best.area && related(a.area, p.best.area)).map((a) => lift(a.stat)).filter(Boolean).sort((a, b) => a.by - b.by)[0];
  if (side) ways.push(side);
  return { next: next.id, ways: ways.map(({ stat, to }) => ({ stat, to })) };
}

/**
 * Notice anyone whose rank has gone up since we last looked. Sets `op.rankBest`, adds a line to their history, and queues an S for the
 * full-screen moment (`state.sRanks`). Hired help and the dead have none. Mutates; returns [{ op, from, to }].
 */
export function noteRanks(state, crew = state.crew) {
  const ups = [];
  for (const op of crew) {
    if (!op || op.freelance || op.condition?.injury === 'dead') continue;
    const now = rankFor(op.stats);
    if (!op.rankBest) { op.rankBest = now; continue; }
    if (rankStep(now) <= rankStep(op.rankBest)) continue;
    ups.push({ op, from: op.rankBest, to: now });
    op.rankBest = now;
    op.history = [...(op.history ?? []), `Day ${state.day}: ${fill(RANK_TEXT.history, { rank: now })}`];
    if (now === 'S') state.sRanks = [...(state.sRanks ?? []), op.id];
  }
  return ups;
}

/** The day's check, for whoever grew away from a main job (side work, trips, posts): a message each. Mutates. */
export function dailyRanks(state) {
  for (const { op, from, to } of noteRanks(state)) {
    const { best, adds } = rankParts(op.stats);
    const v = { name: op.handle, full: op.name, from, rank: to, stat: statLabel(best.stat), n: best.n, extra: adds.length ? fill(RANK_TEXT.extra, { k: adds.length }) : '' };
    const body = STAT_INFO[best.stat].inWords ? RANK_TEXT.bodyWord : RANK_TEXT.body; // Judgement is never a number
    state.inbox.unshift({ id: `rank-${op.id}-${to}-${state.day}`, type: 'crew', day: state.day, subject: fill(RANK_TEXT.subject, v), body: fill(body, v), blocking: false, read: false });
  }
}

/** The runner whose S moment is waiting to be shown, or null. */
export const sMoment = (state) => (state.sRanks ?? []).map((id) => state.crew.find((o) => o.id === id)).find(Boolean) ?? null;
/** The moment has been seen. Returns new state. */
export const seenS = (state, id) => ({ ...state, sRanks: (state.sRanks ?? []).filter((x) => x !== id && state.crew.some((o) => o.id === x)) });
