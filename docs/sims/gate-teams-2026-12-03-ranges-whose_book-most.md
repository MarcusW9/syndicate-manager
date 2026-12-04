# Fights with the roster at each job's gate (2026-12-03-ranges-whose_book-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-ranges-whose_book-most whose_book --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 42 | 4/4 | 14 | 7 / 9 / 12 | 8 / 10 / 11 | 6 / 7 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whose_book | 16 | steady | best of roster | 400 | 75% | 75% | 25% | 0% | 0.00 | 0.25 | 0.0% |
| whose_book | 16 | steady | first 4 | 400 | 8% | 8% | 92% | 0% | 0.00 | 0.99 | 0.0% |
| whose_book | 16 | committed | best of roster | 400 | 94% | 94% | 6% | 0% | 0.00 | 0.45 | 3.8% |
| whose_book | 16 | committed | first 4 | 400 | 18% | 18% | 83% | 0% | 0.00 | 3.48 | 16.3% |

## Against the declared targets (best team)

- whose_book: a death in 3.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whose_book | steady | no build | 400 | 75% | 0% | 0.25 | 0.0% | - | - | 6.1 |
| whose_book | steady | **built** | 400 | 96% | 0% | 0.04 | 0.0% | 100% (1.0) | 0.49 / 4.60 | 3.3 |
| whose_book | committed | no build | 400 | 94% | 0% | 0.45 | 3.8% | - | - | 7.2 |
| whose_book | committed | **built** | 400 | 100% | 0% | 0.03 | 0.3% | 100% (1.0) | 0.55 / 4.83 | 3.4 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whose_book | no build | 400 | 54% | 0% | 0.47 | 0.0% | - | - | 7.3 |
| whose_book | **built** | 400 | 81% | 0% | 0.19 | 0.0% | 100% (1.0) | 0.42 / 9.22 | 6.5 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
