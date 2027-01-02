// Exploring the Nines (2026-12-31, drafts/PLAN-the-nines.md "The long way in"; the rules are in core/nines.js). Content and numbers only.
// It took the place of Keep order (2026-12-28). Measured in docs/sims/nines-run-2026-12-31.md.
//
// The day lines are what the runners there send back, one a day. {who} is one of them, {item} a piece of gear they found.
export const RUN = {
  slots: 3,
  asks: 8, // the day Auntie Fung points it out, if nobody has been yet: the second Monday of a new game
  stats: ['cool', 'combat', 'stealth', 'social', 'tech'], // one a day, in turn: what the day's roll is on, and what it teaches
  xpPerDay: 1.8, // for each runner there; a post teaches 1
  fatiguePerDay: 6, // against the 8 a day everyone rests
  bag: 4, // finds each runner can carry, gear and things to sell; cash takes no room
  cashShare: 0.5, // of a runner's finds on a good day, how many are cash. The rest are things to sell
  gear: 0.06, // a good day turns up a piece of gear
  custom: 0.2, // and how often that is a Custom one, in the last zone
  word: 0.05, // a good day turns up a rumour: intel on one district for a week, from the day they are home
  lead: 0.03, // a good day, past the first zone, turns up somebody young who wants in
  keeps: 0.5, // driven out: the share of what they carry that they get home with, as on a journey
};

/** When they turn back by themselves. The first is what a new run starts with. */
export const BACKS = {
  hurt: { name: 'Any injury', what: 'The safest option. The squad heads home as soon as someone is hurt.' },
  full: { name: 'Full bags', what: 'More loot, but half of it is lost if an injured runner is hurt again.' },
  call: { name: 'Your call', what: 'The squad stays until you call. Half the loot is lost if an injured runner is hurt again.' },
};

/**
 * How far in they are, by the day of the run. `worth`: what one find is worth, in cash or sold; `difficulty`: the day's roll, side-task level at first;
 * `hurt`: a die this low hurts someone. `things`: what they find there to sell.
 */
export const ZONES = [
  { from: 1, id: 'market', name: 'the market', difficulty: 5, hurt: 1, worth: [30, 90], things: ['a tin of good tea', 'a brass scale', 'a crate of dried scallops', 'a box of old coins', 'a pair of jade bangles', 'a carton of cigarettes'],
    good: [
      'After {who} settled a row over a leaking pipe, the neighbours handed over the key to a storeroom.',
      '“Take whatever’s left,” said a stallholder who was closing for good. {who} didn’t need telling twice.',
      'When people move out, they dump what they can’t carry behind the roast shop. {who} had a good dig.',
      'A morning of hauling crates for the noodle kitchen, and the cook let {who} loose in the back room.',
      'Collectors shaking down the fish-ball maker picked a fight with {who}, lost, and dropped their bags.',
    ] },
  { from: 4, id: 'works', name: 'the workshops', difficulty: 6, hurt: 1, worth: [50, 120], things: ['a reel of copper wire', 'a box of watch parts', 'a set of dentist’s tools', 'a case of printer’s ink', 'a bag of servo motors', 'a crate of tin robots'],
    good: [
      'Rush order at the metal shop. {who} held the lamp till it was done, then got first pick of the scrap.',
      'Collectors had the print shop under siege until {who} beat them back. The owner opened a drawer in thanks.',
      'The stuck lift is moving again, and every workshop it stops at owes {who} a favour.',
      'There’s a false wall in the toy factory, and {who} found years of forgotten stock behind it.',
    ] },
  { from: 8, id: 'flats', name: 'the flats', difficulty: 7, hurt: 2, worth: [70, 170], things: ['a wedding chain', 'a camera with no serial number', 'a bone mahjong set', 'a painted screen', 'a radio that picks up the Harbour Police', 'a jar of old banknotes'],
    good: [
      'Somebody’s grandmother couldn’t sleep, so {who} sat up with her. She remembers where everything is hidden.',
      'Silver Fan hiding place, seventh floor, under a stairwell. It’s empty now that {who} has been through it.',
      '“You play terribly,” said the mahjong winner, and told {who} where to look. Losing was the plan.',
      'One flat has stood empty since a fire. The only way in was through the ceiling, so {who} took it.',
      'Two collectors were kicking in a door on the sixth floor. {who} chased them off and kept their bags.',
    ] },
  { from: 13, id: 'cellars', name: 'the cellars', difficulty: 8, hurt: 3, worth: [90, 220], things: ['a rack of memory cores', 'a sealed case of medicine', 'a mould for gold teeth', 'a crate marked for Glass Heights', 'a smuggler’s ledger', 'a tank of live grouper'],
    good: [
      'The cables run down to a room that isn’t on any plan, and {who} followed them all the way.',
      'A fighter at the boxing gym had a bad knee. {who} strapped it up, and out came the key to an old locker.',
      'Smugglers stash things behind the water tanks. {who} was in and out before anyone came to check.',
      'It took {who} all day to get one locked door open in a cellar older than the block itself.',
      '“Wrong room,” said the collectors sorting their takings. {who} won the fight and kept the lot.',
    ] },
];

