# Fights with the roster at each job's gate (2026-12-04-first_across_the_line)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-first_across_the_line first_across_the_line`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| first_across_the_line | 19 | steady | best of roster | 300 | 54% | 93% | 7% | 30% | 0.86 | 1.29 | 0.0% |
| first_across_the_line | 19 | steady | first 4 | 300 | 12% | 48% | 52% | 29% | 0.85 | 1.71 | 0.0% |
| first_across_the_line | 19 | committed | best of roster | 300 | 67% | 100% | 0% | 32% | 0.75 | 1.23 | 10.3% |
| first_across_the_line | 19 | committed | first 4 | 300 | 25% | 100% | 0% | 72% | 2.13 | 3.04 | 27.3% |

## Against the declared targets (best team)

- first_across_the_line: left behind 30% on steady (over 15%)
- first_across_the_line: a death in 10.3% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| first_across_the_line | steady | no build | 300 | 54% | 30% | 1.29 | 0.0% | - | - | 5.5 |
| first_across_the_line | steady | **built** | 300 | 75% | 2% | 0.19 | 0.0% | 100% (1.0) | 1.07 / 3.68 | 4.7 |
| first_across_the_line | committed | no build | 300 | 67% | 32% | 1.23 | 10.3% | - | - | 5.7 |
| first_across_the_line | committed | **built** | 300 | 96% | 3% | 0.19 | 2.3% | 100% (1.0) | 1.08 / 3.83 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| first_across_the_line | no build | 300 | 76% | 6% | 0.40 | 0.0% | - | - | 5.1 |
| first_across_the_line | **built** | 300 | 78% | 1% | 0.18 | 0.0% | 100% (1.0) | 0.08 / 3.46 | 4.9 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
