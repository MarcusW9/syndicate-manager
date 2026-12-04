# Fights with the roster at each job's gate (2026-12-04-first_across_the_line-capped)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-first_across_the_line-capped first_across_the_line`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| first_across_the_line | 19 | steady | best of roster | 300 | 73% | 91% | 9% | 8% | 0.23 | 0.57 | 0.0% |
| first_across_the_line | 19 | steady | first 4 | 300 | 21% | 46% | 54% | 14% | 0.40 | 1.26 | 0.0% |
| first_across_the_line | 19 | committed | best of roster | 300 | 85% | 100% | 0% | 15% | 0.41 | 0.71 | 2.3% |
| first_across_the_line | 19 | committed | first 4 | 300 | 48% | 100% | 0% | 49% | 1.36 | 2.23 | 18.0% |

## Against the declared targets (best team)

- first_across_the_line: left behind 8% on steady (within 15%)
- first_across_the_line: a death in 2.3% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| first_across_the_line | steady | no build | 300 | 73% | 8% | 0.57 | 0.0% | - | - | 5.0 |
| first_across_the_line | steady | **built** | 300 | 84% | 0% | 0.09 | 0.0% | 100% (1.0) | 0.82 / 3.30 | 4.7 |
| first_across_the_line | committed | no build | 300 | 85% | 15% | 0.71 | 2.3% | - | - | 5.4 |
| first_across_the_line | committed | **built** | 300 | 99% | 1% | 0.11 | 0.3% | 100% (1.0) | 0.93 / 3.33 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| first_across_the_line | no build | 300 | 84% | 0% | 0.14 | 0.0% | - | - | 4.7 |
| first_across_the_line | **built** | 300 | 90% | 0% | 0.03 | 0.0% | 100% (1.0) | - | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
