# Fights with the roster at each job's gate (2026-12-11-low_water-before-riot)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-low_water-before-riot low_water`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 10% of committed fights (the owner's aim is about 1 in 25).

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
| low_water | 14 | steady | best of roster | 400 | 83% | 96% | 5% | 10% | 0.25 | 0.42 | 0.0% |
| low_water | 14 | steady | first 3 | 400 | 43% | 77% | 24% | 22% | 0.54 | 1.01 | 0.0% |
| low_water | 14 | committed | best of roster | 400 | 84% | 100% | 0% | 16% | 0.41 | 0.56 | 5.5% |
| low_water | 14 | committed | first 3 | 400 | 63% | 100% | 0% | 34% | 0.85 | 1.34 | 15.0% |

## Against the declared targets (best team)

- low_water: left behind 10% on steady (within 15%)
- low_water: a death in 5.5% on committed (within 10%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | steady | no build | 400 | 83% | 10% | 0.42 | 0.0% | - | - | 4.7 |
| low_water | steady | **built** | 400 | 91% | 1% | 0.09 | 0.0% | 100% (1.0) | 0.51 / 3.11 | 4.3 |
| low_water | committed | no build | 400 | 84% | 16% | 0.56 | 5.5% | - | - | 4.9 |
| low_water | committed | **built** | 400 | 98% | 1% | 0.10 | 1.3% | 100% (1.0) | 0.54 / 3.21 | 4.5 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | no build | 400 | 76% | 13% | 0.59 | 0.0% | - | - | 4.9 |
| low_water | **built** | 400 | 80% | 7% | 0.44 | 0.0% | 100% (1.0) | - | 4.7 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
