// Mok needs an Old Town warming room kept open while Hoi-Sing checks its emergency supply.

/** @type {import('../../core/types.js').MissionTemplate} */
export const ESSENTIAL_LOAD = {
  id: 'essential_load',
  name: 'Essential Load',
  district: 'oldTown',
  threat: 5,
  pay: 12000,
  days: 1,
  crewSize: 4,
  keyStats: ['tech', 'medical', 'cool'],
  brief: '{mok} taps a bill against his dispatch screen. "Billing has the warming room down as an empty unit, so a truck comes for its battery tonight. Get our field team in to see who’s using it, and keep the room open until they sign an extension."',
  beats: [
    'The front room is warm enough to fog the glass. Somebody has written the last kettle time on the window.',
    'Auntie Fung counts the people still coming in and asks the caretaker to put out more chairs.',
    'The field team finds an empty-unit code beside the room’s biggest reading of the month.',
    'The field lead signs to keep the battery in place overnight. The caretaker makes her a cup before she leaves.',
    '{mok} changes the dispatch entry. The billing screen still says EMPTY, but it no longer gets to send a truck tonight.',
  ],
  crises: [
    {
      id: 'essential_load_count', situations: ['law', 'crowd'], after: 0, order: -2,
      text: 'The caretaker can prove the room is occupied, but the only sign-in sheet has names and room numbers. The field lead asks for a photograph.',
      choices: [
        { id: 'count', label: 'Ask for a witnessed count instead', kind: 'push', stat: 'social', difficulty: 14, success: 'The field lead counts the chairs in use and signs without taking names.', failure: 'The field lead refuses to use the count; Mok gets a second inspector on the line.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: 'The field lead recorded occupancy without names.', failure: 'Mok had to arrange a second occupancy check. Pay -15%.' } },
        { id: 'wait', label: 'Wait for Mok’s privacy exception', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 }, success: 'Mok sends a blank count form and the names stay with the caretaker.', failure: '', failureInjury: 'none', report: { success: 'Mok supplied a form that kept the register private. Pay -20%.' } },
        { id: 'abort', label: 'Abort: return the register and withdraw', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The caretaker puts the register away and the crew leaves together.', failure: '', failureInjury: 'none', report: { success: 'The crew returned the private register and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'essential_load_ticket', situations: ['corp-tech', 'law'], after: 1, order: -1,
      text: 'The meter and battery serials are right. The unit code is wrong. The same code appears beside a shuttered shop on the engineer’s sheet.',
      choices: [
        { id: 'trace', label: 'Trace both entries on the service sheet', kind: 'push', stat: 'tech', difficulty: 15, success: '{op} identifies which unit was wrongly filed as empty.', failure: 'The field lead sends both entries back to dispatch rather than accepting a match.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The crew matched the live meter to the correct room.', failure: 'Dispatch had to confirm the competing entries. Trust -5.' } },
        { id: 'note', label: 'Log the room as occupied pending review', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The field lead enters an exception and records the tong as witness.', failure: '', failureInjury: 'none', report: { success: 'The tong went on record as witness that the room is occupied. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave both entries with dispatch', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew hands the paperwork back without signing for either unit.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew before the code was corrected. Pay -100%.' } },
      ],
    },
    {
      id: 'essential_load_chair', situations: ['injury', 'crowd'], after: 1, order: 0,
      text: 'One of Fung’s regulars insists she can walk home. She grips her chair with both hands and cannot quite get up.',
      choices: [
        { id: 'check', label: 'Ask to check her before she leaves', kind: 'push', stat: 'medical', difficulty: 14, success: 'She lets {op} check her and asks Fung to save the chair.', failure: 'She refuses the check; Fung has to bring another person to sit with her.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The regular agreed to be checked and chose to stay.', failure: 'The regular refused the check and Fung arranged company. Trust -5.' } },
        { id: 'cover', label: 'Cover a separate visit from Doc Siu', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'Fung asks the regular what she wants before calling the clinic.', failure: '', failureInjury: 'none', report: { success: 'The crew covered a clinic visit rather than pressing the woman. Pay -15%.' } },
        { id: 'abort', label: 'Abort: ask Fung to stay with her', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'Fung takes the chair beside her and the crew leaves together.', failure: '', failureInjury: 'none', report: { success: 'The crew left the woman with Fung and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'essential_load_awning', situations: ['weather', 'injury'], after: 2, order: 1,
      text: 'Wet canvas sags over the service door. A gust pulls the frame loose while the field team is coming through.',
      choices: [
        { id: 'clear', label: 'Get the team clear of the doorway', kind: 'push', stat: 'cool', difficulty: 15, success: '{op} calls everyone inside before the frame drops.', failure: 'The team clears the door, but the frame catches {op} on the shoulder.', failureInjury: 'serious', report: { success: '{op} cleared the doorway before the frame gave.', failure: '{op} injured a shoulder getting the team clear.' } },
        { id: 'front', label: 'Close the passage and use the front', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The caretaker closes the passage and the crew waits while the team comes around.', failure: '', failureInjury: 'none', report: { success: 'The field team took the public route around the hazard. Pay -15%.' } },
        { id: 'abort', label: 'Abort: flag the awning and leave', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The caretaker closes the passage and the crew leaves by the street.', failure: '', failureInjury: 'none', report: { success: 'The crew reported the loose frame and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'essential_load_spare', situations: ['corp-tech', 'threat'], after: 2, order: 2,
      text: 'Dispatch’s spare battery exists only on paper. Mok goes quiet when the field lead asks where it went. The battery here holds enough reserve for the room if the office leaves it in place.',
      choices: [
        { id: 'measure', label: 'Have the field lead confirm the reserve', kind: 'push', stat: 'tech', difficulty: 15, success: 'The field lead verifies the overnight load and signs the reserve figure herself.', failure: 'The figure needs a second reading; Mok has to extend the field team’s shift.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: 'The field lead verified the reserve against overnight demand.', failure: 'The reserve check required overtime. Pay -15%.' } },
        { id: 'record', label: 'Put the missing spare on record', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { clientTrust: -5 }, success: 'Mok agrees to put the shortage under his own name. The field lead defers the return.', failure: '', failureInjury: 'none', report: { success: 'Mok logged the missing spare and the return was deferred. Trust -5.' } },
        { id: 'abort', label: 'Abort: leave the reserve to the field team', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The field lead takes the readings and the crew leaves the equipment alone.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew without arranging an extension. Pay -100%.' } },
      ],
    },
    {
      id: 'essential_load_return', situations: ['law', 'escape'], after: 3, order: 3,
      text: 'The collection truck is outside. The driver has a pickup notice that has not caught up with the field lead’s signed extension.',
      choices: [
        { id: 'acknowledge', label: 'Have dispatch confirm the extension', kind: 'push', stat: 'social', difficulty: 14, success: 'The driver hears the confirmation on his own handset and cancels the pickup.', failure: 'The driver waits for a supervisor and records who stopped the pickup.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: 'Dispatch confirmed the extension directly to the driver.', failure: 'The driver logged the crew’s intervention. Heat +1.' } },
        { id: 'wait', label: 'Pay the waiting charge from the fee', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.2 }, success: 'The driver waits through the correction and leaves with an empty truck.', failure: '', failureInjury: 'none', report: { success: 'The crew covered the truck’s wait while dispatch corrected the notice. Pay -20%.' } },
        { id: 'extract', label: 'Extract: let the field lead handle dispatch', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The field lead stays with the caretaker and the crew walks out together.', failure: '', failureInjury: 'none', report: { success: 'The crew left the extension dispute with the field lead. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
