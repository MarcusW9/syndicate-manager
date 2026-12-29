# A run, acted out (2026-12-28)

The owner, on the runs: "Right now, they are just stops on a map where you just move back and forth… Also, it's just dice rolls", asking whether runs could be watched the way the Glass Heights floors are. **A mockup only: nothing in `src/` changed and nothing is decided.** The plan it belongs to: `drafts/PROPOSAL-runs-acted-out.md`.

Open `index.html` (it works from disk). Rolls can be set to go well or badly, and there are two routes, so four runs in all.

- **Real:** the floor (floor 16 of the slab, `ui/tilt.js`), the three runners and their stats (a new game, seed 7), the officers and how everyone moves (`ui/figure.js`, `ui/fightrig.js`, `ui/fightwear.js`). `build.mjs` makes `scene.js` and `stage.js` from them.
- **Mocked, in `page.js`:** who goes where, the light, the camera, the roll tag, the choice of route, the pay and the numbers to beat. The dice land where the switch says. The scenes are placed by hand for this one floor; the game would have to place them from the floor's data.
- `today-discs.webp` and `today-dice.webp`: the game as it is, from `node scripts/play-fight-look.mjs data_pull --lift --seed 5 --every 2 --scale 2`.
- Checked in a desktop browser at 390x844, 360x740, 844x390 and 1240x860: each run plays to its end with no page errors. Not tried on a phone, and the frame rate was not measured.
