// Apex gear (2026-11-14, owner: "a named piece with a history"). Content only: the rules live in
// core/gear.js (makeApex, perksOf, equip) and core/loot.js (which piece drops).
//
// Nine hand-written pieces (one of them, with `only`, is given and never drops), each in a save at most once: a piece that has been found never drops
// again, whether it was sold or lost with a runner (state.apexFound). A runner wears or carries at
// most one. Each has one fixed unique perk, worth about two ordinary perks (data/gearPerks.js), made
// of the same effect keys the rules already read (bonus, serious, patch, armour, pierce, damage,
// uses, heat, floor) so it flows through gearMods, the fights and the planning read like any perk.
// Like an ordinary perk it never adds to the stat its own item boosts (tests/apex.test.js checks).
//
// type: a GEAR type. name: what it is called. history: one or two plain sentences, street level; it
//   leans only on people, places, factions and events already in WORLD.md (no new canon).
// look: for a rifle { frame, finish, engraving, charm }, a sidearm { frame, finish, mod, charm }
//   (data/gearLooks.js), for any other type { frame } (TOOL_FRAMES).
// perk: { name, desc, effect } with one line of plain words for what it does.
export const APEX_GEAR = {
  signalten: {
    type: 'pistol', name: 'Signal Ten',
    history: 'Dug out of the mud of the southern piers after the Great Signal 10, its cylinder still sealed with wax. Everyone who has carried it since swears it has never failed on a wet night.',
    look: { frame: 'revolver', finish: 'stainless', mod: null, charm: 'talisman' },
    perk: { name: 'Wax-sealed', desc: 'Sealed against the wet. Hits with this gun ignore enemy armour plates in a fight. +1 Nerve.', effect: { pierce: 1, bonus: { cool: 1 } } },
  },
  lastword: {
    type: 'pistol', name: 'Last Word',
    history: 'Kept in a drawer under the slate at the Brass Anchor Society\'s teahouse in Old Town, for arguments tea cannot settle. It is lent, never given, and always comes back.',
    look: { frame: 'heritage', finish: 'rosewood', mod: 'clouds', charm: 'coin' },
    perk: { name: 'Heard out', desc: 'A room goes quiet when this is on the table. +1 Social. A runner who ends a fight below 25% HP needs 7 days to heal instead of 3. With this, it only happens below 15%.', effect: { bonus: { social: 1 }, serious: 0.1 } },
  },
  winningpost: {
    type: 'rifle', name: 'Winning Post',
    history: 'Kept in a cupboard above the winning post at Lantern Course by Racing Association stewards, for the night someone tried to fix a race. Whether it was ever fired depends who you ask.',
    look: { frame: 'marksman', finish: 'rosewood', engraving: 'clouds', charm: 'coin' },
    perk: { name: 'Race-night hush', desc: 'Quiet enough for a race night. +1 overwatch shot a job, outside fights. Overwatch shots from this rifle draw no heat.', effect: { uses: 1, heat: -1 } },
  },
  generatorcoat: {
    type: 'vest', name: 'Generator Coat',
    history: 'A work jacket plated by neighbours through the three weeks of the Grid Blackout, one plate from every block that still had a diesel generator. It has been handed on ever since.',
    look: { frame: 'jacket' },
    perk: { name: 'Every block pitched in', desc: 'Stitched by a lot of hands. +1 Nerve. +5 HP each time a medic or a trauma kit heals the runner in a fight.', effect: { bonus: { cool: 1 }, patch: 1 } },
  },
  meterghost: {
    type: 'deck', name: 'Meter Ghost',
    history: 'Soldered together by the Ghost Circuit in the drainage tunnels under Old Town, out of dead Hoi-Sing meters. The serial plate still says it is paid up on a flat nobody can find.',
    look: { frame: 'case' },
    perk: { name: 'Borrowed serial', desc: 'Passes for just another meter on the network. +1 Stealth. +1 Piloting.', effect: { bonus: { stealth: 1, piloting: 1 } } },
  },
  fleetorphan: {
    type: 'drone', name: 'Fleet Orphan',
    history: 'A ducted-fan drone from one of Hang Yuen\'s half-tested fleets at the Docks. Its software was never finished, and nobody at Hang Yuen has asked for it back.',
    look: { frame: 'duct' },
    perk: { name: 'Half-tested', desc: 'Runs on unfinished code that does more than it should. +1 overwatch action a job. +1 Hacking.', effect: { uses: 1, bonus: { tech: 1 } } },
  },
  secondshift: {
    type: 'reflex', name: 'Second Shift',
    history: 'Fitted to a dockworker in the first wave after the Neural Integration Act, and pulled out when the burnouts began. Amina\'s Glitch-Fix, on Floor 7 of Pearl Haven House, scrubbed its tracking firmware, and it has been through more hands since than anyone has kept count of.',
    look: { frame: 'harness' },
    perk: { name: 'Worn in', desc: 'Worn smooth by a long line of owners. −10 to the runner\'s resting neural load.', effect: { floor: 10 } },
  },
  ridgelock: {
    type: 'cortex', name: 'Ridge Lock',
    history: 'Lifted from a Veridian-Apex clinic\'s reject bin and flashed on a bench at Amina\'s Glitch-Fix, on Floor 7 of Pearl Haven House. The corporate lock was never fully cut, so it still behaves as if it is on the ridge.',
    look: { frame: 'chip' },
    perk: { name: 'Still on the ridge', desc: 'Still set to the old corporate calibration. +3 HP damage on the runner\'s own hits in a fight, but not on overwatch shots. +1 Stealth.', effect: { damage: 1, bonus: { stealth: 1 } } },
  },
  // `only`: given in one place (core/shipRooms.js), and never dropped by a job.
  tidecoat: {
    type: 'vest', name: 'Lifeboat Coat', only: 'luckyTide',
    history: 'The tailor on the Lucky Tide made this armoured coat from the ferry\'s old lifeboat covers. Every family aboard sewed a stitch into the lining, to thank the runners who fought off the wreckers.',
    look: { frame: 'jacket' },
    perk: { name: 'The ship looks after you', desc: 'Warm, waterproof and quiet to move in. +1 Stealth. +1 Nerve.', effect: { bonus: { stealth: 1, cool: 1 } } },
  },
};
