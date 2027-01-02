// Engine 2: the fights of the battle rework (drafts/SPEC-battle-orders.md, drafts/NUMBERS-battle-orders.md
// section 13 is the single source for these numbers; spec section 30 says what is settled). Numbers
// and content only; the rules live in core/fight.js. Engine 1 (data/battle.js, core/battle.js) keeps
// running every fight that is not one of the five jobs below. Raids play here too (type holdHall).
//
// Roll rule as everywhere: d20 + stat >= 10 + difficulty. A fight's `diff` is the job's typical roll
// (the incident difficulty); `base` below means that. Every number is a first value, to be tuned in
// data once slice 3's sim runs on the real code.

// The Liner, the laser blaster (2026-12-10; core/fight.js strike). Bank: every hit the beam lands (a kill or a cracked plate too) banks into
// one more enemy for `bankLess` less damage, the same group first; a bank never banks again. Overcharge: one shot at `overMore` more
// damage (2 until 2026-12-24, when it also cost the next round to a vent). A fight where one fires adds GEAR.liner.heat once.
export const LINER = { bankLess: 1, overMore: 4 };
// Cryo (2026-12-11; drafts/PROPOSAL-elements.md 4.4, docs/BATTLES.md "Cryo: chilled and frozen"). shard: the HP a shatter kill throws into the next
// enemy of its group, straight off the body (past any plate). noFreeze: enemy tags that chill but never freeze (a raid's boss, since 2026-12-15).
// grenadeMin (2026-12-11): the Frost Grenade is thrown only at a group with at least this many enemies it would chill; else the runner shoots.
export const CRYO = { shard: 10, noFreeze: ['boss'], grenadeMin: 2 };

