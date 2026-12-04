# City map: detail on a tablet (2026-12-04, mockup, not decided)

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
