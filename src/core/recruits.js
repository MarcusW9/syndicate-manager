// Recruiting: generated operatives, weekly scout leads, hiring, safehouse
// expansion. Pure logic. All randomness is seeded through nextRng(state).

import { LEAD } from '../data/leadership.js';
import { seated, seatedOps, scoutCut, shrinkError } from './seats.js';
import { hallWithRoom, nextHallExpansion, expandHall } from './halls.js';
import { HOME_HALL } from '../data/halls.js';
import { CULTURES, HANDLES, HANDLE_PREFIXES, ROLE_PROFILES, ORIGINS, TEMPERAMENTS, HABITS, BADGE_COLORS, BACKGROUNDS } from '../data/recruitPools.js';
import { TRAITS } from '../data/traits.js';
import { NAMES } from '../config/names.js';
import { ELITE_RECRUIT_WEIGHTS } from '../data/fame.js';
import { nextRng } from './random.js';
import { pick, d20, hashRng } from './rng.js';
import { fillStatLine } from './statline.js';
import { bestFor } from './crew.js';
import { fitRank } from './stars.js';
import { marketWage, round50 } from './pricing.js';
import { wageStep } from './stakes.js';
import { ECONOMY } from '../data/economy.js';
import { pickTiered } from './tiered.js';
import { CLASHES, TRAIT_TAGS, TRAIT_CLASHES, TRAIT_ODDS } from '../data/tags.js';
import { rollPotential, rollCeiling, rollScoutError, scoutFor, potentialRead, prepareOperative, ROLL_STATS, MAX_STAT } from './development.js';
import { moveCash, money } from './money.js';
import { RECRUIT_GEAR } from '../data/gear.js';
import { loadoutOf } from './gear.js';
import { copyState } from './copy.js';

/** Every handle in use or remembered: the crew, the memorial, the Hall of Legends, the back-room seats, and anyone on offer (recruits, freelancers, founders). */
export const takenHandles = (state) => new Set([
  ...state.crew, ...state.memorial, ...(state.hall ?? []), ...seatedOps(state),
  ...(state.recruits ?? []), ...(state.freelancers ?? []), ...(state.founding?.candidates ?? []),
].map((o) => o.handle));
/** The pool's handles nobody holds or has held. */
export const freeHandlesOf = (state) => { const taken = takenHandles(state); return HANDLES.filter((h) => !taken.has(h)); };
/** Handles held by people still around: the crew, the seats, and anyone on offer. A retired or fallen runner's is not in here (owner, 2026-12-14: theirs may be handed out again). */
export const liveHandles = (state) => new Set([...state.crew, ...seatedOps(state), ...(state.recruits ?? []), ...(state.freelancers ?? []), ...(state.founding?.candidates ?? [])].map((o) => o.handle));
/** Handles to pick a new name from: a plain one nobody has ever held; failing that, a prefixed one ("Night Ferry") nobody has held; failing that,
 *  a plain one only the retired or fallen held (owner, 2026-12-14); null when every one is held by someone live. */
export const handlePool = (state) => {
  const fresh = freeHandlesOf(state);
  if (fresh.length) return fresh;
  const taken = takenHandles(state);
  const combos = [];
  for (const pre of HANDLE_PREFIXES) for (const h of HANDLES) if (!taken.has(`${pre} ${h}`)) combos.push(`${pre} ${h}`);
  if (combos.length) return combos;
  const live = liveHandles(state);
  const reuse = HANDLES.filter((h) => !live.has(h));
  return reuse.length ? reuse : null;
};

export const STARTING_ROSTER_CAP = 8;
export const LEAD_DAYS = 7;
export const HAGGLE_DIFFICULTY = 11;

const TRAIT_ITEMS = Object.entries(TRAITS).map(([id, t]) => ({ id, tier: t.tier, tags: TRAIT_TAGS[id] ?? [] }));

/** Two different trait ids, each tier first, then steered by the leanings (a backstory's tags). */
export function pickTraits(rng, leanings = []) {
  const first = pickTiered(rng, TRAIT_ITEMS, leanings, TRAIT_ODDS);
  const apart = TRAIT_CLASHES.flatMap(([x, y]) => (first.id === x ? [y] : first.id === y ? [x] : [])); // never together (data/tags.js)
  const second = pickTiered(rng, TRAIT_ITEMS.filter((t) => t.id !== first.id && !apart.includes(t.id)), leanings, TRAIT_ODDS);
  return [first.id, second.id];
}

