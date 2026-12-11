# Fights with the roster at each job's gate (2026-12-11-kidnap-before-riot)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-kidnap-before-riot kidnap`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 10% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 4 | 4/4 | 7 | 4 / 8 / 10 | 6 / 8 / 10 | 5 / 6 / 8 |
| 15 | 5 | 4/4 | 8 | 4 / 8 / 11 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 13 | 4/4 | 10 | 6 / 8 / 11 | 8 / 9 / 10 | 5 / 6 / 8 |
| 60 | 37 | 4/4 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 7 / 8 |
| 80 | 49 | 4/4 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | 16 | steady | best of roster | 400 | 84% | 95% | 5% | 6% | 0.17 | 0.45 | 0.0% |
| kidnap | 16 | steady | first 4 | 400 | 42% | 81% | 19% | 30% | 0.89 | 1.49 | 0.0% |
| kidnap | 16 | committed | best of roster | 400 | 91% | 100% | 0% | 9% | 0.22 | 0.47 | 2.8% |
| kidnap | 16 | committed | first 4 | 400 | 55% | 100% | 0% | 45% | 1.20 | 1.65 | 15.5% |

## Against the declared targets (best team)

- kidnap: left behind 6% on steady (within 15%)
- kidnap: a death in 2.8% on committed (within 10%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | steady | no build | 400 | 84% | 6% | 0.45 | 0.0% | - | - | 5.1 |
| kidnap | steady | **built** | 400 | 88% | 1% | 0.11 | 0.0% | 100% (1.0) | 0.82 / 3.26 | 4.8 |
| kidnap | committed | no build | 400 | 91% | 9% | 0.47 | 2.8% | - | - | 5.2 |
| kidnap | committed | **built** | 400 | 99% | 1% | 0.09 | 0.3% | 100% (1.0) | 0.73 / 3.23 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | no build | 400 | 81% | 5% | 0.41 | 0.0% | - | - | 4.9 |
| kidnap | **built** | 400 | 91% | 2% | 0.20 | 0.0% | 100% (1.0) | 0.04 / 3.79 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
