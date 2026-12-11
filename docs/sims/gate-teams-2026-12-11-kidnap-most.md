# Fights with the roster at each job's gate (2026-12-11-kidnap-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-kidnap-most kidnap --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| kidnap | 16 | steady | best of roster | 400 | 82% | 91% | 9% | 4% | 0.11 | 0.44 | 0.0% |
| kidnap | 16 | steady | first 4 | 400 | 33% | 79% | 21% | 37% | 1.13 | 1.69 | 0.0% |
| kidnap | 16 | committed | best of roster | 400 | 92% | 100% | 0% | 8% | 0.14 | 0.47 | 1.8% |
| kidnap | 16 | committed | first 4 | 400 | 48% | 100% | 0% | 51% | 1.39 | 1.93 | 12.8% |

## Against the declared targets (best team)

- kidnap: left behind 4% on steady (within 15%)
- kidnap: a death in 1.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | steady | no build | 400 | 82% | 4% | 0.44 | 0.0% | - | - | 4.9 |
| kidnap | steady | **built** | 400 | 87% | 1% | 0.18 | 0.0% | 75% (1.0) | 0.55 / 3.19 | 4.8 |
| kidnap | committed | no build | 400 | 92% | 8% | 0.47 | 1.8% | - | - | 5.2 |
| kidnap | committed | **built** | 400 | 99% | 1% | 0.17 | 0.3% | 75% (1.0) | 0.59 / 3.42 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | no build | 400 | 72% | 7% | 0.65 | 0.0% | - | - | 4.8 |
| kidnap | **built** | 400 | 79% | 6% | 0.54 | 0.0% | 75% (1.0) | 0.03 / 3.51 | 5.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
