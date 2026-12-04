/* FIGHT
type: holdExtract
pickup: launch
opposition: police
waves:
  round 3-4: 2-3 police, because the patrol launch sends its boarding pair when the pound reports a forced release
reinforcement cap: 1
*/

export const IMPOUNDED = {
  id: 'impounded',
  name: 'Impounded',
  district: 'docks',
  threat: 4,
  pay: 6800,
  days: 1,
  crewSize: 4,
  keyStats: ['piloting', 'stealth', 'social'],
  brief: '{ferryman} reads the tow notice without taking it out of its sleeve. "Neural-load check. On a boat. The Silt needs those filters tonight. Cheuk can sell me a release, or you can find me one. I need the boat, not a row with the precinct."',
  beats: [
    'At the 4th Precinct pound, the tow receipt is already dry. The boat is still dripping.',
    'Inspector Cheuk turns his handset face down. Whatever he sells tonight ends at this gate.',
    'The slipway lamp throws a white line along the hull. The evening watch is changing.',
    'The boat noses out with an empty filter rack rattling under the deck.',
    '{ferryman} takes the tiller at the landing. The first crate slides into its old place. "{ferryman:approve}"',
  ],
  crises: [
    {
      id: 'impounded_clerk', situations: ['law', 'entry'], after: 0, order: -2,
      text: 'The pound clerk will take a harbour-master\'s release, but she wants a second signature. Last week she paid for a missing tender herself.',
      choices: [
        { id: 'forge', label: 'Submit a forged release', kind: 'push', stat: 'tech', difficulty: 14,
          success: 'The clerk files the release and calls the slipway to clear the boat.', failure: 'The clerk puts the form aside and flags the file for a supervisor.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The pound clerk accepted the forged release.', failure: 'The clerk flagged the release for review. Heat +1.' } },
        { id: 'tally', label: 'Ask for a witnessed handover', kind: 'adapt', stat: 'social', difficulty: 12,
          success: 'She sends a yard hand to count what leaves so the file isn\'t hers alone.', failure: 'The yard hand asks to be paid off the clock for staying to count.', failureInjury: 'none', failureCost: { cash: -200 },
          report: { success: 'The clerk arranged a witnessed handover.', failure: 'The crew paid a yard hand to stay for the count. Cash -¥200.' } },
        { id: 'abort', label: 'Abort: take back the unsigned form', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The clerk returns the papers and the crew leaves by the public gate.', failure: '', failureInjury: 'none',
          report: { success: 'The crew withdrew the release and left the boat in the pound. Pay -100%.' } },
      ],
    },
    {
      id: 'impounded_price', situations: ['law', 'threat'], after: 1, order: -1,
      text: 'Cheuk names a price and asks for a favour later. He taps the hull number. "This boat. It doesn\'t buy you tomorrow."',
      choices: [
        { id: 'bargain', label: 'Keep the debt to one favour', kind: 'push', stat: 'social', difficulty: 14, cost: { cash: -700 },
          success: 'Cheuk accepts a single introduction later and puts the release on the counter.', failure: 'Cheuk keeps the money and insists on naming the favour himself when he calls.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: 'The crew bought the release and owed Cheuk one introduction. Cash -¥700.', failure: 'Cheuk kept the payment and left the favour open. Cash -¥700, trust -5.' } },
        { id: 'slip', label: 'Refuse and take the slipway route', kind: 'adapt', stat: 'stealth', difficulty: 12,
          success: '{op} gets the crew to the slipway while Cheuk is still at the counter.', failure: 'A yard hand spots the crew and tells Cheuk which gate they used.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The crew refused Cheuk and went to the slipway unseen.', failure: 'A yard hand reported the slipway entry to Cheuk. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave without owing Cheuk', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
          success: 'Cheuk takes back the release and the crew tells the Ferryman to hold the shipment.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left with no release and no deal with Cheuk. Pay -100%, trust -5.' } },
      ],
    },
    {
      id: 'impounded_chain', situations: ['entry', 'street-tech'], after: 1, order: 0,
      text: 'A pound chain still holds the hull. The key is on the duty hook; the yard hand has gone to check another berth.',
      choices: [
        { id: 'blast', label: 'Blast the chain and raise alarm', kind: 'push', stat: 'demolitions', difficulty: 15,
          success: 'The hull comes free and the pound alarm goes up.', failure: 'The chain holds through the blast; the alarm goes up with the boat still caught.', failureInjury: 'light',
          report: { success: 'The charge freed the hull and raised the alarm.', failure: 'The blast raised the alarm without freeing the hull.' } },
        { id: 'key', label: 'Borrow the key without being seen', kind: 'adapt', stat: 'stealth', difficulty: 12,
          success: '{op} opens the chain and has the key back before the yard hand returns.', failure: 'The yard hand comes back early and calls Cheuk to the berth.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} freed the hull and returned the key unnoticed.', failure: 'The yard hand called Cheuk to the berth. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave the hull chained', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew puts the fenders back and leaves by the open gate.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the boat chained at the slipway. Pay -100%.' } },
      ],
    },
    {
      id: 'impounded_rack', situations: ['escape', 'injury'], after: 2, order: 1,
      text: 'Someone bent the filter rack during the tow. A yard hand wants to help free it, but the metal moves when he puts his weight on it.',
      choices: [
        { id: 'lift', label: 'Lift the rack clear of him', kind: 'push', stat: 'agility', difficulty: 14,
          success: '{op} gets the rack onto the quay without letting it catch the yard hand.', failure: 'The rack turns in {op}\'s hands and cuts their palm.', failureInjury: 'light',
          report: { success: '{op} moved the damaged rack onto the quay.', failure: '{op} cut their palm on the rack.' } },
        { id: 'leave', label: 'Pay the yard to remove it', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'The yard hand calls for help and sets aside a spare rack for the Ferryman.', failure: '', failureInjury: 'none',
          report: { success: 'The crew put part of the fee towards a replacement rack. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the rack for the yard', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew warns the yard hand off the rack and steps back onto the quay.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the boat and warned the yard hand about the bent rack. Pay -100%.' } },
      ],
    },
    {
      id: 'impounded_patrol', situations: ['police', 'escape'], after: 2, order: 2,
      text: 'A patrol launch holds at the mouth of the slip under a lamp bright enough to read the hull number.',
      choices: [
        { id: 'steer', label: 'Take the boat out past the launch', kind: 'push', stat: 'piloting', difficulty: 15,
          success: '{op} clears the slip without putting either hull in danger.', failure: 'The launch follows close enough to make the boat hit a fender hard.', failureInjury: 'light', failureCost: { heat: 1 },
          report: { success: '{op} piloted the boat clear of the patrol.', failure: 'The patrol followed and the boat struck a fender. Heat +1.' } },
        { id: 'answer', label: 'Answer for this release only', kind: 'adapt', stat: 'social', difficulty: 12,
          success: 'The patrol checks the boat number and drops back, without asking for the route.', failure: 'The patrol lets the boat go but logs its destination as a follow-up.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The patrol let the boat pass without taking its route.', failure: 'The patrol logged the boat\'s destination. Heat +1.' } },
        { id: 'extract', label: 'Extract: return to the public steps', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Everyone steps ashore and the patrol takes the boat back.', failure: '', failureInjury: 'none',
          report: { success: 'The crew went ashore and surrendered the boat to the patrol. Pay -100%.' } },
      ],
    },
    {
      id: 'impounded_wake', situations: ['weather', 'escape'], after: 3, order: 3,
      text: 'A tug\'s wake is rolling towards the Ferryman\'s landing. He waves the filter carriers back from the lowest step.',
      choices: [
        { id: 'land', label: 'Bring the boat into the lee', kind: 'push', stat: 'piloting', difficulty: 14,
          success: '{op} brings the hull alongside where the landing takes the worst of the wake.', failure: 'The hull hits the steps and the Ferryman leaves two crates ashore to check the damage.', failureInjury: 'none', failureCost: { payCut: 0.2 },
          report: { success: '{op} berthed the boat out of the worst of the wake.', failure: 'The boat hit the steps and two crates missed loading. Pay -20%.' } },
        { id: 'hold', label: 'Wait and move the loading line', kind: 'adapt', stat: 'awareness', difficulty: 11,
          success: '{op} spots the dry upper ledge and has the carriers ready when the wake passes.', failure: 'One crate gets soaked on the lower step and has to be opened for inspection.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: 'The carriers moved the filters above the wake before loading.', failure: 'A filter crate got soaked and needed inspection. Pay -10%.' } },
        { id: 'extract', label: 'Extract: tie up at the public quay', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves the Ferryman a berth number and keeps the filters off the water.', failure: '', failureInjury: 'none',
          report: { success: 'The crew berthed at the public quay and stopped the loading. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
