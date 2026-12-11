# Fights with the roster at each job's gate (2026-12-11-low_water-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-low_water-most low_water --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| low_water | 14 | steady | best of roster | 400 | 69% | 94% | 6% | 18% | 0.46 | 0.66 | 0.0% |
| low_water | 14 | steady | first 3 | 400 | 25% | 72% | 28% | 39% | 0.91 | 1.43 | 0.0% |
| low_water | 14 | committed | best of roster | 400 | 80% | 100% | 0% | 20% | 0.50 | 0.78 | 6.8% |
| low_water | 14 | committed | first 3 | 400 | 37% | 100% | 0% | 63% | 1.61 | 2.07 | 21.3% |

## Against the declared targets (best team)

- low_water: left behind 18% on steady (over 15%)
- low_water: a death in 6.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | steady | no build | 400 | 69% | 18% | 0.66 | 0.0% | - | - | 4.9 |
| low_water | steady | **built** | 400 | 82% | 2% | 0.18 | 0.0% | 100% (1.0) | 0.74 / 3.43 | 4.5 |
| low_water | committed | no build | 400 | 80% | 20% | 0.78 | 6.8% | - | - | 5.0 |
| low_water | committed | **built** | 400 | 95% | 3% | 0.22 | 2.3% | 100% (1.0) | 0.84 / 3.62 | 4.7 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | no build | 400 | 44% | 38% | 1.29 | 0.0% | - | - | 5.1 |
| low_water | **built** | 400 | 57% | 26% | 1.08 | 0.0% | 100% (1.0) | 0.01 / 2.21 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
