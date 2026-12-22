# Next session: the fight look, slice 4 (the streets, Docks and Old Town first)

Start this once slice 3 is merged. Put anything the owner said about the people's size and the speed on their phone at the top of the message, then paste everything under the line.

---

The fight look for Syndicate Manager, slice 4: small people and the tilted map in street fights, the Docks and Old Town first. Start a new branch from the latest main.

**Read first**
- `CLAUDE.md`
- `drafts/PLAN-fight-look.md`: "Rules for every slice", then slices 4 and 4b
- the 2026-12-22 fight look rows in `docs/design/2026-11.md`
- `docs/mockups/2026-12-22-job-fight/README.md` (the Docks and Old Town are both mocked up there)
- `src/ui/tilt.js`, `src/ui/siteplan.js`, `src/ui/fightbodies.js` (how slice 2 draws the tower floors)

**The job**
- Draw the Docks and Old Town from their data in `src/data/sites.js` `PLOTS`, tilted, each kind of thing once, behind Save › Look › New fight look. Every other district falls back to today's map until its turn.
- Picture only: no roll, cover, spot, route or death rule changes.
- Night and rain (`src/ui/sitemood.js`) redone for the tilt. The rifle's perch and the drone stand on things that now have height. The crew walks between stops as small people, in file.
- The Docks containers are now 58 or 89 long and 14 deep, with one block 58 by 38. Two pairs stand 6 and 8 apart on purpose (slice 3's design row): draw the gap.

**Tell me before building it:** the plain job site (`SITES.generic`) still has rows of seven 27-by-14 crates. The suggestion is to join them in twos and threes with the gaps between kept open, so they don't become a wall. That changes play, so it needs its own before-and-after (`scripts/sim-docks-crates.mjs` is the pattern).

**Check**
- Everything that is cover or a wall is drawn on its own footprint; no fight spot is hidden by something that doesn't fade.
- Docks and Old Town jobs play start to finish in a browser with the setting on (`scripts/play-fight-look.mjs` does this for the towers).
- Frames a second at 4x slowdown, against today's look.

**Show me before you open the pull request:** each Docks and Old Town layout, today's map beside the new one, at 390x844 and 844x390. Then wait for my answer.

**When I say yes:** a design row, a changelog entry, screenshots, the full `npm test`, and one pull request. Rewrite this file for the next part. Don't merge without my word.

**What exists:** slice 2 (the seven tower jobs behind the setting, off by default) and slice 3 (the Docks crates joined in the rules).

**Settled by me:** drop the portraits from the map at the end; raids last, and only if they run well on a phone; some Docks yards generated, after the Docks have the new look (slice 4b).

**Asked, not answered:** tough runners taking the spots nearest the enemy, medics and marksmen further back. Today places go by crew order, and only the runner being protected picks first.

**Seen and left alone:** on 9 of 1,184 side rooms a neighbouring room's wall runs across the door (`core/towerfloor.js`; for example the core tower, floor 12, room `r4`). Never the target room. Changing it would move the floors of jobs already under way, so ask me first.
