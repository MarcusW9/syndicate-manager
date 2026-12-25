# Every move, on the small people (2026-12-25)

Owner: "do you want to do all the moves, abilities and how they appear", after the new fight look and the new sounds. **All built (2026-12-25).** The owner picked Ricochet A, then ordinary fire C, then "Take all proposed for now" for the other 32.

`index.html` plays each move on a small Old Town fight with the game's own stage. The comparison it was made for (Now against Proposed) is in git history.

## What was found

- The rings, tags and bolts of every move play on the new look, but about half the steps give the bodies nothing to do: pinned, knocked back, corroded, infected, marked, jammed and frozen people mostly stand there.
- Chilled and frozen look alike on the body: both just stop it.
- A fault, fixed 2026-12-25: on a Ricochet, a Liner bank or Through and Through, the enemy just hit turned, aimed and fired the next shot.
- Shots start at the middle of a runner, not at their gun, and the folding bow is drawn twice (a large floating one and the one in their hands).

## Not on the page

- The nine picked abilities that aren't in the rules yet: Group Sweep, Relay Mark, Courier Drone, Seeker Drone, Kite, Faultline, Capacitor Rounds, Clock Spike, Slip Screen.
- Over Here (passive, no picture today), overwatch and the sniper, the van, and backup arriving.

## Files

- `moves.js`: the moves, their notes, and the made-up round each one plays.
- `page.js`, `page.css`, `index.html`: the page.
- `scene.js`, `stage.js`, `stage.css`: made by `node docs/mockups/2026-12-25-moves-on-bodies/build.mjs` (from the repo root) out of the game's own stage. Don't edit them; run it again if the stage changes.
- In the game: `src/ui/fightacts.js` (was `acts.js` here), `src/ui/fightrounds.js` (was `ricochet.js` and `shots.js`).
