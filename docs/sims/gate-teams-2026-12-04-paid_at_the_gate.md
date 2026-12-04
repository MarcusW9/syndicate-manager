# Fights with the roster at each job's gate (2026-12-04-paid_at_the_gate)

`node scripts/sim-gate-teams.mjs 4 100 2026-12-04-paid_at_the_gate paid_at_the_gate`. Real fight code. 4 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 100 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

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
| paid_at_the_gate | 19 | steady | best of roster | 300 | 61% | 92% | 8% | 24% | 0.71 | 1.12 | 0.0% |
| paid_at_the_gate | 19 | steady | first 4 | 300 | 9% | 44% | 56% | 31% | 0.93 | 1.83 | 0.0% |
| paid_at_the_gate | 19 | committed | best of roster | 300 | 68% | 100% | 0% | 32% | 0.85 | 1.29 | 9.7% |
| paid_at_the_gate | 19 | committed | first 4 | 300 | 26% | 100% | 0% | 72% | 2.08 | 3.05 | 28.0% |

## Against the declared targets (best team)

- paid_at_the_gate: left behind 24% on steady (over 15%)
- paid_at_the_gate: a death in 9.7% on committed (over 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| paid_at_the_gate | steady | no build | 300 | 61% | 24% | 1.12 | 0.0% | - | - | 5.4 |
| paid_at_the_gate | steady | **built** | 300 | 72% | 3% | 0.23 | 0.0% | 100% (1.0) | 0.93 / 3.67 | 4.7 |
| paid_at_the_gate | committed | no build | 300 | 68% | 32% | 1.29 | 9.7% | - | - | 5.6 |
| paid_at_the_gate | committed | **built** | 300 | 95% | 5% | 0.29 | 1.7% | 100% (1.0) | 1.19 / 3.81 | 5.1 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| paid_at_the_gate | no build | 300 | 76% | 5% | 0.37 | 0.0% | - | - | 4.9 |
| paid_at_the_gate | **built** | 300 | 74% | 3% | 0.21 | 0.0% | 100% (1.0) | 0.10 / 3.52 | 4.8 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
