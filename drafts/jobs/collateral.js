/* FIGHT
type: holdExtract
opposition: none
waves:
  round 3-4: 2-3 enforcer, because the parlour sends its collectors downstairs when the auction lot is taken off the floor
*/

export const COLLATERAL = {
  id: 'collateral',
  name: 'Collateral',
  district: 'nightMarket',
  threat: 4,
  pay: 6600,
  days: 1,
  crewSize: 4,
  keyStats: ['social', 'agility', 'combat'],
  brief: '{rao} unfolds a pawn ticket. The borrower pawned his late wife\'s gold to pay her. Now the Silver Fan parlour has it in Friday\'s auction. "Get it back to him, not to me, beta. Let him decide what to do with it this time."',
  beats: [
    'The third-floor parlour has put white cloth over two mahjong tables for the auction.',
    '{tang} opens a folding stool beside the case. He sets the borrower\'s pawn ticket apart from the others.',
    'The gold is in a little cloth packet. The lot card weighs more than the packet does.',
    'Down in the dai pai dong court, the cooks are setting out the bowls for the late shift.',
    'The borrower takes the packet with both hands. {rao} looks at him, not at what he opens. "{rao:approve}"',
  ],
  crises: [
    {
      id: 'collateral_ticket', situations: ['entry', 'crowd'], after: 0, order: -2,
      text: '{tang} holds the pawn ticket under his thumb. If he removes the gold from the auction without a receipt, the missing lot goes under his name.',
      choices: [
        { id: 'witness', label: 'Ask Tang for a witnessed release', kind: 'push', stat: 'social', difficulty: 14,
          success: 'Tang calls over a witness and writes the lot out where the clerk can see it.', failure: 'Tang refuses to sign and the clerk makes a note of the crew\'s interest.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'Tang recorded a witnessed release for the lot.', failure: 'The auction clerk logged the crew\'s interest. Heat +1.' } },
        { id: 'redeem', label: 'Cover the withdrawal fee', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 },
          success: 'Tang accepts the fee against the lot number, not against the borrower.', failure: '', failureInjury: 'none',
          report: { success: 'The crew paid the parlour to withdraw the lot. Pay -20%.' } },
        { id: 'abort', label: 'Abort: leave Tang with the ticket', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Tang puts the ticket under the case and the crew leaves the auction floor.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the ticket and the lot with Tang. Pay -100%.' } },
      ],
    },
    {
      id: 'collateral_name', situations: ['threat', 'law'], after: 0, order: -1,
      text: 'Tang asks whose name goes on the release. The borrower will take the gold back, but doesn\'t want his wife\'s name read across the room.',
      choices: [
        { id: 'private', label: 'Ask Tang to read the number only', kind: 'push', stat: 'social', difficulty: 13,
          success: 'Tang reads the lot number and turns the ticket face down.', failure: 'The clerk reads the name first. The borrower steps out and asks to wait downstairs.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: 'Tang cleared the lot without reading the borrower\'s wife\'s name.', failure: 'The clerk read her name in public and the borrower left the room. Trust -5.' } },
        { id: 'stand', label: 'Sign the receipt under the crew name', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 },
          success: 'Tang logs the crew as the party collecting it and leaves the borrower off the receipt.', failure: '', failureInjury: 'none',
          report: { success: 'The crew signed for the gold without naming the borrower. Heat +1.' } },
        { id: 'abort', label: 'Abort: withdraw the release request', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Tang returns the request unsigned and the crew walks the borrower downstairs.', failure: '', failureInjury: 'none',
          report: { success: 'The crew withdrew the request and escorted the borrower out. Pay -100%.' } },
      ],
    },
    {
      id: 'collateral_case', situations: ['entry', 'street-tech'], after: 1, order: 0,
      text: 'The case is open from the clerk\'s side for viewing. Someone has slid a tray of watch cases in front of the cloth packet.',
      choices: [
        { id: 'reach', label: 'Reach the packet without moving the tray', kind: 'push', stat: 'agility', difficulty: 15,
          success: '{op} lifts the packet clear without disturbing the numbered watches.', failure: 'The tray tips and the clerk stops the viewing to match the watches to their cards.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} lifted the packet without disturbing the other lots.', failure: 'A tipped tray stopped the viewing and drew the clerk. Heat +1.' } },
        { id: 'release', label: 'Release the case from the staff side', kind: 'adapt', stat: 'tech', difficulty: 12,
          success: 'The tray slides forward and {op} can lift the packet from below it.', failure: 'The case sticks halfway and the clerk comes back to reset it.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} opened the staff side and freed the packet.', failure: 'The crew lost time when the clerk had to reset the case. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the packet in the case', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew closes the case and gets off the auction floor without the packet.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the gold in the case. Pay -100%.' } },
      ],
    },
    {
      id: 'collateral_collector', situations: ['fight', 'threat'], after: 2, order: 1,
      text: 'A Silver Fan collector recognises {op} at the stair. He lays a hand on the cloth packet and asks whether the owner knows it is leaving.',
      choices: [
        { id: 'break', label: 'Break his grip and clear the landing', kind: 'push', stat: 'combat', difficulty: 15,
          success: '{op} keeps him back long enough to get the packet down the stairs.', failure: 'He catches {op} against the rail and calls another collector from the floor.', failureInjury: 'serious', failureCost: { heat: 1 },
          report: { success: '{op} freed the packet and cleared the landing.', failure: 'The collector hurt {op} and called for help. Heat +1.' } },
        { id: 'show', label: 'Show him only the lot number', kind: 'adapt', stat: 'cool', difficulty: 12,
          success: 'He takes his hand off the packet to check the number with the auction clerk.', failure: 'He steps aside, then writes the crew\'s description on the back of his slip.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The collector went to check the lot rather than opening the packet.', failure: 'The collector wrote down a description of the crew. Heat +1.' } },
        { id: 'extract', label: 'Extract: surrender the packet and go', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The collector keeps the packet and the crew takes the open stair.', failure: '', failureInjury: 'none',
          report: { success: 'The crew surrendered the gold and left by the stairs. Pay -100%.' } },
      ],
    },
    {
      id: 'collateral_claim', situations: ['crowd', 'threat'], after: 2, order: 2,
      text: 'A bidder has paid a deposit on the lot. She holds out a receipt and says she has no quarrel with the borrower, only with whoever took her money.',
      choices: [
        { id: 'refund', label: 'Get the clerk to receipt her refund', kind: 'push', stat: 'social', difficulty: 14,
          success: 'The clerk stamps the deposit slip and the bidder takes it back to the till.', failure: 'The clerk closes the till and the bidder follows the crew, still asking who owes her.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The clerk confirmed that the bidder could reclaim her deposit.', failure: 'The bidder followed the crew after the clerk shut the till. Heat +1.' } },
        { id: 'cover', label: 'Put the deposit against the fee', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'The bidder takes back her deposit and leaves her receipt with the clerk.', failure: '', failureInjury: 'none',
          report: { success: 'The crew covered the bidder\'s deposit from its fee. Pay -15%.' } },
        { id: 'abort', label: 'Abort: return the lot to the clerk', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
          success: 'The clerk takes the packet back and the bidder keeps her claim against the parlour.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned the lot and left the bidder to dispute the deposit with the parlour. Pay -100%, trust -5.' } },
      ],
    },
    {
      id: 'collateral_court', situations: ['crowd', 'escape'], after: 3, order: 3,
      text: 'The dai pai dong court is full of people getting supper. The borrower waits at the far arch and the collector has reached the bottom step.',
      choices: [
        { id: 'cross', label: 'Cross the court without upsetting supper', kind: 'push', stat: 'agility', difficulty: 14,
          success: '{op} reaches the far arch while the collector is still behind a tray of bowls.', failure: '{op} clips a tray and has to stop while a cook checks for burns.', failureInjury: 'light', failureCost: { payCut: 0.1 },
          report: { success: '{op} reached the borrower through the court.', failure: '{op} clipped a tray and stopped for the cook. Pay -10%.' } },
        { id: 'detour', label: 'Take the passage behind the stalls', kind: 'adapt', stat: 'stealth', difficulty: 12,
          success: '{op} comes out at the arch without taking the collector through the tables.', failure: 'A stallholder sees the collector following and shutters the passage behind the crew.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The crew reached the arch without drawing the collector through the tables.', failure: 'A stallholder shut the passage after seeing the pursuit. Heat +1.' } },
        { id: 'extract', label: 'Extract: stop the handover and leave', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves the packet with the auction clerk and takes the borrower out through the public lane.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned the packet and walked the borrower out. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
