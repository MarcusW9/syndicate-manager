// Lau needs a failed Hang Yuen component examined before the salvage goes to scrap.

/** @type {import('../../core/types.js').MissionTemplate} */
export const ORDINARY_WEAR = {
  id: 'ordinary_wear',
  name: 'Ordinary Wear',
  district: 'docks',
  threat: 5,
  pay: 12000,
  days: 1,
  crewSize: 4,
  keyStats: ['tech', 'awareness', 'social'],
  brief: '{lau} turns the loss report around. "It says ordinary wear. The crane was six weeks old. Hang Yuen wants the failed part back and AHL has booked the salvage for dawn. I need the part witnessed before either of them gets it."',
  beats: [
    'The salvage rack still has the operator’s lunch bag hanging from one corner.',
    '{kwok} lays the installation photographs beside the inspection tray. The same paint mark appears on the part and in the photograph.',
    'The old fracture is dark at one edge. The new break is bright enough to see from the aisle.',
    'The failed part is logged into a sealed tray instead of going into the scrap lot.',
    '{lau} signs for the tray without filling in the box marked CAUSE.',
  ],
  crises: [
    {
      id: 'ordinary_wear_consent', situations: ['law', 'threat'], after: 0, order: -2,
      text: 'The operator will show you where the crane first shuddered. He asks whether AHL can use his statement to reopen his suspension.',
      choices: [
        { id: 'terms', label: 'Ask Lau to agree what goes on record', kind: 'push', stat: 'social', difficulty: 14, success: 'The operator gives a witnessed account on terms he has read.', failure: 'The operator leaves without giving a statement; his suspension stays on the file.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The operator gave an account on agreed terms.', failure: 'The operator chose not to make a statement. Trust -5.' } },
        { id: 'no', label: 'Proceed without the operator’s account', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'Lau commissions a second inspection rather than naming the operator.', failure: '', failureInjury: 'none', report: { success: 'The crew left the operator off the file. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave his account off the file', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew gives the operator his notes back and leaves.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew without collecting a statement. Pay -100%.' } },
      ],
    },
    {
      id: 'ordinary_wear_mark', situations: ['corp-tech'], after: 1, order: -1,
      text: '{kwok} points out that the replacement part has the same painted mark. She remembers a second stamp, but the plate is caked with old grease.',
      choices: [
        { id: 'light', label: 'Read the stamp without cleaning it', kind: 'push', stat: 'awareness', difficulty: 15, success: '{op} catches the stamp in raking light and photographs it in place.', failure: 'The stamp stays unreadable and Kwok refuses to certify it by sight.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The crew photographed the original stamp in place.', failure: 'Kwok could not certify the part from the available images. Trust -5.' } },
        { id: 'scan', label: 'Book a witnessed bench reading', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'Kwok has the whole plate put aside for a bench reading.', failure: '', failureInjury: 'none', report: { success: 'Kwok booked the plate for a witnessed reading. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave both parts untouched', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew steps away from the rack and leaves the parts as found.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew without identifying the failed part. Pay -100%.' } },
      ],
    },
    {
      id: 'ordinary_wear_tray', situations: ['injury', 'weather'], after: 1, order: 0,
      text: 'Water runs under the lower rack. An inspection tray starts to slide towards a salvage worker kneeling at the next bay.',
      choices: [
        { id: 'clear', label: 'Call the worker clear of the rack', kind: 'push', stat: 'cool', difficulty: 15, success: 'The worker steps clear before the tray comes off its runners.', failure: 'The worker gets clear but the tray catches {op}’s hand against the rack.', failureInjury: 'serious', report: { success: 'The worker got clear of the falling tray.', failure: '{op} hurt a hand getting the worker clear.' } },
        { id: 'halt', label: 'Ask the marshal to close the bay', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The marshal clears the rack and writes up the closure.', failure: '', failureInjury: 'none', report: { success: 'The marshal logged a bay closure. Heat +1.' } },
        { id: 'abort', label: 'Abort: flag the tray and step out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The marshal clears the worker and the crew leaves together.', failure: '', failureInjury: 'none', report: { success: 'The crew flagged the hazard and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'ordinary_wear_calibration', situations: ['corp-tech', 'law'], after: 2, order: 1,
      text: 'A Hang Yuen representative offers their test printout. Kwok notices the rig was recalibrated after the failure, not before it.',
      choices: [
        { id: 'compare', label: 'Compare the two calibration records', kind: 'push', stat: 'tech', difficulty: 15, success: '{op} shows which measurements can be compared without guessing.', failure: 'The records cannot be reconciled on site; Lau needs an independent reading.', failureInjury: 'none', failureCost: { payCut: 0.2 }, report: { success: 'The crew separated comparable test results from the rest.', failure: 'The claim needed an independent reading. Pay -20%.' } },
        { id: 'qualify', label: 'Have Kwok note the discrepancy', kind: 'adapt', stat: 'social', difficulty: 13, success: 'Kwok signs a note beside the printout, not under its conclusion.', failure: 'The representative logs that Kwok refused to certify the printout.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: 'Kwok put the calibration discrepancy on the record.', failure: 'Hang Yuen logged the certification dispute. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave the printout unsigned', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The printout stays on the bench and nobody signs on behalf of the crew.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew without endorsing either reading. Pay -100%.' } },
      ],
    },
    {
      id: 'ordinary_wear_scrap', situations: ['entry', 'threat'], after: 2, order: 2,
      text: 'The scrap buyer has paid by weight. He will not sign for a lighter lot without seeing which tray Lau wants kept.',
      choices: [
        { id: 'weight', label: 'Have him witness the revised weight', kind: 'push', stat: 'social', difficulty: 14, success: 'The buyer initials the new weight and leaves the inspection tray off his truck.', failure: 'The buyer files a disputed weight under the tong’s name.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: 'The buyer signed for the lighter lot.', failure: 'The buyer named the tong in the dispute. Heat +1.' } },
        { id: 'difference', label: 'Cover the difference from the fee', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The buyer signs for a reduced load and leaves the tray behind.', failure: '', failureInjury: 'none', report: { success: 'The crew paid to keep the tray out of the scrap lot. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave the lot as listed', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew walks out before the scrap buyer starts loading.', failure: '', failureInjury: 'none', report: { success: 'The crew left the salvage lot intact and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'ordinary_wear_release', situations: ['law', 'escape'], after: 3, order: 3,
      text: 'The gate clerk has space for one name on the release. Both AHL and Hang Yuen want theirs there. Lau needs the destination, not a declaration of ownership.',
      choices: [
        { id: 'neutral', label: 'Ask for release to a neutral survey', kind: 'push', stat: 'social', difficulty: 15, success: 'The clerk names the survey and notes that title remains disputed.', failure: 'The clerk holds the tray until a supervisor signs the exception.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: 'The gate released the tray for survey without deciding ownership.', failure: 'The release waited for a supervisor. Pay -15%.' } },
        { id: 'log', label: 'Sign for transport in the tong’s name', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 2 }, success: 'The clerk records the tong as carrier and clears the tray for survey.', failure: '', failureInjury: 'none', report: { success: 'The tong went on the release as carrier. Heat +2.' } },
        { id: 'extract', label: 'Extract: leave the sealed tray at the gate', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The clerk accepts the sealed tray into the cage and the crew leaves together.', failure: '', failureInjury: 'none', report: { success: 'The crew handed the sealed tray to the clerk and withdrew. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
