# Roster: faces you can read, and no side column (2026-12-22)

The owner, on a capture of Roster on an iPad: since the portraits gained detail, small ones look harder to read at a glance; dark faces
may want brighter backgrounds; and is Needs you redundant beside the list? Then: "Give it a mockup". **Decided 2026-12-22: today's portraits stay (the owner: "the now looks the best"), and so does the arrow on the face; the undimmed faces and the full-width list are built.** `build.mjs` swaps text in the source as it was at commit 30db5ee, so it runs there, not on the built version.

Drawn by the real game with small swaps to `ui/art.js` and `ui/crew.js` as the page loads: `node docs/mockups/2026-12-22-roster-faces/build.mjs`
makes `shots/` and `sheet-phone.png`. The grounds are in `backdrops.mjs`. The crew is a sample with the owner's runners' names.

| Version | Portrait grounds |
| --- | --- |
| Now | Near-black with a faint light on the right; anyone out or hurt drawn at 70% |
| A | Softer |
| B | Brighter |

In A and B: every runner gets a lighter ground, lighter still the darker the skin; amber and red turn olive and mauve behind darker skin, so
the face doesn't sink into brown. Nobody is dimmed. The level-up arrow sits after the name, off the face. The Crew tab's side column is
gone (beds, free and leads are already on the screen; wages join the top line), so the list is full width, with every stat in its own
column and the wage where they fit. Phones keep the best three stats. Leads and Wall keep the side column.

## Round 2: neon light on the dark ground

The owner, on A and B: "This background looks plain and the one before looked cooler cyberpunk". The near-black ground stays and light does
the separating, stronger the darker the skin. The screen is the same as in round 1. `sheet-faces-2.png` shows them close up.

| Version | Light |
| --- | --- |
| C | A glow in the runner's own neon behind the head |
| D | Two neons: today's light on the right, a second colour on the shadow side with a thin lit edge down the head (recommended) |
| E | C's glow as a sky behind dark towers with a few lit windows |
