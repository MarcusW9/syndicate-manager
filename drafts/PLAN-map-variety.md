# Plan: visual variety for the job maps (2026-11-23)

The owner asked for more variety in how jobs look, so the same district stops feeling like the same map: more maps per district, lighting moods, the insides of buildings for multi-map stops, fully-inside floors in the dark with a close camera, and a pack of cyberpunk furniture placed at random. Everything here was mocked up and approved in one session (decision log, 2026-11-23). This is the order to build it in.

**Ground rules for every phase**
- **Visual only for now.** Nothing here changes a roll, a fight's odds or a death rule. Inside maps, the dark and the furniture are pictures. The owner may want them to matter later (dark rooms hiding guards, the drone scouting ahead, furniture as cover inside), so keep the data ready for it (`cover` on each piece, rooms on the site) without any rule reading it.
- **The route is drawn as numbered stops** (owner, 2026-12-05, superseding "the route line stays as it is"): a dot at each stop, no line. Phases 4 and 5 should mark their stops the same way.
- **Nothing in the save.** Every map, mood, room and piece comes from a hash of the job's id (and the stop's), like `pickSite` today. Same job, same map, every time. No `SAVE_VERSION` bump unless a phase stores something.
- **Seeded randomness only** (`core/rng.js hashRng`, or a seeded generator taking its seed from the job and stop). Never `Math.random()`.
- **Every generated map passes the map tests**: on the map, routes join, the route never crosses a wall or a piece of cover, guards stand on the map, the rifle never sees the target. Generated kinds are tested over a few hundred seeds each.

## The mockups (all in `docs/mockups/`)
| File | What it shows |
| --- | --- |
| `2026-11-23-map-lighting.*` | Lighting moods on the Docks and Old Town: now, lit night (B), rain and district colour (C) |
| `2026-11-23-interiors.*` | Generated interiors: lock-up, mahjong parlour, tenement stairwell, alley (generator in the `.mjs`) |
| `2026-11-23-dark-floors.*` | A two-floor building with no outside, rooms dark until entered, a hallway lit where walked, the stairs to the next floor, a close camera on the crew |
| `2026-11-23-furniture.*` | The furniture pack (`src/ui/furniture.js`): 50 pieces and a room of each kind furnished from its kit |

## Phase 1: the furniture pack in the maps (small) · done 2026-12-05
Built: `src/ui/furniture.js` (pieces, room kits, `furnishRoom`, `furnitureLayer`), `tests/furniture.test.js`, `scripts/preview-furniture.mjs`.
- Draw placed pieces in `ui/siteplan.js sitePlanSvg` as their own layer (over the shapes, under the props and route), from a site's `furniture` list (`[{ id, x, y, w, h }]`).
- The hall maps (`data/sites.js HALLS`) can swap their plain rects for pieces later; not needed now.
- Add pieces as they're wanted: each is a size, its rooms, `cover`, and a draw function. Check with the preview.

## Phase 2: lighting moods (small) · done 2026-12-05

As built: `ui/sitemood.js`. The lights are read from what each site draws (target, perch, road lamps, signs, neon, windows, lit props) rather than placed by hand per map, so every part combination and every new map is lit with no extra data; the palettes are `data/sites.js MOOD_LOOK`. The fog stands still (a moving blur is costly on phones). Rain on an alarm is not done.