export const FIGHT = {
  // The sniper's perch (2026-12-09, drafts/PROPOSAL-weapon-types.md 3; owner: "the perch getting shot and relocate"). After spotAfter shots in a
  // fight the perch is spotted: each round the first enemy aiming at a runner turns the shot on the perch instead, at `turn` (a seeded roll,
  // shown before it plays like any threat). The perch is high and in cover: a shot at it lands at `aim`, for the enemy's drawn hit. The sniper
  // moves off a threatened perch (no shot that round, the threat wasted, unspotted again): always on cautious, once hurt on steady, never on
  // their own on committed. At 0 HP they are knocked off the perch (out of the fight, a serious wound), never killed.
  sniper: { spotAfter: 2, turn: 0.5, aim: 0.4 },
  // Suppress (2026-12-10; drafts/PROPOSAL-weapon-types.md 4, scripts/sim-suppress.mjs, docs/sims/suppress-2026-12-10.md): the assault rifle's
  // order to pin a group instead of shooting to kill. On in the game since the owner's "keep it as is" (2026-12-10, after three sim rounds): a
  // player's order only (the crew's own orders and hands-off runs never pick it; `on: false` takes it away). A runner on `suppress`
  // rolls their attack stat against an attack's difficulty without cover; on a success every aimed shot this round from the chosen group
  // (the one whose shots threaten most, at least `minGroup` shooters, at most `cap` of them) is cut: `mode` 'halve' (chance x 0.5), 'cancel'
  // (no shot), or 'minus' (`minus` off the chance, 0.1 = the −2 a roll step is worth). The round screen shows each shot it would cut, halved if it lands.
  // `uses`: the owner's cost (2026-12-10, "halve with ammunition, two a fight"): each runner may suppress this many times a fight, landed or
  // not (null: no limit, the first trial).
  // `open`: the owner's second cost (2026-12-10, "open ground for the suppressor"): a runner suppressing stands in the open that round, so
  // every shot at them that round is against open ground, whether the roll lands or not.
  // The shotgun's cone (2026-12-16; docs/BATTLES.md "The shotgun's cone"; owner's picks, design log 2026-12-13 and 2026-12-16). From cover:
  // `half` degrees either side of the line to the target, out to `reach` map units (the map is 360 wide); every enemy up inside is rolled
  // as a shot; the hit is whole within `full`, falling in a straight line to `edge` of it at `reach`. A target past the reach is fired at
  // anyway, at `edge`. Stepping out (the runner's call): from `outShort` short of the group's middle, aimed at it, `outHalf` either side.
  // `steady`/`committed`: the share of their HP a runner must be above to step out on their own; `steadyGroup`: the group size steady wants.
  // Two switches the sims tried (scripts/sim-shotgun.mjs): `committedGroup`, the group size committed wants too (0: any; little change, left
  // off); `moveAndFire`, the step out and the shot in one round (owner, 2026-12-17: "Move and fire"; false: a round moving up, then the shot).
  shotgun: { half: 25, reach: 160, full: 60, edge: 0.25, outShort: 50, outHalf: 30, steady: 0.5, committed: 0.25, steadyGroup: 3, committedGroup: 0, moveAndFire: true },
  suppress: { on: true, mode: 'halve', minus: 0.1, minGroup: 2, cap: 9, uses: 2, open: true, onlyAssault: true },
  // A fight is played this much below the job's difficulty (core/fight.js fightDiff; 2026-11-13, sims/gate-teams-2026-11-13.md).
  ease: 2,
  // HP (2026-11-18, the move from pips: one old pip is hpUnit HP, and every amount below is in HP). hpUnit is also the size of a
  // health-bar segment on the screens and the unit the pull-out points round to.
  // HP (spec 10a): max(minHp, floor(endurance / endurancePerPip) x hpUnit); a light wound starts a fight lightWoundHp down.
  hpUnit: 10, endurancePerPip: 2, minHp: 30, lightWoundHp: 20,
  // Shots: aimChance = clamp((11 + aimStep - (cool - base) - cover - (hunker ? hunkerStep : 0)) / 20, aimFloor, aimCeil);
  // hunker also raises cover one step. A runner making for the van is in the open. Damage comes from
  // ENEMY_HIT. A runner's armour is a flat soak (2026-11-19, owner; drafts/PROPOSAL-enemy-toughness.md part 3): soakPerArmour HP off every
  // enemy shot that lands, per armour point, at least soakMin through. soakShots: how many shots a soak is counted for when the crew's
  // defaults pick the toughest protector. Enemies keep plates (their absorb; the drone's is droneAbsorb); ap ignores them.
  aimStep: 2, aimFloor: 0.1, aimCeil: 0.9,
  cover: { open: 0, half: 2, full: 4 }, startCover: 'half', hunkerStep: 4,
  soakPerArmour: 5, soakMin: 1, soakShots: 2,
  droneAbsorb: 1,
  // Runner actions: d20 + stat >= 10 + base + step (+ the target's cover for attacks).
  // Boarding and carrying need no roll (2026-11-13): a boarder spends the round in the open and takes a door slot.
  // Bad luck softener (owner, 2026-11-17): each shot a runner misses in a row lines the next one up, +missBonus to the roll, up to missBonusCap;
  // a hit resets it. Per fight, kept on the runner (`misses`).
  missBonus: 3, missBonusCap: 9, // +3 a miss to +9 since 2026-11-20 (was +2 to +6; owner, docs/sims/misses-2026-11-20-v5-twothirds-softener.md)
  // The crew's shots and the job's difficulty (owner, 2026-11-20; docs/sims/misses-2026-11-20.md and -v5-twothirds-softener.md): above attackClimbFrom,
  // a crew attack (a runner's, a bounce, the overwatch, a turret) feels only this share of the difficulty's climb (1: all of it, as before), so
  // shots at threats 4-5 miss about 30% of the time instead of about half. Enemy shots are unchanged.
  attackClimbShare: 0.67, attackClimbFrom: 6,
  attackStep: -2, jamStep: 0, patchStep: 0, stabiliseStep: 2, overwatchStep: -1,
  // Hit size (2026-11-18, owner; drafts/PROPOSAL-gear-hit-size.md): a weapon's damage sets what its hit takes off, hit + hitPerDamage
  // for each point of damage above hitBaseDamage (2, unarmed: what every starting runner carries, so damage 2 or less hits for hit, 10; owner, 2026-11-18, after the damage-3 default sidearm hit no harder than bare hands); a strong hit is strongMult times that. Crew
  // attacks, overwatch and the hall turret, each from its own damage (core/fight.js hitOf). A plate takes plateHp off one hit and
  // the rest goes through; a hit breaks at most one plate. strongHit is the strong hit at the base damage (the screens' fixed numbers).
  hit: 10, hitPerDamage: 3, hitBaseDamage: 2, strongMult: 2, strongHit: 20, plateHp: 10,
  // Hit variance (2026-11-18): a hit that lands, a crew's or an enemy's, wobbles by up to hitSpreadShare of its size either way, rounded
  // to whole HP (±2 at 10, ±3 at 20, ±4 at 25). The share of what gets past a plate wobbles too; a plain hit all soaked stays 0.
  hitSpreadShare: 0.15,
  // A hit is strong on this margin over the roll's need, the same for every weapon (owner, 2026-11-18, Q1: damage sets the hit's
  // size, not its odds; 12 is the old margin at damage 2, what every starting runner carries, so a new crew's fights are unchanged).
  strongMargin: 12,
  patchHeal: 10, sutureHeal: 5, // sutureHeal: HP more from a healer's patch, in a round or on the way out, and from the medic's aura, for a runner with a suture perk (2026-12-22)
  patchBelow: 0.5, // on the crew's own orders, a healer on Protect patches only a teammate below this share of their HP (2026-12-22)
  steadyTries: 0.35, // on their own orders, someone who treats only because of Steady Hands does it from this chance up (core/fight.js wouldMend, 2026-12-23)
  medicAura: { heal: 10, stopsBleeding: true }, // while a medic stands in the fight: the most hurt standing runner +heal a round
  // Targeting: the chance a shot goes at the protected runner, then at the lowest-HP runner.
  targetFocus: 0.5, protectFocus: 0.75,
  // Risk (spec 10): pull out at or below these HP at round start. Cautious: half of their HP, rounded up to a whole hpUnit. Steady: a third of
  // their HP, rounded up to a whole hpUnit, at least minHp (owner, 2026-11-12: a flat 2 made a 3-pip runner leave after one hit; sims/pullout-2026-11-12.md).
  // Committed never pulls out, fights on with someone down (bleeding, below) and presses past the deadline.
  risk: { cautious: { pullAt: 'half' }, steady: { pullDiv: 3, minHp: 10 }, committed: { pullAt: 0, press: true, fightsOnWithDown: true } },
  // Bleeding (spec 10b; committed only): a downed runner not stabilised, carried or out of the fight
  // starts bleeding from the second round after going down; each round after, they die with bleedChance.
  bleedGrace: 2, bleedChance: 0.1, leftDownDeath: 0.1,
  // A hack's way out bleeds slower (2026-12-01, owner: "tune the committed death rates on the hack jobs"; docs/sims/hack-deaths-2026-12-01.md).
  // The way out has no deadline, so on committed a downed runner rolled bleedChance every round until the rout: nearly every committed death on
  // a hack came there (still_connected 16.9%, one_more_song 12.5%). In a hack's stage 1 the downed bleed from wayOutBleed.grace rounds after
  // going down, at wayOutBleed.chance a round; everywhere else as above.
  wayOutBleed: { grace: 3, chance: 0.05 },
  // The van (spec 8).
  // Run and gun (2026-12-19): the van comes in at the end of the third leg; help's first shot on a boss takes this much (a person goes down).
  run: { vanRound: 3, helpShotBoss: 25 },
  vanRound: 3, vanEarlyHeat: 1, doorSlots: 3, vanWait: 4, holdRounds: 2, holdHeat: 1, overwatchUsesAtVan: 1,
  // Left behind (spec 8; the owner's numbers). Slice 4 builds the rescue, the ransom and the waiting.
  missingDays: 7, ransomWeeks: 3, missingDeath: 0.1,
  // Injury from HP left (share of max); 0 HP = critical, as in engine 1.
  lightBelow: 0.5, seriousBelow: 0.25,
  // Ends.
  partingShotFloor: 1, retreat: { heat: 1, rep: 2 }, press: { alert: 1, heat: 1 },
  deadline: { holdHack: 7 }, // holdExtract ends when the van leaves
  workNeeded: 4,
  wayOutTreatHeal: 10, // ... and the HP a healer standing at the end gives each runner who is up and hurt (HP become the injury: core/fight.js injuryFromHp)
  wayOutTreatStep: -4, // the medic's hands on the way out (2026-11-17): the stabilise roll's step for a healer treating the downed before the crew leaves (the plain stabilise action is +2: harder)
  wayOutShare: 0.5, // the way out of a hack (2026-11-17): the share of the opening force's count (rounded up, at least one) that comes in when the work is done. The owner's default was 1 (the same again); 0.67 and up tipped a hands-off year of play (tests/inbox.test.js), so it is half. docs/sims/wayout-2026-11-17.md
  // The director (Slice 1): how long a beat holds at playback (ms; a hint only), and how many spotlights a pace plays as spotlights
  // (the rest play as notable; Resolve plays none but still lists them). Applied by the UI, never by core.
  beatMs: { routine: 600, notable: 1200, spotlight: 2200, showcase: 3000 },
  spotlightBudget: { watch: 4, fast: 3, resolve: 0 },
  maxExtraEnemies: 2, oddsRuns: 120,
  // The physical stats in a fight (2026-12-01, the stat line's slice 2; drafts/PROPOSAL-stats.md section 11, the owner's calls).
  // Dodge: an enemy shot reads (dodge.nerve x Nerve + Agility) / (dodge.nerve + 1) where it read cool (core/fight.js dodgeOf), so
  // Agility is a third of it and a runner whose Agility equals their Nerve is unchanged.
  dodge: { nerve: 2 },
  // Close combat: a close weapon (bare hands; fist weapons later) rolls Close combat, ignores the target's cover, and takes a round
  // to close in on an enemy's group (core/fight.js closeIn); a stealth approach or an ambush starts the crew close to the first group.
  // Strength adds max(0, floor((Str - strFrom) / strStep)) x strHp HP to a close hit's base (a strong hit doubles it too), close only;
  // the counter move adds the same from Agility (core/fight.js bodyHp). Never HP.
  close: { strFrom: 10, strStep: 4, strHp: 3 },
  // The cyberdeck on overwatch (the chair's kit; slice 3, 2026-12-01, owner: "jam and blind, and autonomous enemies like turrets, robots or
  // drones can be disabled or taken over"). Each use, in order: a drone (any kind that `jamTakesOut`) up: disabled on a hit, taken over on a strong
  // one (it fights for the crew for `takeOver` rounds, then drops); else an enemy radio call nobody is jamming: cancelled; else the worst shot at
  // the crew: blinded (`blind` off its chance). Rolled on Hacking against the overwatch's need, no cover. No heat; the kit's neural load.
  deck: { blind: 0.25, takeOver: 2 },
};

