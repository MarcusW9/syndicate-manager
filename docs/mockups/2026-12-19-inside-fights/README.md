# Fights inside a building (2026-12-19)

Phase 5 of `drafts/PLAN-map-variety.md` ("fully-inside floors, the dark and the close camera"), proposed with mockups before it is built, as `HANDOFF.md` 2f asks, and aimed at fights. The next build is a backup call inside a fight (`drafts/OPTIONS-core-loop.md` G1): a crew that went loud digs in, and the player lets them handle it or sends another runner from the tong, who arrives a few rounds later. The day hub's mockups (`docs/mockups/2026-12-19-day-hub/`, frames 24–36) put that fight on floor 31 of a Glass Heights tower, but there was no inside floor to fight on: the fight played on the tower's footprint (rooftop, security queue, service road). Nothing is decided or built; nothing in `src/` changed.

**One fight, three floors.** Every frame is the same real fight. A Glass Heights job (Relay Courier, seed 3; Test Card, Cleaver and Typhoon) is stepped to its target, goes loud and digs in ("Dig in and send for backup", built earlier today), so Sea Cucumber and Teak are on the way and arrive in round 4. Staging, said here: a hound drone and a gun drone are added to the job's own force (two corporate security and a drone), the crew start unhurt so the rounds reach the arrival, and the fight's spots (`b.spots`) are swapped for the floor's. Glass Heights fields drones and corporate security, never guards.

**How the frames are made.** `floors.mjs` builds the three floors as ordinary sites (the shape `data/sites.js` uses: shapes, furniture, paths, posts, labels), so the game's own site plan draws them with the furniture pack (`ui/furniture.js`) under Glass Heights' night mood. `stage.mjs` stages the fight in node. `capture.mjs` loads it into the game served by Vite and plays it with Next round; three modules are patched in memory as they load, never on disk: `core/multimap.js runSite` returns the floor, `core/runfight.js stageOf` takes the help's door from the floor (`b.spots.helpDoor`), and, for the dark frames only, `ui/siteplan.js frameFight` frames the fight's room. `build.mjs` draws the annotated look sheets from the same parts: the site plan, the staged fight's layout (`core/fightmap.js layoutFight`), the runners' portraits (`ui/art.js`), the drones' (`ui/machineart.js`) and security's (`ui/foeart.js`), and the game's stylesheet. New site classes (curtain glass, glass partitions, lifts, stair doors, pillars, the dark, the floor tag) are in `inside.css`.

**Round 2 (at the end, frames 29–52)** follows the owner's direction after round 1: every building its own layout, every floor in it different, the stairs and lifts in the same place on each floor of one building. Two towers, two generated floors each, as real fights.

Regenerate from the repository root (needs `npm ci` once): `node docs/mockups/2026-12-19-inside-fights/build.mjs` for 01–06, then `node docs/mockups/2026-12-19-inside-fights/capture.mjs` for 07–28 (about 15 minutes; it writes scratch frames to `raw/`, which is not kept (delete it after)). Round 2: `node docs/mockups/2026-12-19-inside-fights/build-towers.mjs` for 29–32, then `ROUND=2 node docs/mockups/2026-12-19-inside-fights/capture.mjs` for 33–52.

## The three looks

Each sheet shows the floor, its cover outlined by grade (solid full, dashed half), the spots each side can take (cyan dots runners', red squares enemies'), everyone where the engine stands them at the start, the enemies' way in (amber), the help's way in (white) and the fight's room (violet, the room the camera frames in the dark).

| File | Look | What it shows |
| --- | --- | --- |
| `01-look-a.png` | **A · By hand** | One floor written down in full, like a district's parts in `data/sites.js`: the lifts and service stairs in a core on the west wall, reception, two columns of desks back to back, pillars, a glass meeting room, the server room behind a solid wall on the east, the fire stairs beside it. The spots are chosen by hand: the crew round the server room's door, the drones out among the desks. Drones come up the two lifts and the service stairs; the help comes through the fire stairs' door, behind the crew. |
| `02-look-b.png` | **B · Generated rooms** | `data/places.js`'s split into rooms with an office kit: a lift lobby on the south wall, offices and a lab, the server room as the deepest room, each furnished by `furnishRoom`. The spots come from the furniture marked as cover through `core/fightspots.js`, as `placeSite` gives Kidnap Rescue's stops today, kept to the server room. The drones follow the crew in by the door from the lobby; the help gets a fire stairs door on the room's outside wall. |
| `03-look-c.png` | **C · Fixed shell** | The tower's shell drawn once: a core in the middle (passenger lifts north, the service lift and stairs south), four pillars, the curtain glass. The floor's key picks which side the server room is on and what fills the other bay (desks in rows, a glass meeting room or an office), furnished from the pack. Spots from the furniture and the pillars. Drones come up the service lift and stairs; the help comes up the passenger lift. |
| `04`–`06-look-*-land.png` | Landscape, 844×390 | The same three sheets with the plan beside the text. |