- A site gets a `mood`: `plain`, `night` (B) or `rain` (C), picked by hash from the job's id (weights to taste: most plain or night, rain now and then). Districts carry their night tint, fog colour and light positions (the lamp, window and sign points from the mockup) next to their `glow` in `data/sites.js`.
- `ui/siteart.js` draws the mood as one layer under the route (the mockup's `layers()`): the darkening, light pools, cones, vignette; rain adds the district colour, fog, rain and wet-road reflections. The route keeps its current look.
- Optional, later: switch to `rain` when a job's alarm goes off or a crisis calls in.
- Respect reduced motion: no rain or flicker animation when it's on.

## Phase 3: more maps per district (medium; content) · done 2026-12-05
- Move the Night Market, Glass Heights and the Basin onto parts (approach, middle, target) like the Docks, and fill out Old Town (it has one approach and one middle).
- Target about 3 approaches × 3 middles × 3 targets a district. Each part is hand-drawn data in `data/sites.js`; `tests/sites.test.js` already checks every combination.
- Furniture and props can dress the parts; moods apply to all of them.

## Phase 4: generated places for multi-map stops (medium) · done 2026-12-05
- A generator module (data in `src/data/`, the generating in `src/core/` as pure functions, or both in `src/data/places.js` if it only builds content) for the place kinds: `lockup`, `parlour`, `stairwell`, `alley`, plus a plain `shop` and `warehouse`. Each kind sets its rooms' kinds (for the furniture kits), sizes, the target room's name and the district's look and light.
- A multi-map stop names its kind: `place: { kind: 'lockup' }` in a job's `maps.stops`. `core/multimap.js runPlace` already gives each stop its own key; `pickSite` builds the stop's site from the kind and `${jobId}:${stop}` when it has one, else the district's map as now.
- Kidnap Rescue first: the lock-up (lockup), the back room (parlour), the courier's door (stairwell), the wrong leads (a yard and a flat above a stall). Update `docs/new-job-prompt.md` "Multi-map jobs" and `core/validate.js validateMaps` for the new field.
- Fights on a generated map: cover is the furniture with `cover: true`; spots come from `core/fightspots.js` as for any site. Test that every kind gives both sides spots.

## Phase 5: fully-inside floors, the dark and the close camera (larger)
- A site can be `inside: true`: no street, the whole map is one floor (the mockup's ground floor and upper floor generators). A building is a list of floors; each floor is its own map, joined by stairs (a stop or the finale can be "G/F → 1/F → roof"). Each floor change gets the "UP TO 1/F" card.
- **The dark** (visual only): rooms dark until the crew walks in, a glimpse through an open door they pass, a hallway lit along the stretch they've walked. Drawn by `ui/siteplan.js` from the crew's position as the watch plays; nothing stored.
- **The close camera**: the watch's camera sits on the crew with about one room in frame and is kept inside the building, so its outline is never seen. A fight zooms out to the room it's in (still dark beyond the walls) and closes back in after. Check on phones in portrait and landscape (844x390) and the fight camera's existing rules.
- Where's the target: nothing on screen; Joss or the feed gives the direction. (An arrow at the screen's edge is the alternative if playtests get lost.)
- Later, if the owner wants it to matter: guards in unseen rooms hidden until the door opens; the drone reveals rooms ahead; crises triggered on entering a room. Each of these changes play and gets its own decision row.

### Phase 5's floors, decided 2026-12-19 (design log "Inside floors to fight on")
Mockups: `docs/mockups/2026-12-19-inside-fights/` (round 2 is the pick). A shell per building by hand (`data/towers.js`), every floor generated in it (`core/towerfloor.js`); the fight's camera holds only the span the fight is in, dark beyond. Slices:
1. The shells and the generator, pure and seeded, with tests (every floor: rooms clear of the core and each other, doors on their faces, spots in the fight's ground, the help's way not the enemies', the cover bar). Not played yet. **Done 2026-12-19.**
2. Fights on a generated floor: walls that block in `fightspots.js` (in place of the generator's hidden blocks), the ways in and the help's door on the site (`stageSpots` takes `site.fight`), `b.spots.helpDoor` read by `runfight.js stageOf`, a `SAVE_VERSION` bump. The new site classes drawn (`styles.css`: curtain glass, partitions, lifts, stair doors, pillars). **Done 2026-12-19:** walls block only on a site with `inside: true` (every other site unchanged), with a doorway step near a side's anchor; the other rooms' blocks gone, the ground's kept; Relay Courier's dig-in is the one fight on a floor (`data/towers.js INSIDE_FIGHTS`), save v136.
3. The dark and the camera on the fight's span (`ui/siteplan.js frameFight`: the fight's ground and the tokens, never the whole floor), the floor tag, checked at 390 and 844x390. **Done 2026-12-19:** `frameFight`'s `ground` and `top` (the pills' band; on a wide map only the server room, `fightSpan`), the camera framing again when the map resizes mid-fight, `darkSvg` under the tokens, the floor tag under the status pill (left out on a phone on its side), labels stepping off tokens, no route stops on a floor (design log "Inside floors, slice 3").
4. Which jobs fight inside, on which floor; the arrival lines (worded in the mockup's README); more shells for Glass Heights. **Done 2026-12-19/20** (design log "Inside floors, slice 4", save v137): the fight knows its floor (`b.inside`) and says its own words (`data/fightText.js` `inside.*`, `kind.corp.inside`); two more shells (the corner tower, an L with its north-east corner cut away and the core at the elbow; the narrow tower, its core against the west glass), the tower hashed from the job's id unless the job names one; the owner's list of seven jobs in `INSIDE_FIGHTS` (dig-in only), floors 8–60 hashed or the brief's own (A Clean Record 42, Penthouse Heist 71).
5. Not yet planned: run and gun inside, a sniper through the glass, glass as breakable cover, the walk in and out on floors, targets other than the server room. **Mocked up 2026-12-20** (`docs/mockups/2026-12-20-inside-next/`, for the owner to pick): other target rooms (a study, a records room; "Hold the {room}"; **built 2026-12-20**, save v138), run and gun to a lift (**built 2026-12-20**, save v139, with the floor from the walk inside, the vault door and scroll painting and a penthouse floor for Penthouse Heist: design log "Inside floors: the floor is the job's") (the lift as the van; the target away from the lifts and the ground stretching to them), and the floor from the walk inside with an arrival card (the floor becomes the job's). The words slice 4 left open were fixed the same day (design log "Corporate security, never guards"). The rest of item 5 is **mocked up 2026-12-20** (`docs/mockups/2026-12-20-inside-after-lift/`, for the owner to pick): the dark before a fight (recommended: build, picture only), a sniper through the glass (recommended: picture only; the sniper already fires on a floor's way-out fight but is drawn on the lift's doors), glass as breakable cover (recommended: not now; it would touch 6 of 212 office floors with today's spots), and a fix for enemy spots by the slab's lift (recommended: build, `lay: 3`). **The owner picked (2026-12-20):** build the lift fix, the dark on the walk, and the sniper as picture only (all **built 2026-12-20**, save v140, `lay: 3`; design log "Enemy spots off the crew's lift", "The dark before a fight", "A sniper through the glass"); and **plan** glass cover's spot slice (below).

### Glass as cover: the plan (owner, 2026-12-20: "Plan the spot slice"; all four steps built 2026-12-21)
Today a glass pane stands between the sides on 6 of 212 office floors (walls keep each side's spots on its own side; `docs/mockups/2026-12-20-inside-after-lift/` part c), so breakable glass needs spots at the glass first. In order, each step measured before the next:
1. **Spots at the glass** (`lay: 4`). A glass room (`TOWER_ROOMS` `glass: true`: meeting room, office) with its door on the fight's ground gets cover along its glass wall facing the other side: a hidden `sp-pane` piece just inside the pane (`core/towerfloor.js`, with the fit-out), counted as half cover by `core/fightspots.js` (`COVER`) for the side whose anchor reaches the room through its door (`wallsAllow`, as now). Measure over floors 8–60 of the four towers: floors with a glass spot in each side's first spots (target: one fight in four or more, against 6 of 212 today), and that no spot lands on the far side of a pane from its own side.
2. **The cover bar** re-checked on every floor 1–120 of each tower and the job floors (42 records room, 71 penthouse) at `lay: 4`, the floors that change listed; `SAVE_VERSION` bump (a floor already saved keeps its `lay`).
3. **Breaking** (a rule: risk). The first hit on whoever stands at a pane, runner or enemy, breaks it (a miss never does): their cover there is open for the rest of the fight (`b.panes`, the broken panes, on the fight; a save bump and a migration, a fight under way starting with none broken). Planning reads (`core/squad.js`, `core/risk.js`) count a pane as half cover until it breaks.
4. **The picture and the words**: the pane lit and tagged **GLASS · HALF COVER**, then shards and **GLASS BROKEN · IN THE OPEN** (the mockup's frames 20–22), and the feed line **{enemy}'s shot shatters the glass in front of {target}. {target} is in the open now.** (writer-reviewed in the mockup); a line for an enemy behind a pane goes through the writer-reviewer first. Checked at 390, 844x390 and a desktop.
5. **The sims**, before and after: the death rule (`tests/deathrule-1/2/3.test.js`), the floor tests (`tests/towerfloor.test.js`, `tests/insidejobs.test.js`, `tests/insidewalk.test.js`), `tests/fightspots.test.js` (no site off the floors moves), `scripts/sim-fight-feel.mjs` and `scripts/sim-heights-mix.mjs` (hurt rates and rounds a fight on the seven inside jobs). A pane is worth about half a desk (0.20 hits saved over 4 rounds at a 55% shot), so the numbers should move little; a bigger move is a finding to show the owner.
**Steps 1 and 2, built (2026-12-21; design log "Glass as cover, step 1"):** as planned, glass came out on 14 of 212 floors (7%), so the owner picked a longer reach (a glass room's door within 72 of a side's anchor, `PANE_DOOR_NEAR`) and a preference for glass (`PANE_PREFER` 4 more rolls): 61 of 212 floors (29%), a fighter drawn at glass in 25.7% of floor fights; the bar the same or better (corner 118 → 120), 111 floors laid out anew. Found on the way: on engine 2 the spots don't set the d20's cover (a fighter's cover is the rules'; only the shotgun's cone reads positions), so step 3 is where the risk comes in, and step 3's rule should read who `layoutFight` draws at a `pane` spot. `scripts/sim-fight-feel.mjs` and `scripts/sim-heights-mix.mjs` never reach a floor; use `scripts/sim-floor-fights.mjs` for step 3's before and after.
**Steps 3 and 4, built (2026-12-21; design log "Glass as cover, steps 3 and 4", save v142):** as planned, except: an enemy shot out of cover stays in the open all fight and a runner only takes cover again on Hold (the owner's answers); the planning reads needed nothing (they use no floor spots). Measured over 12,600 floor fights: someone down 59.1% → 59.0%, deaths 0 / 0 / 285 → 0 / 0 / 284, a pane broken in 12.3%.
**Answered by the owner (2026-12-20):** the enemies get panes too (step 1 gives both sides spots at the glass, and step 4 needs the enemy-side line through the writer-reviewer), and only a hit breaks a pane (a miss leaves it whole).

## Phase 6: polish
- More pieces in the pack per district (Docks: forklifts, cable reels; Heights: glass desks, server walls; Basin: tack, feed bins; Night Market: stalls' stock).
- Screenshot sets and audits after each phase (`npm run screenshots`, `scripts/audit-landscape.mjs`, the fight landscape audit).

## Not doing
- A glowing route line (the owner kept the current one).
- Storing maps in the save.
- The dark or furniture changing any roll, for now.
