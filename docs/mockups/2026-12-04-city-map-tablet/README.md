# City map: detail on a tablet (2026-12-04, mockup; owner picked H3, built the same day)

Owner: "another embellish on the tablet view", then "mockup some alternatives for me to compare". The real game (crews out, a
job calling) at 1180x820 (`*-landscape.png`) and 820x1180 (`*-portrait.png`), City › Map, with each alternative laid over the
real map by `capture.mjs`. Only A is in the game. `sheet.png` puts the landscape shots side by side.

- **A · Rulers and a scale bar** (shipped): A-H along the top, 1-6 down the left, teal ticks; "▲ N · Grid A-H / 1-6" in the head;
  a 0-500 m bar on the legend's row (hidden while zoomed). Cartographic, quiet; the letters refer to nothing in the game.
- **B · Harbour soundings:** dashed depth contours round the island and along the mainland shore, under the land so only the water
  shows them, depth numbers in grey, a "Depths in m · Chart LB-07" key. Makes the water a place; the faintest of the set.
- **C · Range rings** round the home hall (1, 2, 3 km) with a crosshair through it. Puts home at the centre of the picture; would
  move to whichever hall is picked if built.
- **D · Corner readouts:** four small data blocks (sector and time, crews out and calls, heat and tide, link). The most "HUD";
  crews out, calls and heat are real, the time, tide and link are flavour and would need deciding.
- **E · A radar sweep** from the home hall (a faint wedge and its leading line, two blips). Would turn slowly in the game and stop
  for reduced motion; the only one that moves.
- **F · Circuit traces** under the water, the job board's tile at a lower opacity. Ties City to Jobs; busy behind the labels.
- **G · The dispatcher's frame in teal:** Needs you's tabs, side tab, hazard stripes and a channel label round the map frame.
  Ties City to Today; decorates the frame, not the map.

Run: `node docs/mockups/2026-12-04-city-map-tablet/capture.mjs`

## Round 2: the frame, not the map

Owner: "its less about the map itself and more about the frame like G or like for example on the main page" (Today's Needs you
frame). `frames.mjs` puts Today's own frame classes (`.dsp-needs`, `.dsp-frame*`: the double line, the cut top-right, two tabs on
the top edge, a tab on the right, hazard stripes outside the left, ruler ticks inside the top, a channel label over a display-caps
title) round the map, recoloured through `--dsp-red`; the map's own detail (A) is off. Whole page, `H*-landscape.png` and
`H*-portrait.png`; `frames-sheet.png` side by side.

- **H1 · Needs you's frame in teal:** "CH.03 // City grid // Joss watching", "The map · Lantern Bay tonight". The map reads as
  City's main panel, as Needs you is Today's; teal keeps red for what needs you.
- **H2 · The same in steel** (`#55505c` lines and stripes), teal only on the tabs and the label. Quieter; the frame recedes.
- **H3 · Red while a call or raid waits, teal otherwise** (a call is waiting here, so red; the label says "1 calling"). The frame
  carries meaning; red stays for something waiting on the player, as on Today.
- **H4 · The feed's chrome** on the current panel: layer dashes in the head (Map · Heat · Crews, as the feed's slide dashes; they
  would need to do something if built), a teal timer line under the head, ticks along the top. The lightest change.
