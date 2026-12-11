# A name's traits as badges (mockup, 2026-12-10)

Owner: "Can I see give the tongs name page a badge too in mockup". A name's page (City › Tongs, Crew › Leads; `ui/tongs.js knowParts`) still shows traits as chips. A lead's page moved to the runner's octagon badges the same day (`ui/crew.js badgeShelf`).

`options.png`: the Traits block, scouted (left) and not scouted yet (right).

- **Now:** chips; `?` chips before a second look.
- **A · Runner's badges:** exactly the runner's and lead's badges (52px octagon, name, "Natural"); unseen ones a dashed octagon with `?`, "Unknown · Not seen".
- **A2 · Smaller text** (owner: "Can I see A with the text smaller"): A with the name at 0.6rem (was 0.72) and "Natural" at 0.52rem (was 0.64). `a-vs-a2.png` puts the two side by side; `a2-in-page.png` shows it on a name's page at 390 wide (the mockup swaps the traits in as scouted, so the stats above still show `?`).
- **A3 · Smaller and closer** (owner: "Can they be smaller and closer together?"): A2's text, the octagon 40px (was 52) with a 28px picture, each badge 84px wide in a row with 4px between, not spread across three columns. `a2-vs-a3.png`, `a3-in-page.png`.
- **B · Compact row:** 40px octagons with the name beside, one row; fits the dense file panel.
- **C · Tiles like the stats:** an outlined tile per trait, octagon left, name and "Natural" right, two across, like the stat tiles above.

**Picked: A3** (owner, 2026-12-10: "go with A3, build it"); built in `ui/tongs.js nameBadge`. Drawn on the real page: `node docs/mockups/2026-12-10-name-badges/shot.mjs` swaps the Traits block in the browser and shoots each option (`0-now-*`, `a-*`, `b-*`, `c-*`).
