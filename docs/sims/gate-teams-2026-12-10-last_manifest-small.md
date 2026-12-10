# Fights with the roster at each job's gate (2026-12-10-last_manifest-small)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-10-last_manifest-small last_manifest`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| last_manifest | 19 | steady | best of roster | 400 | 62% | 86% | 14% | 14% | 0.38 | 0.87 | 0.0% |
| last_manifest | 19 | steady | first 4 | 400 | 15% | 51% | 49% | 28% | 0.80 | 1.61 | 0.0% |
| last_manifest | 19 | committed | best of roster | 400 | 79% | 100% | 0% | 20% | 0.49 | 1.14 | 8.0% |
| last_manifest | 19 | committed | first 4 | 400 | 34% | 100% | 0% | 65% | 1.88 | 2.75 | 23.3% |

## Against the declared targets (best team)

- last_manifest: left behind 14% on steady (within 15%)
- last_manifest: a death in 8.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_manifest | steady | no build | 400 | 62% | 14% | 0.87 | 0.0% | - | - | 4.8 |
| last_manifest | steady | **built** | 400 | 68% | 1% | 0.30 | 0.0% | 100% (1.0) | 0.95 / 3.06 | 4.4 |
| last_manifest | committed | no build | 400 | 79% | 20% | 1.14 | 8.0% | - | - | 5.4 |
| last_manifest | committed | **built** | 400 | 95% | 4% | 0.43 | 1.8% | 100% (1.0) | 1.10 / 3.33 | 5.1 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| last_manifest | no build | 400 | 76% | 3% | 0.45 | 0.0% | - | - | 4.8 |
| last_manifest | **built** | 400 | 81% | 2% | 0.27 | 0.0% | 100% (1.0) | 0.01 / 2.96 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
