// Journeys (owner, 2026-12-24, drafts/PROPOSAL-journeys.md): what expeditions are since save v148. The crew follow one goal through a
// district for a week or more, with a fight every other day; wounds and what they pick up come along from one fight to the next. Our own
// tong's errands, not jobs: no client, no pay, no fame. The goal is the reward, and it is behind the last fight. Numbers here, logic in
// core/expeditions.js, lines in src/data/advlog/ (one file per goal, one per district, road.js for the fights on the way). The code and the
// save keep the older word, expedition; the player reads "journey".
//
// days: how long it is. Day 1 sets out, `fights` are the days with a fight, the days between roll the next fight's terms, the last day is
// the way home. The last fight is the big one, on the map; the ones before it are small and happen on the street (owner, 2026-12-25). stats: what the days between roll on (the crew's best at each). boss: a gang's or a corp's boss stands in the last fight. light: the last fight brings one enemy fewer (the shortest journey).
// without: what you miss if you call them home before the big fight (the Come home row, ui/messages.js renderExpeditionCall).
export const GOALS = {
  weapon: {
    name: 'A weapon', days: 11, fights: [2, 4, 6, 8, 10], boss: true, stats: ['stealth', 'social', 'tech', 'combat'],
    pitch: 'Find someone selling a good piece, and get it off them. Plenty of other people want it too.',
    met: 'a Custom or Premium weapon',
    without: 'You don’t get the weapon',
  },
  cash: {
    name: 'Cash', days: 7, fights: [2, 4, 6], light: true, stats: ['social', 'cool', 'tech'],
    pitch: 'Find money that is owed or lying about, such as an old debt or a forgotten stash, and get it past the people in the way.',
    met: 'a sum of cash that grows with every runner you send',
    without: 'You don’t get the big sum of cash',
  },
  recruit: {
    name: 'A recruit', days: 9, fights: [2, 4, 6, 8], stats: ['social', 'cool', 'medical'],
    pitch: 'Someone good is said to be looking for a crew. Find them before the people they are running from do.',
    met: 'a meeting with a seasoned runner, in Roster › Leads',
    without: 'You don’t get to meet the recruit',
  },
};
export const GOAL_ORDER = ['weapon', 'cash', 'recruit'];

// Only districts with a log file of their own (people and places) for now (owner's call left open in the
// handoff; DESIGN.md 2026-11-22). All five open districts have one (2026-11-22); a locked district joins when it has a file.
export const EXPEDITION_DISTRICTS = ['oldTown', 'docks', 'nightMarket', 'heights', 'basin'];

// Places inside a district a journey can go to instead of its streets (2026-12-27, drafts/PLAN-the-nines.md): `district` is where it stands, whose
// people and streets the days before use; `forces`, as ROAD.byDistrict; `boss`: a boss stands in the big fight whatever the goal, on the place's
// own map (data/sites.js pickSite), and `last` is how many come in each of its waves (as ROAD.sizes, the boss on top). So what comes home is worth more: `cash` times the usual sum, and the odds of the better weapon and recruit.
export const EXPEDITION_PLACES = {
  nines: {
    district: 'oldTown', forces: ['silverFan', 'hired'], boss: true, last: [4, 4, 4], cash: 1.25, premium: 0.5, veteran: 0.45,
    pitch: 'A walled block in Old Town, nine towers grown into one. The Silver Fan\'s collectors wait on the stairs, and the White Paper Fan, one of their elite, comes for the big fight.',
    more: { weapon: 'A Premium weapon is likelier here.', cash: 'The sum is a quarter bigger here.', recruit: 'A very experienced runner is likelier here.' },
  },
  // `opens`: the stage of the Silt's own story it waits for (state.siltProgress). The run through it: core/luckyTide.js.
  luckyTide: {
    district: 'silt', opens: 'open', forces: ['wreckers'], boss: true, last: [3, 4, 4], cash: 1.4, premium: 0.6, veteran: 0.55,
    pitch: 'The Lucky Tide is an old ferry stranded on the Silt’s mudflats, and hundreds of people live in it. Wreckers who call themselves the Hullcutters want to cut it up for scrap, so your crew will have to fight them, and then their boss on the open deck.',
    more: { weapon: 'A Premium weapon is twice as likely here as on a journey to a district.', cash: 'You get 40% more cash here than on a journey to a district.', recruit: 'You are much more likely to meet a very experienced runner here than on the streets of a district.' },
  },
};

