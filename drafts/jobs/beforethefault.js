/* FIGHT
type: holdExtract
opposition: none
waves:
  round 3-4: 2-3 hired, because hired hands come up the lower stair when the pickup pulls in
*/

export const BEFORE_THE_FAULT = {
  id: 'before_the_fault',
  name: 'Before the Fault',
  district: 'oldTown',
  threat: 4,
  pay: 6400,
  days: 1,
  crewSize: 4,
  keyStats: ['awareness', 'agility', 'medical'],
  brief: 'Auntie Fung sets out three string bags. "Three flats on Mr. Szeto\'s buyout list. The wiring\'s been inspected twice this month. Get their papers and the things they ask for downstairs. Ask before you touch anything."',
  beats: [
    'Three tenants have set their shoes outside their doors. Only one pair is pointed down the stairs.',
    'The papers fit in one shopping bag. A tin of wedding photographs takes both hands.',
    'Someone has wiped the dust off the junction box. Nobody on the landing remembers seeing a uniform.',
    'The pickup waits in the lower lane, its nose pointed downhill.',
    'At Auntie Fung\'s, each tenant checks their own bag. One asks for a clean saucer for the incense.',
  ],
  crises: [
    {
      id: 'fault_shrine', situations: ['crowd', 'threat'], after: 0, order: -2,
      text: 'A tenant won\'t come downstairs while the incense is lit. Doc Siu waits with her coat over one arm; the tenant won\'t let the crew touch the shrine.',
      choices: [
        { id: 'ask', label: 'Ask her to finish the offering', kind: 'push', stat: 'social', difficulty: 13,
          success: 'She finishes the offering herself and tells {op} which photographs to take.', failure: 'She hears the hurry in {op}\'s voice and asks Siu to deal with the crew instead.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: 'The tenant finished her offering and chose the photographs.', failure: 'The tenant asked Siu to take over. Trust -5.' } },
        { id: 'wait', label: 'Wait downstairs with the other bags', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'Siu brings her down when she\'s ready, with the shrine key in her pocket.', failure: '', failureInjury: 'none',
          report: { success: 'The crew waited for the tenant to come down with Siu. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the shrine untouched', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Siu stays with her while the crew tells Fung what still needs moving.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the tenant with Siu and told Fung what remained upstairs. Pay -100%.' } },
      ],
    },
    {
      id: 'fault_breath', situations: ['injury', 'escape'], after: 1, order: -1,
      text: 'One tenant stops to catch his breath on the landing and won\'t take another step. Siu asks whether he can finish a sentence before anyone tries to move him.',
      choices: [
        { id: 'assess', label: 'Check him beside Siu', kind: 'push', stat: 'medical', difficulty: 14,
          success: '{op} spots that the stairs are making him worse; Siu moves him to an open flat to rest.', failure: 'He tries to stand too soon and his knees give; Siu calls for a chair and takes over.', failureInjury: 'none', failureCost: { payCut: 0.2 },
          report: { success: 'Siu moved the breathless tenant into an open flat to rest.', failure: 'Siu stopped the move and called for a chair. Pay -20%.' } },
        { id: 'carry', label: 'Take his bag and clear the landing', kind: 'adapt', stat: 'agility', difficulty: 11,
          success: '{op} gets the bags past the crowd and gives Siu room to work.', failure: '{op} knocks a bag against the iron rail and breaks a photograph frame.', failureInjury: 'none',
          report: { success: '{op} cleared the landing for Siu.', failure: '{op} broke a photograph frame on the rail.' } },
        { id: 'abort', label: 'Abort: put Siu in charge', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew points out the open flat and leaves Siu to decide when he moves.', failure: '', failureInjury: 'none',
          report: { success: 'The crew stopped the move and left the tenant in Siu\'s care. Pay -100%.' } },
      ],
    },
    {
      id: 'fault_junction', situations: ['street-tech', 'threat'], after: 1, order: 0,
      text: 'The junction cover doesn\'t sit flush. A tenant wants to shut it before someone catches a sleeve on it.',
      choices: [
        { id: 'look', label: 'Look for changes without touching', kind: 'push', stat: 'awareness', difficulty: 14,
          success: '{op} spots a length of unfamiliar wiring behind the cover and keeps everyone back.', failure: '{op} misses the loose plate until it clatters down a flight and draws a crowd.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} spotted unfamiliar wiring and kept the landing clear.', failure: 'The loose cover fell and drew neighbours into the stairwell. Heat +1.' } },
        { id: 'mark', label: 'Close this stair to foot traffic', kind: 'adapt', stat: 'social', difficulty: 12,
          success: 'A neighbour stands by the landing with a chair and sends people round.', failure: 'Nobody volunteers to watch it; the crew gives up a runner to stand there.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: 'A neighbour kept people away from the open box.', failure: 'The crew assigned a runner to keep the landing clear. Pay -10%.' } },
        { id: 'abort', label: 'Abort: warn the tenants and leave', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves a warning with the neighbours and takes the other stair.', failure: '', failureInjury: 'none',
          report: { success: 'The crew warned the neighbours and left without disturbing the box. Pay -100%.' } },
      ],
    },
    {
      id: 'fault_roofs', situations: ['escape', 'weather'], after: 2, order: 1,
      text: 'Bags are piling up behind the blocked stair. The next roof has an open service door across a gap in the parapet.',
      choices: [
        { id: 'cross', label: 'Cross first and take the bags', kind: 'push', stat: 'agility', difficulty: 15,
          success: '{op} lands by the service door and takes the bags across one by one.', failure: '{op} catches the far coping hard and has to leave the lifting to someone else.', failureInjury: 'serious',
          report: { success: '{op} moved the bags over to the next roof.', failure: '{op} was hurt on the far coping.' } },
        { id: 'route', label: 'Find the covered way round', kind: 'adapt', stat: 'awareness', difficulty: 11,
          success: '{op} spots the unlocked laundry passage below and directs the crew there.', failure: 'The first door is padlocked; the crew has to take the bags back up two flights.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} found a covered route to the next stair.', failure: 'A locked door forced the crew to carry the bags back upstairs. Pay -15%.' } },
        { id: 'abort', label: 'Abort: take the usual stairs out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The bags go back inside their owners\' doors; the crew leaves by the open stair.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned the bags before leaving by the open stair. Pay -100%.' } },
      ],
    },
    {
      id: 'fault_van', situations: ['street-tech', 'threat'], after: 2, order: 2,
      text: 'A Hoi-Sing van comes early. The technician wants a resident to sign for access to all three flats, not just the landing.',
      choices: [
        { id: 'limit', label: 'Offer access to the landing only', kind: 'push', stat: 'social', difficulty: 14,
          success: 'The technician crosses out the flat numbers and asks the neighbour to initial the change.', failure: 'The technician leaves the form unsigned but logs the crew as the reason for the delay.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The technician limited the visit to the landing.', failure: 'The technician put the delay under the crew\'s name. Heat +1.' } },
        { id: 'check', label: 'Read the job sheet with a tenant', kind: 'adapt', stat: 'awareness', difficulty: 12,
          success: '{op} finds that the sheet doesn\'t list internal checks; the tenant declines to sign.', failure: 'The sheet is too smudged to settle it; the crew pays for the van to wait while the office checks.', failureInjury: 'none', failureCost: { cash: -300 },
          report: { success: 'The tenant refused access the job sheet did not cover.', failure: 'The crew paid for the van to wait. Cash -¥300.' } },
        { id: 'abort', label: 'Abort: hand the form back unsigned', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
          success: 'The crew tells the residents they owe the van no signature and leaves.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned the form and left without granting access. Pay -100%, trust -5.' } },
      ],
    },
    {
      id: 'fault_lane', situations: ['escape', 'crowd'], after: 3, order: 3,
      text: 'Two men at the lower gate offer to put the bags in their own car. One has already reached for the string handle of the wedding tin.',
      choices: [
        { id: 'lift', label: 'Lift the bags through the side gate', kind: 'push', stat: 'agility', difficulty: 14,
          success: '{op} gets the bags through to the pickup without handing them over.', failure: 'The tin catches on the gate and spills prints into the wet lane.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: '{op} moved the bags to the pickup through the side gate.', failure: 'The wedding prints spilled into the lane. Trust -5.' } },
        { id: 'owners', label: 'Have each owner claim their bag', kind: 'adapt', stat: 'social', difficulty: 12,
          success: 'The man puts the handle down when its owner holds her hand out.', failure: 'The men step back, but not before asking the neighbours which tong sent the pickup.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The owners took their own bags to the pickup.', failure: 'The men asked the neighbours to identify the tong. Heat +1.' } },
        { id: 'extract', label: 'Extract: take everyone up the lane', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The owners take what they can carry; a neighbour locks the rest inside.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left with the tenants and a neighbour locked up the remaining bags. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
