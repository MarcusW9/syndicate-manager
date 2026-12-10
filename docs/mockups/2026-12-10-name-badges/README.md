# A name's traits as badges (mockup, 2026-12-10)

Owner: "Can I see give the tongs name page a badge too in mockup". A name's page (City › Tongs, Crew › Leads; `ui/tongs.js knowParts`) still shows traits as chips. A lead's page moved to the runner's octagon badges the same day (`ui/crew.js badgeShelf`).

`options.png`: the Traits block, scouted (left) and not scouted yet (right).

- **Now:** chips; `?` chips before a second look.
- **A · Runner's badges:** exactly the runner's and lead's badges (52px octagon, name, "Natural"); unseen ones a dashed octagon with `?`, "Unknown · Not seen".
- **B · Compact row:** 40px octagons with the name beside, one row; fits the dense file panel.
- **C · Tiles like the stats:** an outlined tile per trait, octagon left, name and "Natural" right, two across, like the stat tiles above.

Not decided. Drawn on the real page: `node docs/mockups/2026-12-10-name-badges/shot.mjs` swaps the Traits block in the browser and shoots each option (`0-now-*`, `a-*`, `b-*`, `c-*`).
