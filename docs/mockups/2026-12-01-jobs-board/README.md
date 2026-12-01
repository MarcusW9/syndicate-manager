# Jobs › Board in Today's dispatcher look (2026-12-01, mockup, not decided)

Owner: "the today screen has what I consider now the optimal UI and it would be good to mockup the other screens to bring them
in line, we can go one by one". Jobs › Board is first. The real game on a day-15 save (seed 11, four of five runners free),
with the Board swapped in the page by `capture.mjs` for markup built from the game's own modules (faces, Joss's read and picks,
pay, street talk, district art). Nothing here is in the game. The busy shots add four jobs to the save (seven on the board).

Both new looks share:
- **The head:** the sub-tabs drawn like Today's week row (cells between hairlines, the open one a 3px teal bar and teal words,
  the board's count beside it), "Crew n of m free" on the right as on Today. No big "JOBS" title or outer cyan panel.
- **The board panel:** the feed's instrument panel (near-black, two cut corners with their hairlines, a `#0f0e12` head in
  monospace "BOARD // 7 OPEN", the free faces on the right, teal ticks along the foot, Side work as the foot link).
- **The side column:** street talk as a feed panel (the district's picture, the headline behind a teal ▌, the line under it,
  "Open Old Town ›"), Runners as Today's rows (face, name, role, Free in teal), the rep climb as a segmented gauge.
- **Risk** as a four-segment gauge with its word (low, mid, high, extreme) in place of the coloured corner; **status** as the
  board slide's outlined word (New in teal, Last day / Ends tmrw in amber, days left in grey); pay in amber digits.
- Red stays where Today keeps it: the main button and the rail's open tab.

| Shot | What |
| --- | --- |
| `A-now.png`, `A-now-busy.png` | As it is: the old panel, street talk box, rep line, runner tiles, three-across cards with the risk corner |
| `B-departure-board.png`, `-busy`, `-phone` | **B, the departure board:** a row per job: name in display caps, client · district · standard, then skills and flags; Joss's crew faces; risk; status; pay. The open row gets Today's teal tint and edge. On a phone the row folds to name and pay, then the skills, then crew, risk and status |
| `C-instrument-cards.png`, `-busy`, `-phone` | **C, instrument cards:** two across, each a Needs-you-style card (dot grid, ticks on the top edge, one cut corner) with a channel label "JOB.02 // OLD TOWN // WALK-IN", name and pay, crew and skills, then risk, flags and status along the foot |

Seen in the captures: B reads seven jobs in one screen and compares pay and risk down a column; C is nearer to the old cards and
roomier, but seven jobs run off the screen. Open questions for the owner: the top bar still shows the week pips off Today (Today
puts the days there); Joss's line under the board is a placeholder.
Regenerate: `node docs/mockups/2026-12-01-jobs-board/capture.mjs`