How each is made, and what it means for `core/fightmap.js`:

| | A · By hand | B · Generated rooms | C · Fixed shell |
| --- | --- | --- | --- |
| Cover and positions | Placed by hand per floor: the spots are data on the floor. | Generated from the rooms; spots from the furniture's cover. | The shell's pillars by hand, the rest from the generated fit-out. |
| `stageSpots` | Returns the floor's own spots as written, with `entrances` and `helpDoor` named on the floor. Nothing new to compute. | Needs walls that block: `fightspots.js` reads rects and ignores walls (they are lines), so a spot can stand through a wall in the next room. Spots must be kept to the fight's room and its doorways (done here with blocked rects, `roomSpots`). | As today on the furnished floor, plus two small changes below. |
| New on a piece | Nothing. | Nothing. | A piece or pillar can name its own grade (`grade: 'full'`). Today anything 24 long or more counts as full, so a 26-wide desk is full cover and a 12×12 pillar half. |
| Ways in | Named on the floor (lifts, stairs), not `edgeFrom` the map's edge. | The fight room's doors; a dead-end room needs a second door for help, or help and drones share one. | Named on the shell: the service lift and stairs for theirs, the passenger lift or the fire stairs for ours. |
| Work | Every floor by hand; a handful of floors repeat. | No drawing; endless floors. | The shell once per tower; floors vary. |
| The fight | The best fights: room to move, cover on both sides. | Cramped: a room about 100×110 with three runners, five enemies and two arriving; little cover on the drones' side (on one of three keys tried, none at all). | Room to fight in the open bays; the lifts are always in the middle, so players learn the building. |

All three also need (any inside fight):
- `b.spots.helpDoor` (where help comes in) and `runfight.js stageOf` reading it, in place of today's point 40 behind the crew. `b.spots` is saved, so this is a new optional field: an old fight without it keeps today's door. Bump `SAVE_VERSION` with it, per the rules.
- `site.inside: true`, with the lift as the van's point and no perch or rifle sight (an overwatch on the roof across the street could stay, but it would need its own rule).
- Today's Dig in arrival shoots from 140 units beyond the door (`fightstage.js`, `helpShot`'s `from`). Inside, that is through the wall into the next building; it should come from the door itself (the lift car, the stairwell).
- The lift labels and the door words below.

## Real fights on each floor

Played in the game. "Help shot" is today's Dig in arrival (the owner's pick of 2026-12-19): the camera closes on the enemy the help will drop, the shot comes in, then the helpers run in.

| File | What it shows |
| --- | --- |
| `07-a-fight.png` | A, round 1. The camera frames everyone, as today: the open floor and the server room, the core cut at the left edge. The crew hold the server room's door; the drones and security spread among the west desks. |
| `08-a-help-shot.png` | A, round 4: the close-up on the enemy the help drops. |
| `09-a-help-in.png` | A, the helpers in from the fire stairs, beside the server room. |
| `10-b-fight.png` | B, round 1. Everyone in the one small server room, the next rooms in view round it. Tokens overlap. |
| `11-b-help-shot.png`, `12-b-help-in.png` | B's arrival through the fire stairs door on the room's north wall. |
| `13-c-fight.png` | C, round 1. The crew on the west half (server room and the desks in front of it), the drones by the service lift. The camera has to pull out to most of the floor: the tokens are small at 390. |
| `14-c-help-shot.png`, `15-c-help-in.png` | C's arrival from the passenger lift. |
| `16`–`18-*-fight-land.png` | Landscape, 844×390, round 1 of each: the map left, the round screen right. |

## The dark and the close camera in a fight

