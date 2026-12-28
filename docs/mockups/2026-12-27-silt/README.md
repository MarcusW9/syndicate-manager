# The Silt on the tilted map (mockup, 2026-12-27)

`maps.png`: six of the 36 layouts, four plain, one at night, one in rain. Made by `node scripts/mock-silt.mjs <dir>`.

The Silt has had one fixed map since it opened. Here it is built as parts, like the other districts: three ways in (the Tide Steps, the mud road, the foot
of the Floating Timber Bridge), three kinds of cover (stilt homes, boats under repair, Uncle Po's stacks) and four places (the Pump House, the survey pad,
Uncle Po's Yard, the High Water Kitchen). Drawn in `src/ui/tiltSilt.js` to WORLD.md's "scarcity, not neon": only the port surveyors' things are new.

Not finished: jobs already on offer must keep their old map, two tests in `tests/tiltstreet.test.js` still count five districts and expect a van, and
no Silt job goes to Uncle Po's Yard or the High Water Kitchen yet (both jobs there have their own place). `in-a-fight.png`: two fights at 390×844.

## Round 2 (owner: "random generation to some degree", "cyberpunk touches", dinghies, droids that fish; and a district picture)

- `maps-round-2.png`: the first four are one layout dressed for four jobs. `site.dress` (a number from the job) seeds the tide channels, pools,
  what lies on the far bank, what is on the creek, which boat brought the crew, the homes, and which boats and droids are up for repair. Cover stays where it was.
- New, all salvage: herons (droids that fish, standing only in the water), hover dinghies, a droid on a repair bench. The owner agreed to them; `WORLD.md` has the herons.
- `district-picture.png`: `src/ui/siltArt.js`, 720 x 360 like the others: the first version.
- `district-picture-2.png`: after the owner's "more polish": light lying on the water in broken strokes, people at the kitchen, a boat coming in, washing, reeds, worn tin and rust.
- `maps-final.png`: the maps as they shipped: a lighter night, nothing lying under the rope fence or in a pool.
