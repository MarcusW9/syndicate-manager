// Gear (PLAN-CORE-LOOP.md, slice 5; DESIGN.md 2026-10-28). Content only: the rules live in
// core/gear.js. Each runner has four slots; an item sits in the safehouse stash until it's put
// on someone, and stays on them between jobs. No wear and no repairs (owner's call).
//
// bonus: { stat: n } added to that person's rolls (shown in the roll breakdown, like traits).
// overwatch: what the item does from overwatch (only the rifle and the drone). uses: shots or
//   drone actions a job; heat per shot; neural load per action; indoors: sees inside the target.
// serious: takes this off the chance that an unsaved incident leaves a serious wound.
// patch: counts this much extra towards the medical a teammate needs to patch a serious wound.
// neuralFloor: implants keep the wearer's neural load from resting below this.
// damage: what a hit does in a fight (slice 6; weapons, and the rifle and drone from overwatch).
// armour: flat soak in a fight, taken off every hit (a hit that lands always does at least 1).
// close (room for later, 2026-12-01; no item has them yet): on a weapon, `close: true` makes it a close weapon (fists, knuckles),
//   rolled on Close combat like bare hands (core/battle.js weaponOf); on any item (cyberware), `close: { roll, hp }` adds to every
//   close attack's roll and hit (core/fight.js closeBonus, the one place they are gathered).
// Tiers add their step to the item's bonus (or its overwatch roll), its damage and its armour,
// and multiply the price.

// The carry grid (2026-11-06, owner, after Deus Ex: Human Revolution's inventory; mock-up
// drafts/prototypes/carry-grid.html). Armour is worn, implants sit in sockets (their neural-load
// floors add up), and weapons and tools go in a bag of cells: a long item takes 3, a compact one 1.
export const BAG = { cols: 4, rows: 2 };
export const SOCKETS = 2;
/** How many bag cells an item takes (a 3×1 strip, or one cell). Only weapons and tools go in the bag. */
export const CELLS = { rifle: 3, assault: 2, pistol: 2, drone: 3, deck: 3, nunchaku: 2, liner: 3, shotgun: 2 }; // a folding bow folds to one cell (2026-12-07): it takes the default, 1; a sidearm two (2026-12-10, owner: "pistol like weapons on a frame half the size"); the assault rifle two (2026-12-10)

export const SLOTS = {
  weapon: { name: 'Weapon' },
  armour: { name: 'Armour' },
  tool: { name: 'Tool' },
  implant: { name: 'Implant' },
};

// The rarity ladder (2026-11-13, owner; docs/design). Lowest to highest. step: added to the item's
// bonus, damage and armour; price: multiplies the type's price; desc: one line; colour: the key of
// the --tier-<colour> tokens in ui/styles.css; drop: percent odds of this tier when a job drops
// gear (Standard takes the rest; core/loot.js rolls the tier first, then the type, so adding item
// types never changes how often a tier drops); live: false until its slice ships (a tier that isn't
// live never drops; it falls to the next live one below). sold: the shop and the weekly shelf may
// make it (only Standard and Verified: Custom and Premium come from jobs alone). perks: how many
// different perks an item of the tier rolls (data/gearPerks.js). Custom and Premium take +1 step
// like Verified and add their perks. Apex (2026-11-14) takes +1 step too but rolls no ordinary perks: it
// is one of the hand-written named pieces in data/apexGear.js, each with a fixed unique perk, each found
// at most once a save (core/loot.js picks which); it has no pool in LOOT, and once every piece has been
// found an Apex roll falls down to Premium as it did before it was live.
export const TIERS = {
  standard: { name: 'Standard', step: 0, price: 1, colour: 'grey', drop: null, live: true, sold: true, perks: 0, desc: 'Off the shelf.' },
  verified: { name: 'Verified', step: 1, price: 2.5, colour: 'green', drop: 28, live: true, sold: true, perks: 0, desc: 'Checked and test-fired by a specialist.' },
  custom: { name: 'Custom', step: 1, price: 3.5, colour: 'blue', drop: 10, live: true, sold: false, perks: 1, desc: 'Street-modified, with one extra.' },
  premium: { name: 'Premium', step: 1, price: 5, colour: 'purple', drop: 4, live: true, sold: false, perks: 2, desc: 'Clean corporate hardware, with two extras.' },
  apex: { name: 'Apex', step: 1, price: 8, colour: 'gold', drop: 1, live: true, sold: false, perks: 0, desc: 'A named piece with a history.' },
};
/** The lowest tier: what anything is when it has no tier. */
export const BASE_TIER = 'standard';

