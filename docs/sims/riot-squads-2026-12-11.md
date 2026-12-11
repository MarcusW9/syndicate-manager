# Riot squads at Kidnap and Low Water (2026-12-11)

Owner: "Do option 2, riot squads at Kidnap and Low Water", after measuring how rarely a riot officer is met (16 busy hands-off years:
riot officers in about 1 fight in 8-10 years, both at Impounded). A wave's kind may now name a squad (`riot`: a riot officer, then the rest
of the count in patrol officers, the same round; `core/fight.js resolveWaves`).

- Kidnap: `kind: ['riot', 'police']`, two arrivals on round 4-6: a riot officer and an officer in about half the offers (172 of 300).
- Low Water: `kind: ['riot', 'police', 'policeDrone']`, two on round 3-4: a riot-led pair in about a third (91 of 300).

`node scripts/sim-gate-teams.mjs 4 100 <label> <job> [--waves-at=most]`, best team, before (current main, the same day) and after.
The hard end takes the list's first kind, so after the change it is always the riot squad.

| Job | Waves | Steady: someone left behind | Steady: job done | Committed: a death |
| --- | --- | --- | --- | --- |
| Kidnap | as drawn, before | 6% | 95% | 2.8% |
| Kidnap | as drawn, after | 5% | 96% | 1.8% |
| Kidnap | hard end, before (two officers) | 8% | 95% | 3.8% |
| Kidnap | hard end, after (riot squad) | 10% | 96% | 3.0% |
| Low Water | as drawn, before | 10% | 96% | 5.5% |
| Low Water | as drawn, after | 6% | 95% | 1.3% |
| Low Water | hard end, before (two officers) | 14% | 96% | 5.8% |
| Low Water | hard end, after (riot squad) | 8% | 95% | 3.8% |

Every row holds the bars (left behind at most 15% on steady, a death at most 10% on committed). The riot squad is no harder than two
patrol officers here, and at Low Water easier: the riot officer pushes in on the flank behind a plate instead of aiming, and in a hold
for the van a body in the open is one the crew can put down. (At a hall raid, held alone, the same officer was harder: nobody else to
cover the flank; `raids-2026-12-11.md`.) Reports: `gate-teams-2026-12-11-{kidnap,low_water}-{before-riot,riot}{,-most}.md`.
