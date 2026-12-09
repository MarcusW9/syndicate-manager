// Specialisations (PLAN-CORE-LOOP.md, slice 5b): doing a role with the stats for it makes one ready to learn. One per person. Pure logic.
// Learned at a level-up since 2026-11-20 (core/levelup.js; the gates are read in core/abilities.js skillMenu); Joss's offer and its
// "not yet" (op.specSnooze) are gone (save v83).
//
// op.spec          { id, day } once they've taken one
// op.track.overwatch { rifle: n, drone: n }  jobs on overwatch with each kit (a gate, shown on the skills list)
// op.track.bow       n                       jobs on the inside team carrying a folding bow (the Stringer's gate, and the bow pieces')
// What a specialisation does on overwatch is applied in core/gear.js overwatchKit.

import { SPECIALISATIONS } from '../data/specialisations.js';

export { SPECIALISATIONS };

/** Their specialisation's entry ({ id, ...data }), or null. */
export const specOf = (op) => (op?.spec && SPECIALISATIONS[op.spec.id] ? { id: op.spec.id, ...SPECIALISATIONS[op.spec.id] } : null);

/** A job done on overwatch with this kit. Mutates op. */
export function noteOverwatchJob(op, kit) {
  op.track ??= {};
  op.track.overwatch ??= {};
  op.track.overwatch[kit] = (op.track.overwatch[kit] ?? 0) + 1;
}

/** A job on the inside team carrying a folding bow (the Stringer's gate, 2026-12-07; save v109). Mutates op. */
export function noteBowJob(op) {
  op.track ??= {};
  op.track.bow = (op.track.bow ?? 0) + 1;
}

/** Jobs done towards a specialisation's own gate: on overwatch with its kit, or (an inside one, the Stringer) on the inside team carrying it. */
export const kitJobs = (op, def) => (def.inside ? op?.track?.[def.kit] ?? 0 : op?.track?.overwatch?.[def.kit] ?? 0);

/** Does this runner hold this specialisation's effect, as a fight reads it? The effect, or null. */
export const specEffect = (op, id) => (op?.spec?.id === id ? SPECIALISATIONS[id]?.effect ?? null : null);
