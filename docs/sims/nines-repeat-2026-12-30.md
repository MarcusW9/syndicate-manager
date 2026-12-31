# The same crew going back to the Nines, 2026-12-30

Asked before building "keep sending them": would trips that repeat by themselves pay better than jobs? `scripts/sim-nines-repeat.mjs`, 26 weeks, 20 seeds a case, every trip fight left to the runners on steady orders. A crew rests until all of them are fit and rested, then goes again. Nothing in the game repeats a trip yet, but a player can already do all of this by hand.

## A whole tong

Average net a week, weeks 5 to 26, after wages and rent; gear at its selling price. A careful player runs every job by hand for whoever is not on trips. "Spare" is the three lowest paid, "best" the three best paid, kept for trips all the time.

| Tong | Jobs only | Jobs and posts | One spare crew, cash | One best crew, cash | Two spare crews, cash |
| --- | --- | --- | --- | --- | --- |
| 5 | ¥2,278 | ¥2,189 | ¥2,070 | **¥5,146** | |
| 8 | ¥4,979 | ¥5,594 | ¥6,952 | ¥6,377 | ¥5,267 |
| 12 | ¥6,509 | ¥8,023 | ¥11,089 | ¥11,303 | ¥11,880 |

Against jobs only, seed by seed, give or take one standard error: spare crew -208 ± 562, +1,973 ± 607, +4,581 ± 904 (5, 8, 12); best crew +2,868 ± 639, +1,397 ± 884, +4,795 ± 855; posts -90 ± 238, +614 ± 507, +1,514 ± 597.

- **Cash trips on repeat pay too well for something hands-off.** One crew beats posts by about ¥1,400 to ¥3,000 a week in a tong of 8 or 12, and a small tong that sends its best more than doubles what it makes.
- **What the trips themselves add,** against the same three resting at home (`1xidle`): ¥3,300 to ¥4,200 a week for cash, ¥1,200 to ¥1,700 for a weapon sold, ¥200 to ¥1,000 for a recruit. Weapon and recruit trips earn less than jobs would; they are for the prize.
- **In a tong of 12 about ¥1,200 of every gain is not the trips:** resting three runners alone gave +1,231 ± 502, because the simulated player then takes fewer, better jobs.
- **A second crew adds nothing at 8 and little at 12:** jobs are left undone.
- **Old Town's streets pay more than the Nines for a spare crew after cash** (¥7,908 and ¥12,643 at 8 and 12): they win 93% there and about 75% in the Nines, which its quarter more does not make up for.

## If the repeat trips paid less

The sum behind the big fight only; the haul stays whole. Worked out from the same games, not played again. Against jobs only:

| Share of the sum | 5, spare / best | 8, spare / best | 12, spare / best |
| --- | --- | --- | --- |
| Whole | -208 / +2,868 | +1,973 / +1,397 | +4,581 / +4,795 |
| Three quarters | -1,043 / +1,405 | +1,268 / +262 | +3,970 / +3,457 |
| **Half** | -1,878 / -59 | +563 / -874 | +3,360 / +2,120 |
| A third or so (0.3) | -2,546 / -1,229 | -1 / -1,783 | +2,872 / +1,049 |

**Half is about where security posts are** at 5 and 8, and still above them at 12.

## One crew by itself, cash, a week

| Crew | Rests until | Trips | Won | Cash and gear | Wages |
| --- | --- | --- | --- | --- | --- |
| Fresh, level 1, three | fit and rested | 0.63 | 91% | ¥5,164 | ¥757 |
| Fresh, level 1, three | the game lets them go | 0.55 | 81% | ¥4,001 | ¥757 |
| Fresh, level 1, three | two of them are fit | 0.68 | 74% | ¥4,333 | ¥757 |
| Fresh, level 2, three | fit and rested | 0.38 | 54% | ¥1,913 | ¥757 |
| Seasoned, level 3, three | fit and rested | 0.88 | 100% | ¥7,978 | ¥757 |

**Waiting until everyone is fit is the best rule** and the simplest to explain. Nobody died in any run.

## How far to trust it

- The simulated player never misses a day of jobs. Somebody who plays fewer gains more from trips.
- `sim-crew-income.mjs` leaves out journey money that lands on a Sunday; this one counts it.
- Job crews here are the best paid first. In roster order (that script's way) the trips looked better than they are.
