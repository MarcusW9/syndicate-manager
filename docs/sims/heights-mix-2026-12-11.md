# Glass Heights' own mix with the drone variety, 2026-12-11

Run: `node scripts/sim-heights-mix.mjs 30 30` (the declaration and the gate at the top of the script). Every Glass Heights fight job, each with its own recipe and force, 30 crews of 4-6 and 30 offers each, with the old mix (corporate guards and scout drones, half and half) and the new one (`data/fights.js SITE_ENEMIES.heights`).

Old mix: corp, drone. New mix: corp, drone, drone, drone, corp, drone, drone, corp, houndDrone, gunDrone, drone, drone. 27 jobs.

| job | threat | fight | risk | enemy HP at start | win | someone down | someone dead |
| --- | --- | --- | --- | --- | --- | --- | --- |
| data_pull | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| data_pull | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| data_pull | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| data_scrub | 2 | holdHack | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| data_scrub | 2 | holdHack | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| data_scrub | 2 | holdHack | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| still_clocked_in | 3 | holdHack | cautious | 70 → 72 | 72% → 71% | 26% → 26% | 0.0% → 0.0% |
| still_clocked_in | 3 | holdHack | steady | 70 → 72 | 75% → 74% | 25% → 26% | 0.0% → 0.0% |
| still_clocked_in | 3 | holdHack | committed | 70 → 72 | 95% → 95% | 23% → 24% | 0.2% → 0.3% |
| the_demonstration_passed | 2 | holdHack | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_demonstration_passed | 2 | holdHack | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_demonstration_passed | 2 | holdHack | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_last_call_out | 2 | holdHack | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_last_call_out | 2 | holdHack | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_last_call_out | 2 | holdHack | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| keep_one_copy | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| keep_one_copy | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| keep_one_copy | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| below_the_waterline | 4 | holdHack | cautious | 85 → 87 | 45% → 44% | 50% → 50% | 0.0% → 0.0% |
| below_the_waterline | 4 | holdHack | steady | 85 → 87 | 47% → 47% | 53% → 53% | 0.0% → 0.0% |
| below_the_waterline | 4 | holdHack | committed | 85 → 87 | 78% → 77% | 52% → 52% | 1.6% → 1.2% |
| loading_slot | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 8% → 8% | 0.0% → 0.0% |
| loading_slot | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 7% → 8% | 0.0% → 0.0% |
| loading_slot | 3 | holdExtract | committed | 60 → 69 | 98% → 98% | 7% → 8% | 0.6% → 0.6% |
| relay_courier | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 8% → 8% | 0.0% → 0.0% |
| relay_courier | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 7% → 8% | 0.0% → 0.0% |
| relay_courier | 3 | holdExtract | committed | 60 → 69 | 98% → 98% | 7% → 8% | 0.6% → 0.6% |
| half_a_repair | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| half_a_repair | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| half_a_repair | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| before_the_inventory | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 8% → 8% | 0.0% → 0.0% |
| before_the_inventory | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 7% → 8% | 0.0% → 0.0% |
| before_the_inventory | 3 | holdExtract | committed | 60 → 69 | 98% → 98% | 7% → 8% | 0.6% → 0.6% |
| the_wrong_fare | 3 | holdHack | cautious | 70 → 72 | 56% → 54% | 41% → 42% | 0.0% → 0.0% |
| the_wrong_fare | 3 | holdHack | steady | 70 → 72 | 58% → 57% | 42% → 43% | 0.0% → 0.0% |
| the_wrong_fare | 3 | holdHack | committed | 70 → 72 | 87% → 86% | 41% → 42% | 0.1% → 0.2% |
| recall_notice | 4 | holdExtract | cautious | 95 → 95 | 74% → 74% | 13% → 13% | 0.0% → 0.0% |
| recall_notice | 4 | holdExtract | steady | 95 → 95 | 98% → 98% | 12% → 12% | 0.0% → 0.0% |
| recall_notice | 4 | holdExtract | committed | 95 → 95 | 98% → 98% | 12% → 12% | 0.3% → 0.3% |
| someone_at_the_controls | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| someone_at_the_controls | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| someone_at_the_controls | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| what_was_installed | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| what_was_installed | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| what_was_installed | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| expected_upstairs | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| expected_upstairs | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| expected_upstairs | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| the_replacement_visit | 3 | holdHack | cautious | 60 → 69 | 87% → 85% | 12% → 13% | 0.0% → 0.0% |
| the_replacement_visit | 3 | holdHack | steady | 60 → 69 | 89% → 87% | 11% → 13% | 0.0% → 0.0% |
| the_replacement_visit | 3 | holdHack | committed | 60 → 69 | 98% → 98% | 10% → 12% | 0.0% → 0.0% |
| relay_cover | 2 | holdHack | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| relay_cover | 2 | holdHack | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| relay_cover | 2 | holdHack | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| penthouse | 5 | holdExtract | cautious | 100 → 113 | 45% → 50% | 36% → 33% | 0.0% → 0.0% |
| penthouse | 5 | holdExtract | steady | 100 → 113 | 76% → 80% | 33% → 31% | 0.0% → 0.0% |
| penthouse | 5 | holdExtract | committed | 100 → 113 | 89% → 88% | 33% → 32% | 4.0% → 4.2% |
| exit_interview | 4 | holdExtract | cautious | 75 → 84 | 82% → 82% | 12% → 10% | 0.0% → 0.0% |
| exit_interview | 4 | holdExtract | steady | 75 → 84 | 96% → 96% | 11% → 11% | 0.0% → 0.0% |
| exit_interview | 4 | holdExtract | committed | 75 → 84 | 98% → 97% | 11% → 10% | 0.9% → 0.8% |
| after_hours | 2 | holdExtract | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| after_hours | 2 | holdExtract | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| after_hours | 2 | holdExtract | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| the_current_copy | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 3% → 3% | 0.0% → 0.0% |
| the_current_copy | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 3% → 3% | 0.0% → 0.0% |
| the_current_copy | 3 | holdExtract | committed | 60 → 69 | 100% → 99% | 3% → 2% | 0.2% → 0.1% |
| subject_to_inventory | 5 | holdYard | cautious | 100 → 113 | 68% → 70% | 31% → 28% | 0.0% → 0.0% |
| subject_to_inventory | 5 | holdYard | steady | 100 → 113 | 76% → 78% | 24% → 22% | 0.0% → 0.0% |
| subject_to_inventory | 5 | holdYard | committed | 100 → 113 | 98% → 96% | 24% → 20% | 2.1% → 2.4% |
| access_window | 1 | holdYard | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| access_window | 1 | holdYard | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| access_window | 1 | holdYard | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| still_on_the_books | 2 | holdYard | cautious | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| still_on_the_books | 2 | holdYard | steady | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| still_on_the_books | 2 | holdYard | committed | 20 → 24 | 100% → 100% | 0% → 0% | 0.0% → 0.0% |
| vacant_possession | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 8% → 8% | 0.0% → 0.0% |
| vacant_possession | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 7% → 8% | 0.0% → 0.0% |
| vacant_possession | 3 | holdExtract | committed | 60 → 69 | 98% → 98% | 7% → 8% | 0.6% → 0.6% |
| land_under_water | 3 | holdExtract | cautious | 60 → 69 | 90% → 89% | 8% → 8% | 0.0% → 0.0% |
| land_under_water | 3 | holdExtract | steady | 60 → 69 | 98% → 98% | 7% → 8% | 0.0% → 0.0% |
| land_under_water | 3 | holdExtract | committed | 60 → 69 | 98% → 98% | 7% → 8% | 0.6% → 0.6% |

