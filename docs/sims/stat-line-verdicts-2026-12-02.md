# The stat line's verdicts, after step 4 (2026-12-02)

The plan judges the stats after step 4 (`drafts/PROPOSAL-stat-line.md` sections 10-11): a stat is flagged when it takes under half its fair
share of decisive rolls (1/36), is rolled on under 20% of jobs, and +3 in it moves week-52 cash by under 2% counting the noise band; a
flagged stat is **merged, not cut** (Agility into Speed, Teamwork into Leadership). The counter now sees Teamwork's hand and the Judgement
roll (`drafts/HANDOFF-stat-line-verdicts.md`).

Run: `node scripts/sim-stats.mjs 60 52 careful,loud,mixed,tong,wheels --boost=teamwork,judgement,medical --tag=verdicts` on `main` at
aa8177b (480 seasons, 27 min on 4 cores). CSV: `stat-usage-2026-12-02-verdicts.csv`. Before slice 4: the same command with `--no-boost`
on 91dc579, `stat-usage-2026-12-02-verdicts-before.csv`. Medical is in as a yardstick (an old stat that is rarely rolled).

## Every policy together

| Stat | Jobs rolled | Decisive share | +3 cash (careful) | Plan 10.1 |
| --- | --- | --- | --- | --- |
| Combat | 52.7% | 21.7% | | keeps |
| Stealth | 59.1% | 24.3% | | keeps |
| Tech | 63.1% | 19.3% | | keeps |
| Social | 40.1% | 9.9% | | keeps |
| Piloting | 34.9% | 6.6% | | keeps |
| Cool | 33.7% | 8.7% | | keeps |
| Medical (yardstick) | 3.9% | 0.9% | +0.8% ±6.0 | "keeps (+3 matters)": the noise band only |
| Awareness | 13.5% | 3.4% | (not run) | keeps |
| Teamwork | 4.7% | 3.1% | **+12.4% ±7.6** | keeps (all of it from tong play) |
| Judgement | 10.6% | 2.0% | +3.7% ±4.2 | "keeps (+3 matters)": the noise band only |
| Agility | 0.2% | 0.1% | (not run) | blind |
| Demolitions, Close combat, Marksmanship | 0.0% | 0.0% | (not run) | blind |

Per week (swung: the hand or the Judgement roll changed the outcome):

| Policy | Hands lent | Swung | Judgement rolls | Softened | Leader's calls |
| --- | --- | --- | --- | --- | --- |
| Careful | 0.00 | 0.00 | 0.28 | 0.05 | 0 |
| Loud | 0.00 | 0.00 | 0.27 | 0.04 | 0 |
| Mixed | 0.00 | 0.00 | 0.26 | 0.03 | 0 |
| Tong | 2.95 | 0.13 (4.2%) | 0.97 | 0.17 | 0 |
| Wheels | 0.00 | 0.00 | 0.27 | 0.04 | 0 |

## What the numbers say

**Teamwork: small crews never reach it.** A probe of four careful seasons (best and average Teamwork on the roster each quarter): the best
starts at 6-8 and gains about one point in the year (practice 0.5), so the hand at 10 never lends. Tong play hires recruits with 13. With +3
for everyone the careful crews lend about 340 hands a season and week-52 cash rises 12.4% ±7.6: the hand matters once reached. So
Teamwork is not failing as a stat; its gate is out of reach for four policies in five. Options: faster practice (2 a roll gave +21%,
`job-stats-2026-12-01.md`), lend from 9, keep it a big-crew stat, or merge it into Leadership (10.2).

**Judgement: under the share bar, +3 indistinguishable from zero.** About 0.07 softenings a week (3-4 injuries a season). Taking the
softening out cuts Loud's median 64,890 → 60,610 (−6.6%), so it does work where injuries are common. Its other half, the leader's calls, is
**invisible to this sim**: `leadTakes` fires only when a job's call-in is `risky`, and every sim player plays `never` (tong) or by its own
policy (`tests/play.js`), so 0 calls is by construction. Plan 10.2 names no merge target for Judgement.

