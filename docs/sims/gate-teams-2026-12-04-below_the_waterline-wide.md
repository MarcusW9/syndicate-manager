# Fights with the roster at each job's gate (2026-12-04-below_the_waterline-wide)

`node scripts/sim-gate-teams.mjs 8 100 2026-12-04-below_the_waterline-wide below_the_waterline`. Real fight code. 8 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 8/8 | 7 | 6 / 8 / 10 | 7 / 9 / 9 | 5 / 6 / 8 |
| 15 | 5 | 8/8 | 8 | 5 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 8/8 | 10 | 6 / 9 / 11 | 7 / 9 / 10 | 5 / 6 / 9 |
| 60 | 28 | 8/8 | 14 | 6 / 9 / 11 | 7 / 9 / 11 | 5 / 6 / 9 |
| 80 | 39 | 8/8 | 14 | 7 / 9 / 11 | 8 / 9 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| below_the_waterline | 16 | steady | best of roster | 800 | 14% | 14% | 86% | 0% | 0.00 | 0.89 | 0.0% |
| below_the_waterline | 16 | steady | first 4 | 800 | 0% | 0% | 100% | 0% | 0.00 | 0.96 | 0.0% |
| below_the_waterline | 16 | committed | best of roster | 800 | 37% | 37% | 63% | 0% | 0.00 | 2.83 | 5.9% |
| below_the_waterline | 16 | committed | first 4 | 800 | 1% | 1% | 100% | 0% | 0.00 | 3.70 | 6.6% |

## Against the declared targets (best team)

- below_the_waterline: a death in 5.9% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| below_the_waterline | steady | no build | 800 | 14% | 0% | 0.89 | 0.0% | - | - | 5.9 |
| below_the_waterline | steady | **built** | 800 | 50% | 0% | 0.52 | 0.0% | 94% (1.8) | 1.26 / 5.01 | 6.6 |
| below_the_waterline | committed | no build | 800 | 37% | 0% | 2.83 | 5.9% | - | - | 9.2 |
| below_the_waterline | committed | **built** | 800 | 84% | 0% | 1.09 | 3.3% | 100% (2.0) | 1.57 / 6.38 | 8.4 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| below_the_waterline | no build | 800 | 17% | 0% | 0.85 | 0.0% | - | - | 6.2 |
| below_the_waterline | **built** | 800 | 35% | 0% | 0.66 | 0.0% | 98% (1.9) | 0.19 / 5.78 | 6.4 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