// A runner nobody sent for (2026-12-25, owner; drafts/OPTIONS-core-loop.md G2): a free runner from the tong who is near the job may turn up, once
// a job, at the end of a round (never the first) in which more enemies came in, or with someone down or at `hurt` of their HP or less. `chance` is for one runner nearby; each one more adds `each` (up to
// `most` of them), and a partner of someone in the fight adds `partner`. Near: they live in the fight's district, or in the next one and are
// passing through today (`passing`, their own draw each day). `fatigue`: what the fight takes out of them.
export const UNCALLED = { chance: 0.25, each: 0.05, most: 2, partner: 0.2, passing: 0.4, hurt: 0.5, tired: 60, fatigue: 10 };

// Enemies at their default toughness: HP, where they stand, and the deck their threats are drawn
// from (shuffled per enemy, seeded by the fight). Fleeing is side-wide (see fleeBelow).
export const ENEMIES = {
  hired: { hp: 10, cover: 'half', deck: ['aim', 'aim', 'alarm'], fleeBelow: 0.4 },
  corp: { hp: 20, cover: 'half', deck: ['aim', 'backup', 'aim', 'flank'] },
  drone: { hp: 10, cover: 'open', deck: ['aim', 'alarm'], absorb: 1, jamTakesOut: true, foeTags: ['synthetic', 'armoured'] },
  enforcer: { hp: 20, cover: 'half', deck: ['aim', 'aim', 'flank'] },
  // Standard force (prototype, 2026-11-15): the rank and file of a job's `opposition`. 10 HP behind one plate of armour,
  // so a plain hit only cracks the plate and a second one drops them; they come in numbers. The two kinds are the same body in
  // a different uniform (names and looks are placeholders, not canon).
  // fleeBelow marks a kind that breaks; the threshold itself is hired's (core/fight.js `breaks`).
  police: { hp: 10, cover: 'half', deck: ['aim', 'aim', 'alarm'], absorb: 1, fleeBelow: 0.4, foeTags: ['armoured'] },
  secforce: { hp: 10, cover: 'half', deck: ['aim', 'aim', 'backup'], absorb: 1, fleeBelow: 0.4, foeTags: ['armoured'] },
  // Drone variety (owner, 2026-12-06: "there should be more bulky ones … runs with drones heavy"; decision log). `drone` above is the
  // scout. Machines never break (no fleeBelow), the cyberdeck can disable or take any of them over (jamTakesOut), and the bio payloads
  // can't touch them (synthetic). Names and numbers are first values (placeholders, not canon; scripts/sim-drones.mjs measures them).
  // The gun platform: a heavy, slow gun behind two plates; it has to be put down.
  gunDrone: { hp: 20, cover: 'open', deck: ['aim', 'aim', 'aim'], absorb: 2, jamTakesOut: true, heavy: true, foeTags: ['synthetic', 'armoured'] }, // heavy: a bigger token (ui/fightsides.js isHeavy)
  // The hound: a fast ground drone that goes for the crew's flank (the flank threat), behind one plate.
  houndDrone: { hp: 30, cover: 'open', deck: ['flank', 'aim', 'flank'], absorb: 1, jamTakesOut: true, foeTags: ['synthetic', 'armoured'] },
  // The swarm: one rules enemy drawn as a knot of small drones (owner, 2026-11-14; data/fightLooks.js ENEMY_LOOKS). No plate, so a plain
  // hit bites, but a lot of it to chew through.
  swarmDrone: { hp: 30, cover: 'open', deck: ['aim', 'aim', 'alarm'], jamTakesOut: true, foeTags: ['synthetic'] },
  // Police variety (owner, 2026-12-10: "more enemies and types like the droid ones", police first; decision log). Names and numbers are
  // first values (placeholders, not canon; scripts/sim-police.mjs measures them). The riot officer: the police's heavy, an officer behind a
  // shield (a second plate) who pushes in on the flank; still a person, so they break with their group.
  riotPolice: { hp: 10, cover: 'half', deck: ['aim', 'flank', 'aim'], absorb: 2, fleeBelow: 0.4, foeTags: ['armoured'] },
  // The police spotter (canon: "police spotters", WORLD.md Weapons and drones): a drone in police livery that calls it in more than it
  // shoots. A machine like the rest: never breaks, the cyberdeck can take it, the bio payloads can't touch it.
  policeDrone: { hp: 10, cover: 'open', deck: ['alarm', 'aim', 'alarm'], absorb: 1, jamTakesOut: true, foeTags: ['synthetic', 'armoured'] },
  // Raids in waves (2026-12-15, owner; drafts/PROPOSAL-more-fights.md Part 4). A big raid's raiders take their HP and plates from the tong's
  // division (data/raids.js RAID_WAVES), not from here; these are what a kind has anywhere else. Names and numbers are first values.
  // The Silver Fan's collector (owner, 2026-12-15: "3 yes"): the Circle's own raider, a paid man who breaks when his group is thin.
  collector: { hp: 20, cover: 'half', deck: ['aim', 'flank', 'alarm'], fleeBelow: 0.4 },
  // The bosses: one comes with a big raid's last wave (WORLD.md, power map). `heavy` draws a bigger token. A boss chills but never freezes
  // (CRYO.noFreeze), and no cyberdeck takes one over. When the boss goes down, every raider who can break runs (core/fight.js bossDown).
  // The Red Pole (the Red Lanterns): closes in and fights hand to hand, so mostly flanks.
  redPole: { hp: 40, cover: 'half', deck: ['flank', 'aim', 'flank'], heavy: true, foeTags: ['boss'] },
  // The White Paper Fan (the Silver Fan Circle): stands in cover and calls; while the Fan stands, each collector's shot hits `rally.hit`
  // harder, and a call that gets through brings the next wave a round sooner (or, with none left, one more collector).
  whiteFan: { hp: 30, cover: 'full', deck: ['alarm', 'aim', 'alarm'], heavy: true, foeTags: ['boss'], rally: { kinds: ['collector'], hit: 3 }, callsIn: 'collector' },
  // The wreckers (2026-12-31, drafts/PLAN-the-lucky-tide.md): a salvage crew who want to cut up the Lucky Tide, met nowhere else. First values
  // (scripts/sim-lucky-tide.mjs). The cutters come in close with a plasma torch, behind a plate; the Shipbreaker is their boss.
  wrecker: { hp: 20, cover: 'half', deck: ['aim', 'flank', 'aim'], fleeBelow: 0.4 },
  cutter: { hp: 20, cover: 'half', deck: ['flank', 'aim', 'flank'], absorb: 1, fleeBelow: 0.4, foeTags: ['armoured'] },
  breaker: { hp: 40, cover: 'half', deck: ['flank', 'aim', 'flank'], absorb: 1, heavy: true, bossExtra: { hp: 0, absorb: 1 }, foeTags: ['armoured', 'boss'] },
  // The police gun drone (owner: "give police their own version"): the gun drone in police colours, the police raids' boss.
  policeGunDrone: { hp: 30, cover: 'open', deck: ['aim', 'aim', 'aim'], absorb: 2, heavy: true, foeTags: ['synthetic', 'armoured', 'boss'] },
  // The Juggernaut (Veridian-Apex security, Glass Heights): the heavier one, `bossExtra` over the division's boss.
  juggernaut: { hp: 40, cover: 'open', deck: ['aim', 'aim', 'aim'], absorb: 3, heavy: true, bossExtra: { hp: 10, absorb: 1 }, foeTags: ['synthetic', 'armoured', 'boss'] },
};
// Enemy tags (slice 3-ii-a, 2026-11-16): `foeTags` on a kind above. A payload that lists a tag in its `immune` (data/builds.js)
// does nothing to a body that has it. 'synthetic' is the first: machines, which the Cytotoxic Vector cannot touch. 'armoured' (2026-11-19):
// a kind that starts behind a plate; drones count too (owner, 2026-11-19). No piece lists it as immune yet; the build read names it.
// HP a shot of each kind takes (20 is the most any shot does).
export const ENEMY_HIT = { hired: 10, drone: 10, corp: 20, enforcer: 20, police: 10, secforce: 10, gunDrone: 20, houndDrone: 20, swarmDrone: 10, riotPolice: 10, policeDrone: 10, collector: 10, wrecker: 10, cutter: 20, breaker: 20, redPole: 20, whiteFan: 10, policeGunDrone: 20, juggernaut: 20 };
// Who a site (a district id, data/incidents.js ZONES aside: names.js districts) sends, in rotation by slot.
// Each body draws one entry. Glass Heights (2026-12-11, owner: "Do all four", the drone variety in the district's own mix): a quarter
// corporate guards, the rest scouts, one in twelve a hound and one in twelve a gun platform; fewer guards pay for the heavy drones
// (scripts/sim-heights-mix.mjs, docs/sims/heights-mix-2026-12-11.md: across the Heights jobs within half a point of the old corp/drone
// halves). The first entry is who the clocks send, so corp stays first.
export const SITE_ENEMIES = {
  heights: ['corp', 'drone', 'drone', 'drone', 'corp', 'drone', 'drone', 'corp', 'houndDrone', 'gunDrone', 'drone', 'drone'],
  docks: ['hired', 'hired', 'enforcer'],
  silt: ['drone', 'corp'],
};
// How many enemies a fight starts with, by the job's threat 1-5: the difficulty dial.
export const COUNT_BY_THREAT = [0, 1, 1, 3, 3, 4];
// Enemy toughness (2026-11-18, drafts/PROPOSAL-enemy-toughness.md, step 1): by the job's threat 1-5, how many steps tougher every body
// is: each step adds `hpStep` HP, and from `plateAtStep` steps up a body gets one more plate. Threat 1-3 are as before (the early
// game, unarmed crews); threat 4 and 5 are +5 HP (threat 5 was +10 until the owner halved it, 2026-11-19). No threat reaches plateAtStep yet: the first sim (docs/sims/enemy-toughness-2026-11-18-step1.md)
// found HP and a plate together far above the target, so plates wait for the week or standing steps. The index is the threat; 0 is unused.
export const TOUGHNESS_BY_THREAT = [0, 0, 0, 0, 1, 1];
export const TOUGHNESS = { hpStep: 5, plateAtStep: 3 };
// A job's optional `opposition` (data/missions/*.js): who stands against the crew. The fight keeps the district's own kind as
// the one leader and fills the rest with this force's grunts, `extra` more bodies than the count above (0 since 2026-11-15, owner: with 1, Warehouse Lift broke both safety bars once the gate sim fought its police, sims/newjobs-2026-11-15.md; #176 had set 1 from strong made-up crews, sims/standard-force-2026-11-15.md). A job without one plays as before.
// `leader` (2026-12-06): the force brings its own leader instead of the district's kind. A job may list several forces
// (`opposition: ['corporate', 'drones']`): each offer draws one, once, like a wave's kind (core/fight.js resolveOpposition).
export const OPPOSITION = {
  police: { grunt: 'police', extra: 0 },
  corporate: { grunt: 'secforce', extra: 0 },
  // A drone force (owner, 2026-12-06): a gun platform leads, scouts fill the rest; the clocks send scouts.
  drones: { grunt: 'drone', leader: 'gunDrone', extra: 0 },
  // A riot squad (police variety, 2026-12-10): a riot officer leads, patrol officers fill the rest; the clocks send patrol officers.
  // As a wave (2026-12-11, Kidnap and Low Water), always three strong: the riot officer and two patrol officers, whatever the wave's count.
  riot: { grunt: 'police', leader: 'riotPolice', extra: 0, waveCount: 3 },
};