// Loot (2026-11-13): what a successful main job may leave behind. chance: of a drop on a success.
// pool: item type weights within a tier (add a type here and no tier's odds move). scrap: the flat
// cash the crew fences when nothing drops.
export const LOOT = {
  chance: 0.35,
  scrap: 50,
  // A spare piece (owner, 2026-11-18: sidearms dropped about one job in 13): when nothing drops, this share of the time the crew
  // gets a Standard sidearm instead of the scrap cash (core/loot.js lootFor, a roll of its own). Sidearms then turn up about one job in 4.5.
  spareChance: 0.25, spareType: 'pistol',
  // A lucky haul (owner, 2026-12-10: "yes add a small chance of a second drop"): after a job that left a piece (a drop or the spare),
  // this chance by threat of a second, tier by the same odds (core/loot.js secondLootFor, a roll of its own). About one job in 14 at threat 3.
  second: { 1: 0.08, 2: 0.10, 3: 0.12, 4: 0.15, 5: 0.18 },
  // Better gear on harder work (owner, 2026-11-24, drafts/PROPOSAL-rewards-visibility.md D1): a job's threat picks the
  // tier odds (percent, Standard takes the rest), replacing TIERS[t].drop for main jobs. The drop chance stays `chance`.
  // Threat 3 is about the old odds; threat 1 rarely drops better than Verified, threat 5 often does.
  byThreat: {
    1: { verified: 20, custom: 4, premium: 1, apex: 0 },
    2: { verified: 26, custom: 8, premium: 3, apex: 0.5 },
    3: { verified: 28, custom: 10, premium: 4, apex: 1 },
    4: { verified: 30, custom: 18, premium: 8, apex: 3 },
    5: { verified: 28, custom: 24, premium: 14, apex: 5 },
  },
  // A heist finale always leaves something, and nothing below this tier (owner, 2026-11-24, Q5a).
  heistFloor: 'custom',
  // A won fight at home or on a post (a held hall raid, a held hit post): what the attackers leave behind (Q5b).
  // chance of anything; tier odds as above (Standard the rest); a type from its own pool.
  taken: { chance: 0.5, tiers: { verified: 25 }, pool: { pistol: 40, vest: 22, medkit: 14, picks: 12, rifle: 7, assault: 5 } },
  pool: {
    standard: { pistol: 22, vest: 16, deck: 14, medkit: 14, picks: 14, rifle: 5, assault: 3, drone: 4, reflex: 4, cortex: 4 },
    verified: { pistol: 22, vest: 16, deck: 14, medkit: 14, picks: 14, rifle: 5, assault: 3, drone: 4, reflex: 4, cortex: 4 },
    custom: { pistol: 22, vest: 16, deck: 14, medkit: 14, picks: 14, rifle: 5, assault: 3, drone: 4, reflex: 4, cortex: 4 },
    premium: { pistol: 22, vest: 16, deck: 14, medkit: 14, picks: 14, rifle: 5, assault: 3, drone: 4, reflex: 4, cortex: 4 },
  },
};

