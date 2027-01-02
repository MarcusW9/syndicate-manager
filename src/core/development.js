// Development: hidden potential, growth from doing the work, mentoring,
// age and decline. Pure logic. See DESIGN.md (development) for the targets.
//
// Each operative carries:
//   tier       'rookie' | 'pro' | 'veteran'  (rookies graduate to pro at GRADUATE_AT; pros become
//              veterans at VETERAN_AT, checked after each job: promoteVeteran)
//   potential  stat -> hidden ceiling. Never shown as a number.
//   progress   stat -> points banked towards the next +1
//   startStats stats on the day they joined, to show growth
//   scoutError how far off the crew's read of their ceiling is (fuzzy potential)
//   growthLog  [{ stat, from, to, day }] for this season's rises and declines

import { startXp, levelOf } from './runnerLevel.js';
import { rankFor } from './rank.js';
import { ROLE_PROFILES } from '../data/recruitPools.js';
import { NAMES } from '../config/names.js';
import { TRAITS } from '../data/traits.js';
import { emptyLoadout } from './gear.js';
import { statLabel, STAT_INFO, STAT_LINE, AGEING } from '../data/stats.js';

// Endurance (save v61; battle rework spec section 10a) is the eighth stat: generated, grown and aged
// like the others, but nothing rolls it yet. It sets a runner's pips in the new fights (core/fight.js).
export const STATS = ['combat', 'stealth', 'tech', 'social', 'piloting', 'medical', 'cool', 'endurance'];
/** The stats a crisis, side task or job can roll or key on (every stat but endurance, for now). */
export const ROLL_STATS = STATS.filter((s) => s !== 'endurance');
/**
 * The four stats the fights read since the stat line's slice 2 (2026-12-01): they grow from the fights (core/runfight.js growsOf) and
 * age like the eight above, in no group order yet. Kept apart from STATS so recruit rolls, focus and wages (which read STATS) don't move.
 */
export const FIGHT_GROWN = ['closeCombat', 'strength', 'agility', 'speed'];
/** Leadership and Judgement (slice 3, 2026-12-01): grown from the record (core/mission.js finish, data/leadership.js LEAD.growth); with
 * no decline at all since ageing by group (Mental and Support keep growing; data/stats.js AGEING). */
export const LEADER_GROWN = ['leadership', 'judgement'];
/**
 * The job's stats (the stat line's slice 4, 2026-12-01): Demolitions, Awareness and Teamwork grow from the job's rolls (a breach, a twist
 * spotted, a hand lent; core/mission.js) and age after LEADER_GROWN at the usual chance. Agility is already FIGHT_GROWN.
 */
export const JOB_GROWN = ['demolitions', 'awareness', 'teamwork'];
/** What a crisis choice may roll since slice 4 (core/jobcheck.js, core/validate.js): the seven, and Agility, Demolitions and Awareness. */
export const JOB_STATS = [...ROLL_STATS, 'agility', 'demolitions', 'awareness'];
/**
 * What a runner can train (the focus picker, owner 2026-12-01): the eight, and the job's new stats (Agility, Demolitions, Awareness,
 * Teamwork). Only stats the runner has (a save before v94 may lack the new ones).
 */
export const FOCUS_STATS = [...STATS, 'agility', 'demolitions', 'awareness', 'teamwork'];

