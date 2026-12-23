# Next session: the fight look, slice 4 continued (a taller, busier city)

Start this once the Docks and Old Town are merged. Put anything the owner said about the people's size and the speed on their phone at the top of the message, then paste everything under the line.

---

The fight look for Syndicate Manager, slice 4 continued. Start a new branch from the latest main.

**What I asked for (2026-12-23, on the Docks and Old Town pictures):** "overall looks ok the only thing is refer more to Hong Kong style buildings I mean this is ok too so don't throw it away but have some assets as more high rises and rooftop sort of maps also refer to the fact it's cyberpunk so we can have random drone flying around maybe flying vehicles and other futuristic ideas".

**Read first**
- `CLAUDE.md`
- `drafts/PLAN-fight-look.md`: "Rules for every slice", then slices 4 and 4b
- the fight look rows in `docs/design/2026-11.md`
- `src/ui/tiltStreet.js` (the streets), `src/ui/siteplan.js`, `src/ui/fightbodies.js`

**In this order, a pull request each**
1. **A taller, busier city (picture only).** More Hong Kong high-rises and rooftops as extra pieces beside today's, so maps differ from job to job. Drones and flying vehicles crossing overhead, and other signs of 2057. Nothing that moves may hide a person or look like an enemy drone.
2. **Rooftop maps (changes fights).** New places to fight, with cover, spots and a route. Show me a design and a picture before building it, and compare fights on the same seeds.
3. **Night Market, the Glass Heights streets and the Basin**, then the Silt and the plain job site.

**Check:** `scripts/play-fight-look.mjs --streets` at both phone sizes, `scripts/capture-streets.mjs` for before-and-after pictures, and frames a second at 4x slowdown (`--rate 4`). The Docks at 390x844 are the slowest so far: 46 against 59 for today's look.

**Show me before you open a pull request**, and don't merge without my word.

**Waiting for my answer**
- The size of the people (0.74) and the speed on my own phone.
- The plain job site (`SITES.generic`) has rows of seven 27-by-14 crates. The suggestion is to join them in twos and threes with gaps left open. It changes cover, so it needs its own before-and-after (`scripts/sim-docks-crates.mjs` is the pattern).
- Six of the twelve Docks layouts never come up: the gate always comes with the stacked yard and the quay with the open one (`data/sites.js pickSite`'s hash). Fixing it changes which map a job gets.

**Settled by me:** drop the portraits from the map at the end; raids last, and only if they run well on a phone; some Docks yards generated (slice 4b); tough runners stand at the front, picture only (slice 4c); traits that draw fire come later, as a design of their own.

**Seen and left alone:** on 9 of 1,184 side rooms a neighbouring room's wall runs across the door (`core/towerfloor.js`; for example the core tower, floor 12, room `r4`). Never the target room. Changing it would move the floors of jobs already under way, so ask me first.
