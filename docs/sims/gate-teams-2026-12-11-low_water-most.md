# Fights with the roster at each job's gate (2026-12-11-low_water-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-low_water-most low_water --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 6 / 8 / 11 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 26 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 33 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | 14 | steady | best of roster | 400 | 76% | 95% | 6% | 13% | 0.32 | 0.50 | 0.0% |
| low_water | 14 | steady | first 3 | 400 | 17% | 68% | 32% | 35% | 0.75 | 1.26 | 0.0% |
| low_water | 14 | committed | best of roster | 400 | 85% | 100% | 0% | 14% | 0.33 | 0.58 | 5.8% |
| low_water | 14 | committed | first 3 | 400 | 42% | 100% | 0% | 57% | 1.50 | 2.02 | 20.3% |

## Against the declared targets (best team)

- low_water: left behind 13% on steady (within 15%)
- low_water: a death in 5.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | steady | no build | 400 | 76% | 13% | 0.50 | 0.0% | - | - | 4.8 |
| low_water | steady | **built** | 400 | 86% | 1% | 0.15 | 0.0% | 100% (1.0) | 0.74 / 3.50 | 4.4 |
| low_water | committed | no build | 400 | 85% | 14% | 0.58 | 5.8% | - | - | 4.9 |
| low_water | committed | **built** | 400 | 96% | 2% | 0.18 | 2.8% | 100% (1.0) | 0.78 / 3.68 | 4.6 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | no build | 400 | 51% | 33% | 1.17 | 0.0% | - | - | 5.1 |
| low_water | **built** | 400 | 56% | 20% | 0.96 | 0.0% | 100% (1.0) | 0.02 / 2.26 | 4.7 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
