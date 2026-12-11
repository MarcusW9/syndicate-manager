# Fights with the roster at each job's gate (2026-12-11-kidnap-base)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-kidnap-base kidnap`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 6 / 8 / 10 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 28 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 12 | 5 / 6 / 8 |
| 80 | 42 | 4/4 | 14 | 6 / 10 / 12 | 8 / 11 / 12 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | 16 | steady | best of roster | 400 | 84% | 96% | 4% | 1% | 0.04 | 0.22 | 0.0% |
| kidnap | 16 | steady | first 4 | 400 | 47% | 79% | 21% | 21% | 0.61 | 1.10 | 0.0% |
| kidnap | 16 | committed | best of roster | 400 | 96% | 100% | 0% | 3% | 0.07 | 0.23 | 1.5% |
| kidnap | 16 | committed | first 4 | 400 | 64% | 100% | 0% | 35% | 0.91 | 1.41 | 10.5% |

## Against the declared targets (best team)

- kidnap: left behind 1% on steady (within 15%)
- kidnap: a death in 1.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | steady | no build | 400 | 84% | 1% | 0.22 | 0.0% | - | - | 4.9 |
| kidnap | steady | **built** | 400 | 89% | 0% | 0.07 | 0.0% | 75% (1.0) | 0.58 / 3.27 | 4.8 |
| kidnap | committed | no build | 400 | 96% | 3% | 0.23 | 1.5% | - | - | 5.1 |
| kidnap | committed | **built** | 400 | 99% | 0% | 0.11 | 1.3% | 75% (1.0) | 0.58 / 3.30 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kidnap | no build | 400 | 84% | 2% | 0.28 | 0.0% | - | - | 4.9 |
| kidnap | **built** | 400 | 90% | 1% | 0.20 | 0.0% | 75% (1.0) | 0.03 / 3.60 | 5.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