export const EXPEDITION = {
  maxCrew: 3,
  maxOut: 2, // expeditions out at once (income sim 2026-11-22: uncapped cash runs lifted a 7-crew's margin from about 30% to 80%)
  difficulty: 6, // side-task level: a 9 in the stat needs a 7 on the die
  findChance: 0.15, // a day between fights that turns up something on the side instead of a roll
  snagDie: 5, // a failed roll on this die or lower is a snag (a small cost); other misses are dead ends or quiet days
  findCash: [100, 300], // a cash find
  snagCash: [100, 250], // a snag that costs money (one that hurts is a light injury instead)
  cashPerPersonDay: 300, // the sum a cash journey brings home once the big fight is won. 200 until 2026-12-25: with a big fight that can be lost, sending two out earned the tong less than sending nobody (docs/sims/journeys-2026-12-25.md)
  xpFight: 8, // growth in a runner's own way of fighting, for each fight they stood in
  fatigueFight: 10,
  xpPerDay: 1, // growth in each day's stat, per person
  fatiguePerDay: 5,
  prizeTiers: { custom: 0.7, premium: 0.3 }, // a weapon hunt's prize
  prizeTypes: { pistol: 0.7, rifle: 0.3 },
  loot: { cash: [100, 300], gearChance: 0.25 }, // what a won fight leaves: cash, and now and then a Standard piece
  beatenKeeps: 0.5, // driven off in a fight: the share of the haul they get home with (owner, 2026-12-24). Coming home by choice keeps it all, and so does a small fight lost
};

/**
 * Who is on the road (core/expeditions.js planFights). `forces` by district: a journey takes them in turn, so two fights running are never
 * against the same people where the district has two. A force: its grunt, someone who leads the bigger fights, and its boss (as big raids').
 * `sizes`: how many come for three runners, wave by wave, in the first fights, the later ones and the last (`boss`: the last where a boss comes too); one fewer a wave for each
 * runner under three (never under two in the first wave). `byLevel` is the tong's division level (1-5), as
 * raids in waves read it: how tough each one is, and how many more come. First values: docs/sims/journeys-2026-12-24.md.
 */
export const ROAD = {
  forces: {
    hired: { grunt: 'hired', lead: 'enforcer' },
    redLanterns: { grunt: 'enforcer', lead: 'enforcer', boss: 'redPole' },
    silverFan: { grunt: 'collector', lead: 'enforcer', boss: 'whiteFan' },
    security: { grunt: 'secforce', lead: 'gunDrone', boss: 'juggernaut' },
    drones: { grunt: 'drone', lead: 'houndDrone', boss: 'juggernaut' },
    wreckers: { grunt: 'wrecker', lead: 'cutter', boss: 'breaker' }, // aboard the Lucky Tide only (EXPEDITION_PLACES)
  },
  byDistrict: { oldTown: ['hired', 'redLanterns'], docks: ['redLanterns', 'hired'], nightMarket: ['silverFan', 'hired'], basin: ['silverFan', 'hired'], heights: ['security', 'drones'] },
  sizes: { first: [3], later: [3, 2], last: [4, 3], boss: [3, 3], light: [3, 3] },
  every: 3, // rounds between waves
  byLevel: [null,
    { extra: 0, hp: 10, absorb: 0, hit: 10, boss: { hp: 30, absorb: 1 }, threat: 2 },
    { extra: 0, hp: 15, absorb: 0, hit: 10, boss: { hp: 40, absorb: 1 }, threat: 2 },
    { extra: 1, hp: 25, absorb: 1, hit: 20, boss: { hp: 50, absorb: 2 }, threat: 3 },
    { extra: 2, hp: 30, absorb: 1, hit: 20, boss: { hp: 60, absorb: 2 }, threat: 4 },
    { extra: 2, hp: 35, absorb: 1, hit: 20, boss: { hp: 70, absorb: 2 }, threat: 5 },
  ],
};

/** A journey's fight as a run (core/expeditions.js startExpeditionFight): never on the board. id `exp:<district>:<goal>`, with `:<place>` for a big fight on a place's own map. */
export const expeditionTemplate = (district, goal = 'weapon', place = null) => ({
  id: `exp:${district}:${goal}${place ? `:${place}` : ''}`, expedition: true, district, name: `Journey: ${GOALS[goal]?.name.toLowerCase() ?? 'an errand'}`, threat: 2, pay: 0, heat: 0, days: 0, crewSize: 2,
  keyStats: ['combat', 'cool'], beats: ['Someone is in the way.'], crises: [],
  brief: 'Someone is in the way, and the crew is in a fight.',
});
