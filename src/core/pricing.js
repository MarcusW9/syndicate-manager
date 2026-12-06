// What people cost. Pure logic; numbers come from data/economy.js.

import { ECONOMY } from '../data/economy.js';
import { primaryStat, STATS } from './development.js';
import { wageStep } from './stakes.js';

export const round50 = (n) => Math.round(n / ECONOMY.wage.roundTo) * ECONOMY.wage.roundTo;

/** Star premium M: 1 below the threshold, rising steeply above it. */
export function marketMultiplier(main) {
  const { from, divisor, power } = ECONOMY.premium;
  return 1 + Math.max(0, (main - from) / divisor) ** power;
}

/** Market wage for an operative: base wage × M, rounded to 50. */
export function marketWage(op) {
  const { base, perStat, perMainStat } = ECONOMY.wage;
  const total = STATS.reduce((a, s) => a + (op.stats[s] ?? 0), 0); // the eight that do work; the ten added in v94 don't count yet
  const main = op.stats[primaryStat(op)];
  return round50((base + total * perStat + main * perMainStat) * marketMultiplier(main));
}

/**
 * What a runner asks of us (the city pyramid, step 3): the market wage, a step a division above the Back Rooms
 * (core/stakes.js wageStep), to the nearest 50. The market wage itself without the pyramid or at the foot.
 */
export const askOf = (state, op) => round50(marketWage(op) * wageStep(state));
