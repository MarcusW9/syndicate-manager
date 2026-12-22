# Fights per run (2026-12-15, fresh crew, variant before)

`VARIANT=before node scripts/sim-fights-per-run.mjs 20 2026-12-15 fresh all`. 116 jobs x 4 approaches x 20 seeds, fresh crew, hands-off.

## Cautious orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.35 | 74% | 19% | 6% | 4.0 | 78% | 0 |
| loud | 2320 | 0.94 | 41% | 34% | 26% | 3.9 | 81% | 0 |
| stealth | 2320 | 0.23 | 77% | 23% | 0% | 3.9 | 78% | 0 |
| tech | 2320 | 0.10 | 90% | 10% | 0% | 4.8 | 77% | 0 |
| con | 2320 | 0.12 | 88% | 12% | 0% | 4.6 | 77% | 0 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.60 | 71% | 8% | 21% | 3.6 | 17% | 0 |
| threat 2 | 2400 | 0.19 | 84% | 13% | 3% | 5.2 | 95% | 0 |
| threat 3 | 2240 | 0.29 | 72% | 27% | 1% | 4.7 | 99% | 0 |
| threat 4 | 1360 | 0.28 | 74% | 25% | 1% | 4.3 | 100% | 0 |
| threat 5 | 1040 | 0.37 | 64% | 35% | 1% | 2.8 | 100% | 0 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a_clean_record (con) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| a_clean_record (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| leave_one_light (con) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| leave_one_light (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| leave_one_light (stealth) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| someone_to_cover (con) | 20 | 0.00 | 100% | 0% | 0% | - | 95% | 0 |
| someone_to_cover (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| someone_to_cover (stealth) | 20 | 0.00 | 100% | 0% | 0% | - | 100% | 0 |
| inspection_hours (con) | 20 | 0.00 | 100% | 0% | 0% | - | 85% | 0 |
| inspection_hours (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 85% | 0 |

## Steady orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.58 | 58% | 31% | 12% | 4.0 | 63% | 0 |
| loud | 2320 | 1.41 | 19% | 38% | 44% | 4.1 | 70% | 0 |
| stealth | 2320 | 0.41 | 62% | 36% | 2% | 4.0 | 63% | 0 |
| tech | 2320 | 0.26 | 74% | 25% | 0% | 4.0 | 59% | 0 |
| con | 2320 | 0.25 | 75% | 25% | 0% | 4.1 | 60% | 0 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.65 | 69% | 7% | 24% | 3.6 | 10% | 0 |
| threat 2 | 2400 | 0.47 | 71% | 17% | 13% | 5.2 | 53% | 0 |
| threat 3 | 2240 | 0.57 | 51% | 42% | 7% | 4.3 | 90% | 0 |
| threat 4 | 1360 | 0.61 | 44% | 52% | 4% | 4.0 | 97% | 0 |
| threat 5 | 1040 | 0.68 | 34% | 64% | 2% | 2.7 | 99% | 0 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| relay_cover (con) | 20 | 0.00 | 100% | 0% | 0% | - | 35% | 0 |
| relay_cover (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 60% | 0 |
| eviction (con) | 20 | 0.00 | 100% | 0% | 0% | - | 5% | 0 |
| eviction (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 10% | 0 |
| cable (con) | 20 | 0.00 | 100% | 0% | 0% | - | 5% | 0 |
| cable (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 10% | 0 |
| count_against_paper (con) | 20 | 0.00 | 100% | 0% | 0% | - | 65% | 0 |
| count_against_paper (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 55% | 0 |
| mooring_watch (con) | 20 | 0.00 | 100% | 0% | 0% | - | 60% | 0 |
| mooring_watch (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 55% | 0 |

## Committed orders

| approach | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.82 | 41% | 41% | 17% | 6.0 | 42% | 788 |
| loud | 2320 | 1.83 | 1% | 39% | 59% | 5.4 | 55% | 286 |
| stealth | 2320 | 0.60 | 46% | 48% | 5% | 6.6 | 41% | 212 |
| tech | 2320 | 0.42 | 60% | 38% | 2% | 7.0 | 34% | 142 |
| con | 2320 | 0.46 | 57% | 40% | 3% | 7.0 | 36% | 148 |

| threat | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.69 | 68% | 6% | 26% | 3.7 | 1% | 3 |
| threat 2 | 2400 | 0.73 | 60% | 17% | 24% | 5.8 | 9% | 25 |
| threat 3 | 2240 | 0.85 | 25% | 67% | 8% | 7.0 | 72% | 141 |
| threat 4 | 1360 | 1.04 | 16% | 70% | 14% | 7.5 | 79% | 345 |
| threat 5 | 1040 | 1.00 | 10% | 82% | 9% | 6.1 | 91% | 274 |

**Fewest fights** (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| eviction (con) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| eviction (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| cable (con) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| cable (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| chrome (con) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| clinic (con) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| clinic (tech) | 20 | 0.00 | 100% | 0% | 0% | - | 0% | 0 |
| race_night_door (con) | 20 | 0.05 | 95% | 5% | 0% | 2.0 | 0% | 0 |
| race_night_door (tech) | 20 | 0.05 | 95% | 5% | 0% | 2.0 | 0% | 0 |
| cold_chain (con) | 20 | 0.05 | 95% | 5% | 0% | 1.0 | 0% | 0 |
