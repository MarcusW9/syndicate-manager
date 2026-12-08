// Runner levels (drafts/PLAN-levels.md step 2, save v108). A runner's level reads their lifetime experience, `op.xp` (the raw
// growth points every kind of work hands core/development.js gainXp: main and hands-off jobs, side work, trips and posts;
// before age, mentoring and the Trainer), against the curve in data/builds.js LEVELS. Pure reads: nothing here changes state.
// Freelancers have no level. Picks at each level (step 3) and the screens (step 6) come later.
import { LEVELS } from '../data/builds.js';

/** Experience a runner needs to reach `level` (level 1 needs none). Past LEVELS.max it is the cost of LEVELS.max. */
export function xpForLevel(level) {
  const top = Math.min(Math.max(1, Math.floor(level)), LEVELS.max);
  let total = 0;
  for (let l = 1; l < top; l++) total += LEVELS.first * LEVELS.growth ** (l - 1);
  return total;
}

/** A runner's level, 1 to LEVELS.max; null for a freelancer. */
export function levelOf(op) {
  if (!op || op.freelance) return null;
  const xp = op.xp ?? 0;
  let level = 1;
  while (level < LEVELS.max && xp >= xpForLevel(level + 1) - 1e-9) level += 1;
  return level;
}

/**
 * Where a runner stands on their level: { level, xp, into, need, share, max }. `into` is the experience past this level's
 * start, `need` what the next level costs, `share` into/need (0..1; 1 at the top). null for a freelancer.
 */
export function levelProgress(op) {
  const level = levelOf(op);
  if (level == null) return null;
  const xp = op.xp ?? 0;
  const max = level >= LEVELS.max;
  const start = xpForLevel(level);
  const need = max ? 0 : xpForLevel(level + 1) - start;
  const into = xp - start;
  return { level, xp, into, need, share: max ? 1 : Math.min(1, Math.max(0, into / need)), max };
}

/** Experience to give a runner from before levels (save v108): their jobs with the crew, at a careful main job's worth each. */
export const seedXp = (op) => (op?.freelance ? 0 : (op?.jobsWithCrew ?? 0) * LEVELS.perJob);
