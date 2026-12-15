# Cash In as a move (2026-12-13)

`node scripts/sim-cashin-move.mjs 20 30 2026-12-13`. Real fight code, hands-off. Measurement only. 450000 fights. Why: `docs/sims/spotter-group-2026-12-12.md` found a Cash In payload is capped by the carrier's two shots a fight.

- **The move:** once a fight, the first time the carrier attacks with two or more enemies carrying a status, one round through up to three of them, the most loaded first, each dealing 10 HP more for each status it carries (at most 3). A gun, like Ricochet.
- **The third piece**, on the third-best fighter: nothing; the old payload (+10 on every hit of theirs); the move at +10 and at +20 (a variant registered here only); Ricochet (the move that holds the slot today). 20 crews, 30 fights a crew a job, 2 jobs, 5 mixes. Group-marking Spotter's Eye is also registered here only.

## steady: clean wins by mix (none → payload +10 → move +10 → move +20 → Ricochet)

| Crew | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 95 → 95 → 93 → 93 → 95 | 47 → 47 → 45 → 45 → 57 | 79 → 79 → 77 → 77 → 88 | 83 → 83 → 81 → 81 → 87 | 11 → 11 → 11 → 11 → 19 |
| Incendiary + Spotter’s Eye (two) | 95 → 96 → 93 → 93 → 95 | 47 → 50 → 46 → 46 → 57 | 79 → 80 → 77 → 77 → 88 | 83 → 83 → 81 → 81 → 87 | 11 → 12 → 11 → 11 → 19 |
| Contagion + Incendiary (two) | 96 → 97 → 93 → 93 → 95 | 56 → 57 → 53 → 53 → 63 | 85 → 84 → 81 → 81 → 89 | 84 → 85 → 81 → 81 → 87 | 14 → 15 → 14 → 14 → 22 |
| Incendiary + Spotter’s Eye, group (two) | 95 → 96 → 94 → 95 → 95 | 47 → 50 → 53 → 53 → 57 | 79 → 81 → 79 → 79 → 88 | 83 → 82 → 84 → 84 → 87 | 11 → 13 → 18 → 19 → 19 |
| Spotter’s Eye, group (one) | 94 → 95 → 92 → 92 → 94 | 43 → 44 → 47 → 47 → 54 | 78 → 79 → 79 → 79 → 88 | 82 → 82 → 82 → 82 → 86 | 10 → 11 → 14 → 15 → 18 |

## committed: clean wins by mix (none → payload +10 → move +10 → move +20 → Ricochet)

| Crew | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 96 → 96 → 93 → 93 → 95 | 48 → 48 → 46 → 46 → 56 | 80 → 81 → 78 → 78 → 89 | 83 → 83 → 81 → 81 → 87 | 12 → 12 → 11 → 11 → 20 |
| Incendiary + Spotter’s Eye (two) | 96 → 96 → 93 → 93 → 95 | 48 → 51 → 47 → 47 → 56 | 80 → 81 → 79 → 79 → 89 | 83 → 83 → 81 → 81 → 87 | 12 → 13 → 12 → 12 → 20 |
| Contagion + Incendiary (two) | 97 → 98 → 94 → 94 → 96 | 57 → 57 → 53 → 53 → 64 | 86 → 85 → 82 → 82 → 90 | 84 → 85 → 81 → 81 → 87 | 15 → 16 → 15 → 15 → 23 |
| Incendiary + Spotter’s Eye, group (two) | 96 → 96 → 95 → 95 → 95 | 48 → 51 → 53 → 53 → 56 | 80 → 82 → 81 → 81 → 89 | 83 → 82 → 84 → 84 → 87 | 12 → 14 → 19 → 21 → 20 |
| Spotter’s Eye, group (one) | 95 → 95 → 93 → 93 → 95 | 44 → 45 → 48 → 48 → 54 | 79 → 80 → 80 → 80 → 88 | 82 → 82 → 82 → 82 → 86 | 11 → 11 → 14 → 16 → 19 |

## How often the move fires, and what it does (every mix)

