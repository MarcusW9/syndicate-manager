# Next session: the fight look, slice 3 (the Docks crates in the rules)

Start this once slice 2 (PR #428) is merged. Put anything the owner said about the people's size and the speed on their phone at the top of the message, then paste everything under the line.

---

The fight look for Syndicate Manager, slice 3: join the Docks crates in the rules, so the containers the new look will draw match the cover the fight uses. This is the one slice that changes play. Start a new branch from the latest main.

**Read first**
- `CLAUDE.md`
- `drafts/PLAN-fight-look.md`: "Rules for every slice", then slice 3
- the 2026-12-22 fight look rows in `docs/design/2026-11.md`
- `docs/mockups/2026-12-22-job-fight/README.md`, "Round four" (why the crates are joined)
- `src/data/sites.js` `DOCKS`, and `src/core/fightspots.js` (what counts as cover, where people stand)

**The job**
- In `DOCKS` (`src/data/sites.js`), crates are rows of 27-by-14 boxes, 31 apart, so there are gaps of 4 between boxes, and of 6 to 10 between some rows. Turn each row in the `stacks` and `open` layouts into one long container, and join pairs of rows that sit 6 to 10 apart where that leaves the way through the yard open. The mockup's container was 58 long and 28 tall on the ground.
- Container 409's two boxes (`container-409`) are the same case. Loose single crates stay.
- The Docks only. The plain job site (`SITES`) has rows of seven that would become a wall, so leave it for slice 4 and tell me what you'd do there.
- No drawing in this slice: the Docks keep today's flat map until slice 4.

**Check**
- The crew's route, the enemies' ways in, the rifle's and the drone's places, and both sides' cover spots still work on every Docks layout and target. Nobody stands inside a container, and each side has about as many spots as before.
- A Docks fight saved halfway through on the old crates still loads and finishes.
- Docks fights before and after on the same seeds, hands-off: wins, runners down, deaths, rounds, cover spots per side. Use enough seeds to tell a real change from chance. `scripts/sim-floor-fights.mjs` is a good pattern; `scripts/sim-fight-feel.mjs` plays every fight job.
- Never loosen a test to make this pass. If the fights get clearly harder or easier, don't tune other numbers to hide it: tell me.

**Show me before you open the pull request:** the before-and-after table, and one picture of each layout, old beside new. Then wait for my answer.

**When I say yes:** a design row, a changelog entry, screenshots at 390x844 and 844x390, the full `npm test`, and one pull request of its own so it can be undone alone. Rewrite this file for slice 4 (the streets, Docks and Old Town first). Don't merge without my word.

**What exists:** slice 2 is in the game behind Save › Look › New fight look (pref `fight-look`, off by default), for the seven tower jobs only. `scripts/play-fight-look.mjs` plays them in a browser. This slice should not change them.

**Settled by me:** join the crates; drop the portraits from the map at the end; raids last, and only if they run well on a phone.

**Seen and left alone:** on 9 of 1,184 side rooms a neighbouring room's wall runs across the door (`core/towerfloor.js`; for example the core tower, floor 12, room `r4`). Never the target room. Changing it would move the floors of jobs already under way, so ask me first.
