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
  hurt: { name: 'When someone is hurt', what: 'The first injury sends them home with everything they carry.' },
  full: { name: 'When their bags are full', what: 'They go on through one injury. A second to the same runner before the first heals drives them out.' },
  call: { name: 'When you call them', what: 'They stay as long as you like, but with full bags they only pick up cash.' },
};

/**
 * How far in they are, by the day of the run. `worth`: what one find is worth, in cash or sold; `difficulty`: the day's roll, side-task level at first;
 * `hurt`: a die this low hurts someone. `things`: what they find there to sell.
 */
export const ZONES = [
  { from: 1, name: 'the market', difficulty: 5, hurt: 1, worth: [30, 90], things: ['a tin of good tea', 'a brass scale', 'a crate of dried scallops', 'a box of old coins', 'a pair of jade bangles', 'a carton of cigarettes'],
    good: [
      '{who} carried crates for the noodle kitchen all morning, and the cook paid them out of the till.',
      'A stallholder was closing down for good. {who} got the last of the shelves for a song.',
      '{who} found the back way behind the roast shop, where people leave what they can’t carry.',
      'Two neighbours fell out over a water pipe. {who} got them to split the bill, and both of them were grateful.',
    ] },
  { from: 4, name: 'the workshops', difficulty: 6, hurt: 1, worth: [50, 120], things: ['a reel of copper wire', 'a box of watch parts', 'a set of dentist’s tools', 'a case of printer’s ink', 'a bag of servo motors', 'a crate of tin robots'],
    good: [
      '{who} held the lamp while the metal shop finished a rush order, and got a share of the pay.',
      'The print shop had bolted its door against the collectors. {who} saw them off, and the printer opened a drawer.',
      '{who} got a stuck lift moving again. Four workshops had been waiting on it, and all four paid.',
      'Behind a false wall in the toy factory, {who} found shelves nobody had touched in years.',
    ] },
  { from: 8, name: 'the flats', difficulty: 7, hurt: 2, worth: [70, 170], things: ['a wedding chain', 'a camera with no serial number', 'a mahjong set in bone', 'a painted screen', 'a radio that picks up Harbour Security', 'a jar of old banknotes'],
    good: [
      '{who} sat up all night with somebody’s grandmother. In the morning the family brought out a box.',
      'The Silver Fan had been keeping its takings under a stairwell on the seventh floor. {who} moved them.',
      '{who} won three hands of mahjong and had the sense to lose the fourth.',
      'A flat had stood empty since the fire. {who} went in through the ceiling.',
    ] },
  { from: 13, name: 'the cellars', difficulty: 8, hurt: 3, worth: [90, 220], things: ['a rack of memory cores', 'a sealed case of medicine', 'a gold tooth mould', 'a crate marked for Glass Heights', 'a smuggler’s ledger', 'a tank of live grouper'],
    good: [
      '{who} followed the cables down to a room that is on nobody’s plan, and came back up with full pockets.',
      'The boxing gym runs a book on Thursdays. {who} knew which fighter had a bad knee.',
      'Smugglers had left a crate behind the water tanks. {who} waited until the tide of people turned, and took it.',
      '{who} found where the old block ends and an older one begins, with doors still locked.',
    ] },
];

export const RUN_LINES = {
  bad: [
    'The lights went out on six floors, and {who} spent the whole day looking for the way back up.',
    '{who} took the wrong side in an argument about laundry. The whole floor stopped talking to them.',
    'Collectors had the stairs, so {who} waited in a cupboard until they left. That took all day.',
    'Every door {who} tried had been bricked up from the other side.',
  ],
  hurt: [
    'A collector shoved {who} down half a flight of stairs and ran.',
    '{who} stepped between two collectors and a shopkeeper, and took the punch.',
    'A rotten step gave way under {who}.',
  ],
  out: [
    'Collectors caught them on a landing with {who} already hurt. They ran for it and left bags behind.',
    '{who} went down on the stairs a second time. The others carried them out and dropped what they couldn’t hold.',
  ],
  gear: ['The locksmith thanked {who} with something kept under the floorboards: {item}.', 'Taped to the back of a cupboard, {who} found {item}.'],
  word: ['{who} heard something useful through a thin wall.', 'An old man told {who} more than he meant to.'],
  lead: ['Somebody young has been following {who} for two days, and wants to know if the tong is hiring.', '{who} met a kid who knows every stair in the block and is tired of living there.'],
};

/** Auntie Fung's one message. */
export const RUN_MAIL = {
  subject: 'Auntie Fung: nobody has seen all of the Nines',
  body: 'Auntie Fung pours the tea first. The Nines is a walled block in Old Town, nine towers grown into one, and people have been hiding things in it for sixty years. The Silver Fan’s collectors only hold the stairs. Send up to three runners in, for as long as you like, and they’ll bring out what they find. She’d send someone who knows the work with someone who is still learning it.',
};
