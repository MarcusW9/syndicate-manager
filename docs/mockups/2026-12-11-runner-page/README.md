# A runner's page in the instrument look (2026-12-11, mockup, not decided)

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
