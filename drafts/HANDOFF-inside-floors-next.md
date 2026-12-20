# Next session: inside floors, after slice 4

The prompt for the session after PR #410 (inside floors, slice 4). Paste it as the opening message.

---

Inside floors for Syndicate Manager, after slice 4: fix the words slice 4 left open, then mock up (don't build) the next inside features for the owner to pick from.

Read first: CLAUDE.md; the design log rows "Inside floors, slice 4" and "Inside floors to fight on" (top of docs/design/2026-11.md); drafts/PLAN-map-variety.md phase 5 (all four slices done; item 5 lists what is not yet planned); HANDOFF.md 2f; CODEMAP.md "Inside floors, slice 4" and the lines for core/towerfloor.js and data/towers.js; WRITING_GUIDE.md; from WORLD.md the context block at its end and the Glass Heights section.

What exists (slices 1–4, PRs #407–#410): four tower shells by hand (data/towers.js: core, slab, corner, side), every floor generated (core/towerfloor.js); seven Glass Heights jobs fight their Dig in and send for backup on a floor (INSIDE_FIGHTS; the tower hashed from the job's id, floors 8–60 hashed or the brief's own: A Clean Record 42, Penthouse Heist 71); the camera on the fight, the dark beyond it, the floor tag; the fight knows its floor (b.inside, save v137) and says the floor's own words (data/fightText.js 'inside.*', 'kind.corp.inside' = "security officer"); tests/insidejobs.test.js; `npm run screenshots -- <slug> --inside` captures a job in each tower.

Part 1, the words left open by slice 4 (build; every new or changed line through the writer-reviewer agent):
1. Glass Heights' "corporate security, never guards" (the owner's rule; WORLD.md's Glass Heights section still says "private guards", so propose a WORLD.md wording through the add-lore skill and ask before changing canon). Outdoors, `corp` still reads "security guard" in Glass Heights fights (and in the Silt, which also uses `corp`). Propose: "security officer" for `corp` everywhere, or only in Glass Heights. Show the owner, then build.
2. The job screen's "Guards left" counter (a run's own count, not the fight's) shows on a floor and on every Glass Heights job. Find where it is drawn and what "guards" means in the run's rules (core/battle.js, loudFightDue); propose a word for Glass Heights or for everywhere.
3. The arrival shot after the lift line on a floor: "{who} arrives shooting and drops {enemy} before anyone sees where the shot came from" follows "The lift opens on 31 and {who} steps out into the fight". Word inside variants of helpShot, helpShotSaves and their Hit forms (the shot from the lift doors), and check helpFalter ("Help coming through the door…") reads right after a lift.
Keep every other line as it is; outdoor fights keep their words unless the owner agrees otherwise in 1 or 2.

Part 2, mock up the next inside features (no build; docs/mockups/<date>-inside-next/, real frames from the game's own code where possible, README with the words through the writer-reviewer, a recommendation for each):
a. Targets other than the server room: Penthouse Heist's vault (71 floors up), A Clean Record's ward records. A room kind each in TOWER_ROOMS, its pieces, its label, and how the goal line names it ("Hold the {room}").
b. Run and gun inside: the van would be a lift that has to arrive. What the run looks like on a floor (bounding to the lift doors, the lift's arrival round, the carried), and the rule it needs.
c. The walk in and out on floors (arrival cards between floors), and whether a floor shows before the fight.
Ask the owner to pick before any of a–c is built.

Rules: player-facing text says "runner" and "tong"; nothing hover-only; tap targets 44px; randomness through core/rng.js or the existing hashes. If the save shape changes, bump SAVE_VERSION and add a migration. Part 1 touches fight words in core, so run the full npm test in the background as well as npm run test:fast before every push. Add a design log row, a changelog entry, CODEMAP lines, a screenshot set with its README row if the look changes, and update HANDOFF 2f and the plan. Check the fight at 390, 844x390 and a desktop width. Commits as CLAUDE.md says. Open a PR when done and ask before merging.
