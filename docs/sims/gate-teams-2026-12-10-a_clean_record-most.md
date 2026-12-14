# Fights with the roster at each job's gate (2026-12-10-a_clean_record-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-10-a_clean_record-most a_clean_record --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| a_clean_record | 19 | steady | best of roster | 400 | 0% | 0% | 100% | 0% | 0.00 | 1.07 | 0.0% |
| a_clean_record | 19 | steady | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 1.24 | 0.0% |
| a_clean_record | 19 | committed | best of roster | 400 | 3% | 3% | 97% | 0% | 0.00 | 3.07 | 3.8% |
| a_clean_record | 19 | committed | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 2.88 | 2.5% |

## Against the declared targets (best team)

- a_clean_record: a death in 3.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record | steady | no build | 400 | 0% | 0% | 1.07 | 0.0% | - | - | 3.9 |
| a_clean_record | steady | **built** | 400 | 4% | 0% | 1.01 | 0.0% | 78% (1.1) | 0.99 / 2.01 | 3.9 |
| a_clean_record | committed | no build | 400 | 3% | 0% | 3.07 | 3.8% | - | - | 6.6 |
| a_clean_record | committed | **built** | 400 | 29% | 0% | 2.59 | 6.3% | 90% (1.7) | 1.60 / 4.08 | 7.7 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record | no build | 400 | 0% | 0% | 1.02 | 0.0% | - | - | 5.4 |
| a_clean_record | **built** | 400 | 2% | 0% | 0.98 | 0.0% | 95% (1.9) | 0.01 / 2.71 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
