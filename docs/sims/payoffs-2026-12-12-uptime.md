# Combo batch 1: the payoffs beside what they read (2026-12-12-uptime)

`node scripts/sim-payoffs.mjs 20 30 2026-12-12-uptime`. Real fight code, hands-off. Measurement only. Pieces: `drafts/PROPOSAL-combo-batch-1.md`.

- Each row is build A on the best combat runner and build B on the next best; its control is the same crew with the payoff taken off. Crews, jobs and mixes as `scripts/sim-combos.mjs`: 20 crews, 30 fights a crew a job, 2 jobs, 5 mixes, cautious, steady and committed. 666000 fights.
- **Fires** is the payoff's own count a fight: Cash In, statuses cashed; Corrosive, bodies exposed; Second Wind, moves given back; Chain Reaction, bursts (then the bodies the burst reached and dropped).
- Flags: a clean-win gain over the control above 15 points, or a loss beyond 3.

## steady

| Payoff | Row (A / B) | the job's own: clean (vs control) | armoured: clean (vs control) | swarm: clean (vs control) | synthetic: clean (vs control) | mixed: clean (vs control) | Fires a fight (all mixes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cash In | Cash In / nothing | 94% (+0) | 43% (+0) | 78% (+0) | 82% (+0) | 10% (+0) | 0.00 hits, 0.00 statuses |
| Cash In | Incendiary Rounds / Cash In | 95% (0) | 47% (+0) | 79% (+0) | 83% (-1) | 11% (+1) | 0.33 hits, 0.33 statuses |
| Cash In | Contagion Vector / Cash In | 95% (+0) | 50% (-1) | 83% (0) | 82% (0) | 13% (+1) | 0.29 hits, 0.29 statuses |
| Cash In | Spotter’s Eye / Cash In | 94% (+0) | 45% (+2) | 78% (+0) | 81% (0) | 11% (+1) | 0.34 hits, 0.34 statuses |
| Cash In | Pinning Shot / Cash In | 90% (+0) | 39% (0) | 76% (0) | 77% (0) | 10% (+0) | 0.25 hits, 0.25 statuses |
| Cash In | Ricochet + Incendiary Rounds / Pinning Shot + Cash In | 96% (0) | 67% (+0) | 89% (0) | 89% (-1) | 21% (+1) | 0.92 hits, 0.92 statuses |
| Cash In (no aim) | Incendiary Rounds / Cash In (no aim) | 95% (+0) | 48% (+1) | 79% (+0) | 83% (+0) | 11% (+0) | 0.28 hits, 0.28 statuses |
| Cash In (no aim) | Contagion Vector / Cash In (no aim) | 95% (+0) | 50% (+0) | 83% (+0) | 82% (+0) | 13% (+1) | 0.23 hits, 0.23 statuses |
| Cash In (no aim) | Spotter’s Eye / Cash In (no aim) | 95% (+0) | 44% (+1) | 78% (+0) | 82% (+0) | 10% (+0) | 0.29 hits, 0.29 statuses |
| Cash In (no aim) | Pinning Shot / Cash In (no aim) | 90% (+0) | 39% (0) | 76% (0) | 77% (0) | 10% (+0) | 0.25 hits, 0.25 statuses |
| Cash In (no aim) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (no aim) | 96% (+0) | 68% (+1) | 89% (+0) | 89% (0) | 21% (+1) | 0.73 hits, 0.73 statuses |
| Corrosive | Corrosive / nothing | 94% (+0) | 43% (+0) | 78% (+0) | 82% (+0) | 10% (+0) | 0.00 |
| Corrosive | Incendiary Rounds / Corrosive | 95% (+0) | 47% (+0) | 79% (+0) | 83% (+0) | 11% (+0) | 0.07 |
| Corrosive | Contagion Vector / Corrosive | 95% (+0) | 50% (+0) | 83% (+0) | 82% (+0) | 12% (+0) | 0.09 |
| Corrosive | Cytotoxic Vector / Corrosive | 94% (+0) | 47% (+0) | 79% (+0) | 82% (+0) | 11% (+0) | 0.03 |
| Second Wind | Ricochet + Second Wind / nothing | 93% (+0) | 51% (+0) | 84% (+0) | 83% (+0) | 16% (+0) | 0.00 |
| Second Wind | Ricochet + Second Wind / Incendiary Rounds | 94% (+0) | 56% (+1) | 85% (+0) | 85% (+1) | 18% (+2) | 0.17 |
| Second Wind | Ricochet + Second Wind / Spotter’s Eye | 93% (+0) | 53% (+2) | 84% (+0) | 84% (+1) | 17% (+1) | 0.18 |
| Second Wind | Through and Through + Second Wind / Contagion Vector | 91% (+0) | 50% (+0) | 80% (+0) | 79% (+0) | 15% (+0) | 0.13 |
| Chain Reaction | Chain Reaction / nothing | 94% (+0) | 43% (+0) | 78% (+0) | 82% (+0) | 10% (+0) | 0.00 (0.00 reached, 0.00 dropped) |
| Chain Reaction | Chain Reaction + Incendiary Rounds / nothing | 95% (0) | 53% (+6) | 81% (+2) | 85% (+2) | 12% (+2) | 0.40 (1.21 reached, 0.08 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / nothing | 95% (+0) | 53% (+3) | 83% (+0) | 82% (0) | 14% (+2) | 0.29 (0.91 reached, 0.07 dropped) |
| Chain Reaction | Chain Reaction / Incendiary Rounds | 96% (+0) | 52% (+2) | 81% (+0) | 84% (+0) | 14% (+1) | 0.13 (0.37 reached, 0.01 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / Incendiary Rounds | 96% (0) | 60% (+3) | 85% (0) | 84% (+0) | 17% (+3) | 0.36 (1.13 reached, 0.06 dropped) |


## committed

| Payoff | Row (A / B) | the job's own: clean (vs control) | armoured: clean (vs control) | swarm: clean (vs control) | synthetic: clean (vs control) | mixed: clean (vs control) | Fires a fight (all mixes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cash In | Cash In / nothing | 95% (+0) | 44% (+0) | 79% (+0) | 82% (+0) | 11% (+0) | 0.00 hits, 0.00 statuses |
| Cash In | Incendiary Rounds / Cash In | 95% (0) | 48% (0) | 80% (+0) | 83% (0) | 12% (+0) | 0.38 hits, 0.38 statuses |
| Cash In | Contagion Vector / Cash In | 95% (+0) | 50% (-1) | 84% (0) | 82% (0) | 14% (+1) | 0.33 hits, 0.33 statuses |
| Cash In | Spotter’s Eye / Cash In | 95% (+0) | 45% (+2) | 79% (+0) | 82% (0) | 12% (+1) | 0.41 hits, 0.41 statuses |
| Cash In | Pinning Shot / Cash In | 91% (+0) | 39% (0) | 77% (0) | 77% (0) | 11% (+1) | 0.27 hits, 0.27 statuses |
| Cash In | Ricochet + Incendiary Rounds / Pinning Shot + Cash In | 96% (0) | 68% (+0) | 90% (+0) | 89% (-1) | 24% (+1) | 0.99 hits, 0.99 statuses |
| Cash In (no aim) | Incendiary Rounds / Cash In (no aim) | 96% (+0) | 49% (+1) | 80% (+0) | 84% (+0) | 12% (+0) | 0.32 hits, 0.32 statuses |
| Cash In (no aim) | Contagion Vector / Cash In (no aim) | 95% (+0) | 51% (+0) | 84% (+0) | 82% (+0) | 13% (+0) | 0.26 hits, 0.26 statuses |
| Cash In (no aim) | Spotter’s Eye / Cash In (no aim) | 95% (+1) | 45% (+1) | 79% (+0) | 82% (+0) | 11% (+0) | 0.34 hits, 0.34 statuses |
| Cash In (no aim) | Pinning Shot / Cash In (no aim) | 91% (+0) | 39% (0) | 77% (0) | 77% (0) | 11% (+1) | 0.27 hits, 0.27 statuses |
| Cash In (no aim) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (no aim) | 97% (+0) | 68% (+1) | 90% (+0) | 89% (0) | 23% (+1) | 0.78 hits, 0.78 statuses |
| Corrosive | Corrosive / nothing | 95% (+0) | 44% (+0) | 79% (+0) | 82% (+0) | 11% (+0) | 0.00 |
| Corrosive | Incendiary Rounds / Corrosive | 96% (+0) | 48% (+0) | 80% (+0) | 84% (+0) | 12% (+0) | 0.08 |
| Corrosive | Contagion Vector / Corrosive | 95% (+0) | 51% (0) | 84% (+0) | 82% (+0) | 13% (0) | 0.09 |
| Corrosive | Cytotoxic Vector / Corrosive | 95% (+0) | 48% (+0) | 80% (+0) | 82% (+0) | 12% (+0) | 0.04 |
| Second Wind | Ricochet + Second Wind / nothing | 93% (+0) | 52% (+0) | 84% (+0) | 83% (+0) | 17% (+0) | 0.00 |
| Second Wind | Ricochet + Second Wind / Incendiary Rounds | 94% (+0) | 57% (+1) | 85% (+0) | 85% (+1) | 20% (+1) | 0.18 |
| Second Wind | Ricochet + Second Wind / Spotter’s Eye | 94% (+0) | 54% (+2) | 84% (+0) | 84% (+1) | 18% (+1) | 0.20 |
| Second Wind | Through and Through + Second Wind / Contagion Vector | 92% (+0) | 50% (+0) | 82% (+0) | 79% (+0) | 16% (+0) | 0.14 |
| Chain Reaction | Chain Reaction / nothing | 95% (+0) | 44% (+0) | 79% (+0) | 82% (+0) | 11% (+0) | 0.00 (0.00 reached, 0.00 dropped) |
| Chain Reaction | Chain Reaction + Incendiary Rounds / nothing | 96% (+0) | 54% (+6) | 82% (+2) | 85% (+2) | 14% (+2) | 0.43 (1.26 reached, 0.09 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / nothing | 95% (+0) | 54% (+3) | 84% (+0) | 82% (0) | 16% (+3) | 0.31 (0.96 reached, 0.07 dropped) |
| Chain Reaction | Chain Reaction / Incendiary Rounds | 97% (+0) | 53% (+2) | 81% (+0) | 85% (+1) | 14% (+1) | 0.13 (0.39 reached, 0.01 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / Incendiary Rounds | 97% (0) | 60% (+3) | 86% (+0) | 85% (+0) | 19% (+4) | 0.38 (1.18 reached, 0.07 dropped) |

Committed fights with a death: 164 rows with any; the highest mixed, Incendiary Rounds / nothing: 11%.

## Flags

None.

Deaths on cautious or steady: **none**.
