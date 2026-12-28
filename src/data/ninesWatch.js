// Keeping order in the Nines (2026-12-28, drafts/PLAN-the-nines.md "Keep order"; the rules are in core/nines.js). Content and numbers only.
//
// The day lines are what the runners there send back, one a day. {who} is whoever led that day, {item} what they were given.
export const WATCH = {
  slots: 2,
  opens: 8, // the day Auntie Fung first asks: the second Monday of a new game
  stats: ['cool', 'combat', 'social'], // one a day, in turn: what the day's roll is on, and what it teaches
  difficulty: 6, // side-task level, as Old Town's security posts
  xpPerDay: 1, // for each runner there, as on a post
  fatiguePerDay: 6, // against the 8 a day everyone rests
  pay: 50, // for each runner, on a day that goes well; a bad day pays nothing
  findChance: 0.04, // a good day somebody gives them a Standard piece
};

/** The Silver Fan pushes back about once a week, which is when a journey can go there: from the Tuesday to the Friday, for this many days. */
export const TROUBLE = { from: 1, spread: 4, days: 3, daysWatched: 5 }; // `daysWatched`: our own people there hear of it sooner

export const WATCH_LINES = {
  good: [
    '{who} sat on the third-floor landing until the collectors gave up and left. The noodle shop sent up supper.',
    '{who} walked the stairs at closing time, and everyone got home without paying the Silver Fan.',
    'Two neighbours fell out over a water pipe. {who} got them to split the bill.',
    '{who} carried an old man\'s shopping up nine floors. He paid in oranges, and his daughter paid in cash.',
    'A collector tried the back stairs. {who} was already sitting on them.',
  ],
  bad: [
    'The collectors got to the stairs before {who} did, and by noon they had charged half the block.',
    'The lights went out on six floors, and {who} spent the whole day looking for the fuse box.',
    '{who} took the wrong side in an argument about laundry. The whole floor stopped talking to them.',
  ],
  hurt: [
    'A collector shoved {who} down half a flight of stairs and ran.',
    '{who} stepped between two collectors and a shopkeeper, and took the punch.',
  ],
  find: [
    'The locksmith thanked {who} with something kept under the floorboards: {item}.',
    'A family on the seventh floor was clearing out a cupboard and gave {who} what they found at the back: {item}.',
  ],
};

/** The messages: Auntie Fung's first ask, and the warning when the Silver Fan pushes back, from our own people or from her. */
export const WATCH_MAIL = {
  open: {
    subject: 'Auntie Fung: the Nines needs somebody on the stairs',
    body: 'Auntie Fung pours the tea first. The Silver Fan\'s loan collectors wait on the stairs of the Nines, a walled block in Old Town, and charge everyone who passes. If her Brass Anchor steps in, it starts a war. A small tong like yours is only neighbours helping out. Leave one or two runners there to keep the stairs clear.',
  },
  ours: {
    subject: 'Trouble in the Nines',
    body: '{who} heard it on the stairs: the White Paper Fan, one of the Silver Fan\'s bosses, is coming to the Nines in person. You have until {day} to send a crew to fight the Silver Fan off. Go to Jobs › Journeys, pick any journey, then pick the Nines under Where.',
  },
  fung: {
    subject: 'Auntie Fung: trouble in the Nines',
    body: 'Auntie Fung sends word: the White Paper Fan, one of the Silver Fan\'s bosses, is coming to the Nines in person to collect. You have until {day} to send a crew to fight the Silver Fan off. Go to Jobs › Journeys, pick any journey, then pick the Nines under Where.',
  },
};
