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
  grenadier: { icon: 'grenade', tier: 'rare', name: 'Grenadier', desc: 'Their grenades go off twice: a Frag Grenade blasts the group a second time, and a Frost Grenade\'s second burst freezes the group it chilled (not a boss). Does nothing until they learn a grenade.', effects: { doubleBurst: true } },
  greedy: { icon: 'coin', tier: 'common', name: 'Greedy', desc: 'Morale tied to pay; buyout offers tempt them more.', effects: { buyoutChance: 1.5 } },
};
