// Judgement on the job (the stat line's slice 4, 2026-12-01; numbers in data/jobStats.js JUDGE). Pure logic.
//
// - A failed crisis roll that would hurt someone: the roller's Judgement rolls against the same need; if it holds, the injury lands one
//   grade softer (core/mission.js chooseOption). The die is a hash of the job and the step, so no other roll moves.
// - A leader's hard calls follow their Judgement, not the run's orders (core/autorun.js leadDecide): `misread` is how far off they read
//   an option's odds.

import { d20, hashRng } from './rng.js';
import { JUDGE } from '../data/jobStats.js';

const SOFTER = { critical: 'serious', serious: 'light', light: 'none' };
/** The injury one grade softer, or null if there is nothing to soften. */
export const softerInjury = (injury) => SOFTER[injury] ?? null;

/** A runner's Judgement (hidden on their page as words; data/stats.js judgementWord). */
export const judgementOf = (op) => op?.stats?.judgement ?? 0;

/** The roller's Judgement against `need`, on a hash of the job and step: { die, value, need, success }. */
export function judgementHolds(seed, jobId, step, op, need) {
  const die = d20(hashRng(seed, 'judgement', jobId, step));
  const value = judgementOf(op);
  return { die, value, need, success: die + value >= need };
}

/**
 * How a leader reads an option's chance: the true chance, off by up to JUDGE.blur either way at Judgement 1 and exactly from JUDGE.clear.
 * The error is a hash of the job, the step and the option, so the same leader reads the same call the same way.
 */
export function misread(chance, judgement, seed, jobId, step, choiceId) {
  const off = Math.max(0, 1 - (judgement - 1) / (JUDGE.clear - 1));
  const noise = hashRng(seed, 'misread', jobId, step, choiceId)() * 2 - 1;
  return Math.min(1, Math.max(0, chance + noise * JUDGE.blur * off));
}
