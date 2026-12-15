# Spotter's Eye marking the whole group (2026-12-12)

`node scripts/sim-spotter-group.mjs 20 30 2026-12-12`. Real fight code, hands-off. Measurement only: the group-marking Spotter exists in this sweep only. 432000 fights. Why: `docs/sims/reserve-2026-12-12.md`, the last lever, did not move Cash In.

- **The variant:** Spotter's Eye also marks every other enemy up in the target's group, on a hit and on a crack (two more pieces in the same words: `who: group`, apply `marked`). A body with a mark never takes a second.
- **The rows:** Spotter's Eye on the best runner (or the second), the third piece on the third-best fighter; each cell reads clean wins as **no third piece → with it**, under today's Spotter and the group one. 20 crews, 30 fights a crew a job, 2 jobs, 5 mixes.

## steady: clean wins by mix (no third piece → with it)

| Crew | Spotter | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- | --- |
| Spotter + Cash In | today | 94% → 94% | 43% → 45% | 78% → 78% | 82% → 82% | 10% → 11% |
| Spotter + Cash In | group | 94% → 95% | 43% → 44% | 78% → 79% | 82% → 82% | 10% → 11% |
| Incendiary + Spotter + Cash In | today | 95% → 96% | 47% → 50% | 79% → 80% | 83% → 83% | 11% → 12% |
| Incendiary + Spotter + Cash In | group | 95% → 96% | 47% → 50% | 79% → 81% | 83% → 82% | 11% → 13% |
| Contagion + Spotter + Cash In | today | 95% → 95% | 50% → 52% | 83% → 83% | 82% → 83% | 12% → 14% |
| Contagion + Spotter + Cash In | group | 95% → 96% | 50% → 53% | 83% → 84% | 82% → 82% | 12% → 14% |
| Ricochet + Spotter, Pinning Shot + Cash In | today | 95% → 96% | 54% → 56% | 88% → 89% | 86% → 87% | 16% → 17% |
| Ricochet + Spotter, Pinning Shot + Cash In | group | 95% → 96% | 54% → 54% | 88% → 88% | 86% → 87% | 16% → 17% |
| Spotter + Breacher | today | 94% → 94% | 43% → 46% | 78% → 78% | 82% → 83% | 10% → 10% |
| Spotter + Breacher | group | 94% → 94% | 43% → 47% | 78% → 78% | 82% → 82% | 10% → 10% |
| Spotter + Rout | today | 94% → 94% | 43% → 51% | 78% → 80% | 82% → 82% | 10% → 13% |
| Spotter + Rout | group | 94% → 94% | 43% → 52% | 78% → 80% | 82% → 82% | 10% → 13% |

## committed: clean wins by mix (no third piece → with it)

| Crew | Spotter | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- | --- |
| Spotter + Cash In | today | 95% → 95% | 44% → 45% | 79% → 79% | 82% → 82% | 11% → 11% |
| Spotter + Cash In | group | 95% → 95% | 44% → 45% | 79% → 80% | 82% → 82% | 11% → 11% |
| Incendiary + Spotter + Cash In | today | 96% → 96% | 48% → 51% | 80% → 81% | 83% → 83% | 12% → 13% |
| Incendiary + Spotter + Cash In | group | 96% → 96% | 48% → 51% | 80% → 82% | 83% → 82% | 12% → 14% |
| Contagion + Spotter + Cash In | today | 95% → 96% | 51% → 53% | 84% → 84% | 82% → 83% | 13% → 14% |
| Contagion + Spotter + Cash In | group | 95% → 96% | 51% → 54% | 84% → 85% | 82% → 82% | 13% → 16% |
| Ricochet + Spotter, Pinning Shot + Cash In | today | 96% → 96% | 55% → 57% | 88% → 89% | 87% → 87% | 18% → 19% |
| Ricochet + Spotter, Pinning Shot + Cash In | group | 96% → 97% | 55% → 54% | 88% → 89% | 87% → 87% | 18% → 20% |
| Spotter + Breacher | today | 95% → 95% | 44% → 47% | 79% → 79% | 82% → 83% | 11% → 11% |
| Spotter + Breacher | group | 95% → 95% | 44% → 48% | 79% → 79% | 82% → 83% | 11% → 11% |
| Spotter + Rout | today | 95% → 95% | 44% → 52% | 79% → 81% | 82% → 82% | 11% → 14% |
| Spotter + Rout | group | 95% → 95% | 44% → 52% | 79% → 81% | 82% → 82% | 11% → 14% |

