# Name profile: more colour (2026-12-04)

Owner: "its very flat and mono colour right now and not as visually interesting as before ... mockups with more colours perhaps
visual interest". Each look is laid over the real name profile (City › Tongs › a tong › a name) of a fully scouted name, at
1440x900 and 390 wide. None is in the game yet. `sheet.png` (desktop) and `sheet-phone.png` put them side by side.

| | Look |
| --- | --- |
| Now | What shipped today: teal on grey, two panels |
| A | **Their tong's colour.** The seal colour runs through the page: a wash at the top, the portrait outlined and glowing, a seal badge by the name, a bar under it, accent headings, a coloured top edge on each stat |
| B | **Stat spectrum.** Each stat has its own hue (tile tint, label, a glowing meter under the number); traits violet; skill and gear slots in teal, amber and red; readouts with coloured top edges |
| C | **Dossier.** A mugshot on a height chart in their tong's colour, a file number, a red WATCHED stamp; stats as horizontal bars, the number coloured by how good it is |
| D | **Today's frame and a radar.** Today's Needs you frame round the name in their tong's colour with a channel label; the stats as a radar chart (their shape at a glance, each point its stat's hue) |
| E | **Neon banner.** A lit, striped band across the top in their tong's colour with the portrait over its edge, the name glowing, the slate grade as a big sodium letter; readouts as coloured chips; stats with a coloured base line |

The looks mix: e.g. E's banner with B's meters, or A's colour with D's radar.

Run: `node docs/mockups/2026-12-04-name-profile/capture.mjs`

## Round 2 (same day)

Owner: "Can I see A left hand and B right hand and also more variations in general". `round2.mjs` reuses round 1's pieces
(`pieces.json`: A's name panel, B's file panel, D's radar, E's banner). Shots `r2-desktop-*.png` and `r2-phone-*.png`;
`sheet-r2.png` and `sheet-r2-phone.png` side by side.

| | Look |
| --- | --- |
| F | **A left, B right**: the name panel in their tong's colour, the file in the stat spectrum. On Neon Dragon Court (street: yellow) |
| F2 | F on a Cleaver Hand name (loud: red): the tong colour follows the tong; the slate link stays yellow (the Book's colour) |
| F3 | F on a Grey Hour Society name (quiet: violet) |
| G | E's neon banner + B's file |
| H | A's name panel + the stats as a radar, each wedge in its stat's hue |
| I | **Holo card**: the name as a collectible card (a foil border from their colour through teal and violet, a big portrait, the name across its foot, a tag with seal and role) + B's file |
| J | **Neon sign**: the name in neon tubing in their colour, the four readouts as dark LED displays; the stats as segment meters, one lit block per point (out of 20) |
| K | **Poster**: the portrait large and faded behind the name panel on a glow of their colour; stats as segment meters |