The approved phase 5 look (`docs/mockups/2026-11-23-dark-floors-*`): rooms dark until the crew walks in, the camera close on the crew, kept inside the building. In a fight, as drawn here:
- **The camera zooms out to the room the fight is in**, not just to the tokens: `frameFight` frames the room and everyone in it together (the patch above). After the fight it closes back on the crew.
- **Dark beyond the room's walls**, with a soft edge, and a little light leaking from each of the room's doors: the ways in are where you look.
- **Everyone in the fight is drawn above the dark**: an enemy standing just outside the room, or coming in through a door, is still seen. Enemies still on their way are not in the fight yet, so they don't appear until they arrive (as today). Nothing that can shoot at the crew is ever hidden.
- **A floor tag** in the map's corner, "FLOOR 31 · SERVER ROOM", like the dark-floors mockup's "1/F · UPSTAIRS".

| File | What it shows |
| --- | --- |
| `19-a-dark.png`, `20-a-dark-help-in.png` | A in the dark: the camera holds the north half of the open floor and the server room; the south desks, the meeting room and the fire stairs dark (the stairs' door glows where the help will come in). Everyone in the fight stands in the lit part. |
| `21-b-dark.png`, `22-b-dark-help-in.png` | B in the dark: the server room alone lit. The camera barely moves (the room is the fight); the next rooms show through the dark as faint shapes. |
| `23-c-dark.png`, `24-c-dark-help-in.png` | C in the dark: the west half lit; the east bay and the core dark. The tokens are larger than in 13, since the camera holds half the floor. |
| `25`–`27-*-dark-land.png` | Landscape, 844×390, in the dark. |
| `28-c-dark-land-help-in.png` | C's helpers in, in landscape, at the moment a call-in opens. |

## Phone and landscape

- **390 wide.** The room camera helps C most: in the lit frame (13) the camera pulls out to most of the floor and the tokens are small; in the dark (23) it holds the west half and they are larger. A's fight already fills most of its frame, so 07 and 19 differ mainly in what is dark. B's fight is one room either way.
- **844×390.** The map is a strip beside the round screen; the room camera keeps it from being the whole floor at a small size. When a call-in opens (someone at death's door), the game scrolls the page to the card and the map slides under the top bar; the frames here scroll it back into view. That is today's behaviour on every fight in landscape, not new here, but an inside fight with the camera on one room makes it more noticeable.
- **The floor tag in landscape** sits on the crew (25): the map's strip is short, and its bottom right is where the fight is. On a phone on its side it would go top left under the status pill, or be left out.

## The words

Through the `writer-reviewer`. Applied to the frames: the labels FIRE STAIRS, SERVICE STAIRS, MEETING ROOM, SERVICE LIFT (not "stair", "Meeting", "Service"), and the floor tag "FLOOR 31 · SERVER ROOM" (not "31/F", which the game uses nowhere else). Proposed for the feed, not in the frames (the engine still says "comes through the back door"):

| Line | Text |
| --- | --- |
| Help up the lift (`helpIn`) | The lift opens on 31 and {who} steps out into the fight. |
| Help through the fire stairs | {who} kicks open the door from the fire stairs and joins the fight. |
| An enemy up the service lift (one line each, as arrivals are now) | The service lift opens and {kind} {n} comes out. |
| While help is coming, inside | Help is coming up: {who} will be on 31 in {n} rounds. (Next round: "…will be on 31 next round.") |
| The first inside fight, once | Inside a building, the map lights only the room you're fighting in, and the rest of the floor stays dark. Every runner and enemy in the fight is still shown, wherever they stand. |

Not yet worded: the round screen's goal still says HOLD THE YARD inside a tower (the dig-in's `holdYard` goal); it wants an inside word, through the reviewer.

"Comes out shooting" was dropped: the shot has its own line (`helpShot`), which only shows when the helper fires.

## Recommendation: C, the fixed shell

C gives the fights A gives without drawing every floor. The open bays leave room to move and cover on both sides, which B's generated rooms don't (its rooms are too small to fight in, and it needs walls that block before its spots can be trusted). A tower that keeps its core, lifts and pillars on every floor reads as a real building: the lifts are always in the middle, so where the drones come from (the service lift) and where help arrives (the passenger lift) is learnable, which is what makes "send another runner from the tong" a picture the player can see coming. It reuses what exists (`furnishRoom`, `fightSpots`, the furniture pack), and its changes to `core/fightmap.js` are small: a grade on a piece, ways in and the help's door named on the floor. A hand-made floor (A) can still sit on top of it later for a job's own set piece.

## Not settled by the mockup

- **Which jobs fight inside.** Relay Courier is staged here; which Glass Heights jobs (or the multi-map stops) get an inside floor, and whether the floor number comes from the job.
- **Run and gun inside.** Its van is the lift here; running for a lift that has to arrive is a different rule.
- **The overwatch.** There's no perch inside; a sniper across the street through the glass is one idea, and would need its own rule.
- **Glass.** The partitions are pictures here and stop nothing; whether glass is cover (and breaks) is a rule for later.
- **The arrival shot's direction** (above): from the door, not from beyond it.
- **Tokens overlapping** in B's small room.
- **The route's numbered stops** (1 to 4) still show during the fight, as on every map today; inside, with the camera on one room, they may be better hidden in a fight.
- **One tower shell or several.** C uses one; Glass Heights would want two or three.

## Round 2: two towers, a new floor every time

After round 1 the owner liked A's hand-made look best and set the rule (2026-12-19): buildings differ a lot; every floor inside one differs too; within one building the stairs (the core) stay in about the same place on every floor, as in a real tower. So each building gets its own shell drawn by hand, and a generator lays out every floor inside it, aiming at A's look: rooms against the glass, desks in clusters with aisles, the server room behind a solid wall.

**How it's made** (`towers.mjs`). A shell is drawn once per building: its outline, the core (lifts, service lift, stairs), the pillars, and which stretches of outside wall rooms may be built against. A floor comes from the building and the floor number, so floor 24 is the same floor every time:

1. Rooms along the glass, a wall at a time: a room (62–132 long, 46–80 deep), or a stretch left open, until the wall is used up. Never in front of a lift or stair door, never on the core.
2. The target: first a wall, then a room on it deep and long enough, so the server room moves round the floor. The rest become meeting rooms and offices (glass) or a pantry or store room (solid).
3. A door on each room's inner face, clear of the pillars.
4. The runners' way in: off the passenger lift, across the floor to the server room's door. It stays clear of desks.
5. Desks back to back in clusters of four (or two where four won't fit), packed row by row with an aisle between, facing north–south or east–west for the whole floor; now and then a sofa and a plant instead. Rooms get their own pieces (racks in rows in the server room, a holo table in a meeting room, the pack's kits for the rest).
6. The fight's ground: the server room and the open floor in front of its door. The enemies come up the service lift and the stair nearer the fight; the runner sent for comes in by the nearest way they don't use (the passenger lift on most floors, a stair on some).
7. A bar the floor must meet: at least 3 covered spots for the runners, 2 for the enemies, and the two sides 70 apart. Otherwise the generator tries the floor again with the next roll (up to 12 times) and keeps the best.

**What it means for `core/fightmap.js`.** `stageSpots` as today, on the generated floor, plus what round 1 already found: the floor names its ways in and the help's door (`entrances`, `helpDoor`), and spots must stay in the fight's ground. Here that is done with hidden blocked rects: everything outside the fight's ground and every other room is blocked, and the server room's wall either side of its door counts as full cover, so the runners dig in round the door. A build would make walls block in `fightspots.js` instead. The generator is pure and seeded (`hashRng` on building and floor), so it can live in `core/` beside `data/places.js`'s floor plans.

**The numbers** (`node docs/mockups/2026-12-19-inside-fights/towers.mjs`, 200 floors of each):

| | Tower 1 (centre core) | Tower 2 (long slab) |
| --- | --- | --- |
| Floors that meet the bar | 198 of 200 | 156 of 200 (the rest keep their best try) |
| Rooms a floor | 4.4 | 2.9 |
| Runners' spots in cover | 8.3 | 7.3 |
| Enemies' spots in cover | 4.2 | 3.1 |
| Server room against | north 72, south 62, east 40, west 26 | north 121, south 72 |
| The runner sent for comes by | the lifts 189, a stair 11 | the lifts 193 |

### The towers

| File | What it shows |
| --- | --- |
| `29-tower-1.png` | **Tower 1, a square tower round a central core.** The core: two passenger lifts facing north, the service lift south, a stair each side; four pillars. Floors 24 and 34 with the fight staged (the real layout, portraits and drones), then six more floors of the same tower, small: the core stays put, the rooms and desks move every time. |
| `30-tower-2.png` | **Tower 2, a long thin slab.** The lifts in the middle of the north wall, a stair in each end, the service lift in the north-east corner, a row of pillars. Floors 10 and 15 staged, six more small. |
| `31-tower-1-land.png`, `32-tower-2-land.png` | The same at 844×390: the two fight floors side by side, the six more in a row. |

On the sheets, amber is the enemies' way in (the service lift), the dashed white arrow the runner's (the lifts), violet dashes the fight's ground. The tags on the plans are mockup notes, not game text.

### Real fights on the four floors

The same fight as round 1 (Relay Courier dug in, two runners on the way, arriving in round 4), on each floor. The dark and the room camera as round 1 (`capture.mjs` with `ROUND=2`).

| File | What it shows |
| --- | --- |
| `33-t1-24-fight.png` | Tower 1, floor 24, round 1, lit. The server room in the north-west corner; the runners round its door and among the desks in front; the enemies come round the core from the service lift. |
| `34`–`36-t1-24-dark*.png` | The same in the dark: the north-west quarter lit, the camera on it; the close-up as help comes; the two runners in from the lifts. |
| `37-t1-24-dark-land.png` | Landscape, in the dark, with the floor tag. |
| `38-t1-34-fight.png` | Tower 1, floor 34: the server room on the east wall, the fight in the east half. The same core, a different floor. |
| `39`–`42-t1-34-*.png` | Floor 34 in the dark, the help coming, landscape. |
| `43-t2-10-fight.png` | Tower 2, floor 10: the server room on the north wall beside the service lift, the fight across the slab's east half. |
| `44`–`47-t2-10-*.png` | Floor 10 in the dark, the help coming, landscape. |
| `48-t2-15-fight.png` | Tower 2, floor 15: the server room on the south wall at the west end; the enemies come in by the west stair and gather among the desks in the north-west. |
| `49`–`52-t2-15-*.png` | Floor 15 in the dark, the help coming, landscape. |

**What the frames show.**
- The floors read as office floors, and each one differs: the four fights stand in four different places, with the core where you expect it.
- The generated floors are a little sparser than A: fewer pieces, more open carpet. Denser desk packing is a dial.
- At 390 wide the fight's ground is about half a floor, so the room camera (the dark frames) holds tokens at a readable size. A whole floor at once (the lit frames on tower 1) is small.
- Floor 15: the runners sent for come up the lifts, next to where the enemies stand. The rule picks the nearest way the enemies don't use; it should also keep away from the enemies' side, or use the far stair.
- Tokens bunch up where the enemies' post sits among a desk cluster (floor 15), as B did in round 1.
- The enemy list on the round screen still says Security guard 1: the engine's name for corporate security, unchanged here.

**The words.** The new map labels went through the writer-reviewer: OFFICE, PANTRY, STORE ROOM kept; both core stairwells are STAIRS (which one the enemies use changes floor to floor, so naming one SERVICE and the other FIRE would promise a role neither has; both fit at 24 wide). The floor tag keeps round 1's pattern (FLOOR 24 · SERVER ROOM). On the sheets, the tags were reworded to say who comes in where (ENEMIES · SERVICE LIFT, RUNNER · LIFTS).

### Recommendation for round 2

Build it this way: a shell per building by hand, every floor generated in it. It keeps A's look closely enough (rooms on the glass, desk clusters, a server room behind a wall) and gives what the owner asked for: buildings that differ, floors that differ, a core that stays put. The work is one shell an afternoon (a district wants two or three), then the generator once: about 4–6 sessions as estimated (walls that block in `fightspots.js`, ways in and the help's door on the site, the generator in `core/` with tests for the bar above, the dark and room camera, the save bump for `b.spots.helpDoor`).

Not settled by round 2:
- **The slab passes less often** (156 of 200): it is shallow, so the fight's ground is the whole depth and the enemies' side has fewer desks. More pieces near the service lift, or a lower bar for a slab.
- **The help's way** should keep away from the enemies' side (floor 15), not only be the nearest unused way.
- **More shells.** Two here; Glass Heights wants a few more (an L-shaped tower, a podium floor with an atrium).
- **Which floor a job fights on** (the floor number from the job, or rolled each run).

