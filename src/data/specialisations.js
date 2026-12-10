// Specialisations (PLAN-CORE-LOOP.md, slice 5b; DESIGN.md 2026-10-27 and 2026-10-28). Content
// only: the rules live in core/specialisations.js. Gear lets anyone try a role; doing it, with the
// stats for it, makes it ready to learn at a level-up (core/levelup.js, 2026-11-20; was Joss's offer). One per person. `offer` is
// Joss's line about it, shown when a ready one is opened on the skills list.
//
// kit: the overwatch kit it's about (or, with `inside: true`, the weapon carried on the inside team: the Stringer's bow).
// needs: base stats (before gear and traits). jobs: jobs done on overwatch with that kit (inside: jobs carrying it). effect: what changes on overwatch with that kit:
//   uses (extra shots or actions), bonus (on the save roll), heatOnHit (only a shot that hits
//   costs heat), neural (per drone action, instead of the kit's own).
// Names and numbers are drafts (owner, 2026-10-27).

export const SPECIALISATIONS = {
  marksman: {
    // Marksmanship 10 since 2026-12-01 (owner; was combat, Shooting, 10): rifle overwatch rolls Marksmanship now. A Marksman already learned stays.
    name: 'Marksman', kit: 'rifle', needs: { marksmanship: 10, cool: 8 }, jobs: 3,
    effect: { uses: 1, bonus: 1, heatOnHit: true },
    desc: 'On overwatch with a rifle: one more shot, +1 to hit, and a miss costs no heat.',
    offer: '{op} has the eye for it now. Three jobs behind a scope and they don\'t rush the shot. I can get them proper time on a range: they\'d come back a Marksman.',
  },
  stringer: {
    // The bow's archetype (owner, 2026-12-07: "a stringer could potentially just be an archetype which affects combat but you bring them in
    // as a runner normally"): not an overwatch slot. `inside`: the jobs it counts are jobs on the inside team carrying a folding bow
    // (op.track.bow, core/specialisations.js noteBowJob), and its effect is read in the fight (core/fight.js runnerOf `stringer`) and as the
    // fight ends (core/runfight.js endFight). firstArrow: on a stealth approach, one free bow shot before anyone else acts in round 1.
    // ghost: heat off when the crew fired no gun in the fight and a bow put someone down (the owner's picks 1 and 3).
    name: 'Stringer', kit: 'bow', inside: true, needs: { marksmanship: 10 }, jobs: 3,
    effect: { firstArrow: true, ghost: 1 },
    desc: 'Inside, with a folding bow: on a stealth approach they loose one free arrow before the fight starts, and a fight where the crew fires no gun and a bow drops someone leaves one less heat.',
    offer: '{op} has carried that bow on three jobs now and never once reached for a gun. There\'s an old archer down on the flood steps who teaches the quiet way: they\'d come back a Stringer.',
  },
  // The first archetypes after Lone Wolf (2026-12-10; drafts/PROPOSAL-traits-and-archetypes.md section 3a). The Duelist: an inside one, as the
  // Stringer is (`inside`), for a close fighter. `kit: 'close'`: the jobs it counts are jobs on the inside team fighting close (a close weapon,
  // or bare hands when their Close combat is the better: core/fight.js fightsClose, counted in core/mission.js finish as op.track.close).
  // Read in a fight by core/fight.js runnerOf `duel` and duelIn: one on one, the whole fight down to one enemy or the group they are in among.
  duelist: {
    name: 'Duelist', kit: 'close', inside: true, needs: { closeCombat: 10, agility: 10 }, jobs: 3,
    effect: { duelHit: 2, duelNerve: 2 },
    desc: 'At their best fighting close, one on one: when the enemy in front of them is the last one standing, or the last one left in its group, +2 to hit it and +2 nerve against its shots.',
    offer: '{op} picks the one who matters and stays on them until it\'s over. Someone I know in Old Town teaches that one-on-one: they\'d come back a Duelist.',
  },
  // The Lookout: on overwatch with any kit (`kit: 'any'`: every overwatch job counts, core/specialisations.js kitJobs; no kit's own numbers
  // change, core/gear.js overwatchKit). Read in a fight when overwatch can see it (core/battle.js overwatchOf `lookout`): at the start of
  // round 1 they mark the enemy most likely to land a shot (core/fight.js playRound; marks are what Breacher and Rout read), and while they
  // are watching, a flank is called in time and leaves nobody in the open.
  lookout: {
    name: 'Lookout', kit: 'any', needs: { awareness: 10 }, jobs: 3,
    effect: { mark: true, callFlanks: true },
    desc: 'On overwatch with any kit: at the start of a fight they mark the enemy most likely to land a shot (a mark does nothing alone, but Breacher and Rout use it), and while they are up, a flank is called in time and leaves nobody in the open.',
    offer: '{op} watches the whole yard from up there, not just what\'s in front of the kit. Three jobs outside and they call things before the crew sees them. A bit more practice and they\'d be a Lookout.',
  },
  droneJockey: {
    name: 'Drone Jockey', kit: 'drone', needs: { piloting: 10 }, jobs: 3,
    effect: { uses: 1, bonus: 1, neural: 5 },
    desc: 'On overwatch with a drone: one more action, +1, and half the neural load per action.',
    offer: '{op} flies that drone like it\'s part of them. A racing crew I know could sharpen them up, and they\'d be a Drone Jockey: longer in the air, less of it in their head.',
  },
};

