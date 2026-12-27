# The Silt on the tilted map (mockup, 2026-12-27)

`maps.png`: six of the 36 layouts, four plain, one at night, one in rain. Made by `node scripts/mock-silt.mjs <dir>`.

The Silt has had one fixed map since it opened. Here it is built as parts, like the other districts: three ways in (the Tide Steps, the mud road, the foot
of the Floating Timber Bridge), three kinds of cover (stilt homes, boats under repair, Uncle Po's stacks) and four places (the Pump House, the survey pad,
Uncle Po's Yard, the High Water Kitchen). Drawn in `src/ui/tiltSilt.js` to WORLD.md's "scarcity, not neon": only the port surveyors' things are new.

Not finished: jobs already on offer must keep their old map, two tests in `tests/tiltstreet.test.js` still count five districts and expect a van, and
no Silt job goes to Uncle Po's Yard or the High Water Kitchen yet (both jobs there have their own place). `in-a-fight.png`: two fights at 390×844.
