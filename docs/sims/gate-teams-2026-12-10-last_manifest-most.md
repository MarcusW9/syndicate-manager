# Fights with the roster at each job's gate (2026-12-10-last_manifest-most)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-10-last_manifest-most last_manifest --waves-at=most`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| last_manifest | 19 | steady | best of roster | 400 | 66% | 86% | 14% | 12% | 0.32 | 0.83 | 0.0% |
| last_manifest | 19 | steady | first 4 | 400 | 15% | 50% | 50% | 30% | 0.84 | 1.70 | 0.0% |
| last_manifest | 19 | committed | best of roster | 400 | 77% | 100% | 0% | 23% | 0.61 | 1.27 | 5.8% |
| last_manifest | 19 | committed | first 4 | 400 | 35% | 100% | 0% | 64% | 1.87 | 2.81 | 24.5% |

## Against the declared targets (best team)

- last_manifest: left behind 12% on steady (within 15%)
- last_manifest: a death in 5.8% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_manifest | steady | no build | 400 | 66% | 12% | 0.83 | 0.0% | - | - | 4.8 |
| last_manifest | steady | **built** | 400 | 68% | 2% | 0.37 | 0.0% | 100% (1.0) | 1.01 / 3.14 | 4.3 |
| last_manifest | committed | no build | 400 | 77% | 23% | 1.27 | 5.8% | - | - | 5.4 |
| last_manifest | committed | **built** | 400 | 96% | 3% | 0.43 | 2.5% | 100% (1.0) | 1.19 / 3.48 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_manifest | no build | 400 | 81% | 3% | 0.40 | 0.0% | - | - | 4.8 |
| last_manifest | **built** | 400 | 82% | 1% | 0.23 | 0.0% | 100% (1.0) | 0.07 / 3.08 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
