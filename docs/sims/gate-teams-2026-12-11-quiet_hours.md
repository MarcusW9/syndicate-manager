# Fights with the roster at each job's gate (2026-12-11-quiet_hours)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-quiet_hours quiet_hours`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| quiet_hours | 14 | steady | best of roster | 400 | 24% | 24% | 76% | 0% | 0.00 | 0.73 | 0.0% |
| quiet_hours | 14 | steady | first 3 | 400 | 3% | 3% | 97% | 0% | 0.00 | 0.55 | 0.0% |
| quiet_hours | 14 | committed | best of roster | 400 | 46% | 46% | 54% | 0% | 0.00 | 1.85 | 4.5% |
| quiet_hours | 14 | committed | first 3 | 400 | 14% | 14% | 86% | 0% | 0.00 | 2.52 | 7.0% |

## Against the declared targets (best team)

- quiet_hours: a death in 4.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | steady | no build | 400 | 24% | 0% | 0.73 | 0.0% | - | - | 6.4 |
| quiet_hours | steady | **built** | 400 | 40% | 0% | 0.57 | 0.0% | 79% (2.9) | 0.63 / 3.64 | 6.8 |
| quiet_hours | committed | no build | 400 | 46% | 0% | 1.85 | 4.5% | - | - | 9.3 |
| quiet_hours | committed | **built** | 400 | 68% | 0% | 1.21 | 3.8% | 93% (3.0) | 0.92 / 5.36 | 9.1 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | no build | 400 | 5% | 0% | 0.82 | 0.0% | - | - | 5.8 |
| quiet_hours | **built** | 400 | 14% | 0% | 0.75 | 0.0% | 92% (2.5) | 0.05 / 2.63 | 6.4 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