/** Cost and effect of the next expansion of the home hall (the old safehouse; core/halls.js). */
export const nextExpansion = (state) => nextHallExpansion(state, HOME_HALL);

const QUALITY = [
  { id: 'rookie', weight: 50, age: [18, 24], primary: [10, 13], secondary: [6, 10], other: [3, 8] },
  { id: 'pro', weight: 38, age: [25, 37], primary: [13, 16], secondary: [9, 12], other: [5, 9] },
  { id: 'veteran', weight: 12, age: [38, 52], primary: [15, 18], secondary: [10, 14], other: [6, 10] },
];

const weighted = (rng, items) => {
  const total = items.reduce((n, i) => n + i.weight, 0);
  let r = rng() * total;
  for (const i of items) { r -= i.weight; if (r < 0) return i; }
  return items.at(-1);
};
const between = (rng, [lo, hi]) => lo + Math.floor(rng() * (hi - lo + 1));

/** Roles the crew is missing get picked more often. */
function pickRole(rng, crew) {
  const roles = Object.keys(ROLE_PROFILES);
  const counts = Object.fromEntries(roles.map((r) => [r, crew.filter((o) => o.role === r).length]));
  return weighted(rng, roles.map((r) => ({ r, weight: counts[r] === 0 ? 4 : counts[r] === 1 ? 2 : 1 }))).r;
}

/** Generate one recruit. Deterministic for a given state seed + counter. */
// Lines whose tags don't clash with any of the given tags.
function withoutClashes(lines, tags) {
  const banned = CLASHES.flatMap(([a, b]) => (tags.includes(a) ? [b] : tags.includes(b) ? [a] : []));
  return lines.filter((l) => !l.tags.some((t) => banned.includes(t)));
}

// The founding crew: raw rookies, below the rookies you can hire later (PLAN-PROGRESSION.md).
const FOUNDER = { id: 'rookie', age: [18, 24], primary: [8, 11], secondary: [5, 9], other: [2, 6] };

/**
 * Endurance for someone who has none yet (the save v61 migration), rolled from the bands their other
 * stats came from: a muscle's secondary band, everyone else's low one, by tier (founders by the founder
 * bands). Returns { value, ceiling }. The caller passes a hash generator so no saved roll moves.
 */
export function rollEndurance(rng, { role, tier, founder = false }) {
  const quality = founder ? FOUNDER : QUALITY.find((q) => q.id === tier) ?? QUALITY[1];
  const known = ROLE_PROFILES[role] ? role : 'face'; // an unknown role reads as one with endurance as a low stat
  const band = ROLE_PROFILES[known].secondary.includes('endurance') ? quality.secondary : quality.other;
  const value = between(rng, band);
  return { value, ceiling: rollCeiling(rng, 'endurance', value, quality.id, known) };
}

/** Lead quality weights: the usual ones, or better with an Elite on the crew. */
export function recruitQualities(state) {
  const elite = (state.crew ?? []).some((o) => !o.freelance && (o.fame === 'elite' || o.fame === 'legend'));
  return elite ? QUALITY.map((q) => ({ ...q, weight: ELITE_RECRUIT_WEIGHTS[q.id] ?? q.weight })) : QUALITY;
}

/**
 * A new recruit's background (2026-12-01; data/recruitPools.js BACKGROUNDS), rolled from its own rng (a hash of the save's seed and the
 * recruit's id) so no other roll moves. A monk gets the lift on their stats and ceilings, a Cloud Stair backstory and `background: 'monk'`.
 * Returns a new object; anyone else comes back as they were.
 */
export function withBackground(op, rng, { district = '', young = false } = {}) {
  const def = BACKGROUNDS.monk;
  const roll = rng(); const line = rng(); // both drawn every time, so the pick never moves the roll
  if (roll >= (def.chance[op.role] ?? 0)) return op;
  const up = (src) => (src ? Object.fromEntries(Object.entries(src).map(([k, v]) => [k, def.lift[k] ? Math.min(20, v + def.lift[k]) : v])) : src);
  const lines = def.origins.filter((o) => !young || o.young);
  const origin = lines[Math.floor(line * lines.length)].text.replace('{district}', district);
  return { ...op, background: 'monk', origin, stats: up(op.stats), potential: up(op.potential), ...(op.startStats ? { startStats: up(op.startStats) } : {}) };
}

