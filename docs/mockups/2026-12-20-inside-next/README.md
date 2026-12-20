# Inside floors: what comes next (2026-12-20)

Three features `drafts/PLAN-map-variety.md` phase 5 item 5 leaves unplanned, mocked up for the owner to pick from. **Nothing here is built.** Each frame is the real game (served by Vite) on a real job stepped to the moment shown; the proposal is applied in the page, on top of the game's own modules, just before that moment (a room refitted, a fight's mode switched, the floor set earlier). The game's files are unchanged. Regenerate from the repository root with `node docs/mockups/2026-12-20-inside-next/capture.mjs` (or `… capture.mjs a`, `b` or `c` for one part; about a minute each).

The recommendation for each part is at its end. **The owner picks before any of a–c is built.**

## a. Targets other than the server room

Two of the seven inside jobs are not after a server. Penthouse Heist's brief is a vault behind a scroll painting in a penthouse study, 71 floors up. A Clean Record's is a records room behind the nurses' station of a private ward on the forty-second floor. Today both fight round a server room.

| Frame | What it shows |
| --- | --- |
| `01-study.png`, `02-study-land.png` | Penthouse Heist, floor 71 of the narrow tower, dug in (round 1). The target room is a **study**: bookcases along the glass, a desk on a rug, the vault (a safe and a gun locker for now) against the side wall. The floor tag reads FLOOR 71 · STUDY and the goal line reads **Hold the study**. |
| `03-records.png`, `04-records-land.png` | A Clean Record, floor 42 of the corner tower, dug in. A **records room**: the terminal and a filing wall at the back, and the nurses' station counter just inside the door, which is cover for whoever holds the door. FLOOR 42 · RECORDS ROOM, **Hold the records room**. |

What it needs:
- Two kinds in `data/towers.js TOWER_ROOMS`: `study: { label: 'STUDY', glass: false }` and `records: { label: 'RECORDS ROOM', glass: false }`. The floor tag already reads the label (`ui/siteplan.js floorTag`).
- Their pieces, in `core/towerfloor.js fitRoom` (a case each, as `server` has): the study gets two bookcases (`shelving`), a `desk` on a `rug` and the vault; the records room gets a `terminal`, a filing wall (`shelving`) and a counter (`barCounter`) by the door. The frames use a `safe` and a `gunLocker` for the vault. A **vault door** piece (a round door set in the wall, full cover) and a **scroll painting** would be new art in `ui/furniture.js`.
- A job names its room: `INSIDE_FIGHTS.penthouse.room = 'study'`, `a_clean_record.room = 'records'`. The generator's step 2 already picks the target room by size; it would mark that room with the job's kind and not `server`. Every other job keeps the server room.
- The goal line from the room: **Hold the {room}**, the label in lower case ("Hold the study", "Hold the records room"; `inside.goal` gets a `{room}` slot). The help lines, the arrivals and the line about the dark don't name the room and stay as they are.
- No save change: the floor is made again from the tower and the floor number, and `b.inside` doesn't hold the room.

Seen in the frames:
- The study is small (96 by 70 on this floor), so the runners dig in at its door and only one stands inside. It fights like the server room.
- Penthouse Heist's brief is a home (thick carpet, white marble), and floor 71 is still an office floor with desks round the study. A **penthouse floor** (no desks: sofas, rugs, an aquarium, a dining table, a bedroom and a study along the glass) is a second, larger step.

