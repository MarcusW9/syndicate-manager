# Fights with the roster at each job's gate (2026-12-11-low_water-riot-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-low_water-riot-most low_water --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 10% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 4 | 4/4 | 7 | 4 / 8 / 10 | 6 / 8 / 10 | 5 / 6 / 8 |
| 15 | 5 | 4/4 | 8 | 4 / 8 / 11 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 13 | 4/4 | 10 | 6 / 8 / 11 | 8 / 9 / 10 | 5 / 6 / 8 |
| 60 | 37 | 4/4 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 7 / 8 |
| 80 | 49 | 4/4 | 14 | 6 / 8 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | 14 | steady | best of roster | 400 | 75% | 95% | 5% | 16% | 0.41 | 0.62 | 0.0% |
| low_water | 14 | steady | first 3 | 400 | 31% | 77% | 24% | 38% | 0.96 | 1.46 | 0.0% |
| low_water | 14 | committed | best of roster | 400 | 81% | 100% | 0% | 19% | 0.49 | 0.75 | 5.5% |
| low_water | 14 | committed | first 3 | 400 | 38% | 100% | 0% | 61% | 1.55 | 2.04 | 22.3% |

## Against the declared targets (best team)

- low_water: left behind 16% on steady (over 15%)
- low_water: a death in 5.5% on committed (within 10%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | steady | no build | 400 | 75% | 16% | 0.62 | 0.0% | - | - | 5.0 |
| low_water | steady | **built** | 400 | 90% | 2% | 0.12 | 0.0% | 100% (1.0) | 0.76 / 3.55 | 4.8 |
| low_water | committed | no build | 400 | 81% | 19% | 0.75 | 5.5% | - | - | 5.2 |
| low_water | committed | **built** | 400 | 98% | 2% | 0.16 | 1.0% | 100% (1.0) | 0.74 / 3.58 | 4.9 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | no build | 400 | 62% | 22% | 0.92 | 0.0% | - | - | 5.1 |
| low_water | **built** | 400 | 76% | 14% | 0.77 | 0.0% | 100% (1.0) | 0.01 / 3.00 | 5.3 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
