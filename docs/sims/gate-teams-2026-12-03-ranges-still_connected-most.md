# Fights with the roster at each job's gate (2026-12-03-ranges-still_connected-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-03-ranges-still_connected-most still_connected --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| still_connected | 16 | steady | best of roster | 400 | 1% | 1% | 100% | 0% | 0.00 | 1.08 | 0.0% |
| still_connected | 16 | steady | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 0.94 | 0.0% |
| still_connected | 16 | committed | best of roster | 400 | 10% | 10% | 91% | 0% | 0.00 | 3.61 | 7.8% |
| still_connected | 16 | committed | first 4 | 400 | 0% | 0% | 100% | 0% | 0.00 | 2.83 | 1.8% |

## Against the declared targets (best team)

- still_connected: a death in 7.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| still_connected | steady | no build | 400 | 1% | 0% | 1.08 | 0.0% | - | - | 5.1 |
| still_connected | steady | **built** | 400 | 21% | 0% | 0.82 | 0.0% | 71% (2.2) | 1.04 / 4.24 | 5.8 |
| still_connected | committed | no build | 400 | 10% | 0% | 3.61 | 7.8% | - | - | 8.6 |
| still_connected | committed | **built** | 400 | 46% | 0% | 2.47 | 8.5% | 75% (2.3) | 1.45 / 6.24 | 9.2 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| still_connected | no build | 400 | 0% | 0% | 1.07 | 0.0% | - | - | 5.2 |
| still_connected | **built** | 400 | 2% | 0% | 1.00 | 0.0% | 74% (2.3) | 0.12 / 3.73 | 5.1 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
