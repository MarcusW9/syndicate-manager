# Fights with the roster at each job's gate (2026-12-11-kidnap)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-kidnap kidnap`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 6 / 8 / 11 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 26 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 33 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | 16 | steady | best of roster | 400 | 80% | 90% | 10% | 3% | 0.07 | 0.36 | 0.0% |
| kidnap | 16 | steady | first 4 | 400 | 29% | 71% | 30% | 24% | 0.71 | 1.23 | 0.0% |
| kidnap | 16 | committed | best of roster | 400 | 96% | 100% | 0% | 4% | 0.09 | 0.39 | 2.5% |
| kidnap | 16 | committed | first 4 | 400 | 57% | 100% | 0% | 42% | 1.17 | 1.79 | 15.3% |

## Against the declared targets (best team)

- kidnap: left behind 3% on steady (within 15%)
- kidnap: a death in 2.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | steady | no build | 400 | 80% | 3% | 0.36 | 0.0% | - | - | 4.8 |
| kidnap | steady | **built** | 400 | 84% | 0% | 0.13 | 0.0% | 75% (1.0) | 0.66 / 3.16 | 4.7 |
| kidnap | committed | no build | 400 | 96% | 4% | 0.39 | 2.5% | - | - | 5.1 |
| kidnap | committed | **built** | 400 | 98% | 2% | 0.20 | 0.8% | 75% (1.0) | 0.71 / 3.31 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | no build | 400 | 78% | 4% | 0.46 | 0.0% | - | - | 4.7 |
| kidnap | **built** | 400 | 86% | 3% | 0.35 | 0.0% | 75% (1.0) | 0.07 / 3.33 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
