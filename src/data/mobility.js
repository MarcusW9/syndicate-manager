// Rival offers to our runners (part D3 of drafts/PROPOSAL-phase-3.md). Numbers and wording as data;
// the rules are in core/mobility.js. Wording is a first pass for the owner to rewrite.

export const MOBILITY = {
  minRung: 0, // rivals approach a tong from this rung (0 = the Back Rooms): from the start (owner, 2026-12-09; was Street rank, 2026-11-09; tune after the playtest)
  base: { rookie: 0.08, pro: 0.05, veteran: 0.025 }, // a week's chance before loyalty
  eliteMult: 0.5, legendMult: 0.1,
  founderMult: 0.02, // our founders, like a house's head, are almost never approached (owner, 2026-12-09); sworn, a tenth of that again
  loyaltyPower: 1.5, // chance x (1 - loyalty/100)^this: a loyal runner is almost never approached
  expiryDays: 7, // Joss warns a week ahead; unanswered, they go at the end of it
  raise: 1.15, // matching means their pay goes to this share of the larger of today's wage and market value
  snoozeDays: 56, // no new offer for this long after one is answered
  matchLoyalty: 5, // being fought for
  goLoyalty: -2, // the rest of the crew sees someone go
  cashCover: 4, // the buyer must hold the buyout plus this many weeks of the runner's wage
  // Born traits (owner, 2026-12-11: "go with that"): Loyal is never approached while their loyalty is at loyalBar or more, and half as
  // often below it; Greedy is approached greedyMult as often, and keeping them costs more (greedyRaise in place of raise).
  loyalBar: 50, loyalMult: 0.5,
  greedyMult: 2, greedyRaise: 1.25,
};

export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

export const POACH_TEXT = {
  subject: '{tong} wants {op}',
  body: `Joss: "{tong} has made {op} an offer: {pay} a week, and {buyout} to us for letting them go. {op} told us first, which counts for something. We've got a week. Match it and they stay, or take the money and wish them well."`,
  match: `{op} stays on at {pay} a week. They noticed we fought for them.`,
  go: `{op} has gone to {tong}. {buyout} paid to us. The crew noticed the empty bunk.`,
  lapsed: `We let the week run out, so {op} went to {tong}. {buyout} paid to us.`,
  // Added when the runner who leaves is sworn (everyone else loses loyalty, once); follows go or lapsed, so it opens on the ledger.
  soldSworn: `Their name is still in the ledger. Nobody at the table says much tonight.`,
};
