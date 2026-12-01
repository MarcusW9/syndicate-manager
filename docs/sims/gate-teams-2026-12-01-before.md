# The five jobs' fights with the roster at each job's gate (before)

`node scripts/sim-gate-teams.mjs 12 60 before`. Real fight code. 12 campaigns played as `scripts/sim-tong.mjs` plays them; each job is fought by the roster of the day reputation reached its gate, 60 fights a roster, hands-off on the default orders, no overwatch, wheels or standby. Fights are played 2 below the job difficulty shown (`fightDiff`). Declared before the run: for the best team, someone left behind in at most 15% of steady extractions and a death in at most 8% of committed fights (the owner's aim is about 1 in 25).

## The rosters

| Gate (reputation) | Reached, week (median) | Campaigns | Roster | Combat (q1 / median / q3) | Cool | Endurance |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 4 | 12/12 | 7 | 5 / 8 / 10 | 7 / 8 / 9 | 4 / 6 / 8 |
| 15 | 6 | 12/12 | 8 | 5 / 8 / 10 | 7 / 9 / 9 | 4 / 6 / 8 |
| 35 | 16 | 12/12 | 10 | 6 / 8 / 11 | 7 / 9 / 10 | 4 / 6 / 8 |
| 60 | 30 | 12/12 | 14 | 6 / 8 / 11 | 8 / 9 / 10 | 5 / 6 / 8 |
| 80 | 39 | 12/12 | 14 | 6 / 8 / 11 | 8 / 10 / 11 | 5 / 6 / 8 |

## The fights

| Job | Job difficulty | Risk | Team | Fights | Clean win | Job done | Pulled back | Someone left behind | People left | Downs | A death |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_pull | 14 | steady | best of roster | 720 | 6% | 6% | 94% | 0% | 0.00 | 0.99 | 0.0% |
| data_pull | 14 | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.06 | 0.0% |
| data_pull | 14 | committed | best of roster | 720 | 21% | 21% | 79% | 0% | 0.00 | 2.49 | 9.9% |
| data_pull | 14 | committed | first 3 | 720 | 1% | 1% | 99% | 0% | 0.00 | 2.88 | 12.2% |
| data_scrub | 11 | steady | best of roster | 720 | 59% | 59% | 41% | 0% | 0.00 | 0.41 | 0.0% |
| data_scrub | 11 | steady | first 2 | 720 | 26% | 26% | 74% | 0% | 0.00 | 0.68 | 0.0% |
| data_scrub | 11 | committed | best of roster | 720 | 68% | 68% | 32% | 0% | 0.00 | 0.73 | 3.3% |
| data_scrub | 11 | committed | first 2 | 720 | 42% | 42% | 58% | 0% | 0.00 | 1.25 | 6.4% |
| quiet_hours | 14 | steady | best of roster | 720 | 27% | 27% | 73% | 0% | 0.00 | 0.73 | 0.0% |
| quiet_hours | 14 | steady | first 3 | 720 | 8% | 8% | 92% | 0% | 0.00 | 0.94 | 0.0% |
| quiet_hours | 14 | committed | best of roster | 720 | 52% | 52% | 48% | 0% | 0.00 | 1.68 | 9.6% |
| quiet_hours | 14 | committed | first 3 | 720 | 17% | 17% | 83% | 0% | 0.00 | 2.52 | 11.9% |
| warehouse | 16 | steady | best of roster | 720 | 94% | 99% | 1% | 2% | 0.06 | 0.26 | 0.0% |
| warehouse | 16 | steady | first 4 | 720 | 43% | 85% | 15% | 25% | 0.72 | 1.31 | 0.0% |
| warehouse | 16 | committed | best of roster | 720 | 96% | 100% | 0% | 4% | 0.08 | 0.23 | 1.4% |
| warehouse | 16 | committed | first 4 | 720 | 66% | 100% | 0% | 32% | 0.86 | 1.54 | 11.7% |
| protection | 14 | steady | best of roster | 720 | 87% | 87% | 13% | 0% | 0.00 | 0.13 | 0.0% |
| protection | 14 | steady | first 3 | 720 | 32% | 32% | 68% | 0% | 0.00 | 0.70 | 0.0% |
| protection | 14 | committed | best of roster | 720 | 97% | 97% | 3% | 0% | 0.00 | 0.19 | 1.4% |
| protection | 14 | committed | first 3 | 720 | 53% | 53% | 48% | 0% | 0.00 | 1.71 | 16.3% |
| dead_air | 16 | steady | best of roster | 720 | 82% | 94% | 6% | 6% | 0.15 | 0.37 | 0.0% |
| dead_air | 16 | steady | first 4 | 720 | 32% | 71% | 29% | 22% | 0.62 | 1.25 | 0.0% |
| dead_air | 16 | committed | best of roster | 720 | 93% | 100% | 0% | 7% | 0.15 | 0.36 | 2.6% |
| dead_air | 16 | committed | first 4 | 720 | 61% | 100% | 0% | 37% | 1.06 | 1.76 | 12.4% |
| still_connected | 16 | steady | best of roster | 720 | 6% | 6% | 94% | 0% | 0.00 | 0.99 | 0.0% |
| still_connected | 16 | steady | first 4 | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.03 | 0.0% |
| still_connected | 16 | committed | best of roster | 720 | 18% | 18% | 82% | 0% | 0.00 | 3.38 | 12.2% |
| still_connected | 16 | committed | first 4 | 720 | 0% | 0% | 100% | 0% | 0.00 | 3.25 | 10.4% |
| not_for_sale | 16 | steady | best of roster | 720 | 84% | 93% | 7% | 5% | 0.14 | 0.35 | 0.0% |
| not_for_sale | 16 | steady | first 4 | 720 | 35% | 74% | 26% | 22% | 0.65 | 1.25 | 0.0% |
| not_for_sale | 16 | committed | best of roster | 720 | 95% | 100% | 0% | 5% | 0.11 | 0.30 | 1.9% |
| not_for_sale | 16 | committed | first 4 | 720 | 63% | 100% | 0% | 36% | 1.01 | 1.72 | 13.1% |
| one_more_song | 14 | steady | best of roster | 720 | 7% | 7% | 93% | 0% | 0.00 | 0.95 | 0.0% |
| one_more_song | 14 | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.04 | 0.0% |
| one_more_song | 14 | committed | best of roster | 720 | 22% | 22% | 78% | 0% | 0.00 | 2.43 | 9.6% |
| one_more_song | 14 | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 2.84 | 9.6% |
| still_clocked_in | 14 | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.08 | 0.0% |
| still_clocked_in | 14 | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.17 | 0.0% |
| still_clocked_in | 14 | committed | best of roster | 720 | 2% | 2% | 98% | 0% | 0.00 | 2.88 | 8.5% |
| still_clocked_in | 14 | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 2.70 | 8.2% |
| the_last_collection | 16 | steady | best of roster | 720 | 82% | 95% | 5% | 7% | 0.18 | 0.39 | 0.0% |
| the_last_collection | 16 | steady | first 4 | 720 | 33% | 76% | 24% | 27% | 0.81 | 1.39 | 0.0% |
| the_last_collection | 16 | committed | best of roster | 720 | 90% | 100% | 0% | 10% | 0.24 | 0.47 | 2.9% |
| the_last_collection | 16 | committed | first 4 | 720 | 55% | 100% | 0% | 43% | 1.23 | 1.90 | 15.3% |
| salt_in_the_seals | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| salt_in_the_seals | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| salt_in_the_seals | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| salt_in_the_seals | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signed_for_the_shift | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signed_for_the_shift | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signed_for_the_shift | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signed_for_the_shift | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_demonstration_passed | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_demonstration_passed | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_demonstration_passed | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_demonstration_passed | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_last_call_out | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_last_call_out | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_last_call_out | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_last_call_out | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| loading_slot | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| loading_slot | undefined | steady | first 3 | 720 | 67% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| loading_slot | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| loading_slot | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| relay_courier | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| relay_courier | undefined | steady | first 3 | 720 | 67% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| relay_courier | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| relay_courier | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| half_a_repair | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| half_a_repair | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| half_a_repair | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| half_a_repair | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_test_rota | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_test_rota | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_test_rota | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_test_rota | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| before_the_inventory | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| before_the_inventory | undefined | steady | first 3 | 720 | 67% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| before_the_inventory | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| before_the_inventory | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_wrong_hands | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_wrong_hands | undefined | steady | first 3 | 720 | 67% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_wrong_hands | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_wrong_hands | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_wrong_fare | 14 | steady | best of roster | 720 | 4% | 4% | 96% | 0% | 0.00 | 1.06 | 0.0% |
| the_wrong_fare | 14 | steady | first 4 | 720 | 0% | 0% | 100% | 0% | 0.00 | 1.15 | 0.0% |
| the_wrong_fare | 14 | committed | best of roster | 720 | 16% | 16% | 84% | 0% | 0.00 | 3.24 | 11.0% |
| the_wrong_fare | 14 | committed | first 4 | 720 | 0% | 0% | 100% | 0% | 0.00 | 2.99 | 10.1% |
| kidnap | 16 | steady | best of roster | 720 | 83% | 93% | 7% | 5% | 0.12 | 0.34 | 0.0% |
| kidnap | 16 | steady | first 4 | 720 | 34% | 74% | 26% | 23% | 0.67 | 1.31 | 0.0% |
| kidnap | 16 | committed | best of roster | 720 | 93% | 100% | 0% | 7% | 0.15 | 0.39 | 1.7% |
| kidnap | 16 | committed | first 4 | 720 | 62% | 100% | 0% | 36% | 1.00 | 1.78 | 12.4% |
| casino | 11 | steady | best of roster | 720 | 98% | 98% | 2% | 0% | 0.00 | 0.02 | 0.0% |
| casino | 11 | steady | first 3 | 720 | 84% | 84% | 16% | 0% | 0.00 | 0.12 | 0.0% |
| casino | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.03 | 0.3% |
| casino | 11 | committed | first 3 | 720 | 95% | 95% | 5% | 0% | 0.00 | 0.23 | 5.4% |
| clinic | 6 | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clinic | 6 | steady | first 2 | 720 | 97% | 97% | 3% | 0% | 0.00 | 0.03 | 0.0% |
| clinic | 6 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clinic | 6 | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.02 | 0.3% |
| ledger | 6 | steady | best of roster | 720 | 99% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| ledger | 6 | steady | first 2 | 720 | 81% | 99% | 1% | 1% | 0.01 | 0.02 | 0.0% |
| ledger | 6 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| ledger | 6 | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.02 | 0.0% |
| container409 | 6 | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| container409 | 6 | steady | first 2 | 720 | 81% | 100% | 0% | 1% | 0.01 | 0.02 | 0.0% |
| container409 | 6 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| container409 | 6 | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.01 | 0.04 | 0.1% |
| chrome | 6 | steady | best of roster | 720 | 98% | 98% | 3% | 0% | 0.00 | 0.02 | 0.0% |
| chrome | 6 | steady | first 2 | 720 | 75% | 75% | 25% | 0% | 0.00 | 0.11 | 0.0% |
| chrome | 6 | committed | best of roster | 720 | 98% | 98% | 2% | 0% | 0.00 | 0.06 | 0.7% |
| chrome | 6 | committed | first 2 | 720 | 93% | 93% | 7% | 0% | 0.00 | 0.21 | 3.3% |
| low_water | 14 | steady | best of roster | 720 | 84% | 96% | 4% | 8% | 0.18 | 0.33 | 0.0% |
| low_water | 14 | steady | first 3 | 720 | 35% | 62% | 38% | 15% | 0.34 | 0.93 | 0.0% |
| low_water | 14 | committed | best of roster | 720 | 92% | 100% | 0% | 8% | 0.17 | 0.34 | 2.6% |
| low_water | 14 | committed | first 3 | 720 | 57% | 100% | 0% | 40% | 0.99 | 1.55 | 16.7% |
| mooring_watch | 11 | steady | best of roster | 720 | 99% | 99% | 1% | 0% | 0.00 | 0.01 | 0.0% |
| mooring_watch | 11 | steady | first 2 | 720 | 83% | 83% | 17% | 0% | 0.00 | 0.15 | 0.0% |
| mooring_watch | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.01 | 0.1% |
| mooring_watch | 11 | committed | first 2 | 720 | 93% | 93% | 7% | 0% | 0.00 | 0.22 | 3.2% |
| count_against_paper | 11 | steady | best of roster | 720 | 86% | 86% | 14% | 0% | 0.00 | 0.13 | 0.0% |
| count_against_paper | 11 | steady | first 2 | 720 | 61% | 61% | 39% | 0% | 0.00 | 0.31 | 0.0% |
| count_against_paper | 11 | committed | best of roster | 720 | 94% | 94% | 6% | 0% | 0.00 | 0.17 | 3.1% |
| count_against_paper | 11 | committed | first 2 | 720 | 75% | 75% | 25% | 0% | 0.00 | 0.57 | 5.8% |
| quarter_to_two | 11 | steady | best of roster | 720 | 98% | 100% | 0% | 0% | 0.00 | 0.01 | 0.0% |
| quarter_to_two | 11 | steady | first 3 | 720 | 89% | 97% | 3% | 2% | 0.02 | 0.08 | 0.0% |
| quarter_to_two | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.01 | 0.01 | 0.1% |
| quarter_to_two | 11 | committed | first 3 | 720 | 98% | 100% | 0% | 1% | 0.03 | 0.13 | 0.7% |
| manual_handling | 11 | steady | best of roster | 720 | 99% | 100% | 0% | 0% | 0.00 | 0.01 | 0.0% |
| manual_handling | 11 | steady | first 3 | 720 | 88% | 97% | 3% | 1% | 0.02 | 0.08 | 0.0% |
| manual_handling | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| manual_handling | 11 | committed | first 3 | 720 | 97% | 100% | 0% | 2% | 0.04 | 0.16 | 1.9% |
| favourite | 11 | steady | best of roster | 720 | 99% | 99% | 1% | 0% | 0.00 | 0.01 | 0.0% |
| favourite | 11 | steady | first 3 | 720 | 91% | 91% | 9% | 0% | 0.00 | 0.07 | 0.0% |
| favourite | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.1% |
| favourite | 11 | committed | first 3 | 720 | 98% | 98% | 2% | 0% | 0.00 | 0.14 | 1.9% |
| last_ticket | 11 | steady | best of roster | 720 | 99% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| last_ticket | 11 | steady | first 3 | 720 | 89% | 97% | 3% | 1% | 0.01 | 0.07 | 0.0% |
| last_ticket | 11 | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.01 | 0.0% |
| last_ticket | 11 | committed | first 3 | 720 | 98% | 100% | 0% | 1% | 0.02 | 0.13 | 1.4% |
| wrong_horse | 14 | steady | best of roster | 720 | 27% | 27% | 73% | 0% | 0.00 | 0.74 | 0.0% |
| wrong_horse | 14 | steady | first 3 | 720 | 6% | 6% | 94% | 0% | 0.00 | 0.97 | 0.0% |
| wrong_horse | 14 | committed | best of roster | 720 | 54% | 54% | 46% | 0% | 0.00 | 1.62 | 8.1% |
| wrong_horse | 14 | committed | first 3 | 720 | 15% | 15% | 85% | 0% | 0.00 | 2.57 | 15.3% |
| cable | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cable | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cable | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cable | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eviction | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eviction | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eviction | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eviction | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signal_walk | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signal_walk | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signal_walk | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| signal_walk | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| house_advantage | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| house_advantage | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| house_advantage | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| house_advantage | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_flat_doesnt_exist | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_flat_doesnt_exist | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_flat_doesnt_exist | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_flat_doesnt_exist | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_guest_copy | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_guest_copy | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_guest_copy | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_guest_copy | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| service_included | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| service_included | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| service_included | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| service_included | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_at_the_controls | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_at_the_controls | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_at_the_controls | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_at_the_controls | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cover_the_late_shift | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cover_the_late_shift | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cover_the_late_shift | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| cover_the_late_shift | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| what_was_installed | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| what_was_installed | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| what_was_installed | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| what_was_installed | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| expected_upstairs | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| expected_upstairs | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| expected_upstairs | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| expected_upstairs | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_replacement_visit | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_replacement_visit | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_replacement_visit | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| the_replacement_visit | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| after_the_applause | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| after_the_applause | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| after_the_applause | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| after_the_applause | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| relay_cover | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| relay_cover | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| relay_cover | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| relay_cover | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| a_steady_hand | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| a_steady_hand | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| a_steady_hand | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| a_steady_hand | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| courier | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| courier | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| courier | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| courier | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| penthouse | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| penthouse | undefined | steady | first 4 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| penthouse | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| penthouse | undefined | committed | first 4 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| herbal_run | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| herbal_run | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| herbal_run | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| herbal_run | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| delivery | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| delivery | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| delivery | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| delivery | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paid_in_full | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paid_in_full | undefined | steady | first 3 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paid_in_full | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paid_in_full | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| second_hand_heart | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| second_hand_heart | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| second_hand_heart | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| second_hand_heart | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| borrowed_glory | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| borrowed_glory | undefined | steady | first 4 | 720 | 75% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| borrowed_glory | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| borrowed_glory | undefined | committed | first 4 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| exit_interview | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| exit_interview | undefined | steady | first 4 | 720 | 75% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| exit_interview | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| exit_interview | undefined | committed | first 4 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| cold_chain | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| cold_chain | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| cold_chain | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| cold_chain | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paper_collection | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paper_collection | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paper_collection | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| paper_collection | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clean_sheets | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clean_sheets | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clean_sheets | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| clean_sheets | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| crate_return | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| crate_return | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| crate_return | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| crate_return | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| kit_return | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| kit_return | undefined | steady | first 2 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| kit_return | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| kit_return | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| landing_hands | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| landing_hands | undefined | steady | first 2 | 720 | 83% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| landing_hands | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| landing_hands | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| after_hours | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| after_hours | undefined | steady | first 2 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| after_hours | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| after_hours | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| rent_round | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| rent_round | undefined | steady | first 2 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| rent_round | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| rent_round | undefined | committed | first 2 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| back_rent | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| back_rent | undefined | steady | first 3 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| back_rent | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| back_rent | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| an_old_account | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| an_old_account | undefined | steady | first 3 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| an_old_account | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| an_old_account | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_current_copy | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_current_copy | undefined | steady | first 3 | 720 | 67% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_current_copy | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| the_current_copy | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| last_sitting | undefined | steady | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| last_sitting | undefined | steady | first 3 | 720 | 92% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| last_sitting | undefined | committed | best of roster | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| last_sitting | undefined | committed | first 3 | 720 | 100% | 100% | 0% | 0% | 0.00 | 0.00 | 0.0% |
| queue_duty | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| queue_duty | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| queue_duty | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| queue_duty | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| shutter_watch | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| shutter_watch | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| shutter_watch | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| shutter_watch | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| fitting_room | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| fitting_room | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| fitting_room | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| fitting_room | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| quiet_table | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| quiet_table | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| quiet_table | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| quiet_table | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| race_night_door | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| race_night_door | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| race_night_door | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| race_night_door | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| inspection_hours | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| inspection_hours | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| inspection_hours | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| inspection_hours | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_stack | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_stack | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_stack | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_stack | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_sweep | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_sweep | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_sweep | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| closing_sweep | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| stable_turnover | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| stable_turnover | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| stable_turnover | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| stable_turnover | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| clear_the_ramp | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| clear_the_ramp | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| clear_the_ramp | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| clear_the_ramp | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eyes_on_the_seal | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eyes_on_the_seal | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eyes_on_the_seal | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| eyes_on_the_seal | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| access_window | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| access_window | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| access_window | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| access_window | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| tack_ledger | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| tack_ledger | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| tack_ledger | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| tack_ledger | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| dry_shelf | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| dry_shelf | undefined | steady | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| dry_shelf | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| dry_shelf | undefined | committed | first 2 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| still_on_the_books | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| still_on_the_books | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| still_on_the_books | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| still_on_the_books | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_to_cover | undefined | steady | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_to_cover | undefined | steady | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_to_cover | undefined | committed | best of roster | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |
| someone_to_cover | undefined | committed | first 3 | 720 | 0% | 0% | 100% | 0% | 0.00 | 0.00 | 0.0% |

## Against the declared targets (best team)

- data_pull: a death in 9.9% on committed (over 8%)
- data_scrub: a death in 3.3% on committed (within 8%)
- quiet_hours: a death in 9.6% on committed (over 8%)
- warehouse: left behind 2% on steady (within 15%)
- warehouse: a death in 1.4% on committed (within 8%)
- protection: a death in 1.4% on committed (within 8%)
- dead_air: left behind 6% on steady (within 15%)
- dead_air: a death in 2.6% on committed (within 8%)
- still_connected: a death in 12.2% on committed (over 8%)
- not_for_sale: left behind 5% on steady (within 15%)
- not_for_sale: a death in 1.9% on committed (within 8%)
- one_more_song: a death in 9.6% on committed (over 8%)
- still_clocked_in: a death in 8.5% on committed (over 8%)
- the_last_collection: left behind 7% on steady (within 15%)
- the_last_collection: a death in 2.9% on committed (within 8%)
- salt_in_the_seals: a death in 0.0% on committed (within 8%)
- signed_for_the_shift: a death in 0.0% on committed (within 8%)
- the_demonstration_passed: a death in 0.0% on committed (within 8%)
- the_last_call_out: a death in 0.0% on committed (within 8%)
- loading_slot: left behind 0% on steady (within 15%)
- loading_slot: a death in 0.0% on committed (within 8%)
- relay_courier: left behind 0% on steady (within 15%)
- relay_courier: a death in 0.0% on committed (within 8%)
- half_a_repair: a death in 0.0% on committed (within 8%)
- the_test_rota: a death in 0.0% on committed (within 8%)
- before_the_inventory: left behind 0% on steady (within 15%)
- before_the_inventory: a death in 0.0% on committed (within 8%)
- the_wrong_hands: left behind 0% on steady (within 15%)
- the_wrong_hands: a death in 0.0% on committed (within 8%)
- the_wrong_fare: a death in 11.0% on committed (over 8%)
- kidnap: left behind 5% on steady (within 15%)
- kidnap: a death in 1.7% on committed (within 8%)
- casino: a death in 0.3% on committed (within 8%)
- clinic: a death in 0.0% on committed (within 8%)
- ledger: left behind 0% on steady (within 15%)
- ledger: a death in 0.0% on committed (within 8%)
- container409: left behind 0% on steady (within 15%)
- container409: a death in 0.0% on committed (within 8%)
- chrome: a death in 0.7% on committed (within 8%)
- low_water: left behind 8% on steady (within 15%)
- low_water: a death in 2.6% on committed (within 8%)
- mooring_watch: a death in 0.1% on committed (within 8%)
- count_against_paper: a death in 3.1% on committed (within 8%)
- quarter_to_two: left behind 0% on steady (within 15%)
- quarter_to_two: a death in 0.1% on committed (within 8%)
- manual_handling: left behind 0% on steady (within 15%)
- manual_handling: a death in 0.0% on committed (within 8%)
- favourite: a death in 0.1% on committed (within 8%)
- last_ticket: left behind 0% on steady (within 15%)
- last_ticket: a death in 0.0% on committed (within 8%)
- wrong_horse: a death in 8.1% on committed (over 8%)
- cable: a death in 0.0% on committed (within 8%)
- eviction: a death in 0.0% on committed (within 8%)
- signal_walk: a death in 0.0% on committed (within 8%)
- house_advantage: a death in 0.0% on committed (within 8%)
- the_flat_doesnt_exist: a death in 0.0% on committed (within 8%)
- the_guest_copy: a death in 0.0% on committed (within 8%)
- service_included: a death in 0.0% on committed (within 8%)
- someone_at_the_controls: a death in 0.0% on committed (within 8%)
- cover_the_late_shift: a death in 0.0% on committed (within 8%)
- what_was_installed: a death in 0.0% on committed (within 8%)
- expected_upstairs: a death in 0.0% on committed (within 8%)
- the_replacement_visit: a death in 0.0% on committed (within 8%)
- after_the_applause: a death in 0.0% on committed (within 8%)
- relay_cover: a death in 0.0% on committed (within 8%)
- a_steady_hand: a death in 0.0% on committed (within 8%)
- courier: left behind 0% on steady (within 15%)
- courier: a death in 0.0% on committed (within 8%)
- penthouse: left behind 0% on steady (within 15%)
- penthouse: a death in 0.0% on committed (within 8%)
- herbal_run: left behind 0% on steady (within 15%)
- herbal_run: a death in 0.0% on committed (within 8%)
- delivery: left behind 0% on steady (within 15%)
- delivery: a death in 0.0% on committed (within 8%)
- paid_in_full: left behind 0% on steady (within 15%)
- paid_in_full: a death in 0.0% on committed (within 8%)
- second_hand_heart: left behind 0% on steady (within 15%)
- second_hand_heart: a death in 0.0% on committed (within 8%)
- borrowed_glory: left behind 0% on steady (within 15%)
- borrowed_glory: a death in 0.0% on committed (within 8%)
- exit_interview: left behind 0% on steady (within 15%)
- exit_interview: a death in 0.0% on committed (within 8%)
- cold_chain: left behind 0% on steady (within 15%)
- cold_chain: a death in 0.0% on committed (within 8%)
- paper_collection: left behind 0% on steady (within 15%)
- paper_collection: a death in 0.0% on committed (within 8%)
- clean_sheets: left behind 0% on steady (within 15%)
- clean_sheets: a death in 0.0% on committed (within 8%)
- crate_return: left behind 0% on steady (within 15%)
- crate_return: a death in 0.0% on committed (within 8%)
- kit_return: left behind 0% on steady (within 15%)
- kit_return: a death in 0.0% on committed (within 8%)
- landing_hands: left behind 0% on steady (within 15%)
- landing_hands: a death in 0.0% on committed (within 8%)
- after_hours: left behind 0% on steady (within 15%)
- after_hours: a death in 0.0% on committed (within 8%)
- rent_round: left behind 0% on steady (within 15%)
- rent_round: a death in 0.0% on committed (within 8%)
- back_rent: left behind 0% on steady (within 15%)
- back_rent: a death in 0.0% on committed (within 8%)
- an_old_account: left behind 0% on steady (within 15%)
- an_old_account: a death in 0.0% on committed (within 8%)
- the_current_copy: left behind 0% on steady (within 15%)
- the_current_copy: a death in 0.0% on committed (within 8%)
- last_sitting: left behind 0% on steady (within 15%)
- last_sitting: a death in 0.0% on committed (within 8%)
- queue_duty: a death in 0.0% on committed (within 8%)
- shutter_watch: a death in 0.0% on committed (within 8%)
- fitting_room: a death in 0.0% on committed (within 8%)
- quiet_table: a death in 0.0% on committed (within 8%)
- race_night_door: a death in 0.0% on committed (within 8%)
- inspection_hours: a death in 0.0% on committed (within 8%)
- closing_stack: a death in 0.0% on committed (within 8%)
- closing_sweep: a death in 0.0% on committed (within 8%)
- stable_turnover: a death in 0.0% on committed (within 8%)
- clear_the_ramp: a death in 0.0% on committed (within 8%)
- eyes_on_the_seal: a death in 0.0% on committed (within 8%)
- access_window: a death in 0.0% on committed (within 8%)
- tack_ledger: a death in 0.0% on committed (within 8%)
- dry_shelf: a death in 0.0% on committed (within 8%)
- still_on_the_books: a death in 0.0% on committed (within 8%)
- someone_to_cover: a death in 0.0% on committed (within 8%)

## Builds: the best team with and without the given build (Ricochet and the Cytotoxic Vector on the best combat runner)

Same teams, same seeds; each pair differs only by the build. "Fires" is the share of fights where Ricochet fired, with the median-ish mean round; "Vector kills" is defeats by the tick a fight (of all defeats).

| Job | Risk | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_pull | steady | no build | 720 | 6% | 0% | 0.99 | 0.0% | - | - | 5.2 |
| data_pull | steady | **built** | 720 | 24% | 0% | 0.78 | 0.0% | 81% (2.1) | 0.56 / 3.06 | 6.0 |
| data_pull | committed | no build | 720 | 21% | 0% | 2.49 | 9.9% | - | - | 8.1 |
| data_pull | committed | **built** | 720 | 50% | 0% | 1.80 | 10.1% | 90% (2.4) | 1.02 / 4.69 | 8.5 |
| data_scrub | steady | no build | 720 | 59% | 0% | 0.41 | 0.0% | - | - | 9.0 |
| data_scrub | steady | **built** | 720 | 78% | 0% | 0.22 | 0.0% | 93% (4.9) | 0.92 / 3.35 | 7.9 |
| data_scrub | committed | no build | 720 | 68% | 0% | 0.73 | 3.3% | - | - | 10.2 |
| data_scrub | committed | **built** | 720 | 89% | 0% | 0.32 | 1.7% | 97% (5.0) | 1.05 / 3.68 | 8.7 |
| quiet_hours | steady | no build | 720 | 27% | 0% | 0.73 | 0.0% | - | - | 6.0 |
| quiet_hours | steady | **built** | 720 | 50% | 0% | 0.50 | 0.0% | 76% (3.2) | 0.48 / 3.78 | 6.6 |
| quiet_hours | committed | no build | 720 | 52% | 0% | 1.68 | 9.6% | - | - | 8.8 |
| quiet_hours | committed | **built** | 720 | 78% | 0% | 0.89 | 4.3% | 93% (3.4) | 0.76 / 5.58 | 8.6 |
| warehouse | steady | no build | 720 | 94% | 2% | 0.26 | 0.0% | - | - | 5.2 |
| warehouse | steady | **built** | 720 | 95% | 0% | 0.02 | 0.0% | 100% (1.0) | 1.04 / 3.20 | 5.0 |
| warehouse | committed | no build | 720 | 96% | 4% | 0.23 | 1.4% | - | - | 5.2 |
| warehouse | committed | **built** | 720 | 100% | 0% | 0.03 | 0.0% | 100% (1.0) | 1.04 / 3.23 | 5.0 |
| protection | steady | no build | 720 | 87% | 0% | 0.13 | 0.0% | - | - | 4.8 |
| protection | steady | **built** | 720 | 94% | 0% | 0.06 | 0.0% | 100% (1.0) | 0.36 / 3.29 | 2.7 |
| protection | committed | no build | 720 | 97% | 0% | 0.19 | 1.4% | - | - | 5.2 |
| protection | committed | **built** | 720 | 100% | 0% | 0.04 | 0.6% | 100% (1.0) | 0.40 / 3.52 | 2.9 |
| dead_air | steady | no build | 720 | 82% | 6% | 0.37 | 0.0% | - | - | 5.0 |
| dead_air | steady | **built** | 720 | 90% | 0% | 0.08 | 0.0% | 100% (1.0) | 0.64 / 3.30 | 4.8 |
| dead_air | committed | no build | 720 | 93% | 7% | 0.36 | 2.6% | - | - | 5.2 |
| dead_air | committed | **built** | 720 | 99% | 1% | 0.08 | 0.6% | 100% (1.0) | 0.71 / 3.43 | 5.0 |
| still_connected | steady | no build | 720 | 6% | 0% | 0.99 | 0.0% | - | - | 5.3 |
| still_connected | steady | **built** | 720 | 24% | 0% | 0.79 | 0.0% | 93% (1.8) | 1.38 / 4.36 | 6.1 |
| still_connected | committed | no build | 720 | 18% | 0% | 3.38 | 12.2% | - | - | 8.5 |
| still_connected | committed | **built** | 720 | 55% | 0% | 2.25 | 15.1% | 100% (2.0) | 2.07 / 6.53 | 9.5 |
| not_for_sale | steady | no build | 720 | 84% | 5% | 0.35 | 0.0% | - | - | 5.0 |
| not_for_sale | steady | **built** | 720 | 90% | 0% | 0.06 | 0.0% | 100% (1.0) | 0.69 / 3.32 | 4.8 |
| not_for_sale | committed | no build | 720 | 95% | 5% | 0.30 | 1.9% | - | - | 5.2 |
| not_for_sale | committed | **built** | 720 | 99% | 0% | 0.06 | 0.1% | 100% (1.0) | 0.73 / 3.42 | 5.0 |
| one_more_song | steady | no build | 720 | 7% | 0% | 0.95 | 0.0% | - | - | 5.7 |
| one_more_song | steady | **built** | 720 | 32% | 0% | 0.70 | 0.0% | 77% (3.4) | 1.02 / 3.09 | 6.5 |
| one_more_song | committed | no build | 720 | 22% | 0% | 2.43 | 9.6% | - | - | 8.4 |
| one_more_song | committed | **built** | 720 | 57% | 0% | 1.51 | 8.2% | 92% (3.6) | 1.51 / 4.62 | 8.7 |
| still_clocked_in | steady | no build | 720 | 0% | 0% | 1.08 | 0.0% | - | - | 4.7 |
| still_clocked_in | steady | **built** | 720 | 5% | 0% | 1.01 | 0.0% | 63% (3.3) | 0.68 / 1.67 | 5.2 |
| still_clocked_in | committed | no build | 720 | 2% | 0% | 2.88 | 8.5% | - | - | 6.9 |
| still_clocked_in | committed | **built** | 720 | 14% | 0% | 2.65 | 9.3% | 94% (3.8) | 1.34 / 3.36 | 7.9 |
| the_last_collection | steady | no build | 720 | 82% | 7% | 0.39 | 0.0% | - | - | 5.1 |
| the_last_collection | steady | **built** | 720 | 92% | 0% | 0.06 | 0.0% | 100% (1.0) | 0.65 / 3.26 | 4.8 |
| the_last_collection | committed | no build | 720 | 90% | 10% | 0.47 | 2.9% | - | - | 5.2 |
| the_last_collection | committed | **built** | 720 | 98% | 1% | 0.07 | 0.7% | 100% (1.0) | 0.68 / 3.37 | 5.0 |
| salt_in_the_seals | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| salt_in_the_seals | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.8) | - | 30.0 |
| salt_in_the_seals | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| salt_in_the_seals | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.5) | - | 30.0 |
| signed_for_the_shift | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| signed_for_the_shift | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.8) | - | 30.0 |
| signed_for_the_shift | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| signed_for_the_shift | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.5) | - | 30.0 |
| the_demonstration_passed | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_demonstration_passed | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.5) | - | 30.0 |
| the_demonstration_passed | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_demonstration_passed | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.4) | - | 30.0 |
| the_last_call_out | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_last_call_out | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.5) | - | 30.0 |
| the_last_call_out | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_last_call_out | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.5) | - | 30.0 |
| loading_slot | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| loading_slot | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| loading_slot | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| loading_slot | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| relay_courier | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| relay_courier | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| relay_courier | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| relay_courier | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| half_a_repair | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| half_a_repair | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.3) | - | 30.0 |
| half_a_repair | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| half_a_repair | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.9) | - | 30.0 |
| the_test_rota | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_test_rota | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.8) | - | 30.0 |
| the_test_rota | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_test_rota | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.4) | - | 30.0 |
| before_the_inventory | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| before_the_inventory | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| before_the_inventory | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| before_the_inventory | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_wrong_hands | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| the_wrong_hands | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_wrong_hands | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| the_wrong_hands | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_wrong_fare | steady | no build | 720 | 4% | 0% | 1.06 | 0.0% | - | - | 5.0 |
| the_wrong_fare | steady | **built** | 720 | 19% | 0% | 0.88 | 0.0% | 71% (2.6) | 0.96 / 3.55 | 5.6 |
| the_wrong_fare | committed | no build | 720 | 16% | 0% | 3.24 | 11.0% | - | - | 8.3 |
| the_wrong_fare | committed | **built** | 720 | 42% | 0% | 2.41 | 9.6% | 92% (3.2) | 1.50 / 5.69 | 8.7 |
| kidnap | steady | no build | 720 | 83% | 5% | 0.34 | 0.0% | - | - | 4.9 |
| kidnap | steady | **built** | 720 | 90% | 0% | 0.07 | 0.0% | 100% (1.0) | 0.64 / 3.35 | 4.8 |
| kidnap | committed | no build | 720 | 93% | 7% | 0.39 | 1.7% | - | - | 5.2 |
| kidnap | committed | **built** | 720 | 99% | 0% | 0.07 | 0.3% | 100% (1.0) | 0.73 / 3.45 | 5.0 |
| casino | steady | no build | 720 | 98% | 0% | 0.02 | 0.0% | - | - | 8.3 |
| casino | steady | **built** | 720 | 99% | 0% | 0.01 | 0.0% | 52% (6.1) | 0.21 / 3.47 | 7.8 |
| casino | committed | no build | 720 | 100% | 0% | 0.03 | 0.3% | - | - | 8.3 |
| casino | committed | **built** | 720 | 100% | 0% | 0.01 | 0.3% | 51% (6.2) | 0.20 / 3.48 | 7.8 |
| clinic | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 2.3 |
| clinic | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 28% (2.5) | 0.10 / 1.36 | 2.0 |
| clinic | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 2.4 |
| clinic | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 28% (2.5) | 0.11 / 1.36 | 2.0 |
| ledger | steady | no build | 720 | 99% | 0% | 0.00 | 0.0% | - | - | 4.2 |
| ledger | steady | **built** | 720 | 99% | 0% | 0.00 | 0.0% | 21% (2.4) | 0.11 / 1.59 | 4.1 |
| ledger | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.2 |
| ledger | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 23% (2.4) | 0.08 / 1.55 | 4.1 |
| container409 | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.2 |
| container409 | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 23% (2.4) | 0.06 / 1.58 | 4.1 |
| container409 | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.2 |
| container409 | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 22% (2.4) | 0.07 / 1.58 | 4.1 |
| chrome | steady | no build | 720 | 98% | 0% | 0.02 | 0.0% | - | - | 7.7 |
| chrome | steady | **built** | 720 | 98% | 0% | 0.02 | 0.0% | 79% (5.3) | 0.25 / 3.29 | 6.9 |
| chrome | committed | no build | 720 | 98% | 0% | 0.06 | 0.7% | - | - | 7.7 |
| chrome | committed | **built** | 720 | 99% | 0% | 0.03 | 1.0% | 78% (5.4) | 0.26 / 3.35 | 7.0 |
| low_water | steady | no build | 720 | 84% | 8% | 0.33 | 0.0% | - | - | 4.6 |
| low_water | steady | **built** | 720 | 92% | 0% | 0.05 | 0.0% | 100% (1.0) | 0.40 / 3.12 | 4.2 |
| low_water | committed | no build | 720 | 92% | 8% | 0.34 | 2.6% | - | - | 4.7 |
| low_water | committed | **built** | 720 | 99% | 1% | 0.08 | 0.4% | 100% (1.0) | 0.50 / 3.15 | 4.3 |
| mooring_watch | steady | no build | 720 | 99% | 0% | 0.01 | 0.0% | - | - | 3.1 |
| mooring_watch | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 37% (2.5) | 0.16 / 1.51 | 2.4 |
| mooring_watch | committed | no build | 720 | 100% | 0% | 0.01 | 0.1% | - | - | 3.2 |
| mooring_watch | committed | **built** | 720 | 100% | 0% | 0.00 | 0.1% | 37% (2.6) | 0.17 / 1.50 | 2.4 |
| count_against_paper | steady | no build | 720 | 86% | 0% | 0.13 | 0.0% | - | - | 8.1 |
| count_against_paper | steady | **built** | 720 | 90% | 0% | 0.10 | 0.0% | 84% (5.3) | 0.38 / 3.17 | 7.2 |
| count_against_paper | committed | no build | 720 | 94% | 0% | 0.17 | 3.1% | - | - | 8.7 |
| count_against_paper | committed | **built** | 720 | 97% | 0% | 0.11 | 2.5% | 90% (5.3) | 0.40 / 3.43 | 7.5 |
| quarter_to_two | steady | no build | 720 | 98% | 0% | 0.01 | 0.0% | - | - | 4.3 |
| quarter_to_two | steady | **built** | 720 | 98% | 0% | 0.02 | 0.0% | 26% (2.7) | 0.11 / 1.34 | 4.2 |
| quarter_to_two | committed | no build | 720 | 100% | 0% | 0.01 | 0.1% | - | - | 4.3 |
| quarter_to_two | committed | **built** | 720 | 100% | 0% | 0.02 | 0.0% | 24% (2.7) | 0.09 / 1.32 | 4.2 |
| manual_handling | steady | no build | 720 | 99% | 0% | 0.01 | 0.0% | - | - | 4.3 |
| manual_handling | steady | **built** | 720 | 98% | 0% | 0.02 | 0.0% | 26% (2.6) | 0.10 / 1.34 | 4.2 |
| manual_handling | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.2 |
| manual_handling | committed | **built** | 720 | 100% | 0% | 0.01 | 0.0% | 25% (2.7) | 0.10 / 1.37 | 4.2 |
| favourite | steady | no build | 720 | 99% | 0% | 0.01 | 0.0% | - | - | 2.6 |
| favourite | steady | **built** | 720 | 98% | 0% | 0.02 | 0.0% | 32% (3.0) | 0.09 / 1.60 | 2.6 |
| favourite | committed | no build | 720 | 100% | 0% | 0.00 | 0.1% | - | - | 2.7 |
| favourite | committed | **built** | 720 | 100% | 0% | 0.06 | 0.3% | 37% (3.0) | 0.12 / 1.68 | 2.8 |
| last_ticket | steady | no build | 720 | 99% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| last_ticket | steady | **built** | 720 | 98% | 0% | 0.02 | 0.0% | 27% (2.6) | 0.11 / 1.35 | 4.2 |
| last_ticket | committed | no build | 720 | 100% | 0% | 0.01 | 0.0% | - | - | 4.3 |
| last_ticket | committed | **built** | 720 | 100% | 0% | 0.02 | 0.0% | 21% (2.6) | 0.10 / 1.30 | 4.2 |
| wrong_horse | steady | no build | 720 | 27% | 0% | 0.74 | 0.0% | - | - | 6.1 |
| wrong_horse | steady | **built** | 720 | 52% | 0% | 0.49 | 0.0% | 75% (3.2) | 0.51 / 3.96 | 6.7 |
| wrong_horse | committed | no build | 720 | 54% | 0% | 1.62 | 8.1% | - | - | 8.7 |
| wrong_horse | committed | **built** | 720 | 75% | 0% | 0.96 | 6.4% | 92% (3.5) | 0.75 / 5.42 | 8.6 |
| cable | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| cable | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (5.0) | - | 27.6 |
| cable | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| cable | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| eviction | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| eviction | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (5.0) | - | 27.6 |
| eviction | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| eviction | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| signal_walk | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| signal_walk | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (5.0) | - | 27.6 |
| signal_walk | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| signal_walk | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| house_advantage | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| house_advantage | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| house_advantage | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| house_advantage | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| the_flat_doesnt_exist | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_flat_doesnt_exist | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.9) | - | 30.0 |
| the_flat_doesnt_exist | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_flat_doesnt_exist | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.5) | - | 30.0 |
| the_guest_copy | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_guest_copy | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| the_guest_copy | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_guest_copy | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| service_included | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| service_included | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| service_included | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| service_included | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| someone_at_the_controls | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_at_the_controls | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.3) | - | 30.0 |
| someone_at_the_controls | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_at_the_controls | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.0) | - | 30.0 |
| cover_the_late_shift | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| cover_the_late_shift | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.8) | - | 30.0 |
| cover_the_late_shift | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| cover_the_late_shift | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.5) | - | 30.0 |
| what_was_installed | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| what_was_installed | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.4) | - | 30.0 |
| what_was_installed | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| what_was_installed | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.9) | - | 30.0 |
| expected_upstairs | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| expected_upstairs | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.4) | - | 30.0 |
| expected_upstairs | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| expected_upstairs | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.9) | - | 30.0 |
| the_replacement_visit | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_replacement_visit | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (3.3) | - | 30.0 |
| the_replacement_visit | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_replacement_visit | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.0) | - | 30.0 |
| after_the_applause | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| after_the_applause | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| after_the_applause | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| after_the_applause | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| relay_cover | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| relay_cover | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.7) | - | 30.0 |
| relay_cover | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| relay_cover | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (4.7) | - | 30.0 |
| a_steady_hand | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| a_steady_hand | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (5.0) | - | 27.6 |
| a_steady_hand | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| a_steady_hand | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (5.0) | - | 30.0 |
| courier | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| courier | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| courier | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| courier | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| penthouse | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| penthouse | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| penthouse | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| penthouse | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| herbal_run | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| herbal_run | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| herbal_run | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| herbal_run | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| delivery | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| delivery | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| delivery | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| delivery | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| paid_in_full | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| paid_in_full | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| paid_in_full | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| paid_in_full | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| second_hand_heart | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| second_hand_heart | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| second_hand_heart | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| second_hand_heart | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| borrowed_glory | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| borrowed_glory | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| borrowed_glory | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| borrowed_glory | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| exit_interview | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| exit_interview | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| exit_interview | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| exit_interview | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| cold_chain | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| cold_chain | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| cold_chain | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| cold_chain | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| paper_collection | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| paper_collection | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 4.6 |
| paper_collection | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| paper_collection | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| clean_sheets | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| clean_sheets | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| clean_sheets | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| clean_sheets | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| crate_return | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| crate_return | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| crate_return | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| crate_return | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| kit_return | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| kit_return | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| kit_return | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| kit_return | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| landing_hands | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| landing_hands | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| landing_hands | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| landing_hands | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| after_hours | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| after_hours | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 4.6 |
| after_hours | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| after_hours | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 4.6 |
| rent_round | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| rent_round | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| rent_round | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.4 |
| rent_round | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 4.6 |
| back_rent | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| back_rent | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| back_rent | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| back_rent | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| an_old_account | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| an_old_account | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.5 |
| an_old_account | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| an_old_account | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| the_current_copy | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.5 |
| the_current_copy | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_current_copy | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.5 |
| the_current_copy | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.5 |
| last_sitting | steady | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| last_sitting | steady | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 87% (2.8) | - | 4.4 |
| last_sitting | committed | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.3 |
| last_sitting | committed | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 88% (2.8) | - | 4.4 |
| queue_duty | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| queue_duty | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| queue_duty | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| queue_duty | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| shutter_watch | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| shutter_watch | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| shutter_watch | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| shutter_watch | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| fitting_room | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| fitting_room | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| fitting_room | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| fitting_room | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| quiet_table | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| quiet_table | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| quiet_table | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| quiet_table | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| race_night_door | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| race_night_door | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| race_night_door | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| race_night_door | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| inspection_hours | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| inspection_hours | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| inspection_hours | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| inspection_hours | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| closing_stack | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_stack | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| closing_stack | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_stack | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| closing_sweep | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_sweep | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| closing_sweep | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_sweep | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| stable_turnover | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| stable_turnover | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| stable_turnover | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| stable_turnover | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| clear_the_ramp | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| clear_the_ramp | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| clear_the_ramp | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| clear_the_ramp | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| eyes_on_the_seal | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| eyes_on_the_seal | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| eyes_on_the_seal | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| eyes_on_the_seal | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| access_window | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| access_window | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 30.0 |
| access_window | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| access_window | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 30.0 |
| tack_ledger | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| tack_ledger | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| tack_ledger | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| tack_ledger | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| dry_shelf | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| dry_shelf | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| dry_shelf | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| dry_shelf | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.8) | - | 30.0 |
| still_on_the_books | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| still_on_the_books | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 30.0 |
| still_on_the_books | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| still_on_the_books | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.6) | - | 30.0 |
| someone_to_cover | steady | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_to_cover | steady | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.0) | - | 30.0 |
| someone_to_cover | committed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_to_cover | committed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.0) | - | 30.0 |