**The rule cannot fail a stat at 60 seasons.** It calls +3 flat only when |mean| + 2σ is under 2%; at 60 seasons the band is ±4-8%, so even
Medical (+0.8% ±6.0, rolled on 4% of jobs; the old absolute rule calls it "cut or merge") reads "keeps". Getting the band under 2% takes
about (6/2)² × 60 ≈ 540 seasons per +3 run. Either judge the +3 by its mean (the old rule) or run ~500 seasons for the stats in doubt.

**Still blind:** Demolitions (no sim player buys charges), Agility (its choices sit in rarely played jobs; 0.2% of jobs; the fight dodge is
not a roll), Close combat (no close weapon exists), Marksmanship (Joss's picks seldom put a rifle on overwatch), the leader's calls.

## Cash: slice 4 against before, 60 seasons

Week-52 median cash, and the paired difference seed by seed (mean, ±2 standard errors; 60 seeds; `before` = 91dc579, `after` = aa8177b).

| Policy | Before | After | Median | Paired mean | Seeds up |
| --- | --- | --- | --- | --- | --- |
| Careful | 137,040 | 143,260 | +4.5% | +3.0% ±9.4 | 36/60 |
| Loud | 48,350 | 64,890 | **+34%** | **+24.6% ±16.9** | 38/60 |
| Mixed | 136,630 | 142,020 | +3.9% | | |
| Tong | 381,280 | 341,770 | −10.4% | +0.6% ±8.6 | 30/60 |
| Wheels | 130,570 | 124,960 | −4.3% | | |

No deaths in any run. Tong's −10% is the median moving, not the seasons: seed for seed it is flat. Loud's rise is real and bigger than the
20-season +22%. Where it comes from (Loud, 60 seasons, one feature off at a time on `main`):

| Loud | Median cash |
| --- | --- |
| Before slice 4 | 48,350 |
| Slice 4, Awareness's ease off (`AWARE.ease` 0) | 54,050 |
| Slice 4, Judgement's softening off (`JUDGE.soften` false) | 60,610 |
| Slice 4 as shipped | 64,890 |

So most of it is Awareness's +1 on a spotted twist (Loud meets more twists at the alarm), then Judgement. Loud was the weakest strategy by far
(48k against careful's 137k), so closing part of the gap may be welcome: the owner's call.

The slice-4 merge itself (3bea3d1) gives the same numbers as `main` now (careful 143,260, loud 64,890, wheels 124,960): nothing since has
moved a roll. The job-stats report's 60-season 143,830 and 127,960 came from the branch before its final commits.

## For the owner

1. **Teamwork:** faster growth, lend from 9, a big-crew stat as it is, or merge into Leadership?
2. **Judgement:** keep it (it softens injuries where they are common; the leader's calls are unmeasured), or measure the leader's calls
   first with a sim player who takes call-ins?
3. **Loud +25-34%,** mostly Awareness: keep, or trim?
4. **The rule:** judge +3 by its mean, or pay for ~500-season runs on the stats in doubt?
5. Next measures: a sim player who buys charges (Demolitions), a player who plays the Agility jobs, and one on `risky` call-in.

## The owner's answers (2026-12-02) and what was built

1. **Teamwork** works as a pair: the roller's Teamwork plus the best beside them, +1 from 16, +2 from 24 (+1 from 12 lent on nearly every roll,
   careful week-52 median +27%; from 14 about 3 hands a week; from 16 under 1 a week, growing through the season).
2. **Judgement** stays and gains two uses: in a fight a plain attack that would miss may be read and turned on another enemy at that one's full
   odds; in scouting a sharp scout's read errs less (and later the back office's Scout reads with it).
3. **Loud's rise is kept** ("I didn't even know stealth was so much more profitable": heat and injuries are what cost Loud).
4. **The +3 rule** is judged loosely for now: a stat that looks pointless gets value added, step by step.

Measured, careful policy, 40 seasons, paired seed by seed against `main` (aa8177b): Judgement's re-aim alone +3.4% ±10.6 (24 of 40 seeds up);
the re-aim and Teamwork from 16 together +4.2% ±11.2 (23 of 40). The 30-season medians looked larger (+15%) and were noise.
