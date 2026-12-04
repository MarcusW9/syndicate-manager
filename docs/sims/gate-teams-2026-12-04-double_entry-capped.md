# Fights with the roster at each job's gate (2026-12-04-double_entry-capped)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-double_entry-capped double_entry`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| double_entry | 19 | steady | best of roster | 300 | 67% | 90% | 10% | 14% | 0.38 | 0.72 | 0.0% |
| double_entry | 19 | steady | first 4 | 300 | 20% | 46% | 54% | 17% | 0.46 | 1.29 | 0.0% |
| double_entry | 19 | committed | best of roster | 300 | 88% | 100% | 0% | 12% | 0.30 | 0.68 | 3.0% |
| double_entry | 19 | committed | first 4 | 300 | 54% | 100% | 0% | 44% | 1.22 | 2.11 | 17.0% |

## Against the declared targets (best team)

- double_entry: left behind 14% on steady (within 15%)
- double_entry: a death in 3.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| double_entry | steady | no build | 300 | 67% | 14% | 0.72 | 0.0% | - | - | 5.0 |
| double_entry | steady | **built** | 300 | 83% | 0% | 0.11 | 0.0% | 100% (1.0) | 0.82 / 3.27 | 4.7 |
| double_entry | committed | no build | 300 | 88% | 12% | 0.68 | 3.0% | - | - | 5.4 |
| double_entry | committed | **built** | 300 | 98% | 2% | 0.10 | 0.3% | 100% (1.0) | 0.89 / 3.27 | 5.1 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| double_entry | no build | 300 | 89% | 1% | 0.10 | 0.0% | - | - | 4.8 |
| double_entry | **built** | 300 | 92% | 0% | 0.06 | 0.0% | 100% (1.0) | - | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
