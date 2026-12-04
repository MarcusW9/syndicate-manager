# Fights with the roster at each job's gate (2026-12-04-paid_at_the_gate-capped)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-paid_at_the_gate-capped paid_at_the_gate`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| paid_at_the_gate | 19 | steady | best of roster | 300 | 73% | 91% | 9% | 8% | 0.23 | 0.54 | 0.0% |
| paid_at_the_gate | 19 | steady | first 4 | 300 | 22% | 45% | 55% | 16% | 0.46 | 1.30 | 0.0% |
| paid_at_the_gate | 19 | committed | best of roster | 300 | 80% | 100% | 0% | 19% | 0.51 | 0.88 | 6.7% |
| paid_at_the_gate | 19 | committed | first 4 | 300 | 48% | 100% | 0% | 48% | 1.31 | 2.23 | 17.7% |

## Against the declared targets (best team)

- paid_at_the_gate: left behind 8% on steady (within 15%)
- paid_at_the_gate: a death in 6.7% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| paid_at_the_gate | steady | no build | 300 | 73% | 8% | 0.54 | 0.0% | - | - | 4.9 |
| paid_at_the_gate | steady | **built** | 300 | 82% | 0% | 0.12 | 0.0% | 100% (1.0) | 0.79 / 3.22 | 4.7 |
| paid_at_the_gate | committed | no build | 300 | 80% | 19% | 0.88 | 6.7% | - | - | 5.4 |
| paid_at_the_gate | committed | **built** | 300 | 98% | 2% | 0.17 | 0.3% | 100% (1.0) | 0.97 / 3.33 | 5.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| paid_at_the_gate | no build | 300 | 84% | 0% | 0.14 | 0.0% | - | - | 4.6 |
| paid_at_the_gate | **built** | 300 | 88% | 0% | 0.06 | 0.0% | 100% (1.0) | - | 4.7 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
