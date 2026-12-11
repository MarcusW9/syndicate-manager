# A recruit's page with tabs, in the instrument look (2026-12-11, mockups, not decided)

Owner: "mockup the recruit page tabs in the new look", after a runner's Skills, Gear and Career tabs went to three columns
(`../2026-12-11-person-tabs/`). A recruit's page has no tabs today: the header with the terms, then About | Stats | Scout's view.
These looks give it tabs like a runner's.

The pictures use the real game on the day-41 save (seed 11): Roster › Leads, the first lead, Coax (a pro muscle). Coax is staged to
bring their role's kit (a pistol and a rifle) so the Gear tab has something on it. `looks.mjs` adds the tabs and builds each tab from
the game's own pieces:
- Skills: `ui/skills.js renderSkills`, run on the recruit.
- Gear: `ui/gear.js renderLoadout`, run on what they bring, read only.
- Compare: the save's own numbers.

Nothing here is in the game. Each look is shot at 1440x900 (2x), at 1180x760 and on a phone (390, full page).

**Shared by both looks: a slim header off Overview.** Overview keeps the full header with the terms box. On the other tabs the
header is one line: face, name, line, then "¥600/week + ¥600 now" and Haggle, Pass and a red Hire. You can hire from any tab.

| Shot | What |
| --- | --- |
| `recruit-now*` | The page as it is: no tabs |
| `A-overview*` | **A, four tabs** (Overview · Skills · Gear · Compare): Overview as now, with the tabs under the header |
| `A-skills*` | A's Skills: the runner's three columns, one per kind, on the recruit. A strip explains them: Ready means their stats already meet the gates, so they can learn it at their first level-up with you; Locked means they still have to grow into it |
| `A-gear*` | A's Gear: the runner's three columns (Worn, Carried, What they bring) for what comes with them, read only |
| `A-compare*` | A's Compare, three columns. **Against Hex, your best muscle**: every stat, theirs against Hex's, with the difference in green or red. **Where they would stand**: a second muscle beside Hex, and their rank on the crew in a muscle's three stats. **What it costs**: the wage against the crew's average, the fee against cash, the weekly bill before and after, beds, when the lead goes cold |
| `B-overview*` | **B, three tabs** (Overview · Skills · Compare): no Gear tab. What they bring sits as small tiles under the scout's view |
| `B-compare*` | B's Compare: the costs as a strip of five readouts across the top. Below it, one table in three columns: each stat for them, your best in the role and the best on the crew (with names) |

B uses the same Skills tab as A.

How each fits the first screen (`capture.mjs` prints it):

| Look | 1440x900 | 1180x760 |
| --- | --- | --- |
| A Overview | 206px spare | 54px spare |
| A Skills | 105px spare | 15px spare |
| A Gear | 313px spare | 191px spare |
| A Compare | 320px spare | 198px spare |
| B Overview | 206px spare | 54px spare |
| B Compare | 306px spare | 188px spare |

Suggested: **B**.
- A Gear tab is thin for a recruit. Most leads bring nothing, and a muscle's armour slot is the only worn place any lead can fill, so
  A's Gear is often three empty tiles. Two small tiles on Overview say the same thing.
- B's Compare answers the hiring question in one look: the costs on one line, then every stat against your best in the role and on
  the whole crew.
- A's Compare reads better if you want a verdict ("a second muscle", "1st on the crew at Endurance"), not a table. Its middle column
  could go into B as a line above the table.

Regenerate: `node docs/mockups/2026-12-11-recruit-tabs/capture.mjs [prefix]`