export function generateRecruit(state, { role: forcedRole, quality: forcedQuality, founder = false } = {}) {
  const rng = nextRng(state);
  const culture = weighted(rng, CULTURES);
  // With an Elite on the crew, better people come looking (renown slice 4; data/fame.js). Same
  // number of draws either way, so no other roll moves.
  const rolledQuality = weighted(rng, recruitQualities(state));
  const quality = founder ? FOUNDER : QUALITY.find((q) => q.id === forcedQuality) ?? rolledQuality;
  const rolledRole = pickRole(rng, state.crew);
  const role = forcedRole ?? rolledRole;
  const profile = ROLE_PROFILES[role];

  const band = (s) => (s === profile.primary ? quality.primary : profile.secondary.includes(s) ? quality.secondary : quality.other);
  const stats = {};
  for (const s of ROLL_STATS) stats[s] = between(rng, band(s));


  const pool = handlePool(state);
  const handle = pool ? pick(rng, pool) : `${pick(rng, HANDLES)} ${between(rng, [2, 9])}`;

  const district = NAMES.districtsInText[pick(rng, Object.keys(NAMES.districts).filter((d) => d !== 'silt'))]; // starting districts only
  // Rookies are 18-24, so their backstory comes from the lines written for someone young.
  const origins = quality.id === 'rookie' ? ORIGINS[role].filter((o) => o.young) : ORIGINS[role];
  const originLine = pickTiered(rng, origins);
  const origin = originLine.text.replace('{district}', district);
  const traits = pickTraits(rng, originLine.tags);

  const name = `${pick(rng, culture.given)} ${pick(rng, culture.surnames)}`;
  const age = between(rng, quality.age);
  const color = pick(rng, BADGE_COLORS);
  // Temperament + habit, steered by the backstory's tags, never a clashing pair.
  const temperament = pickTiered(rng, withoutClashes(TEMPERAMENTS, originLine.tags), originLine.tags);
  const habit = pickTiered(rng, withoutClashes(HABITS, [...originLine.tags, ...temperament.tags]), originLine.tags);
  const bio = `${temperament.text} ${habit.text}`;

  // Hidden ceiling, plus the crew's (sometimes wrong) read of it.
  const potential = rollPotential(rng, stats, quality.id, role);
  const scoutError = shrinkError(rollScoutError(rng), scoutCut(state)); // the back room's Scout reads closer (core/seats.js)
  const scout = seated(state, 'scout') ?? scoutFor(state.crew, role);
  const scoutReport = potentialRead({ role, stats, potential, scoutError }, scout?.handle, name.split(' ')[0]);

  // Some leads bring their own kit (data/gear.js RECRUIT_GEAR): a muscle with a rifle can take
  // overwatch from day one. Rolled last, so it doesn't shift anything above. Founders bring nothing.
  const offer = founder ? [] : (RECRUIT_GEAR[role] ?? []);
  const roll = offer.length ? rng() : 1;
  let edge = 0;
  const brings = offer.filter(([chance]) => { const hit = roll >= edge && roll < edge + chance; edge += chance; return hit; }).map(([, type]) => type);

  // Endurance (save v61) is rolled last of all, from the same band rules, so adding it moved no
  // other roll. It counts in the wage like any stat (core/pricing.js).
  stats.endurance = between(rng, band('endurance'));
  potential.endurance = rollCeiling(rng, 'endurance', stats.endurance, quality.id, role);

  // Market price: rookies ~500, stars cost more. The founding crew work for street wages, and
  // rookie leads for a share of market too (ECONOMY.rookieLeadWage).
  const wage = round50(marketWage({ role, stats }) * (founder ? ECONOMY.streetWage : quality.id === 'rookie' ? ECONOMY.rookieLeadWage : 1) * wageStep(state)); // the city pyramid: a step a division

  state.recruitSeq = (state.recruitSeq ?? 0) + 1;
  // The ten stats added in save v94 come from their own hash, so no roll above moved (core/statline.js); a background (2026-12-01) from another.
  return belowS(bornLeader(withBackground(fillStatLine({
    id: `r${state.recruitSeq}`,
    name,
    handle,
    age,
    culture: culture.id,
    quality: quality.id,
    origin,
    role,
    stats,
    traits,
    wage,
    color,
    bio,
    potential,
    scoutError,
    scoutReport,
    expiresDay: state.day + LEAD_DAYS,
    haggled: false,
    brings,
  }, hashRng(state.seed, 'statline', `r${state.recruitSeq}`)), hashRng(state.seed, 'background', `r${state.recruitSeq}`), { district, young: quality.id === 'rookie' }),
  hashRng(state.seed, 'born-leader', `r${state.recruitSeq}`)));
}

