# Fights with the roster at each job's gate (2026-12-04-a_clean_record-base)

`node scripts/sim-gate-teams.mjs 8 100 2026-12-04-a_clean_record-base a_clean_record`. Real fight code. 8 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 8/8 | 7 | 6 / 8 / 10 | 7 / 9 / 9 | 5 / 6 / 8 |
| 15 | 5 | 8/8 | 8 | 5 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 35 | 11 | 8/8 | 10 | 6 / 8 / 11 | 7 / 9 / 10 | 5 / 6 / 8 |
| 60 | 24 | 8/8 | 14 | 6 / 9 / 11 | 8 / 9 / 10 | 5 / 7 / 8 |
| 80 | 34 | 8/8 | 14 | 6 / 9 / 11 | 8 / 10 / 11 | 5 / 7 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record | 19 | steady | best of roster | 800 | 1% | 1% | 99% | 0% | 0.00 | 1.11 | 0.0% |
| a_clean_record | 19 | steady | first 4 | 800 | 0% | 0% | 100% | 0% | 0.00 | 1.02 | 0.0% |
| a_clean_record | 19 | committed | best of roster | 800 | 9% | 9% | 91% | 0% | 0.00 | 3.40 | 3.9% |
| a_clean_record | 19 | committed | first 4 | 800 | 0% | 0% | 100% | 0% | 0.00 | 2.64 | 2.3% |

## Against the declared targets (best team)

- a_clean_record: a death in 3.9% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record | steady | no build | 800 | 1% | 0% | 1.11 | 0.0% | - | - | 4.7 |
| a_clean_record | steady | **built** | 800 | 22% | 0% | 0.79 | 0.0% | 88% (1.0) | 1.51 / 3.41 | 5.0 |
| a_clean_record | committed | no build | 800 | 9% | 0% | 3.40 | 3.9% | - | - | 7.7 |
| a_clean_record | committed | **built** | 800 | 62% | 0% | 1.97 | 10.3% | 88% (1.0) | 2.24 / 5.76 | 8.6 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record | no build | 800 | 13% | 0% | 0.85 | 0.0% | - | - | 6.3 |
| a_clean_record | **built** | 800 | 23% | 0% | 0.75 | 0.0% | 88% (1.0) | 0.23 / 4.55 | 6.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
