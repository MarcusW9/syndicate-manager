// The people-first report's words and lines (owner's pick B, 2026-11-28; docs/mockups/2026-11-28-report-people.html).
// Content only: core/report.js peopleOf picks from here. Every line below is Claude's placeholder for the owner to
// rewrite (drafts/writing-tasks.md "The people-first report"). {op} is the runner's handle.

/** The word on each runner's card (owner, 2026-11-28: set 1, with Bad night). */
export const PEOPLE_WORDS = {
  standout: 'Standout',
  sharp: 'Sharp',
  steady: 'Steady',
  badnight: 'Bad night',
};

/** Joss on the standout, at the top of the report. One is picked by the report's id. */
export const JOSS_STANDOUT = [
  'That one was {op}\'s.',
  '{op} carried it. Tell them I said so.',
  'Buy {op} a drink tonight. They earned it.',
  'Whatever we pay {op}, today it was cheap.',
  'Watch {op} next time. That\'s how it\'s done.',
  'Ask {op} how it went. Then ask them how they did it.',
];

/** A runner's line when nothing on the job turned on them, by their place. */
export const QUIET_LINES = {
  inside: 'Did their part; nothing went wrong on their side.',
  overwatch: 'Watched the crew\'s back; never had to fire.',
  wheels: 'Kept the engine running and got them home.',
  standby: 'Waited on standby; not needed.',
};

/** Pieces of a line, filled from the run's events. */
export const PEOPLE_LINES = {
  downs: (n) => `Put ${n === 1 ? 'one' : n} down in the fight.`,
  saved: (who) => `Got ${who} out of trouble.`,
  hurt: (severity, days) => `Hurt: ${severity}, ${days} ${days === 1 ? 'day' : 'days'}.`,
  missing: 'Left behind; back in a week, badly hurt.',
  calledIn: 'Called in from standby.',
};
