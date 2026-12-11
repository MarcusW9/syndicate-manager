# A runner's page in the instrument look (2026-12-11, mockups; the owner picked D of round two, built the same day)

Owner: "yes mockup the runner page in the new look", after noting that the runner, recruit and fallen pages still use the old plain
panels (`.panel`, `.ophead`) while Roster's tabs and side card use the instrument look (`.jx-panel`, `.cx-read`, `.rx-g`). The real
game on a day-41 save (seed 11), the first runner's page (Spool, a medic). `capture.mjs` opens the page; for A to C, `looks.mjs`
moves the game's own pieces (bio, Home, traits, partners, skills line, stats, development, Swear in) into instrument panels, so
the words and numbers are the game's. Nothing here is in the game. Each at 1440x900 (2x), 1180x760 and a phone (390, full page).

| Shot | What |
| --- | --- |
| `now*`, `now-career*` | The page as it is: a plain header (face, name, a muted line, fame, status), Swear in, the tabs, then bio/Home/traits beside Stats and Development, all on the old flat panel |
| `A-panels*` | **A, panels**: back and the tabs in a `jx-head` with the status on the right; a file panel "RUNNER // MEDIC // OLD TOWN" (fame on the right): face, HANDLE in display caps, name · tier role · age, four readouts (status, wage, home, jobs), fatigue and morale gauges, the highlight and mark, Swear in as a terminal button; below, two columns of panels: About and Traits (partners and skills inside) left, Stats (Detail in the panel head), Development and Condition right |
| `B-dossier*` | **B, dossier**: the file as a column on the left (a big portrait, readouts 2x2, all four condition gauges, Swear in), as Leads' name page does; About, Traits, Stats and Development fill the right |
| `C-banner*` | **C, banner**: A with their home district's picture across the file (the hall page's street), the face larger and over its edge |

Suggested: **A**, the closest to Roster's tabs and the one that carries to the recruit page (no hall yet) and the fallen page (no
condition) by dropping a panel; C if the page should feel more like a place (the picture costs about 150px on a phone's first
screen); B reads well wide but stacks to A on a phone. Whichever is picked carries over to the recruit and fallen pages.

Regenerate: `node docs/mockups/2026-12-11-runner-page/capture.mjs [prefix]`

## Round two: the old layout, split only by meaning (D-G)

Owner, after A-C: "I think the old layout together was better with the new ux and only split semantically different ones into
different cards; remember to keep desktop in first viewport; more variations please". `looks2.mjs` keeps the old page's order: the
header (face, NAME "HANDLE", tier role · age · wage · hall, fame and status, highlight and mark, Swear in), the tabs, then About |
Stats | Development. What changed in all four, so the page fits the first screen:

- **Condition** moves into the header as four gauges (it is today's state, like status), so the Development column is shorter.
- **Home** becomes a few words on the header's line; its heading stays in About only when there is a hall to move to.
- **Traits** are one row of five smaller badges; **Partners** and the **skills line** share a row.
- The note on green and red numbers explains the **stats**, so it moves under them.
- The Swear in note sits beside its button.

`capture.mjs` prints how each fits: all four fit at 1440x900 (D 152px spare, E 134, F 151, G 92) and at 1180x760 (D 22, E 4, F 21, G 3).

| Shot | What |
| --- | --- |
| `D-one-panel*` | **D, one panel** as the old page: the header, the tabs and three columns ruled by hairlines, all in one instrument panel |
| `E-three-cards*` | **E, header card + three cards**: who they are (About), what they can do (Stats), how they grow (Growth), the tabs between |
| `F-two-cards*` | **F, two cards**: the person (header with the tabs on its foot) and the page under the tab (three ruled columns) |
| `G-who-up-top*` | **G, who they are in the header**: bio and hall go up with the name; cards for Traits, Stats and Growth. Highlight and mark sit under Swear in |

Suggested: **F**. It keeps the old page in one piece, as asked, and its one split (the person against the tab's page) is the one
that means something, since the header stays the same on every tab. D if even that split is too much; E if each column should
read as its own thing.
