# Fights with the roster at each job's gate (2026-12-03-before-the_wrong_fare)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-before-the_wrong_fare the_wrong_fare`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| the_wrong_fare | 14 | steady | best of roster | 400 | 10% | 10% | 90% | 0% | 0.00 | 0.95 | 0.0% |
| the_wrong_fare | 14 | steady | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 1.19 | 0.0% |
| the_wrong_fare | 14 | committed | best of roster | 400 | 36% | 36% | 64% | 0% | 0.00 | 2.77 | 4.5% |
| the_wrong_fare | 14 | committed | first 4 | 400 | 1% | 1% | 100% | 0% | 0.00 | 2.83 | 2.5% |

## Against the declared targets (best team)

- the_wrong_fare: a death in 4.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_wrong_fare | steady | no build | 400 | 10% | 0% | 0.95 | 0.0% | - | - | 6.0 |
| the_wrong_fare | steady | **built** | 400 | 43% | 0% | 0.61 | 0.0% | 71% (2.2) | 1.02 / 5.32 | 7.2 |
| the_wrong_fare | committed | no build | 400 | 36% | 0% | 2.77 | 4.5% | - | - | 9.6 |
| the_wrong_fare | committed | **built** | 400 | 67% | 0% | 1.63 | 2.5% | 75% (2.3) | 1.26 / 7.10 | 9.2 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the_wrong_fare | no build | 400 | 7% | 0% | 0.96 | 0.0% | - | - | 6.3 |
| the_wrong_fare | **built** | 400 | 19% | 0% | 0.82 | 0.0% | 74% (2.3) | 0.26 / 4.97 | 7.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
