// The recruit intake (2026-12-06, owner: "a pool of recruits generated like youth or regens in FM ... it doesn't have to be young
// people, lorewise it can be really anyone from any age who is starting a career. Then they're genned and picked up by the tongs").
// With the city pyramid only. Each month a few new names go up on the street: any age from 18, a ceiling drawn for the whole city
// (most are Back Rooms names, a few could reach the top), a line on where they come from. The tongs sign them over the following
// weeks, the best houses first, by what each house guesses they could become; we can approach them like any free name, from the
// first day. Wording lives here; the rules in core/intake.js.

export const INTAKE = {
  everyWeeks: 4, // a month: the trickle runs on every fourth Sunday
  career: 18, // a name's working years, on average: the base intake is the city's cards over this, a year
  pull: 0.125, // and the gap to the city's size at the start, a month, times this (so the city keeps its size)
  most: 6, // never more in a month
  holdWeeks: 2, // the houses start signing this many weeks after a name goes up (we can approach from the first day)
  freshWeeks: 6,
  listWeeks: 8, // City › Tongs lists the names gone up this month and last // after this a name nobody signed is an ordinary free name (the free pool's rules take over)
  // Ages: weights for 18-24, 25-30, 31-38 and 39-48. Most start young; some start late.
  ages: [[18, 24, 50], [25, 30, 25], [31, 38, 15], [39, 48, 10]],
  // Ceilings, drawn for the whole city: the weight of each division's band, bottom to top. A late starter's band is one lower
  // from 31, two lower from 39 (a shorter road, a lower roof).
  bands: [28, 24, 20, 14, 9, 5],
  lateDrop: [[31, 1], [39, 2]],
  rookie: 0.75, // a new name starts at this share of where their age would have them; the weekly growth closes the gap
  // How far a house's guess at a name's ceiling can be off, by the house's division (bottom to top): the bigger houses see better.
  guessSpread: [16, 14, 12, 10, 8, 6],
  streetSpread: 18, // the street's own guess, for the talk we hear before we send anyone
  talk: { buzz: 60, watch: 48 }, // the street's guess at or above: "the talk of the street", "one to watch"
  onePerSeason: true, // a house signs at most one new name a season
  grinderAge: 30, workshopAge: 26, // who a house takes from the intake: a grinder up to this age; a workshop from this age (or a steady hand)
  buyFrom: 3, prospectAge: 24, // from the Districts up, a house may buy a young name from a smaller house, its guess at their ceiling inside its own band
  boutiqueTop: 6, // a short table takes a new name only if its guess is within this of the top of its division's band
};

// Where a new name comes from: a line for the street and the file, their district, and the ages it suits. Open districts only.
// A mix (owner, 2026-12-06): people who want this, and people after a new start.
export const ORIGINS = [
  { id: 'dockhand', line: 'a dock hand from the container yards', home: 'docks', age: [18, 48] },
  { id: 'ferry', line: 'a ferry deckhand', home: 'docks', age: [18, 40] },
  { id: 'fishing', line: 'off a harbour fishing boat', home: 'docks', age: [20, 48] },
  { id: 'security', line: 'laid off from corporate security in Glass Heights', home: 'heights', age: [26, 48] },
  { id: 'student', line: 'an engineering student who stopped going', home: 'heights', age: [19, 26] },
  { id: 'courier', line: 'a courier who knows every stair in Old Town', home: 'oldTown', age: [18, 34] },
  { id: 'cook', line: 'a teahouse cook from Old Town', home: 'oldTown', age: [24, 48] },
  { id: 'stall', line: 'raised behind a Night Market stall', home: 'nightMarket', age: [18, 28] },
  { id: 'door', line: 'a Night Market doorman who wants more than the door', home: 'nightMarket', age: [22, 42] },
  { id: 'nurse', line: 'a night-shift nurse who has seen enough', home: 'basin', age: [26, 46] },
  { id: 'mechanic', line: 'a tram-yard mechanic with quick hands', home: 'basin', age: [20, 44] },
  { id: 'stable', line: 'a stable hand from Lantern Course', home: 'basin', age: [18, 40] },
  // Who chose it (WORLD.md "A career worth wanting": some train towards tong work from the start, some leave corporate careers on purpose).
  { id: 'trained', line: 'trained for tong work since school', home: 'oldTown', age: [18, 23] },
  { id: 'jacket', line: 'a fan who grew up wearing a famous runner\'s jacket', home: 'nightMarket', age: [18, 26] },
  { id: 'gym', line: 'the best fighter in a Basin gym, out to make a name', home: 'basin', age: [18, 30] },
  { id: 'corporate', line: 'a corporate worker who left that career for this, on purpose', home: 'heights', age: [27, 48] },
  { id: 'porter', line: 'a hall porter who watched the runners for years and wants in', home: 'docks', age: [30, 48] },
];

export const INTAKE_TEXT = {
  head: 'New on the street',
  intro: 'Names starting out this month and last. Anyone can approach them; the bigger houses move in a couple of weeks.',
  none: 'Nobody new on the street just now.',
  talk: { buzz: 'The talk of the street', watch: 'One to watch' },
  signed: 'Signed by {tong}',
  open: 'Unsigned',
  approach: 'Approach',
};
