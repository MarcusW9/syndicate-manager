# Fights with the roster at each job's gate (2026-12-04-off_the_pace)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-off_the_pace off_the_pace`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 3 | 4/4 | 7 | 6 / 8 / 10 | 7 / 9 / 10 | 5 / 6 / 8 |
| 15 | 6 | 4/4 | 8 | 5 / 8 / 10 | 6 / 9 / 10 | 5 / 6 / 8 |
| 35 | 18 | 4/4 | 10 | 6 / 9 / 12 | 7 / 9 / 10 | 5 / 7 / 9 |
| 60 | 21 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |
| 80 | 39 | 4/4 | 14 | 7 / 9 / 12 | 8 / 9 / 11 | 6 / 7 / 9 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off_the_pace | 16 | steady | best of roster | 400 | 89% | 89% | 11% | 0% | 0.00 | 0.11 | 0.0% |
| off_the_pace | 16 | steady | first 4 | 400 | 23% | 23% | 77% | 0% | 0.00 | 0.80 | 0.0% |
| off_the_pace | 16 | committed | best of roster | 400 | 98% | 98% | 2% | 0% | 0.00 | 0.14 | 0.5% |
| off_the_pace | 16 | committed | first 4 | 400 | 53% | 53% | 48% | 0% | 0.00 | 2.28 | 12.8% |

## Against the declared targets (best team)

- off_the_pace: a death in 0.5% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off_the_pace | steady | no build | 400 | 89% | 0% | 0.11 | 0.0% | - | - | 5.6 |
| off_the_pace | steady | **built** | 400 | 98% | 0% | 0.04 | 0.0% | 100% (1.0) | 0.37 / 3.88 | 2.8 |
| off_the_pace | committed | no build | 400 | 98% | 0% | 0.14 | 0.5% | - | - | 6.0 |
| off_the_pace | committed | **built** | 400 | 100% | 0% | 0.02 | 0.0% | 100% (1.0) | 0.41 / 3.95 | 2.8 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off_the_pace | no build | 400 | 80% | 0% | 0.20 | 0.0% | - | - | 7.0 |
| off_the_pace | **built** | 400 | 91% | 0% | 0.09 | 0.0% | 100% (1.0) | 0.19 / 7.87 | 5.6 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
