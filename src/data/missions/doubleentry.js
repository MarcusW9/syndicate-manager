// Tang wants paid Silver Fan debts taken off a collection sheet before it leaves the Undercroft.

/** @type {import('../../core/types.js').MissionTemplate} */
export const DOUBLE_ENTRY = {
  id: 'double_entry',
  name: 'Double Entry',
  district: 'basin',
  against: 'silverFan',
  threat: 5,
  pay: 12000,
  days: 1,
  crewSize: 4,
  keyStats: ['social', 'stealth', 'tech'],
  brief: '{tang} opens his folding stool outside the Undercroft. "Half these people already paid me. After the disputed race, the office put their names back on the collection sheet. Pull tonight\'s sheet before the collectors go round, and bring it to me. I\'ll need it when the office asks tomorrow."',
  beats: [
    'Punters are still comparing slips from the disputed finish. Behind the odds boards, the collectors divide up the streets.',
    '{tang} has receipts for most of the names. The ones he covered himself are marked with a dot.',
    'The collection sheet has one column for the amount owed and none for what has already been paid.',
    'The crew takes tonight\'s sheet out of circulation and brings it to {tang} with the matching receipts.',
    '{tang} folds his stool. "Tomorrow they can ask me why."',
  ],
  crises: [
    {
      id: 'double_entry_punter', situations: ['crowd', 'threat'], after: 0, order: -2,
      text: 'A punter recognises her address upside down on a receipt. She asks {tang} whether someone is going to her flat tonight. A collector two stools down stops counting.',
      choices: [
        { id: 'private', label: 'Speak to her away from the table', kind: 'push', stat: 'social', difficulty: 14, success: 'She walks out with her receipt tucked away and a number to call.', failure: 'The collector sees her take the receipt and copies the address down.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: 'The crew spoke to the punter out of earshot.', failure: 'A collector copied the punter\'s address. Trust -5.' } },
        { id: 'stay', label: 'Wait with her until the collector leaves', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: 'The collector goes without seeing the receipt. The crew misses the first call from {tang}.', failure: '', failureInjury: 'none', report: { success: 'The crew waited with the punter and lost time. Pay -15%.' } },
        { id: 'abort', label: 'Abort: walk her to the street', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew walks her up to the taxi rank and stays out.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew before reaching the sheet. Pay -100%.' } },
      ],
    },
    {
      id: 'double_entry_dots', situations: ['law', 'threat'], after: 1, order: -1,
      text: '{tang} asks you to leave the dotted receipts out. They show people paid him, but they also show how often he covered shortfalls without permission.',
      choices: [
        { id: 'include', label: 'Ask Tang to initial the dotted receipts', kind: 'push', stat: 'social', difficulty: 15, success: '{tang} initials the top receipt, then works his way through the rest.', failure: '{tang} takes the dotted slips back and says those names will have to wait.', failureInjury: 'none', failureCost: { clientTrust: -8 }, report: { success: '{tang} agreed to stand behind the dotted receipts.', failure: '{tang} withheld evidence for some of the settled accounts. Trust -8.' } },
        { id: 'separate', label: 'Give Tang the receipts to handle himself', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.15 }, success: '{tang} keeps the slips separate and agrees to cover those names himself.', failure: '', failureInjury: 'none', report: { success: '{tang} took responsibility for the dotted accounts. Pay -15%.' } },
        { id: 'abort', label: 'Abort: give Tang his receipts back', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: '{tang} tucks the receipts into his shirt and lets the crew go.', failure: '', failureInjury: 'none', report: { success: 'The crew returned the receipts and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'double_entry_called', situations: ['corp-tech', 'threat'], after: 1, order: 0,
      text: 'One of the repeated debts has a payment time later than the final race. {tang} remembers taking the money before the horses went out.',
      choices: [
        { id: 'compare', label: 'Compare the slips against the board', kind: 'push', stat: 'tech', difficulty: 14, success: '{op} finds the same late timestamp on a whole batch of legitimate payments.', failure: 'The display rolls over before {op} can match the batch, leaving several accounts in doubt.', failureInjury: 'none', failureCost: { clientTrust: -5 }, report: { success: '{op} identified a batch of payments recorded late.', failure: 'Several settled accounts remained in doubt. Trust -5.' } },
        { id: 'paper', label: 'Match only the receipts you hold', kind: 'adapt', stat: 'awareness', difficulty: 12, success: '{op} matches the receipt numbers by hand and marks the gaps.', failure: 'Two receipts are filed under one name and the check has to start again.', failureInjury: 'none', failureCost: { payCut: 0.15 }, report: { success: 'The crew matched the paper receipts to the accounts.', failure: 'A duplicate name delayed the check. Pay -15%.' } },
        { id: 'abort', label: 'Abort: leave before the next tally', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'Everyone leaves the betting hall while the board changes.', failure: '', failureInjury: 'none', report: { success: 'The crew left without verifying the repeated debts. Pay -100%.' } },
      ],
    },
    {
      id: 'double_entry_copies', situations: ['entry', 'threat'], after: 2, order: 1,
      text: 'The courier collecting the original is already here. A fresh copy is coming out of the office printer with the same street stops in the margin.',
      choices: [
        { id: 'both', label: 'Take both sheets before the courier notices', kind: 'push', stat: 'stealth', difficulty: 15, success: '{op} picks up both lists before the courier turns to the counter.', failure: 'The courier sees who lifted the second sheet and sends a name upstairs.', failureInjury: 'none', failureCost: { heat: 2 }, report: { success: '{op} took both working sheets out of circulation.', failure: 'The courier reported who took the second sheet. Heat +2.' } },
        { id: 'hold', label: 'Ask the courier to wait for Tang', kind: 'adapt', stat: 'social', difficulty: 13, success: 'The courier hands both sheets back to the clerk to settle with {tang}.', failure: 'The courier waits but insists the clerk write the crew into the shift log.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: 'The courier left both sheets at the counter.', failure: 'The clerk logged the crew\'s interference. Heat +1.' } },
        { id: 'abort', label: 'Abort: leave both sheets alone', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The crew steps back from the counter and leaves together.', failure: '', failureInjury: 'none', report: { success: 'The crew withdrew with both sheets still on the round. Pay -100%.' } },
      ],
    },
    {
      id: 'double_entry_counter', situations: ['crowd', 'injury'], after: 2, order: 2,
      text: 'The clerk starts lowering the steel grille. A punter leans over the counter to reach a slip and catches her coat in the track.',
      choices: [
        { id: 'pull', label: 'Get the punter clear of the track', kind: 'push', stat: 'agility', difficulty: 14, success: '{op} frees the coat and draws the punter back before the grille drops.', failure: 'The punter gets clear; the grille catches {op} across the knuckles.', failureInjury: 'serious', report: { success: '{op} pulled the punter clear of the grille.', failure: '{op} injured a hand getting the punter clear.' } },
        { id: 'clerk', label: 'Call the clerk back to the controls', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 1 }, success: 'The clerk raises the grille and asks the doorman to note who stopped it.', failure: '', failureInjury: 'none', report: { success: 'The clerk raised the grille and the doorman logged the crew. Heat +1.' } },
        { id: 'abort', label: 'Abort: report the jam and leave', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The clerk stops the grille and frees the coat while the crew walks out together.', failure: '', failureInjury: 'none', report: { success: 'The crew called out the jam and withdrew. Pay -100%.' } },
      ],
    },
    {
      id: 'double_entry_door', situations: ['escape', 'threat'], after: 3, order: 3,
      text: 'A collector at the stairs asks {tang} whose decision this was. He starts to answer, then looks at the crew.',
      choices: [
        { id: 'his', label: 'Let Tang answer in his own words', kind: 'push', stat: 'social', difficulty: 14, success: '{tang} says the round is wrong and offers to explain it upstairs tomorrow.', failure: '{tang} stumbles over the amount and the collector takes note of everyone with him.', failureInjury: 'none', failureCost: { heat: 1 }, report: { success: '{tang} took responsibility for disputing the round.', failure: 'The collector logged the people backing {tang}. Heat +1.' } },
        { id: 'ours', label: 'Put the tong\'s name on the dispute', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 2 }, success: 'The collector writes the hall name on the back of a slip and moves aside.', failure: '', failureInjury: 'none', report: { success: 'The crew signed the dispute in the tong\'s name. Heat +2.' } },
        { id: 'extract', label: 'Extract: surrender the sheets and leave', kind: 'extract', stat: 'cool', difficulty: 0, cost: { payCut: 1 }, success: 'The collector counts two sheets and lets the whole crew up to the street.', failure: '', failureInjury: 'none', report: { success: 'The crew surrendered the lists and withdrew. Pay -100%.' } },
      ],
    },
  ],
  heat: 0,
};