// Growth points. Tuned with simulations (tests/development.test.js and
// PLAN-PROGRESSION.md step 0): a founding rookie goes ~9 -> 15 over season one.
export const XP = {
  roll: 4, // made the roll in a crisis (success or failure: they learn either way)
  watch: 1, // on the crew when someone else rolled
  job: 2, // per key stat, for finishing a job
  craft: 3, // in their own main stat, for finishing a job (medics patch people up, muscle keeps watch...)
  // The squad run (retuned 2026-10-27, owner's ratio): a small incident teaches a quarter of a
  // crisis roll, a save (or patching someone up on the spot) half. Nobody learns by watching an incident.
  incident: 1,
  save: 2,
  // Pulling out (2026-12-31): half the craft of a finished job, for anyone who had learned something on it by then. Before, a medic or a
  // loud crew, who pull out most, learned nothing at the end of four jobs in ten.
  craftOut: 1.5,
};
// The even climb (2026-12-31; docs/sims/climb-2026-12-31.md): the most raw points one stat can bank from one job, side task or journey's
// fight, before age, mentors and the Trainer. It shrinks as the stat grows (`step` for each point below `from`, never under `least`), so a
// rookie still learns plenty from one big night and an expert needs many. Faster to 15 than it is after: rookies who turn pro late have more jobs
// at their level, and too many are Renowned by week 52 (tests/fame-sim.test.js). A training focus stretches it by `focus`. A quiet day away (a post, a journey, the
// Nines) holds to `day` of it: good for a newcomer or a weak stat, while mastery comes from jobs.
export const JOB_CAP = { from: 16.5, step: 2, least: 1.65, focus: 1.1, day: 0.25 };
export const MENTOR_RATE = 1.5;
export const GRADUATE_AT = 15; // rookie -> pro when their main stat gets here
// Pro -> veteran at level 10 (2027-01-02; core/runnerLevel.js; it was main stat 16 and 50 jobs with the crew). A rookie past level 10
// gets there once they turn pro. Veterans count jobs at threat 3+ as their level (core/record.js) and mentor rookies in their role
// (mentorsOf); wages don't read the tier.
export const VETERAN_AT = { level: 10 };

// Cost per point: (stat + 4) × GROWTH_SCALE. The scale is the main tuning knob
// (1.7 until 2026-10-25; x2.5 for the slower climb). The ceiling is a wall, not a
// stop: past it every point costs WALL times more, up to 20. WALL was 4 until the squad-run
// retune (2026-10-27): incidents teach the person who handles them, and an infiltrator on
// stealth runs handles most of them, so a low ceiling needed a steeper wall (scripts/sim-growth.mjs).
export const GROWTH_SCALE = 4.25;
export const WALL = 6;
export const MAX_STAT = 20;

/** Points needed for the next +1. Higher stats cost more; the last point before the ceiling costs double; past it, WALL times. */
export function pointCost(value, ceiling) {
  const base = (value + 4) * GROWTH_SCALE;
  if (value >= ceiling) return base * WALL;
  return base * (ceiling - value <= 1 ? 2 : 1);
}

export const ageRate = (age) => (age < 25 ? 1.5 : age < 35 ? 1 : 0.5);

// Training focus (save v82; drafts/PROPOSAL-runner-shaping.md step 3; owner's call 2026-11-18: a nudge).
// The player marks up to `max` stats per runner (op.focus). Growth still comes from the work: a share
// `divert` of every point earned in a stat outside the focus moves to the focus stats instead (split
// evenly), so the total a runner earns does not change, only where it lands. Tuned with
// scripts/sim-focus.mjs.
export const FOCUS = { max: 2, divert: 0.15 };

export const primaryStat = (op) => ROLE_PROFILES[op.role]?.primary ?? 'cool';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const between = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

function inferTier(op) {
  if (op.traits?.includes('veteran') || op.age >= 38) return 'veteran';
  if (op.age < 25 && op.stats[primaryStat(op)] < GRADUATE_AT) return 'rookie';
  return 'pro';
}

/** Room above current stats by age, for operatives without a rolled potential (starting crew, old saves). */
const defaultHeadroom = (age) => (age < 25 ? 2 : age < 35 ? 1 : 0);

