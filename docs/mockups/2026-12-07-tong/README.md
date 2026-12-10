# Tong in the instrument look (2026-12-07, mockup, not decided)

Owner: "Tongs design looks on old UI to me", then "mock up Tong". Today, Jobs and City already wear the dispatcher's instrument
look; Tong (Halls · Armoury · Elders' Table) is still the plain panel. These are the real game on the day-15 save (seed 11), filled
out by `capture.mjs` to a tong a few weeks on: named Dark Legion, a second hall (the Night Market, level 2, a bunk room and two
posts), eleven runners, eleven pieces in the stash, Kettle in the Medic's seat and Ledger old enough for a seat. The Tong panel is
swapped for markup built from the game's own modules and the instrument classes (`.jx-*`, `.dsp-*`). Nothing here is in the game.
Pick it beside the Roster › Crew mockup (`docs/mockups/2026-12-02-roster/`), which asks the same question: cards or a list.

Both new looks share:
- **The head:** the sub-tabs as Today's week row (Halls · Armoury · Elders' Table), the status line on the right
  (`Dark Legion · Street tong · 2 halls · 11/14 beds`) and `Rename ✎` as a slim teal outline, as City's `Book ›`. The big
  "TONG" title and the yellow rank badge go; the rank moves to the side column.
- **The side column:** `TONG // <name>` with the five ranks as a ladder (ours a teal edge, as City › Tongs' ladder) and what the next
  rank needs; `WEEK // what the tong costs` (rent and the elders' wages in amber, cash in hand, a bed gauge); **Needs you** (new gear
  in the stash, a runner who could take a seat, a hall with a free bed).
- **Open a hall** keeps each district's price and why it is shut (in amber after ▲, never colour alone); the big full-width
  "Open the hall" buttons go.
- **Armoury:** Stash · Carried · Shop move into the panel's head as filter cells with counts (as the roster mockup's filter); a
  piece's tier is its left edge and its word (Custom blue, Verified green, Premium purple, Apex gold), the fence's price in amber.

| Shot | What |
| --- | --- |
| `A-now-*.png` | As it is: `-halls`, `-armoury`, `-elders` at 1440x900, `-halls-phone` (390x844), `-halls-landscape` (844x390) |
| `B-cards-*.png` | **B, cards** (like City › Districts and the Jobs board): each hall a card led by its district's street, the label line `HALL.01 // ISLAND SIDE // LEVEL 1`, four readouts (beds as a bed gauge, rent, heat as ten steps, floor used), what's built as chips, who sleeps there, `Manage ›`; the districts we could open as hatched cards; the stash as item cards with the gear's picture; the four seats as cards (2 × 2) |
| `C-ledger-*.png` | **C, the ledger** (Football Manager style): each hall a row in one panel (the landmark, the name and what's built, beds, level, rent, heat), the open row in teal; the districts to open as rows with Down · Rent · Beds; the stash as rows grouped Rifles · Sidearms · Armour · Tools and kit; a row a seat |

Seen in the captures: B shows the halls' places and their people and matches City, but two halls already take most of the screen,
so more halls mean scrolling. C puts every hall's numbers in one column to compare and takes about half the height, but the halls
lose their street. On a phone both
stack; C's rows label each number (Beds, Lv, Heat). The Armoury reads better as C's rows (long effect lines wrap badly in a card);
the Elders' Table reads better as B's cards (four seats, each with a job to explain).
Regenerate: `node docs/mockups/2026-12-07-tong/capture.mjs`
