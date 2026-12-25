# Every move, on the small people (2026-12-25)

Owner: "do you want to do all the moves, abilities and how they appear", after the new fight look and the new sounds. **Pictures only, but for what "Decided" lists below.** Waiting for the owner's picks.

`index.html` plays 33 moves and ordinary fire on a small Old Town fight, each as it is **Now** (the game's own stage with New fight look on) and **Proposed** (the same stage, with the people acting the move). The owner takes one, keeps the other or says what to change, then Copy choices.

## What was found

- The rings, tags and bolts of every move play on the new look, but about half the steps give the bodies nothing to do: pinned, knocked back, corroded, infected, marked, jammed and frozen people mostly stand there.
- Chilled and frozen look alike on the body: both just stop it.
- A fault, fixed 2026-12-25: on a Ricochet, a Liner bank or Through and Through, the enemy just hit turned, aimed and fired the next shot.
- Shots start at the middle of a runner, not at their gun, and the folding bow is drawn twice (a large floating one and the one in their hands).

## Not on the page

- The nine picked abilities that aren't in the rules yet: Group Sweep, Relay Mark, Courier Drone, Seeker Drone, Kite, Faultline, Capacitor Rounds, Clock Spike, Slip Screen.
- Over Here (passive, no picture today), overwatch and the sniper, the van, and backup arriving.

## Files

- `moves.js`: the 33 moves, their notes, and the made-up round each one plays.
- `acts.js`: the proposal, all of it (`muzzle`, `step`, `hold`, `frame`). What gets picked is built from here.
- `shots.js`: ordinary fire, three looks (2026-12-25, the owner: "right now they're lines which sometimes miss"): A Every round lands, B Flash and strike, C Each gun its own. Waiting for the pick. A move with `looks` in `moves.js` shows each as its own version.
- **Decided:** Ricochet, A Hot round (2026-12-25), built in `src/ui/fightrounds.js`; the page plays the game's own (`built` in `moves.js`). Its other two looks are in git history (`ricochet.js`).
- `page.js`, `page.css`, `index.html`: the page.
- `scene.js`, `stage.js`, `stage.css`: made by `node docs/mockups/2026-12-25-moves-on-bodies/build.mjs` (from the repo root) out of the game's own stage, with the hooks `acts.js` needs added at build time. Don't edit them; run it again if the stage changes.
