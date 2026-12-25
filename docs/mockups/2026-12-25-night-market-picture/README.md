# The Night Market picture, relit (mockup, 2026-12-25)

Owner: "mockup the Night Market picture first for me to see". Not in the game. Same layout as `src/ui/nightMarketArt.js`; `before.png` is today's, `after.png` this one. Run `node docs/mockups/2026-12-25-night-market-picture/bake.mjs <out.png>`.

- **Why the signs could not be read:** `mix` in `src/ui/art.js` reads short colours wrongly (`#fff` comes out as deep blue, `#000fff`), so every tube and letter meant to be white-hot was blue. Here `mix` reads them right. The shared one is untouched: Old Town, the Docks, portraits and figures pass short colours too and would change.
- Big signs redrawn: dark plate, one bright tube, hot letters, their light on the wall. None is crossed by a footbridge now.
- Windows in three strengths, walls dark at the top and lit from the lane; shops, stalls and the clinic lit inside; stronger colour in the wet ground; our roof dark with neon edges.
- New: two holograms over the roofs, two running boards along the gallery, chrome eyes on some people.
