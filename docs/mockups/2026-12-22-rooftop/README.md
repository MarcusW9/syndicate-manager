# Rooftop fight mockup (2026-12-22)

One against one between two tongs, watched side on with small full-body runners instead of top-down portraits. Mockup only: nothing in `src/` changed.
Open `index.html` (works from disk). `node build.mjs` remakes `cast.js` and the two backdrop pictures from the game's own figure code (needs Playwright: `NODE_PATH=$(npm root -g)`).

| File | What it does |
| --- | --- |
| `plan.js` | Settles every roll of a fight from a seed, before anything plays |
| `rig.js` | The fighting rig: springs on the figure's joints, two hands on the shotgun, the loose rod of the nunchaku |
| `fight.js` | Plays the plan: moves, camera, effects, knockout, controls |
| `sound.js` | The game's recordings (`sounds/LICENSE.md`) and guns made in code |

Measured on 2026-12-22: ten full fights took 16 to 27 seconds each, and each ended on the hit points its plan had settled. Over 4,000 planned fights a setup, the player's runner wins 49 to 61% depending on runner and call. The numbers are made up for the mockup.