/** No lead walks in at S-rank (2026-12-31): it is reached in a tong, ours or another's. One in about 140 would; they stop a point short, their ceilings as they were. */
function belowS(r) {
  const stats = fitRank({}, r.stats);
  return Object.keys(stats).every((k) => stats[k] === r.stats[k]) ? r : { ...r, stats };
}

/** A line added to the scout's read of a born leader (owner's to rewrite: drafts/writing-tasks.md B11). */
export const BORN_LEADER_LINE = 'People listen when they talk.';
/**
 * Born leaders (2026-12-02; data/leadership.js LEAD.born): at LEAD.born.chance (or always, `force`), Leadership LEAD.born.min to min + spread - 1,
 * the ceiling at least LEAD.born.room above it, and a line in the scout's read (`scoutReport`; the bio stays temperament + habit). Its own hash, so
 * no other roll moves. Returns the recruit.
 */
export function bornLeader(r, rng, force = false) {
  const B = LEAD.born;
  if (!force && rng() >= B.chance) return r;
  const v = B.min + Math.floor(rng() * B.spread);
  if ((r.stats.leadership ?? 0) >= v) return r;
  const pot = Math.min(MAX_STAT, Math.max(r.potential?.leadership ?? 0, v + B.room));
  return { ...r, stats: { ...r.stats, leadership: v }, potential: { ...r.potential, leadership: pot }, ...(r.startStats ? { startStats: { ...r.startStats, leadership: v } } : {}),
    scoutReport: [r.scoutReport, BORN_LEADER_LINE].filter(Boolean).join(' ') };
}

// The generated starting crew: five raw rookies, one of each core role, on street
// wages, with a wage bill kept in a band so every run opens fair.
// See PLAN-PROGRESSION.md and DESIGN.md (2026-10-25).
export const FRESH_CREW_ROLES = ['medic', 'muscle', 'tech', 'driver', 'face'];
export const FRESH_CREW_WAGES = [1150, 1450];

/** Five generated recruits for a new game. Rerolls until the wage bill fits (max 20 tries). */
export function generateStartingCrew(state) {
  let best = null;
  for (let attempt = 0; attempt < 20; attempt++) {
    // generateRecruit reads the crew (for handles) and advances the counters, so work on a scratch copy.
    const work = { ...state, crew: [] };
    for (const role of FRESH_CREW_ROLES) work.crew.push(generateRecruit(work, { role, founder: true }));
    state.rngCounter = work.rngCounter;
    state.recruitSeq = work.recruitSeq;
    const bill = work.crew.reduce((n, r) => n + r.wage, 0);
    const miss = bill < FRESH_CREW_WAGES[0] ? FRESH_CREW_WAGES[0] - bill : Math.max(0, bill - FRESH_CREW_WAGES[1]);
    if (!best || miss < best.miss) best = { crew: work.crew, miss };
    if (miss === 0) break;
  }
  return best.crew;
}

// The founder pick (DESIGN.md, 2026-10-28): a new game offers six candidates, one of each core
// role and one more, and the player picks three. Fewer people means the first hires matter.
export const FOUNDER_CANDIDATES = 6;
export const FOUNDERS_TO_PICK = 3;

/** Six generated founders to choose from: one per core role, plus one of any role. */
export function generateFounderCandidates(state) {
  // generateRecruit reads the crew (for handles) and advances the counters, so work on a scratch copy.
  const work = { ...state, crew: [] };
  for (const role of FRESH_CREW_ROLES) work.crew.push(generateRecruit(work, { role, founder: true }));
  while (work.crew.length < FOUNDER_CANDIDATES) work.crew.push(generateRecruit(work, { founder: true }));
  // One of the six is always a born leader (2026-12-02): the best face among them, when chance made none.
  if (!work.crew.some((r) => (r.scoutReport ?? '').includes(BORN_LEADER_LINE))) {
    const i = work.crew.reduce((b, r, k) => ((r.stats.social ?? 0) > (work.crew[b].stats.social ?? 0) ? k : b), 0);
    work.crew[i] = bornLeader(work.crew[i], hashRng(state.seed, 'born-leader', 'founders'), true);
  }
  state.rngCounter = work.rngCounter;
  state.recruitSeq = work.recruitSeq;
  return work.crew.map(({ expiresDay, ...r }) => r);
}

