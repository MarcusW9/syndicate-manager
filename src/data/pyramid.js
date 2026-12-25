// The city pyramid (drafts/PROPOSAL-city-pyramid.md; owner 2026-12-05): a league of tongs, six divisions wider at the
// foot, a place decided by a half-season's standing. Numbers only: core/pyramid.js runs them, names are in
// src/config/names.js `divisions`. Tuning; the sim (scripts/sim-pyramid.mjs) sets them.

/**
 * Bottom first. size: tongs in it (ours counts in its division). peak: the band a new name's peak is drawn from.
 * prestige: a seeded tong's starting prestige. light: an upstart division, two or three named people a tong.
 * level: the threat the division works at (a job two or more under it counts half). weekly: a rival's standing a week (retuned 2026-12-08 for a busy crew of 8, docs/sims/pyramid-money-2026-12-08.md)
 * at middling strength (its names' quality scales it).
 */
export const DIVISIONS = [
  { id: 'backRooms', size: 20, peak: [20, 40], prestige: [6, 20], light: true, level: 1, weekly: 2.1 },
  { id: 'stairwells', size: 16, peak: [26, 46], prestige: [12, 28], light: true, level: 1, weekly: 2.7 },
  { id: 'street', size: 12, peak: [33, 53], prestige: [20, 38], light: false, level: 2, weekly: 3.8 },
  { id: 'districts', size: 10, peak: [40, 62], prestige: [30, 50], light: false, level: 3, weekly: 5.2 },
  { id: 'harbour', size: 8, peak: [50, 74], prestige: [42, 64], light: false, level: 4, weekly: 7.5 },
  { id: 'great', size: 6, peak: [58, 84], prestige: [56, 78], light: false, level: 5, weekly: 10.5 },
];

export const PYRAMID = {
  live: true, // step 1 ships the core switched off; step 2 (the screens) turns it on for new games and places old saves
  halfDays: 182, // the table settles every 182 days: the middle of a season and its end (owner: twice a season)
  up: 2, down: 2, // per division, each settle
  footFold: 4, foldChance: 0.5, // the Back Rooms' bottom four upstarts may fold at a settle (rivals only, never ours)
  lightRoster: [2, 3], // named people at an upstart tong
  bookSkew: [-1.5, -1, -0.5, 0, 0.5, 1], // the Anchor's Book: score points by a name's division, bottom to top (2026-12-13: the rating scale)
  form: 0.3, // a house's form for a half-season: its weekly work times 1 ± this (pyramid.js halfForm)
  signBelow: 6, // a house won't sign a name whose peak is this far or more under its division's band
  threatPoints: [0, 1, 2, 4, 7, 11], // a job done well, by threat (index = threat)
  belowBy: 2, // a job this many threats or more under the division's level counts half
  aborted: -1, // a job pulled out of
  hallPoint: 1, // each hall held, at each Book
  bookPoints: [[3, 3], [8, 2], [14, 1]], // each name on the Book, at each Book: [up to this rank, points] (2026-12-13; the old S, A and B lines' sizes)
  quality: [0.6, 1.5], // a rival's weekly standing scales with its names against its division's band, within this
  noise: 0.6, // a rival's week: expected x (1 - noise .. 1 + noise)
  pace: { near: 8, step: 2, cap: 8 }, // the top keeps pace: when our best is within `near` of the Great Houses' band top, it lifts by `step`, up to `cap`
  keepHalves: 12, // settles remembered
};

// Step 2 (2026-12-05): the screens. Each division's lantern colour (bottom to top: cool at the foot, then hot, gold at the
// top; owner, mockup round 10) and the text on City › Tongs, the Word and the season review. {placeholders} fill in.
export const DIVISION_COLOUR = ['#22b8a4', '#3d86f0', '#8f5cf2', '#ec4aa8', '#ef4a32', '#f0b43c'];
export const DIVISION_INK = ['#dffcf6', '#e2efff', '#efe6ff', '#ffe3f2', '#ffe8dc', '#3a2200'];
export const NUMERAL = ['壹', '貳', '叁', '肆', '伍', '陸']; // formal numerals (a plain 一 reads as a dash)
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
export const FORM_MONTHS = 5; // the table's form: the last five months, up, steady or down
export const FOOT_REFILL = 2; // upstarts formed at most a week when the Back Rooms are short (folds between settles)

