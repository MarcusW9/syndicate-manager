# Inside floors after the lift: what comes next (2026-12-20)

`drafts/PLAN-map-variety.md` phase 5 still has three features that aren't built. They are mocked up here for the owner to choose from, along with a fix for enemies standing by the crew's lift. **The owner picked (2026-12-20):** the lift fix, the dark on the walk and the sniper as picture only are **built** (save v140); glass cover is **planned** (`drafts/PLAN-map-variety.md`, "Glass as cover: the plan"); its spots at the glass are **built** (2026-12-21, save v141: a fighter drawn at glass in about one floor fight in four), breaking the glass and part c's picture are not yet. The frames below are the proposals as mocked up.

Each frame is the real game, served by Vite, on a real job stepped to the moment shown. The proposal is staged in the page over the game's own modules and markup, for example by redrawing the dark, moving a token or drawing a pane. The game's files are unchanged. To regenerate, run `node docs/mockups/2026-12-20-inside-after-lift/capture.mjs` from the repository root. Add `a`, `b` or `c` to capture one part (each takes about a minute).

All frames are Office Data Pull on floor 16 of the slab, at 390x844 unless named `-land` (844x390).

## a. The dark before a fight

Today a floor is lit like a fight from the moment the lift opens: the fight's ground is lit and the rest is dark (`ui/siteplan.js darkSvg`). The plan asks for a second kind of dark before the fight: the floor as the crew sees it, lit only where they have been or can see into.

| Frame | What it shows |
| --- | --- |
| `01-dark-today.png` | Today, on the walk inside: the fight's ground lit, the rest dark, wherever the crew is. |
| `02-dark-lobby.png` | Proposed. The crew has just stepped out of the lift. Only the lift's lobby and a pool round the crew are lit. Every room is dark. |
| `03-dark-glimpse.png`, `06-dark-glimpse-land.png` | Halfway along. The hallway behind them stays lit along the way they came. The meeting room, whose door they passed, is **glimpsed**: a wedge of half-light through the door. |
| `04-dark-door.png` | At the server room's door. The hallway is lit all the way back to the lifts, and the server room is glimpsed through its door. |
| `05-dark-room.png` | Inside the server room: the room is lit whole. |

How it works (picture only, nothing stored, as the plan says):
- `darkSvg` takes the crew's place on the walk (`paths.inside`, then `paths.target`; the watch already moves the tokens along them). These are lit: the lobby (22 round the lift's doors), a band 24 wide along the stretch walked, a pool of 22 round the crew, and any room they stand in. Glimpsed, at about half dark: a wedge through the door of each room whose door they passed within 24. Everything else is dark at today's 0.86.
- The dark is redrawn as the watch moves the crew (a few times a second is enough; the edges are blurred).
- When a fight starts, the dark becomes the fight's, as today: the fight's ground lit, so everyone in the fight is seen. When the fight ends, the walk's dark comes back with everything seen so far still lit.
- Seen in the frames: the walk hugs the meeting room's glass, so the crew's pool spills into it (frame 03). A glass-walled room (meeting room, office) could be glimpsed whole through its glass as the crew passes, and a solid room only through its door. That is closer to what the crew would see, and the frames already nearly show it.

**Recommendation: build it.** It is picture only, needs no save change and changes no roll. Glass rooms should be glimpsed whole as the crew passes, and solid rooms only through the door. Check it at 390, 844x390 and on a desktop, with the walk's camera (`walkBox`) unchanged.

## b. A sniper through the glass

What the game does today: a long rifle on overwatch can't fire into the target zone (`indoors: false`), but the way out is an open zone, so in a fight on the way out a sniper **already fires every round on a floor**, the same as outdoors. (4–6 covering shots a fight in the runs played for this: "Turmeric takes a covering shot and catches drone 2.") The map draws the sniper on the lift's doors, because on a floor the perch is the lift (`towerfloor.js`: `points.perch` = `points.van`). Frame 10 shows the sniper's token standing at LIFTS.

| Frame | What it shows |
| --- | --- |
| `10-sniper-today.png` | Today: the sniper (Turmeric) on the lift's doors, inside the floor. |
| `11-sniper-perch.png` | Proposed. The perch is a window in the **next tower**, across the street from the curtain glass nearest the enemy being aimed at. The rifle's sight is a wedge from the perch through the glass and across the floor. The camera widens to take in the perch. |
| `12-sniper-shot.png` | The shot: a tracer from the perch, a **crack in the pane** where it went through, and the hit on the enemy. |
| `13-sniper-scope.png`, `14-sniper-scope-land.png` | The same shot with the **scope**: a round view of the target under the crosshair, top right of the map, while the shot plays. |

The perch, worked out from the floor: the curtain glass's face nearest the enemy being shot, the point on it level with that enemy moved 22 along the face (so the shot comes in at an angle), then 34 out across the street. The pane cracks where the line from the perch to the enemy crosses the glass. The crack stays for the rest of the fight, one per shot, so the glass shows where the sniper has been firing.

Seen in the frames: on a phone held upright, widening the camera to take in the perch costs little (frame 12). On its side (frame 14) the whole floor is framed and the fight gets small. So the camera should keep the fight's frame and take in the perch only while the sniper fires, the way the help's close-up does. Between shots, a mark on the map's edge where the glass faces the next tower would show where the sniper is.