// The threats an enemy's deck can draw. `answers` are the responses that stop one; `radio` ones are
// stopped by a jam or by attacking their source.
export const THREATS = {
  aim: { target: 'runner', answers: ['shield', 'hunker', 'attack'] },
  backup: { target: null, radio: true, answers: ['jam', 'attack'], needs: 'enemyReinforce' },
  alarm: { target: null, radio: true, answers: ['jam', 'attack'] },
  flank: { target: 'runner', answers: ['attack'] },
  perch: { target: null, answers: ['relocate'] }, // the sniper's perch (FIGHT.sniper): never drawn from a deck, turned from an aim in telegraph
};

// Escalation clocks. alarm (holdHack): counts down 1 a round (and 1 more per alarm threat that gets
// through); at 0 one more enemy is on the way and it resets. pressure (holdExtract): another enemy at
// round `firstRound`, then every `every` rounds; an alarm that gets through brings the next one a round
// earlier per `alarmBringsForward`.
export const CLOCKS = {
  alarm: { startsAt: 5, tickPerRound: 1, extraTick: 'alarm', onZero: 'addEnemy', resetTo: 3 },
  pressure: { firstRound: 3, every: 2, alarmBringsForward: 1, enemy: 'first' },
};

// The fight types (spec 11; holdYard added 2026-11-13). Stages count from 0: holdExtract's 0 is "hold for the van", 1 "board".
export const FIGHTS = {
  holdHack: {
    goal: 'work', protect: 'tech', stages: 1, clock: 'alarm', friendlyReinforce: true, enemyReinforce: true,
    overwatchKit: 'drone',
  },
  // holdYard (2026-11-13): no van. The crew wins by rout: every enemy down or broken, and none still on the way. The pressure clock still brings more.
  holdYard: {
    goal: 'rout', stages: 1, clock: 'pressure', friendlyReinforce: true, enemyReinforce: true,
    overwatchKit: 'rifle',
  },
  // holdHall (2026-11-17): a raid on one of our halls. No van, no clocks, no reinforcements: the raiders come in at once. The hall holds by
  // rout (every raider down or running) or by the round cap (they back off at `cap`, the door held), with the hall's turret firing on its own.
  holdHall: {
    goal: 'rout', stages: 1, clock: null, friendlyReinforce: false, enemyReinforce: false,
    overwatchKit: null,
  },
  holdExtract: {
    goal: 'hold+board', stages: 2, clock: 'pressure', friendlyReinforce: true, enemyReinforce: true,
    overwatchKit: 'rifle',
  },
};

