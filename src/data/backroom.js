// The back room (the stat line's slice 5, 2026-12-02; drafts/PROPOSAL-staff.md, drafts/PROPOSAL-stat-line.md section 6). Numbers and
// words only; the rules are core/backroom.js. Owner's calls (2026-12-02): four seats (Scout, Trainer, Medic, Broker: id `fixer`); our own runners only,
// no hires off the street; a seated runner can come out for one last job, then goes back to their seat; a seat is offered when they ask to
// retire, when injury has worn them down, or by hand once they are old or have served a long time.

/** The seats, in the order the screen shows them. `reads`: the stats the seat's strength is the average of ('best': their best job stat). */
export const SEATS = {
  scout: { name: 'Scout', reads: ['judgement', 'awareness'], does: 'Reads recruits and other tongs\' names closer: their ceiling is read with less error.' },
  trainer: { name: 'Trainer', reads: ['best', 'leadership'], does: 'Training focus grows faster for everyone on the crew.' },
  medic: { name: 'Medic', reads: ['medical'], does: 'Injuries heal faster at home.' },
  fixer: { name: 'Broker', reads: ['social'], does: 'Bribes, the fixer\'s fee and buyouts cost less, and one more job comes in each week.' }, // id 'fixer' (save v99); named Broker on screen (owner, 2026-12-02: the player is the fixer)
};
export const SEAT_IDS = Object.keys(SEATS);

export const BACKROOM = {
  wageShare: 0.25, // a seated runner draws this share of their wage (owner, 2026-12-02: a quarter; at half no seat but the Broker paid for itself, docs/sims/blind-stats-2026-12-02.md)
  // When a seat can be offered by hand (any one): this age, this many active weeks, or worn down by injury (this many serious injuries on
  // record, or Scarred: survived a critical, or three bad wounds). There is no career-ending injury in the game; "too hurt for jobs" is read from the record.
  offer: { age: 38, weeks: 52, serious: 3 },
  // A seat's strength (the average of the stats it reads) gives its steps, [[min, steps]], first row reached: any seated runner does
  // something (1), a good one more (2), a great one most (3).
  steps: [[16, 3], [12, 2], [0, 1]],
  scoutSteps: [0, 1, 2, 2], // steps off a read's error (a read is at most 2 off) by the Scout's steps
  trainerPerStep: 0.15, // focus growth x (1 + this per step)
  medicRate: [0, 0.5, 1, 1.5], // by the Medic's steps: extra days off an injury per day at home (owner, 2026-12-02: stronger; was one day every 4/3/2)
  fixerPerStep: 0.08, // bribes, the fixer's fee and buyouts cost this much less per step
  fixerJobs: 1, // more job offers a week while the seat is filled
};

/** Strength in words (the seat's card): never a number, as with Judgement. */
export const SEAT_WORDS = [[16, 'Exceptional'], [12, 'Good'], [8, 'Capable'], [0, 'Green']];

export const BACKROOM_TEXT = {
  seated: '{op} takes the {seat}\'s seat in the back room.',
  lastJob: '{op} is back for one last job. They return to the {seat}\'s seat when it is done.',
  back: '{op} is back in the {seat}\'s seat after their last job.',
  letGo: '{op} leaves the back room.',
  retireSeat: 'Keep them on as {seat}',
  historySeated: 'Day {day}: took the {seat}\'s seat in the back room',
  historyLastJob: 'Day {day}: came out of the back room for one last job',
};
