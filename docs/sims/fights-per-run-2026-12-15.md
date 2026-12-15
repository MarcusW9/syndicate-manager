# Fights per run (2026-12-15, fresh crew)

`node scripts/sim-fights-per-run.mjs 20 2026-12-15 fresh all`. 116 jobs x 4 approaches x 20 seeds, fresh crew, hands-off.

## Cautious orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.49 | 63% | 29% | 7% | 4.0 | 78% | 0 |
| loud | 2320 | 1.35 | 15% | 57% | 29% | 3.9 | 81% | 0 |
| stealth | 2320 | 0.23 | 77% | 23% | 0% | 3.9 | 78% | 0 |
| tech | 2320 | 0.19 | 81% | 19% | 0% | 4.2 | 77% | 0 |
| con | 2320 | 0.20 | 81% | 19% | 0% | 4.1 | 77% | 0 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.74 | 68% | 10% | 22% | 3.4 | 16% | 0 |
| threat 2 | 2400 | 0.35 | 72% | 23% | 5% | 5.0 | 95% | 0 |
| threat 3 | 2240 | 0.39 | 63% | 36% | 1% | 4.5 | 99% | 0 |
| threat 4 | 1360 | 0.43 | 59% | 39% | 2% | 4.3 | 100% | 0 |
| threat 5 | 1040 | 0.60 | 42% | 57% | 1% | 3.0 | 100% | 0 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave_one_light (con) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| leave_one_light (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| leave_one_light (stealth) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| someone_to_cover (con) | 20 | 0.00 | 100% | 0% | 0% | - | 95% | 0 |
| someone_to_cover (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| someone_to_cover (stealth) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| race_night_door (con) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| still_afloat (con) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| still_afloat (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| still_afloat (stealth) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |

## Steady orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.73 | 50% | 37% | 14% | 4.0 | 63% | 0 |
| loud | 2320 | 1.74 | 7% | 45% | 47% | 4.1 | 70% | 0 |
| stealth | 2320 | 0.41 | 62% | 36% | 2% | 4.0 | 63% | 0 |
| tech | 2320 | 0.39 | 64% | 33% | 3% | 3.9 | 59% | 0 |
| con | 2320 | 0.37 | 66% | 32% | 3% | 4.0 | 58% | 0 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.80 | 67% | 9% | 24% | 3.5 | 10% | 0 |
| threat 2 | 2400 | 0.65 | 60% | 24% | 16% | 5.0 | 52% | 0 |
| threat 3 | 2240 | 0.68 | 42% | 49% | 9% | 4.2 | 90% | 0 |
| threat 4 | 1360 | 0.74 | 34% | 59% | 7% | 4.2 | 97% | 0 |
| threat 5 | 1040 | 0.82 | 24% | 71% | 6% | 2.9 | 99% | 0 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cable (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| rent_round (stealth) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 70% | 0 |
| cold_chain (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 5% | 0 |
| cold_chain (tech) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 5% | 0 |
| second_hand_heart (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 5% | 0 |
| delivery (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
| courier (stealth) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 75% | 0 |
| a_steady_hand (con) | 20 | 0.05 | 95% | 5% | 0% | 10.0 | 0% | 0 |
| a_steady_hand (tech) | 20 | 0.05 | 95% | 5% | 0% | 10.0 | 0% | 0 |
| relay_cover (stealth) | 20 | 0.05 | 95% | 5% | 0% | 4.0 | 80% | 0 |

## Committed orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.96 | 38% | 43% | 20% | 5.9 | 44% | 851 |
| loud | 2320 | 2.16 | 1% | 35% | 64% | 5.3 | 55% | 281 |
| stealth | 2320 | 0.60 | 46% | 48% | 5% | 6.6 | 41% | 212 |
| tech | 2320 | 0.53 | 53% | 43% | 5% | 6.7 | 38% | 184 |
| con | 2320 | 0.55 | 51% | 44% | 5% | 6.8 | 40% | 174 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.84 | 67% | 8% | 26% | 3.5 | 1% | 3 |
| threat 2 | 2400 | 0.95 | 53% | 22% | 26% | 5.7 | 10% | 27 |
| threat 3 | 2240 | 0.92 | 21% | 69% | 11% | 6.8 | 77% | 145 |
| threat 4 | 1360 | 1.12 | 14% | 68% | 18% | 7.5 | 81% | 352 |
| threat 5 | 1040 | 1.10 | 7% | 78% | 15% | 6.2 | 93% | 324 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cable (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| cold_chain (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
| cold_chain (tech) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
| second_hand_heart (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
| delivery (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
| a_steady_hand (con) | 20 | 0.05 | 95% | 5% | 0% | 10.0 | 0% | 0 |
| a_steady_hand (tech) | 20 | 0.05 | 95% | 5% | 0% | 10.0 | 0% | 0 |
| eviction (con) | 20 | 0.05 | 95% | 5% | 0% | 6.0 | 0% | 0 |
| eviction (tech) | 20 | 0.05 | 95% | 5% | 0% | 6.0 | 0% | 0 |
| eviction (stealth) | 20 | 0.05 | 95% | 5% | 0% | 7.0 | 0% | 0 |
