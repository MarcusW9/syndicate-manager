// Traits give personality and small mechanical effects.
// effects: stat modifiers (+/-), or flags the mission/event code reads.
// tier: rarity on recruits (common, uncommon, rare, exotic), picked with pickTiered.

export const TRAITS = {
  steady_hands: { icon: 'medical', tier: 'uncommon', name: 'Steady Hands', desc: '+2 medical when stabilising under fire.', effects: { stabiliseBonus: 2 } },
  cautious: { icon: 'vest', tier: 'common', name: 'Cautious', desc: 'Morale drops on high-threat jobs; less likely to be hurt.', effects: { injuryChance: -0.1, highThreatMorale: -5 } },
  hothead: { icon: 'bolt', tier: 'common', name: 'Hothead', desc: '+2 shooting, -2 nerve. May act without orders.', effects: { combat: 2, cool: -2, rogueChance: 0.1 } },
  loyal: { icon: 'heart', tier: 'common', name: 'Loyal', desc: 'Ignores buyout offers while trust is above 0.', effects: { buyoutImmune: true } },
  chromed: { icon: 'implant', tier: 'rare', name: 'Chromed', desc: '+2 hacking, neural load builds 50% faster.', effects: { tech: 2, neuralRate: 1.5 } },
  curious: { icon: 'eye', tier: 'common', name: 'Curious', desc: 'Sometimes finds bonus intel; sometimes trips alarms.', effects: { intelChance: 0.15 } },
  veteran: { icon: 'star', tier: 'rare', name: 'Veteran', desc: '+1 nerve for the whole crew on the job.', effects: { crewCool: 1 } },
  superstitious: { icon: 'moon', tier: 'common', name: 'Superstitious', desc: 'Won\'t start a job on any day number ending in 4.', effects: { unluckyDigit: 4 } },
  silver_tongue: { icon: 'social', tier: 'uncommon', name: 'Silver Tongue', desc: 'Unlocks talk-your-way-out options in crises.', effects: { unlocks: 'talk' } },
  lone_wolf: { icon: 'wolf', tier: 'uncommon', name: 'Lone Wolf', desc: 'Working alone, +2 on every roll. In a fight with nobody else in it, +2 to hit and +2 nerve against shots.', effects: { loneRoll: 2, loneHit: 2, loneNerve: 2 } },
  // The first batch after Lone Wolf (2026-12-10; drafts/PROPOSAL-traits-and-archetypes.md section 5). Rolls read them in core/crew.js
  // CREW_RULES (pack-animal, redliner, perfectionist, wingman, storm-steady; Quiet Company in spottedBodies), fights in core/fight.js
  // (runnerOf `born`), Ghost in core/mobility.js poachChance and core/mission.js runIncident.
  pack_animal: { icon: 'teamwork', tier: 'uncommon', name: 'Pack Animal', desc: 'Better with company: +1 on a roll with two others along, +2 with three or more. In a fight, +1 nerve against shots while two crewmates are still standing. Alone, −2 on every roll.', effects: { packEach: 1, packMax: 2, packAlone: -2, packNerve: 1 } },
  redliner: { icon: 'gauge', tier: 'uncommon', name: 'Redliner', desc: 'Comes alive once a job goes wrong: +1 on every roll for each step the alert has risen. While nobody has noticed the crew yet, −1.', effects: { redPerAlert: 1, redQuiet: -1 } },
  perfectionist: { icon: 'check', tier: 'uncommon', name: 'Perfectionist', desc: 'At their best while the plan holds: +1 on every roll while the alert is at 0. Once it rises, −1 for each step.', effects: { cleanRoll: 1, perAlert: -1 } },
  quiet_company: { icon: 'hush', tier: 'uncommon', name: 'Quiet Company', desc: 'Never one too many on a stealth or con run: they don\'t count towards the penalty for extra bodies inside. Easy to forget, clients included: −1 social.', effects: { quiet: true, social: -1 } },
  wingman: { icon: 'wing', tier: 'uncommon', name: 'Wingman', desc: 'When they back someone up or lend their Teamwork, the roller gets +1 more. When they make the roll themselves, −1.', effects: { wingLend: 1, wingSelf: -1 } },
  ghost: { icon: 'ghost', tier: 'rare', name: 'Ghost', desc: 'Nobody outside the crew knows their name, so no other tong ever makes an offer for them. The first Stealth roll they fail on a job doesn\'t raise the alert. Nobody remembers their face either: −2 social.', effects: { unseen: true, ghostAlert: 1, social: -2 } },
  machine_hater: { icon: 'drone', tier: 'common', name: 'Machine Hater', desc: '+2 to hit drones and other machines in a fight. They would rather break a machine than talk to it: −1 hacking.', effects: { synthHit: 2, tech: -1 } },
  finisher: { icon: 'marksmanship', tier: 'uncommon', name: 'Finisher', desc: 'Goes for whoever is already hurt: +2 to hit an enemy that is wounded or has a cracked plate, −1 on a fresh one.', effects: { wornHit: 2, freshHit: -1 } },
  storm_steady: { icon: 'storm', tier: 'common', name: 'Storm-Steady', desc: 'Grew up with the typhoon signals: +2 on every roll when a typhoon or a gale is part of the trouble.', effects: { weatherRoll: 2 } },
  // The second batch (2026-12-11; drafts/PROPOSAL-traits-and-archetypes.md section 5). Rolls read them in core/crew.js CREW_RULES
  // (first-through, slow-starter, prima-donna and its snub, by-the-book, has-a-sheet, clean-law, clean-loud; Prima Donna also in findBackup and
  // findHelper), the heat in core/mission.js lawAndRecords, fights in core/fight.js (runnerOf `born`: bornHit and bornDamage).
  first_through: { icon: 'door', tier: 'common', name: 'First Through the Door', desc: 'Hits the ground running: +2 on their first roll of a job. By their fourth roll the rush has worn off: −1 on that roll and every one after it.', effects: { firstRoll: 2, lateRoll: -1, lateFrom: 4 } },
  slow_starter: { icon: 'dawn', tier: 'common', name: 'Slow Starter', desc: 'Takes a moment to settle: −1 on their first roll of a job. From their third roll on, +1 on every roll.', effects: { firstRoll: -1, warmRoll: 1, warmFrom: 3 } },
  prima_donna: { icon: 'spotlight', tier: 'common', name: 'Prima Donna', desc: '+2 on a roll when nobody else on the crew is as good at that stat. Never backs anyone up and never lends their Teamwork.', effects: { topRoll: 2, aloof: true } },
  by_the_book: { icon: 'book', tier: 'common', name: 'By the Book', desc: 'Likes the plan as written: +1 on every roll when the crew is the size the job asks for, −1 when it is bigger or smaller.', effects: { sizeRoll: 1, offSize: -1 } },
  has_a_sheet: { icon: 'sheet', tier: 'common', name: 'Has a Sheet', desc: 'Has done time, and the street respects it: +1 Social on jobs for a client who is loyal to small crews (the client\'s page says so). The police know the face: the first time the crew runs into the police on a job, heat goes up by 1 more.', effects: { streetSocial: 1, sheetHeat: 1 } },
  clean_record: { icon: 'clean', tier: 'uncommon', name: 'Clean Record', desc: 'Has never been booked: +1 on every roll when the police or other officials are part of the trouble, and trouble with the police draws 1 less heat while they are there. Careful never to get a record: −1 on every roll of a loud job.', effects: { lawRoll: 1, policeHeat: -1, loudRoll: -1 } },
  opener: { icon: 'opener', tier: 'common', name: 'Opener', desc: 'Fast off the mark: +2 to hit in a fight\'s first round. From the third round on, −1 to hit.', effects: { openHit: 2, lateHit: -1, lateFrom: 3 } },
  crowd_fighter: { icon: 'crowd', tier: 'uncommon', name: 'Crowd Fighter', desc: 'Better the more of them there are: +1 to hit with four enemies still up, +2 with five or more. Against the last one standing, −1.', effects: { crowdEach: 1, crowdFrom: 3, crowdMax: 2, lastHit: -1 } },
  plate_reader: { icon: 'plate', tier: 'uncommon', name: 'Plate Reader', desc: 'Knows where armour gives: against an enemy that came into the fight wearing plates, they hit as if their gun were one damage point heavier: 3 HP more on a plain hit (enough to get through a plate), 6 on a strong one. Against an enemy with no plates, −1 to hit.', effects: { plateDmg: 1, softHit: -1 } },
  greedy: { icon: 'coin', tier: 'common', name: 'Greedy', desc: 'Morale tied to pay; buyout offers tempt them more.', effects: { buyoutChance: 1.5 } },
};
