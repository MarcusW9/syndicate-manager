# Every addition to a hall is a room (2026-12-09, mockup, not decided)

Owner: "Instead of individual beds should it be rooms that are being added", then "Design each addition as a room in mockup".
Today a hall's beds come with its buildings and are laid on the floor one square each by the game (`core/hallbuild.js
bedsOnFloor`); the only bed you build is the Bunk room (+2). The screens count single beds ("7/8 beds", a "Free bed" card, "+2
beds"). Here sleeping is a room you add like any other, and beds are only the count of places in the sleeping rooms.

The real game on the filled save of `scripts/capture-hall-page.mjs` (a police raid warned on Old Town), on the hall page as built on
2026-12-09; `capture.mjs` swaps panels for mockup markup, with the runners' faces from the real Crew tab. Nothing here is in the game.

**The rooms** (mockup numbers): sleeping rooms **Bunks** (sleeps 2, 2×1, ¥6,000), **Dorm** (sleeps 4, 2×2, ¥12,000), **Bunk hall**
(sleeps 6, 3×2, ¥18,000; the bigger room is cheaper a place but needs the floor); then the game's rooms as they are (Clinic,
Lookout, Stash, Canteen, Den, Work board; one each a hall). Old Town's Room holds two Dorms (8 places, 7 slept in) and the work
board, with a 2×2 free. **Expand** takes the next building as floor, and it comes with one sleeping room (the Flat with a Dorm, so
it still adds 4 places as today; the Kitchen with Bunks).

Shared by A and B:
- **Status**: a building's card lists its rooms as tiles (`DORM 1 4/4`, `DORM 2 3/4`, `WORK BOARD`, `+ 2×2 FREE`) and "Sleeps 7/8";
  a locked building says what floor it has and which sleeping room comes with it.
- **Crew** (`crew`, `phone-crew`): who sleeps here grouped by room, a row of four places a dorm, a free place dashed in its room.
  Move someone in says "1 free place".
- **Grow**: **Add a room** (sleeping rooms first, then the rest; each with its size, what it does, and its price as the button, or
  why not: "Needs 3×2", "Built", short) beside Expand and Buy.

| Shot | What |
| --- | --- |
| `A-floor-*` | **A, rooms on the floor**: rooms keep their sizes and are placed on the building's floor grid, as the build screen does now. Inside a building the floor is drawn as rooms: a sleeping room shows its cots with a face on each (faces only on a phone), a room its name and what it does, free floor dashed ("2×2 free, pick a room"); beside it, what fits the free floor. More choice (a Bunk hall packs more people but needs a 3×2), and the plan art can draw each room as it does the bunk room now |
| `B-slots-*` | **B, room slots**: no grid inside; each building has a number of slots (the Room 4, the Flat 4, the Kitchen 2) and any room fills one. Inside a building, four equal tiles; Add here lists every room without a size. Simpler, the same on a phone and a computer, no shapes to fit; Bunks drops out (a slot for 2 would be a waste) |

`-status`, `-grow` and `-inside` at 1440x900 (each fits one screen, the owner's desktop rule); `-phone-inside` at 390x844, full page.

Open questions for a build: whether a new building comes empty and cheaper, or with its sleeping room (shown); what happens to an old
save's beds (each building's share turned into the sleeping rooms that hold it: 8 = two Dorms, 2 = Bunks); whether the bed counts in
the head and the readouts become "places". Rules change (core `bedsOf`, `bedsOnFloor`, the Bunk room), a save migration and the
tests that count beds; the screens alone could ship first (the Crew grouping and the room tiles work on today's numbers).

Regenerate: `node docs/mockups/2026-12-09-hall-rooms/capture.mjs`