// The jobs that play on engine 2: the five of spec section 30, then new jobs drafted with a /* FIGHT */ block (/add-job,
// 2026-11-15). Everything else stays on engine 1.
export const FIGHT_JOBS = {
  data_pull: 'holdHack', data_scrub: 'holdHack', quiet_hours: 'holdHack',
  warehouse: 'holdExtract', protection: 'holdYard',
  dead_air: 'holdExtract', still_connected: 'holdHack', not_for_sale: 'holdExtract', one_more_song: 'holdHack',
  still_clocked_in: 'holdHack', the_last_collection: 'holdExtract',
  // 2026-11-23 (/add-job): inquiries and inspections, technical or records work, so they hold the hack. No recipes.
  salt_in_the_seals: 'holdHack', signed_for_the_shift: 'holdHack', the_demonstration_passed: 'holdHack', the_last_call_out: 'holdHack',
  short_count: 'holdHack', total_loss: 'holdYard',
  the_second_fitting: 'holdYard', one_stop_short: 'holdExtract', keep_one_copy: 'holdHack',
  // The threat-4 drafts of 2026-12-04 (/add-job, docs/sims/top-tier-jobs-2026-12-04.md).
  off_the_pace: 'holdYard', before_the_fault: 'holdExtract', impounded: 'holdExtract', below_the_waterline: 'holdHack',
  // The six jobs rewritten from the Seventy-One Floors prep that never shipped (2026-11-25): carrying or collecting holds and extracts; the plant-room repair and the rota hold the hack.
  loading_slot: 'holdExtract', relay_courier: 'holdExtract', half_a_repair: 'holdHack', the_test_rota: 'holdHack', before_the_inventory: 'holdExtract', the_wrong_hands: 'holdExtract',
  the_wrong_fare: 'holdHack',
  recall_notice: 'holdExtract', unclaimed_freight: 'holdExtract',
  // The fourteen jobs with a fight in their own crises, moved to engine 2 together (owner, 2026-11-17): no recipes, the district's own force.
  kidnap: 'holdExtract', casino: 'holdHack', clinic: 'holdYard', ledger: 'holdExtract', container409: 'holdExtract', chrome: 'holdHack',
  low_water: 'holdExtract', mooring_watch: 'holdYard', count_against_paper: 'holdHack', quarter_to_two: 'holdExtract',
  manual_handling: 'holdExtract', favourite: 'holdYard', last_ticket: 'holdExtract', wrong_horse: 'holdHack',
  // The other fifty-one jobs, moved the same way (owner, 2026-11-19): every job now plays its fights on engine 2. Type by what the job asks: technical work holds the hack, carrying or collecting gets it out, watching or keeping a place holds the yard.
  cable: 'holdHack', eviction: 'holdHack', signal_walk: 'holdHack', house_advantage: 'holdHack', the_flat_doesnt_exist: 'holdHack',
  the_guest_copy: 'holdHack', service_included: 'holdHack', someone_at_the_controls: 'holdHack', cover_the_late_shift: 'holdHack',
  what_was_installed: 'holdHack', expected_upstairs: 'holdHack', the_replacement_visit: 'holdHack', after_the_applause: 'holdHack',
  relay_cover: 'holdHack', a_steady_hand: 'holdHack',
  courier: 'holdExtract', penthouse: 'holdExtract', herbal_run: 'holdExtract', delivery: 'holdExtract', paid_in_full: 'holdExtract',
  second_hand_heart: 'holdExtract', borrowed_glory: 'holdExtract', exit_interview: 'holdExtract', cold_chain: 'holdExtract',
  paper_collection: 'holdExtract', pier_12_escort: 'holdExtract', clean_sheets: 'holdExtract', crate_return: 'holdExtract', kit_return: 'holdExtract', landing_hands: 'holdExtract',
  after_hours: 'holdExtract', rent_round: 'holdExtract', back_rent: 'holdExtract', an_old_account: 'holdExtract', the_current_copy: 'holdExtract',
  last_sitting: 'holdExtract', last_tether: 'holdExtract', as_shipped: 'holdHack', still_afloat: 'holdExtract',
  first_across_the_line: 'holdExtract', double_entry: 'holdExtract', paid_at_the_gate: 'holdExtract',
  subject_to_inventory: 'holdYard', ordinary_wear: 'holdExtract', essential_load: 'holdYard',
  queue_duty: 'holdYard', shutter_watch: 'holdYard', fitting_room: 'holdYard', quiet_table: 'holdYard', race_night_door: 'holdYard',
  inspection_hours: 'holdYard', closing_stack: 'holdYard', closing_sweep: 'holdYard', stable_turnover: 'holdYard', clear_the_ramp: 'holdYard',
  eyes_on_the_seal: 'holdYard', access_window: 'holdYard', tack_ledger: 'holdYard', dry_shelf: 'holdYard', still_on_the_books: 'holdYard',
  someone_to_cover: 'holdYard', whose_book: 'holdYard', leave_one_light: 'holdHack',
  vacant_possession: 'holdExtract', under_objection: 'holdHack',
  above_the_waterline: 'holdExtract', before_the_survey: 'holdHack', heron_walked_off: 'holdExtract', short_on_the_count: 'holdExtract', high_water_full_house: 'holdYard', land_under_water: 'holdExtract',
  // Pitches I and J of the top-tier handoff (2026-12-10, docs/sims/threat5-fight-jobs-2026-12-10.md).
  a_clean_record: 'holdHack', last_manifest: 'holdExtract',
};

