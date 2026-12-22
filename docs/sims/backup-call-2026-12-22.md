# The backup call: the sim (2026-12-22)

`node scripts/sim-backup-call.mjs 60`. Jobs (Relay Courier, Data Pull, Protection, Warehouse, Data Scrub, Still Clocked In) stepped past their target with a crew of one to three, gone loud, and stopped at the way-out call; each call's Run and gun, hold alone and best help (the row with the lowest read) played to the end hands-off on the run's orders. A fresh tong ('fresh' start crew) and a grown one (the same crew, every stat +4).

**Declared before the run:** nobody dies or is left behind on cautious or steady, whatever the answer; the read's risk tracks what happens when played (rows read worse do worse); help changes the read; the orders never pick the worst row.

**Result.** All four hold. Across 109 calls: no death and nobody left behind on cautious or steady in any row. The read lands within about 10 points of what is played, and in the same order (best help < run < alone) in every group. The only deaths are holding alone on committed orders (4 of 20 fresh, 1 of 31 grown), a risk the call shows (Extreme or High) and the rule allows; hands-off committed crews run instead. A grown tong left to its orders holds alone in 19 of 30 steady calls and 10 of 19 cautious: the strength the call shows is what lets them stay. A fresh tong sends help in 7 of 9.

"Harm" is the share of fights in which someone (a helper included) goes down, dies or is left behind; played, it is someone newly badly hurt, dead or missing when the job ends. A read takes about 0.15 s on average the first time a call shows (cached after).

| Crew, orders | Run | Hold alone | Send |
| --- | --- | --- | --- |
| fresh steady | 0 | 2 | 7 |
| fresh committed | 20 | 0 | 0 |
| grown cautious | 0 | 10 | 9 |
| grown steady | 2 | 19 | 9 |
| grown committed | 31 | 0 | 0 |

| Row | Calls | Harm read | Someone hurt, dead or left (played) | Dead | Left behind |
| --- | --- | --- | --- | --- | --- |
| fresh steady · run | 9 | 69% | 78% | 0 | 0 |
| fresh steady · alone | 9 | 84% | 89% | 0 | 0 |
| fresh steady · best help | 9 | 43% | 33% | 0 | 0 |
| fresh committed · run | 20 | 61% | 60% | 0 | 0 |
| fresh committed · alone | 20 | 74% | 65% | 4 | 0 |
| fresh committed · best help | 20 | 44% | 35% | 0 | 0 |
| grown cautious · run | 19 | 31% | 26% | 0 | 0 |
| grown cautious · alone | 19 | 45% | 32% | 0 | 0 |
| grown cautious · best help | 19 | 7% | 0% | 0 | 0 |
| grown steady · run | 30 | 29% | 33% | 0 | 0 |
| grown steady · alone | 30 | 42% | 43% | 0 | 0 |
| grown steady · best help | 30 | 17% | 20% | 0 | 0 |
| grown committed · run | 31 | 29% | 29% | 0 | 0 |
| grown committed · alone | 31 | 43% | 29% | 1 | 0 |
| grown committed · best help | 31 | 17% | 13% | 0 | 0 |
