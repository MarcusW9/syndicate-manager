# Last Tether extraction balance (2026-12-02)

Four seeded campaigns reached the tier-5 gate (80 reputation). For each setting, `sim-gate-teams` selected the best four from each roster and played 100 fights per team and risk level, on standing orders with no overwatch, wheels or standby. This is a gate pilot, not a full campaign sweep.

| Setup | Difficulty before fight easing | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | ---: | ---: | ---: | ---: |
| Corporate opening, no authored waves | 19 | 55% | 22% | 9.0% |
| Corporate opening, two drones on round 3 and two guards on round 5 | 19 | 38% | 41% | 20.5% |
| Same waves, tuned finale and final job pool | 10 | 95% | 3% | 1.3% |

All settings cap reactive reinforcements at zero. Removing the scripted waves was not enough to clear either target at the normal tier-5 difficulty. The authored finale instead gets a -9 difficulty adjustment: the crew defends a narrow service passage and the rest of the job still rolls at tier 5. The tuned fight clears both targets for the best teams in this sample. The first four runners are still a poor fit (24% left behind on steady, 9.5% with a death on committed).

Reproduce the tuned run with `node scripts/sim-gate-teams.mjs 4 100 2026-12-02-tether-final last_tether`. For the two difficulty-19 settings, set the finale modifier to zero for the experiment and append `--no-waves` for the control. Those two settings predate Still Afloat's addition to the job pool; the first tuned run on that same pool came out at 3% left behind and 1.8% deaths.

The existing scenarios in `sim-orders` (100 seeds), `sim-vanlevers` (100 seeds) and `sim-standard-force` (40 crews, 60 fights each) produced the same results before and after the extraction change.
