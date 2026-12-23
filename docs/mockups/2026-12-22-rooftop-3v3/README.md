# Rooftop fight, three against three (2026-12-22)

The rooftop from `../2026-12-22-rooftop/`, seen from above on the game's own fight view, so abilities need only one picture. The last blow cuts to the side-on view, one picture per weapon, never per ability. Mockup only: nothing in `src/` changed.
Open `index.html` (works from disk). It plays the same fight two ways: livelier, and at today's pace.

| File | What it does |
| --- | --- |
| `plan.js` | Settles every roll of a fight from a seed. `node check.mjs` prints its numbers over 1,500 fights |
| `game.js` | Plays the plan on the stage: the clock, the livelier layer (runs, shoves, camera, watchers), today's pace, single moves, controls |
| `mini.js` | The small runners on the map: the side-on figure inside each of the stage's tokens, in place of the round portrait. It runs when the token travels and aims, swings, throws, flinches, freezes and falls from the same steps the stage plays |
| `finish.js`, `rig.js` | The side-on finish for nunchaku, shotgun and rifle |
| `stage.js`, `stage.css`, `cast.js`, `roof-top.webp` | Made by `build.mjs` from `src/`; the stage is `src/ui/fightstage.js` with three small changes made on the copy (rivals wear runner faces; statuses and knock-out crosses work on both sides; its parts are handed out) |

`NODE_PATH=$(npm root -g) node build.mjs` remakes the made files (needs Playwright).

Bent for the mockup: rival runners use abilities, which `core/fight.js` does not have yet; a "group" is whoever stands close together; hit chances and damage are made up. Impact sounds: Oculus Audio Pack 01, CC BY 4.0.

Measured on 2026-12-22 (in a browser without a graphics card): three livelier fights took 24 to 28 seconds and one at today's pace 40; each ended on the hit points its plan had settled. The small runners cost about 7 of 58 frames a second there. Not tried on a real phone. Our side wins 51% of 1,500 planned fights.
