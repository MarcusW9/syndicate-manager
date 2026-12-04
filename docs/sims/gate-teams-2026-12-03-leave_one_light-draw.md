# Fights with the roster at each job's gate (2026-12-03-leave_one_light-draw)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-leave_one_light-draw leave_one_light`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| leave_one_light | 19 | steady | best of roster | 300 | 0% | 0% | 100% | 0% | 0.00 | 1.04 | 0.0% |
| leave_one_light | 19 | steady | first 4 | 300 | 0% | 0% | 100% | 0% | 0.00 | 1.12 | 0.0% |
| leave_one_light | 19 | committed | best of roster | 300 | 6% | 6% | 94% | 0% | 0.00 | 3.56 | 3.3% |
| leave_one_light | 19 | committed | first 4 | 300 | 0% | 0% | 100% | 0% | 0.00 | 3.49 | 5.3% |

## Against the declared targets (best team)

- leave_one_light: a death in 3.3% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave_one_light | steady | no build | 300 | 0% | 0% | 1.04 | 0.0% | - | - | 4.7 |
| leave_one_light | steady | **built** | 300 | 38% | 0% | 0.59 | 0.0% | 100% (1.0) | 1.55 / 5.31 | 6.3 |
| leave_one_light | committed | no build | 300 | 6% | 0% | 3.56 | 3.3% | - | - | 8.0 |
| leave_one_light | committed | **built** | 300 | 69% | 0% | 1.58 | 4.0% | 100% (1.0) | 2.15 / 7.48 | 9.2 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave_one_light | no build | 300 | 1% | 0% | 1.00 | 0.0% | - | - | 5.6 |
| leave_one_light | **built** | 300 | 12% | 0% | 0.84 | 0.0% | 100% (1.0) | 0.13 / 4.31 | 6.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
