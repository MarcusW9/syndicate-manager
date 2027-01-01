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
  hurt: { name: 'When someone is hurt', what: 'The safest choice.' },
  full: { name: 'When their bags are full', what: 'If someone is hurt twice, they lose half their finds.' },
  call: { name: 'When you call them', what: 'If someone is hurt twice, they lose half their finds.' },
};

/**
 * How far in they are, by the day of the run. `worth`: what one find is worth, in cash or sold; `difficulty`: the day's roll, side-task level at first;
 * `hurt`: a die this low hurts someone. `things`: what they find there to sell.
 */
export const ZONES = [
  { from: 1, id: 'market', name: 'the market', difficulty: 5, hurt: 1, worth: [30, 90], things: ['a tin of good tea', 'a brass scale', 'a crate of dried scallops', 'a box of old coins', 'a pair of jade bangles', 'a carton of cigarettes'],
    good: [
      '{who} carried crates for the noodle kitchen all morning, and the cook showed them the back room.',
      'A stallholder was closing down for good, and let {who} take whatever was left.',
      '{who} found the yard behind the roast shop, where people leave what they can’t carry.',
      '{who} settled a row over a leaking pipe, and was given the run of a storeroom.',
      'Collectors were shaking down the fish-ball maker. {who} fought them off, and the stallkeepers let the crew keep what was dropped.',
    ] },
  { from: 4, id: 'works', name: 'the workshops', difficulty: 6, hurt: 1, worth: [50, 120], things: ['a reel of copper wire', 'a box of watch parts', 'a set of dentist’s tools', 'a case of printer’s ink', 'a bag of servo motors', 'a crate of tin robots'],
    good: [
      '{who} held the lamp while the metal shop finished a rush order, then went through the scrap.',
      'The print shop had bolted its door against the collectors. {who} saw them off, and the printer opened a drawer.',
      '{who} got a stuck lift moving again, and was welcome in every workshop it stops at.',
      'Behind a false wall in the toy factory, {who} found shelves nobody had touched in years.',
    ] },
  { from: 8, id: 'flats', name: 'the flats', difficulty: 7, hurt: 2, worth: [70, 170], things: ['a wedding chain', 'a camera with no serial number', 'a bone mahjong set', 'a painted screen', 'a radio that picks up the Harbour Police', 'a jar of old banknotes'],
    good: [
      '{who} sat up all night with somebody’s grandmother, who remembered where things were hidden.',
      '{who} emptied a Silver Fan hiding place under a stairwell on the seventh floor.',
      '{who} lost at mahjong on purpose, and the winner told them where to look.',
      '{who} went in through the ceiling of a flat that had stood empty since a fire.',
      '{who} caught two collectors kicking in a door on the sixth floor and chased them off, and the crew searched the bags left behind.',
    ] },
  { from: 13, id: 'cellars', name: 'the cellars', difficulty: 8, hurt: 3, worth: [90, 220], things: ['a rack of memory cores', 'a sealed case of medicine', 'a mould for gold teeth', 'a crate marked for Glass Heights', 'a smuggler’s ledger', 'a tank of live grouper'],
    good: [
      '{who} followed the cables down to a room that is on nobody’s plan.',
      '{who} strapped up a fighter’s bad knee, and the boxing gym opened an old locker.',
      '{who} slipped behind the water tanks, where smugglers leave things, and got out before anyone came.',
      '{who} found a cellar older than the rest of the block, and got one of its locked doors open.',
      '{who} walked in on collectors sorting their takings and fought them off, which left the crew to do the sorting.',
    ] },
];

export const RUN_LINES = {
  bad: [
    'The lights went out on six floors, and {who} spent the whole day looking for the way back.',
    '{who} took the wrong side in an argument about laundry. The whole floor stopped talking to them.',
    'Silver Fan collectors were on the stairs, so {who} hid in a cupboard all day.',
    'Every door {who} tried had been bricked up from the other side.',
  ],
  hurt: [
    'A collector shoved {who} down half a flight of stairs and ran.',
    '{who} stepped between two collectors and a shopkeeper, and took the punch.',
    'A rotten step gave way under {who}.',
  ],
  out: [
    '{who} was already hurt when collectors blocked the landing. Getting out meant leaving bags behind.',
    '{who} was hurt again on the stairs and only just made it out. Some of the bags didn’t.',
  ],
  gear: ['The locksmith thanked {who} with something kept under the floorboards: {item}.', '{who} found {item} hidden behind a cupboard.'],
  word: ['{who} heard something useful through a thin wall.', 'An old man told {who} a secret he had meant to keep.'],
  lead: ['{who} has been followed for two days by a rookie who wants to know if the tong is hiring.', '{who} met a rookie who knows every stair in the block and wants to join the tong.'],
};

/** Where a day's line happened: words from it, and the room of data/ninesMaze.js the runners stop at when it is watched (core/nines.js newsOf). */
export const LINE_ROOMS = [
  ['noodle kitchen', 'noodles'], ['A stallholder', 'store'], ['roast shop', 'roast'], ['leaking pipe', 'pipes'], ['fish-ball maker', 'fishballs'],
  ['metal shop', 'metal'], ['print shop', 'printer'], ['stuck lift', 'repair'], ['toy factory', 'toys'],
  ['grandmother', 'gran'], ['under a stairwell', 'bunks'], ['mahjong', 'mahjong'], ['through the ceiling', 'home'], ['sixth floor', 'home'],
  ['followed the cables', 'servers'], ['boxing gym', 'gym'], ['water tanks', 'tanks'], ['cellar older', 'pipes'], ['their takings', 'servers'],
];

/** Auntie Fung's one message. */
export const RUN_MAIL = {
  subject: 'Auntie Fung: send runners into the Nines',
  body: 'The Nines is nine Old Town tenements grown into one, and Auntie Fung says people have been hiding things there for years. Send up to three runners in to bring out what they find. A rookie can learn faster in there beside a veteran.',
};
