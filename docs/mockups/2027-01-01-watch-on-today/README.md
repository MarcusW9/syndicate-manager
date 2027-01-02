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

## Battery savings (2027-01-02)

The owner asked whether the scene is expensive, then for four savings (`saver.js`): no frames while it is scrolled away; 30 frames a second; still after a minute
until tapped (never in the middle of a day playing out); and, on a device that can't manage 20 a second, the day's still picture. Switch them on and off on the page.

How busy the main thread is, Today at 390x844, 3x, two crews out, headless Chromium with no graphics chip (so read the rows against each other):

| | Savings off | On |
| --- | --- | --- |
| Full speed, strolling | 38% | 24% |
| Full speed, resting | never rests | 0% |
| Slowed 4 times, strolling | 97% | 70 to 94% |
| Slowed 4 times, scrolled away | 95% (measured before the timer change) | 19% |
| Slowed 4 times, resting | never rests | 15% |
| Slowed 12 times | not measured | goes to the still picture |

**Found on the way: the feed's timer line.** Today without any runners was 51 to 75% busy at 4 times slower, and 8 to 10% without that line: `dfeed-timer` in
`ui/styles.css` animates `width`, so the page is laid out at every frame. The mockup animates `transform` instead, with the savings on or off. The game still has the old one.

**Wording:** the lines went through the `writer-reviewer` and the `copy-judge` (two rounds). One is left for the owner: "The stat each runner is closest to raising"
looks only at the five stats the Nines teaches, and does not say so.
