# Rooftop fight, three against three, side on (2027-01-01)

The owner asked for a three against three mockup after the one against one and its abilities went in. `../2026-12-22-rooftop-3v3/` showed it from above, before the owner picked side on for the one against one and before the four abilities were drawn that way. This is the side-on answer. **Mockup only: nothing in `src/` changed and nothing is decided.** Open `index.html` (works from disk).

Two versions with the same six runners:

- **All six at once.** The player says "Take one each" or "Two on one first". New moves: Together (two hit one rival at once) and Steps in (a runner takes the hit that would have put a teammate out), each once a side.
- **One pair at a time.** The winner stays on, still hurt. The player says who goes first. New move: Swap, once a side. A teammate drags whoever is down to the wall.

| File | What it does |
| --- | --- |
| `src/plan.js` | Settles a fight from a seed. The numbers are made up |
| `src/brawl.js` | `src/ui/roofduel.js` (2026-12-31) opened up from two fighters to six; what is new is marked NEW. All four abilities and Counter's looks are the game's own |
| `src/page.js`, `src/page.css` | The page |
| `app.js`, `style.css`, `roof-*.webp` | Made by `node build.mjs` |
| `check.mjs` | `node check.mjs <out dir> [390x844]` plays fights in a browser and fails on an error, a fight that never ends, or a wrong person left standing |

What the made-up numbers say (2,000 fights each): all at once takes about 23 blows and 25 seconds, and "Two on one first" wins about 7 in 10 against 5 in 10 for "Take one each", so the rivals need an answer to it. One at a time takes about 31 blows and 40 seconds, and who goes first hardly changes the odds, so that choice needs a reason (who each runner is good against) before it is worth asking. The words on the page have not been through the copy reviewers.
