# Fights with the roster at each job's gate (2026-12-03-ranges-still_clocked_in-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-ranges-still_clocked_in-most still_clocked_in --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 36 | 3/4 | 14 | 7 / 9 / 12 | 8 / 10 / 11 | 6 / 8 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| still_clocked_in | 14 | steady | best of roster | 400 | 0% | 0% | 100% | 0% | 0.00 | 1.01 | 0.0% |
| still_clocked_in | 14 | steady | first 3 | 400 | 0% | 0% | 100% | 0% | 0.00 | 1.19 | 0.0% |
| still_clocked_in | 14 | committed | best of roster | 400 | 8% | 8% | 92% | 0% | 0.00 | 2.78 | 7.8% |
| still_clocked_in | 14 | committed | first 3 | 400 | 0% | 0% | 100% | 0% | 0.00 | 2.69 | 2.8% |

## Against the declared targets (best team)

- still_clocked_in: a death in 7.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| still_clocked_in | steady | no build | 400 | 0% | 0% | 1.01 | 0.0% | - | - | 5.1 |
| still_clocked_in | steady | **built** | 400 | 5% | 0% | 0.96 | 0.0% | 46% (4.0) | 0.29 / 1.66 | 5.5 |
| still_clocked_in | committed | no build | 400 | 8% | 0% | 2.78 | 7.8% | - | - | 8.1 |
| still_clocked_in | committed | **built** | 400 | 23% | 0% | 2.46 | 7.5% | 69% (4.3) | 0.81 / 3.96 | 8.5 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| still_clocked_in | no build | 400 | 0% | 0% | 0.95 | 0.0% | - | - | 5.3 |
| still_clocked_in | **built** | 400 | 1% | 0% | 0.96 | 0.0% | 67% (2.8) | 0.03 / 1.70 | 5.4 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
