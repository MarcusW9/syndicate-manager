# A runner's Skills, Gear and Career tabs in the instrument look (2026-12-11, mockups; the owner picked S-A, G-A and C-A, built the same day)

Owner: "mockup the skills gear and career tabs in the new look", after the runner page's Overview was built in look D
(`docs/mockups/2026-12-11-runner-page/`). The real game on the day-41 save (seed 11), Spool's page. `capture.mjs` gives Spool a
vest, an implant, a custom pistol, a trauma kit, a drone and a payload, so every tab has something on it. For each tab,
`looks.mjs` moves the game's own pieces (slots, skill rows, the bag, the record, history) into hairline-ruled columns, as on
Overview, so the words and numbers are the game's. The mockups themselves are not the game; the picked looks are built in `ui/skills.js`, `ui/gear.js` and `ui/crew.js`. Each shot is at 1440x900 (2x), at 1180x760
and on a phone (390, full page).

**One change shared by every look: a slim header on these three tabs.** Overview keeps the full header. On Skills, Gear and
Career the header shrinks to one line: face, name, the tier/role line, status, the four condition gauges in a row, and Swear in.
At 1180 or narrower the gauges hide, because they are on Overview. `S-A-fullhead` shows the reason: with the full header, the
Skills tab runs 90px past the first screen at 1180.

| Shot | What |
| --- | --- |
| `skills-now*`, `gear-now*`, `career-now*` | The tabs as they are today: full header, then the old single-column content in the new panel |
| `S-A-by-kind*` | **Skills A, by kind**: three columns (Move, Payload, Specialisation). Each column has its held slot on top, then that kind's skills, with a count in the column head |
| `S-A-fullhead*` | S-A with the full header kept, for comparison (does not fit at 1180) |
| `S-B-held-and-list*` | **Skills B, held and list**: a narrow Held column (the three slots) and every skill in two columns with the filter (All, Held, Ready, Locked) |
| `G-A-three-columns*` | **Gear A, three columns**: Worn (armour, implant sockets), Carried (the bag, with "6 of 8 cells" in the column head), and What they carry (each item's words, mods) |
| `G-B-bag-first*` | **Gear B, bag first**: Carried (the bag with its list under it) and Worn |
| `C-A-three-columns*` | **Career A, three columns**: Path and Record (the numbers as readouts), Highlights and Trust, then History (newest 10, day in mono, "All 34 ›") |
| `C-B-record-and-history*` | **Career B, record and history**: Record (path, the numbers in five columns, highlights, trust) and History (newest 12) |

How each fits the first screen (`capture.mjs` prints it):

| Look | 1440x900 | 1180x760 |
| --- | --- | --- |
| S-A by kind | 136px spare | 6px spare |
| S-A full header | 44px spare | 90px over |
| S-B held and list | 141px spare | 11px spare |
| G-A three columns | 301px spare | 171px spare |
| G-B bag first | 227px spare | 95px spare |
| C-A three columns | 158px spare | 30px spare |
| C-B record and history | 149px spare | 9px spare |

On a phone every look stacks into one column and scrolls, as Overview does.

Suggested: **S-A**, **G-A**, **C-A**. All three use three columns, like Overview, so the four tabs share one shape. S-A answers
"what can go in each slot" at a glance. S-B is the better pick if the list will grow a lot, since two columns hold more rows than
three narrow ones. G-B suits a crew with long item text. C-B gives History more width.

Regenerate: `node docs/mockups/2026-12-11-person-tabs/capture.mjs [prefix]`
