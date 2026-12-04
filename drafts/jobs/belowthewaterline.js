/* FIGHT
type: holdHack
opposition: corporate
waves:
  round 3-4: 2 corp, because the open hatch brings Veridian-Apex's safety team down to recover the logger
reinforcement cap: 0
*/

export const BELOW_THE_WATERLINE = {
  id: 'below_the_waterline',
  name: 'Below the Waterline',
  district: 'heights',
  threat: 4,
  pay: 6900,
  days: 1,
  crewSize: 4,
  keyStats: ['agility', 'medical', 'tech'],
  brief: 'Forewoman Tse puts a sealed-shaft notice on the table. Veridian-Apex says her cooperative stopped the air. "Their sensor signed off on a dead fan. The logger downstairs saw both. Get me its record before they take it away."',
  beats: [
    'The service court is dry for once. On the closure notice, the field for affected workers has been left blank.',
    'The dry riser takes the sound of the Lower Arcade and turns it into a low hum.',
    'The logger is still printing. Two columns show the same minute: air within quota, fan stopped.',
    'At the hatch the courtesy light comes on. Veridian-Apex has sent its safety team.',
    'Tse lays the printout beside the notice and writes the affected workers in herself.',
  ],
  crises: [
    {
      id: 'waterline_register', situations: ['entry', 'law'], after: 0, order: -2,
      text: 'Tse has the key but won\'t lend her signature. The register reads "equipment removal", not "inspection".',
      choices: [
        { id: 'amend', label: 'Ask to correct the register openly', kind: 'push', stat: 'social', difficulty: 13,
          success: 'The desk records an inspection under the crew\'s name, not Tse\'s.', failure: 'The desk refuses the change and notes Tse as the person who challenged it.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: 'The desk put the inspection under the crew\'s name.', failure: 'The desk recorded Tse\'s objection against her name. Trust -5.' } },
        { id: 'read', label: 'Find the cooperative access entry', kind: 'adapt', stat: 'awareness', difficulty: 11,
          success: '{op} spots the separate visitor entry and leaves the removal line blank.', failure: 'The entries have been folded together; the desk calls a supervisor to separate them.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} found the cooperative visitor entry.', failure: 'The desk called a supervisor about the access record. Heat +1.' } },
        { id: 'abort', label: 'Abort: give Tse back the key', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Tse pockets the key and keeps her name off the removal line.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned Tse\'s key without signing for removal. Pay -100%.' } },
      ],
    },
    {
      id: 'waterline_riser', situations: ['entry', 'injury'], after: 0, order: -1,
      text: 'A section of ladder is tagged out. The riser has a side ledge, but the platform below it is hidden from the top.',
      choices: [
        { id: 'ledge', label: 'Reach the platform from the ledge', kind: 'push', stat: 'agility', difficulty: 15,
          success: '{op} reaches the platform and calls the others down one at a time.', failure: 'A boot slips off the ledge and {op} hits the platform shoulder first.', failureInjury: 'serious',
          report: { success: '{op} reached the lower platform from the side ledge.', failure: '{op} hurt their shoulder falling onto the platform.' } },
        { id: 'find', label: 'Locate the alternate service stair', kind: 'adapt', stat: 'awareness', difficulty: 12,
          success: '{op} finds the stair behind a stack of redundant fan housings.', failure: 'The stair ends at a shutter and the crew loses time doubling back.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} found a service stair around the ladder.', failure: 'A shutter blocked the alternate stair. Pay -15%.' } },
        { id: 'abort', label: 'Abort: back out of the riser', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves the tagged ladder alone and returns to the court.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the riser without using the tagged ladder. Pay -100%.' } },
      ],
    },
    {
      id: 'waterline_air', situations: ['injury', 'corp-tech'], after: 1, order: 0,
      text: 'The shaft says AIR NORMAL. A maintenance worker at the threshold can\'t finish asking whether that light was always green.',
      choices: [
        { id: 'check', label: 'Assess the worker in clean air', kind: 'push', stat: 'medical', difficulty: 14,
          success: '{op} gets the worker to the landing and flags the symptoms to the duty medic.', failure: 'The worker stumbles on the way out and the crew loses the access window waiting for help.', failureInjury: 'none', failureCost: { payCut: 0.2 },
          report: { success: '{op} brought the worker to clean air and called the duty medic.', failure: 'The crew paused the inspection to get the worker help. Pay -20%.' } },
        { id: 'vent', label: 'Request a separate ventilation check', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'The worker sits in clean air while the duty team clears a separate access route.', failure: '', failureInjury: 'none',
          report: { success: 'The crew waited for the duty team to clear another route. Pay -15%.' } },
        { id: 'abort', label: 'Abort: bring the worker upstairs', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew brings the worker back to the court and stays until the duty medic arrives.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the shaft with the worker and handed over to the duty medic. Pay -100%.' } },
      ],
    },
    {
      id: 'waterline_hatch', situations: ['entry', 'corp-tech'], after: 1, order: 1,
      text: 'The hatch to the logger room still shows SEALED. This is the equipment door; Tse has cleared the space on both sides.',
      choices: [
        { id: 'breach', label: 'Breach the hatch and raise alarm', kind: 'push', stat: 'demolitions', difficulty: 15,
          success: 'The hatch comes open and the safety panel raises the alarm.', failure: 'The hatch jams crooked and the safety panel raises the alarm anyway.', failureInjury: 'light',
          report: { success: 'The charge opened the equipment hatch and raised the alarm.', failure: 'The charge jammed the hatch and raised the alarm.' } },
        { id: 'unlock', label: 'Release the maintenance lock', kind: 'adapt', stat: 'tech', difficulty: 12,
          success: '{op} opens the hatch without cutting the evidence seal on the logger.', failure: 'The lock accepts the release but sends a notice upstairs.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} opened the hatch and left the logger seal intact.', failure: 'The lock sent an access notice to Veridian-Apex. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave the hatch sealed', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves the equipment door shut and reports the seal number to Tse.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the hatch sealed and gave Tse its number. Pay -100%.' } },
      ],
    },
    {
      id: 'waterline_record', situations: ['corp-tech', 'law'], after: 2, order: 2,
      text: 'The error lines are printed between ordinary shift entries. Tse asks for the fault record, not a list of who was working without air.',
      choices: [
        { id: 'copy', label: 'Copy the fault record by itself', kind: 'push', stat: 'tech', difficulty: 14,
          success: '{op} isolates the record and keeps the original times on it.', failure: 'The export strips the timestamps and Tse has to pay for a witnessed copy.', failureInjury: 'none', failureCost: { payCut: 0.2 },
          report: { success: '{op} copied the fault record without the shift names.', failure: 'The export lost its timestamps and needed a witnessed replacement. Pay -20%.' } },
        { id: 'paper', label: 'Read the fault from the paper roll', kind: 'adapt', stat: 'awareness', difficulty: 12,
          success: '{op} finds the matching minute on both printouts and copies only those lines.', failure: 'The ink skips on one line; the crew has to leave that reading out.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: '{op} recorded the matching minute without copying the shift sheet.', failure: 'The crew omitted an unreadable sensor line. Pay -10%.' } },
        { id: 'abort', label: 'Abort: leave the roll intact', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew leaves the names and readings together in the machine and pulls out.', failure: '', failureInjury: 'none',
          report: { success: 'The crew withdrew without copying the logger or the shift sheet. Pay -100%.' } },
      ],
    },
    {
      id: 'waterline_recovery', situations: ['threat', 'escape'], after: 3, order: 3,
      text: 'The safety captain opens a carry case for the logger. Her recovery form has no box for a second copy.',
      choices: [
        { id: 'through', label: 'Take the record out the side gallery', kind: 'push', stat: 'agility', difficulty: 14,
          success: '{op} gets the record to the service court while the team is still at the hatch.', failure: '{op} knocks a knee on a pipe and the captain sees which gallery the crew used.', failureInjury: 'light', failureCost: { heat: 1 },
          report: { success: '{op} carried the record out by the side gallery.', failure: 'The captain saw the crew leave through the side gallery. Heat +1.' } },
        { id: 'receipt', label: 'Ask the captain to receipt both copies', kind: 'adapt', stat: 'social', difficulty: 12,
          success: 'She keeps the logger and puts Tse\'s copy on the receipt in pen.', failure: 'She refuses the receipt and records Tse as the person disputing recovery.', failureInjury: 'none', failureCost: { clientTrust: -5 },
          report: { success: 'The captain acknowledged Tse\'s copy in writing.', failure: 'The captain put the recovery dispute under Tse\'s name. Trust -5.' } },
        { id: 'extract', label: 'Extract: leave the record and go', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
          success: 'The crew leaves the copy in the carry case and takes the open stair back.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the record with the safety team. Pay -100%, trust -5.' } },
      ],
    },
  ],
  heat: 0,
};
