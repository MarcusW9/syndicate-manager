# A runner's and a recruit's page: three open questions (2026-12-11, mockup, not decided)

Owner: "can i see 2-4 mocked up", after the runner's and the recruit's pages were rebuilt as the Roster's instrument panels with
readout boxes (2026-12-10). The real game (seed 23) at 390 wide, with each option applied in the page by `capture.mjs` (DOM and
CSS only). Nothing here is in the game; A is what is built in each question.

| Board | Options |
| --- | --- |
| `Q2-board.png` | **The recruit page on a phone.** A: Terms (Hire, Haggle, Pass) first, then who they are, traits, stats, the scout (as built). B: Terms last, after the read (the order before the rebuild). C: the Hire button under the Wage, To sign and Goes cold boxes, with Haggle and Pass in Terms at the foot. |
| `Q3-board.png` | **A runner's Overview on a phone.** A: as built (Training focus's 12 buttons open at the foot). B: Training focus folded into one row ("Training focus: none · pick up to 2 ›") that opens the buttons. C: B, and Condition as four readout boxes instead of four bars. |
| `Q4-board.png` | **The Stats panel's Detail button** (desktop above, phone below). A: plain teal text (as built). B: an outlined box. C: a Glance · Detail toggle, both states showing, the open one lit like a tab. B and C are drawn 32px tall to sit in the head; built, they would keep a 44px tap area. |

Seen in the captures: Q2 C keeps Hire on the first screen and the read before Haggle; Q3 B takes about a fifth off the page, C a
little more; Q4 C says which view is showing without a tap.

The single shots (`Q2-*`, `Q3-*`, `Q4-*`) are at 2x. Regenerate: `node docs/mockups/2026-12-11-runner-recruit-options/capture.mjs`