/** Fill in any missing development fields. Mutates and returns op. */
export function prepareOperative(op) {
  op.tier = op.tier ?? inferTier(op);
  op.rankBest ??= rankFor(op.stats); // the highest rank they have reached (core/rank.js); filled before anything grows, so the first rise is noticed
  op.runnerId = op.runnerId ?? op.id; // one id for the person across signing and leaving (v59)
  const room = defaultHeadroom(op.age);
  op.potential = { ...op.potential };
  for (const s of STATS) if (op.stats[s] !== undefined) op.potential[s] = clamp(op.potential[s] ?? op.stats[s] + room, op.stats[s], 20);
  op.progress = op.progress ?? {};
  op.startStats = op.startStats ?? { ...op.stats };
  op.scoutError = op.scoutError ?? 0;
  op.growthLog = op.growthLog ?? [];
  op.status = op.status ?? [];
  op.jobsWithCrew = op.jobsWithCrew ?? 0;
  op.contractMainStat = op.contractMainStat ?? op.stats[primaryStat(op)];
  op.lastNoticeDay = op.lastNoticeDay ?? null;
  op.renewalAgain = op.renewalAgain ?? false;
  op.gear = op.gear ?? emptyLoadout();
  op.marks = op.marks ?? [];
  op.focus = Array.isArray(op.focus) ? op.focus : []; // training focus (v82)
  op.pickAt = op.pickAt ?? null; // level-ups (v83, core/levelup.js)
  op.levelUp = op.levelUp ?? null;
  if (!op.freelance) op.xp = op.xp ?? startXp(op); // their level (v165, core/runnerLevel.js)
  return op;
}

// --- potential for generated recruits --------------------------------------

// Main-stat ceiling for rookies, as [ceiling, % chance]. 20 is world-class and very rare (1 in 50).
const ROOKIE_CEILING = [[14, 15], [15, 20], [16, 25], [17, 20], [18, 12], [19, 6], [20, 2]];

function weightedCeiling(rng) {
  let r = rng() * 100;
  for (const [v, w] of ROOKIE_CEILING) { r -= w; if (r < 0) return v; }
  return 16;
}

/** One stat's hidden ceiling (rollPotential's rule for a single stat). */
export function rollCeiling(rng, s, now, tier, role) {
  const { primary, secondary } = ROLE_PROFILES[role];
  let ceiling;
  if (s === primary) {
    ceiling = tier === 'rookie' ? Math.max(now + 1, weightedCeiling(rng))
      : tier === 'pro' ? Math.max(now, between(rng, 15, 17))
      : now + (rng() < 0.5 ? 0 : 1);
  } else {
    const [lo, hi] = tier === 'rookie' ? (secondary.includes(s) ? [1, 4] : [0, 3]) : tier === 'pro' ? [0, 2] : [0, 1];
    ceiling = now + between(rng, lo, hi);
  }
  return clamp(ceiling, now, 20);
}

/**
 * Hidden ceilings for the stats given (in STATS order). Rookies have the most room; veterans are near
 * their peak. Only the stats present are rolled, so a caller can roll endurance after everything else
 * (core/recruits.js) and no older roll moves.
 */
export function rollPotential(rng, stats, tier, role) {
  const potential = {};
  for (const s of STATS) if (stats[s] !== undefined) potential[s] = rollCeiling(rng, s, stats[s], tier, role);
  return potential;
}

/** How wrong the scout is about the main-stat ceiling: usually right, sometimes off by 1-2. */
export function rollScoutError(rng) {
  const r = rng();
  const size = r < 0.55 ? 0 : r < 0.88 ? 1 : 2;
  return size && rng() < 0.5 ? -size : size;
}

// --- reading potential (fuzzy) ------------------------------------------------

/** Who gives the opinion: someone in the same role, else a veteran, else the coolest head. */
export function scoutFor(crew, role, excludeId) {
  const others = crew.filter((o) => o.id !== excludeId && o.condition?.injury !== 'dead');
  const same = others.filter((o) => o.role === role).sort((a, b) => b.stats[primaryStat(b)] - a.stats[primaryStat(a)]);
  if (same.length) return same[0];
  return others.find((o) => o.traits.includes('veteran')) ?? [...others].sort((a, b) => b.stats.cool - a.stats.cool)[0] ?? null;
}

