# Today as the dispatcher: mockups (2026-11-28)

A design session on the owner's question "compare this flow to the old inbox, I'm not sure what to do". The mockups were
made on a design canvas (Claude design artifact, "Today desk: proposed fixes"); these are captures of the frames that
mattered, at the canvas's tablet (1180x820) and phone (390x844) sizes. The decision is in `docs/design/2026-11.md`
(2026-11-28 rows); what was built is `src/ui/dispatch.js`.

| File | What it shows |
| --- | --- |
| `01-picked-tablet.png` | **The pick:** "red frame + charcoal card + restyled icons". Needs you framed in muted red (double line, one cut corner, tabs, hazard stripes), the urgent item a card that says "Urgent" with an icon, decisions and reports apart, a plain week row with today marked, the main button named for what it does, Updates and On the board as lists. Placeholder names; the faces are the game's own `portrait()`. |
| `02-picked-tablet-feed-crews-out.png` | The feed's second slide: City's own map (`cityMapSvg`) with a crew's faces on its route from the hall, and a list beside it. |
| `03-picked-tablet-feed-where-they-went.png` | The third slide: the crews that reported today, at the districts they worked. |
| `04-picked-phone.png`, `05-picked-phone-feed.png` | The same at phone width; the feed's map sits above its list. |
| `06-alt-red-neon-frame-tablet.png` | The alternative: the same frame over the red-neon look (glowing ornaments, neon frame on The Word). |
| `07-alt-dispatcher-plain-tablet.png` | The dispatcher before the red frame: matte graphite, teal selection, a plain cut corner on Needs you. |
| `08-frame-corner-5x.png` | The frame's cut corner at 5x after the polish pass: both lines turn the corner together. |

Explored on the way and not taken (frames on the canvas): FM-style rows in three columns; "Worth a look" (owner: not needed);
Traditional Chinese labels (owner: "we don't need traditional chinese that much"); nine looks (shopfront neon, the tong
ledger, minibus dot-matrix, lantern warmth, lattice and fret, mahjong tiles, district skins, a mix); four high-neon looks with
a different form for every panel; a playable Shopfront Neon week with an amber dot-matrix week strip.
