# Cash In as a move: the two fixes (2026-12-13)

`node scripts/sim-cashin-fixes.mjs 20 30 2026-12-13`. Real fight code, hands-off. Measurement only. 540000 fights. Why: `docs/sims/spotter-group-2026-12-12.md` found a Cash In payload is capped by the carrier's two shots a fight.

- **The burst** in every variant: once a fight, a gun, one round through up to three enemies, each hit dealing 10 HP more for each status the target carries (at most 3). They differ in when it fires and who it goes through: **as drafted** fires with two loaded enemies, through the loaded; **fix 1** fires with one, through the loaded; **fixes 1+2** fires with one, through the loaded most first and then the nearest; **no setup** fires at two enemies up, like Ricochet, loaded most first then the nearest.
- **The third piece**, on the third-best fighter: none, as drafted, fix 1, fixes 1+2, no setup, Ricochet. 20 crews, 30 fights a crew a job, 2 jobs, 5 mixes. Group-marking Spotter's Eye is also registered here only.

## steady: clean wins by mix (none → as drafted → fix 1 → fixes 1+2 → no setup → Ricochet)

| Crew | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 95 → 93 → 92 → 93 → 95 → 95 | 47 → 45 → 44 → 46 → 57 → 57 | 79 → 77 → 77 → 79 → 88 → 88 | 83 → 81 → 80 → 82 → 87 → 87 | 11 → 11 → 11 → 11 → 19 → 19 |
| Incendiary + Spotter’s Eye (two) | 95 → 93 → 94 → 95 → 95 → 95 | 47 → 46 → 47 → 51 → 58 → 57 | 79 → 77 → 78 → 80 → 88 → 88 | 83 → 81 → 81 → 84 → 87 → 87 | 11 → 11 → 13 → 14 → 19 → 19 |
| Contagion + Incendiary (two) | 96 → 93 → 93 → 94 → 95 → 95 | 56 → 53 → 54 → 58 → 63 → 63 | 85 → 81 → 80 → 82 → 90 → 89 | 84 → 81 → 81 → 83 → 87 → 87 | 14 → 14 → 14 → 19 → 22 → 22 |
| Incendiary + Spotter’s Eye, group (two) | 95 → 94 → 95 → 95 → 95 → 95 | 47 → 53 → 53 → 54 → 59 → 57 | 79 → 79 → 80 → 81 → 89 → 88 | 83 → 84 → 83 → 86 → 87 → 87 | 11 → 18 → 18 → 18 → 21 → 19 |
| Spotter’s Eye, group (one) | 94 → 92 → 93 → 93 → 95 → 94 | 43 → 47 → 47 → 48 → 55 → 54 | 78 → 79 → 80 → 80 → 88 → 88 | 82 → 82 → 81 → 82 → 86 → 86 | 10 → 14 → 14 → 14 → 19 → 18 |

## committed: clean wins by mix (none → as drafted → fix 1 → fixes 1+2 → no setup → Ricochet)

| Crew | the job's own | armoured | swarm | synthetic | mixed |
| --- | --- | --- | --- | --- | --- |
| Incendiary (one applier) | 96 → 93 → 93 → 93 → 96 → 95 | 48 → 46 → 45 → 47 → 56 → 56 | 80 → 78 → 78 → 79 → 89 → 89 | 83 → 81 → 80 → 82 → 87 → 87 | 12 → 11 → 12 → 12 → 19 → 20 |
| Incendiary + Spotter’s Eye (two) | 96 → 93 → 94 → 95 → 96 → 95 | 48 → 47 → 48 → 52 → 57 → 56 | 80 → 79 → 79 → 81 → 89 → 89 | 83 → 81 → 81 → 84 → 87 → 87 | 12 → 12 → 13 → 15 → 20 → 20 |
| Contagion + Incendiary (two) | 97 → 94 → 94 → 95 → 96 → 96 | 57 → 53 → 54 → 58 → 63 → 64 | 86 → 82 → 81 → 83 → 90 → 90 | 84 → 81 → 81 → 83 → 87 → 87 | 15 → 15 → 16 → 21 → 23 → 23 |
| Incendiary + Spotter’s Eye, group (two) | 96 → 95 → 95 → 95 → 96 → 95 | 48 → 53 → 53 → 54 → 58 → 56 | 80 → 81 → 81 → 82 → 89 → 89 | 83 → 84 → 83 → 86 → 87 → 87 | 12 → 19 → 19 → 19 → 21 → 20 |
| Spotter’s Eye, group (one) | 95 → 93 → 93 → 94 → 95 → 95 | 44 → 48 → 48 → 48 → 54 → 54 | 79 → 80 → 80 → 81 → 89 → 88 | 82 → 82 → 82 → 83 → 86 → 86 | 11 → 14 → 14 → 14 → 19 → 19 |

## How often the move fires, and what it does (every mix)

