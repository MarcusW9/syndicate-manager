// Specialisations (PLAN-CORE-LOOP.md, slice 5b): doing a role with the stats for it makes one ready to learn. One per person. Pure logic.
// Learned at a level-up since 2026-11-20 (core/levelup.js; the gates are read in core/abilities.js skillMenu); Joss's offer and its
// "not yet" (op.specSnooze) are gone (save v83).
//
// op.spec          { id, day } once they've taken one
// op.track.overwatch { rifle: n, drone: n }  jobs on overwatch with each kit (a gate, shown on the skills list)
// op.track.bow       n                       jobs on the inside team carrying a folding bow (the Stringer's gate, and the bow pieces')
// op.track.liner     n                       jobs on the inside team carrying a Liner (the Liner pieces' gate, 2026-12-10; noteBowJob(op, 'liner'))
// op.track.shotgun   n                       jobs on the inside team carrying a shotgun (the shotgun pieces' gate, 2026-12-17; noteBowJob(op, 'shotgun'))
// op.track.close     n                       jobs on the inside team fighting close (the Duelist's gate, 2026-12-10; noteBowJob(op, 'close'))
// op.track.charges   n                       loud jobs on the inside team carrying breaching charges (the Sapper's gate, 2026-12-11; mission.js finish)
// op.track.incendiary n                      jobs on which they fought with Incendiary Rounds, once a job (the Firestarter's gate, 2026-12-11; runfight.js startFight)
// What a specialisation does on overwatch is applied in core/gear.js overwatchKit.

import { SPECIALISATIONS } from '../data/specialisations.js';

export { SPECIALISATIONS };

/** A job done on overwatch with this kit. Mutates op. */
export function noteOverwatchJob(op, kit) {
  op.track ??= {};
  op.track.overwatch ??= {};
  op.track.overwatch[kit] = (op.track.overwatch[kit] ?? 0) + 1;
}

/** A job on the inside team carrying a folding bow (the Stringer's gate, 2026-12-07; save v109). Mutates op. */
export function noteBowJob(op, kit = 'bow') {
  op.track ??= {};
  op.track[kit] = (op.track[kit] ?? 0) + 1;
}

/**
 * Jobs done towards a specialisation's own gate: on overwatch with its kit, or (an inside one: the Stringer, the Duelist, the Sapper, the
 * Firestarter) on the inside team carrying it or fighting that way. `kit: 'any'` (the Lookout, 2026-12-10): every job on overwatch, whatever the kit.
 */
export const kitJobs = (op, def) => (def.inside ? op?.track?.[def.kit] ?? 0
  : def.kit === 'any' ? Object.values(op?.track?.overwatch ?? {}).reduce((n, v) => n + (v ?? 0), 0) : op?.track?.overwatch?.[def.kit] ?? 0);

/** Does this runner hold this specialisation's effect, as a fight reads it? The effect, or null. */
export const specEffect = (op, id) => (op?.spec?.id === id ? SPECIALISATIONS[id]?.effect ?? null : null);
