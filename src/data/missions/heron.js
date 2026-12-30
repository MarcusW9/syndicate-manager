// The Heron That Walked Off: one of the water families' fishing droids is walking the wrong way at low water, and the Ferryman wants it home in
// one piece. Each offer draws who is behind it (`behind`), where it was going (`endings`, by the map), an opening and a title (2026-12-29).
// Owner approved the brief, the scenes and the three answers; the call-ins and the other versions are Claude's, for the owner to mark.

/** @type {import('../../core/types.js').MissionTemplate} */
export const HERON = {
  id: 'heron_walked_off',
  name: 'The Heron That Walked Off',
  district: 'silt',
  pickup: 'boat',
  threat: 2,
  pay: 3200,
  days: 1,
  crewSize: 2,
  keyStats: ['tech', 'awareness', 'agility'],
  brief: '{ferryman} does not look up from his ropes. "One of the family herons has started walking the wrong way at low water. It feeds four boats, so bring it home in one piece. If somebody is steering it, I would like to know who."',
  titles: [{ text: 'The Heron That Walked Off' }, { text: 'Four Boats, One Heron' }, { text: 'Wrong Way at Low Water' }],
  beats: [
    [
      'At low water the heron’s tracks leave the nets and head straight out across the flats, as evenly spaced as stitches.',
      'The nets are where the heron left them, still half full, and its tracks go off across the flats without once turning back.',
      'Four boats sit on the mud with nothing in their baskets, and everyone on board points the same way before the crew can ask.',
    ],
    [
      'An old man mending a net points with his needle and says it used to stop when he whistled.',
      'A woman scraping a hull says the heron went past at first light, and that it has never been up before her.',
      'Someone has tied a red ribbon round a mooring post where the heron went by, in case it was bad luck and not bad wiring.',
    ],
    'The heron is standing at the edge of the channel behind {goal} with its lamp on, turning its head towards something the crew can’t see yet.',
    'It walks home ahead of the crew and folds itself down beside the boats, and {ferryman} counts its legs before he says anything.',
  ],
  // Who is behind it (core/endings.js behindOf): one for each offer. The crisis tied to it always comes up, so the run gives the answer.
  behind: [
    { id: 'scrap', beats: { 3: 'It walks home ahead of the crew and folds itself down beside the boats. {ferryman} counts its legs, hears about the scrap crew, and asks which way they went.' } },
    { id: 'surveyor', opposition: 'corporate', beats: { 3: 'It walks home ahead of the crew and folds itself down beside the boats. {ferryman} counts its legs, hears about the surveyor, and says the next one can learn to walk in mud.' } },
    { id: 'old_route', beats: { 3: 'It walks home ahead of the crew and folds itself down beside the boats. {ferryman} counts its legs and says that nobody ever told it the old job was over.' } },
  ],
  endings: {
    'pump-house': { words: { goal: 'the Pump House' } },
    'high-water-kitchen': { words: { goal: 'the High Water Kitchen' } },
    'survey-pad': { words: { goal: 'the survey pad' } },
  },
  crises: [
    {
      id: 'heron_soft_mud', situations: ['escape'], after: 0, order: -1,
      text: 'The tracks cross a stretch where the mud shines, and the crew’s first step goes in to the shin. The heron weighs less than it looks. The crew doesn’t.',
      choices: [
        { id: 'light_feet', label: '{op} crosses fast on the firm ridges', kind: 'push', stat: 'agility', difficulty: 10,
          success: '{op} goes from ridge to ridge without stopping, and the rest follow the same footprints.', failure: '{op} misses a ridge and goes in to the hip, and a knee twists on the way out.', failureInjury: 'light',
          report: { success: '{op} found a way over the soft mud.', failure: '{op} sank to the hip and twisted a knee.' } },
        { id: 'read_ground', label: '{op} reads the ground and picks a longer way', kind: 'adapt', stat: 'awareness', difficulty: 9,
          success: '{op} follows the weed, which only grows where the mud holds.', failure: '{op} follows the weed into a dead end, and the crew loses most of the low water going round.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} found firm ground by following the weed.', failure: '{op} took the crew the long way and lost most of the low water. Pay -15%.' } },
        { id: 'abort', label: 'Abort: turn back before the mud decides', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew pulls its boots free and goes back to tell the boats.', failure: '', failureInjury: 'none', report: { success: 'The crew turned back at the soft mud. Pay -100%.' } },
      ],
    },
    {
      id: 'heron_jammed_leg', situations: ['street-tech'], after: 1, order: 0,
      text: 'The heron has one foot caught in an old mooring chain. It lifts, pulls and puts the foot down again, and each time the knee makes a worse sound.',
      choices: [
        { id: 'free_the_chain', label: '{op} gets under it and drags the chain clear', kind: 'push', stat: 'combat', difficulty: 11,
          success: '{op} hauls the chain off between two steps, and the heron stands there as if it had been waiting for that.', failure: 'The heron steps while {op} is still underneath, and it does not know its own weight.', failureInjury: 'light',
          report: { success: '{op} dragged the chain off the heron’s foot.', failure: '{op} was stepped on while clearing the chain.' } },
        { id: 'lock_the_knee', label: '{op} opens the knee and locks it still', kind: 'adapt', stat: 'tech', difficulty: 10,
          success: '{op} finds the pin that somebody filed out of a spoon, and the leg goes quiet.', failure: 'The knee locks and will not unlock, so the heron goes home with a limp and the family notices.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: '{op} locked the knee and freed the foot.', failure: '{op} jammed the knee, and the heron went home with a limp. Trust -5.' } },
        { id: 'abort', label: 'Abort: mark the place and leave it standing', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.8 },
          success: 'The crew ties a rag to its lamp so that the boats can find it.', failure: '', failureInjury: 'none', report: { success: 'The crew marked where the heron stood and left it. Pay -80%.' } },
      ],
    },
    {
      id: 'heron_tide_turns', situations: ['weather', 'escape'], after: 1, order: 1,
      text: 'The channel has started to run the other way. In a quarter of an hour the flats will be water, and the way back is shorter than it is dry.',
      choices: [
        { id: 'race_it', label: '{op} leads the crew straight across', kind: 'push', stat: 'agility', difficulty: 12,
          success: '{op} sets the pace, and the water only catches the last pair of boots.', failure: 'The water gets there first, and {op} is knocked against a piling in the current.', failureInjury: 'light',
          report: { success: '{op} got the crew across ahead of the tide.', failure: '{op} was knocked against a piling by the tide.' } },
        { id: 'hail_a_punt', label: '{op} whistles up a punt from the boats', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'A punt comes out without hurrying, and its owner names the fare before anyone climbs in.', failure: '', failureInjury: 'none', report: { success: 'The crew paid for a punt off the flats. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave now while there is a road', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.9 },
          success: 'The crew walks out quickly and watches the flats go under from the Tide Steps.', failure: '', failureInjury: 'none', report: { success: 'The crew left ahead of the tide without the heron. Pay -90%.' } },
      ],
    },
    {
      id: 'heron_finders', situations: ['crowd'], after: 2, order: 2,
      text: 'Two men with a handcart say they saw the heron first. On the Silt, whoever finds a thing adrift has a claim to it, and they know the rule better than the crew does.',
      choices: [
        { id: 'not_adrift', label: '{op} argues that it was walking, not adrift', kind: 'push', stat: 'social', difficulty: 11,
          success: '{op} asks which of them has ever seen driftwood with a lamp on, and one of them laughs first.', failure: 'They say they will take it to the boat elders, and the story reaches the boats before the heron does.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: '{op} talked two men out of a claim on the heron.', failure: '{op} lost the argument, and the claim went to the boat elders. Trust -5.' } },
        { id: 'finders_share', label: 'Pay them a finder’s share', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 },
          success: 'They count it twice, and one of them tells the crew which way to go home.', failure: '', failureInjury: 'none', report: { success: 'The crew paid two men a finder’s share. Pay -20%.' } },
        { id: 'abort', label: 'Abort: let the elders settle it', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.7 },
          success: 'The crew leaves everyone standing round the heron, waiting for somebody older.', failure: '', failureInjury: 'none', report: { success: 'The crew left the claim for the boat elders to settle. Pay -70%.' } },
      ],
    },
    {
      id: 'heron_scrap_crew', behind: 'scrap', situations: ['threat', 'fight'], after: 2, order: 1,
      text: 'It is looking at a lantern on a pole. A scrap crew is walking backwards along the channel with it, leading the heron on, and they have already brought the saws.',
      choices: [
        { id: 'take_the_lantern', label: '{op} goes in and takes the lantern', kind: 'push', stat: 'combat', difficulty: 12,
          success: '{op} takes the lantern away, and the heron turns round to follow whoever is holding it.', failure: 'Somebody swings the pole before the lantern goes out, and {op} is on the end of it.', failureInjury: 'light', failureCost: { heat: 1 },
          report: { success: '{op} took the lantern off a scrap crew.', failure: '{op} was hit with a pole getting the lantern. Heat +1.' } },
        { id: 'better_light', label: '{op} shines a brighter lamp from behind', kind: 'adapt', stat: 'cool', difficulty: 11,
          success: '{op} waits until the heron’s head comes round, then walks away slowly and doesn’t look back.', failure: 'The heron cannot decide between the two lamps, and it treads on the crew’s spare kit while it thinks.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} drew the heron away with a brighter lamp.', failure: 'The heron trod on the crew’s kit, caught between two lamps. Pay -15%.' } },
        { id: 'abort', label: 'Abort: get a good look at them and go', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.7 },
          success: 'The crew goes home with three faces and no heron.', failure: '', failureInjury: 'none', report: { success: 'The crew saw who took the heron and left them with it. Pay -70%.' } },
      ],
    },
    {
      id: 'heron_surveyor', behind: 'surveyor', situations: ['corp-tech'], after: 2, order: 1,
      text: 'It is looking at a surveyor on a folding stool with a control box in their lap. A heron can walk where a survey drone gets netted, so this one has been measuring the mud all morning.',
      choices: [
        { id: 'cut_the_signal', label: '{op} breaks into the signal and takes it over', kind: 'push', stat: 'tech', difficulty: 12, neural: 10,
          success: '{op} takes the heron over between one step and the next, and the surveyor keeps pressing the button for a while.', failure: 'The control box notices {op} and sends a report before it lets go.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} took the heron back from a surveyor’s control box.', failure: '{op} was noticed breaking the surveyor’s signal. Heat +1.' } },
        { id: 'lift_the_box', label: '{op} lifts the control box while they write', kind: 'adapt', stat: 'stealth', difficulty: 11,
          success: 'The surveyor finishes the line, reaches for the box and finds the stool’s other half.', failure: 'The surveyor turns round and gets a photograph of {op} with a hand out.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} took the control box without being seen.', failure: '{op} was photographed reaching for the control box. Heat +1.' } },
        { id: 'abort', label: 'Abort: take the name off the box and leave', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.7 },
          success: 'The crew copies the company’s name off the lid and walks back to the boats.', failure: '', failureInjury: 'none', report: { success: 'The crew learned who was steering the heron and left it there. Pay -70%.' } },
      ],
    },
    {
      id: 'heron_old_route', behind: 'old_route', situations: ['street-tech', 'corp-tech'], after: 2, order: 1,
      text: 'There is nobody there. The heron was built round the board from a downed survey drone, and part of it has woken up and gone back to work, checking markers that were taken out years ago.',
      choices: [
        { id: 'finish_the_route', label: '{op} lets it finish and walks alongside', kind: 'push', stat: 'awareness', difficulty: 11,
          success: '{op} walks the last three markers with it, and at the end it turns for home without being told.', failure: 'The last marker is under the channel. {op} goes in up to the neck beside it and comes out bleeding from the oysters.', failureInjury: 'light',
          report: { success: '{op} let the heron finish its old route, and it turned for home.', failure: '{op} followed the heron into the channel and was cut on the oysters.' } },
        { id: 'pull_the_memory', label: '{op} takes the old route out of its board', kind: 'adapt', stat: 'tech', difficulty: 11, neural: 10,
          success: '{op} finds the route, still dated and signed, and takes it out as carefully as a splinter.', failure: 'The route comes out with half the fishing still attached, and the family will have to teach it again.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: '{op} took the old survey route out of the heron’s board.', failure: '{op} wiped some of the heron’s fishing with the old route. Trust -5.' } },
        { id: 'abort', label: 'Abort: leave it to its rounds', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.7 },
          success: 'The crew leaves it checking a marker that isn’t there and goes to explain.', failure: '', failureInjury: 'none', report: { success: 'The crew found out why the heron was walking and left it to its rounds. Pay -70%.' } },
      ],
    },
  ],
  heat: 0,
};