## What each piece did (with the third piece, every mix)

| Risk | Crew | Spotter | Marks put on a fight | Cash In hits a fight (statuses a hit) | Breacher exposes a fight | Rout shakes a fight | Rounds a fight | A death in a fight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steady | Spotter + Cash In | today | 0.93 | 0.29 (1.00) | - | - | 5.7 | 0% |
| steady | Spotter + Cash In | group | 2.14 | 0.46 (1.00) | - | - | 5.6 | 0% |
| steady | Incendiary + Spotter + Cash In | today | 1.38 | 0.61 (1.08) | - | - | 5.6 | 0% |
| steady | Incendiary + Spotter + Cash In | group | 3.40 | 0.83 (1.13) | - | - | 5.6 | 0% |
| steady | Contagion + Spotter + Cash In | today | 1.39 | 0.61 (1.05) | - | - | 5.6 | 0% |
| steady | Contagion + Spotter + Cash In | group | 3.39 | 0.83 (1.12) | - | - | 5.6 | 0% |
| steady | Ricochet + Spotter, Pinning Shot + Cash In | today | 2.28 | 0.66 (1.04) | - | - | 5.5 | 0% |
| steady | Ricochet + Spotter, Pinning Shot + Cash In | group | 3.77 | 0.75 (1.06) | - | - | 5.5 | 0% |
| steady | Spotter + Breacher | today | 0.89 | - | 0.25 | - | 5.7 | 0% |
| steady | Spotter + Breacher | group | 2.09 | - | 0.29 | - | 5.7 | 0% |
| steady | Spotter + Rout | today | 0.92 | - | - | 0.34 | 5.6 | 0% |
| steady | Spotter + Rout | group | 2.14 | - | - | 0.35 | 5.6 | 0% |
| committed | Spotter + Cash In | today | 1.03 | 0.34 (1.00) | - | - | 6.4 | 3% |
| committed | Spotter + Cash In | group | 2.26 | 0.55 (1.00) | - | - | 6.4 | 3% |
| committed | Incendiary + Spotter + Cash In | today | 1.52 | 0.73 (1.07) | - | - | 6.3 | 3% |
| committed | Incendiary + Spotter + Cash In | group | 3.57 | 0.99 (1.13) | - | - | 6.3 | 2% |
| committed | Contagion + Spotter + Cash In | today | 1.52 | 0.73 (1.05) | - | - | 6.3 | 2% |
| committed | Contagion + Spotter + Cash In | group | 3.56 | 0.98 (1.12) | - | - | 6.3 | 2% |
| committed | Ricochet + Spotter, Pinning Shot + Cash In | today | 2.39 | 0.74 (1.04) | - | - | 6.1 | 2% |
| committed | Ricochet + Spotter, Pinning Shot + Cash In | group | 3.92 | 0.86 (1.06) | - | - | 6.1 | 2% |
| committed | Spotter + Breacher | today | 0.97 | - | 0.27 | - | 6.4 | 3% |
| committed | Spotter + Breacher | group | 2.20 | - | 0.31 | - | 6.4 | 3% |
| committed | Spotter + Rout | today | 1.00 | - | - | 0.35 | 6.3 | 3% |
| committed | Spotter + Rout | group | 2.24 | - | - | 0.37 | 6.3 | 3% |

Deaths on cautious or steady: **none**.
