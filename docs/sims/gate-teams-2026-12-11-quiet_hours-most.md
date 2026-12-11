# Fights with the roster at each job's gate (2026-12-11-quiet_hours-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-quiet_hours-most quiet_hours --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| quiet_hours | 14 | steady | best of roster | 400 | 4% | 4% | 97% | 0% | 0.00 | 0.96 | 0.0% |
| quiet_hours | 14 | steady | first 3 | 400 | 1% | 1% | 99% | 0% | 0.00 | 0.81 | 0.0% |
| quiet_hours | 14 | committed | best of roster | 400 | 15% | 15% | 85% | 0% | 0.00 | 2.63 | 3.0% |
| quiet_hours | 14 | committed | first 3 | 400 | 3% | 3% | 97% | 0% | 0.00 | 2.77 | 4.3% |

## Against the declared targets (best team)

- quiet_hours: a death in 3.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | steady | no build | 400 | 4% | 0% | 0.96 | 0.0% | - | - | 5.2 |
| quiet_hours | steady | **built** | 400 | 18% | 0% | 0.81 | 0.0% | 70% (2.7) | 0.55 / 2.79 | 6.0 |
| quiet_hours | committed | no build | 400 | 15% | 0% | 2.63 | 3.0% | - | - | 8.0 |
| quiet_hours | committed | **built** | 400 | 39% | 0% | 2.05 | 4.0% | 88% (2.9) | 0.96 / 4.88 | 8.8 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet_hours | no build | 400 | 0% | 0% | 0.90 | 0.0% | - | - | 4.8 |
| quiet_hours | **built** | 400 | 0% | 0% | 0.88 | 0.0% | 93% (2.5) | 0.01 / 1.07 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
