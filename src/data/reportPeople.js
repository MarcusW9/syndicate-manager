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

/** A runner's line when nothing on the job turned on them, by their place. */
export const QUIET_LINES = {
  inside: 'Did their part; nothing went wrong on their side.',
  overwatch: 'Watched the crew\'s back; never had to fire.',
  wheels: 'Kept the engine running and got them home.',
  standby: 'Waited on standby; not needed.',
  uncalled: 'Came to help without being called.',
};

/** Pieces of a line, filled from the run's events. */
export const PEOPLE_LINES = {
  downs: (n) => `Put ${n === 1 ? 'one' : n} down in the fight.`,
  dealt: (hp, total) => `Did ${hp} of the crew's ${total} damage.`,
  covered: (hp, names) => `Took ${hp} damage meant for ${names}.`,
  saved: (who) => `Got ${who} out of trouble.`,
  hurt: (severity, days) => `Hurt: ${severity}, heals in ${days} ${days === 1 ? 'day' : 'days'}.`,
  missing: 'Left behind; back in a week, badly hurt.',
  calledIn: 'Called in from standby.',
};

/**
 * The badges on a job's report (owner, 2026-11-29: docs/mockups/2026-11-29-badge-glyphs.html, the neon tube look). Each goes to
 * whoever leads its number (shared on a tie) and only when someone did it; core/report.js badgesOf. colour is the tube's light;
 * the glyphs are drawn by ui/badges.js. Names are Claude's drafts for the owner.
 */
export const BADGES = {
  hitter: { name: 'Heavy hitter', colour: '#ff3d5f', unit: 'damage' },
  most: { name: 'Took the most', colour: '#ff8a4c', unit: 'taken' },
  shield: { name: 'Shield', colour: '#3de8d8', unit: 'taken for the crew' },
  finisher: { name: 'Finisher', colour: '#b48cff', unit: 'down' },
  lifeline: { name: 'Lifeline', colour: '#5ee08a', unit: 'pulled through' },
  clean: { name: 'Clean hands', colour: '#cfd6e4', unit: 'rolls, none missed' },
  lost: { name: 'Lost them', colour: '#f2a13d', unit: 'tail shaken' },
};
export const BADGE_ORDER = ['hitter', 'shield', 'most', 'finisher', 'lifeline', 'clean', 'lost'];

/** What a badge was for, in the run's numbers. */
export const BADGE_LINES = {
  hitter: (v, total) => `Did ${v} of the crew's ${total} damage.`,
  most: (v) => `Took ${v} damage in all, the most on the crew.`,
  shield: (v, names) => `Took ${v} damage meant for ${names}.`,
  finisher: (v) => `Put ${v === 1 ? 'one' : v} down.`,
  lifeline: (v) => (v === 1 ? 'Pulled a crewmate through.' : `Pulled crewmates through ${v} times.`),
  clean: (v) => `${v} rolls, none missed.`,
  lost: () => 'Shook the tail on the way home.',
};