/** Which way the crew reads someone's ceiling: 'peaked' (at or past it) | 'close' | 'legend' | 'special' | 'strong' | 'some'. Uses scoutError, so it can be wrong. */
export function potentialBand(op) {
  const now = op.stats[primaryStat(op)];
  const seen = clamp((op.potential?.[primaryStat(op)] ?? now) + (op.scoutError ?? 0), now, 20);
  const room = seen - now;
  if (room <= 0) return 'peaked';
  if (room === 1) return 'close';
  if (seen >= MAX_STAT) return 'legend'; // a ceiling of 20: about 1 rookie in 50, or a scout who's too hopeful
  if (seen >= 18) return 'special';
  if (seen >= 16) return 'strong';
  return 'some';
}

// The read is in the crew's terms, not a sports-style "star" rating: what kind of job
// someone could carry one day, and how near their wall (the soft ceiling in pointCost)
// they are. Bands line up with job threat (STAT_FOR_THREAT in risk.js): 'legend' is the
// best there is, 'special' ~ the threat-5 work, 'strong' ~ threat 4, 'some' tops out around threat 3.

/** The crew's opinion of someone's ceiling, as a sentence. */
export function potentialRead(op, scoutName, nameOverride) {
  const who = scoutName ?? 'Your scout';
  const name = nameOverride ?? op.handle;
  return {
    peaked: `${who}: "${name}'s hit their wall. More comes slow from here."`,
    close: `${who} thinks ${name} is nearly at their wall.`,
    legend: `${who} has never seen anything like ${name}. Could be one of the best ${NAMES.city} has ever had.`,
    special: `${who} reckons ${name} could be top-tier, the kind a crew builds its biggest jobs around.`,
    strong: `${who} reckons ${name} will grow into the hard jobs, given the work.`,
    some: `${who} thinks ${name} will be a steady pair of hands, but the big jobs will always be a stretch.`,
  }[potentialBand(op)];
}

/** The same read in a few words, for the crew list. */
export function potentialTag(op) {
  return { peaked: 'at their wall', close: 'nearly at their wall', legend: 'could be one of the greats', special: 'built for the big jobs', strong: 'grows into hard jobs', some: 'a steady pair of hands' }[potentialBand(op)];
}

// --- growth -----------------------------------------------------------------

/** Mentors on this crew for op: any veteran-trait operative, or a veteran in the same role. Rookies only. */
export function mentorsOf(op, crew) {
  if (op.tier !== 'rookie') return [];
  return crew.filter((o) => o.id !== op.id && o.condition?.injury !== 'dead' &&
    (o.traits.includes('veteran') || (o.role === op.role && o.tier === 'veteran')));
}

/** Rookie -> mentor pairs for a planned crew (for the planning screen). */
export function mentoring(crew) {
  return crew.map((op) => ({ op, mentors: mentorsOf(op, crew) })).filter((p) => p.mentors.length);
}

/** Bank growth points in one stat. Mutates op; returns how many points the stat went up. */
export function growStat(op, stat, points) {
  const ceiling = op.potential?.[stat] ?? op.stats[stat];
  if (op.stats[stat] >= MAX_STAT) { op.progress[stat] = 0; return 0; }
  if (points <= 0) return 0;
  let banked = (op.progress[stat] ?? 0) + points;
  let gained = 0;
  while (op.stats[stat] < MAX_STAT && banked >= pointCost(op.stats[stat], ceiling)) {
    banked -= pointCost(op.stats[stat], ceiling);
    op.stats[stat] += 1;
    gained += 1;
  }
  op.progress[stat] = op.stats[stat] >= MAX_STAT ? 0 : Math.round(banked * 100) / 100;
  return gained;
}

/** Record a rise or decline in the operative's growth log. */
function logChange(op, stat, from, to, day) {
  op.growthLog = op.growthLog ?? [];
  op.growthLog.push({ stat, from, to, day });
}

/** How far op is towards the next +1 in a stat, 0-1 (for the progress bars). */
export function progressShare(op, stat) {
  if (op.stats[stat] >= MAX_STAT) return 1;
  const cost = pointCost(op.stats[stat], op.potential?.[stat] ?? op.stats[stat]);
  return Math.max(0, Math.min(1, (op.progress?.[stat] ?? 0) / cost));
}

