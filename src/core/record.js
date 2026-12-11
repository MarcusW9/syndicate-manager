// Runner record: what each person has actually done on the job (renown, slice 1; see
// drafts/PROPOSAL-runner-renown.md). Pure logic. Counters only: nothing here touches a roll,
// pay or heat. Fame, standing and milestones build on these numbers in later slices.
//
// op.record is created when a person first needs it (like op.earned and op.track), so a runner
// who has never worked has none; read it with recordOf(op) (a blank one, not stored) and write
// it with ensureRecord(op). Freelancers get no record.

import { isFreelancer } from './freelance.js';
import { onJob } from './run.js';

export const TIER_LEVEL = { rookie: 1, pro: 2, veteran: 3 };
export const CARRY_MIN_DIFFICULTY = 5; // a crisis roll counts as a "carry" at this difficulty or higher
export const BIG_SCORE_THREAT = 4;

/** A tier's level: a job is "at level" for someone when its threat is at least this. */
export const levelOf = (op) => TIER_LEVEL[op.tier] ?? 1;

export const freshRecord = () => ({
  jobs: 0, atLevel: 0, wins: 0, clean: 0, flawless: 0,
  fights: 0, fightsWon: 0,
  led: 0, ledHome: 0, ledClean: 0, // jobs led, inside or from the chair (slice 3 of the stat line): all of them, everyone home, and clean
  carries: 0, carriesByStat: {},
  broughtHome: 0, criticalsSurvived: 0, unscathed: 0, bigScores: 0, seriousInjuries: 0,
  cleanStreak: 0, bestCleanStreak: 0,
  with: {}, activeWeeks: 0, lastJobDay: 0,
  milestones: [], highlights: [], // earned ids; the best three {id, day, text, weight} (core/milestones.js)
  lowWeeks: 0, wasElite: false, // Sundays in a row an Elite has had standing under 20; lost Elite once (core/fame.js)
  estimated: false, // true on saves from before records began (counts were guessed from jobs worked)
});

/** Read a record without storing one. */
export const recordOf = (op) => op.record ?? freshRecord();
export const ensureRecord = (op) => (op.record ??= freshRecord());

/**
 * One finished job: update the record of everyone who took part (live or hands-off, inside or out;
 * the dead too, before they go to the memorial). Call once from finish(), after pay/heat are known
 * and before deaths are removed. Mutates the (cloned) state.
 *
 * ctx: { threat, outcome: 'completed'|'aborted'|'loss', heatGain, deaths: [op] }
 * Returns this job's facts per person, { [opId]: { atLevel, carries } }, for standing (core/fame.js).
 */
export function recordJob(state, am, { threat, outcome, heatGain, deaths }) {
  const crew = onJob(state, am).filter((o) => !isFreelancer(o));
  const facts = {};
  if (!crew.length) return facts;
  const events = am.events ?? [];
  const completed = outcome === 'completed';
  const clean = completed && !am.wentLoud && heatGain === 0;
  const hadCritical = events.some((e) => e.kind === 'critical' || e.injury?.severity === 'critical') || (am.untreated ?? []).length > 0;
  const flawless = completed && !hadCritical;

  // Who was in a fight, and whether the crew won it. (Who landed which hit isn't tracked; the
  // count is shared by everyone who stood in the fight.)
  const fought = new Map(); // opId -> { won }
  for (const e of events.filter((x) => x.kind === 'battle' && (x.phase === 'end' || x.phase === 'retreat'))) {
    for (const r of e.runners ?? []) {
      const f = fought.get(r.id) ?? { n: 0, won: 0 };
      f.n += 1; if (e.phase === 'end' && e.how === 'won') f.won += 1;
      fought.set(r.id, f);
    }
  }
  // Patients of critical events, and who stabilised whom.
  const stabilised = events.filter((e) => e.kind === 'critical' && e.action === 'stabilise' && e.success);
  const patients = new Set(events.filter((e) => e.kind === 'critical').map((e) => e.patient));
  const dead = new Set(deaths.map((d) => d.id));

  for (const op of crew) {
    const r = ensureRecord(op);
    const atLevel = threat >= levelOf(op);
    r.jobs += 1;
    if (atLevel) r.atLevel += 1;
    r.lastJobDay = state.day;
    if (completed) r.wins += 1;
    if (clean) { r.clean += 1; r.cleanStreak += 1; r.bestCleanStreak = Math.max(r.bestCleanStreak, r.cleanStreak); } else r.cleanStreak = 0;
    if (flawless) r.flawless += 1;
    if (completed && threat >= BIG_SCORE_THREAT) r.bigScores += 1;
    if (completed && !dead.has(op.id) && op.condition.injury === 'healthy') r.unscathed += 1;
    if (!dead.has(op.id) && (op.condition.injury === 'serious' || op.condition.injury === 'critical')) r.seriousInjuries += 1;
    const f = fought.get(op.id);
    if (f) { r.fights += f.n; r.fightsWon += f.won; }
    r.broughtHome += stabilised.filter((e) => e.actor?.id === op.id).length;
    if (patients.has(op.handle) && !dead.has(op.id)) r.criticalsSurvived += 1;
    // Carries: a successful roll of theirs on a real crisis (not an incident, not a walk-away) at a
    // hard-enough difficulty, on a job at their level.
    let carries = 0;
    if (atLevel) {
      for (const e of events) {
        if (e.kind !== 'roll' || e.incident || !e.success || e.actor?.id !== op.id) continue;
        if ((e.difficulty ?? 0) < CARRY_MIN_DIFFICULTY) continue;
        r.carries += 1; carries += 1;
        if (e.stat) r.carriesByStat[e.stat] = (r.carriesByStat[e.stat] ?? 0) + 1;
      }
    }
    for (const other of crew) if (other.id !== op.id) r.with[other.id] = (r.with[other.id] ?? 0) + 1;
    // Leading (slice 3): a job they led, inside or from the chair (am.leaders, core/lead.js); everyone came home; and it went clean.
    const ledIt = [am.leaders?.inside, am.leaders?.chair].includes(op.id);
    if (ledIt) { r.led = (r.led ?? 0) + 1; if (!dead.size) r.ledHome = (r.ledHome ?? 0) + 1; if (clean && !dead.size) r.ledClean = (r.ledClean ?? 0) + 1; }
    facts[op.id] = { atLevel, carries, ...(ledIt ? { led: true, home: !dead.size, clean: clean && !dead.size } : {}) };
  }
  return facts;
}

