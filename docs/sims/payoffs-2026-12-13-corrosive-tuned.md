# Combo batch 1: the payoffs beside what they read (2026-12-13-corrosive-tuned)

`node scripts/sim-payoffs.mjs 10 20 2026-12-13-corrosive-tuned`. Real fight code, hands-off. Measurement only. Pieces: `drafts/PROPOSAL-combo-batch-1.md`.

- Each row is build A on the best combat runner and build B on the next best; its control is the same crew with the payoff taken off. Crews, jobs and mixes as `scripts/sim-combos.mjs`: 10 crews, 20 fights a crew a job, 2 jobs, 5 mixes, cautious, steady and committed. 222000 fights.
- **Fires** is the payoff's own count a fight: Cash In, statuses cashed; Corrosive, bodies exposed; Second Wind, moves given back; Chain Reaction, bursts (then the bodies the burst reached and dropped).
- Flags: a clean-win gain over the control above 15 points, or a loss beyond 3.

## steady

| Payoff | Row (A / B) | the job's own: clean (vs control) | armoured: clean (vs control) | swarm: clean (vs control) | synthetic: clean (vs control) | mixed: clean (vs control) | Fires a fight (all mixes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cash In (rider) | Cash In (rider) / nothing | 94% (+0) | 37% (+0) | 76% (+0) | 81% (+0) | 7% (+0) | 0.00 hits, 0.00 statuses |
| Cash In (rider) | Incendiary Rounds / Cash In (rider) | 94% (-1) | 45% (+1) | 78% (+0) | 81% (-1) | 8% (+0) | 0.31 hits, 0.31 statuses |
| Cash In (rider) | Contagion Vector / Cash In (rider) | 94% (+1) | 44% (+0) | 82% (-1) | 80% (-1) | 10% (+1) | 0.25 hits, 0.25 statuses |
| Cash In (rider) | Spotter’s Eye / Cash In (rider) | 94% (+0) | 40% (+4) | 76% (+0) | 80% (-1) | 7% (+0) | 0.33 hits, 0.33 statuses |
| Cash In (rider) | Pinning Shot / Cash In (rider) | 90% (+0) | 33% (0) | 78% (+0) | 76% (+0) | 7% (+1) | 0.28 hits, 0.28 statuses |
| Cash In (rider) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (rider) | 97% (0) | 65% (+1) | 91% (+0) | 89% (-1) | 15% (+2) | 0.92 hits, 0.92 statuses |
| Cash In (no aim) | Incendiary Rounds / Cash In (no aim) | 95% (+0) | 45% (+1) | 78% (+0) | 82% (+0) | 8% (+1) | 0.27 hits, 0.27 statuses |
| Cash In (no aim) | Contagion Vector / Cash In (no aim) | 94% (+1) | 44% (+1) | 83% (+0) | 81% (+0) | 10% (+1) | 0.20 hits, 0.20 statuses |
| Cash In (no aim) | Spotter’s Eye / Cash In (no aim) | 94% (+0) | 40% (+3) | 76% (+0) | 81% (+0) | 8% (+1) | 0.28 hits, 0.28 statuses |
| Cash In (no aim) | Pinning Shot / Cash In (no aim) | 90% (+0) | 33% (0) | 78% (+0) | 76% (+0) | 7% (+1) | 0.27 hits, 0.27 statuses |
| Cash In (no aim) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (no aim) | 97% (+0) | 65% (+1) | 91% (+0) | 89% (-1) | 16% (+2) | 0.73 hits, 0.74 statuses |
| Corrosive | Corrosive / nothing | 94% (+0) | 37% (+0) | 76% (+0) | 81% (+0) | 7% (+0) | 0.00 |
| Corrosive | Incendiary Rounds / Corrosive | 95% (+0) | 43% (+0) | 77% (+0) | 82% (+0) | 8% (+0) | 0.11 |
| Corrosive | Contagion Vector / Corrosive | 94% (+0) | 44% (+1) | 82% (+0) | 81% (+0) | 9% (+0) | 0.10 |
| Corrosive | Cytotoxic Vector / Corrosive | 94% (+0) | 43% (+0) | 77% (+0) | 81% (+0) | 8% (+0) | 0.05 |
| Second Wind | Ricochet + Second Wind / nothing | 93% (+0) | 46% (+0) | 85% (+0) | 81% (+0) | 14% (+0) | 0.00 |
| Second Wind | Ricochet + Second Wind / Incendiary Rounds | 94% (+0) | 52% (+0) | 87% (+0) | 83% (+1) | 14% (+0) | 0.08 |
| Second Wind | Ricochet + Second Wind / Spotter’s Eye | 94% (+1) | 47% (+1) | 85% (+0) | 83% (+1) | 14% (0) | 0.10 |
| Second Wind | Through and Through + Second Wind / Contagion Vector | 91% (+0) | 43% (+0) | 80% (+0) | 77% (+0) | 13% (+0) | 0.08 |
| Chain Reaction | Chain Reaction / nothing | 94% (+0) | 37% (+0) | 76% (+0) | 81% (+0) | 7% (+0) | 0.00 (0.00 reached, 0.00 dropped) |
| Chain Reaction | Chain Reaction + Incendiary Rounds / nothing | 95% (+1) | 50% (+7) | 79% (+2) | 83% (+1) | 10% (+2) | 0.43 (1.31 reached, 0.09 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / nothing | 94% (+1) | 47% (+3) | 82% (-1) | 81% (+0) | 11% (+2) | 0.30 (0.97 reached, 0.07 dropped) |
| Chain Reaction | Chain Reaction / Incendiary Rounds | 97% (+0) | 45% (+1) | 79% (0) | 83% (+0) | 9% (0) | 0.06 (0.14 reached, 0.01 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / Incendiary Rounds | 97% (+1) | 53% (+3) | 83% (-1) | 83% (+0) | 13% (+2) | 0.34 (1.06 reached, 0.07 dropped) |


## committed

| Payoff | Row (A / B) | the job's own: clean (vs control) | armoured: clean (vs control) | swarm: clean (vs control) | synthetic: clean (vs control) | mixed: clean (vs control) | Fires a fight (all mixes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cash In (rider) | Cash In (rider) / nothing | 94% (+0) | 36% (+0) | 78% (+0) | 81% (+0) | 8% (+0) | 0.00 hits, 0.00 statuses |
| Cash In (rider) | Incendiary Rounds / Cash In (rider) | 94% (-1) | 44% (+1) | 79% (+0) | 81% (-1) | 8% (+0) | 0.40 hits, 0.40 statuses |
| Cash In (rider) | Contagion Vector / Cash In (rider) | 95% (+1) | 43% (0) | 84% (-1) | 81% (-1) | 10% (+1) | 0.29 hits, 0.29 statuses |
| Cash In (rider) | Spotter’s Eye / Cash In (rider) | 94% (+0) | 40% (+4) | 78% (+0) | 81% (-1) | 8% (+0) | 0.43 hits, 0.43 statuses |
| Cash In (rider) | Pinning Shot / Cash In (rider) | 91% (+0) | 33% (0) | 79% (+0) | 76% (+0) | 7% (+0) | 0.30 hits, 0.30 statuses |
| Cash In (rider) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (rider) | 97% (-1) | 67% (+1) | 91% (+0) | 88% (-1) | 17% (+1) | 0.98 hits, 0.99 statuses |
| Cash In (no aim) | Incendiary Rounds / Cash In (no aim) | 95% (+0) | 44% (+1) | 79% (+0) | 82% (+0) | 9% (+1) | 0.33 hits, 0.33 statuses |
| Cash In (no aim) | Contagion Vector / Cash In (no aim) | 95% (+1) | 44% (+0) | 84% (+0) | 81% (+0) | 10% (+1) | 0.24 hits, 0.24 statuses |
| Cash In (no aim) | Spotter’s Eye / Cash In (no aim) | 95% (+1) | 39% (+3) | 78% (+0) | 81% (0) | 8% (+1) | 0.36 hits, 0.36 statuses |
| Cash In (no aim) | Pinning Shot / Cash In (no aim) | 91% (+0) | 33% (0) | 79% (+0) | 76% (+0) | 7% (+0) | 0.29 hits, 0.29 statuses |
| Cash In (no aim) | Ricochet + Incendiary Rounds / Pinning Shot + Cash In (no aim) | 98% (+0) | 67% (+1) | 91% (+0) | 89% (-1) | 18% (+2) | 0.78 hits, 0.78 statuses |
| Corrosive | Corrosive / nothing | 94% (+0) | 36% (+0) | 78% (+0) | 81% (+0) | 8% (+0) | 0.00 |
| Corrosive | Incendiary Rounds / Corrosive | 95% (+0) | 43% (+0) | 79% (+0) | 83% (+0) | 8% (+0) | 0.12 |
| Corrosive | Contagion Vector / Corrosive | 94% (+0) | 44% (+1) | 84% (+0) | 81% (+0) | 9% (+0) | 0.11 |
| Corrosive | Cytotoxic Vector / Corrosive | 94% (+0) | 43% (+0) | 79% (+0) | 81% (+0) | 8% (+0) | 0.06 |
| Second Wind | Ricochet + Second Wind / nothing | 93% (+0) | 48% (+0) | 86% (+0) | 81% (+0) | 15% (+0) | 0.00 |
| Second Wind | Ricochet + Second Wind / Incendiary Rounds | 95% (+0) | 52% (+0) | 87% (+0) | 83% (+1) | 17% (+0) | 0.09 |
| Second Wind | Ricochet + Second Wind / Spotter’s Eye | 94% (+1) | 48% (+1) | 86% (+0) | 83% (+2) | 15% (0) | 0.11 |
| Second Wind | Through and Through + Second Wind / Contagion Vector | 92% (+0) | 42% (+0) | 83% (+0) | 77% (+0) | 13% (+0) | 0.09 |
| Chain Reaction | Chain Reaction / nothing | 94% (+0) | 36% (+0) | 78% (+0) | 81% (+0) | 8% (+0) | 0.00 (0.00 reached, 0.00 dropped) |
| Chain Reaction | Chain Reaction + Incendiary Rounds / nothing | 96% (+1) | 50% (+7) | 81% (+1) | 83% (+1) | 10% (+2) | 0.46 (1.39 reached, 0.10 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / nothing | 95% (+1) | 47% (+4) | 84% (-1) | 81% (+0) | 12% (+3) | 0.33 (1.04 reached, 0.08 dropped) |
| Chain Reaction | Chain Reaction / Incendiary Rounds | 97% (+0) | 45% (+1) | 80% (0) | 83% (+1) | 10% (0) | 0.07 (0.15 reached, 0.01 dropped) |
| Chain Reaction | Chain Reaction + Contagion Vector / Incendiary Rounds | 98% (+1) | 54% (+4) | 84% (-2) | 83% (+1) | 14% (+3) | 0.36 (1.13 reached, 0.08 dropped) |

Committed fights with a death: 105 rows with any; the highest mixed, Cash In (rider) / nothing: 11%.

## Flags

None.

Deaths on cautious or steady: **none**.
