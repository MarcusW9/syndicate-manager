# Fights with the roster at each job's gate (2026-12-11-data_scrub-base)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-data_scrub-base data_scrub`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 6 / 8 / 10 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 28 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 42 | 4/4 | 14 | 6 / 9 / 12 | 8 / 11 / 12 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_scrub | 11 | steady | best of roster | 400 | 54% | 54% | 46% | 0% | 0.00 | 0.43 | 0.0% |
| data_scrub | 11 | steady | first 2 | 400 | 29% | 29% | 71% | 0% | 0.00 | 0.64 | 0.0% |
| data_scrub | 11 | committed | best of roster | 400 | 66% | 66% | 34% | 0% | 0.00 | 0.74 | 1.5% |
| data_scrub | 11 | committed | first 2 | 400 | 45% | 45% | 55% | 0% | 0.00 | 1.17 | 2.8% |

## Against the declared targets (best team)

- data_scrub: a death in 1.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_scrub | steady | no build | 400 | 54% | 0% | 0.43 | 0.0% | - | - | 8.8 |
| data_scrub | steady | **built** | 400 | 77% | 0% | 0.21 | 0.0% | 93% (4.9) | 0.93 / 3.31 | 8.0 |
| data_scrub | committed | no build | 400 | 66% | 0% | 0.74 | 1.5% | - | - | 9.9 |
| data_scrub | committed | **built** | 400 | 86% | 0% | 0.34 | 0.8% | 96% (4.9) | 1.00 / 3.64 | 8.6 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_scrub | no build | 400 | 0% | 0% | 0.83 | 0.0% | - | - | 4.8 |
| data_scrub | **built** | 400 | 1% | 0% | 0.83 | 0.0% | 65% (3.8) | 0.14 / 0.76 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
