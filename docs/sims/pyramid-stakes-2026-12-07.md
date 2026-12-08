# The city pyramid's stakes (step 3) and the weekly retune, measured · 2026-12-07

`scripts/sim-pyramid.mjs`, careful play (`tests/play.js playWeeks`, the five founders, the pyramid on), nine seeds, 260 weeks (five seasons, ten settles), split over three cores (`FROM=1`, `4`, `7`, three seeds each), with step 3's stakes and clients by type. Rival standing a week by division (`DIVISIONS[].weekly`, Back Rooms first) set with `WEEKLY='[...]'`.

Earlier runs (the 2026-12-06 session, `drafts/HANDOFF-pyramid-step3.md`): before the stakes none of 6 seeds reached the Great Houses; with the stakes and the old rates `[1.75, 2.5, 3.6, 5.2, 7.5, 10.5]`, 1 of 9; two partial tunes in between.

## The two candidates

| Target (proposal section 8) | A `[1.55, 2.3, 3.3, 4.4, 5.0, 7.2]` | **B `[1.75, 2.3, 3.3, 4.4, 5.0, 7.2]` (chosen)** |
| --- | --- | --- |
| Reach the Great Houses in seasons 3 to 5 (halves 5 to 10) | 5 of 9 (halves 8-10) | **6 of 9 (halves 8-10)** |
| Out of the Back Rooms within two halves, about half the time | 8 of 9 (too easy) | **5 of 9** |
| First S on the Book not before week 52 | weeks 60-112 | weeks 60-156 |
| At most one of season 1's top eight ours | 0-1 | 0-1 |
| Winner / median standing, about 1.5 | 1.22-1.48 | 1.23-1.49 |

Most crews that reach the Great Houses finish low there and drop at the next settle, which the proposal allows ("not guaranteed to stay there"). The tables flatten toward the top (about 1.25 in the Great Houses, six houses).

## The board and the money by our division (run B, nine seeds)

The share of offers at threat 4-5: 0-6% in the Back Rooms, about 15% in the Stairwells, about 30% in the Street, about 40% in the Districts and Harbour Houses, 44% in the Great Houses: the stronger work table does what it was chosen for.

Net cash a week climbs with the division (about ¥2,000 in the Back Rooms to ¥14,000-20,000 in the Great Houses). **This sim cannot judge "a climbing tong nets about the same":** its crew is the five founders, who never hire, so the wage bill stays about ¥1,260 a week and the wage step (asks, through renewals) never bites. A sim that hires to the money it has is needed before `STAKES.pay` and `STAKES.wage` are tuned.
