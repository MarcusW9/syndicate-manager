// Raids on the tong's halls (DESIGN.md 2026-11-05, the tong's Phase 2, slice 3). Police raids
// first: heat is police attention, so a hall in a hot district can draw a raid. Gang raids (a
// grudge, a settlement) come in a later slice. Numbers are first guesses for the playtest.
// Content only; the rules are in core/raids.js.

export const RAID = {
  heatAt: 6, // a hall's district at this heat or more can draw a raid (was 7; balance pass 2026-11-06)
  dailyChance: 0.25, // each day it's that hot, a seeded roll (owner: rarer and less predictable than every Sunday)
  warnDays: 3, // the warning comes this many days ahead
  cooldownDays: 28, // a hall isn't raided again this soon
  raiders: 2, // officers at the door before the threat adds more (core/battle.js guardsFor)
  shutDays: 7, // a hall the tong walked out of stays shut this long (its people lie low, no work)
  keptPerLevel: 1000, // cash and kit kept at a hall, lost when we walk out: this × the hall's level
  repairs: 1500, // the doors, the locks, what they broke on the way in
  withdrawCools: 3, // they found nothing: heat there drops this much
  holdCools: 2, // they were seen off: heat there drops this much
  holdRep: 1, // the district hears we held: reputation
  pressHeat: 1, // holding the door after the last round: they back off, and remember
  bribe: { base: 3000, perHeat: 500 }, // police on the take are not cheap (core/raids.js raidPrice)
  lateBribe: 1.5, // paying on the day, with them at the door, costs half again
};

/**
 * Police on the take, by district. The Harbour Police's 4th Precinct, the Wet Sleeve, works the
 * Docks and the Night Market borders and wants steady protection money (WORLD.md): they can be
 * paid. Old Town's patrol pairs take small bribes but can't call off a raid; the Basin's police can't be
 * bought, and the Racing Association's security there never raids (owner, 2026-12-11); Glass Heights has no police,
 * and its Veridian-Apex guards raid instead and can't be bought (WORLD.md, Power map: Police).
 */
export const RAID_POLICE = {
  docks: { who: 'the Wet Sleeve', onTake: true },
  nightMarket: { who: 'the Wet Sleeve', onTake: true },
  oldTown: { who: 'the police', onTake: false },
  basin: { who: 'the police', onTake: false },
  heights: { who: 'Veridian-Apex security', onTake: false, force: 'security' }, // no police up there (WORLD.md): corporate security comes (2026-12-11)
};

/**
 * Who comes through the door in a raid by the law (2026-12-11, owner: "do the hall raids" after the police variety; decision log). The count
 * is still data/fights.js COUNT_BY_THREAT by the raid's threat; this says which kinds. `police`: patrol officers, a riot officer leading
 * from threat `leaderAt` (heat 9), and in `spotterShare` of those raids (by the raid's id) a police spotter up in place of one officer. A
 * raid has no clock for a spotter's alarm calls to feed, so it shoots less than an officer and the riot officer's plate more than an
 * officer: measured, a riot squad is harder for one defender and a spotter's raid easier, about even across raids, and the same for two
 * or more (`docs/sims/raids-2026-12-11.md`). The raid call says which is coming. `security` (Glass Heights):
 * corporate security, the same body in a different uniform. A gang's raid is its enforcers (core/raids.js raidKinds).
 * Names and numbers are first values, measured by scripts/sim-raids.mjs (docs/sims/raids-2026-12-11.md).
 */
export const RAID_FORCE = {
  police: { grunt: 'police', leader: 'riotPolice', leaderAt: 3, spotter: 'policeDrone', spotterShare: 0.5 },
  security: { grunt: 'secforce' },
};

/**
 * Raids in waves (2026-12-15, owner: "only the bigger ones", "scaled to the current power level of the crew", "more weaker enemies at earlier
 * stages"; drafts/PROPOSAL-more-fights.md Part 4). A raid at threat `bigAt` or more comes in waves, and its boss comes with the last one;
 * a smaller raid comes all at once, as before. A wave comes in every `every` rounds, or as soon as the last one is down. Once the last
 * wave is in, the raiders back off `capAfter` rounds later if the door still holds (end.held); downing every raider wins it outright.
 * `byLevel` is the tong's division level (data/pyramid.js DIVISIONS `level`, 1-5): how many waves, how many raiders in each (a range,
 * drawn per wave from the raid's id), a raider's HP and plates (a riot officer gets one plate more), the most a raider hits for (`hit`,
 * never more than its kind's own ENEMY_HIT), and the boss's HP and plates. The early levels bring many raiders that one hit drops; a
 * steady crew pulls back when someone goes down, so raiders hit light and waves come three rounds apart. `boss`: who ends a big raid, by
 * who raids (WORLD.md, power map). First values, measured by scripts/sim-raid-waves.mjs (docs/sims/raid-waves-2026-12-15.md).
 */
export const RAID_WAVES = {
  bigAt: 3, every: 3, capAfter: 3,
  byLevel: [null,
    { waves: 3, perWave: [3, 4], hp: 5, absorb: 0, hit: 5, boss: { hp: 30, absorb: 1 } },
    { waves: 3, perWave: [3, 4], hp: 10, absorb: 0, hit: 5, boss: { hp: 40, absorb: 1 } },
    { waves: 3, perWave: [3, 4], hp: 15, absorb: 0, hit: 5, boss: { hp: 50, absorb: 2 } },
    { waves: 3, perWave: [4, 4], hp: 20, absorb: 0, hit: 5, boss: { hp: 60, absorb: 2 } },
    { waves: 3, perWave: [4, 4], hp: 20, absorb: 1, hit: 5, boss: { hp: 70, absorb: 2 } },
  ],
  boss: { police: 'policeGunDrone', security: 'juggernaut', redLanterns: 'redPole', silverFan: 'whiteFan' },
};

/** A raid as a run: the fight on the hall's map (core/raids.js startRaidFight), never on the board. */
export const raidTemplate = (district) => ({
  id: `raid:${district}`, raid: true, district, name: 'Raid on the hall', threat: 2, pay: 0, heat: 0, days: 0, crewSize: 2,
  keyStats: ['combat', 'cool'], beats: ['They are at the door.'], crises: [],
  brief: 'They are at the hall\'s door, and whoever is home is holding it.',
});

/**
 * The one-off fixer call (2026-11-09): shown the first time a raid is warned, from a contact in the
 * hall's district. Slots: {hall} {heat} {when} {who}. `buy` / `noBuy` is the line about paying them off.
 */
export const RAID_CALL = {
  kicker: 'Fixer call',
  title: 'A raid is coming to the hall',
  lines: [
    'Word from {hall}: {who} are coming for it. Heat there is {heat}, and that is what drew them.',
    'They will come {when}. The date does not move.',
  ],
  buy: 'They will take money to stay away. The raid notice shows the price.',
  noBuy: 'Nobody there can be bought off, so you either hold the hall or clear out.',
  deflt: 'Decide any time before then. If you do not, whoever is home holds the hall.',
  gang: 'Word from {hall}: {who} want it. They have a grudge against us, and it is not forgotten.',
};