export const GEAR = {
  rifle: {
    // Inside too (owner, 2026-12-02): a rifle carried by a runner in the fight is a heavy gun, `damage` 5 as its overwatch shot, rolled on
    // `aim` (Marksmanship), `closeRange` off the roll at close range (a closed zone, data/incidents.js ZONES `open: false`, or an enemy whose group
    // the shooter is in among). A sidearm in the bag still comes first (core/battle.js weaponOf). docs/BATTLES.md "Rifles inside".
    // The long rifle (owner, 2026-12-10, docs/mockups/2026-12-10-two-rifles/): today's rifle became two items. This one keeps the id `rifle`
    // (overwatch kits, sites' sightlines, the Marksman specialisation and saves all name it) and the marksman, heavy and heritage frames;
    // inside it is a long gun in a corridor, `closeRange` 3 (was 2). The assault rifle below is the inside gun.
    name: 'Long rifle', slot: 'weapon', price: 2500, damage: 5, aim: 'marksmanship', closeRange: 3,
    desc: 'The sniper\'s gun. On overwatch it uses Marksmanship, covers open ground but can\'t see inside, and fires every round it has a target. Its first shot in a fight adds 1 heat. After two shots the perch can be spotted, and enemies may fire at the sniper. Carried inside, it is a heavy gun that uses Marksmanship, with −3 to hit at close range (in a room, or in among a group).',
    // everyRound (the sniper, owner 2026-12-09, drafts/PROPOSAL-weapon-types.md 3): in a fight it fires every round it has a target, spends no
    // uses and makes its heat once a fight; `uses` are now the crises' saves only (core/mission.js). false puts back the two shots a job.
    overwatch: { stat: 'marksmanship', uses: 2, heat: 1, neural: 0, indoors: false, damage: 5, everyRound: true }, // Marksmanship since 2026-12-01 (was combat, Shooting)
  },
  assault: {
    // The assault rifle (owner, 2026-12-10): the inside gun, short and quick to point. Damage 4 on Marksmanship, `closeRange` 1, two bag cells;
    // no overwatch (it cannot take the perch). The carbine and bullpup frames (data/gearLooks.js ASSAULT_FRAMES). In the weapon order after a
    // sidearm and before the long rifle (core/battle.js weaponOf). Its own order is Suppress (FIGHT.suppress).
    name: 'Assault rifle', slot: 'weapon', price: 1800, damage: 4, aim: 'marksmanship', closeRange: 1,
    desc: 'The inside gun, short and quick to point. It is a heavy gun that uses Marksmanship, with only −1 to hit at close range, and can lay down fire to pin a group. It can\'t take overwatch.',
  },
  pistol: {
    name: 'Sidearm', slot: 'weapon', price: 600, bonus: { combat: 1 }, damage: 3,
    desc: 'A reliable handgun.',
  },
  nunchaku: {
    // The first close weapon (owner, 2026-12-02: "add cyberpunk nunchuk as the base weapon"). `close`: it fights up close on Close combat,
    // past the target's cover, with Strength behind the hit (core/battle.js weaponOf, core/fight.js runnerOf), as bare hands do; a gun in the
    // bag still comes first. Shop only: not in the loot pools, so no drop moves. A Verified pair has light running down both rods. Its own stash group, Close weapons (ui/gear.js).
    name: 'Nunchaku', slot: 'weapon', price: 700, bonus: { closeCombat: 1 }, damage: 3, close: true,
    desc: 'Two linked rods. A close weapon: they fight up close with Close combat, past any cover, and hit harder the stronger they are.',
  },
  bow: {
    // The folding bow (owner, 2026-12-06/07: "long range, deadly, quiet. But foldable too"; docs/mockups/2026-12-06-cyber-bow/). A quiet
    // long weapon rolled on `aim` (Marksmanship) like a rifle carried inside, `closeRange` 1 off the roll up close (the rifle's is 2); folds
    // to one bag cell (CELLS: the default); Stealth +1 on job rolls. `bow` marks it for the bow-only moves (data/builds.js `bow: true`) and
    // the weapon order (core/battle.js weaponOf: a sidearm, then a rifle, then a bow, then a close weapon). Its looks are rolled like the
    // rifles' (data/gearLooks.js BOW_LOOKS), so it comes from the weekly shelf. Not in the loot pools, so no drop moves. No overwatch.
    name: 'Folding bow', slot: 'weapon', price: 1400, bonus: { stealth: 1 }, damage: 4, aim: 'marksmanship', closeRange: 1, bow: true,
    desc: 'A quiet long-range weapon on Marksmanship that folds to one bag space: no bang, no casing, and the arrows fall apart after the hit. −1 to hit at close range.',
  },
  liner: {
    // The Liner, the laser blaster (owner, 2026-12-10: "a thin beam of laser it also animates continuously over the firing period and hence
    // ricochets"; docs/mockups/2026-12-10-laser-blaster/). A long weapon rolled on `aim` (Marksmanship) with no close-range penalty (no
    // recoil, no draw), `pierce` 1 (it burns through a plate). `liner` marks it for Bank (core/fight.js: every hit banks into one more
    // enemy for one less damage), the Liner-only moves (data/builds.js `liner: true`) and the weapon order (core/battle.js weaponOf: a
    // sidearm, then a rifle, then a Liner, then a bow, then a close weapon). `heat`: a fight where one fires adds this once (the beam is
    // seen). Looks rolled like the bows' (data/gearLooks.js LINER_LOOKS), from the weekly shelf. Not in the loot pools. No overwatch.
    name: 'Liner', slot: 'weapon', price: 1800, damage: 3, aim: 'marksmanship', closeRange: 0, pierce: 1, heat: 1, liner: true,
    desc: 'A laser blaster on Marksmanship: a thin beam held on the target that burns through armour and banks off into one more enemy for less. No bang, but the beam is seen: a fight where it fires adds 1 heat.',
  },
  shotgun: {
    // The shotgun (owner, 2026-12-09 to 12-16; docs/mockups/2026-12-16-shotgun/, the cone docs/mockups/2026-12-16-shotgun-cone/). Rolled
    // on Shooting (no `aim`: it is pointed, not aimed), no close-range penalty (close is where it is best). Its shot is a cone on the
    // fight map: everyone inside is hit, the nearest hardest; from cover by default, stepping out the runner's own call (core/fight.js cone,
    // core/fightmap.js shotgunCone; built 2026-12-16).
    // `heat`: a fight where one fires adds this once (it is loud). `shotgun` marks it for the weapon order (core/battle.js weaponOf: a
    // shotgun first, even beside a sidearm) and its own pieces. Looks built from parts (data/gearLooks.js SHOTGUN_LOOKS, SHOTGUN_PARTS),
    // from the weekly shelf. Not in the loot pools. No overwatch. Two bag cells.
    name: 'Shotgun', slot: 'weapon', price: 1200, damage: 5, closeRange: 0, heat: 1, shotgun: true,
    desc: 'A loud gun on Shooting that sprays a cone of shot: everyone in it can be hit, and the nearer they are, the harder. Its holder may leave cover to fire up close, out in the open. A fight where it fires adds 1 heat.',
  },
  vest: {
    name: 'Armoured vest', slot: 'armour', price: 1200, serious: 0.1, armour: 1,
    desc: 'Plates under a work jacket.',
  },
  drone: {
    name: 'Drone', slot: 'tool', price: 3000,
    desc: 'Lets them take overwatch with the piloting stat. Sees everywhere. Every action adds 10 neural load to the pilot.',
    overwatch: { stat: 'piloting', uses: 3, heat: 0, neural: 10, indoors: true, damage: 3 },
  },
  deck: {
    name: 'Cyberdeck', slot: 'tool', price: 1000, bonus: { tech: 1 },
    desc: 'Lets them take overwatch from the chair with Hacking: on the wire, it jams calls, blinds cameras and takes over drones. Works everywhere. Every action adds 10 neural load to whoever is in the chair.',
    // An overwatch kit since the stat line's slice 3 (2026-12-01, owner): the chair's. In a fight each use jams, blinds or takes a drone
    // (core/fight.js deckPlan; numbers in data/fights.js FIGHT.deck); `damage` 0: it never shoots.
    overwatch: { stat: 'tech', uses: 3, heat: 0, neural: 10, indoors: true, damage: 0 },
  },
  medkit: {
    name: 'Trauma kit', slot: 'tool', price: 800, bonus: { medical: 1 }, patch: 2,
    desc: 'Clotting foam, staples, a stim. They can patch a serious wound with less training.',
  },
  charges: {
    // Breaching charges (the stat line's slice 4, 2026-12-01, owner: a gear kit, job beats only). Whoever carries them can take a crisis
    // choice that rolls Demolitions (core/mission.js canTake); each throw puts the alarm up a step and the job draws one more heat
    // (data/jobStats.js CHARGES). Not in the loot pools (so no drop roll moves): bought in the shop. Demolitions +3 since 2026-12-02 (was +1;
    // owner: "make charges tempting early"; the four charge choices 2 easier too).
    name: 'Breaching charges', slot: 'tool', price: 900, bonus: { demolitions: 3 },
    desc: 'Shaped charges and det cord. Opens a wall, a door or a safe the loud way: every charge puts the alarm up, and a job that uses them draws more heat.',
  },
  picks: {
    // The ghost kit (was "Lockpicks and shims", renamed 2026-11-06): the id stays 'picks' so saves keep it.
    name: 'Ghost kit', slot: 'tool', price: 700, bonus: { stealth: 1 },
    desc: 'Whatever gets you past a door or a camera unseen: picks and shims, a decoder, a heat veil, a lens blinder.',
  },
  reflex: {
    name: 'Reflex wiring', slot: 'implant', price: 3500, bonus: { combat: 1, piloting: 1 }, neuralFloor: 10,
    desc: 'Boosted nerves, but their neural load never rests below 10.',
  },
  cortex: {
    name: 'Cortex co-processor', slot: 'implant', price: 3500, bonus: { tech: 1, cool: 1 }, neuralFloor: 10,
    desc: 'A second brain behind the ear, but their neural load never rests below 10.',
  },
};

