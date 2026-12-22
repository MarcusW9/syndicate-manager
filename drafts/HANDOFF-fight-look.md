# Next session: the fight look, slice 2 (small bodies on tower floors, playable)

Paste everything under the line as the opening message.

---

The fight look for Syndicate Manager, slice 2: put the small people on the tilted tower floors, playable in all seven tower jobs, behind a "New fight look" setting that starts off. Then stop and let me play it on my phone.

Read first:
- `CLAUDE.md`
- `drafts/PLAN-fight-look.md` (rules for every slice, then slice 2)
- `docs/mockups/2026-12-22-tilt-floors/README.md` (slice 1: what it showed and what is weak) and `docs/mockups/2026-12-22-job-fight/README.md` (the bodies, round by round)
- the 2026-12-22 fight look rows at the top of `docs/design/2026-11.md`
- `CODEMAP.md` lines for `tilt.js`, `siteplan.js`, `fightstage.js` and `figure.js`

Settled by me: join the Docks crates in the rules (slice 3), drop the portraits from the map at the end, raids last and only if they run well on a phone. On slice 1's floors and the size of the people: "Looks ok for now". Keep the mockup's size (0.74) and ask me again once I can play it.

What exists:
- `src/ui/tilt.js` `tiltSite(site)` gives `{ ground, dark, things, far, labels, box }` as strings and data. Only `scripts/preview-tilt.mjs` and `tests/tilt.test.js` use it. Draw order: ground, dark, then things and people sorted together by depth (a thing's `base` against a person's feet, `FEET` below their spot), then labels.
- A thing with `fades` goes to 0.4 while it covers someone. Walls stand in short lengths so each fades alone.
- `docs/mockups/2026-12-22-job-fight/`: `rig.js` (poses), `bodies.js` (`WEAR` uniforms, machines, cover and aiming, `tick`), `build.mjs` (the patches the mockup made to `fightstage.js`, `siteplan.js` and `figure.js`; the wider camera is one of them). `preview-tilt.mjs` shows `Bodies` running on `tiltSite`'s things.

Build: slice 2 of the plan, as written there. Also:
- `tiltSite`'s `box` is taller than the site: the far glass and the city rise 32 above the floor's top edge. The camera (`frameFight`, `EDGE_PAD`) has to allow for it.
- The next tower's window (`nextTowerSvg`, the sniper) is still drawn for the flat map and was left out of slice 1. Check it against the city and the building's front.
- The walk's dark (`walkDarkInner`) and the panes breaking (`fs-panes`) are made for the flat map too.
- `tiltSite` splits what stands from what is drawn flat by the fight's ground, so a unit coming in from outside it walks over flat things.
- What slice 1 left weak: penthouses and wide floors with no desks look plain (add flat things only, such as carpet runners, inlays, cables and lamplight, never anything that looks like cover), and doors seen edge on are hard to read (a bigger floor marking).
- Measure speed with nothing else running, at 4x CPU slowdown. A floor is 48 to 96 thousand characters of SVG and took 10 to 20 ms to make on a desktop. Not measured on a phone.

Seen and left alone: on 9 of 1,184 side rooms a neighbouring room's wall runs across the door (`core/towerfloor.js`; for example the core tower, floor 12, room `r4`). Never the target room. Changing it would move the floors of jobs already under way, so ask me first.

Rules: picture only, no roll, cover, spot, route or death rule changes. Nothing in the save (a setting is a preference, not game state), no `Math.random()`. A place the new look doesn't cover falls back to today's map and portraits. Player-facing text says "runner" and "tong"; the opposition in Glass Heights is "corporate security". Check at 390x844 and 844x390. Design row, changelog entry, screenshots, the full `npm test`, one pull request. Commits under my name only, as `CLAUDE.md` says.