export const PYRAMID_TEXT = {
  head: 'Pyramid', city: 'The city',
  intro: 'Seventy-two tongs in six divisions.', // the start of the foot's (i) text (2026-12-17: no longer a line over the pyramid)
  rule: 'Each half-season the top two go up and the bottom two go down.', // after the foot's first sentence
  strip: { of: 'of {of}', ofIn: 'of {of} in the {name}' }, // the table's head on a phone (2026-12-17)
  kicker: 'Your division · {numeral} · {roman} of VI',
  stats: { standing: 'Standing', line: 'Points short of going up', top: 'Top of the table', settle: 'Until promotions' },
  weeks: (n) => (n === 1 ? '1 wk' : `${n} wks`),
  rowOurs: 'You are {place}',
  rowOther: 'Threat {level}',
  rowBest: 'Threat {level} · best on the list #{rank}',
  tongs: 'Tongs', you: 'You',
  table: 'Table', oursTag: 'Ours · ', count: '{n} tongs',
  cols: { place: '#', tong: 'Tong', halls: 'Halls', form: 'Form', best: 'Best name', standing: 'Standing' },
  lines: { up: 'Promotion line', down: 'The drop', fold: 'May fold at the settle' },
  footOurs: 'You are {place}, {gap}. Promotions are in {weeks}. Standing comes from the jobs you finish (higher-threat jobs count for more), your halls and your names on the Anchor\'s Book.',
  gapBehind: '{n} points short of a promotion place', gapOn: 'in a promotion place', gapTop: 'at the top of the table',
  footOther: 'The {name} take threat {level} work, and the Anchor\'s Book grades their best names. You are {n} {divs} {dir}.',
  footOtherSame: 'The {name}.',
  stakes: 'Jobs here pay {pay}% more than in the bottom division, and runners ask for {wage}% more in wages.', // step 3: what a division does to pay and asks
  stakesFoot: 'This is the bottom division, so jobs pay the least and runners ask for the lowest wages. Each division up, jobs pay {pay}% more and runners ask for {wage}% more.',
  ourTong: 'Ours',
  housesIn: 'Houses in the {name}',
  page: { place: '{place} of {of} in the {name} this half', formLabel: 'Place' },
  review: {
    subject: 'The table settles',
    up: 'We finished {place} of {of} in the {from}, and we go up to the {to}.',
    stay: 'We finished {place} of {of} in the {from}. We stay where we are.',
    down: 'We finished {place} of {of} in the {from}, and we drop to the {to}.',
    movers: 'Going up from the {from}: {up}. Going down: {down}.',
    moversTop: 'Going down from the {from}: {down}.',
    moversFoot: 'Going up from the {from}: {up}.',
    book: "Our runners on the Anchor's list: {names}.",
    next: 'The table starts again from nought. Open City › Tongs for the new one.',
  },
};

// Step 3 (2026-12-06): the stakes (proposal section 5, owner "as written"). What a division changes; core/stakes.js reads them.
// Every number is a step per division above the Back Rooms, so a game without the pyramid (or at the foot) plays as before.
export const STAKES = {
  // The board: how often a job of each threat (1 to 5) is picked from a client's list, and how often a client who mostly
  // offers that work calls, by division (bottom first). Reputation still gates a threat (core/jobs.js JOB_GATES).
  work: [
    [1.4, 1.8, 1.2, 0.22, 0.1], // the Back Rooms: threat 4 and 5 rarely (about one offer in seven)
    [1.25, 1.5, 1.15, 0.4, 0.22],
    [1, 1.2, 1.2, 0.75, 0.5],
    [0.85, 1, 1.15, 1.1, 0.85],
    [0.7, 0.8, 1.05, 1.4, 1.35],
    [0.5, 0.6, 0.9, 1.75, 2], // the Great Houses: threat 4 and 5 routinely (about one offer in two)
  ],
  // Who calls, by the client's type (data/clients.js `prefers`; owner 2026-12-07: "like some corpos prefer working with higher
  // end ones"), a weight by our division, bottom first, on top of the work weights. A street client never stops calling.
  prefers: {
    big: [0.5, 0.7, 1, 1.3, 1.65, 2],
    street: [1.2, 1.1, 1, 0.9, 0.8, 0.7],
  },
  pay: 0.08, // a job's pay, a step per division (x1.40 in the Great Houses)
  wage: 0.2, // a runner's ask (the market wage we are held to), a step per division (x2 at the top; wages eat most of the extra pay)
  persuade: 7.5, // persuasion a division (as much as a rung of halls)
  reach: 12, // persuasion lost for each division a name's house stands above ours (a Great House name needs us close)
  drop: {
    trust: -8, // each client who calls with work above the division we drop to
    wage: 0.06, // a runner paid over their new market comes down this much, never under it
  },
};

export const STAKES_TEXT = {
  // The client's page (Claude's placeholders, drafts/writing-tasks.md B15).
  prefers: {
    big: 'Would rather work with a big house, so calls more often the higher we stand.',
    street: 'Loyal to small crews, so calls a little less often as we climb, but never stops.',
  },
  up: 'In the {to}, jobs are bigger and pay about {pay}% more than in the bottom division. Runners know it, and ask for about {wage}% more in wages.',
  upAsks: '{names} will want a new deal.',
  down: 'In the {to}, jobs are smaller. {clients} cooled on us.',
  downNoClients: 'In the {to}, jobs are smaller.',
  downWages: 'Wages came down for {names}.',
  renewalNote: ' We are in the {division} now, where runners ask for higher wages.',
};
