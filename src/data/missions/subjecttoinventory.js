// Edith Pryce needs a disputed document case held intact through an estate inventory.

/** @type {import('../../core/types.js').MissionTemplate} */
export const SUBJECT_TO_INVENTORY = {
  id: 'subject_to_inventory',
  name: 'Subject to Inventory',
  district: 'heights',
  threat: 5,
  pay: 12000,
  days: 1,
  crewSize: 4,
  keyStats: ['social', 'cool', 'awareness'],
  brief: '{edith} sets out three blank receipts. "The estate sale starts at nine. A tenant says the dead man kept her lease in his document case. An heir wants the case sold unopened. Keep it in the room until she can make her claim."',
  beats: [
    'The auctioneer has numbered the umbrella stand. Two umbrellas still have wet handles.',
    '{edith} sets a chair beside the inventory table for the tenant. The heir moves it to the wall.',
    'The tenant describes a water stain on her lease before anyone opens the case.',
    'The case stays on the inventory table until all three parties have a receipt.',
    'Edith leaves the original in joint custody. The tenant goes home with enough paper to make a claim.',
  ],
  crises: [
    {
      id: 'inventory_chair', situations: ['crowd', 'law'], after: 0, order: -2,
      text: 'The auctioneer says the tenant can wait by the coats. Edith needs her at the table when the case is listed.',
      choices: [
        { id: 'seat', label: 'Ask Edith to recognise the tenant now', kind: 'push', stat: 'social', difficulty: 14, success: 'Edith gives the tenant the chair and records her claim.', failure: 'The auctioneer records the tenant as an objector before Edith can give her a seat.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'Edith heard the tenant as a claimant.', failure: 'The auctioneer listed the tenant as an objector. Trust -5.' } },
        { id: 'pause', label: 'Pay for a pause in the viewing', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The auctioneer closes the room long enough for the tenant to speak.', failure: '', failureInjury: 'none', report: { success: 'The crew bought a private hearing for the tenant. Pay -15%.' } },
        { id: 'abort', label: 'Abort: walk out with the tenant', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew leaves with the tenant before the viewing starts.', failure: '', failureInjury: 'none', report: { success: 'The estate proceeded without the crew. Pay -100%.' } },
      ],
    },
    {
      id: 'inventory_carbon', situations: ['law'], after: 1, order: -1,
      text: 'Under the current lot tag is a carbon slip saying the case was never cleared for sale. The tags disagree by one digit.',
      choices: [
        { id: 'match', label: 'Match the tag to the original inventory', kind: 'push', stat: 'awareness', difficulty: 15, success: '{op} spots the transposed digits and shows the clerk both slips.', failure: 'The clerk escalates the mismatch and the inventory stops for a second count.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: 'The crew identified a transposed lot number.', failure: 'The inventory needed a second count. Pay -15%.' } },
        { id: 'quarantine', label: 'Put both tags under a witnessed hold', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The clerk holds both tags and records who disputed them.', failure: '', failureInjury: 'none', report: { success: 'The clerk logged the tong on the hold. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave the tags on file', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The clerk gets both slips back and the crew leaves the case untouched.', failure: '', failureInjury: 'none', report: { success: 'The crew returned the tags and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'inventory_envelope', situations: ['threat'], after: 1, order: 0,
      text: 'The heir offers the tenant enough cash for a deposit elsewhere. The receipt says she never held a lease here. She asks Edith to read it aloud.',
      choices: [
        { id: 'read', label: 'Give the tenant room to decide', kind: 'push', stat: 'social', difficulty: 15, success: 'Edith reads every line and the tenant asks to see her lease first.', failure: 'The heir walks the offer out of the room and says it will not be made again.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The tenant declined to sign before seeing the lease.', failure: 'The heir withdrew the offer before the tenant could weigh it. Trust -5.' } },
        { id: 'advice', label: 'Cover independent advice for the tenant', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 }, success: 'The tenant makes a call from the hall, with the envelope still sealed.', failure: '', failureInjury: 'none', report: { success: 'The crew covered independent advice for the tenant. Pay -20%.' } },
        { id: 'abort', label: 'Abort: leave the offer with the tenant', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew leaves the tenant with Edith, not with the heir alone.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew before the tenant answered. Pay -100%.' } },
      ],
    },
    {
      id: 'inventory_cabinet', situations: ['injury', 'entry'], after: 2, order: 1,
      text: 'A removal crew starts on the cabinet behind the table. The cabinet tips as a porter reaches for the loose shelf.',
      choices: [
        { id: 'brace', label: 'Get the porter out from behind it', kind: 'push', stat: 'cool', difficulty: 15, success: '{op} calls the porter clear before the shelf drops.', failure: 'The porter gets clear; the shelf hits {op} across the wrist.', failureInjury: 'serious', report: { success: '{op} got the porter clear of the cabinet.', failure: '{op} hurt a wrist getting the porter clear.' } },
        { id: 'stop', label: 'Call a halt to the removals', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The supervisor steadies the cabinet and writes up the floor stop.', failure: '', failureInjury: 'none', report: { success: 'The supervisor logged the stop and cleared the porter. Heat +1.' } },
        { id: 'abort', label: 'Abort: hand the floor to the supervisor', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The supervisor clears the porter and the crew walks out together.', failure: '', failureInjury: 'none', report: { success: 'The crew called out the hazard and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'inventory_lease', situations: ['law', 'threat'], after: 2, order: 2,
      text: 'The lease has the stain the tenant described. It also names a guarantor who still works for the family.',
      choices: [
        { id: 'private', label: 'Have Edith witness a private reading', kind: 'push', stat: 'social', difficulty: 14, success: 'Edith verifies the lease with the two parties without reading the guarantor’s name aloud.', failure: 'The heir refuses a private reading and corporate security logs the dispute.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: 'Edith verified the lease without naming the guarantor on the floor.', failure: 'The dispute over the reading reached corporate security. Heat +1.' } },
        { id: 'cover', label: 'Keep the name off the viewing copy', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'Edith keeps the signed original complete and prepares a separate viewing copy.', failure: '', failureInjury: 'none', report: { success: 'The signed lease stayed intact; the viewing copy omitted the name. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the lease sealed with Edith', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'Edith seals the lease and the crew leaves before anyone reads it out.', failure: '', failureInjury: 'none', report: { success: 'The crew left the lease sealed and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'inventory_receipts', situations: ['law', 'escape'], after: 3, order: 3,
      text: 'The auctioneer has one custody receipt left. Edith wants the tenant to get the same wording as the heir.',
      choices: [
        { id: 'compare', label: 'Compare the receipts before they sign', kind: 'push', stat: 'awareness', difficulty: 14, success: '{op} catches a missing line and the clerk reprints both copies.', failure: 'One copy omits the tenant’s right to inspect; Edith has to reopen the handover.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The tenant and heir signed matching receipts.', failure: 'Edith had to reopen a mismatched handover. Trust -5.' } },
        { id: 'hold', label: 'Pay to hold the case for reprinting', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The case stays in view while the clerk prints a set upstairs.', failure: '', failureInjury: 'none', report: { success: 'The crew held the case until matched receipts were ready. Pay -15%.' } },
        { id: 'extract', label: 'Extract: leave custody to Edith', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew leaves empty-handed; Edith keeps the case on the table.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew and left the custody dispute with Edith. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
