# Fights with the roster at each job's gate (2026-12-03-ranges-the_last_collection-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-ranges-the_last_collection-most the_last_collection --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 36 | 3/4 | 14 | 7 / 9 / 12 | 8 / 10 / 11 | 6 / 8 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | 16 | steady | best of roster | 400 | 92% | 99% | 2% | 4% | 0.13 | 0.21 | 0.0% |
| the_last_collection | 16 | steady | first 4 | 400 | 28% | 77% | 23% | 35% | 1.00 | 1.60 | 0.0% |
| the_last_collection | 16 | committed | best of roster | 400 | 93% | 100% | 0% | 7% | 0.17 | 0.23 | 1.0% |
| the_last_collection | 16 | committed | first 4 | 400 | 49% | 100% | 0% | 50% | 1.33 | 1.94 | 16.0% |

## Against the declared targets (best team)

- the_last_collection: left behind 4% on steady (within 15%)
- the_last_collection: a death in 1.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | steady | no build | 400 | 92% | 4% | 0.21 | 0.0% | - | - | 5.1 |
| the_last_collection | steady | **built** | 400 | 98% | 1% | 0.03 | 0.0% | 100% (1.0) | 0.38 / 3.47 | 5.0 |
| the_last_collection | committed | no build | 400 | 93% | 7% | 0.23 | 1.0% | - | - | 5.2 |
| the_last_collection | committed | **built** | 400 | 100% | 1% | 0.02 | 0.0% | 100% (1.0) | 0.36 / 3.48 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | no build | 400 | 87% | 3% | 0.25 | 0.0% | - | - | 4.9 |
| the_last_collection | **built** | 400 | 91% | 3% | 0.17 | 0.0% | 100% (1.0) | 0.08 / 4.53 | 5.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