Words (writer-reviewed drafts). On a floor, the long rifle's covering shot says where it comes from and mentions the glass. These replace `overwatchHit`, `overwatchCrack` and `overwatchMiss` in `src/data/fightText.js` only for the rifle on a tower floor; a drone's covering shot keeps today's words, because a drone is not in the next tower.
- Hit: **{who} fires from the next tower and catches {enemy} through the glass.**
- Armour cracked: **{who} fires from the next tower and cracks {enemy}'s armour through the glass.**
- Miss: **{who} fires from the next tower and misses {enemy}. The glass cracks.**
- The perch's label on the map: **NEXT TOWER**. The scope's label: **SCOPE**.

Two ways to go:
1. **Picture only** (no rule changes): the perch is drawn in the next tower, with the crack and the scope and the lines above. The sniper fires exactly as today. No risk change, no sims.
2. **A rule**: only enemies the perch can see through the glass can be shot (no wall or core between). Fewer shots on deep floors mean more risk for the crew. That needs the death-rule sims (`tests/deathrule-*.test.js`), `scripts/sim-sniper.mjs`, and a measure of how many enemy spots the glass can see on every floor of the four towers.

**Recommendation: 1, picture only, now.** It fixes a picture that is wrong today (a sniper on the lift's doors) without touching the numbers. Leave 2 unless playtests say the sniper is too strong indoors.

## c. Glass as breakable cover

The idea: a meeting room's glass partition is half cover, and a hit through it breaks it, so the cover becomes open.

| Frame | What it shows |
| --- | --- |
| `20-glass-cover.png` | Staged: a runner just inside the meeting room's glass, the enemies outside. The pane in front of them is lit and tagged **GLASS · HALF COVER**. |
| `21-glass-broken.png`, `22-glass-broken-land.png` | An enemy's hit through the pane: the pane gone from the plan, its shards on the floor, the tag **GLASS BROKEN · IN THE OPEN**. |

The numbers:
- **How often it would apply today: almost never.** Walls already keep each side's spots on its own side of them (`fightspots.js wallsAllow`), so a glass pane rarely stands between a fighter and the other side. Over the four towers' office floors 8–60 (212 floors), with each side's first spots (the crew's best 3, the enemies' first 4), a glass partition within 12 of an open spot and across the line to the other side shows up on **6 of 212 floors**: 1 crew spot in 636 and 5 enemy spots in 848. The slab has none. **The frames are staged:** no spot puts a runner there today.
- **What one pane is worth.** Half cover is 2 on the d20, so a shot at someone behind it hits 10 points less often (`FIGHT.cover.half`). Glass that breaks on the first hit, against one shot a round for 4 rounds, saves 0.20 hits at a 55% shot (2.20 hits in the open, 2.00 behind glass, 1.80 behind a desk that never breaks). At 45% it saves 0.24, and at 65% 0.17. So a glass pane is worth about half as much as a desk that never breaks.
- **To make it matter**, the spot generator would have to put spots behind glass on purpose: inside a glass room whose door opens onto the fight, at the pane. That reworks the floors' spots and the cover bar (`towerfloor.js BAR`, checked on every floor 1–120 of each tower). Floors already saved would change, so it needs a new `lay` and a save bump.
- **The sims it would need:** the death rule (`tests/deathrule-1.test.js`, `-2`, `-3`: no death on cautious or steady without a call-in), the floor tests (`tests/towerfloor.test.js`, `tests/insidejobs.test.js`, `tests/insidewalk.test.js`: the cover bar on every floor), `tests/fightspots.test.js` (spots off the floors unchanged), and `scripts/sim-fight-feel.mjs` and `scripts/sim-heights-mix.mjs` for hurt rates and rounds a fight on Glass Heights' inside jobs, before and after.

Words (writer-reviewed drafts). The pane's tag uses the round screen's cover words ("half cover", "in the open"): **GLASS · HALF COVER**, then **GLASS BROKEN · IN THE OPEN**. In the feed: **{enemy}'s shot shatters the glass in front of {target}. {target} is in the open now.**

**Recommendation: don't build it now.** With today's spots it changes about one fight in thirty-five, and in that fight it is worth about half a desk. Building it properly means new spot rules, a cover-bar re-check and a save bump. If the owner wants glass to matter, the generator change (spots at the glass) should be its own slice first, with the sims above, and the breaking added after.

## The enemies by the crew's lift (measured, a fix to pick)

The playtest note said the slab's service lift is beside the passenger lifts, so enemies could arrive next to the crew's lift on a run. Measured over the four towers and the seven jobs (office floors 8–60, floor 42's records room and floor 71's penthouse, every floor checked, plus 256 runs played to the lift):
- **No arrival comes out within 40 of the passenger lift's doors** on any tower. The enemies' nearest way in is 79 off (on the corner tower), and the slab's service lift is 153 off.
- **On the slab, the enemies' spots reach the lift.** On 31 of its 53 office floors, the enemies have a spot 27–40 from the lift's doors, and in 12 of 64 runs there an enemy stood on one. The other three towers have no such spots, and neither do the records room and the penthouse.

The fix: on a job's floor, no enemy spot within 40 of the passenger lift's doors (today's rule keeps only the lobby clear). Dropping those spots leaves three slab floors (22, 32, 41) under the enemies' cover bar, so the generator rolls those three again. The floors' layout comes from the tower and the floor number, so a floor already saved mid-job would change: the fix needs `lay: 3` and a save bump (a floor already in a save keeps lay 2). No other tower changes.

**Recommendation: build the fix.** On a run the crew is racing for the lift, so an enemy already standing at its doors makes the run look wrong. The fix changes nothing on the other three towers.