// The priority words an order's tie-breaks may use (spec 12; the grammar is core/fight.js enemyOrder).
export const PRIORITY_WORDS = ['protected', 'radio', 'low', 'exposed', 'approaching'];

// Wave ranges (2026-12-03): a wave's round and count may be [min, max] and its kind a list; each offer draws its own once (core/fight.js
// resolveWaves, from the job and the offer's id), so the planning read shows the waves the run meets.
// Fight recipes by job id (slice 3d): a job's own waves and its cap on reactive reinforcements. waves: [{ round, kind?, count }],
// spawned at the start of that round, all approaching, one new group per wave, on their own budget (never counted in the
// fight's `extras`). kind: an ENEMIES kind; left out, a wave sends who the clocks send (core/fight.js reinforceKind: the
// job's opposition's grunt, else the district's first kind; owner, 2026-11-15). maxExtraEnemies: the cap on backup calls,
// the alarm clock and the pressure clock, else FIGHT.maxExtraEnemies. Which jobs get waves is the owner's to write
// (the handoff's content question 2). The format and a checklist: docs/fight-recipe-template.md.
export const FIGHT_RECIPES = {
  recall_notice: { maxExtraEnemies: 0, waves: [{ round: 2, count: [1, 3], kind: 'houndDrone' }] }, // Hounds come up the service stairs on round 2, before the van (owner, 2026-12-08: on round 3 they met the van and rarely mattered); one to three, so offers differ
  unclaimed_freight: { maxExtraEnemies: 0, waves: [{ round: [2, 3], count: [2, 3], kind: 'houndDrone' }] }, // the depot kennel sends a pair (three on a bad night) before pickup
  still_connected: {
    waves: [
      { round: [3, 4], count: [2, 3], kind: 'secforce' }, // the shift office sends another pair (three on a full shift) to reclaim the crane's maintenance station
    ],
  },
  still_clocked_in: { maxExtraEnemies: 1, waves: [{ round: [3, 4], kind: ['secforce', 'drone'], count: 2 }] }, // the records terminal's access alert brings a patrol, or the floor's drone pair
  the_last_collection: { maxExtraEnemies: 1, waves: [{ round: [4, 5], kind: 'hired', count: [2, 3] }] }, // a second collection crew answers the call (however many were close)
  the_wrong_fare: { waves: [{ round: [2, 3], count: 2, kind: ['secforce', 'drone', 'houndDrone'] }] }, // the vehicle checkpoint sends a response pair, its drones, or its hounds (2026-12-06), to the stopped taxi
  last_tether: {
    maxExtraEnemies: 0,
    waves: [
      { round: [2, 3], count: 2, kind: ['drone', 'swarmDrone'] }, // opening the vault launches the Hei Lok's security drones, or a swarm of them (2026-12-06; how fast they scramble varies)
      { round: [5, 6], count: [1, 2], kind: 'corp' }, // the reactor-deck guards come up the stairs (one or two on shift)
    ],
  },
  whose_book: {
    waves: [
      { round: [3, 4], count: [2, 3], kind: 'hired' }, // the collection firm calls in the crew waiting downstairs
      { round: [5, 6], count: [2, 3], kind: 'hired' }, // the late-shift collectors arrive for the handover
    ],
  },
  leave_one_light: {
    maxExtraEnemies: 0, // opposition none: the looters are the whole fight
    waves: [
      { round: [3, 4], count: [2, 3], kind: 'hired' }, // copper looters see the crew shut the node's cabinet and come to take it before the power returns
      { round: [5, 6], count: [1, 2], kind: 'hired' }, // the street lights fail and a second group takes the dark for a sign the node is unguarded
    ],
  },
  // The Heights extracts (owner, 2026-11-20; docs/sims/heights-extracts-2026-11-20.md): corp backup calls left runners behind far past the
  // ~15% target on steady. One backup group at most on the two threat 3-4 jobs, none on penthouse (threat 5).
  the_current_copy: { maxExtraEnemies: 1 }, exit_interview: { maxExtraEnemies: 1 },
  penthouse: { maxExtraEnemies: 0 }, // no drone wave (2026-12-11): over the death bar before any (docs/sims/drone-waves-2026-12-11.md)
  // The threat-5 Basin and Docks extracts (#299; docs/sims/threat5-extracts-2026-12-04.md): the same backup problem, the same cap as penthouse.
  first_across_the_line: { maxExtraEnemies: 0 }, double_entry: { maxExtraEnemies: 0 }, paid_at_the_gate: { maxExtraEnemies: 0 },
  // Ordinary Wear and Subject to Inventory (#300; docs/sims/threat5-company-jobs-2026-12-04.md): outside the bars with backup calls, inside with none.
  ordinary_wear: { maxExtraEnemies: 0 }, subject_to_inventory: { maxExtraEnemies: 0 },
  // The threat-4 drafts of 2026-12-04 (/add-job; docs/sims/top-tier-jobs-2026-12-04.md).
  off_the_pace: { waves: [{ round: [3, 4], count: [2, 3], kind: 'hired' }] }, // Silver Fan runners come up from the Undercroft when the crew brings the evidence ashore
  before_the_fault: { waves: [{ round: [3, 4], count: [2, 3], kind: 'hired' }] }, // hired hands come up the lower stair when the pickup pulls in
  impounded: { maxExtraEnemies: 1, waves: [{ round: [3, 4], count: [2, 3], kind: ['police', 'policeDrone'] }] }, // the patrol launch sends its boarding pair (three on a full watch), or puts its spotters up (2026-12-10), when the pound reports a forced release
  below_the_waterline: { maxExtraEnemies: 0, waves: [{ round: [3, 5], count: 2, kind: 'corp' }] }, // the open hatch brings Veridian-Apex's safety team down to recover the logger (how soon depends who is on shift)
  // Pitches I and J of the top-tier handoff (2026-12-10; docs/sims/threat5-fight-jobs-2026-12-10.md). Threat 5, so no backup calls (the 2026-11-20 rule).
  a_clean_record: { maxExtraEnemies: 0, waves: [{ round: [3, 4], count: [2, 3], kind: ['drone', 'swarmDrone'] }] }, // the open archive launches the ward's security drones, or a swarm of them
  last_manifest: { maxExtraEnemies: 0, waves: [{ round: [2, 4], count: 1, kind: 'hired' }] }, // the last of AHL's hired scuttling crew, left to watch the charges, comes up from the engine room (when depends on how loud the lashings went)
  // Police at the jobs whose stories already bring them (2026-12-11, owner: "Do all four"; docs/sims/police-waves-2026-12-11.md). Placeholders
  // the owner may reword; the numbers are measured.
  // Drones at the jobs whose stories already have them (2026-12-11, the same ask; docs/sims/drone-waves-2026-12-11.md).
  data_scrub: { maxExtraEnemies: 0, waves: [{ round: [3, 5], count: [2, 3], kind: 'drone' }] }, // the ceiling-track security drones come down off their rails (two or three), in place of the alarm's reinforcements
  quiet_hours: { maxExtraEnemies: 0, waves: [{ round: [3, 5], count: 2, kind: 'drone' }] }, // the drone over the courtyard calls its pair, in place of the alarm's reinforcements
  kidnap: { waves: [{ round: [4, 6], count: 2, kind: ['riot', 'police'] }] }, // somebody called the police about the noise: a patrol pair comes up the street, or a riot officer leads one (2026-12-11)
  low_water: { maxExtraEnemies: 0, waves: [{ round: [3, 4], count: 2, kind: ['riot', 'police', 'policeDrone'] }] }, // the Wet Sleeve patrol on the service road comes over, or its riot squad (three strong, 2026-12-11), or puts its spotters up, in place of the alarm's reinforcements
  quarter_to_two: { waves: [{ round: [3, 4], count: 2, kind: ['police', 'policeDrone'] }] }, // the police boat's beam finds the pier: officers off the launch, or its spotters
};
