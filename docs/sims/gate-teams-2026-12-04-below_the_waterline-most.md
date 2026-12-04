# Fights with the roster at each job's gate (2026-12-04-below_the_waterline-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-below_the_waterline-most below_the_waterline --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| below_the_waterline | 16 | steady | best of roster | 400 | 17% | 17% | 84% | 0% | 0.00 | 0.86 | 0.0% |
| below_the_waterline | 16 | steady | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 0.88 | 0.0% |
| below_the_waterline | 16 | committed | best of roster | 400 | 39% | 39% | 61% | 0% | 0.00 | 2.76 | 6.8% |
| below_the_waterline | 16 | committed | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 3.54 | 3.3% |

## Against the declared targets (best team)

- below_the_waterline: a death in 6.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| below_the_waterline | steady | no build | 400 | 17% | 0% | 0.86 | 0.0% | - | - | 5.6 |
| below_the_waterline | steady | **built** | 400 | 68% | 0% | 0.32 | 0.0% | 100% (1.0) | 1.66 / 5.95 | 6.5 |
| below_the_waterline | committed | no build | 400 | 39% | 0% | 2.76 | 6.8% | - | - | 8.8 |
| below_the_waterline | committed | **built** | 400 | 95% | 0% | 0.66 | 4.5% | 100% (1.0) | 1.85 / 6.89 | 7.7 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| below_the_waterline | no build | 400 | 17% | 0% | 0.83 | 0.0% | - | - | 5.8 |
| below_the_waterline | **built** | 400 | 44% | 0% | 0.57 | 0.0% | 100% (1.0) | 0.25 / 6.29 | 6.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
