# Fights with the roster at each job's gate (2026-12-11-low_water)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-low_water low_water`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| low_water | 14 | steady | best of roster | 400 | 76% | 94% | 6% | 10% | 0.23 | 0.41 | 0.0% |
| low_water | 14 | steady | first 3 | 400 | 28% | 72% | 28% | 30% | 0.71 | 1.22 | 0.0% |
| low_water | 14 | committed | best of roster | 400 | 84% | 100% | 0% | 15% | 0.36 | 0.62 | 5.3% |
| low_water | 14 | committed | first 3 | 400 | 46% | 100% | 0% | 53% | 1.34 | 1.82 | 18.3% |

## Against the declared targets (best team)

- low_water: left behind 10% on steady (within 15%)
- low_water: a death in 5.3% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | steady | no build | 400 | 76% | 10% | 0.41 | 0.0% | - | - | 4.5 |
| low_water | steady | **built** | 400 | 83% | 1% | 0.13 | 0.0% | 100% (1.0) | 0.56 / 3.19 | 4.3 |
| low_water | committed | no build | 400 | 84% | 15% | 0.62 | 5.3% | - | - | 4.8 |
| low_water | committed | **built** | 400 | 97% | 2% | 0.18 | 1.5% | 100% (1.0) | 0.62 / 3.34 | 4.5 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| low_water | no build | 400 | 55% | 25% | 0.93 | 0.0% | - | - | 4.9 |
| low_water | **built** | 400 | 64% | 16% | 0.77 | 0.0% | 100% (1.0) | 0.01 / 2.28 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
