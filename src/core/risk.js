// Honest risk reads, shown as labels with a short reason (no percentages).
// Roll rule: success if d20 + stat >= 10 + difficulty.

import { crewRoll, canStabilise } from './crew.js';
import { statLabel } from '../data/stats.js';

export function successChance(stat, difficulty) {
  const need = 10 + difficulty - stat; // minimum d20 roll
  return Math.min(0.95, Math.max(0.05, (21 - need) / 20));
}

export function riskLabel(chance) {
  if (chance >= 0.75) return 'low';
  if (chance >= 0.5) return 'moderate';
  if (chance >= 0.3) return 'high';
  return 'extreme';
}

/** Typical roll difficulty at a threat level, used by the planning read. */
export const STAT_FOR_THREAT = (threat) => 6 + threat * 2.5;

// Rookie jobs aim their rolls lower (4-8) than other work at the same threat, so the
// planning read must too, or it calls easy work dangerous.
export const ROOKIE_EASE = 2.5;

/** Typical roll difficulty for this job, used by the planning read. */
export const rollTarget = (template) => STAT_FOR_THREAT(template.threat) - (template.rookie ? ROOKIE_EASE : 0);

/**
 * Overall read for a planned job. Returns { level, reasons[] }.
 * watched: the heat penalty this job will carry on its first crisis roll (state.heatWatched).
 * wheels: the operative in the van, who takes every piloting roll (slice 3).
 * Any key stat could be that roll, so it counts in every stat's read, like the real roll.
 */
export function assessJob(template, crew, approach, { watched = 0, intel = null, wheels = null } = {}) {
  if (!crew.length) return { level: 'extreme', reasons: ['No crew selected'] };
  const reasons = [];
  const target = rollTarget(template);
  let worst = 1;
  let weakest = null; // the key stat the crises are hardest on, with who rolls it (2026-11-05: the plan bar names it)
  for (const stat of template.keyStats) {
    // Wheels takes the piloting rolls alone from the van when that beats the team's roll (core/mission.js rollerFor).
    const team = crewRoll(crew, stat, { approach, recommended: template.crewSize, watched, intel, opening: true, day: template.startDay }); // opening: the job's first rolls (core/crew.js pacedRoll)
    const atWheel = stat === 'piloting' && wheels ? crewRoll([wheels], stat, { wheel: true, approach, watched, intel, opening: true, day: template.startDay }) : null;
    const best = atWheel && atWheel.value >= team.value ? atWheel : team;
    const chance = successChance(best.value, target);
    // need: the d20 a typical crisis roll on this stat needs (2026-12-05: shown as the crises' row in What they'll meet).
    if (chance < worst) weakest = { stat, op: best.op, value: best.value, notes: best.notes, chance, need: Math.max(2, Math.min(20, Math.ceil(10 + target - best.value))) };
    worst = Math.min(worst, chance);
    if (chance < 0.5) {
      reasons.push(`Weak on ${statLabel(stat).toLowerCase()}: best is ${best.op.handle} (${best.value}${best.notes.length ? ', ' + best.notes.join(', ') : ''})`);
    }
  }
  for (const op of crew) {
    if (op.condition.fatigue > 60) reasons.push(`${op.handle} is fatigued`);
    if (op.condition.injury === 'light') reasons.push(`${op.handle} is carrying an injury`);
  }
  if (!crew.some(canStabilise) && template.threat >= 3) reasons.push('No medic or Steady Hands: nobody can stabilise a critical wound');
  // Short-handed is already in every roll above (same rule as the real thing), not a separate fudge.
  const missing = template.crewSize - crew.length;
  if (missing > 0) reasons.unshift(`Short-handed: ${crew.length} of ${template.crewSize}, −${missing} on every roll`);
  if (missing < 0) reasons.push(`${-missing} extra on the crew: more backup, more people away and at risk`);
  if (watched) reasons.unshift(`Watched: you let the heat ride, so the first crisis roll is −${watched}`);
  const level = riskLabel(worst);
  if (!reasons.length) reasons.push('Crew matches the job well');
  return { level, reasons: reasons.slice(0, 4), weakest };
}
