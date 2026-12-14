# Police waves where the story brings them, 2026-12-11

Run: `node scripts/sim-gate-teams.mjs 4 100 2026-12-11-<job>[-base|-most] <job> [--waves-at=most]` (the roster at each job's gate; the declared bars: someone left behind in at most 15% of steady extractions, a death in at most 8% of committed fights, best team). `-base` is before the change, the plain run is as drawn, `-most` every offer at the hard end of its ranges. The full tables are in the `gate-teams-2026-12-11-*` files.

| Job | Wave | Risk | Before: clean win / job done / left behind / a death | As drawn | Hard end |
| --- | --- | --- | --- | --- | --- |
| kidnap | 2 patrol officers, round 4-6 | steady | 84% / 96% / 1% / 0.0% | 80% / 90% / 3% / 0.0% | 80% / 90% / 3% / 0.0% |
| kidnap | 2 patrol officers, round 4-6 | committed | 96% / 100% / 3% / 1.5% | 96% / 100% / 4% / 2.5% | 93% / 100% / 6% / 1.8% |
| low_water | 2 officers or 2 spotters, round 3-4; backup calls capped at 1 | steady | 83% / 95% / 4% / 0.0% | 82% / 95% / 7% / 0.0% | 76% / 95% / 13% / 0.0% |
| low_water | 2 officers or 2 spotters, round 3-4; backup calls capped at 1 | committed | 93% / 100% / 7% / 1.5% | 90% / 100% / 9% / 3.8% | 85% / 100% / 14% / 5.8% |
| quarter_to_two | 2 officers or 2 spotters, round 3-4 | steady | 97% / 100% / 0% / 0.0% | 98% / 100% / 0% / 0.0% | 97% / 100% / 1% / 0.0% |
| quarter_to_two | 2 officers or 2 spotters, round 3-4 | committed | 100% / 100% / 0% / 0.0% | 100% / 100% / 0% / 0.0% | 100% / 100% / 0% / 0.0% |

Every row holds the bars. Low Water's first draft (the wave with backup calls left at 2) put someone left behind in 10% of steady fights and a death in 5.3% of committed ones (from 4% and 1.5%); capping its backup calls at one brought it to 7% and 3.8%. Kidnap's wave was round 4-5 in the first draft; round 4-6 gives the offers three different line-ups (`tests/waveranges.test.js`), and a later round is a little gentler.
