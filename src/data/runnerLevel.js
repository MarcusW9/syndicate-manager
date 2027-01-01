// Runner levels (2027-01-01, save v163; drafts/PROPOSAL-ranks-levels-power.md section 2): how much work a runner has done. The rule is in
// core/runnerLevel.js; the numbers and the words are here. Not the "New skill" moment, which is core/levelup.js (data/builds.js LEVEL_UP).
// Measured in docs/sims/levels-2027-01-01.md.

/** Experience, where a finished main job is 20. A week of days away comes to about one job. */
export const WORK_XP = {
  job: 20, // a main job, watched or hands-off, in any seat
  out: 10, // a main job they pulled out of
  day: 3, // a day on a post, a journey, in the Nines or on side work
  fight: 5, // a fight that isn't a main job: on a journey, at a post, a raid on a hall
};

/** What the next level costs: 4 main jobs at level 1, a tenth of a job more each level, never more than 6. */
export const LEVEL_COST = { first: 80, step: 2, most: 120 };

/** Where a runner starts when they join, by how seasoned they are. */
export const START_LEVEL = { rookie: 1, pro: 4, veteran: 12 };

/** Words. {n} is the level, {next} the one after it, {jobs} the main jobs left to it. */
export const LEVEL_TEXT = {
  is: 'Level {n}',
  left: 'About {jobs} more jobs to reach level {next}.',
  leftOne: 'About 1 more job to reach level {next}.',
  what: 'A level shows how much work {name} has done. Jobs add the most, and days on other work add a little.',
  rank: 'Their rank shows how good they are.',
};
