# The city pyramid: the pyramid and a division's table (2026-12-05)

Owner: "mock up the pyramid and table" (step 2 of `drafts/PROPOSAL-city-pyramid.md`). Each look is laid over the real
City › Tongs in place of the ladder, with real data from a pyramid game (core/pyramid.js, seed 1234, week 20 of the first
half; ours set to third in the Back Rooms). The form pips (last five months) are made up: the core doesn't keep them yet.
None of this is in the game.

| | Look |
| --- | --- |
| A | **Stacked bars.** Six bars, narrow at the top (the Great Houses in sodium), ours washed teal with our place; a line on the rule (top two up, bottom two down) |
| B | **A pyramid of seals.** Every tong a small seal on its division's row, bigger up the pyramid, so the foot is visibly crowded; ours solid teal. `-up` opens the Great Houses' table (looking up) |
| C | **Ladder with standing.** The ladder grown to six rungs: each its leader; ours with our standing and a gauge of the places (the promotion places lit) |

The table is the same in all three: place, seal, name, standing; promotion places with a teal edge and a "Promotion line";
the drop with a red edge; at the foot the four that may fold with an amber edge. On a phone the form and the best name
(with their Book grade) sit under the name; from 640px they are columns (Halls, Form, Best name). From 900px the pyramid and
the table sit side by side.

Shots: `phone-*.png` (390 wide, the panels only), `landscape-*.png` (844x390), `desktop-*.png` (1440x900).
Run: `node docs/mockups/2026-12-05-city-pyramid/capture.mjs`

## Round 2 (same day): five takes on A

Owner: "Agreed on A, can we see variations in design, it looks a bit basic right now." `round2.mjs`; shots `r2-phone-*`,
`r2-landscape-*`, `r2-desktop-*`; `r2-sheet-phone-pyramids.png` puts the five pyramids side by side. The table gains a
standing meter under each number and a faint teal wash on the promotion places.

| | Look |
| --- | --- |
| A1 | **Instrument.** Bars on a dot grid with ruler ticks on top, a roman numeral block, the leaders' seals inside each bar; ours with a side tab and "2 up / 2 down" on its seam |
| A2 | **The tower.** The pyramid as a building at night: each division a floor, each tong a lit window in its colour, brightest for the leaders (so the windows are the table); a spire and a sodium sign for the Great Houses |
| A3 | **Hologram ziggurat.** Stepped slabs with cyan wire edges, scanlines, the Great Houses edged sodium, ours lit, a projector ring at the foot |
| A4 | **Strength spectrum.** Each division its colour (grey at the foot to gold at the top), a gauge of its names' strength that fills as you look up, and its best Book grade |
| A5 | **The climb.** Steps rising to the right with a route rail beside them: ours a solid marker, a dashed line up to a flag at the top, and a "next step" note |

## Round 3 (same day): clean and polished

Owner: "More variations please, these all look a bit too much like simple diagrams rather than something clean and
polished." `round3.mjs`; shots `r3-phone-*`, `r3-landscape-*`, `r3-desktop-*`; `r3-sheet-phone.png` side by side. Each
division gets a metal (Iron, Bronze, Steel, Jade, Sapphire, Gold) and a hexagonal crest in it (placeholder words).

| | Look |
| --- | --- |
| P1 | **Rank cards.** A card per division with its crest, what it works at and its best grade; ours a larger card with our place, a track of the places and the distance to the line |
| P2 | **Our division first.** A hero card for where we stand (huge place, standing, to the line, to the settle, a skyline behind), then the six divisions as a clean list, each with a small pyramid marking its tier |
| P3 | **Glass tiers.** Frosted trapezoids lit gold from above, each edged in its metal, ours lit teal with a YOU pill |
| P4 | **Crest path.** The six crests in a row as the climb (ours lit, the rest dimmed), a big card for our division and the next step under it |

## Round 4 (same day): the table, cyberpunk and Asian

Owner: happy with the pyramid (read as P4, the crest path) and asked for the table in "more cyberpunky designs, or more
Asian design variations". `round4.mjs`; shots `r4-phone-*`, `r4-landscape-*`, `r4-desktop-*`; `r4-sheet-phone-tables.png`
puts the six tables side by side. The 7-day change and the trend lines are made up for the mockup (the core keeps neither yet).

