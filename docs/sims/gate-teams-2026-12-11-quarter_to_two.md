# Fights with the roster at each job's gate (2026-12-11-quarter_to_two)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-quarter_to_two quarter_to_two`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 5 / 8 / 10 | 7 / 9 / 11 | 6 / 6 / 8 |
| 60 | 28 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 39 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quarter_to_two | 11 | steady | best of roster | 400 | 98% | 100% | 1% | 0% | 0.00 | 0.03 | 0.0% |
| quarter_to_two | 11 | steady | first 3 | 400 | 93% | 100% | 0% | 2% | 0.06 | 0.14 | 0.0% |
| quarter_to_two | 11 | committed | best of roster | 400 | 100% | 100% | 0% | 0% | 0.00 | 0.02 | 0.0% |
| quarter_to_two | 11 | committed | first 3 | 400 | 98% | 100% | 0% | 2% | 0.04 | 0.12 | 0.5% |

## Against the declared targets (best team)

- quarter_to_two: left behind 0% on steady (within 15%)
- quarter_to_two: a death in 0.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quarter_to_two | steady | no build | 400 | 98% | 0% | 0.03 | 0.0% | - | - | 4.4 |
| quarter_to_two | steady | **built** | 400 | 98% | 0% | 0.01 | 0.0% | 60% (2.8) | 0.38 / 2.13 | 4.3 |
| quarter_to_two | committed | no build | 400 | 100% | 0% | 0.02 | 0.0% | - | - | 4.4 |
| quarter_to_two | committed | **built** | 400 | 100% | 0% | 0.01 | 0.0% | 63% (2.8) | 0.40 / 2.15 | 4.3 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quarter_to_two | no build | 400 | 67% | 11% | 0.49 | 0.0% | - | - | 4.9 |
| quarter_to_two | **built** | 400 | 82% | 4% | 0.36 | 0.0% | 100% (1.0) | 0.01 / 2.75 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
