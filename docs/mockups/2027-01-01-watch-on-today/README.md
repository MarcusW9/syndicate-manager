# Your runners on Today (2027-01-01)

The owner asked whether sending runners off, watching them and seeing them get stronger should be the main core gameplay, and said yes to a mockup. This is Today
opening on whoever is out there: the Nines and the Lucky Tide, live, with a tab for each crew. **Nothing is decided or built.**

| Version | What Needs you does |
| --- | --- |
| A, Window | Stays in full under the scene |
| B, Full scene | One red line over a taller scene, naming what waits; a quiet day shows nothing |

In both, a journey's big fight is answered from the window, and with nobody out the window offers to send runners into the Nines.

**The bars** show the stat each runner is closest to raising. In 60 made-up runs in the Nines by a fresh crew (seeds 1 to 60, 30 days at most, called home), one
showed a whole-point rise before it ended: a day's learning is small and goes to five stats in turn. The bars use what the game already banks (`op.progress`).

It is the whole game on a made-up save; the window is added to `ui/dispatch.js` as it is built, and nothing in `src/` changes. Nothing is saved.
Build: `node docs/mockups/2027-01-01-watch-on-today/build.mjs <out dir>`, then serve that folder.
