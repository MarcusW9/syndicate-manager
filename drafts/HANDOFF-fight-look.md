# Next session: the fight look, slice 1 (a generated floor drawn from data)

Paste everything under the line as the opening message.

---

The fight look for Syndicate Manager, slice 1: draw generated tower floors from a slight tilt, from the site's own data, and stop for me to look. Don't put it in the game yet.

Read first:
- `CLAUDE.md`
- `drafts/PLAN-fight-look.md` (the whole plan: six slices, rules, risks)
- `docs/mockups/2026-12-22-job-fight/README.md` (the mockup I approved the direction of, and what each round changed)
- the 2026-12-22 rows about small bodies and tilted maps at the top of `docs/design/2026-11.md`
- `CODEMAP.md` lines for `towerfloor.js`, `siteplan.js`, `furniture.js` and `fightspots.js`

Ask me before you start, if I haven't said:
1. Did the mockup read well on my phone, or are the people too small? https://claude.ai/artifact/C4mjdHNGuHZ4q5xLBsQ5TT
2. The plan's three open questions. Its recommendations are: join the Docks crates in the rules (slice 3), drop the portraits from the map after slice 6, and leave raids until last. None of them blocks slice 1.

What exists:
- Mockup only; nothing in `src/` was changed for it. `docs/mockups/2026-12-22-job-fight/` plays four recorded real fights on the game's own live map.
- `maps.js` there is the look to match: `box`, `cast` (shadows), `kit` (footprint, height, depth, what fades), `desk`, `sofa`, `rack`, `plant`, the walls, glass, lifts and stairs. `floor(site)` is drawn by hand for one floor: its coordinates are typed in, not read from the site. That is what slice 1 replaces.
- `bodies.js` and `rig.js` are the people (slice 2). `build.mjs` records the fights and bundles the game with small patches; `record.mjs` plays a job by the rules.
- The ground plan never moves. Height is drawn straight up the screen, so a thing's footprint stays where the rules have it. Inside walls are cut to waist height, glass is seen through, and anything tall fades while it covers someone.

Build (slice 1 of the plan):
1. `src/ui/tilt.js`: pure strings, no DOM. `tiltSite(site)` returns the flat ground and the standing things (footprint, height, svg, whether it fades), read from `site.shapes`, `site.furniture` and `site.rooms`.
2. `src/ui/tiltFurniture.js`: a tilted drawing for each piece a tower floor can roll, matched to `data/furniture.js` ids. Check which those are in `data/towers.js TOWER_ROOMS` and the room kits; include the study, records room and vault pieces.
3. A preview script and a contact sheet: 12 rolled floors across the four shells (`core`, `slab`, `corner`, `side`), each beside today's drawing, with the crew's and enemies' spots marked by small bodies. Put it in a dated `docs/mockups/` folder and give me the link.
4. Tests: every wall and piece of cover on the site is drawn on its own footprint; no fight spot is fully hidden by something that doesn't fade; the same site gives the same picture; a few hundred seeds.

Then stop and show me. If the generated floors look plain beside the hand-drawn one, say so and suggest what would fix it.

Things learned the hard way:
- A long flat pattern of staggered slabs reads as a brick wall. Use a plain grid with low contrast.
- A runner standing between two desks vanishes. Desks have to fade too.
- Labels get covered by tall things and people. Put them on open floor.
- The far end of a floor, outside the fight, stays dark, and what stands there can be drawn flat with the ground.
- Check at 390x844 and 844x390. Measure speed with nothing else running, or the numbers are wrong.

Rules: player-facing text says "runner" and "tong"; the opposition in Glass Heights is "corporate security". Each building keeps its own shell, and a fight shows only the span it is in. Nothing in the save, no `Math.random()`. Commits under my name only, as `CLAUDE.md` says. Add a design row and, only if something ships, a changelog entry.