/** A runner's training focus: up to FOCUS.max known stats, in FOCUS_STATS order. */
export function focusOf(op) {
  const picked = Array.isArray(op?.focus) ? op.focus : [];
  return FOCUS_STATS.filter((s) => picked.includes(s)).slice(0, FOCUS.max);
}

/**
 * Where points earned in `stat` land, as [[stat, points]]. Points in a focus stat stay there; points
 * elsewhere give FOCUS.divert of themselves to the focus stats that can still grow, split evenly.
 */
export function focusSplit(op, stat, points) {
  const to = focusOf(op).filter((s) => s !== stat && op.stats[s] !== undefined && op.stats[s] < MAX_STAT);
  if (!to.length || focusOf(op).includes(stat) || points <= 0) return [[stat, points]];
  const moved = points * FOCUS.divert;
  return [[stat, points - moved], ...to.map((s) => [s, moved / to.length])];
}

/** The most raw points a job can bank in this stat for them (JOB_CAP). */
export const jobCap = (op, stat) => Math.max(JOB_CAP.least, (JOB_CAP.from - (op.stats[stat] ?? 0)) * JOB_CAP.step) * (focusOf(op).includes(stat) ? JOB_CAP.focus : 1);

/**
 * focusSplit held to `share` of jobCap. `learned`: stat -> raw points this job has banked for them so far; added to here. What a full focus stat can't
 * take stays with the stat that earned it; what that can't take either is lost.
 */
function heldSplit(op, stat, raw, learned, share) {
  const room = (s) => Math.max(0, jobCap(op, s) * share - (learned[s] ?? 0));
  const [[, own], ...moved] = focusSplit(op, stat, raw);
  const out = moved.map(([s, p]) => [s, Math.min(p, room(s))]);
  const spare = moved.reduce((n, [, p]) => n + p, 0) - out.reduce((n, [, p]) => n + p, 0);
  out.unshift([stat, Math.min(own + spare, room(stat))]);
  for (const [s, p] of out) learned[s] = (learned[s] ?? 0) + p;
  return out;
}

/** Set a runner's training focus (the player's pick on their page). Returns new state; unknown stats are dropped. */
export function setFocus(state, opId, stats) {
  const focus = FOCUS_STATS.filter((s) => (stats ?? []).includes(s)).slice(0, FOCUS.max);
  return { ...state, crew: state.crew.map((op) => (op.id === opId ? { ...op, focus } : op)) };
}

/** Add or remove one stat from a runner's focus; adding past the cap drops the oldest pick. Returns new state. */
export function toggleFocus(state, opId, stat) {
  const op = state.crew.find((o) => o.id === opId);
  if (!op || !FOCUS_STATS.includes(stat) || op.stats?.[stat] == null) return state; // not a stat they have
  const now = Array.isArray(op.focus) ? op.focus.filter((s) => FOCUS_STATS.includes(s)) : [];
  const next = now.includes(stat) ? now.filter((s) => s !== stat) : [...now, stat].slice(-FOCUS.max);
  return { ...state, crew: state.crew.map((o) => (o.id === opId ? { ...o, focus: next } : o)) };
}

/**
 * Grow one stat from raw points right now (age and mentoring applied). `trainer`: the back room's Trainer (core/seats.js trainerRate), on the
 * points that land in a focus stat. `learned`: what this job has already taught them, which holds it to JOB_CAP; leave it out for no cap. `share`: of the cap (a quiet day). Mutates op; returns { events: [{ opId, handle, stat, from, to, wall }], graduated }.
 * wall: this rise reached their ceiling in their main stat (growth slows from here).
 */
