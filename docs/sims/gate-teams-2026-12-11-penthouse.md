# Fights with the roster at each job's gate (2026-12-11-penthouse)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-penthouse penthouse`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| penthouse | 19 | steady | best of roster | 400 | 40% | 70% | 30% | 20% | 0.56 | 1.23 | 0.0% |
| penthouse | 19 | steady | first 4 | 400 | 7% | 37% | 63% | 24% | 0.68 | 1.49 | 0.0% |
| penthouse | 19 | committed | best of roster | 400 | 67% | 100% | 0% | 30% | 0.79 | 1.62 | 13.8% |
| penthouse | 19 | committed | first 4 | 400 | 23% | 100% | 0% | 76% | 2.40 | 3.25 | 29.8% |

## Against the declared targets (best team)

- penthouse: left behind 20% on steady (over 15%)
- penthouse: a death in 13.8% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | steady | no build | 400 | 40% | 20% | 1.23 | 0.0% | - | - | 4.3 |
| penthouse | steady | **built** | 400 | 47% | 5% | 0.71 | 0.0% | 100% (1.0) | 0.46 / 2.09 | 3.8 |
| penthouse | committed | no build | 400 | 67% | 30% | 1.62 | 13.8% | - | - | 5.2 |
| penthouse | committed | **built** | 400 | 84% | 14% | 1.12 | 8.3% | 100% (1.0) | 0.77 / 2.71 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | no build | 400 | 54% | 12% | 0.79 | 0.0% | - | - | 4.4 |
| penthouse | **built** | 400 | 63% | 9% | 0.59 | 0.0% | 100% (1.0) | - | 4.6 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
