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

**Round 2 (owner picked C: "C looks good, can you make the scroll inside the card not to the bottom of the screen. Can you show me how
you might add small details to make it look chinese or cyberpunk").** All on C, busy board, with the board fitted to the window on
wide screens: the panel's height is the window less its top (as Today's open message), the cards scroll inside it with Today's
`.scrollbox` rail, the head and Side work stay put (Joss's line drops out there). Phones keep the page scroll.

| Shot | What |
| --- | --- |
| `C2-scroll.png`, `C2-scroll-bottom.png` | C fitted to the window, at the top and scrolled to the last card |
| `D-chinese.png`, `-closeup`, `-phone` | **Chinese details:** a brass key-fret band (回 pattern) along each card's top edge and the panel's foot in place of the ruler ticks; a cinnabar seal at each card's foot carved with its numeral (一 to 七); a lattice corner bottom-left; brass for the open card's edge and the district names; a cinnabar notch on the open sub-tab's bar |
| `E-cyberpunk.png`, `-closeup`, `-phone` | **Cyberpunk details:** a barcode on the channel line; a monospace readout at each card's foot from real numbers (a serial from the job's id, days left `T-1D`, threat `THR 1`, crew wanted of free `2/4`); a teal targeting reticle round the open card; amber hazard stripes down a card that ends today or tomorrow; a 1px red/teal split on the open card's name (no blur, no glow); a block cursor after "7 OPEN" |
| `F-mix.png`, `-closeup`, `-phone` | **The mix:** the fret band and the seal from D, the barcode, reticle and hazard stripes from E |

Notes for building any of these: every detail is decoration (`aria-hidden`) and says nothing the card doesn't already say in words.
The seal's numerals are the only Chinese, and like the badge characters (design log 2026-11-29) they get checked with a Cantonese
speaker before shipping; the bundled `Seal` font may not hold them (the captures fell back to a system CJK font), so shipping them
means adding the seven numerals to its subset. The seal's cinnabar is a second red beside the button's; it is darker and on
decoration only. The captures run Chromium with scrollbars shown, so the page's own scrollbar appears at the right edge.

**Round 3 (owner: "the original looks better, are there any other cyberpunk flair that can be added").** Back on the plain C2, each
detail on its own and drawn from real numbers, never ornament: close-ups `G1`-`G6`, all on one sheet in `G-sheet.png` (`sheet.mjs`),
and four together in `H-flair.png` (`-closeup`, `-phone`).

| Shot | What |
| --- | --- |
| `G1-led-pay-closeup.png` | The pay in a recessed readout: a near-black box with faint amber scanlines, the unlit segments (`¥8,888`) ghosted behind the digits |
| `G2-status-light-closeup.png` | A 6px status light before the channel label: teal new, amber ending, grey open (the word stays on the card) |
| `G3-signal-risk-closeup.png` | The risk gauge as rising signal bars |
| `G4-days-spine-closeup.png` | The offer's days down the card's left edge, one segment a day, lit for the days left, amber when it ends today or tomorrow |
| `G5-corner-marks-closeup.png` | Registration marks in each card's bottom corners, dim; teal on the open card |
| `G6-cursor-closeup.png` | A block cursor after the open card's name |

**Round 4 (owner: "perhaps the outline shape", with Today's Needs you).** Needs you's frame on Jobs, from the game's own markup and
CSS (`ui/dispatch.js`, `.dsp-frame*`), with `--dsp-red` swapped on the wrapper so red stays on Needs you and the main button.

| Shot | What |
| --- | --- |
| `I1-board-frame-teal.png`, `-closeup` | The whole board in the frame, drawn in teal: the double line, the cut corner, the two tabs on the top edge, the tab on the right edge, hazard stripes on the left, the ticks along the top |
| `I2-board-frame-steel.png`, `-closeup` | The same frame in steel grey with the tabs in teal: quieter, so Needs you's red frame stays the loudest thing in the game |
| `I3-card-frames.png`, `-closeup`, `-phone` | Each card in a small copy of the frame: grey, and on the open card teal with the hazard stripes (selection drawn as Needs you is drawn) |

**Round 5 (owner: "Can I see a mockup G1 G2 G6").** `J-g1-g2-g6.png` (`-closeup`, `-phone`): C2 with the recessed pay readout,
the status light before each label and the block cursor after the open card's name.

Seen in the captures: B reads seven jobs in one screen and compares pay and risk down a column; C is nearer to the old cards and
roomier, but seven jobs run off the screen. Open questions for the owner: the top bar still shows the week pips off Today (Today
puts the days there); Joss's line under the board is a placeholder.
Regenerate: `node docs/mockups/2026-12-01-jobs-board/capture.mjs` (everything; `r3`, `r4` or `r5` for one round), then `node docs/mockups/2026-12-01-jobs-board/sheet.mjs`
