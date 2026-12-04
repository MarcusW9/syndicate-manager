# Fights with the roster at each job's gate (2026-12-04-before_the_fault)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-before_the_fault before_the_fault`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 39 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before_the_fault | 16 | steady | best of roster | 400 | 90% | 98% | 2% | 7% | 0.21 | 0.38 | 0.0% |
| before_the_fault | 16 | steady | first 4 | 400 | 24% | 79% | 21% | 44% | 1.29 | 1.88 | 0.0% |
| before_the_fault | 16 | committed | best of roster | 400 | 92% | 100% | 0% | 8% | 0.20 | 0.29 | 2.5% |
| before_the_fault | 16 | committed | first 4 | 400 | 40% | 100% | 0% | 59% | 1.66 | 2.33 | 19.3% |

## Against the declared targets (best team)

- before_the_fault: left behind 7% on steady (within 15%)
- before_the_fault: a death in 2.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before_the_fault | steady | no build | 400 | 90% | 7% | 0.38 | 0.0% | - | - | 5.3 |
| before_the_fault | steady | **built** | 400 | 98% | 0% | 0.03 | 0.0% | 100% (1.0) | 0.44 / 3.73 | 5.0 |
| before_the_fault | committed | no build | 400 | 92% | 8% | 0.29 | 2.5% | - | - | 5.2 |
| before_the_fault | committed | **built** | 400 | 99% | 1% | 0.04 | 0.5% | 100% (1.0) | 0.48 / 3.81 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before_the_fault | no build | 400 | 79% | 9% | 0.52 | 0.0% | - | - | 5.0 |
| before_the_fault | **built** | 400 | 91% | 3% | 0.21 | 0.0% | 100% (1.0) | 0.08 / 4.55 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