export function gainXp(op, crew, stat, raw, day, trainer = 1, learned = null, share = 1) {
  prepareOperative(op);
  const rate = ageRate(op.age) * (mentorsOf(op, crew).length ? MENTOR_RATE : 1) * ((op.traits ?? []).includes('learner') ? TRAITS.learner.effects.learnRate : 1); // Learner, a born trait (2026-12-11)
  const events = [];
  const focus = focusOf(op);
  const split = learned ? heldSplit(op, stat, raw, learned, share).map(([s, p]) => [s, p * rate]) : focusSplit(op, stat, raw * rate);
  for (const [s, points] of split) {
    const from = op.stats[s];
    if (!growStat(op, s, focus.includes(s) ? points * trainer : points)) continue;
    logChange(op, s, from, op.stats[s], day);
    const ceiling = op.potential?.[s] ?? 0;
    const wall = s === primaryStat(op) && from < ceiling && op.stats[s] >= ceiling;
    events.push({ opId: op.id, handle: op.handle, stat: s, from, to: op.stats[s], ...(wall ? { wall: true } : {}) });
  }
  let graduated = false;
  if (op.tier === 'rookie' && op.stats[primaryStat(op)] >= GRADUATE_AT) {
    op.tier = 'pro';
    graduated = true;
  }
  return { events, graduated };
}

/**
 * Growth away from a job (an expedition's day, a post's day; owner 2026-11-26, "the trip report says who grew"): gainXp, the
 * rises added to `into` (one entry per runner and stat, first `from` to latest `to`, for the report), and a graduation gets
 * its message and history line, as side tasks do. `after` finishes "After ..., nobody on the crew calls them the new kid".
 * `learned`: for a fight, what it has taught them already, held to the whole JOB_CAP; without it this is a quiet day, held to JOB_CAP.day of it.
 * Mutates op, into and state.inbox.
 */
export function growAway(state, op, crew, stat, raw, trainer, into, after, learned = null) {
  const { events, graduated } = gainXp(op, crew, stat, raw, state.day, trainer, learned ?? {}, learned ? 1 : JOB_CAP.day);
  for (const e of events) {
    const had = into.find((r) => r.opId === e.opId && r.stat === e.stat);
    if (had) had.to = e.to;
    else into.push({ opId: e.opId, handle: e.handle, stat: e.stat, from: e.from, to: e.to });
  }
  if (graduated) noteGraduation(state, op, after);
  return { events, graduated };
}

/** A rookie turned pro away from a main job (side task, trip, post): a history line and a message. Mutates op and state.inbox. */
export function noteGraduation(state, op, after) {
  op.history.push(`Day ${state.day}: graduated from rookie`);
  state.inbox.unshift({ id: `graduate-${op.id}-${state.day}`, type: 'crew', day: state.day,
    subject: `${op.handle} isn't a rookie any more`,
    body: `After ${after}, nobody on the crew calls ${op.name} the new kid. A pro now, on a rookie's wage.`, blocking: false, read: false });
}

/** Rises as one line's list: "Mei stealth 11→12, Tam cool 9→10" (the side-task and job reports' wording). */
export const risesText = (rises) => rises.map((e) => `${e.handle} ${e.stat === 'level' ? 'level' : statLabel(e.stat).toLowerCase()} ${e.from}→${e.to}`).join(', ');

/**
 * A pro at level 10 becomes a veteran. Never for freelancers. Mutates op; returns true if promoted.
 */
export function promoteVeteran(op) {
  if (op.tier !== 'pro' || op.freelance) return false;
  if (levelOf(op) < VETERAN_AT.level) return false;
  op.tier = 'veteran';
  return true;
}

/**
 * Notice new veterans: after a job (core/mission.js finish) and each day (core/time.js, for levels gained away). Adds a line to their history
 * and queues the full-screen moment (`state.newVeterans`). Mutates; returns who was promoted.
 */
export function noteVeterans(state, crew = state.crew) {
  const made = crew.filter((op) => op.condition?.injury !== 'dead' && promoteVeteran(op));
  for (const op of made) op.history = [...(op.history ?? []), `Day ${state.day}: became a veteran`];
  if (made.length) state.newVeterans = [...(state.newVeterans ?? []), ...made.map((op) => op.id)];
  return made;
}
/** The runner whose veteran moment is waiting to be shown, or null. */
export const vetMoment = (state) => (state.newVeterans ?? []).map((id) => state.crew.find((o) => o.id === id)).find(Boolean) ?? null;
/** The moment has been seen. Returns new state. */
export const seenVet = (state, id) => ({ ...state, newVeterans: (state.newVeterans ?? []).filter((x) => x !== id && state.crew.some((o) => o.id === x)) });