export const RUN_LINES = {
  bad: [
    'The lights went out on six floors, and finding the way back took {who} all day.',
    'The whole floor has stopped talking to {who}. Something about laundry, and taking the wrong side.',
    'Silver Fan collectors on the stairs all day, and {who} in a cupboard until they left.',
    'Every door on the landing was bricked up from the other side. {who} checked them all.',
    '“Try next door,” the neighbours told {who}, at every door on the floor. Next door said the same.',
    'Somebody got to the storeroom first. All {who} found was dust and a clean patch on the floor.',
    'A burst pipe flooded the corridor, and {who} ended up carrying furniture with the neighbours until dark.',
    'Six hours in a queue for the only working lift. By the time {who} got out, everything was shut.',
  ],
  hurt: [
    'A collector in a hurry shoved {who} down half a flight of stairs.',
    'That punch was meant for the shopkeeper. {who} got in the collectors’ way and took it instead.',
    'Mind the stairs: a rotten step gave way under {who}.',
  ],
  out: [
    'With {who} already hurt and collectors blocking the landing, the squad dropped some bags and ran for it.',
    '{who} got hurt again on the stairs. The squad made it out, but some of the bags didn’t.',
  ],
  gear: ['“You didn’t get this from me.” The locksmith handed {who} {item} from under the floorboards.', 'There was {item} hidden behind a cupboard. {who} has it now.'],
  word: ['Thin walls in here. {who} heard something useful through one of them.', 'An old man let a secret slip to {who}, one he’d meant to keep.'],
  lead: ['A rookie has been following {who} for two days, asking if the tong is hiring.', 'A rookie who knows every stair in the block cornered {who} and asked to join the tong.'],
};

/** Where a day's line happened: words from it, and the room of data/ninesMaze.js the runners stop at when it is watched (core/nines.js newsOf). */
export const LINE_ROOMS = [
  ['noodle kitchen', 'noodles'], ['a stallholder', 'store'], ['roast shop', 'roast'], ['leaking pipe', 'pipes'], ['fish-ball maker', 'fishballs'],
  ['metal shop', 'metal'], ['print shop', 'printer'], ['stuck lift', 'repair'], ['toy factory', 'toys'],
  ['grandmother', 'gran'], ['under a stairwell', 'bunks'], ['mahjong', 'mahjong'], ['through the ceiling', 'home'], ['sixth floor', 'home'],
  ['The cables run', 'servers'], ['boxing gym', 'gym'], ['water tanks', 'tanks'], ['cellar older', 'pipes'], ['their takings', 'servers'],
];

/** Auntie Fung's one message. */
export const RUN_MAIL = {
  subject: 'Auntie Fung: there’s loot in the Nines',
  body: 'The Nines is nine Old Town tenements grown into one, and Auntie Fung says people have hidden things there for years. Deploy up to three runners to look for loot. Rookies can learn faster in there beside a veteran.',
};
