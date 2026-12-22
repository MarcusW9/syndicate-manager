# Next session: inside floors, slice 4

The prompt for the session after PR #409 (slice 3). Paste it as the opening message.

---

Build slice 4 of phase 5 (inside floors) for Syndicate Manager: which jobs fight inside, the words a fight says indoors, and more towers for Glass Heights.

Read first: CLAUDE.md; the design log rows "Inside floors to fight on", "Inside floors, slice 2", "Inside floors, slice 3" and "Inside floors: on a wide map the fight's camera holds only the server room and everyone in the fight" (top of docs/design/2026-11.md); drafts/PLAN-map-variety.md, phase 5, "Phase 5's floors, decided 2026-12-19" (slice 4 is the one to build); HANDOFF.md 2f; CODEMAP.md lines 9 and 10 ("Inside floors, slice 3" and "slice 2") and the lines for core/towerfloor.js and data/towers.js; docs/mockups/2026-12-19-inside-fights/README.md, "The words" (the arrival lines, already reviewed) and "Not settled by the mockup"; WRITING_GUIDE.md; from WORLD.md the context block at its end and the Glass Heights section ("corporate security, never guards").

What exists (slices 1–3, merged in PRs #407, #408, #409):
- data/towers.js: two shells (core, slab), TOWER_ROOMS, INSIDE_FIGHTS (only relay_courier, mode 'hold', the core tower, floors 8–60 hashed from the job id). core/towerfloor.js: towerFloor(tower, floor), kept once made; insideFloorFor(templateId, jobId, mode).
- core/runfight.js startFight sets am.insideFloor (save v136); core/multimap.js runSite returns the floor; ui/watch.js remounts on it.
- Walls block spots on inside floors only (core/fightspots.js wallsAllow). The help comes in by site.fight.helpDoor.
- ui/siteplan.js: the camera (frameFight with ground and top; fightSpan: a phone held upright frames the whole fight ground, any wider map frames the server room), the dark (darkSvg), the floor tag (floorTag, under the status pill, left out on a phone on its side), labels stepping off tokens, no route stops on a floor. tests/insidedark.test.js.
- `npm run screenshots -- <slug> --inside` captures Relay Courier dug in on a floor (portrait and 844x390).

Slice 4, in this order:
1. The fight's own words indoors. The dug-in fight says "Hold the yard" (the holdYard goal) and lists "Security guard 1" (the opposition's names). Both read wrong inside, and "guard" breaks the Glass Heights rule (corporate security, never guards). Word an inside goal and corporate security's names through the writer-reviewer agent, and use them only on a fight on a floor. Keep everything else as it is.
2. The arrival lines, worded and reviewed in the mockup's README ("The words"): help up the lift, help through the stairs, an enemy out of the service lift, the help-is-coming line with the floor, and the once-only first-inside-fight line. Wire them where the engine picks its lines today ("comes through the back door"). Choose the lift or stairs line from site.fight.helpWay, and take the floor number from am.insideFloor. Run them through the writer-reviewer again if anything changes.
3. Which jobs fight inside. Propose a list before building: Glass Heights jobs whose target is plausibly up a tower, which way-out mode (hold only, since run and gun inside is unsettled: the van would be a lift), and whether the floor comes from the job's id or from its brief. Show the owner the list with a line each, then add the agreed ones to INSIDE_FIGHTS with tests (each one reaches a floor; jobs not on the list never do).
4. More towers: one or two more shells by hand in data/towers.js, each different from the core and slab (outline, core position, lifts, stairs), with the slice 1 generator tests passing on every floor 8–60 (rooms clear, doors on faces, the cover bar, the help's way not the enemies'). Pick the tower per job (data, hashed or named).

Not in this slice: run and gun inside, a sniper through the glass, glass as breakable cover, inside floors for the walk in and out (arrival cards between floors), more rooms than the server room as targets.

Rules: player-facing text says "runner" and "tong"; any new or changed copy goes through the writer-reviewer agent; nothing hover-only; tap targets 44px; randomness through core/rng.js or the existing hashes. If the save shape changes, bump SAVE_VERSION and add a migration. This slice touches core (fight words, the job list), so run the full npm test in the background as well as npm run test:fast before every push. Add a design log row, a changelog entry, CODEMAP lines, a screenshot set (npm run screenshots -- inside-jobs --inside) with its README row, and update HANDOFF 2f and the plan. Check the fight at 390, 844x390 and a desktop width. Commits as CLAUDE.md says. Open a PR when done and ask before merging.
