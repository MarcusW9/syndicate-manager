# The Docks, atmosphere pass (mockup, 2026-12-02)

Next after the Basin (`../2026-12-02-basin-atmosphere/`), from `drafts/HANDOFF-docks-atmosphere.md`. Not in the game yet:
`docksArt.mjs` here is the whole scene. `node docs/mockups/2026-12-02-docks-atmosphere/capture.mjs docs/mockups/2026-12-02-docks-atmosphere`
redraws the pictures; the Basin folder's `crop.mjs` and `bench.mjs` work on it too.

- `compare.png`: Glass Heights now, the Docks now, the Docks mockup.
- `docks-night.png`: the mockup at 1440 wide. `docks-night-390.png`: at phone width (3x).
- `round1-*.png`: round 1's new layout, kept as the record (its code is in git at the round 1 commit).

## Round 3 (owner, same day): no marks under the lamps, more robots, darker

- The owner, with a crop of the quay under the lamps: "Remove these shadows, add some more robots to help moving the
  things around and make it slightly darker in vibe".
- The crossed marks under the two lamps (a horizontal pool and bars crossing the vertical reflection) are gone; the lamps
  keep a narrow, faint reflection straight down.
- Robots, Hang Yuen's fleet (WORLD.md: the Docks' cranes, gantries and trucks run on Hang Yuen's fleet software): a
  straddle carrier standing in a gap in the front row with a box lifted between its legs (beacon, cab, HANG YUEN on its
  beam, a cyan strip); three driverless carriers on the quay, low and flat with a cyan sensor strip, headlight, tail
  light and amber beacon, two with a 40-footer and one with a 20-footer; a cargo drone carrying a 20-footer between
  the cranes.
- Darker: the red glow from the right and the warm haze over the city turned down, and a faint dark wash over the whole.
- Cost (`bench.mjs`): **Docks mockup 213 ms, Glass Heights 184 ms** (1.16x, inside the 1.3x aim).

## Round 2 (owner, same day): the game's picture, polished

- The owner: "I prefer the now version can you actually just look to polish that one and bring it up to the quality of
  glass heights in details and graphics". So round 1's new layout is set aside, and `docksArt.mjs` is now the game's
  Docks picture (the 2026-10-29 `docksScene`), the same layout redrawn by the Glass Heights recipe on 720 x 360 (the
  old 720 x 300 picture moved down 40 for more sky).
- What changed, piece by piece:
  - **Sky:** low cloud with lit undersides (warm over the city, red on the right), a searchlight, the Veridian-Apex light pillar.
  - **Across the harbour:** Iron Peak with its summit tower and villa lights; two rows of the island's city in haze,
    one window grid per block, crowns and aerials; Glass Heights as glass towers (shaded side, cyan rim, curtain-wall
    grid, mechanical floors, windows in runs) with Veridian-Apex's V on the tallest; the old blocks behind each neon sign;
    the signs with a backing, a blooming tube, light spill and brackets; the Red Lanterns' big sign glowing.
  - **Water:** every light mirrored as long broken streaks (signs, the red sign, the cranes' work lights and neon legs),
    ripples; the ferry with lit windows, a mast light, its wake and its light in the water.
  - **Cranes:** rivet bands and lit edges on the legs, bracing, bogies on the quay, a truss boom with a lit top edge,
    the machinery house, stays, red warning lights that bloom, work lights in cones, the cab lit with its driver, the
    spreader with its lamp, the neon drawn as a wide faint glow under a thin bright tube.
  - **Stacks:** three rows (the back one in the fog), each box with ribs, corner castings, a lit top rail, the door end
    catching the red, a shade down the face, a shadow under it, the odd box number; AHX 409 at the foot of the front row.
  - **Lamps, lanterns, quay:** sodium cones with the rain lit inside them, lanterns with a lit core and tassels, the wet
    quay mirroring the lamps, the lanterns, the cyan leg and the boxes' lit ends.
  - **One of yours:** the same figure, now with legs and boots, a belt, a seam, the rifle's sling, a red rim down the
    right side and a sodium touch on the left, a reflection in the wet.
  - **Finish:** far and near rain, a soft-light grade, grain, a vignette.
- Cost (`bench.mjs`): **Docks mockup 184 ms, Glass Heights 186 ms**, the Docks in the game now 122 ms.

## Round 1 (owner's answers and notes, same day)

- Asked first: **3am in harbour fog** (canon), **Pier 12 Gantry Gate** as the landmark, **2:1** (720 x 360) like the others.
- Mid-round notes: "I prefer the darkness of the first picture"; "the crates on the ship are hovering"; "the crane is
  hovering in water". So: the amber washes added after the first render are gone (the deck is dark again, the Basin's
  glow dimmer); the pier now runs straight away from us, so the far crane stands on it behind the near one, each leg
  on a bogie; the lighter is seen from astern (it lies along that pier), a hull sitting in the water with its boxes
  end-on on the deck, and the box on the hook hangs on visible cables just above them.
- What is in it:
  - **The island across the harbour** in haze: Iron Peak with the boards' lit tower, Glass Heights' cyan on the ridge
    with Veridian-Apex's mark, the Basin's floodlights glowing in their bowl, Old Town and the Night Market at the
    waterline with small neon (a ferry sign, 夜市 · 渡輪). The mainland's older gantries in a line into the red fog
    on the right.
  - **The water**: the far lights as long broken streaks, ripples, the Wet Sleeve's launch idling with its blue light.
  - **The cranes**: the near one the biggest thing in the picture (AHL on its machinery house, a cyan tube under the
    boom and down the seaside leg, work lights in cones through the rain, red lights on the apex and the tip, the cab
    lit), the far one behind it in pink.
  - **The stacks** in three rows into the haze, **AHX 409** at the bottom of the front stack.
  - **Pier 12 Gantry Gate**: AHL's sign on the beam (AHL on paper), red lanterns strung under it and a man in the
    booth (the Red Lanterns on the tarmac), lane signals, an OCR arch, the barrier down, a driverless truck at it with
    its headlights on the wet road.
  - **The apron**: wet, mirroring the lights as strips; one of yours under the near crane, back to us, looking at the box.
- Cost (`bench.mjs`, nine runs at 6x throttle): **Docks mockup 140 ms, Glass Heights 165 ms.**
