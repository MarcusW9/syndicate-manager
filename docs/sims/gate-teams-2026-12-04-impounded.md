# Fights with the roster at each job's gate (2026-12-04-impounded)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-impounded impounded`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 39 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| impounded | 16 | steady | best of roster | 400 | 95% | 100% | 0% | 5% | 0.14 | 0.23 | 0.0% |
| impounded | 16 | steady | first 4 | 400 | 33% | 92% | 8% | 44% | 1.30 | 1.87 | 0.0% |
| impounded | 16 | committed | best of roster | 400 | 96% | 100% | 0% | 4% | 0.11 | 0.17 | 0.8% |
| impounded | 16 | committed | first 4 | 400 | 45% | 100% | 0% | 54% | 1.42 | 2.02 | 14.5% |

## Against the declared targets (best team)

- impounded: left behind 5% on steady (within 15%)
- impounded: a death in 0.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| impounded | steady | no build | 400 | 95% | 5% | 0.23 | 0.0% | - | - | 5.2 |
| impounded | steady | **built** | 400 | 100% | 0% | 0.02 | 0.0% | 100% (1.0) | 0.70 / 3.43 | 5.0 |
| impounded | committed | no build | 400 | 96% | 4% | 0.17 | 0.8% | - | - | 5.1 |
| impounded | committed | **built** | 400 | 100% | 0% | 0.01 | 0.0% | 100% (1.0) | 0.82 / 3.52 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| impounded | no build | 400 | 86% | 5% | 0.33 | 0.0% | - | - | 4.9 |
| impounded | **built** | 400 | 93% | 2% | 0.13 | 0.0% | 100% (1.0) | 0.15 / 4.47 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