## The counter: the same fights with every enemy a drone (at least 5), steady, best team

| Job | Team | Fights | Clean win | Someone left | Downs | A death | Fires (mean round) | Vector kills / defeats | Mean rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| data_pull | no build | 720 | 0% | 0% | 0.96 | 0.0% | - | - | 4.9 |
| data_pull | **built** | 720 | 3% | 0% | 0.94 | 0.0% | 91% (2.2) | 0.05 / 1.84 | 5.2 |
| data_scrub | no build | 720 | 0% | 0% | 0.92 | 0.0% | - | - | 4.6 |
| data_scrub | **built** | 720 | 0% | 0% | 0.91 | 0.0% | 64% (4.1) | 0.12 / 0.69 | 4.6 |
| quiet_hours | no build | 720 | 1% | 0% | 0.94 | 0.0% | - | - | 5.2 |
| quiet_hours | **built** | 720 | 8% | 0% | 0.85 | 0.0% | 92% (2.7) | 0.05 / 2.36 | 5.6 |
| warehouse | no build | 720 | 81% | 3% | 0.36 | 0.0% | - | - | 4.8 |
| warehouse | **built** | 720 | 88% | 0% | 0.15 | 0.0% | 100% (1.0) | 0.10 / 3.54 | 4.8 |
| protection | no build | 720 | 73% | 0% | 0.26 | 0.0% | - | - | 7.3 |
| protection | **built** | 720 | 84% | 0% | 0.16 | 0.0% | 100% (1.0) | 0.09 / 6.06 | 6.4 |
| dead_air | no build | 720 | 76% | 3% | 0.42 | 0.0% | - | - | 4.6 |
| dead_air | **built** | 720 | 84% | 2% | 0.23 | 0.0% | 100% (1.0) | 0.04 / 3.55 | 4.8 |
| still_connected | no build | 720 | 0% | 0% | 1.02 | 0.0% | - | - | 5.2 |
| still_connected | **built** | 720 | 3% | 0% | 0.97 | 0.0% | 97% (1.9) | 0.16 / 3.37 | 5.2 |
| not_for_sale | no build | 720 | 79% | 3% | 0.38 | 0.0% | - | - | 4.7 |
| not_for_sale | **built** | 720 | 86% | 1% | 0.19 | 0.0% | 100% (1.0) | 0.04 / 3.68 | 4.8 |
| one_more_song | no build | 720 | 2% | 0% | 1.00 | 0.0% | - | - | 6.0 |
| one_more_song | **built** | 720 | 7% | 0% | 0.93 | 0.0% | 93% (2.9) | 0.17 / 2.39 | 6.2 |
| still_clocked_in | no build | 720 | 0% | 0% | 1.06 | 0.0% | - | - | 5.1 |
| still_clocked_in | **built** | 720 | 1% | 0% | 1.02 | 0.0% | 81% (3.5) | 0.09 / 1.39 | 5.2 |
| the_last_collection | no build | 720 | 75% | 8% | 0.53 | 0.0% | - | - | 4.9 |
| the_last_collection | **built** | 720 | 86% | 3% | 0.31 | 0.0% | 100% (1.0) | 0.05 / 3.65 | 4.9 |
| salt_in_the_seals | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| salt_in_the_seals | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| signed_for_the_shift | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| signed_for_the_shift | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| the_demonstration_passed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_demonstration_passed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| the_last_call_out | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_last_call_out | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| loading_slot | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| loading_slot | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| relay_courier | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| relay_courier | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| half_a_repair | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| half_a_repair | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| the_test_rota | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_test_rota | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| before_the_inventory | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| before_the_inventory | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_wrong_hands | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| the_wrong_hands | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_wrong_fare | no build | 720 | 2% | 0% | 1.00 | 0.0% | - | - | 5.3 |
| the_wrong_fare | **built** | 720 | 6% | 0% | 0.97 | 0.0% | 82% (3.0) | 0.20 / 3.17 | 5.4 |
| kidnap | no build | 720 | 82% | 3% | 0.36 | 0.0% | - | - | 4.8 |
| kidnap | **built** | 720 | 89% | 1% | 0.19 | 0.0% | 100% (1.0) | 0.04 / 3.76 | 4.9 |
| casino | no build | 720 | 19% | 0% | 0.74 | 0.0% | - | - | 6.5 |
| casino | **built** | 720 | 34% | 0% | 0.59 | 0.0% | 93% (2.2) | 0.11 / 4.14 | 7.1 |
| clinic | no build | 720 | 52% | 0% | 0.41 | 0.0% | - | - | 9.3 |
| clinic | **built** | 720 | 73% | 0% | 0.23 | 0.0% | 100% (1.0) | 0.22 / 5.75 | 8.5 |
| ledger | no build | 720 | 83% | 4% | 0.14 | 0.0% | - | - | 4.7 |
| ledger | **built** | 720 | 83% | 0% | 0.16 | 0.0% | 100% (1.0) | 0.00 / 2.44 | 4.2 |
| container409 | no build | 720 | 84% | 5% | 0.14 | 0.0% | - | - | 4.8 |
| container409 | **built** | 720 | 81% | 0% | 0.17 | 0.0% | 100% (1.0) | 0.00 / 2.37 | 4.1 |
| chrome | no build | 720 | 50% | 0% | 0.47 | 0.0% | - | - | 10.2 |
| chrome | **built** | 720 | 65% | 0% | 0.32 | 0.0% | 94% (4.3) | 0.24 / 5.90 | 10.1 |
| low_water | no build | 720 | 77% | 8% | 0.42 | 0.0% | - | - | 4.7 |
| low_water | **built** | 720 | 81% | 4% | 0.30 | 0.0% | 100% (1.0) | 0.00 / 2.57 | 4.5 |
| mooring_watch | no build | 720 | 13% | 0% | 0.82 | 0.0% | - | - | 6.2 |
| mooring_watch | **built** | 720 | 33% | 0% | 0.62 | 0.0% | 100% (1.0) | 0.12 / 3.28 | 5.9 |
| count_against_paper | no build | 720 | 11% | 0% | 0.80 | 0.0% | - | - | 6.6 |
| count_against_paper | **built** | 720 | 18% | 0% | 0.72 | 0.0% | 77% (4.1) | 0.11 / 2.44 | 6.9 |
| quarter_to_two | no build | 720 | 70% | 11% | 0.48 | 0.0% | - | - | 4.8 |
| quarter_to_two | **built** | 720 | 80% | 3% | 0.32 | 0.0% | 100% (1.0) | 0.01 / 2.22 | 4.4 |
| manual_handling | no build | 720 | 72% | 10% | 0.47 | 0.0% | - | - | 4.8 |
| manual_handling | **built** | 720 | 78% | 3% | 0.32 | 0.0% | 100% (1.0) | 0.01 / 2.23 | 4.4 |
| favourite | no build | 720 | 49% | 0% | 0.49 | 0.0% | - | - | 7.7 |
| favourite | **built** | 720 | 71% | 0% | 0.29 | 0.0% | 100% (1.0) | 0.10 / 5.41 | 6.2 |
| last_ticket | no build | 720 | 71% | 10% | 0.47 | 0.0% | - | - | 4.8 |
| last_ticket | **built** | 720 | 78% | 3% | 0.31 | 0.0% | 100% (1.0) | 0.01 / 2.24 | 4.3 |
| wrong_horse | no build | 720 | 2% | 0% | 0.92 | 0.0% | - | - | 5.3 |
| wrong_horse | **built** | 720 | 9% | 0% | 0.85 | 0.0% | 92% (2.7) | 0.06 / 2.57 | 5.8 |
| cable | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| cable | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (3.1) | - | 27.6 |
| eviction | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| eviction | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (3.1) | - | 27.6 |
| signal_walk | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| signal_walk | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (3.1) | - | 27.6 |
| house_advantage | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| house_advantage | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| the_flat_doesnt_exist | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_flat_doesnt_exist | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| the_guest_copy | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_guest_copy | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| service_included | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| service_included | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| someone_at_the_controls | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_at_the_controls | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| cover_the_late_shift | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| cover_the_late_shift | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| what_was_installed | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| what_was_installed | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| expected_upstairs | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| expected_upstairs | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| the_replacement_visit | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| the_replacement_visit | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 75% (2.7) | - | 30.0 |
| after_the_applause | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| after_the_applause | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (2.7) | - | 30.0 |
| relay_cover | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| relay_cover | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (3.0) | - | 30.0 |
| a_steady_hand | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 27.6 |
| a_steady_hand | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 92% (3.1) | - | 27.6 |
| courier | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| courier | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| penthouse | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| penthouse | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| herbal_run | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| herbal_run | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| delivery | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| delivery | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| paid_in_full | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| paid_in_full | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| second_hand_heart | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.7 |
| second_hand_heart | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| borrowed_glory | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| borrowed_glory | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| exit_interview | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 5.0 |
| exit_interview | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 5.0 |
| cold_chain | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| cold_chain | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| paper_collection | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| paper_collection | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| clean_sheets | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| clean_sheets | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| crate_return | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.7 |
| crate_return | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| kit_return | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.7 |
| kit_return | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| landing_hands | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| landing_hands | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| after_hours | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.7 |
| after_hours | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| rent_round | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.7 |
| rent_round | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.8 |
| back_rent | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| back_rent | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.7 |
| an_old_account | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.5 |
| an_old_account | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| the_current_copy | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.6 |
| the_current_copy | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| last_sitting | no build | 720 | 100% | 0% | 0.00 | 0.0% | - | - | 4.5 |
| last_sitting | **built** | 720 | 100% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 4.6 |
| queue_duty | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| queue_duty | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| shutter_watch | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| shutter_watch | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| fitting_room | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| fitting_room | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| quiet_table | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| quiet_table | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| race_night_door | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| race_night_door | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| inspection_hours | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| inspection_hours | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| closing_stack | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_stack | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| closing_sweep | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| closing_sweep | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| stable_turnover | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| stable_turnover | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| clear_the_ramp | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| clear_the_ramp | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| eyes_on_the_seal | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| eyes_on_the_seal | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| access_window | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| access_window | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| tack_ledger | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| tack_ledger | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| dry_shelf | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| dry_shelf | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| still_on_the_books | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| still_on_the_books | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |
| someone_to_cover | no build | 720 | 0% | 0% | 0.00 | 0.0% | - | - | 30.0 |
| someone_to_cover | **built** | 720 | 0% | 0% | 0.00 | 0.0% | 100% (1.0) | - | 30.0 |

Limits: the campaign player is the simple one of `sim-tong.mjs` (it does not train or pick for fights); one difficulty a job, the lower end of what its runs really start; hands-off defaults, so a player giving orders or bringing overwatch does better; the best team is the planning read's pick, which a player may not send.
