# Fights with the roster at each job's gate (2026-12-11-penthouse-base)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-penthouse-base penthouse`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 14 | 4/4 | 10 | 6 / 8 / 10 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 28 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 42 | 4/4 | 14 | 6 / 9 / 12 | 8 / 11 / 12 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | 19 | steady | best of roster | 400 | 57% | 79% | 21% | 11% | 0.28 | 0.81 | 0.0% |
| penthouse | 19 | steady | first 4 | 400 | 15% | 42% | 58% | 19% | 0.52 | 1.41 | 0.0% |
| penthouse | 19 | committed | best of roster | 400 | 78% | 100% | 0% | 19% | 0.47 | 1.22 | 11.0% |
| penthouse | 19 | committed | first 4 | 400 | 34% | 100% | 0% | 63% | 1.84 | 2.83 | 25.3% |

## Against the declared targets (best team)

- penthouse: left behind 11% on steady (within 15%)
- penthouse: a death in 11.0% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | steady | no build | 400 | 57% | 11% | 0.81 | 0.0% | - | - | 4.5 |
| penthouse | steady | **built** | 400 | 59% | 2% | 0.47 | 0.0% | 100% (1.0) | 0.50 / 2.10 | 4.2 |
| penthouse | committed | no build | 400 | 78% | 19% | 1.22 | 11.0% | - | - | 5.3 |
| penthouse | committed | **built** | 400 | 94% | 5% | 0.68 | 3.0% | 100% (1.0) | 0.71 / 2.48 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | no build | 400 | 79% | 1% | 0.22 | 0.0% | - | - | 4.6 |
| penthouse | **built** | 400 | 80% | 1% | 0.18 | 0.0% | 100% (1.0) | - | 4.7 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
