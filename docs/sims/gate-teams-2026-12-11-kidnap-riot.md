# Fights with the roster at each job's gate (2026-12-11-kidnap-riot)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-kidnap-riot kidnap`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 10% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 4 | 4/4 | 7 | 4 / 8 / 10 | 6 / 8 / 10 | 5 / 6 / 8 |
| 15 | 5 | 4/4 | 8 | 4 / 8 / 11 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 13 | 4/4 | 10 | 6 / 8 / 11 | 8 / 9 / 10 | 5 / 6 / 8 |
| 60 | 37 | 4/4 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 7 / 8 |
| 80 | 49 | 4/4 | 14 | 6 / 8 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | 16 | steady | best of roster | 400 | 82% | 90% | 10% | 6% | 0.14 | 0.46 | 0.0% |
| kidnap | 16 | steady | first 4 | 400 | 40% | 81% | 19% | 32% | 0.96 | 1.53 | 0.0% |
| kidnap | 16 | committed | best of roster | 400 | 92% | 100% | 0% | 7% | 0.16 | 0.42 | 2.8% |
| kidnap | 16 | committed | first 4 | 400 | 52% | 100% | 0% | 47% | 1.33 | 1.73 | 14.5% |

## Against the declared targets (best team)

- kidnap: left behind 6% on steady (within 15%)
- kidnap: a death in 2.8% on committed (within 10%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | steady | no build | 400 | 82% | 6% | 0.46 | 0.0% | - | - | 4.9 |
| kidnap | steady | **built** | 400 | 89% | 1% | 0.14 | 0.0% | 100% (1.0) | 0.84 / 3.27 | 4.7 |
| kidnap | committed | no build | 400 | 92% | 7% | 0.42 | 2.8% | - | - | 5.1 |
| kidnap | committed | **built** | 400 | 99% | 1% | 0.14 | 0.8% | 100% (1.0) | 0.84 / 3.35 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | no build | 400 | 77% | 5% | 0.44 | 0.0% | - | - | 4.6 |
| kidnap | **built** | 400 | 85% | 5% | 0.36 | 0.0% | 100% (1.0) | 0.06 / 3.60 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
