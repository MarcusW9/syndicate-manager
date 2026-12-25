// Lui hires the tong to get a driver and a legitimate load out of a rival collection racket.

/** @type {import('../../core/types.js').MissionTemplate} */
export const PAID_AT_THE_GATE = {
  id: 'paid_at_the_gate',
  name: 'Paid at the Gate',
  district: 'docks',
  threat: 5,
  pay: 12000,
  days: 1,
  crewSize: 4,
  keyStats: ['social', 'piloting', 'cool'],
  brief: '{lui} puts a paid toll receipt on her chair. "They took the driver\'s keys and want the fee again. His load is due at the Morrow & Venn survey by first light. Bring him and the truck out. I want the yard hands left alone."',
  beats: [
    'In {lui}\'s freight yard, rain runs off a line of parked trailers. One cab still has its reading lamp on.',
    'The driver has his thermos and his work card. The collector has his keys and a receipt book with no printed numbers.',
    'On the wire, {lui} asks which collector signed for the keys. Then she asks for the name of the yard hand standing beside him.',
    'The driver checks the cargo seal himself before the crew moves the truck.',
    'At the survey shed, the driver hands over the manifest and leaves {lui}\'s receipt on the dash.',
  ],
  crises: [
    {
      id: 'paid_at_gate_signature', situations: ['entry', 'law'], after: 0, order: -2,
      text: 'The yard tally has the duplicate charge under an apprentice\'s initials. The apprentice says the collector dictated it and asks you not to tear out the page.',
      choices: [
        { id: 'copy', label: 'Ask the apprentice to mark both entries', kind: 'push', stat: 'social', difficulty: 14, success: 'The apprentice marks the duplicate and keeps the bound tally.', failure: 'The apprentice shuts the book and calls {lui} to ask why the crew is there.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The apprentice identified both charges without losing the tally.', failure: 'The apprentice complained to {lui} about the crew. Trust -5.' } },
        { id: 'date', label: 'Leave the tally and note the time', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The apprentice keeps the tally and the crew promises not to use the initials.', failure: '', failureInjury: 'none', report: { success: 'The crew left the apprentice out of the evidence. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the tally bound', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew steps out of the booth and leaves the tally where it was.', failure: '', failureInjury: 'none', report: { success: 'The crew left without challenging the second toll. Pay -100%.' } },
      ],
    },
    {
      id: 'paid_at_gate_keys', situations: ['threat'], after: 1, order: -1,
      text: 'The collector says the driver can have his keys if he signs a slip saying the first toll was never paid. The driver asks to read the whole slip.',
      choices: [
        { id: 'refuse', label: 'Back the driver\'s refusal to sign', kind: 'push', stat: 'social', difficulty: 15, success: 'The collector crosses out the statement and puts the keys down.', failure: 'The collector puts the keys down but sends the driver\'s name to the other collectors.', failureInjury: 'none', failureCost: { heat: 2 }, report: { success: 'The driver recovered his keys without signing away the receipt.', failure: 'The collector passed on the driver\'s name. Heat +2.' } },
        { id: 'guarantee', label: 'Cover the disputed toll from your fee', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 }, success: 'The driver keeps the original receipt and lets the tong cover the disputed toll.', failure: '', failureInjury: 'none', report: { success: 'The tong covered the disputed charge without a signature from the driver. Pay -20%.' } },
        { id: 'abort', label: 'Abort: offer the driver a walk out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The driver takes his thermos and leaves with the crew; the truck stays put.', failure: '', failureInjury: 'none', report: { success: 'The crew got out with the driver but left the load. Pay -100%.' } },
      ],
    },
    {
      id: 'paid_at_gate_seal', situations: ['law', 'threat'], after: 1, order: 0,
      text: 'The driver finds a dent beside the seal and will not take the load on an oral promise. {lau} can look at it now, but her insurer will get a copy of the inspection.',
      choices: [
        { id: 'inspect', label: 'Have Lau witness the seal check', kind: 'push', stat: 'social', difficulty: 14, success: '{lau} logs the dent as old and sends the driver a signed copy.', failure: '{lau} logs it as disputed; the driver will have to wait for a second inspection after delivery.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: '{lau} witnessed the seal check and sent the driver a copy.', failure: 'The seal needed a second inspection. Pay -15%.' } },
        { id: 'file', label: 'Have the driver file his own photographs', kind: 'adapt', stat: 'awareness', difficulty: 12, success: '{op} spots the original seal number on the manifest and the driver gets it in frame.', failure: 'Glare obscures the number and the carrier flags the load for review.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The driver filed a clear record under his own name.', failure: 'The carrier flagged the unclear record for review. Trust -5.' } },
        { id: 'abort', label: 'Abort: leave the seal untouched', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew leaves the truck parked and walks the driver to the office.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew before moving the disputed load. Pay -100%.' } },
      ],
    },
    {
      id: 'paid_at_gate_drawbar', situations: ['injury', 'weather'], after: 2, order: 1,
      text: 'A trailer chock slips in the rain. A yard hand still has one arm between the trailer and the drawbar.',
      choices: [
        { id: 'brace', label: 'Get the yard hand clear first', kind: 'push', stat: 'cool', difficulty: 15, success: '{op} calls the yard hand clear and holds the chock until they step back.', failure: 'The yard hand gets clear, but the chock kicks back against {op}\'s shin.', failureInjury: 'serious', report: { success: '{op} got the yard hand clear of the drawbar.', failure: '{op} hurt a leg getting the yard hand clear.' } },
        { id: 'marshal', label: 'Stop the lane and call the marshal', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The marshal shuts off the lane and frees the yard hand in full view of the booth.', failure: '', failureInjury: 'none', report: { success: 'The marshal freed the yard hand during a logged lane stop. Heat +1.' } },
        { id: 'abort', label: 'Abort: hand the lane to the marshal', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The marshal stops the trailer and gets the yard hand clear while the crew walks out.', failure: '', failureInjury: 'none', report: { success: 'The crew called the marshal and left the load. Pay -100%.' } },
      ],
    },
    {
      id: 'paid_at_gate_lane', situations: ['escape', 'weather'], after: 3, order: 2,
      text: 'A stalled tractor blocks the outbound lane. The only empty lane is narrow, slick and just wide enough for the truck.',
      choices: [
        { id: 'ease', label: 'Ease the truck down the empty lane', kind: 'push', stat: 'piloting', difficulty: 15, success: '{op} clears the lane with enough room for the driver\'s mirror.', failure: 'The truck clears the lane, but a mirror snaps against a bollard.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: '{op} got the truck through the narrow lane intact.', failure: 'The truck lost a mirror getting out. Pay -15%.' } },
        { id: 'wait', label: 'Wait for the marshal to clear it', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 }, success: 'The marshal reopens the lane and the loaded truck takes its turn.', failure: '', failureInjury: 'none', report: { success: 'The crew waited for the lane to reopen and delivered late. Pay -20%.' } },
        { id: 'extract', label: 'Extract: park and leave on foot', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The driver locks up and takes the pedestrian exit with the whole crew.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew with the driver and left the truck parked. Pay -100%.' } },
      ],
    },
    {
      id: 'paid_at_gate_receipt', situations: ['law', 'threat'], after: 3, order: 3,
      text: 'At the survey shed, {lui} wants the original toll receipt. The driver has never got his money back on the strength of a copy.',
      choices: [
        { id: 'both', label: 'Ask Lau to witness both copies', kind: 'push', stat: 'social', difficulty: 14, success: '{lau} signs both copies and hands the original back to the driver.', failure: '{lui} rejects the copy and will not press the claim without seeing the original.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: '{lau} witnessed copies for both parties and the driver kept the original.', failure: '{lui} declined to act on a copy alone. Trust -5.' } },
        { id: 'original', label: 'Leave the original with the driver', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The driver folds the receipt into his work card; {lui} pays only for the delivery.', failure: '', failureInjury: 'none', report: { success: 'The driver kept the only original receipt. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave without taking a fee', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew leaves the driver and his paperwork with the surveyor.', failure: '', failureInjury: 'none', report: { success: 'The crew left the dispute with the driver and took no fee. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
