# The Night Market, atmosphere pass (mockup, 2026-12-02)

The owner, after Old Town: "now do the night market the same way". `nightMarketArt.mjs` is the game's Night Market
picture (the 2026-10-29 `nightMarketScene` in `src/ui/districtArt.js`) redrawn by what Old Town's fifteen rounds settled
(`../2026-12-02-oldtown-atmosphere/README.md`): the Glass Heights recipe, one scale for people, a higher layered view from
a rooftop across the lane, framed 1000 x 500 from (-150, -170). Built on Old Town's module (blocks, windows, `human()`,
footbridges, drones, the crowd, our roof). Not in the game yet. `node docs/mockups/2026-12-02-nightmarket-atmosphere/capture.mjs docs/mockups/2026-12-02-nightmarket-atmosphere`
redraws the pictures.

- `compare.png`: Glass Heights now, the Night Market now, the mockup. `nightmarket-night.png` at 1440 wide, `-390` at phone width.

## Round 8 (owner, same day): the Hei Lok in neon

- "Make it more neon (the airship)". The hull's ribs traced in alternating violet and cyan tubes, a hot pink line along
  its keel, a run of lights round the hull, a lit screen on its flank (百家樂 · BACCARAT · 24H), the gambling deck outlined
  in gold, a pink glow under it. Tubes are drawn as a wide faint stroke under a thin bright one, no filters.
  `airship-closeup.png`.
- Cost, measured together: **Glass Heights 183 ms, Old Town 255 ms, Night Market 294 ms** (6x throttle). Strings: 217 KB,
  490 KB, 467 KB; shapes 1,442, 2,655, 3,328; filtered shapes 123, 179, 148. The same Night Market baked to a JPEG
  (860 x 430, quality 82) is 83 KB and shows in 45 ms.

## Round 7 (owner, same day): the Hei Lok, bigger, its lower half

- "No, I mean the [gambling parlour] is floating, right? So the floating thing should be bigger and therefore only see
  the bottom half of it". Round 6's green parlour tower is undone (the code is back to round 5's). The *Hei Lok* is now
  drawn nearly twice the size with its centre at the top of the frame, so we see the underside of the hull and the
  gambling deck slung below it, big and gold-lit, its players as silhouettes at the windows; 喜樂 sits lower on the hull
  where it shows; the mast moved out to the new nose.

## Round 6, set aside (the owner meant the airship)

- "The parlour could be bigger and maybe we only see the bottom half of it since it's meant to be a whole building
  essentially". The block it was in is now the parlour: every floor a hall behind two big windows, green-lit tables,
  four players round each, a green shade and its cone of light over every table, green neon along each floor; it runs up
  out of the top of the frame, so we see its lower half. 麻雀館 in big green neon down its right edge. The small
  three-window parlour is gone. `parlour-closeup.png`.

## Round 5 (owner, same day): the gold block alone, fewer signs, no balconies

- "Get rid of the background building here, just have the gold one behind, maybe reduce some of the signage behind and
  you don't need those balconies on the buildings". The gold block is now a building of its own, its lit panels from top
  to the tier, crowned by a red eaved roof with gold neon along it and curled ridge ends; no tenement rises behind it, the
  sky (and 夢) shows above. The small signs on the far blocks are cut from eleven boxes and six verticals to four and
  two. The windows have no cages, bars, pot plants or laundry any more, just lit windows on the grid and the odd air-con box.
- Cost: **Night Market 298 ms, Glass Heights 179 ms** (1.66x). Still to trim.

## Round 4 (owner, same day): neon on the buildings, a second tier, Chinese roofs

- "Can we get more neon on the buildings and a two tier level with some Chinese style roofing" (with the mall picture).
  Every block now has neon tubes up its lit edge and along its roof line (cyan, pink, orange, violet; some up both edges).
  An upper shopping tier runs the length of the lane above the ground-floor shops: a gallery deck on brackets with an
  orange light under it, a glass rail with a cyan top line, shops lit behind glass in their own colours with sign bands
  (金飾, 時裝, 手機, 遊戲, 餅家, 藥材, 玩具, 鐘錶) and their goods, people strolling along it; over it, eaved Chinese tiled
  roofs in red and green, the eaves sweeping up at each end, a ridge with its curled ornaments, gold neon along each eave.
  The mahjong parlour moved up a floor, and two of the big signs moved above the roofline.
- Cost: **Night Market 299 ms, Glass Heights 181 ms** (1.65x). The look first; the cost pass comes before it ships.

## Round 3 (owner, same day): the feeling of three pictures

- The owner shared three pictures (a corner block wrapped in lit panels and signs, a market seen from above with its stall
  roofs glowing under big neon signs, a mall's floors outlined in orange) and asked for that feeling. Taken as a feeling,
  nothing copied:
  - the light comes from the market: the dark wash is nearly gone, a warm orange glow lies over the lane, and the wet
    ground mirrors the lights harder;
  - the tall block over the dai pai dong is wrapped in lit orange panels, red and cyan bands of sign down its edges
    (大排檔通宵, 夜光街美食) and a cyan 串燒 sign across it;
  - big bold signs hang over the lane, filled with their colour, thick bright tubes, the words glowing (夜光街, 海鮮酒家,
    電子城, 茶餐廳, 找換);
  - orange floor-edge lines along two blocks;
  - stall roofs packed along the lane in red, teal, purple, orange and blue tin, goods glowing yellow under them.
- Cost: **Night Market 271 ms, Glass Heights 181 ms** (1.5x). Over the aim; to trim once the look is settled.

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