| | Look |
| --- | --- |
| T1 | **Trading terminal** (cyberpunk). A live market board: two-digit positions, a trend line per tong, the week's change in green or red, standing in amber digits; the promotion band in teal hazard stripes |
| T2 | **HUD slabs** (cyberpunk). Each tong a cut slab with corner brackets in its colour, the place in a hexagon, a strength gauge; ours with a split red/cyan edge on the name; zones as hazard bars |
| T3 | **Neon outline** (cyberpunk). Big outlined place numbers and names in each tong's neon on black; a glowing promotion line |
| T4 | **Lacquer and gold** (Asian). Black lacquer in a double gold frame, each place a red seal stamp, names in ivory and standing in gold; ours a jade seal; the lines as cords |
| T5 | **Lantern tablets** (Asian). Wooden tablets with a red lacquer tab holding the place as a Chinese numeral, standing on a gold coin; the promotion places lit by a lantern's glow |
| T6 | **Night-market neon** (both). A lattice ground, each place a vertical neon sign with its Chinese numeral, the promotion line in pink neon; the upstarts at risk as signs gone dark |

## Round 5 (same day): the pyramid, cyberpunk and Asian

Owner: "I was ok with the right hand side, I meant the left with that pyramid." The table (round 3's) stays; the pyramid
panel six ways. `round5.mjs`; shots `r5-phone-*`, `r5-landscape-*`, `r5-desktop-*`; `r5-sheet-phone.png` side by side.
(Round 4, the table restyled, came from reading the ask the other way; kept for the record.)

| | Look |
| --- | --- |
| C1 | **The megatower** (cyberpunk). An arcology at night in six setbacks, each with a neon band in its metal and lit windows; ours lit teal; searchlights, rain and a red beacon on the spire |
| C2 | **Holo wireframe** (cyberpunk). A projected 3D pyramid cut into six slices in their metals, ours glowing; HUD callouts to the right (DIV.I // Back Rooms // You 3rd of 15) over a projector ring |
| C3 | **Neon signs** (cyberpunk). Six signs on a brick wall, stacked like the pyramid, each in its own neon; ours with a YOU tag hanging under it |
| A1 | **The pagoda** (Asian). Six storeys with upturned eaves, a plaque on each, the top edged gold under a gold finial and a full moon; red lanterns lit on ours and a red YOU tag |
| A2 | **The mountain** (Asian). An ink-wash peak with mist, the divisions as plaques with red seals on a path winding up to a gold sun |
| A3 | **Temple plaques** (Asian). Black lacquer plaques in gold frames with red seals, gold leaf and cloud scrolls at the top, jade for ours |

## Round 6 (same day): the pagoda, painted

Owner: likes the pagoda's setting and the mountain's feeling of ascent; the pagoda's lines looked like a line drawing.
`round6.mjs` repaints it the way the portraits are drawn (ART.md: flat planes, hard light from the right, no outlines): each
roof two planes, shadow left and lit right, with a gilded fascia and upturned tips; red walls lit from the right with warm
windows; solid gold plaques. Shots `r6-*`; `r6-sheet-phone.png` side by side.

| | Look |
| --- | --- |
| G1 | **The pagoda, painted.** Six storeys under a full moon, mist at its feet; ours a jade storey with red lanterns |
| G2 | **The mountain temple.** The mountain painted in two planes, a small temple at each terrace, and a stair between them: lit with lanterns below us, dim above |
| G3 | **Into the clouds.** The painted pagoda with a band of cloud between storeys, the Great Houses above them in moonlight: ascent as rising out of the clouds |
| G4 | **At dusk.** The pagoda as a silhouette against a sunset, its windows lit, the names on paper banners, ours jade |

## Round 7 (same day): P2 with a Chinese touch

Owner, on P2 at desktop: "Can I just see this left hand side maybe with a bit more of the Chinese influence?" P2's layout
kept (our division as a hero card over a skyline, then the six divisions as a list), four ways. `round7.mjs`; shots `r7-*`;
`r7-sheet-phone.png` side by side. Divisions are numbered in formal Chinese numerals (壹 貳 叁 肆 伍 陸; a plain 一 reads as a
dash); the YOU sign in H4 reads 第三, "third". Rooftops with upturned eaves are drawn as flat planes against a lit horizon.

| | Look |
| --- | --- |
| H1 | **Lacquer and gold.** A red-lacquer hero in a double gold frame, the place in gold, the division as a red seal stamp, rooftops against an ember horizon; the list with small gold pagodas, each lit at its storey; ours jade |
| H2 | **Lantern street.** A string of lit red lanterns across a crimson sky, the division on a lantern, rooftops at dusk; the list on dark wood tablets, each with a lantern (gold at the top, jade for ours) |
| H3 | **Ink and jade.** An ink-wash range with mist and a moon, a red brush stroke under the name, the place in jade, a red seal; the list with pagodas lit in each division's metal |
| H4 | **Neon Chinatown.** A neon sign frame (teal and pink), a vertical neon sign reading 第三, rooftops edged in teal neon against a magenta horizon; the list with neon numeral boxes |

## Round 8 (same day): neon with lanterns

Owner: "I like that cyberpunk one's feeling, maybe with the lanterns of the lantern one." H4 (neon Chinatown) with H2's
lanterns, three ways. `round8.mjs`; shots `r8-*`; `r8-sheet-phone.png` side by side.

| | Look |
| --- | --- |
| N1 | **Paper lanterns over neon.** H4 as it was, with a string of real red paper lanterns glowing across the top of the neon frame, the vertical 第三 sign under them; ours in the list with a jade lantern |
| N2 | **Neon lanterns.** The lanterns themselves as lit neon tubes, pink and teal in turn; the division on a big neon lantern (壹); the list with a neon lantern in each division's colour |
| N3 | **Lanterns by the sign.** Strings of red lanterns hanging either side of the 第三 neon sign, like a shopfront; the list keeps H4's neon numerals |

## Round 9: H2's list, where the lanterns sit

The owner asked about H2's lower panel: where its lanterns sit and how they look. The hero card stays as it is, and the list is drawn four ways (`round9.mjs`, shots `r9-*`, sheet `r9-sheet-phone-lists.png`):

- **L1, hung from a beam.** A dark wooden beam runs across the top of the list. Each row hangs a lantern at its left with its division's numeral, gold for the Great Houses and jade for ours.
- **L2, a lantern chain.** One cord runs down the left. Lanterns are lit at our division and below and dark above it, and the dark rows dim their text. A key reads "Lit: climbed / Dark: to climb". The rows are open, with no panel behind them.
- **L3, the count on a lantern.** A square numeral tag sits at the left, and the tong count is painted on a lantern at the right.
- **L4, growing up the pyramid.** The lanterns grow from the Back Rooms' small one to the Great Houses' large gold one, so the list reads as a climb without any other mark.

## Round 10: one lantern size, a colour each; the hero pushed cyberpunk

Owner, on round 9: the lanterns should all be one size, each in a different colour, and the picture above should be more cyberpunk. In `round10.mjs` (shots `r10-*`, sheet `r10-sheet-phone.png`), the list is the same in all three looks:

- Every lantern is one size.
- Each division has its own colour, cool at the foot and hot near the top, with gold at the top: 壹 teal, 貳 blue, 叁 violet, 肆 magenta, 伍 red, 陸 gold.
- Each row has a neon edge and a count in its division's colour.
- Our row is outlined, with a "YOU" tag.
- The string of lanterns over the hero card uses the same six colours.

The hero card is pushed further in each look:

- **C1, neon at night:** a night sky with magenta and cyan haze, two neon shop signs (夜市, 押), cyan window light on the roofs, and scanlines.
- **C2, the rain city:** C1, plus towers behind the pagoda roofs (window grids and red air lights), rain, a cyan frame with a cut corner, neon roof edges and a HUD line.
- **C3, full dose:** C2, plus a double neon frame, a split-colour glitch on the title and place, a vertical neon sign 第三 in place of the lantern badge, and a holo tag.

## Round 11: C1 cleaned up

The owner chose C1 without the neon signs, because it reads clearest. `round11.mjs` (shots `r11-*`, sheet `r11-sheet-phone.png`) makes three changes:

- Our row's lantern now lines up with the others. Before, the YOU tag sat first in the row and pushed the lantern out of its column.
- The lanterns over the hero card hang whole from the cord. They are drawn at their real shape, no longer clipped by a short SVG or squashed sideways, and sit clear of the text.
- There are no neon signs.

C2, the same with towers and rain, is shown beside it for comparison.
