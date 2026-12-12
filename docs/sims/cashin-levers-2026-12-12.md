# Cash In's levers: the bonus, the appliers and the enemies' toughness (2026-12-12)

`node scripts/sim-cashin-levers.mjs 20 30 2026-12-12`. Real fight code, hands-off. Measurement only. 432000 fights. Why: `drafts/PROPOSAL-combo-batch-1.md`, the uptime pass (`docs/sims/payoffs-2026-12-12-uptime.md`).

- **Cash In:** none, today's +10 HP a status, and +20 (a variant registered in the sweep only). It sits on the crew's third-best fighter; the best and second-best carry the appliers.
- **Toughness:** *today* is `TOUGHNESS_BY_THREAT` [0, 0, 0, 0, 1, 1] (+5 HP a step; threats 4 and 5 are step 1); *tougher* is [0, 0, 0, 1, 2, 2] (threat 3 +5 HP, threats 4 and 5 +10 HP; the sweep's jobs are threats 3 and 4). Set in the sweep only.
- **Crews:** 20 (4 to 6 runners), 30 fights a crew a job, 2 jobs, 5 mixes. Each cell reads **none → +10 → +20**, clean wins.

## today toughness, steady

| Appliers | the job's own | armoured | swarm | synthetic | mixed | Rounds a fight (none) | Cash In +10: hits a fight (statuses a hit) | Cash In +20: hits a fight (statuses a hit) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 95% → 95% → 95% | 47% → 47% → 47% | 79% → 79% → 79% | 83% → 83% → 83% | 11% → 11% → 11% | 5.6 | 0.28 (1.00) | 0.28 (1.00) |
| Incendiary + Spotter’s Eye (two) | 95% → 96% → 96% | 47% → 50% → 50% | 79% → 80% → 80% | 83% → 83% → 83% | 11% → 12% → 12% | 5.6 | 0.61 (1.08) | 0.61 (1.08) |
| Contagion + Incendiary (two) | 96% → 97% → 97% | 56% → 57% → 57% | 85% → 84% → 84% | 84% → 85% → 85% | 14% → 15% → 15% | 5.6 | 0.59 (1.05) | 0.59 (1.05) |
| Ricochet + Incendiary, Pinning Shot (two) | 96% → 97% → 97% | 67% → 67% → 67% | 89% → 90% → 90% | 90% → 90% → 90% | 20% → 21% → 21% | 5.4 | 0.60 (1.05) | 0.60 (1.05) |

## today toughness, committed

| Appliers | the job's own | armoured | swarm | synthetic | mixed | Rounds a fight (none) | Cash In +10: hits a fight (statuses a hit) | Cash In +20: hits a fight (statuses a hit) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 96% → 96% → 96% | 48% → 48% → 48% | 80% → 81% → 81% | 83% → 83% → 83% | 12% → 12% → 12% | 6.3 | 0.32 (1.00) | 0.32 (1.00) |
| Incendiary + Spotter’s Eye (two) | 96% → 96% → 97% | 48% → 51% → 51% | 80% → 81% → 81% | 83% → 83% → 83% | 12% → 13% → 13% | 6.3 | 0.73 (1.07) | 0.73 (1.07) |
| Contagion + Incendiary (two) | 97% → 98% → 98% | 57% → 57% → 57% | 86% → 85% → 85% | 84% → 85% → 85% | 15% → 16% → 16% | 6.2 | 0.68 (1.05) | 0.68 (1.05) |
| Ricochet + Incendiary, Pinning Shot (two) | 97% → 97% → 97% | 68% → 68% → 68% | 90% → 90% → 90% | 90% → 90% → 90% | 23% → 24% → 24% | 6.0 | 0.67 (1.04) | 0.67 (1.04) |

## tougher toughness, steady

| Appliers | the job's own | armoured | swarm | synthetic | mixed | Rounds a fight (none) | Cash In +10: hits a fight (statuses a hit) | Cash In +20: hits a fight (statuses a hit) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 90% → 89% → 89% | 33% → 33% → 33% | 63% → 63% → 63% | 72% → 72% → 72% | 7% → 7% → 7% | 5.6 | 0.36 (1.00) | 0.36 (1.00) |
| Incendiary + Spotter’s Eye (two) | 90% → 91% → 91% | 33% → 36% → 36% | 63% → 65% → 65% | 72% → 73% → 73% | 7% → 7% → 7% | 5.6 | 0.76 (1.12) | 0.76 (1.13) |
| Contagion + Incendiary (two) | 91% → 92% → 93% | 42% → 43% → 43% | 69% → 70% → 70% | 73% → 74% → 74% | 8% → 9% → 9% | 5.5 | 0.73 (1.08) | 0.73 (1.08) |
| Ricochet + Incendiary, Pinning Shot (two) | 93% → 94% → 94% | 53% → 54% → 54% | 77% → 78% → 78% | 79% → 79% → 79% | 15% → 17% → 17% | 5.4 | 0.77 (1.07) | 0.77 (1.07) |

## tougher toughness, committed

| Appliers | the job's own | armoured | swarm | synthetic | mixed | Rounds a fight (none) | Cash In +10: hits a fight (statuses a hit) | Cash In +20: hits a fight (statuses a hit) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 90% → 90% → 90% | 34% → 33% → 34% | 63% → 63% → 64% | 72% → 72% → 72% | 7% → 7% → 7% | 6.6 | 0.43 (1.00) | 0.43 (1.00) |
| Incendiary + Spotter’s Eye (two) | 90% → 92% → 92% | 34% → 36% → 37% | 63% → 65% → 65% | 72% → 74% → 73% | 7% → 7% → 7% | 6.6 | 0.94 (1.12) | 0.94 (1.12) |
| Contagion + Incendiary (two) | 92% → 93% → 94% | 42% → 43% → 44% | 70% → 71% → 71% | 73% → 74% → 75% | 9% → 9% → 9% | 6.5 | 0.89 (1.08) | 0.89 (1.08) |
| Ricochet + Incendiary, Pinning Shot (two) | 94% → 94% → 94% | 54% → 55% → 55% | 78% → 78% → 78% | 79% → 80% → 80% | 16% → 17% → 18% | 6.4 | 0.90 (1.07) | 0.89 (1.07) |

## What the toughness does to the crew with no Cash In (committed deaths, left alone on steady)

| Toughness | Risk | Clean win, all setups, none | Rounds a fight | A death in a fight |
| --- | --- | --- | --- | --- |
| today | cautious | 58% | 5.3 | 0% |
| today | steady | 66% | 5.6 | 0% |
| today | committed | 67% | 6.2 | 2% |
| tougher | cautious | 48% | 5.3 | 0% |
| tougher | steady | 56% | 5.5 | 0% |
| tougher | committed | 57% | 6.5 | 3% |

Deaths on cautious or steady: **none**.
