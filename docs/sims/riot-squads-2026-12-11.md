# Riot squads at Kidnap and Low Water (2026-12-11)

Owner: "Do option 2, riot squads at Kidnap and Low Water", after measuring how rarely a riot officer is met (16 busy hands-off years:
riot officers in about 1 fight in 8-10 years, both at Impounded); then "Make the riot squad three strong". A wave's kind may name a
squad (`riot`: a riot officer, then patrol officers, the same round; `core/fight.js resolveWaves`), and the riot squad comes three
strong whatever the wave's count (`OPPOSITION.riot.waveCount`).

- Kidnap: `kind: ['riot', 'police']` on round 4-6: the riot squad (three) in about half the offers, else two patrol officers.
- Low Water: `kind: ['riot', 'police', 'policeDrone']` on round 3-4: the riot squad in about a third, else two officers or two spotters;
  with the squad three strong, its reinforcements are off (`maxExtraEnemies` 1 to 0): the wave comes in place of them.

`node scripts/sim-gate-teams.mjs 4 100 <label> <job> [--waves-at=most]`, best team, before (current main, the same day) and after.
The hard end takes the list's first kind, so after the change it is always the riot squad.

| Job | Waves | Steady: someone left behind | Steady: job done | Committed: a death |
| --- | --- | --- | --- | --- |
| Kidnap | as drawn, before | 6% | 95% | 2.8% |
| Kidnap | as drawn, after | 6% | 90% | 2.8% |
| Kidnap | hard end, before (two officers) | 8% | 95% | 3.8% |
| Kidnap | hard end, after (the riot squad) | 14% | 90% | 5.5% |
| Low Water | as drawn, before | 10% | 96% | 5.5% |
| Low Water | as drawn, after | 5% | 96% | 1.8% |
| Low Water | hard end, before (two officers) | 14% | 96% | 5.8% |
| Low Water | hard end, after (the riot squad) | 11% | 96% | 4.8% |

Every row holds the bars (left behind at most 15% on steady, a death at most 10% on committed). On the way:

- A riot squad of two (a riot officer and one officer, the first version) was no harder than two patrol officers, and at Low Water easier
  (hard end 8% left behind): the riot officer pushes in on the flank behind his plate instead of aiming, and in a hold for the van a body
  in the open can be put down.
- Three strong, Low Water's hard end left someone behind in 16% (over the bar) with one reinforcement allowed. Tried: the wave a round
  later (round 4-5: 9%, a death 3.3%, as drawn 4%) and no reinforcements (11%, 4.8%, as drawn 5%). Kept the second: nearer the job as it
  was, and the same rule as Data Scrub and Quiet Hours (the authored wave in place of the alarm's).

Reports: `gate-teams-2026-12-11-{kidnap,low_water}-{before-riot,riot}{,-most}.md`.
