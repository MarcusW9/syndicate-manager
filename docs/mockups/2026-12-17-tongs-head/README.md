# City › Tongs, a shorter head (2026-12-17)

The owner, on City › Tongs in a 1000x545 window: could it be argued the top of the screen takes too much space from the core
information? About 38% of the window went to the global bar, the sub-tabs, the panel title, the intro sentence and the card
heads before the first tong. Our place was shown four times, and the bottom of the table (the drop) was off-screen. Five
versions, made by adding CSS to the real screen in a game 28 weeks in (nothing in `src/` changed); "first row" is where the
table's first tong starts.

| Version | What changed | 1000x545 | 1440x900 | 844x390 |
| --- | --- | --- | --- | --- |
| Now | | first row 303px, 5 rows | 12 rows | none |
| A · Trim | No panel title (the lit sub-tab names it) and no intro line; the rule moves into the table's foot. | 226px, 7 rows | 15 rows | none |
| B · Strip | A, and the night-sky card folds to two short lines. | 226px, 7 rows | 15 rows | none |
| C · Table first | B, and our place moves to a strip at the top of the table; the left column is the divisions' lanterns alone; under 900px the table comes first. | 270px, 6 rows | 13 rows | 2 rows |
| D · Slimmer frame | C, and the global bar on one line, 44px sub-tabs, less air between layers. | 236px, 7 rows | 14 rows | 3 rows |

On a phone (390x844, `sheet-phone-390.png`) D shows 12 rows where now shows none; the same with the lanterns above the table
shows 4.

**Built 2026-12-17:** the owner asked for D's lanterns in place of the night-sky card "for phone (or screen sizes smaller)",
with the lanterns below the table. So under 900px: no night-sky card, our place as a strip at the top of the table, the table
first, the divisions after it, and the Book link beside the sub-tabs. From 900px the card stays, with A's trims. D's changes to
the global bar were not built (they touch every screen).
