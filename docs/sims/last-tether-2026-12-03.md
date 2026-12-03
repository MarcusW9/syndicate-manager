# Fights with the roster at each job's gate (2026-12-03)

`node scripts/sim-gate-teams.mjs 24 100 2026-12-03 last_tether`. Real fight code. 24 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 24/24 | 7 | 5 / 7 / 10 | 6 / 8 / 9 | 4 / 6 / 8 |
| 15 | 5 | 24/24 | 8 | 5 / 7 / 10 | 7 / 9 / 10 | 4 / 6 / 8 |
| 35 | 12 | 24/24 | 10 | 6 / 8 / 10 | 7 / 9 / 10 | 4 / 6 / 8 |
| 60 | 26 | 24/24 | 14 | 6 / 8 / 11 | 8 / 9 / 10 | 5 / 6 / 8 |
| 80 | 35 | 23/24 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_tether | 10 | steady | best of roster | 2300 | 96% | 99% | 1% | 1% | 0.03 | 0.09 | 0.0% |
| last_tether | 10 | steady | first 4 | 2300 | 48% | 80% | 20% | 19% | 0.58 | 1.10 | 0.0% |
| last_tether | 10 | committed | best of roster | 2300 | 98% | 100% | 0% | 2% | 0.05 | 0.09 | 0.5% |
| last_tether | 10 | committed | first 4 | 2300 | 70% | 100% | 0% | 28% | 0.73 | 1.35 | 10.7% |

## Against the declared targets (best team)

- last_tether: left behind 1% on steady (within 15%)
- last_tether: a death in 0.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_tether | steady | no build | 2300 | 96% | 1% | 0.09 | 0.0% | - | - | 5.0 |
| last_tether | steady | **built** | 2300 | 98% | 0% | 0.01 | 0.0% | 91% (1.0) | 0.53 / 4.13 | 5.0 |
| last_tether | committed | no build | 2300 | 98% | 2% | 0.09 | 0.5% | - | - | 5.0 |
| last_tether | committed | **built** | 2300 | 100% | 0% | 0.02 | 0.0% | 91% (1.0) | 0.56 / 4.14 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_tether | no build | 2300 | 98% | 0% | 0.02 | 0.0% | - | - | 4.9 |
| last_tether | **built** | 2300 | 99% | 0% | 0.01 | 0.0% | 91% (1.0) | - | 5.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
