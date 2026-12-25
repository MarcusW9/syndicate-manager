// Tags steer recruit generation: a backstory's tags become the recruit's
// leanings, and traits/lines that share a leaning are picked more often.
// Tiers set rarity. They sit on lines and traits, never on tags.

export const TAGS = ['calm', 'hot', 'warm', 'cold', 'charming', 'wary', 'curious', 'chrome', 'superstitious', 'money', 'haunted'];

// Never together in one recruit's text.
export const CLASHES = [['calm', 'hot'], ['warm', 'cold'], ['charming', 'wary']];

export const TRAIT_TAGS = {
  steady_hands: ['calm'],
  veteran: ['calm', 'haunted'],
  hothead: ['hot'],
  loyal: ['warm'],
  greedy: ['cold', 'money'],
  silver_tongue: ['charming'],
  cautious: ['wary'],
  curious: ['curious'],
  chromed: ['chrome'],
  superstitious: ['superstitious'],
  lone_wolf: ['cold', 'wary'],
  pack_animal: ['warm'],
  redliner: ['hot'],
  perfectionist: ['calm'],
  quiet_company: ['calm', 'wary'],
  loudmouth: ['hot'],
  wingman: ['warm', 'calm'],
  ghost: ['cold', 'wary'],
  machine_hater: ['hot'],
  finisher: ['cold'],
  storm_steady: ['calm'],
  first_through: ['hot'],
  slow_starter: ['calm'],
  prima_donna: ['hot', 'charming'],
  by_the_book: ['calm'],
  has_a_sheet: ['hot'],
  clean_record: ['calm'],
  opener: ['hot'],
  crowd_fighter: ['hot'],
  plate_reader: ['curious'],
  learner: ['curious'],
  grenadier: ['hot'],
};

// Born traits that never come together on one recruit (2026-12-10; the second batch's three pairs 2026-12-11): each pair pulls the opposite
// way, or one undoes the other (a Prima Donna never backs anyone up, which is all a Wingman does). Loyal and Greedy since 2026-12-24: one asks for less to stay, the other for more.
export const TRAIT_CLASHES = [['lone_wolf', 'pack_animal'], ['redliner', 'perfectionist'], ['first_through', 'slow_starter'], ['prima_donna', 'wingman'], ['has_a_sheet', 'clean_record'], ['loudmouth', 'quiet_company'], ['loyal', 'greedy']];

export const ROLE_TAGS = {
  medic: ['calm'],
  driver: ['calm'],
  muscle: ['hot'],
  face: ['charming'],
  tech: ['chrome', 'curious'],
  infiltrator: ['curious'],
};

// Percent chance of each tier, most common first. Must add up to 100.
export const TIER_ODDS = { common: 60, uncommon: 28, rare: 10, exotic: 2 };

// Born traits have odds of their own (2026-12-24): only four are rare, so at 12% (rare, and exotic, which has no trait yet and falls to rare)
// each came up more often than any uncommon one. At 5% each rare trait is about half as likely as an uncommon one. The common share is
// TIER_ODDS's, so a pick changes only where a rare one becomes uncommon.
export const TRAIT_ODDS = { common: 60, uncommon: 35, rare: 4, exotic: 1 };

// A matching leaning multiplies an item's weight within its tier.
export const STEER_WEIGHT = 3;
