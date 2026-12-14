# More columns after Leads (2026-12-10, mockup; the owner picked Wall B and card B, built the same day)

Owner: "Can you suggest the changes and mockup", after Leads went three across (pick A of `../2026-12-10-leads-columns/`). The real
game on a day-41 save (seed 11) with four recruits and a filled Wall (three fallen, two legends, cloned from the crew with new names;
one of the fallen a Legend). `capture.mjs` opens a screen and lays a look from `looks.mjs` over it; the Wall looks rebuild each
line into a card from its own text. Nothing here is in the game. Each at 1440x900 (2x), 1180x760 and a phone (390, full page).

| Shot | What |
| --- | --- |
| `wall-now*` | Roster › Wall as it is: a line a name, small faces, the text run together |
| `wall-A-cards*` | **Wall A, cards in columns** (the same grid as Leads, at least 190px): face, the handle in display caps, name · role, the cause (or the epitaph and a highlight), the day on a hairline foot. The fallen greyed with a grey corner; legends with an amber corner and Retired day in amber; a LEGEND tag top right |
| `wall-B-plaques*` | **Wall B, plaques**: the same, centred, the face larger (72px), the cause in italics, the Hall of Legends' tiles with a faint amber edge |
| `tongs-now*` | City › Tongs' Free names: already house cards in columns (`.cx .tongs__list`, 290px), so no change suggested |
| `card-now*` | Leads' compact card as built: at 1180 "pro muscle · 32" wraps, so cards in a row differ in height |
| `card-A-handle-first*` | **Card A, the handle first** (as the Crew list's rows): HANDLE in display caps, then name · role · age on one small line |
| `card-B-small-role*` | **Card B, the role a size down**: the card as it is, role and age at 0.82rem on one line |

Suggested: Wall A (it reads like Leads and the Crew list; B is the more solemn take), and Card B (the smallest change, keeps the
name the player signs first); Card A if the handle should lead everywhere, as on the Crew list.

Regenerate: `node docs/mockups/2026-12-10-more-columns/capture.mjs [prefix]`
