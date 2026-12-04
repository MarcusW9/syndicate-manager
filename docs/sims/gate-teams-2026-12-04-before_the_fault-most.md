# Fights with the roster at each job's gate (2026-12-04-before_the_fault-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-before_the_fault-most before_the_fault --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| before_the_fault | 16 | steady | best of roster | 400 | 85% | 98% | 2% | 12% | 0.37 | 0.59 | 0.0% |
| before_the_fault | 16 | steady | first 4 | 400 | 19% | 79% | 21% | 53% | 1.54 | 2.23 | 0.0% |
| before_the_fault | 16 | committed | best of roster | 400 | 88% | 100% | 0% | 12% | 0.28 | 0.43 | 3.8% |
| before_the_fault | 16 | committed | first 4 | 400 | 28% | 100% | 0% | 71% | 2.08 | 2.77 | 22.5% |

## Against the declared targets (best team)

- before_the_fault: left behind 12% on steady (within 15%)
- before_the_fault: a death in 3.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before_the_fault | steady | no build | 400 | 85% | 12% | 0.59 | 0.0% | - | - | 5.4 |
| before_the_fault | steady | **built** | 400 | 98% | 1% | 0.05 | 0.0% | 100% (1.0) | 0.51 / 3.98 | 5.0 |
| before_the_fault | committed | no build | 400 | 88% | 12% | 0.43 | 3.8% | - | - | 5.3 |
| before_the_fault | committed | **built** | 400 | 99% | 1% | 0.06 | 0.5% | 100% (1.0) | 0.53 / 4.02 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before_the_fault | no build | 400 | 78% | 10% | 0.61 | 0.0% | - | - | 5.1 |
| before_the_fault | **built** | 400 | 91% | 4% | 0.27 | 0.0% | 100% (1.0) | 0.09 / 4.62 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
