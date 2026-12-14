# Roster › Leads three across (2026-12-10, mockup; the owner picked A, built the same day)

Owner: "make the mockups with three columns", after Leads' cards went two across (`.rx-leadgrid`, columns of at least 270px).
The real game on a day-41 save (seed 11) with four recruits (three cloned from the first with new names, roles and wages) and this
month's free name; `capture.mjs` opens Roster › Leads and lays a mockup style over the page. Nothing here is in the game. A phone
keeps one column in all three.

| Shot | What |
| --- | --- |
| `A-compact.png`, `-1180`, `-side` | **A, compact cards in today's panel**: face (44px) beside the name, handle, role and age; the wage in amber and the days left on a hairline row; the three stats full width; the line against our best under them. A free name's card puts "Free name ›" on its own foot line. The side column (numbers, Needs you) stays. |
| `B-wide.png`, `-1180`, `-side` | **B, Leads takes the side column's width**: the card as it is in the game now, three across the whole page. The roster's numbers and Needs you stay on Crew only. |
| `C-portrait.png`, `-1180`, `-side` | **C, portrait cards in today's panel**: the face large (88px) on top, then name, handle, role and age centred, the stats, the line against our best, and the wage and days along the foot. A free name's card the same way. The side column stays. |

Seen in the captures: A shows four leads and the free name on one 1440x900 screen with the side column kept; B is the least change
to the card but loses Needs you on Leads; C is the most like a recruiting card and makes faces count, but a second row of leads
and the Names fall below the first screen.

Regenerate: `node docs/mockups/2026-12-10-leads-columns/capture.mjs`