Across the jobs on steady: 90.2% → 89.8%.

Gate: every job within 10 points on steady, the jobs together within 5, nobody dead on cautious or steady.

## Mixes tried (20-30 crews × 20-30 offers, steady, across the jobs; old 90.2%)

| Mix | Across the jobs | Worst job |
| --- | --- | --- |
| a quarter heavy (3 corp, 3 drone, a hound, a gun platform in 8) | 83.2% | penthouse and subject_to_inventory 16 points under |
| a third corp, half drone, a sixth hound | 90.7% | within 10 |
| a sixth gun platform in place of the hound | 86.1% | subject_to_inventory 11 under |
| a sixth hound, the rest drones (no extra corp) | 92.9% | penthouse 16 over (easier) |
| **3 corp, 7 drone, 1 hound, 1 gun platform in 12 (shipped)** | **89.8%** | **within 4** |

A corporate guard (20 HP, hits for 20) is the heavy part of the old mix; fewer guards pay for the heavy drones.

## The year's money (the fame sim, 2026-12-11)

The full suite's fame sim (`tests/fame-sim.test.js`, 60 careful runs) checks the median cash at week 52 within 10% of a baseline
(79,930, set 2026-12-04). Measured on the same runs:

| Game | Median cash, week 52 | Mean |
| --- | --- | --- |
| Before this work (and with the raid change alone) | 84,340 | 90,647 (old mix) |
| The old mix written as four entries (same odds, other draws) | 84,790 | |
| With the new Heights mix | 88,530 | 90,878 |

The waves and the raids move nothing here; the mix moves the median 5% but the mean 0.25%: 24 runs end with the same cash, 16 richer,
20 poorer, and the median sits on a gap in the middle of the spread (sorted runs 30 and 31 by the old mix: 81,870 and 84,340; the next
is 88,530). The baseline was re-set to the measured 88,530 (the test's own note, and the decision log).

On merging main (2026-12-11), main's paired check (`tests/fame-sim.test.js`: the same seeds with and without fame's payoffs) replaced the fixed baseline, so the re-set above is not kept.
