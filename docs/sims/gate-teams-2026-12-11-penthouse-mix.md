# Fights with the roster at each job's gate (2026-12-11-penthouse-mix)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-11-penthouse-mix penthouse`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 4/4 | 8 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 15 | 7 | 4/4 | 7 | 6 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 16 | 4/4 | 10 | 5 / 8 / 10 | 7 / 10 / 11 | 6 / 6 / 8 |
| 60 | 24 | 4/4 | 14 | 6 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |
| 80 | 31 | 4/4 | 14 | 7 / 9 / 12 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | 19 | steady | best of roster | 400 | 60% | 82% | 18% | 12% | 0.30 | 0.87 | 0.0% |
| penthouse | 19 | steady | first 4 | 400 | 17% | 45% | 55% | 19% | 0.51 | 1.36 | 0.0% |
| penthouse | 19 | committed | best of roster | 400 | 82% | 100% | 0% | 16% | 0.43 | 1.08 | 8.5% |
| penthouse | 19 | committed | first 4 | 400 | 41% | 100% | 0% | 58% | 1.59 | 2.48 | 24.0% |

## Against the declared targets (best team)

- penthouse: left behind 12% on steady (within 15%)
- penthouse: a death in 8.5% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | steady | no build | 400 | 60% | 12% | 0.87 | 0.0% | - | - | 4.6 |
| penthouse | steady | **built** | 400 | 61% | 4% | 0.54 | 0.0% | 100% (1.0) | 0.26 / 1.89 | 4.3 |
| penthouse | committed | no build | 400 | 82% | 16% | 1.08 | 8.5% | - | - | 5.3 |
| penthouse | committed | **built** | 400 | 91% | 8% | 0.70 | 4.3% | 100% (1.0) | 0.35 / 2.09 | 5.1 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| penthouse | no build | 400 | 79% | 0% | 0.20 | 0.0% | - | - | 4.5 |
| penthouse | **built** | 400 | 82% | 0% | 0.13 | 0.0% | 100% (1.0) | - | 4.6 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
