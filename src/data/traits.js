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
  greedy: { icon: 'coin', tier: 'common', name: 'Greedy', desc: 'Morale tied to pay; buyout offers tempt them more.', effects: { buyoutChance: 1.5 } },
};