/** Weekly scouting (Wednesdays): 1 lead, or 2 when the crew is short-handed. */
export function scoutWeek(state) {
  state.recruits = (state.recruits ?? []).filter((r) => r.expiresDay >= state.day);
  const n = state.crew.length < 4 ? 2 : 1;
  const found = [];
  for (let i = 0; i < n && state.recruits.length < 4; i++) {
    const r = generateRecruit(state);
    state.recruits.push(r);
    found.push(r);
  }
  if (!found.length) return;
  state.inbox.unshift({
    id: `scout-${state.day}`, type: 'scout', day: state.day,
    subject: found.length > 1 ? `${found.length} people want in` : `${/^[aeiou]/.test(found[0].role) ? 'An' : 'A'} ${found[0].role} wants in: "${found[0].handle}"`,
    body: found.map((r) => `${r.name} "${r.handle}", ${r.age}, ${r.role}. ${r.origin}`).join(' ') + ` Leads go cold in ${LEAD_DAYS} days. See Roster › Leads.`,
    blocking: false, read: false,
  });
}

export const signingFee = (recruit) => recruit.wage; // one week's wage up front

export function canHire(state, recruit) {
  if (state.crew.length >= (state.rosterCap ?? STARTING_ROSTER_CAP)) return { ok: false, reason: 'Every bed is taken' };
  if (state.cash < signingFee(recruit)) return { ok: false, reason: 'Not enough cash for the signing fee' };
  return { ok: true };
}

/** Turn a recruit into a crew member: drop the recruit-only fields. */
export function recruitToOperative(r, { condition, history, gear = null }) {
  const { expiresDay, haggled, haggleResult, quality, culture, brings, ...op } = r;
  return prepareOperative({ ...op, tier: quality, condition, trust: {}, history, ...(gear ? { gear } : {}) });
}

export function hire(prev, recruitId) {
  const state = copyState(prev);
  const r = state.recruits?.find((x) => x.id === recruitId);
  if (!r || !canHire(state, r).ok) return prev;
  moveCash(state, -signingFee(r), `Signed ${r.handle}`);
  state.recruits = state.recruits.filter((x) => x.id !== recruitId);
  state.crew.push(recruitToOperative(r, {
    condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', injuryDays: 0 },
    history: [`Day ${state.day}: joined the crew`],
    gear: loadoutOf(state, r.brings ?? []),
  }));
  state.crew.at(-1).hall = hallWithRoom(prev) ?? HOME_HALL; // a free bed, home first (core/halls.js)
  state.inbox.unshift({
    id: `hired-${r.id}`, type: 'crew', day: state.day,
    subject: `${r.handle} joins the crew`,
    body: `${r.name} signed for ${money(r.wage)} a week. Paid a ${money(signingFee(r))} signing fee.`, blocking: false, read: false,
  });
  return state;
}

/** One haggle per recruit, rolled by your best talker. Success: 15% lower wage. */
export function haggle(prev, recruitId) {
  const state = copyState(prev);
  const r = state.recruits?.find((x) => x.id === recruitId);
  if (!r || r.haggled) return prev;
  r.haggled = true;
  const talker = bestFor(state.crew, 'social', {});
  const success = talker && d20(nextRng(state)) + talker.value >= 10 + HAGGLE_DIFFICULTY;
  if (success) r.wage = Math.round((r.wage * 0.85) / 50) * 50;
  r.haggleResult = success ? `${talker.op.handle} talked them down to ${money(r.wage)} a week.` : `${talker ? talker.op.handle : 'You'} tried, but they won't budge.`;
  return state;
}

export function passRecruit(prev, recruitId) {
  const state = copyState(prev);
  state.recruits = (state.recruits ?? []).filter((x) => x.id !== recruitId);
  return state;
}

/** Expand the home hall (the old safehouse). */
export const expandSafehouse = (prev) => expandHall(prev, HOME_HALL);
