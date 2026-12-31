// How the Nines feels about the player, and who a journey meets there (2026-12-29, drafts/PLAN-the-nines.md step 3; the rules are in
// core/ninesMood.js). Numbers and words only. Measured in docs/sims/nines-gangs-2026-12-29.md.
export const MOOD = {
  max: 10, // the number runs from -10 to 10 and drifts to 0
  word: 4, // this far either way and the word changes
  drift: 0.5, // a day: from one end back to the middle in about three weeks
  favour: [4, 2], // a favour done well, and one that went badly
  gang: 2, // a gang beaten
  back: 2, // the cash it was carrying handed back, on top
  smash: -5, // through somebody's shop
  watch: 1, // a good day exploring (core/nines.js)
};
/** The three words, low to high, and what each is worth. */
export const MOOD_WORDS = {
  against: { name: 'Had enough of you', what: 'Tolls cost more, you can’t slip past a gang, and a journey’s big fight has one more enemy. Their anger wears off in time, or sooner if you do favours and beat the gangs.' },
  stranger: { name: 'Don’t know you', what: 'Win them over and they show you a way past the gangs, and help in a journey’s big fight. Do them favours, beat the gangs or send runners to explore the Nines.' },
  side: { name: 'On your side', what: 'They show you a back way past any gang, and two of them help for the first rounds of a journey’s big fight. Their goodwill fades unless you keep helping.' },
};
export const GANG = {
  sizes: [6, 5], // collectors, for three runners: at tong level 1, and above it (where each one is tougher). Eight beats a new crew one time in three
  toll: 400, against: 600, // what they ask, and what they ask when the Nines has had enough of you
  talker: 10, talk: 150, // someone with this much Social takes this much off
  slip: 8, // how hard it is to slip past them (Stealth)
};
export const FAVOUR = { difficulty: 6, stat: 'medical' };
/** The neighbours who come down to the big fight. Not runners: they fight for `rounds` rounds, and drop out if they are hit too hard. */
export const HELPERS = { count: 2, rounds: 3, stats: 2 };
export const NEIGHBOURS = [
  { id: 'nines-barber', handle: 'Barber', age: 58 }, { id: 'nines-tailor', handle: 'Tailor', age: 47 }, { id: 'nines-welder', handle: 'Welder', age: 39 },
  { id: 'nines-printer', handle: 'Printer', age: 52 }, { id: 'nines-herbalist', handle: 'Herbalist', age: 61 }, { id: 'nines-cook', handle: 'Noodle Cook', age: 44 },
];

/** The log's lines. {who} is one of the crew, {cash} the toll. */
export const NINES_LINES = {
  meet: [
    'Silver Fan collectors had the stairs, one to a step. Nobody gets past without paying, they told {who}.',
    'The collectors had put a table across the hall with a cash box on it. One of them tapped the lid when {who} came in.',
    'Every shutter on the landing was down. The collectors sitting outside them stood up when they saw {who}.',
  ],
  // A small fight that is not a gang's: hired help, indoors. The rest of the road's lines are in data/advlog/road.js.
  hired: [
    'Three people had been one landing behind {who} since breakfast. Now they are on the landing ahead.',
    'The way on was blocked with crates, and the people sitting on them put out their cigarettes.',
    'Someone paid a few people to keep the crew out of this hall. They have brought pipes and at least one gun.',
    '{who} asked the wrong shopkeeper for directions. The shopkeeper has cousins.',
    'The lights in the hall went off. When they came back on, there were people at both ends of it.',
  ],
  paid: ['{who} counted {cash} into the box, and the collectors moved their feet.', 'The toll was {cash}. {who} paid it, and nobody on the stairs met their eye.'],
  back: ['A neighbour opened a door before they reached the stairs. The way led through a kitchen, over a sleeping dog and out behind the collectors.', 'Somebody’s grandmother took {who} by the sleeve and led the way round behind the collectors.'],
  slipped: ['{who} waited for the collectors to start arguing about lunch, then slipped by behind their backs.', 'The lights on the landing failed for half a minute. By the time they came back on, {who} was round the corner.'],
  caught: 'They tried to slip past, and a collector turned round.',
  smashed: ['{who} broke in through the back of a shop and out through the front. The collectors never saw, but the whole landing heard.', 'The way round was a locked shop. It isn’t locked now, and the owner shouted after them for three floors.'],
  given: 'The crew found {cash} on the collectors and gave it back to the neighbours.',
  // A favour: what was asked, by how it went.
  favours: [
    { good: 'An old man on the stairs couldn’t get his breath. {who} sat with him until he could, and the whole landing came out to watch.', poor: 'An old man on the stairs couldn’t get his breath. {who} couldn’t do much, but ran for a doctor and was back with one before it got worse.' },
    { good: 'A girl had put a chisel through her hand. {who} cleaned it, closed it and told her mother it would heal.', poor: 'A girl had put a chisel through her hand. {who} tied it up badly and her mother had to do it again, but she did say thank you.' },
    { good: 'Somebody’s grandmother needed her tablets sorting, and so did the rest of the floor. {who} did all of them.', poor: 'Somebody’s grandmother needed her tablets sorting. {who} gave up on the labels and carried her shopping instead.' },
  ],
  side: 'The Nines is on your side now.', against: 'The Nines has had enough of you.',
  helpers: '{who} have come down to help.',
};
