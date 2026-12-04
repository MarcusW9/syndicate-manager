# Fights with the roster at each job's gate (2026-12-04-double_entry)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-double_entry double_entry`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| double_entry | 19 | steady | best of roster | 300 | 55% | 89% | 11% | 27% | 0.77 | 1.25 | 0.0% |
| double_entry | 19 | steady | first 4 | 300 | 12% | 43% | 57% | 28% | 0.82 | 1.71 | 0.0% |
| double_entry | 19 | committed | best of roster | 300 | 65% | 100% | 0% | 35% | 0.85 | 1.30 | 11.7% |
| double_entry | 19 | committed | first 4 | 300 | 26% | 100% | 0% | 70% | 2.06 | 2.96 | 29.3% |

## Against the declared targets (best team)

- double_entry: left behind 27% on steady (over 15%)
- double_entry: a death in 11.7% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| double_entry | steady | no build | 300 | 55% | 27% | 1.25 | 0.0% | - | - | 5.4 |
| double_entry | steady | **built** | 300 | 75% | 3% | 0.23 | 0.0% | 100% (1.0) | 0.96 / 3.66 | 4.7 |
| double_entry | committed | no build | 300 | 65% | 35% | 1.30 | 11.7% | - | - | 5.8 |
| double_entry | committed | **built** | 300 | 95% | 5% | 0.17 | 0.3% | 100% (1.0) | 1.09 / 3.78 | 5.2 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| double_entry | no build | 300 | 77% | 9% | 0.48 | 0.0% | - | - | 5.2 |
| double_entry | **built** | 300 | 77% | 4% | 0.22 | 0.0% | 100% (1.0) | 0.11 / 3.52 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
