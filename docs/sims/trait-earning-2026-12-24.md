# How traits are earned and rolled, round 3 (2026-12-24)

`scripts/sim-trait-earning.mjs` (earned traits over a year) and 20,000 generated recruits (born traits).

## Earned traits

8 games of 52 weeks for each crew, the same seeds before and after, `GEAR=1` (everyone has a pistol and a vest), careful play, the least tired sent first. "Small" is 5 runners on 3 jobs a week (40 runners in all), "busy" is 8 on every job they can staff (64). Everybody stayed the whole year. Run it with `GEAR=1 node scripts/sim-trait-earning.mjs 8 52 'cleanProfessional=10,scars=99,knownFaceJobs=3,rhythmJobs=5,rhythmDays=14' ''` (`scars=99`: only a critical wound counts, as before).

"Had it" is the share of runners who earned it within the year, "week" the median week it first came, "held" the share of all runner-days they had it.

| trait | the rule | crew | had it | week | held |
| --- | --- | --- | --- | --- | --- |
| Clean Professional | 10 jobs, old | small | 100% | 10 | 80% |
| | | busy | 100% | 10 | 81% |
| | 40 jobs, new | small | 80% | 37 | 24% |
| | | busy | 78% | 32 | 30% |
| Scarred | a critical, old | small | 0% | - | 0% |
| | | busy | 0% | - | 0% |
| | a critical or 3 bad wounds, new | small | 43% | 40 | 10% |
| | | busy | 41% | 39 | 13% |
| Known Face | 3 jobs, old | small | 18% | 29 | 1% |
| | | busy | 16% | 44 | 1% |
| | 2 jobs, new | small | 30% | 35 | 2% |
| | | busy | 36% | 32 | 2% |
| District Rhythm | 5 jobs in 14 days, old | small | 13% | 39 | 1% |
| | | busy | 25% | 9 | 1% |
| | 4 jobs in 21 days, new | small | 90% | 13 | 13% |
| | | busy | 77% | 6 | 9% |

- **Clean Professional** came to everyone by about week 10. A runner works about 70 jobs a year here, and careful play keeps most of them clean.
- **Scarred** never came: a careful crew treats or pulls out anyone in danger, so critical wounds are very rare, while over three quarters of runners take at least one serious wound a year.
- **Known Face** stays uncommon because the careful player rarely causes heat. A player who takes chances will see more of it.
- **District Rhythm** needed five jobs in two weeks from someone who works about three in that time. It now comes three or four times a year and is still held only about a tenth of the time, as two jobs elsewhere end it.
- The other traits moved only by the noise between runs.

Tried on 4 games a row, with and without gear, and not taken:

| setting | what happened |
| --- | --- |
| Clean Professional at 20, 25, 30 | 88-90%, 81-85% and 72-100% had it within the year, by about week 20, 25 and 30 |
| Scarred at 1 bad wound | 81-85% had it: the new trait everyone gets |
| Scarred at 2 | 56-75% had it, about week 32 |
| Known Face at 1 job | 60-81% had it, and one job is not a "familiar face" |
| District Rhythm at 4 in 14 days | 35-66% had it, held 2-6% |
| District Rhythm at 3 in 14 or 21 days | 84-100% had it, coming and going 5 to 9 times a year |

## Clean Professional, reworked the same day

The table above has it at 40 jobs in all, the first version of this round. It is now 25 jobs **in a row**, and it covers anyone's failed roll. `scripts/sim-clean-professional.mjs`, the same crews with gear: 8 games of 52 weeks for careful play, 4 for reckless (`POLICY=random`, any choice).

How many runners reached a run of that length within the year:

| jobs in a row | careful, small | careful, busy | reckless, small | reckless, busy |
| --- | --- | --- | --- | --- |
| 15 | 100% | 92% | 75% | 63% |
| 20 | 90% | 86% | 50% | 50% |
| **25** | **70%** (week 27) | **64%** (week 26) | **40%** (week 39) | **34%** (week 33) |
| 30 | 58% | 59% | 25% | 34% |
| 35 | 45% | 41% | 25% | 22% |

What it is worth, with one founder holding it from the start:

| play | crew | jobs with them along | saved a heat, new rule | old rule would have | mean heat without | with |
| --- | --- | --- | --- | --- | --- | --- |
| careful | small | 697 | 12.1% | 2.7% | 0.58 | 0.54 |
| careful | busy | 870 | 9.8% | 2.0% | 0.77 | 0.72 |
| reckless | small | 362 | 11.6% | 4.7% | 0.50 | 0.47 |
| reckless | busy | 466 | 9.4% | 2.4% | 0.68 | 0.56 |

- It works four to five times as often as before on careful play, on 1 job in 8 to 10.
- It does not make heat easy: the mean moves by about a tenth or less of a point, and heat never reached 7 in any row, with or without it. So it needs no limit to quiet jobs.
- With everyone holding it (4 games), it saved a heat on 9% of jobs: one a job is the cap, so a second adds nothing.

## Born traits

The odds were by tier, and only four traits are rare, so each rare trait turned up more often than any uncommon one.

| | before | after |
| --- | --- | --- |
| Recruits with a rare trait | 22.3% | 9.9% |
| Each rare trait (Chromed, Veteran, Ghost, Grenadier) | 5.4-6.2% | 2.4-2.6% |
| Each uncommon trait | 3.7-5.0% | 4.4-6.3% |
| Each common trait | 6.4-9.7% | 6.4-9.7% |
| Loyal and Greedy together | 0.4% | never |

Traits have odds of their own now (`TRAIT_ODDS`, 60/35/4/1; there is no exotic trait, so those fall to rare). Backstories, temperaments and habits keep `TIER_ODDS`.

A rival's born traits are worked out from the save's seed each time and never saved, so about 15% of the names in other tongs show a different trait after this change (13% had a rare one that became something else; 2% from the new clash). Runners already on a crew, and recruits already on offer, keep theirs.
