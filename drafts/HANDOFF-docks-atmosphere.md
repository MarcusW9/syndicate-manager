# Handoff: the Docks' picture, with atmosphere

Written 2026-12-02, at the end of the session that redrew the Basin (#286). Read `CLAUDE.md`, then this. The owner's ask for the Basin was: *"I have recently improved the artwork of the glass heights and would like to bring the basin into line ... lets see a mockup and build from there try to polish it and bring atmosphere in the same way glass heights now looks dense and lived in."* The Docks is next in line, in the same way.

## Where things are

- **The two done pictures:** `src/ui/heightsArt.js` (Glass Heights, 3am) and `src/ui/basinArt.js` (the Basin, race night). Read `basinArt.js` first: it is the newer one and carries every lesson below. Both are re-exported by `src/ui/districtArt.js`.
- **The Docks now:** `docksScene` in `src/ui/districtArt.js` (the flat 2026-10-29 style, 720 x 300): red light from the right (Red Lantern turf), the island across the harbour with neon signs and Glass Heights' cyan towers, a flying car, the water, two cranes with neon strips, container stacks (one labelled **AHX 409**), sodium lamps, red lanterns on a line, one of yours looking at the box, rain. It draws in about 125 ms against about 210 for Glass Heights (`bench.mjs`, below).
- **The rules:** `ART.md` "Scenes" (warm against cold, depth in rows, windows on a grid, buildings not drawings, scale, wet ground, finish; and from the Basin: one scale, mirror the lights not the city, crowds as tiles, no filter on a straight line, cost).
- **How the Basin went, round by round:** `docs/mockups/2026-12-02-basin-atmosphere/README.md`. Its tools, all working: `capture.mjs` (pictures of the mockup), `crop.mjs` (a part of any scene drawn large, to check detail), `bench.mjs` (paint cost of scenes, compared fairly).
- **Canon to draw from (read only these):** `WORLD.md` "Geography and districts" (the Docks bullet: Pier 12 Gantry Gate, the Ferryman's night-boat landing, the Red Lanterns' Warehouse 7; AHL on paper, the Red Lanterns on the tarmac; the Wet Sleeve; *3am: amber floodlights in harbour fog, screeching cranes, clanking steel*; the water ghosts), "The Docks: the Stove Pier" (the tong's hall there), the AHL and Red Lantern entries in "Power map", "Tech and neural load" (on the wire at the Docks: automated cranes, gantries, trucks, Hang Yuen's half-tested fleet software), "Weapons and drones". The Docks is on the **mainland**: the island is across the water (Iron Peak on top, Glass Heights on the ridge, the Basin's floodlit bowl below it, Old Town and the Night Market down to the water).

## Ask the owner first (one question each, with a recommendation)

1. **Time:** canon's Docks is 3am in harbour fog under amber floodlights, which also matches Glass Heights. Recommend 3am, unless they want a shift change or a ship coming in.
2. **What's in it:** which landmarks (Pier 12 Gantry Gate, Warehouse 7, the Ferryman's landing, the Stove Pier). Show a first mockup before asking for detail; the owner reacts best to pictures.
3. **Size:** recommend the same 2:1 as the other two (Glass Heights 720 x 360; the Basin drawn 720 x 360 and framed on a 600 x 300 view). The owner said "keep the size" for the Basin's 2:1.
4. **Anything new in it is lore** (a ship's name, a new kind of vehicle): it goes through the `add-lore` skill, and the owner confirms the wording before it is written.

## How the Basin was done (do the same)

1. A mockup folder, `docs/mockups/<date>-docks-atmosphere/`, with the scene as its own module (`docksArt.mjs`, importing `../../../src/ui/art.js`) and a copy of `capture.mjs` adjusted to it. Nothing in `src/` changes until the owner is happy.
2. Render, look, fix, before showing. Check fine things with `crop.mjs` (animals, figures, where two neon tubes meet). Show the owner the whole picture and, when it helps, a comparison (`compare.png`: the old picture, Glass Heights, the new one).
3. Rounds with the owner. Commit each round (`Mockup: ...`) and add a "Round n" section to the folder's README with their words. When a shape is the question, draw three to choose from (the Old Stand went A/B/C; the owner picked C).
4. Cost before it ships: `bench.mjs` against Glass Heights; aim for no more than about 1.3x.
5. Into the game: `src/ui/docksArt.js` (a header comment like `basinArt.js`'s), `districtArt.js` re-exports it, the old `docksScene` and its helpers that nothing else uses go. Then `tests/citymap.test.js` (the frame check takes the Docks' new viewBox; it also asserts the picture contains **AHX 409**, so keep that box or change the test on purpose and log it), `ART.md` "Scenes", `CODEMAP.md` (its own line), a design log row, a changelog entry, `npm test`, `npm run screenshots -- docks-atmosphere` plus the picture alone (`node scripts/district-art.mjs <dir>`, copy `01-docks.png` in as `52-docks-picture.png`) and its README row, then a PR. Sessions may open and merge PRs here (`.claude/settings.json`); merge only when the owner says so and CI is green.

## What the owner liked and didn't (the Basin's rounds)

- **The subject in front, nothing over it.** The stands covering the track and the horses running behind the odds board were both called out. Decide the subject (for the Docks, probably the stacks, the cranes and the water) and keep everything else behind it.
- **One scale.** "the people are different sizes all in the same pose and the horses and riders are huge compared to them". Decide the height of a person at each depth before drawing; vary build and pose, not height. Make the biggest structure big enough (the Old Stand had to grow when the board and a building next to it out-sized it).
- **Nothing that reads as something else.** A long low building with a row of windows read as "the train". Look at each shape as a silhouette.
- **More neon.** Amber stays the main light in the Basin; the owner asked twice for "more neon touches in and around" (pink, cyan, violet accents: signs, tubes along edges, lit panels, lines on the ground, umbrellas, glow sticks). For the Docks the main light is Red Lantern red with sodium amber floodlights; the neon goes on the island across the water, the cranes, the warehouses.
- **Closer framing.** "make the view a bit closer so we don't need to see the front crowd". Frame tight on the subject; a foreground row of figures is clutter.
- **Not flat and boxy.** Give the big structures real silhouettes (vaults, domes, setbacks, cantilevers). The owner brings reference pictures; take the feeling, not the angle ("the angle is not right this is a feeling of what we might want").
- **Hard things kept small.** Horses worked as rim-lit silhouettes at a modest size, with the detail that sells them (crouched jockeys, numbered cloths, spray). Ships, trucks and crane cabs will be the Docks' equivalent.

## Ideas for the Docks (to try, not decided)

The island across the water as the far rows, in haze: Glass Heights' cyan ridge with Veridian-Apex's mark, Iron Peak above, the Basin's floodlit glow in its bowl, the Night Market's neon at the waterline (continuity with the other pictures). Harbour fog in bands, lit amber under the floodlights. The water as the wet ground: the lights mirrored as long broken streaks, ripples, a wake. Cranes with lit cabs and work lights, a box mid-lift, the boom's warning lights; automated straddle carriers or trucks on the quay (Hang Yuen's fleet, one stalled); stacks in depth with AHL markings and **AHX 409**; Warehouse 7 under red lanterns; a Red Lantern toll gate on the road; a Wet Sleeve launch's blue light on the water; an AHL survey drone; the Ferryman's night boat at its landing with one lamp; one of yours on the quay.

## Things that bit the Basin session

- **No `node_modules` in a fresh container.** Playwright 1.63.0 (the version the project pins) is installed globally; link it: `mkdir -p node_modules && ln -sfn "$(npm root -g)/playwright" node_modules/playwright`. For the screenshot set, Vite and the font too (install them in a scratch folder and link `node_modules/vite`, `node_modules/.bin/vite`, `node_modules/@fontsource/rajdhani`). `node_modules` is ignored, so nothing is committed.
- **An SVG filter on a perfectly vertical or horizontal line erases it** (its box has no width, so the filter area is empty). The pods' light beams vanished this way. Draw glow as a wide faint stroke under a thin bright one.
- **Defs added mid-drawing shift saved string positions.** The scene is built as one string and sliced at saved offsets (to wrap groups for `<use>`); inserting into `<defs>` part-way moved them and broke the picture. Collect such defs in `extraDefs` and insert them once at the end, as `basinArt.js` does.
- **Mirroring the whole scene in wet ground doubled the cost.** Mirror the lights as strips under one gradient mask; keep `<use>` copies for small things (the horses).
- **Sampled outlines leave gaps.** A roofline sampled every 2 px slanted its corners and the neon tubes along it missed each other. Give straight-edged shapes exact paths, and start and end tubes on shared points.
- **Timings swing by 100 ms.** Use `bench.mjs` (nine alternating runs) before saying anything about cost.
- **`npm test` takes about 8 minutes** and its exit code is lost if piped into `tail`; write the output to a file and read the `# pass` / `# fail` lines.
