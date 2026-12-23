// Runners and other tongs' runners: talk, unfinished business, respect, and settling it on a roof (drafts/PROPOSAL-rooftops.md,
// slice 1; DESIGN.md 2026-12-22). Numbers and words only; the rules are core/feuds.js. Every number is a first guess, checked with
// scripts/sim-feuds.mjs. The talk stays on work and pride: never family, looks, where someone is from, or a dead crewmate.

export const FEUD = {
  talkChance: 0.5, // a week's chance that one of our runners and one of theirs have a moment
  livePairs: 3, // needle, unfinished business and unproven respect at once: few, so the same names come back
  oldPair: 0.6, // with a live pair about, how often a moment is theirs and not a new pair's
  needle: 0.6, hotheadNeedle: 0.2, // how often a moment is needle and not respect; a Hothead on either side adds this
  needleTo: { district: 3, other: 2 }, // needle this many times is unfinished business; neighbours take longer to get there
  ours: 0.4, hotheadOurs: 0.25, // how often our runner starts it
  bookReach: 5, ratingReach: 15, // close on the Anchor's list; a stranger from the same district is about as good as ours
  weight: { book: 4, former: 3, district: 1 }, // what brings two people together
  friendly: 0.5, // respect, spoken again: how often it comes with a friendly challenge
  dueDays: [7, 14], // from the matter being open to someone asking for a roof
  rematchDays: [7, 60], // into the next season
  everyDays: 28, // one challenge a month at most, whatever it came from
  answerDays: 7,
  coolDays: { needle: 56, respect: 112 }, // nothing said for this long and it is forgotten
  dropLoyalty: -4, // told to drop it, or left without an answer
  standing: 6, // a win: as for a job at their level (STANDING.atLevel)
  dinner: 200, // what losing costs us
  fatigue: 20,
  persuasion: 15, // respect: that runner is easier to sign
  odds: { rating: 0.45, stats: 2.2, tired: 0.12, wound: 8, perPoint: 0.009, min: 0.15, max: 0.85 }, // see core/feuds.js roofChance
  close: 0.6, // how often an even match is a close one; less the further from even
};
export const FIGHT_STATS = ['shooting', 'closeCombat', 'agility', 'speed', 'endurance', 'cool'];

export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

// {rival} is theirs, {runner} is ours, {tong} is their tong.
export const FEUD_TEXT = {
  // The state of things, on both pages.
  state: {
    needle: 'Trash talk',
    unfinished: 'Unfinished business',
    respect: 'Respect',
    rivalry: 'Rivalry',
  },
  why: {
    split: '{runner} offered {rival} half a job, and got a shove in the doorway for it.',
    raceLost: '{runner} and {rival} reached the same door at once. It ended in a brawl.',
    raceWon: '{runner} got to a job before {rival} did.',
    walked: '{runner} left a job to {rival}, and {rival} keeps bringing it up.',
    deal: '{runner} and {rival} split a job, and both kept their word.',
    book: "The Anchor's list put {runner} and {rival} close together, and both of them have read it.",
    former: '{rival} used to run with our tong.',
    district: '{runner} and {rival} drink in the same places.',
    close: '{runner} and {rival} met on a roof. There was very little in it.',
    beatThem: '{runner} beat {rival} on a roof, and it was not close.',
    beatUs: '{rival} beat {runner} on a roof, and it was not close.',
  },
  ask: { subject: '{runner} wants to settle it with {rival}', body: "{why} There's bad blood between them now. {runner} has found a roof where they can settle it, one against one, and {rival} has said yes." },
  asked: { subject: '{rival} is calling {runner} out', body: "{why} There's bad blood between them now. {rival}, of {tong}, wants to settle it on a roof, one against one, and {runner} wants to go." },
  friendly: { subject: '{rival} has a friendly challenge for {runner}', body: "{why} {rival}, of {tong}, wants to see which of them is better, one against one on a roof. No bad blood, and the loser buys dinner. {runner} wants to go." },
  rematch: { subject: '{rival} and {runner}, once more', body: '{why} That was last season. {rival}, of {tong}, will meet {runner} on the same roof one last time, and after that it is finished.' },
  go: 'Let them settle it', // not "Let them go": on an offer from another tong that means leaving us
  drop: 'Tell them to drop it',
  goLine: "A win raises {runner}'s standing. A loss means a light wound and a {dinner} dinner on us. Nobody dies: both sides load knockout doses. Either way, {runner} comes back tired and can't take a job today.",
  dropLine: 'It ends here. {runner} will not like it.',
  dropCost: '−{n} loyalty', odds: 'about {n} in 10 to win',
  foot: 'If there is no answer by day {day}, the matter is dropped and {runner} loses {n} loyalty.',
  // What happened.
  won: { close: '{runner} beat {rival}, just. They walked down the stairs together.', onesided: '{runner} beat {rival}, and it was not close. {rival} will want another go.', friendly: '{runner} beat {rival}, and it was not close. No bad blood. {rival} bought dinner.' },
  lost: { close: '{rival} beat {runner}, just. They talked all the way down the stairs.', onesided: '{rival} beat {runner}, and it was not close. {runner} will want another go.', friendly: '{rival} beat {runner}, and it was not close. No bad blood.' },
  lastRound: { won: '{runner} beat {rival}. That was the last time, and both of them know it.', lost: '{rival} beat {runner}. That was the last time, and both of them know it.' },
  cost: 'It cost us a light wound, and {dinner} for dinner.',
  dropped: '{runner} let it go because you said so, and is not happy about it.',
  lapsed: 'Nobody gave {runner} an answer, so nobody went. {runner} noticed.',
  gone: 'Nothing came of it.',
  history: { won: 'beat {rival} on a roof', lost: 'lost to {rival} on a roof', dropped: 'was told to drop it with {rival}' },
  word: 'Have a word with {runner}', wordLine: '{runner} drops it, and loses {n} loyalty.',
  title: 'Runners in other tongs',
  titleTheirs: 'History with our runners',
};
