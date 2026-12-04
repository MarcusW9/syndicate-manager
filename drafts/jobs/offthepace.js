/* FIGHT
type: holdYard
opposition: none
waves:
  round 3-4: 2-3 hired, because Silver Fan runners come up from the Undercroft when the crew brings evidence ashore
*/

export const OFF_THE_PACE = {
  id: 'off_the_pace',
  name: 'Off the Pace',
  district: 'basin',
  threat: 4,
  walkIn: true,
  pay: 6700,
  days: 1,
  crewSize: 4,
  keyStats: ['piloting', 'awareness', 'tech'],
  brief: 'Yip Ka-chun, Racing Integrity, sets down two feeds for the same horse. "The illegal book gets its heart rate before we do. I\'ve hired a viewing pod. Find their relay during the race. Don\'t touch the horse, and don\'t stop the race for me."',
  beats: [
    'At Lantern Course the pod attendant asks whose birthday it is. The hire sheet just says four guests.',
    'The pod lifts above the Old Stand. From up here the floodlights all look like the same model.',
    'On the first bend the horse changes pace. The illegal line moves before the official feed catches up.',
    'The pod sets down behind the stands while the crowd argues about the finish.',
    'Yip writes the two feed times on the evidence envelope. Outside, somebody is still cheering.',
  ],
  crises: [
    {
      id: 'pace_pass', situations: ['entry', 'crowd'], after: 0, order: -2,
      text: 'The duty attendant can clear the crew for a closer view, but the form asks who reported the feed. That name would go to the owners\' desk.',
      choices: [
        { id: 'sign', label: 'Put the check under the crew name', kind: 'push', stat: 'social', difficulty: 13,
          success: 'The attendant logs the crew as the requester, leaving the witness off the sheet.', failure: 'The desk challenges the entry and puts the crew\'s name on the supervisor\'s list.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: 'The attendant put the check under the crew\'s name.', failure: 'The desk flagged the crew\'s name for its supervisor. Heat +1.' } },
        { id: 'guest', label: 'Use only the public hire slot', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 },
          success: 'The attendant strikes out the access request and hands back the ordinary hire sheet.', failure: '', failureInjury: 'none',
          report: { success: 'The crew took the public slot and gave up closer access. Pay -15%.' } },
        { id: 'abort', label: 'Abort: cancel the access request', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The attendant voids the entry before anyone asks who reported the feed.', failure: '', failureInjury: 'none',
          report: { success: 'The crew withdrew the access request without naming the witness. Pay -100%.' } },
      ],
    },
    {
      id: 'pace_valet', situations: ['crowd', 'threat'], after: 0, order: -1,
      text: 'The jockey\'s valet has a screenshot, but the reflection shows his face. He asks whether the owner will be allowed to see the file.',
      choices: [
        { id: 'allow', label: 'Let the valet approve a crop', kind: 'push', stat: 'social', difficulty: 14,
          success: 'He checks the crop himself and agrees to leave the original with Yip.', failure: 'He sees his reflection again and takes the screenshot back.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: 'The valet approved a cropped copy and put the original aside for Yip.', failure: 'The valet withheld the screenshot to protect his identity. Pay -15%.' } },
        { id: 'observe', label: 'Note the visible feed times only', kind: 'adapt', stat: 'awareness', difficulty: 11,
          success: '{op} writes down the times while the valet holds his own handset.', failure: '{op} can only read one time and has to leave the comparison open.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: '{op} recorded the feed times without taking the screenshot.', failure: 'The crew could not confirm one of the feed times. Pay -10%.' } },
        { id: 'abort', label: 'Abort: leave the screenshot with him', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The valet puts the handset away and goes back to work.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the screenshot with the valet and made no copy. Pay -100%.' } },
      ],
    },
    {
      id: 'pace_slot', situations: ['weather', 'entry'], after: 1, order: 0,
      text: 'The Old Stand roof hides a bank of lights. Pod control offers a clear lane outside the assigned slot, but the gap is closing.',
      choices: [
        { id: 'fly', label: 'Fly the pod into the clear lane', kind: 'push', stat: 'piloting', difficulty: 15,
          success: '{op} holds the new position long enough to see the whole bank.', failure: 'Control calls the pod back and logs the slot overrun.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} brought the pod to a clear view of the lights.', failure: 'Pod control logged the slot overrun. Heat +1.' } },
        { id: 'watch', label: 'Watch from the approved slot', kind: 'adapt', stat: 'awareness', difficulty: 12,
          success: '{op} spots the relay light reflected in the glass above the stand.', failure: 'Another pod crosses the reflection before {op} can place the light.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} spotted the relay light without leaving the slot.', failure: 'A passing pod blocked the reflection before the crew could place it. Pay -15%.' } },
        { id: 'abort', label: 'Abort: return the pod to its berth', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Control clears the berth and the crew lands without crossing the course.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned the pod without crossing the course. Pay -100%.' } },
      ],
    },
    {
      id: 'pace_light', situations: ['street-tech', 'entry'], after: 1, order: 1,
      text: 'Every floodlight has a service box. One has a second box taped above it, half hidden by a spare mounting plate.',
      choices: [
        { id: 'spot', label: 'Identify the extra box from the pod', kind: 'push', stat: 'awareness', difficulty: 14,
          success: '{op} catches the extra box blinking in time with the illegal feed.', failure: '{op} marks a stock light controller and loses time clearing it from the search.', failureInjury: 'none', failureCost: { payCut: 0.15 },
          report: { success: '{op} identified the relay box from the pod.', failure: 'The crew lost time checking an ordinary light controller. Pay -15%.' } },
        { id: 'match', label: 'Compare the feeds against the light bank', kind: 'adapt', stat: 'tech', difficulty: 12,
          success: '{op} narrows the source to one rig without changing either feed.', failure: 'The comparison points to two rigs and Yip will need both checked from the ground.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: '{op} narrowed the source to one floodlight rig.', failure: 'Yip needed a ground check on two rigs. Pay -10%.' } },
        { id: 'abort', label: 'Abort: leave the lights alone', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew brings the pod back without touching any equipment.', failure: '', failureInjury: 'none',
          report: { success: 'The crew returned without identifying or disturbing the relay. Pay -100%.' } },
      ],
    },
    {
      id: 'pace_proof', situations: ['street-tech', 'law'], after: 2, order: 2,
      text: 'The two feeds go out of step just as the horse picks up speed. Yip can use the discrepancy only if the crew records both feeds together.',
      choices: [
        { id: 'record', label: 'Capture both feeds against one clock', kind: 'push', stat: 'tech', difficulty: 15,
          success: '{op} saves the lead and the official reading in the same capture.', failure: 'The illegal feed goes blank for part of the recording; Yip gets a shorter sample.', failureInjury: 'none', failureCost: { payCut: 0.2 },
          report: { success: '{op} captured the timing difference against one clock.', failure: 'The crew lost part of the sample when the illegal feed went blank. Pay -20%.' } },
        { id: 'mark', label: 'Mark the visible rig and race time', kind: 'adapt', stat: 'awareness', difficulty: 12,
          success: '{op} puts the rig and the course clock in the same frame.', failure: 'The rig is clear but the clock is washed out; Yip has to verify the time separately.', failureInjury: 'none', failureCost: { payCut: 0.1 },
          report: { success: '{op} photographed the rig with the course clock visible.', failure: 'Yip had to verify the race time separately. Pay -10%.' } },
        { id: 'abort', label: 'Abort: report the unverified lead', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'Yip gets the rig location as a lead, not as evidence against a rider.', failure: '', failureInjury: 'none',
          report: { success: 'The crew reported the unverified location without accusing a rider. Pay -100%.' } },
      ],
    },
    {
      id: 'pace_runners', situations: ['threat', 'escape'], after: 3, order: 3,
      text: 'Two Silver Fan runners come up from the Undercroft. One waits at the berth gate and asks which of the guests took a picture.',
      choices: [
        { id: 'slip', label: 'Get the evidence out past the gate', kind: 'push', stat: 'stealth', difficulty: 14,
          success: '{op} takes the evidence to Yip while the runners are still counting guests.', failure: 'The runners follow far enough to see which stand the crew came from.', failureInjury: 'none', failureCost: { heat: 1 },
          report: { success: '{op} carried the evidence out without exposing the guests.', failure: 'The runners identified the crew\'s stand. Heat +1.' } },
        { id: 'cover', label: 'Cover the guests through the public exit', kind: 'adapt', stat: 'combat', difficulty: 12,
          success: '{op} keeps the runners back while the guests join the leaving crowd.', failure: 'A runner shoves {op} into a gate before the crowd separates them.', failureInjury: 'light', failureCost: { heat: 1 },
          report: { success: '{op} held the runners back until the guests reached the public exit.', failure: 'A runner hurt {op} at the exit gate. Heat +1.' } },
        { id: 'extract', label: 'Extract: leave with the other guests', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
          success: 'The crew puts the evidence with course staff and walks out with the crowd.', failure: '', failureInjury: 'none',
          report: { success: 'The crew left the evidence with course staff and evacuated with the guests. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
