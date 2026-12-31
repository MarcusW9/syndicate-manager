// Ranks, D to S (2026-12-31; drafts/PROPOSAL-ranks-levels-power.md section 1): how good a runner is right now, from their own stats.
// The rule is in core/rank.js; the numbers and the words are here.

/** Best first. `from` is the lowest score that earns the letter. */
export const RANKS = [
  { id: 'S', from: 19 },
  { id: 'A', from: 17 },
  { id: 'B', from: 15 },
  { id: 'C', from: 12 },
  { id: 'D', from: 0 },
];

/** Which areas (data/stats.js STAT_GROUPS) are close enough to add to each other, how near a second area must be, and how many may add. */
export const RANK_PAIRS = [['weapons', 'tech'], ['weapons', 'physical'], ['weapons', 'mental'], ['tech', 'physical'], ['mental', 'support']];
export const RANK_NEAR = 1;
export const RANK_ADDS = 2;

/**
 * What a runner is called once a second area adds to their rank and they are B or better: by role, then by that area's best stat.
 * A stat with no entry leaves them with their role's own name.
 */
export const CALLING_FROM = 15;
export const CALLINGS = {
  muscle: { tech: 'combat hacker', demolitions: 'demolitionist', piloting: 'combat driver', endurance: 'heavy', strength: 'heavy', agility: 'skirmisher', speed: 'skirmisher', stealth: 'assassin', cool: 'soldier', awareness: 'sentinel', social: 'bodyguard' },
  infiltrator: { combat: 'assassin', closeCombat: 'assassin', marksmanship: 'sniper', tech: 'ghost hacker', demolitions: 'saboteur', piloting: 'smuggler' },
  tech: { combat: 'combat hacker', closeCombat: 'combat hacker', marksmanship: 'combat hacker', stealth: 'ghost hacker', agility: 'field hacker', speed: 'field hacker' },
  driver: { combat: 'combat driver', closeCombat: 'combat driver', marksmanship: 'combat driver', stealth: 'smuggler', agility: 'smuggler', speed: 'smuggler' },
  face: { combat: 'bodyguard', closeCombat: 'bodyguard', marksmanship: 'bodyguard', leadership: 'negotiator', teamwork: 'negotiator', medical: 'counsellor' },
  medic: { cool: 'trauma medic', awareness: 'trauma medic', social: 'counsellor' },
};

/** Words. {name} is the handle; the numbers in the sheet are the runner's stats without gear or traits. */
export const RANK_TEXT = {
  is: '{name} is {rank}-rank',
  intro: "Rank shows how good a runner is right now. It's their best stat, plus 1 for each related area no more than a point behind it, up to 2 extra points. Gear, traits, wounds and tiredness don't count.",
  best: 'Best stat: {stat}',
  adds: 'Related area: {stat}',
  short: 'Related area: {stat} {n}, counts from {from}',
  total: 'Total',
  next: 'How to reach {rank}-rank',
  raise: 'Raise {stat} to {n}',
  or: ', or raise {stat} to {n}',
  raiseWord: 'Raise {stat} further',
  orWord: ', or raise {stat} further',
  forLife: 'S-rank is for life, so {name} keeps it even if their stats slip with age.',
  scales: { S: '19+', A: '17-18', B: '15-16', C: '12-14', D: 'under 12' },
  // Going up: the report's line, the message when it happened away from a job, and their history
  report: '{name} is {rank}-rank now.',
  subject: '{name} is {rank}-rank now',
  body: '{full} went up from {from}-rank to {rank}-rank. Their best stat is {stat}, at {n}{extra}.',
  bodyWord: '{full} went up from {from}-rank to {rank}-rank. Their best stat is {stat}{extra}.',
  extra: ', and related areas add {k}',
  history: 'reached {rank}-rank',
  tag: '{rank}-rank now',
  // The moment someone reaches S
  momentTop: '{name} is',
  momentRank: 'S-rank',
  momentSay: "Only a few runners in the whole city are this good, and they keep the rank for life.",
  momentGo: 'Continue',
};

/** The key to the letters (a tap on any letter that is not one of our runners', and the Anchor's list's link). */
export const RANK_KEY = {
  title: 'What the letter means',
  intro: "The letter beside a runner is their rank, which shows how good they are right now. It's their best stat, out of 20, plus 1 for each related area no more than a point behind it, up to 2. For example, Shooting 18 and Hacking 17 make 19.",
  rows: { S: '19 or more. Only a few in the city, and they keep it for life.', A: '17 or 18', B: '15 or 16', C: '12 to 14', D: 'Under 12. Still learning.' },
  short: { S: "one of the city's best", A: 'excellent', B: 'very good', C: 'good', D: 'still learning' },
  only: 'You always see the rank of runners in your tong. A runner in another tong shows a dash until you scout them.',
  list: "The Anchor's list is separate. The Brass Anchor's elders pick the city's fifty best runners, and they also count fame and recent form, so it won't always match these letters.",
  close: 'Close',
};

/**
 * The city's S-ranks among the other tongs (core/stars.js): about ten, chosen on purpose. `spread` is by division, bottom first (data/pyramid.js);
 * at least `fighters` of them fight for a living. Each week: under `low` one is likely to step up, under `aim` one may. `lean`: a fighter's head start
 * in hidden rating for each step their role is about weapons.
 */
export const STARS = { aim: 10, low: 8, fighters: 6, perTong: 2, spread: [0, 0, 1, 1, 3, 5], chance: { low: 0.5, aim: 0.08 }, ages: [21, 44], perNames: 28, lean: 8 };
