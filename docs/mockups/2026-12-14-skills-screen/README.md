# The Skills tab as a perk-definitions screen (2026-12-14, mockups; nothing here is in the game)

Owner: "Might we be able to mockup the skills screen to something like this?", with a For Honor "Perk definitions" screen (a list of
categories on the left, a grid of cards on the right, each with a round icon, a name and its words always showing) beside the
game's Skills tab. The game's own data (`skillMenu`, the icons, the gate rules) for a runner holding Ricochet at the stats of the
owner's Raster screenshot, with a level-up waiting. `capture.mjs` swaps the real Skills tab's body for each look. Each at 1440x900
(2x), 1180x760 and a phone (390, full page). On the phone shots the bars in the middle are the fixed top and bottom bars of a
full-page capture.

| Shot | What |
| --- | --- |
| `now*` | The tab as it is: five slots, then three columns (Move, Payload, Specialisation) of rows with gate chips; the text opens on a tap |
| `A-rail-and-cards*`, `A2-payloads*` | **A, rail and cards**: the slots shrink to one strip; a rail on the left picks Moves, Payloads or Specialisations (and Ready now, About skills); the chosen kind is a grid of cards, each with a round icon, name, state pill, its **full text always showing** and its gate chips. On a phone the rail is a row of tabs and the cards stack |
| `B-detail-panel*` | **B, detail panel**: the same rail, but the grid is small tiles and the chosen skill opens as a panel on top with its text, gates and **Learn** button (the level-up action stays in reach) |
| `C-sections*` | **C, sections**: no rail; all three kinds down the page as headed grids. Nothing to switch, but the longest |

Notes: A shows every skill's words at once, which is the reference's idea and drops the tap-to-open rule's extra tap (the iOS rule
is only that nothing hides on hover). The cost is height: a kind's cards run two to three rows on desktop, so the page scrolls where
today's three columns do not. B keeps the first screen short and puts Learn in one place. Learn on A would sit at the foot of a Ready
card.

Regenerate: `node docs/mockups/2026-12-14-skills-screen/capture.mjs [prefix]`
