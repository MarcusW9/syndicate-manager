# Fights with the roster at each job's gate (2026-12-03-before-the_last_collection)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-before-the_last_collection the_last_collection`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 42 | 4/4 | 14 | 7 / 9 / 12 | 8 / 10 / 11 | 6 / 7 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | 16 | steady | best of roster | 400 | 94% | 98% | 2% | 2% | 0.07 | 0.17 | 0.0% |
| the_last_collection | 16 | steady | first 4 | 400 | 34% | 77% | 23% | 26% | 0.74 | 1.28 | 0.0% |
| the_last_collection | 16 | committed | best of roster | 400 | 96% | 100% | 0% | 5% | 0.14 | 0.19 | 1.5% |
| the_last_collection | 16 | committed | first 4 | 400 | 53% | 100% | 0% | 46% | 1.16 | 1.74 | 14.5% |

## Against the declared targets (best team)

- the_last_collection: left behind 2% on steady (within 15%)
- the_last_collection: a death in 1.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | steady | no build | 400 | 94% | 2% | 0.17 | 0.0% | - | - | 5.0 |
| the_last_collection | steady | **built** | 400 | 98% | 0% | 0.01 | 0.0% | 100% (1.0) | 0.38 / 3.46 | 5.0 |
| the_last_collection | committed | no build | 400 | 96% | 5% | 0.19 | 1.5% | - | - | 5.1 |
| the_last_collection | committed | **built** | 400 | 100% | 0% | 0.01 | 0.0% | 100% (1.0) | 0.37 / 3.49 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_last_collection | no build | 400 | 88% | 2% | 0.19 | 0.0% | - | - | 4.8 |
| the_last_collection | **built** | 400 | 93% | 0% | 0.09 | 0.0% | 100% (1.0) | 0.08 / 4.46 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
