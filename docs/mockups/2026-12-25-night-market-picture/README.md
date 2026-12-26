# The Night Market picture, relit (mockup, 2026-12-25)

Owner: "mockup the Night Market picture first for me to see". Not in the game. Same layout as `src/ui/nightMarketArt.js`; `before.png` is today's, `after.png` this one. Run `node docs/mockups/2026-12-25-night-market-picture/bake.mjs <out.png>`.

- **Why the signs could not be read:** `mix` in `src/ui/art.js` reads short colours wrongly (`#fff` comes out as deep blue, `#000fff`), so every tube and letter meant to be white-hot was blue. Here `mix` reads them right. The shared one is untouched: Old Town, the Docks, portraits and figures pass short colours too and would change.
- Big signs redrawn: dark plate, one bright tube, hot letters, their light on the wall. None is crossed by a footbridge now.
- Windows in three strengths, walls dark at the top and lit from the lane; shops, stalls and the clinic lit inside; stronger colour in the wet ground; our roof dark with neon edges.
- New: two holograms over the roofs, two running boards along the gallery, chrome eyes on some people.

## Round 2: the crowd

Owner, asked about the people: they agreed to a redraw ("Mockup that please"). `crowd.js`: one jointed figure in sixteen poses (walking, eating, on a phone, pointing, talking, leaning on a counter, pushing a trolley, sharing an umbrella, leading a child, sitting, at the wok), with builds, clothes, hats and hair, each lit by the nearest stall. Placed in knots at the stalls, a queue at the dragon stall, a stream both ways, and dark figures close to our roof. The gallery and footbridges use the same people. A few carry chrome: an arm, a glowing collar, one bright eye, a small drone. `crowd-close.png` shows the lane at twice the size.

**Shipped 2026-12-26.** The code is in the game now (`src/ui/sceneCrowd.js`, `src/ui/districtCrowds.js` and the five `src/ui/*Art.js` scenes), so the copies that stood here are gone; the pictures stay.
