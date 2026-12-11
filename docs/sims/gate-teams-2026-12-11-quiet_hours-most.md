# Fights with the roster at each job's gate (2026-12-11-quiet_hours-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-quiet_hours-most quiet_hours --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| quiet_hours | 14 | steady | best of roster | 400 | 17% | 17% | 83% | 0% | 0.00 | 0.82 | 0.0% |
| quiet_hours | 14 | steady | first 3 | 400 | 2% | 2% | 98% | 0% | 0.00 | 0.56 | 0.0% |
| quiet_hours | 14 | committed | best of roster | 400 | 43% | 43% | 57% | 0% | 0.00 | 1.97 | 3.8% |
| quiet_hours | 14 | committed | first 3 | 400 | 8% | 8% | 92% | 0% | 0.00 | 2.63 | 4.5% |

## Against the declared targets (best team)

- quiet_hours: a death in 3.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | steady | no build | 400 | 17% | 0% | 0.82 | 0.0% | - | - | 6.0 |
| quiet_hours | steady | **built** | 400 | 37% | 0% | 0.63 | 0.0% | 78% (2.9) | 0.60 / 3.41 | 6.6 |
| quiet_hours | committed | no build | 400 | 43% | 0% | 1.97 | 3.8% | - | - | 9.0 |
| quiet_hours | committed | **built** | 400 | 63% | 0% | 1.36 | 4.3% | 93% (3.0) | 0.92 / 5.14 | 8.9 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | no build | 400 | 3% | 0% | 0.87 | 0.0% | - | - | 5.6 |
| quiet_hours | **built** | 400 | 9% | 0% | 0.79 | 0.0% | 93% (2.5) | 0.03 / 2.30 | 6.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