/**
 * Apply banked raw growth points to a crew. xp: opId -> stat -> points.
 * Mutates the operatives; returns { events, graduated: [op] }.
 */
export function applyGrowth(crew, xp, day = 0) {
  const events = [];
  const graduated = [];
  for (const op of crew) {
    const raw = xp[op.id];
    if (!raw) continue;
    for (const stat of STATS) {
      if (!raw[stat]) continue;
      const r = gainXp(op, crew, stat, raw[stat], day);
      events.push(...r.events);
      if (r.graduated) graduated.push(op);
    }
  }
  return { events, graduated };
}

/** Net change per stat since a given day, from the growth log: { tech: 2, piloting: -1 }. */
export function changesSince(op, sinceDay) {
  const net = {};
  for (const e of op.growthLog ?? []) {
    if (e.day >= sinceDay) net[e.stat] = (net[e.stat] ?? 0) + e.to - e.from;
  }
  for (const k of Object.keys(net)) if (!net[k]) delete net[k];
  return net;
}

// --- seasons: birthdays and decline ------------------------------------------

/** Chance per stat of losing a point at the season turn. Starts past 40 (the old rule: still the default for a stat with no group's age). */
export const declineChance = (age) => (age > 40 ? Math.min(0.5, (age - 40) * 0.1) : 0);
/** A stat's chance of losing a point at this age (ageing by group, data/stats.js AGEING): 0 for Mental and Support, which never fade. */
export function fadeChance(stat, age) {
  if (AGEING.grows.includes(STAT_INFO[stat]?.group)) return 0;
  const from = AGEING.fadeFrom[stat];
  if (from == null) return declineChance(age);
  return age > from ? Math.min(AGEING.cap, (age - from) * AGEING.perYear) : 0;
}
/** A Mental or Support stat's chance of gaining a point at this age (0 before AGEING.growFrom and for every other group). */
export const wiseChance = (stat, age) => (AGEING.grows.includes(STAT_INFO[stat]?.group) && age >= AGEING.growFrom ? AGEING.growChance : 0);

/**
 * New season: everyone ages a year, by group (the stat line's slice 5, data/stats.js AGEING): the body fades first (Speed and Agility, then
 * Strength, then Endurance and Stealth), weapons and tech hold till the mid-forties, and the head keeps growing (Mental and Support may gain a
 * point from 30, up to the ceiling). The growth log starts fresh for the new season (the turn's changes are its first entries). A draw only
 * where there is a chance, in the runner page's order. Mutates; returns report lines.
 */
export function ageCrew(crew, rng, day = 0) {
  const lines = [];
  for (const op of crew) {
    prepareOperative(op);
    op.growthLog = op.growthLog.filter((e) => e.day >= day);
    op.age += 1;
    const lost = []; const gained = [];
    for (const s of STAT_LINE.filter((k) => op.stats[k] != null)) {
      const fade = fadeChance(s, op.age);
      if (fade && op.stats[s] > 1 && rng() < fade) {
        op.stats[s] -= 1;
        op.potential[s] = Math.min(op.potential[s] ?? op.stats[s], op.stats[s]);
        logChange(op, s, op.stats[s] + 1, op.stats[s], day);
        lost.push(s);
        continue;
      }
      const wise = wiseChance(s, op.age);
      if (wise && op.stats[s] < MAX_STAT && op.stats[s] < (op.potential[s] ?? op.stats[s]) && rng() < wise) {
        op.stats[s] += 1;
        logChange(op, s, op.stats[s] - 1, op.stats[s], day);
        gained.push(s);
      }
    }
    if (lost.length) lines.push(`${op.handle} (${op.age}) has lost a step: ${lost.map((k) => statLabel(k).toLowerCase()).join(', ')} −1.`);
    if (gained.length) lines.push(`${op.handle} (${op.age}) has grown wiser: ${gained.map((k) => statLabel(k).toLowerCase()).join(', ')} +1.`);
  }
  return lines;
}
