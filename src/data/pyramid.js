// The city pyramid (drafts/PROPOSAL-city-pyramid.md; owner 2026-12-05): a league of tongs, six divisions wider at the
// foot, a place decided by a half-season's standing. Numbers only: core/pyramid.js runs them, names are in
// src/config/names.js `divisions`. Tuning; the sim (scripts/sim-pyramid.mjs) sets them.

/**
 * Bottom first. size: tongs in it (ours counts in its division). peak: the band a new name's peak is drawn from.
 * prestige: a seeded tong's starting prestige. light: an upstart division, two or three named people a tong.
 * level: the threat the division works at (a job two or more under it counts half). weekly: a rival's standing a week
 * at middling strength (its names' quality scales it).
 */
export const DIVISIONS = [
  { id: 'backRooms', size: 20, peak: [20, 40], prestige: [6, 20], light: true, level: 1, weekly: 1.75 },
  { id: 'stairwells', size: 16, peak: [26, 46], prestige: [12, 28], light: true, level: 1, weekly: 2.5 },
  { id: 'street', size: 12, peak: [33, 53], prestige: [20, 38], light: false, level: 2, weekly: 3.6 },
  { id: 'districts', size: 10, peak: [40, 62], prestige: [30, 50], light: false, level: 3, weekly: 5.2 },
  { id: 'harbour', size: 8, peak: [50, 74], prestige: [42, 64], light: false, level: 4, weekly: 7.5 },
  { id: 'great', size: 6, peak: [58, 84], prestige: [56, 78], light: false, level: 5, weekly: 10.5 },
];

export const PYRAMID = {
  live: false, // step 1 ships the core switched off; step 2 (the screens) turns it on for new games and places old saves
  halfDays: 182, // the table settles every 182 days: the middle of a season and its end (owner: twice a season)
  up: 2, down: 2, // per division, each settle
  footFold: 4, foldChance: 0.5, // the Back Rooms' bottom four upstarts may fold at a settle (rivals only, never ours)
  lightRoster: [2, 3], // named people at an upstart tong
  bookSkew: [-10, -6, -2, 1, 4, 7], // the Anchor's Book: street-score points by a name's division, bottom to top
  form: 0.3, // a house's form for a half-season: its weekly work times 1 ± this (pyramid.js halfForm)
  signBelow: 6, // a house won't sign a name whose peak is this far or more under its division's band
  threatPoints: [0, 1, 2, 4, 7, 11], // a job done well, by threat (index = threat)
  belowBy: 2, // a job this many threats or more under the division's level counts half
  aborted: -1, // a job pulled out of
  hallPoint: 1, // each hall held, at each Book
  bookPoints: { S: 3, A: 2, B: 1 }, // each name on the Book, at each Book
  quality: [0.6, 1.5], // a rival's weekly standing scales with its names against its division's band, within this
  noise: 0.6, // a rival's week: expected x (1 - noise .. 1 + noise)
  pace: { near: 8, step: 2, cap: 8 }, // the top keeps pace: when our best is within `near` of the Great Houses' band top, it lifts by `step`, up to `cap`
  keepHalves: 12, // settles remembered
};
