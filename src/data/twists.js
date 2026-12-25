// Twists: hidden extra crises that can turn up on any job (about 1 in 4).
// The job board usually hints at them ("intel unreliable"), but the hint
// is sometimes wrong. Same rules as every crisis: always an exit.

/** @type {import('../core/types.js').Crisis[]} */
export const TWISTS = [
  {
    id: 'twist_more_guards',
    situations: ['fight', 'entry'],
    // Renamed from "The client lied" (2026-11-20): clients come back, and nothing here proves a lie.
    // `early`: found at the door, so the crew pulls out before they are deep in (core/mission.js).
    // `abortWord`: what the client says afterwards, in the report (core/mission.js finish).
    name: 'More security than briefed',
    early: true,
    abortWord: '{client} admits the headcount was theirs to get right, and sends half the fee for the wasted night.',
    text: 'There are twice as much security as the brief said. Somebody\'s information was out of date, or somebody kept it back.',
    choices: [
      { id: 'adapt', label: 'Slow down and work around them', kind: 'adapt', stat: 'stealth', difficulty: 12, cost: { payCut: 0.1 },
        success: 'It takes twice as long, but nobody sees you.', failure: 'Someone from security rounds the corner at the wrong moment.', failureInjury: 'light', failureCost: { heat: 1 },
        report: { success: 'The crew slowed down and worked around the extra security without being seen. The longer route cost part of the payment. Pay -10%.', failure: 'The crew tried to work around the extra security, but one of them rounded a corner at the wrong moment. Someone was hurt. Pay -10%, heat +1.' } },
      { id: 'push', label: 'Push on as planned', kind: 'push', stat: 'combat', difficulty: 14,
        success: 'Fast and violent, and it works.', failure: 'You walk straight into them.', failureInjury: 'serious',
        report: { success: 'The crew hit the extra security before they could organise. It was fast, violent and enough to keep the job moving.', failure: 'The crew pushed ahead as originally planned and walked directly into the extra security. Someone was badly hurt.' } },
      // Breaching charges (the stat line's slice 4): only a crew carrying them can take this (core/mission.js canTake).
      { id: 'blow', label: '{op} blows a side door and goes in another way', kind: 'push', stat: 'demolitions', difficulty: 10,
        success: 'One flat crack and a new way in. Security runs to the old one.', failure: 'The door holds, and security now knows which wall you are behind.', failureInjury: 'none', failureCost: { heat: 1, payCut: 0.2 },
        report: { success: 'The crew blew a side door and went in another way while the extra security ran to the noise.', failure: 'The crew\'s charge failed to open a side door and showed security where they were. Pay -20%, heat +1.' } },
      { id: 'abort', label: 'Abort: this isn\'t the job you were sold', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.5 },
        success: 'You walk away. The client can explain themselves, and pay for the night.', failure: '', failureInjury: 'none',
        report: { success: 'The crew found twice as much security as the brief had described and walked away at the door. The client owed them for the bad count, and paid half.' } },
    ],
  },
  {
    id: 'twist_double_cross', // old id kept so saves with this twist on a job need no migration
    situations: ['threat', 'fight'],
    // Was "Double-cross" (the client's own people at the handover); changed 2026-11-23: clients come
    // back, and nothing followed a betrayal. {ambushers} is the gang the job hurts (its `against`,
    // data/gangs.js `who`), or "a few street toughs" on a job against no gang (core/mission.js fill).
    name: 'Ambush at the drop',
    abortWord: '{client} hears the goods were taken on the way to the handover, and doesn\'t blame the crew.',
    text: '{ambushers} are waiting on the way to the handover. Word of the job got out, and they want what the crew is carrying. Hands are already inside jackets.',
    choices: [
      { id: 'talk', label: '{face} tells them who they\'re dealing with', kind: 'adapt', stat: 'social', difficulty: 13,
        success: 'A calm voice and a long stare. They decide the goods aren\'t worth it.', failure: 'They laugh. Then the shoving starts.', failureInjury: 'light', failureCost: { payCut: 0.5 },
        report: { success: '{ambushers} were waiting on the way to the handover. {face} told them who they were dealing with, and after a long stare they stepped aside.', failure: '{ambushers} were waiting on the way to the handover and laughed at {face}\'s warning. It became a fight, someone was hurt, and half the goods were lost. Pay -50%.' } },
      { id: 'force', label: '{muscle} makes the first move', kind: 'push', stat: 'combat', difficulty: 13, cost: { heat: 1 },
        success: 'Over in seconds. The crew walks on to the handover with the goods.', failure: 'They were ready for it.', failureInjury: 'serious',
        report: { success: '{ambushers} were waiting on the way to the handover. {muscle} moved before they could draw, and the crew delivered the goods. Heat +1.', failure: '{ambushers} were waiting on the way to the handover. {muscle} made the first move, but they were ready, and someone was badly hurt. Heat +1.' } },
      { id: 'abort', label: 'Abort: drop the goods and go', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
        success: 'You set the bag down and back away. Nobody follows.', failure: '', failureInjury: 'none',
        report: { success: '{ambushers} were waiting on the way to the handover. The crew dropped the goods rather than risk a fight and walked away safely, with no payment.' } },
    ],
  },
  {
    id: 'twist_tipoff',
    situations: ['police', 'law', 'escape'],
    // Was "Police tip-off" (unmarked police cars everywhere); 2026-11-24: Glass Heights has no police and
    // the Basin's gates are the Racing Association's, so {law} names whoever holds the street in the
    // job's district (data/districts.js `law`; core/mission.js fill).
    name: 'Tip-off',
    text: '{law} at both ends of the street, waiting. Somebody tipped them off about this job.',
    choices: [
      { id: 'slip', label: 'Slip out through the back lanes', kind: 'push', stat: 'stealth', difficulty: 12, cost: { payCut: 0.2 },
        success: 'Through a laundry, over a wall, and away. You lose a little of the take on the way.', failure: 'One of them sees you go over the wall.', failureInjury: 'light', failureCost: { heat: 2 },
        report: { success: 'The crew slipped past {law} through a laundry and over a back wall. Part of the take was lost on the way. Pay -20%.', failure: '{law} spotted the crew climbing over the back wall. Someone was hurt during the escape. Pay -20%, heat +2.' } },
      { id: 'drive', label: '{driver} drives through the cordon', kind: 'push', stat: 'piloting', difficulty: 14, cost: { heat: 2 },
        success: 'Lights behind you for six streets, then nothing.', failure: 'A patrol car clips the van.', failureInjury: 'serious',
        report: { success: '{driver} broke through the cordon and carried the pursuit for six streets before the lights fell away. Heat +2.', failure: 'A patrol car clipped the van as {driver} tried to break through the cordon. Someone was badly hurt. Heat +2.' } },
      { id: 'wall', label: '{op} blows through the wall into the next building', kind: 'push', stat: 'demolitions', difficulty: 11,
        success: 'Through a noodle shop\'s storeroom and out on the next street, while {law} watch the wrong door.', failure: 'The wall is thicker than it looked. {law} come to see what the bang was.', failureInjury: 'none', failureCost: { heat: 2 },
        report: { success: 'The crew blew through a wall into a noodle shop\'s storeroom and left by the next street while {law} watched the front.', failure: 'The crew\'s charge failed to breach the wall and brought {law} running. Heat +2.' } },
      { id: 'abort', label: 'Abort: dump everything and walk out separately', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
        success: 'You drop the goods in a drain and stroll past them one by one.', failure: '', failureInjury: 'none',
        report: { success: 'The crew dropped the goods into a drain, separated and walked past {law} one at a time. The job was abandoned.' } },
    ],
  },
  {
    id: 'twist_rival_crew',
    situations: ['threat', 'fight'],
    name: 'Rival crew',
    // Another tong's people, after the same job (C2, 2026-11-08; core/rivals.js rivalForJob). {rivalTong}
    // and {rival} are a real tong and one of its runners, chosen for this run; with no rivals in the
    // save they read "another crew" and "one of their people". Competitors, not enemies.
    text: '{rivalTong} is here for the same job, with {rival} out in front, masks down and as surprised as you are.',
    choices: [
      { id: 'deal', label: '{face} offers to split it', kind: 'adapt', stat: 'social', difficulty: 11, cost: { payCut: 0.4 },
        success: 'Half each, and a nod. {rivalTong} will say the crew was reasonable.', failure: '{rivalTong} wants the whole job, and a shove in the doorway makes the point.', failureInjury: 'light', failureCost: { payCut: 0.3 },
        report: { success: '{face} negotiated a split with {rivalTong} before either crew made a worse decision. They took separate shares and left with a nod. Pay -40%.', failure: '{rivalTong} rejected {face}\'s offer to share. A shove in the doorway hurt someone, and most of the payment was lost. Pay -70%.' } },
      { id: 'race', label: 'Race them to it', kind: 'push', stat: 'cool', difficulty: 13,
        success: 'You get there first, and {rivalTong} backs off.', failure: 'You reach the same doorway at once. It turns into a brawl.', failureInjury: 'serious',
        report: { success: 'The crew reached the objective first. {rivalTong} stopped short, reconsidered and backed off.', failure: 'Both crews reached the same doorway at once. The collision became a brawl, and someone was badly hurt.' } },
      // No trust cost (2026-11-24): aborting on a twist is never held against the crew (2026-10-23).
      { id: 'abort', label: 'Abort: let them have it', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
        success: 'You leave it to {rivalTong}. Nobody gets shot tonight.', failure: '', failureInjury: 'none',
        report: { success: 'The crew left the objective to {rivalTong} and withdrew before anyone opened fire. Nobody was paid, but everyone came home.' } },
    ],
  },
  {
    id: 'twist_bonus',
    situations: [],
    name: 'Unexpected score',
    // Break-ins only (2026-11-24): a safe to take is wrong on a favour for Doc Siu or Mrs. Ip.
    // core/jobs.js addOffer offers it only on a job marked `breakIn`.
    breakInOnly: true,
    text: 'Something the client didn\'t mention: a safe, an unlocked office, a second crate. Nobody would know if you took it.',
    choices: [
      { id: 'take', label: 'Take it', kind: 'push', stat: 'stealth', difficulty: 12, successCost: { payCut: -0.5 },
        success: 'It comes with you.', failure: 'It was alarmed.', failureInjury: 'light', failureCost: { heat: 2 },
        report: { success: 'The crew took the unexpected extra score and carried it out with the original objective. Pay +50%.', failure: 'The unexpected score was alarmed. Someone was hurt getting clear. Heat +2.' } },
      { id: 'leave', label: 'Leave it: stick to the job', kind: 'adapt', stat: 'cool', sure: true, difficulty: 0,
        success: 'Discipline. The client will hear you played it straight.', failure: '', failureInjury: 'none',
        report: { success: 'The crew left the unexpected score untouched and completed the job they had been hired to do.' } },
      { id: 'abort', label: 'Abort: this smells like a trap', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
        success: 'You leave everything, including the job.', failure: '', failureInjury: 'none',
        report: { success: 'The crew decided the unexpected score looked like a trap and left everything behind, including the original job.' } },
    ],
  },
];