// What a recruit can bring with them, by role: [chance, item]. Rolled once when the lead appears.
export const RECRUIT_GEAR = {
  muscle: [[0.35, 'pistol'], [0.15, 'rifle'], [0.15, 'vest']],
  tech: [[0.35, 'deck'], [0.1, 'drone']],
  medic: [[0.4, 'medkit']],
  face: [[0.2, 'pistol']],
  driver: [[0.2, 'pistol'], [0.15, 'picks']],
};

// Sidearm strengths (2026-10-30, owner: "randomly generated strengths, and in the future perks").
// A sidearm's numbers come from its frame (data/gearLooks.js SIDEARM_LOOKS) and a quirk rolled with
// its look (core/looks.js). aim: added to the carrier's combat rolls (the sidearm's bonus); damage:
// what a hit does; pierce: armour points a hit ignores. A pro sidearm adds its tier step to aim and
// damage, as every pro item does. A sidearm with no frame (old saves, tests) is a heritage pistol:
// aim 1, damage 3, the sidearm as it always was. Perks (data/gearPerks.js) sit beside the quirk.
export const SIDEARM_FRAMES = {
  compact: { aim: 2, damage: 2, pierce: 0, trait: 'light and accurate' },
  heritage: { aim: 1, damage: 3, pierce: 0, trait: 'steady' },
  revolver: { aim: 1, damage: 4, pierce: 0, trait: 'hits hard' },
  machine: { aim: 0, damage: 3, pierce: 1, trait: 'sprays: some rounds get through armour' },
  cannon: { aim: 0, damage: 5, pierce: 0, trait: 'hits very hard, kicks' },
  smart: { aim: 3, damage: 3, pierce: 0, trait: 'the rounds find their mark' },
  coil: { aim: 1, damage: 3, pierce: 2, trait: 'punches through armour' },
};
// The quirk each sidearm rolls, by weight: most are as made, some are better, some trade one thing
// for another, a few are worn.
export const SIDEARM_QUIRKS = {
  none: { weight: 40, name: null },
  sights: { weight: 15, name: 'true sights', aim: 1 },
  hotloads: { weight: 15, name: 'hot loads', damage: 1 },
  hairtrigger: { weight: 10, name: 'hair trigger', aim: 1, damage: -1 },
  heavyrounds: { weight: 10, name: 'heavy rounds', aim: -1, damage: 1 },
  worn: { weight: 5, name: 'worn barrel', aim: -1 },
  lightloads: { weight: 5, name: 'light loads', damage: -1 },
};
// Price: each point of strength over the plain sidearm's (aim 1, damage 3) adds this share; a
// point of pierce counts half.
export const SIDEARM_PRICE_PER_POINT = 0.15;
