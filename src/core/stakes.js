// The city pyramid's stakes (step 3, 2026-12-06; drafts/PROPOSAL-city-pyramid.md section 5, owner "as written"): what the
// division we stand in changes. Better work and better people as we climb, with costs that climb too:
// - the board's threat mix and the clients who call (`workWeight`, `clientWeight`, read by core/jobs.js postJobs);
// - a job's pay (`payStep`, core/jobs.js jobView);
// - a runner's ask, the market wage we are held to (`wageStep`, `askWage`: renewals, loyalty, hires, signings, matching);
// - persuasion (`persuadeStep`, core/dossier.js persuasion);
// - the drop (`clientsAbove` here; the rest in core/pyramid.js dropStakes): some clients' trust, and some wages come down.
// Every function is 1 (or 0) without the pyramid or at the foot, so an old game and the Back Rooms play as before.
// Pure, and imports data only (pricing.js, jobs.js and dossier.js read it; core/pyramid.js would make a cycle).

import { STAKES, DIVISIONS } from '../data/pyramid.js';
import { CLIENTS } from '../data/clients.js';
import { MISSIONS } from '../data/missions.js';

const tplOf = (id) => MISSIONS.find((m) => m.id === id);

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const TOP = DIVISIONS.length - 1;

/** Our division (0 = the Back Rooms), or null without the pyramid. */
export const divisionOf = (state) => (state?.pyramid && state.rivals ? clamp(state.pyramid.division ?? 0, 0, TOP) : null);
const steps = (state) => divisionOf(state) ?? 0;

/** A job's pay multiplier: a step per division above the Back Rooms. */
export const payStep = (state) => 1 + STAKES.pay * steps(state);
/** A runner's ask multiplier (on the market wage): a step per division. */
export const wageStep = (state) => 1 + STAKES.wage * steps(state);
/** The ask in a division: the market wage, a step a division, to the nearest 50. */
export const askWage = (state, market) => Math.round((market * wageStep(state)) / 50) * 50;
/** Persuasion a division gives, less what a name's house above ours costs. theirs: the name's house's division, or null. */
export function persuadeStep(state, theirs = null) {
  const d = divisionOf(state);
  if (d == null) return 0;
  return STAKES.persuade * d - STAKES.reach * Math.max(0, (theirs ?? d) - d);
}

/** How often a job of this threat is picked from a client's list in our division (1 without the pyramid). */
export function workWeight(state, threat, division = divisionOf(state)) {
  if (division == null) return 1;
  return STAKES.work[division][clamp(threat ?? 1, 1, 5) - 1];
}

/** How often a client calls in our division: the mean of its jobs' threat weights, times its type's weight (1 without the pyramid). */
export function clientWeight(state, client, regular = () => true, division = divisionOf(state)) {
  if (division == null) return 1;
  const jobs = client.jobs.filter(regular);
  const type = STAKES.prefers[client.prefers]?.[division] ?? 1; // a big-house or street client (data/clients.js prefers)
  if (!jobs.length) return type;
  return type * jobs.reduce((n, id) => n + workWeight(state, tplOf(id)?.threat ?? 1, division), 0) / jobs.length;
}

/** The clients who call with work above a division's level (the ones a drop to it cools). */
export const clientsAbove = (division) => CLIENTS.filter((c) => c.jobs.some((id) => !tplOf(id)?.rookie && (tplOf(id)?.threat ?? 1) > DIVISIONS[division].level));