**Built 2026-12-20** (the owner's pick; design log "Inside floors: the target room"). **Recommendation:** build both room kinds and the `{room}` goal now, as one small slice (the vault drawn with the pieces that exist; the vault door and the scroll painting when the art is made). Leave the penthouse floor for later, as its own slice.

## b. Run and gun inside

Today a run and gun on these jobs is fought outside, by the van. Inside, the van would be a lift that has to arrive.

| Frame | What it shows |
| --- | --- |
| `05-run-start.png`, `06-run-land.png` | Office Data Pull's way out, played as **run and gun on its floor** (floor 17 of the slab), with the ride named "lift". |

The engine already plays it: on a floor, the van's point is the passenger lift's door (`towerFloor`'s `points.van`), so the run bounds cover to cover towards the lifts and the carried go in at the carrier's side. The frames also show three problems:
- **On this floor the server room is beside the lifts.** The crew stands at the lift doors from round 1, so there is no run. A run inside needs ground to cross.
- **The fight's ground doesn't reach the lift** on most floors. The camera and the dark are fitted to the target and the floor in front of its door, so the lift can sit at the edge of the light, or in the dark.
- At the end the van's mark on the map read **LEFT BEHIND** over the lift doors, although everyone got in (`ui/fightstage.js`, `stage.vanLeft`). Check this before building; it may happen outdoors too.

The rule it needs:
- **The lift is the van.** It is called when the crew runs, and reaches the floor at the end of round 3 (`FIGHT.run.vanRound`, as the van). It keeps its doors open for one round and holds for anyone still down outside (`runHeld`, as the van). Everyone who goes down is carried, as outside. There are no new numbers, and no new risk.
- **The lift is the passenger lift the crew came up in.** The enemies use the service lift and the stairs, as in a dig-in.
- **The run needs ground to cross.** On a run, the generator puts the target room on a wall away from the lifts (at least 120 apart), and the fight's ground stretches from the target's door to the lift doors, so the camera holds both and the light covers the run.
- The ride is the lift: `b.ride = 'lift'` on a floor. Most of the van's lines read right with it ("{who} breaks for the lift.", "{who} gets {target} moving towards the lift.", "{target} is carried into the lift.", "The lift left without {who}."). Three lines need inside wording:

| Key | Outside | On a floor |
| --- | --- | --- |
| `vanIn` | The getaway {ride} pulls in: the planned way out. Everyone makes for it, and it leaves at the end of round {leaves}. | **The lift reaches the floor: the way out. Everyone makes for it, and its doors close at the end of round {leaves}.** |
| `runHeld` | The {ride} waits while they get {outside} aboard. | **The lift doors stay open while they get {outside} in.** |
| `end.runOut` | Everyone made it to the {ride}, and anyone who went down was carried aboard. | **Everyone made it into the lift, and anyone who went down was carried in.** |

On the map, the van's mark becomes **LIFT T−2** (`stage.van` with the ride), drawn on the lift doors.

**Built 2026-12-20** (the owner's pick, all seven jobs; design log "Inside floors: the floor is the job's"). LEFT BEHIND was the van's "can't wait" line, said on every run with someone still running, outdoors too: a run no longer says it. **Recommendation:** build it after a, with the ground rule above. Without the ground rule the run is either over at once or fought in the dark.

## c. The walk in and out on a floor

Today the watch shows the street map until the fight starts, then moves onto the floor. The floor could show from the moment the crew steps out of the lift.

| Frame | What it shows |
| --- | --- |
| `20-walk-inside.png`, `20-walk-inside-land.png` | A Clean Record on its walk inside, before any fight: the crew is on floor 42, at the lift doors. The whole floor is framed, with the dark beyond the fight's ground as today. |
| `21-walk-target.png`, `21-walk-target-land.png` | The same job at the target. |
| `22-arrival-card.png` | The **arrival card** as the map changes to the floor: **UP TO FLOOR 42** stamped over the map for a moment, and in the feed the floor as a heading (**Floor 42**, the stop heading multi-map jobs already use) over the job's own line about getting there. |

What it needs:
- **A floor is the job's, not only the fight's.** On an inside job, the watch moves onto the floor when the crew reaches the zone inside (`am.insideFloor` set there, not in `startFight`). The approach stays on the street. A stealth run that never fights still walks the floor. Every fight from then on is fought on it, not only the dig-in. That is a bigger change than it looks: a loud fight on the walk inside would be fought on the floor too, which no slice has tested yet.
- **The walk out** stays on the floor up to the lift (the route back is already on the floor: `paths.out`), then the map goes back to the street with **DOWN TO THE STREET** (or, after a run, the lift's own line).
- **The card:** the feed heading is the wording that already exists for a new map (`wf-stop`, `core/multimap.js`); the stamp over the map is new. It is shown for about a second and a half, and tapping it clears it. No rules read it.
- **The dark before a fight:** the frames show the dark as the fight has it. The plan's other dark (rooms dark until the crew walks in, the hallway lit where they've walked) is not built. With the floor shown on the walk, it would be the next thing to want.
- No save change: `am.insideFloor` is already saved (v136); a save made mid-walk that doesn't have it shows the street, as today.

Seen in the frames:
- In portrait, with the whole floor framed, the floor tag sits on the top row of rooms and covers a label (FLOOR 42 · SERVER ROOM over RECORDS ROOM's row in frame 20). On the walk the camera would need to keep clear of the band of pills at the top (`frameFight`'s `top`), as it does in a fight.

**Built 2026-12-20** (the owner's pick; the dark on the walk is the fight's). **Recommendation:** decide whether the floor belongs to the job (c) before building b, because c changes where every fight on those jobs happens. If yes, build the floor on the walk and the arrival card together, with tests for a loud fight on the floor. If the owner would rather keep only the dig-in inside for now, skip c and build a and b.
