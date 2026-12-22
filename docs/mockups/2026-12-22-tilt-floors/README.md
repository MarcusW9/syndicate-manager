# Tower floors from a slight tilt, drawn from data (2026-12-22)

The page: https://claude.ai/artifact/DqCuQbW4atQqAwtDrDHRZG. Slice 1 of `drafts/PLAN-fight-look.md`: the proof that generated floors can have the job fight mockup's look (`docs/mockups/2026-12-22-job-fight/`). **Not in the game.** The owner, 2026-12-22: "Looks ok for now". Open `index.html`, or `contact-sheet.webp` for all twelve at once.

Made by `node scripts/preview-tilt.mjs docs/mockups/2026-12-22-tilt-floors` (`index.html` and this file are written by hand).

- Twelve floors, three a shell: 01-03 `core`, 04-06 `slab`, 07-09 `corner`, 10-12 `side`. `-tilt` is `src/ui/tilt.js`, `-today` is the game's map with plain markers for faces. `00-hand-drawn` is the mockup's floor, the same site as 04.
- The bodies are the mockup's, on the first four runners' and five enemies' spots of `stageSpots`; dashed rings are the spots left over. The people and the enemy kinds are stand-ins, not a recorded fight.
- `-phone-upright` (390x560, a guess at the map's share of a 390x844 screen) and `-phone-side` (844x390): the fight camera, a fifth further back as in the mockup.

## What it showed

- The look carries over. Floor 16 of the slab is close to the hand-drawn one, and each tower keeps its own shell and materials.
- A core in the middle of a floor would hide whoever is behind it, so it is a cutaway: lifts and stairs from above, and a full-height front only where a door faces us.
- Doors that face away or sideways are seen edge on, so they show by their light on the floor, an exit sign and the label. They read less well than the ones that face us.
- Someone crouching behind a waist-high wall nearly vanished. Walls now stand in short lengths that fade one at a time. Plants and the hanging scroll fade too.
- Plainest: the penthouses, and wide open floor with no desks (03, 12).
- One floor is 48 to 96 thousand characters of SVG and took about 10 to 20 ms to make on a desktop. Not measured on a phone.