| Risk | Crew | Third piece | Clean win | Fights where it fired | Strikes a fight | Statuses cashed a fight | A death in a fight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| steady | Incendiary (one applier) | none | 63% | - | - | - | 0% |
| steady | Incendiary (one applier) | payload +10 | 63% | - | - | 0.28 | 0% |
| steady | Incendiary (one applier) | move +10 | 61% | 0% | 0.00 | 0.00 | 0% |
| steady | Incendiary (one applier) | move +20 | 61% | 0% | 0.00 | 0.00 | 0% |
| steady | Incendiary (one applier) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Incendiary + Spotter’s Eye (two) | none | 63% | - | - | - | 0% |
| steady | Incendiary + Spotter’s Eye (two) | payload +10 | 64% | - | - | 0.66 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | move +10 | 62% | 8% | 0.15 | 0.11 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | move +20 | 62% | 8% | 0.15 | 0.11 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Contagion + Incendiary (two) | none | 67% | - | - | - | 0% |
| steady | Contagion + Incendiary (two) | payload +10 | 67% | - | - | 0.62 | 0% |
| steady | Contagion + Incendiary (two) | move +10 | 64% | 7% | 0.14 | 0.10 | 0% |
| steady | Contagion + Incendiary (two) | move +20 | 64% | 7% | 0.14 | 0.10 | 0% |
| steady | Contagion + Incendiary (two) | Ricochet | 71% | 95% (Ricochet) | - | - | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | none | 63% | - | - | - | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | payload +10 | 64% | - | - | 0.94 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | move +10 | 66% | 43% | 1.18 | 0.78 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | move +20 | 66% | 43% | 1.18 | 0.78 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Spotter’s Eye, group (one) | none | 61% | - | - | - | 0% |
| steady | Spotter’s Eye, group (one) | payload +10 | 62% | - | - | 0.46 | 0% |
| steady | Spotter’s Eye, group (one) | move +10 | 63% | 28% | 0.74 | 0.42 | 0% |
| steady | Spotter’s Eye, group (one) | move +20 | 63% | 28% | 0.74 | 0.42 | 0% |
| steady | Spotter’s Eye, group (one) | Ricochet | 68% | 95% (Ricochet) | - | - | 0% |
| committed | Incendiary (one applier) | none | 64% | - | - | - | 3% |
| committed | Incendiary (one applier) | payload +10 | 64% | - | - | 0.32 | 3% |
| committed | Incendiary (one applier) | move +10 | 62% | 0% | 0.00 | 0.00 | 3% |
| committed | Incendiary (one applier) | move +20 | 62% | 0% | 0.00 | 0.00 | 3% |
| committed | Incendiary (one applier) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Incendiary + Spotter’s Eye (two) | none | 64% | - | - | - | 3% |
| committed | Incendiary + Spotter’s Eye (two) | payload +10 | 65% | - | - | 0.79 | 3% |
| committed | Incendiary + Spotter’s Eye (two) | move +10 | 62% | 9% | 0.19 | 0.14 | 3% |
| committed | Incendiary + Spotter’s Eye (two) | move +20 | 62% | 9% | 0.19 | 0.14 | 3% |
| committed | Incendiary + Spotter’s Eye (two) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Contagion + Incendiary (two) | none | 68% | - | - | - | 2% |
| committed | Contagion + Incendiary (two) | payload +10 | 68% | - | - | 0.72 | 2% |
| committed | Contagion + Incendiary (two) | move +10 | 65% | 8% | 0.16 | 0.12 | 2% |
| committed | Contagion + Incendiary (two) | move +20 | 65% | 8% | 0.16 | 0.12 | 2% |
| committed | Contagion + Incendiary (two) | Ricochet | 72% | 96% (Ricochet) | - | - | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | none | 64% | - | - | - | 3% |
| committed | Incendiary + Spotter’s Eye, group (two) | payload +10 | 65% | - | - | 1.11 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | move +10 | 66% | 48% | 1.29 | 0.86 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | move +20 | 67% | 48% | 1.29 | 0.86 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Spotter’s Eye, group (one) | none | 62% | - | - | - | 3% |
| committed | Spotter’s Eye, group (one) | payload +10 | 63% | - | - | 0.55 | 3% |
| committed | Spotter’s Eye, group (one) | move +10 | 63% | 31% | 0.82 | 0.47 | 3% |
| committed | Spotter’s Eye, group (one) | move +20 | 64% | 31% | 0.82 | 0.47 | 2% |
| committed | Spotter’s Eye, group (one) | Ricochet | 68% | 96% (Ricochet) | - | - | 2% |

Deaths on cautious or steady: **none**.
