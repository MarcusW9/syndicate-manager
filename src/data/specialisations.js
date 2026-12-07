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
  droneJockey: {
    name: 'Drone Jockey', kit: 'drone', needs: { piloting: 10 }, jobs: 3,
    effect: { uses: 1, bonus: 1, neural: 5 },
    desc: 'On overwatch with a drone: one more action, +1, and half the neural load per action.',
    offer: '{op} flies that drone like it\'s part of them. A racing crew I know could sharpen them up, and they\'d be a Drone Jockey: longer in the air, less of it in their head.',
  },
};