| Risk | Crew | Third piece | Clean win | Fights where it fired | Strikes a fight | Statuses cashed a fight | A death in a fight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| steady | Incendiary (one applier) | none | 63% | - | - | - | 0% |
| steady | Incendiary (one applier) | as drafted | 61% | 0% | 0.00 | 0.00 | 0% |
| steady | Incendiary (one applier) | fix 1 | 61% | 19% | 0.19 | 0.12 | 0% |
| steady | Incendiary (one applier) | fixes 1+2 | 62% | 19% | 0.50 | 0.13 | 0% |
| steady | Incendiary (one applier) | no setup | 69% | 95% | 2.75 | 0.08 | 0% |
| steady | Incendiary (one applier) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Incendiary + Spotter’s Eye (two) | none | 63% | - | - | - | 0% |
| steady | Incendiary + Spotter’s Eye (two) | as drafted | 62% | 8% | 0.15 | 0.11 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | fix 1 | 62% | 42% | 0.45 | 0.32 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | fixes 1+2 | 65% | 42% | 1.15 | 0.37 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | no setup | 69% | 95% | 2.75 | 0.19 | 0% |
| steady | Incendiary + Spotter’s Eye (two) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Contagion + Incendiary (two) | none | 67% | - | - | - | 0% |
| steady | Contagion + Incendiary (two) | as drafted | 64% | 7% | 0.14 | 0.10 | 0% |
| steady | Contagion + Incendiary (two) | fix 1 | 65% | 47% | 0.50 | 0.36 | 0% |
| steady | Contagion + Incendiary (two) | fixes 1+2 | 67% | 47% | 1.29 | 0.48 | 0% |
| steady | Contagion + Incendiary (two) | no setup | 71% | 95% | 2.75 | 0.24 | 0% |
| steady | Contagion + Incendiary (two) | Ricochet | 71% | 95% (Ricochet) | - | - | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | none | 63% | - | - | - | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | as drafted | 66% | 43% | 1.18 | 0.78 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | fix 1 | 66% | 56% | 1.29 | 0.84 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | fixes 1+2 | 67% | 56% | 1.56 | 0.86 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | no setup | 70% | 95% | 2.75 | 0.42 | 0% |
| steady | Incendiary + Spotter’s Eye, group (two) | Ricochet | 69% | 95% (Ricochet) | - | - | 0% |
| steady | Spotter’s Eye, group (one) | none | 61% | - | - | - | 0% |
| steady | Spotter’s Eye, group (one) | as drafted | 63% | 28% | 0.74 | 0.42 | 0% |
| steady | Spotter’s Eye, group (one) | fix 1 | 63% | 34% | 0.79 | 0.45 | 0% |
| steady | Spotter’s Eye, group (one) | fixes 1+2 | 63% | 34% | 0.89 | 0.45 | 0% |
| steady | Spotter’s Eye, group (one) | no setup | 68% | 95% | 2.75 | 0.23 | 0% |
| steady | Spotter’s Eye, group (one) | Ricochet | 68% | 95% (Ricochet) | - | - | 0% |
| committed | Incendiary (one applier) | none | 64% | - | - | - | 3% |
| committed | Incendiary (one applier) | as drafted | 62% | 0% | 0.00 | 0.00 | 3% |
| committed | Incendiary (one applier) | fix 1 | 61% | 22% | 0.22 | 0.14 | 3% |
| committed | Incendiary (one applier) | fixes 1+2 | 63% | 22% | 0.59 | 0.16 | 2% |
| committed | Incendiary (one applier) | no setup | 69% | 96% | 2.79 | 0.09 | 2% |
| committed | Incendiary (one applier) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Incendiary + Spotter’s Eye (two) | none | 64% | - | - | - | 3% |
| committed | Incendiary + Spotter’s Eye (two) | as drafted | 62% | 9% | 0.19 | 0.14 | 3% |
| committed | Incendiary + Spotter’s Eye (two) | fix 1 | 63% | 47% | 0.51 | 0.36 | 3% |
| committed | Incendiary + Spotter’s Eye (two) | fixes 1+2 | 65% | 47% | 1.29 | 0.41 | 2% |
| committed | Incendiary + Spotter’s Eye (two) | no setup | 70% | 96% | 2.79 | 0.20 | 2% |
| committed | Incendiary + Spotter’s Eye (two) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Contagion + Incendiary (two) | none | 68% | - | - | - | 2% |
| committed | Contagion + Incendiary (two) | as drafted | 65% | 8% | 0.16 | 0.12 | 2% |
| committed | Contagion + Incendiary (two) | fix 1 | 65% | 52% | 0.55 | 0.40 | 2% |
| committed | Contagion + Incendiary (two) | fixes 1+2 | 68% | 52% | 1.43 | 0.53 | 2% |
| committed | Contagion + Incendiary (two) | no setup | 72% | 96% | 2.79 | 0.25 | 2% |
| committed | Contagion + Incendiary (two) | Ricochet | 72% | 96% (Ricochet) | - | - | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | none | 64% | - | - | - | 3% |
| committed | Incendiary + Spotter’s Eye, group (two) | as drafted | 66% | 48% | 1.29 | 0.86 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | fix 1 | 66% | 62% | 1.40 | 0.92 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | fixes 1+2 | 67% | 62% | 1.71 | 0.95 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | no setup | 70% | 96% | 2.79 | 0.44 | 2% |
| committed | Incendiary + Spotter’s Eye, group (two) | Ricochet | 69% | 96% (Ricochet) | - | - | 2% |
| committed | Spotter’s Eye, group (one) | none | 62% | - | - | - | 3% |
| committed | Spotter’s Eye, group (one) | as drafted | 63% | 31% | 0.82 | 0.47 | 3% |
| committed | Spotter’s Eye, group (one) | fix 1 | 63% | 38% | 0.88 | 0.50 | 3% |
| committed | Spotter’s Eye, group (one) | fixes 1+2 | 64% | 38% | 1.02 | 0.51 | 3% |
| committed | Spotter’s Eye, group (one) | no setup | 69% | 96% | 2.79 | 0.24 | 2% |
| committed | Spotter’s Eye, group (one) | Ricochet | 68% | 96% (Ricochet) | - | - | 2% |

Deaths on cautious or steady: **none**.
