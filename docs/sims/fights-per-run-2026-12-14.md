# Fights per run (2026-12-14)

`node scripts/sim-fights-per-run.mjs 20 2026-12-14 steady`. 116 jobs x 4 approaches x 20 seeds, fresh starting crew, steady orders, hands-off.

## Everything

| all | runs | fights a run | none | one | two+ | rounds a fight |
| --- | --- | --- | --- | --- | --- | --- |
| all runs | 9280 | 0.58 | 58% | 31% | 12% | 4.0 |

## By approach

| approach | runs | fights a run | none | one | two+ | rounds a fight |
| --- | --- | --- | --- | --- | --- | --- |
| loud | 2320 | 1.41 | 19% | 38% | 44% | 4.1 |
| stealth | 2320 | 0.41 | 62% | 36% | 2% | 4.0 |
| tech | 2320 | 0.26 | 74% | 25% | 0% | 4.0 |
| con | 2320 | 0.25 | 75% | 25% | 0% | 4.1 |

## By threat

| threat | runs | fights a run | none | one | two+ | rounds a fight |
| --- | --- | --- | --- | --- | --- | --- |
| threat 1 | 2240 | 0.65 | 69% | 7% | 24% | 3.6 |
| threat 2 | 2400 | 0.47 | 71% | 17% | 13% | 5.2 |
| threat 3 | 2240 | 0.57 | 51% | 42% | 7% | 4.3 |
| threat 4 | 1360 | 0.61 | 44% | 52% | 4% | 4.0 |
| threat 5 | 1040 | 0.68 | 34% | 64% | 2% | 2.7 |

## Fewest fights (jobs x approach, quiet approaches only)

| job | runs | fights a run | none | one | two+ | rounds a fight |
| --- | --- | --- | --- | --- | --- | --- |
| relay_cover (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| relay_cover (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| eviction (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| eviction (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| cable (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| cable (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| count_against_paper (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| count_against_paper (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| mooring_watch (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| mooring_watch (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| chrome (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| clinic (con) | 20 | 0.00 | 100% | 0% | 0% | - |
| clinic (tech) | 20 | 0.00 | 100% | 0% | 0% | - |
| inspection_hours (con) | 20 | 0.05 | 95% | 5% | 0% | 9.0 |
| inspection_hours (tech) | 20 | 0.05 | 95% | 5% | 0% | 9.0 |
