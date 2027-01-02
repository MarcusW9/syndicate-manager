// The people a journey meets aboard the Lucky Tide, and what the water costs (2026-12-31, drafts/PLAN-the-lucky-tide.md step 3; the rules are in
// core/shipPeople.js). Numbers and words only. Measured in docs/sims/lucky-tide-people-2026-12-31.md.
/** What a day of wading through the holds at low water costs each runner in fatigue: with a neighbour holding the tide back, as it is, and once it has gained on them. */
export const WADE = [0, 5, 10];
export const TOLL = 400; // what the wreckers want to let them by

/** What a neighbour asks for, in the flooded holds (`wet`) or on a dry deck. `ask`: on the page the evening before; `log`: what was done; `thanks`: said as they go. */
export const FAVOURS = {
  wet: [
    { ask: 'The ship’s batteries have to be carried up to a dry shelf before the water reaches them, because everyone’s lights run off them.', log: 'We spent the day carrying the ship’s batteries up to a dry shelf, because everyone’s lights run off them. The neighbour who asked us thanked {who} and shut a heavy door behind us to hold back the tide.' },
    { ask: 'Some eel tanks in the holds have to be lifted onto higher shelves before the water comes in.', log: 'We spent the day lifting eel tanks onto higher shelves before the water came in, and {who} was bitten twice. To say thank you, the eel farmer shut a heavy door behind us to hold back the tide.' },
  ],
  dry: [
    { ask: 'A boat motor has to be carried down to the water, and it’s too heavy for one person.', log: 'A neighbour’s boat motor was too heavy for one person, so {who} took the other end and we spent the day getting it down to the water. To say thank you, the neighbour promised to keep one of the wreckers busy during our next fight.' },
    { ask: 'The wreckers have cut a hole in the wall of somebody’s cabin, and it needs patching.', log: 'The wreckers had cut a hole in a neighbour’s cabin wall, so we spent the day helping to patch it. To say thank you, the neighbour promised to keep one of the wreckers busy during our next fight.' },
  ],
  thanks: { wet: 'Thank you! Go on, and I’ll shut the door behind you to hold back the water.', dry: 'Thank you! I’ll keep one of the wreckers busy during your next fight.' },
};

/** The log's lines. {who} is one of the crew, {cash} the toll. */
export const SHIP_LINES = {
  toll: [
    'A group of wreckers had blocked the passage with a cable drum and told us to pay up or turn back. When {who} refused, they came for us.',
    'Some wreckers were charging everybody who used the passage, even the people who live here. They wanted money from us too, and when {who} said no, they came for us.',
  ],
  paid: [
    'Some wreckers were blocking the way, so {who} paid them {cash} to let us through. One of them warned us that their boss wouldn’t be so easy to pay off.',
    'We gave the wreckers {cash} to let us through, so nobody was hurt, but {who} still says we could have beaten them.',
  ],
  forcedWet: 'The door ahead had rusted shut. It took {who} most of the day to force it open, and the water kept rising while we waited, so the holds are harder to wade through now.',
  forced: ['The door ahead had rusted shut, and it took us most of the day to force it open.', 'We came to a door that nobody had opened in years, so {who} found an iron bar and we spent most of the day forcing the door open.'],
  blown: 'The door ahead had rusted shut, so {who} blew it open. The wreckers must have heard the bang, so we’re expecting one more of them in the next fight.',
  letBy: 'Go on, then. The boss won’t be so easy to pay off.',
};
