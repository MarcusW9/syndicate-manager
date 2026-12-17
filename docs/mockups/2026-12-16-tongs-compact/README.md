# City › Tongs, more compact (2026-12-16)

The owner, on the fitted Tongs screen: the "1" under Standing touches the border; could the Back Rooms picture be shorter to show
more, and the table has a lot of empty space, so could its rows be shorter? Three versions at 1440x900, a game 28 weeks in, made by
adding CSS to the real screen (nothing in `src/` changed). `*-card.png` is the division card alone.

| Version | Card height | Table rows in view | What changed |
| --- | --- | --- | --- |
| A-now | 394px | 9 | As shipped. |
| B-shorter | 296px | 11 | Stats cells padded on the left (the "1" clears the border). The card loses its bottom band: the stats strip sits over the rooftops, which show through it. Table rows 52px → 42px. |
| C-shortest | 266px | 14 | B, plus a smaller "20th" and badge, rows 38px, division rows 60px → 52px, and the table's four-line explanation folded behind an (i) to a one-line summary. |

Built 2026-12-16: the owner picked C. Table rows stay 44px on touch screens (the tap-target rule); 38px only with a mouse.