/**
 * A fight that isn't a job (a hit security post, core/contracts.js; owner 2026-11-21): only the fight
 * counters move (fights, fights won, crewmates brought home, criticals survived, serious injuries).
 * Jobs, at-level jobs, wins and the last job's day stay as they were, so fame, standing and active
 * weeks are untouched. Everyone who stood in the fight counts, the help included. Mutates.
 */
export function recordFight(state, am, { deaths = [] } = {}) {
  const dead = new Set(deaths.map((d) => d.id));
  const events = am.events ?? [];
  const fought = new Map();
  for (const e of events.filter((x) => x.kind === 'battle' && (x.phase === 'end' || x.phase === 'retreat'))) {
    for (const r of e.runners ?? []) {
      const f = fought.get(r.id) ?? { n: 0, won: 0 };
      f.n += 1; if (e.phase === 'end' && e.how === 'won') f.won += 1;
      fought.set(r.id, f);
    }
  }
  const stabilised = events.filter((e) => e.kind === 'critical' && e.action === 'stabilise' && e.success);
  const patients = new Set(events.filter((e) => e.kind === 'critical').map((e) => e.patient));
  for (const op of am.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter((o) => o && !isFreelancer(o))) {
    const f = fought.get(op.id);
    if (!f) continue; // help that never got there
    const r = ensureRecord(op);
    r.fights += f.n;
    r.fightsWon += f.won;
    r.broughtHome += stabilised.filter((e) => e.actor?.id === op.id).length;
    if (patients.has(op.handle) && !dead.has(op.id)) r.criticalsSurvived += 1;
    if (!dead.has(op.id) && (op.condition.injury === 'serious' || op.condition.injury === 'critical')) r.seriousInjuries += 1;
  }
}

/**
 * Did they work since last Sunday's settle? Sunday settles at the start of the day (time.js
 * advanceDay), before any job that day, so last Sunday's jobs (day - 7) belong to this week.
 * (Until 2026-11-03 this was day - 6, which lost every job finished on a Sunday, live or a
 * hands-off crew back that day.)
 */
export const workedThisWeek = (op, day) => (op.record?.lastJobDay ?? -Infinity) >= day - 7;

/** Sunday: a week counts as active if they worked since last Sunday. Mutates the (cloned) state. */
export function weeklyRecord(state) {
  for (const op of state.crew) {
    if (isFreelancer(op) || !op.record) continue;
    if (workedThisWeek(op, state.day)) op.record.activeWeeks += 1;
  }
}

/** A short copy for the memorial: the headline numbers, not the whole record. */
export function recordSummary(op) {
  const r = recordOf(op);
  return { jobs: r.jobs, wins: r.wins, clean: r.clean, bestCleanStreak: r.bestCleanStreak, carries: r.carries, activeWeeks: r.activeWeeks, fightsWon: r.fightsWon ?? 0 };
}

/**
 * The whole runner as they were on the day they died or retired (save v121, owner 2026-12-11: "Can clicking on the fallen show
 * their profile?"): kept on their Wall or Hall of Legends entry as `page`, read only by their page (ui/crew.js renderFallen).
 * A plain copy, so nothing that happens later reaches it.
 */
export function pageCopy(op) {
  const copy = JSON.parse(JSON.stringify(op));
  delete copy.page;
  return copy;
}

/** Save v30: give everyone who has worked a record, guessed from the jobs they've done. */
export function seedRecord(op, { today }) {
  if (op.record || isFreelancer(op)) return;
  const jobs = op.jobsWithCrew ?? 0;
  const r = freshRecord();
  Object.assign(r, { jobs, atLevel: Math.floor(jobs / 2), wins: Math.floor(jobs * 0.8), activeWeeks: Math.ceil(jobs / 2), lastJobDay: jobs ? today : 0, estimated: jobs > 0 });
  op.record = r;
}
