# The Night Market, atmosphere pass (mockup, 2026-12-02)

The owner, after Old Town: "now do the night market the same way". `nightMarketArt.mjs` is the game's Night Market
picture (the 2026-10-29 `nightMarketScene` in `src/ui/districtArt.js`) redrawn by what Old Town's fifteen rounds settled
(`../2026-12-02-oldtown-atmosphere/README.md`): the Glass Heights recipe, one scale for people, a higher layered view from
a rooftop across the lane, framed 1000 x 500 from (-150, -170). Built on Old Town's module (blocks, windows, `human()`,
footbridges, drones, the crowd, our roof). Not in the game yet. `node docs/mockups/2026-12-02-nightmarket-atmosphere/capture.mjs docs/mockups/2026-12-02-nightmarket-atmosphere`
redraws the pictures.

- `compare.png`: Glass Heights now, the Night Market now, the mockup. `nightmarket-night.png` at 1440 wide, `-390` at phone width.

## Round 2 (owner, same day): the cook on the ground

- "Why is this guy so high, is he standing on a pedestal": the cook was a torso floating over the burner. He now
  stands on the lane beside the wok, legs and all, in an apron, at the same scale as everyone else.
  `daipaidong-closeup.png`.

## Round 1

- Kept from the old picture: Silver Fan violet from the right; the three holo-ads (新, 夢, 福) hanging in the air, now
  with scanlines and projector beams; the old signs (當, 夜光街, 找換, 按金, 醫館, 大牌檔, 銀扇); the third-floor mahjong
  parlour (三樓雀館, the windows-scale parlour from Old Town); Madam Rao's Silk & Credit Emporium (絲綢信貸) with saris
  hung in folds with gold borders, Madam Rao at her counter; the Neon Dragon dai pai dong (龍記大牌檔) with its green neon
  dragon over the canopy, the cook at a roaring wok, wok smoke and sparks, two folding tables with diners; rows of stalls
  under string lights (roast chestnuts, phone cases, chips, fishballs); a crowd under umbrellas; one of yours.
- New from canon: the **Hei Lok**, Hei Lok Leisure's casino airship moored above the market (WORLD.md): a patched-silver
  hull with a pink neon waist and 喜樂 on its side, the gondola's gold-lit baccarat floor with players at the windows,
  tail fins, warning lights, tethers, searchlights sweeping down; its mooring mast with the cage lift partway up.
- A counterfeit implant clinic (義肢診所) under the tall block (canon: the market's counterfeit implant clinics), a
  reclining chair, a doc in white, artificial arms on a rail; box signs for the market's trades (義肢, 鐘錶, 電玩, 芯片,
  算命 and others).
- Cost (`bench.mjs`): **Night Market 245 ms, Glass Heights 182 ms** (about 1.35x; Old Town measures 1.3x to 1.5x
  against Glass Heights depending on the run). To trim before it ships.
