# Handoff: map variety, phase 3 (the rest) and phase 4 (2026-12-05)

For the next session (any agent). Two slices of `drafts/PLAN-map-variety.md`, which the owner already approved (decision log 2026-11-23). Build both, in order, each as its own commit. **Read `CLAUDE.md` first**: commit author, no co-author lines, `npm test` before every push, and the design log, changelog, CODEMAP and screenshot rules all apply.

## Where things stand (done 2026-12-05, branch `claude/sweet-cori-thbwq9`)

- **Phase 1:** `ui/siteplan.js sitePlanSvg` draws a site's `furniture` list (`[{ id, x, y, w, h }]`, pieces from `ui/furniture.js FURNITURE`) over the shapes and under the props. No site has a list yet.
- **Phase 2:** lighting moods (`ui/sitemood.js`): plain, lit night or rain, from a hash of the place's key. The lights are **read from what a site draws** (`lightsOf`: the target, perch, `sp-road` lamps, `sp-sign`, `sp-neon`, `sp-window` rows, holo, billboard and vending props). A new map gets lit for free; put signs and lit windows on it and they glow. Palettes are in `data/sites.js MOOD_LOOK`.
- **Phase 3, the Night Market:** `PLOTS.nightMarket` has 2 approaches × 3 covers × 3 targets, and the fade between a multi-map job's stops is in (`ui/watch.js travelCard`).
- **The route is numbered stops** (owner, 2026-12-05): `sitePlanSvg` draws a dot at the van, at the end of `paths.in`, at the end of `paths.inside` and at the target, numbered 1-4 (`.sp-stop`), with no line. Keep the same four stops on every new map.

## Slice A: phase 3, the rest (data only; medium)

**Goal:** Glass Heights and the Basin become plots like the Night Market, and Old Town gets a second approach. Today every Heights job (24 jobs) and every Basin job (13) draws one fixed map.

**Read first:**
- `src/data/sites.js`: the comment above `DOCKS` that explains parts; `NIGHT_MARKET` (line ~74) as the newest worked example; `assemble`, `targetsFor`, `pickSite`, `allSites`, `PLOTS`, `SITES` (the `usual(...)` wrapper).
- `HEIGHTS` (~232) and `BASIN` (~285): the current single sites, which become the first approach, cover and target of each plot.
- `tests/sites.test.js` (it checks every combination `allSites()` returns), `tests/fightspots.test.js`, `tests/siteprops.test.js`, `tests/sitemood.test.js`.
- The design-log row "the Night Market becomes a plot" (top of `docs/design/2026-11.md`) for the lane trick.

**Steps:**
1. Turn `HEIGHTS` into a plot (`approaches`, `covers`, `targets`, shared `shapes`/`props`/`glow`/`perch`/`hub`/`drone`). The current map stays as part 0 of each list. Add `heights` to `PLOTS`, and set `SITES.heights = usual(HEIGHTS)`.
   - About 3 approaches (the loading bay as now; a service road; the plaza steps).
   - About 3 covers (planters and benches as now; parked delivery drones and cargo pods; a closed-off security queue).
   - About 3 targets (the server room as now; a corporate clinic floor; an executive lobby).
2. The same for `BASIN`:
   - About 3 approaches (the service gate as now; the stable lane; the public stand).
   - About 3 covers (the stable blocks as now; feed and tack stores; horse floats).
   - About 3 targets (the vet block as now; the weighing room; the betting office).
3. Old Town: add a second approach to `OLD_TOWN.approaches` (e.g. over a rooftop footbridge, or through a wet market's back), so it has 2.
4. **Keep lanes clear** the way the Night Market does: pick fixed lanes every cover leaves empty (for example a strip up one side and one across), so every approach and target route works with every cover. Then a route never crosses a cover (`tests/sites.test.js` fails if it does).
5. Any job that has its own place in these districts keeps it: a target with `jobs: [...]` is only that job's (`targetsFor`). Grep `jobs:` in sites.js before moving anything.
6. Signs (`sp-sign` with a `fill`), lit `sp-window` rows and neon props make the night and rain moods look right. Give each new part one or two.
7. Check:
   - `node scripts/preview-sites.mjs heights` and `... basin` draw every combination: look at them.
   - `node scripts/preview-fightspots.mjs heights <png>` shows where fights stand.
   - `node scripts/preview-moods.mjs <out>` shows the moods.
   - `npm test`.
8. Ship it: run `npm run screenshots -- heights-basin-plots` and add a README row. Add a decision-log row (only if you made a call the plan doesn't cover) and a changelog entry. Update the `data/sites.js` line in CODEMAP (the plots list), the plan's phase 3 heading ("done") and `HANDOFF.md` 2f.

**Rules:** visual only (no roll changes, but fights do stand on the drawn cover, so fight tests must pass); nothing in the save; no `Math.random()`.

## Slice B: phase 4, generated places for multi-map stops (larger)

**Goal:** a multi-map job's stop plays on its own generated place (a lock-up, a mahjong parlour's back room, a stairwell, an alley, a shop, a warehouse) instead of the district's outdoor map. This is where the furniture pack first shows.

**Read first:**
- `docs/mockups/2026-11-23-interiors.mjs`: a working generator, approved by the owner. It does room splitting (`splitRooms`, `floorPlan`), a clear route (`clearOf`), furnishing (`furnish`) and building a site (`finish`). **Port it; don't start from scratch.** Use `ui/furniture.js furnishRoom` and `ROOM_KITS` for the furnishing instead of its inline pieces.
- The PNGs `docs/mockups/2026-11-23-interiors-*.png`: the look to match.
- `core/multimap.js`: `mapsOf`, `stopOf`, `runPlace` (gives a stop its key `${jobId}:${stop}`).
- `ui/watch.js placeSite` / `ui/siteplan.js siteFor` / `data/sites.js pickSite`: where a stop's map is chosen.
- `src/data/missions/kidnap.js` (`maps.stops`), `core/validate.js validateMaps`, `docs/new-job-prompt.md` "Multi-map jobs".
- `core/fightspots.js` (how a fight finds spots behind drawn cover).

**Steps:**
1. **Where the code goes:**
   - The generator builds content only, so it can live in `src/data/places.js`: a pure function `placeSite(kind, key, district)` that returns a full site (the same shape `assemble` returns: `points`, `paths` in/inside/target/out, `views`, `posts`, `sight`, `shapes`, `labels`, `furniture`, `look`, `light`).
   - Seed it with a hash of the key (the same FNV hash as `sites.js`), never `Math.random()`.
2. **Kinds:** `lockup`, `parlour`, `stairwell`, `alley`, `shop`, `warehouse`. Each kind sets:
   - its rooms' kinds (from `ui/furniture.js ROOMS`, for the kits) and its sizes;
   - the target room's label;
   - the district's `look` and `light`.
3. **Furniture:**
   - Pieces with `cover: true` go into `shapes` as `sp-cover` rects too, so fights have cover (the plan: "cover is the furniture with cover: true").
   - All pieces go into `furniture` for drawing.
   - Never place a piece on the route or the door cells.
4. **The stop names its kind:** `place: { kind: 'lockup' }` on a stop in a job's `maps.stops`.
   - `pickSite` (or `siteFor`) uses `placeSite` when the run is on a stop that has a `place`. `runPlace` already gives the stop its own key.
   - The district's map stays the fallback when a stop has no `place`.
   - Pass what's needed so `pickSite` knows the stop's place. The core's fight spots (`runfight.js`, `fightspots.js`) must use the same site as the watch, so route both through one function.
5. **Kidnap Rescue first** (`kidnap.js`):
   - `lockup` → lockup
   - `backroom` → parlour
   - `courier` → stairwell
   - `wrong_van` → warehouse (a fish wholesaler's yard)
   - `wrong_flat` → shop (a flat above a handset stall)
   
   Then update `validateMaps` (a `place.kind` must be a known kind) and the "Multi-map jobs" section of `docs/new-job-prompt.md` (and `.claude/commands/add-job.md` if it lists the stop fields).
6. **Tests** (new `tests/places.test.js`), over a few hundred keys per kind:
   - the map stays inside its bounds;
   - routes join zone to zone;
   - the route never crosses a wall, cover or furniture;
   - guards' posts are on the map;
   - the rifle's sight never sees the target;
   - `fightSpots` gives both sides spots in every zone;
   - the same key gives the same site;
   - every kind draws in every mood with no `NaN` or `undefined`.
   
   The existing sites, fightspots and sitemood tests must still pass.
7. **The four numbered stops** must land sensibly: the van at the street door, the way in, the middle room, and the target room.
8. Check:
   - Write `scripts/preview-places.mjs <out>`, which draws each kind for a few keys in each mood. Look at it at phone width.
   - Play Kidnap Rescue in the dev build, or extend `scripts/screenshots.mjs` if a stop can be reached.
   - Run `node scripts/audit-landscape.mjs` for 844x390.
9. Ship it:
   - `npm run screenshots -- generated-places`, plus the preview PNGs in that folder, with a README row;
   - a decision-log row (where the generator lives, how a stop names its kind, any call you made);
   - a changelog entry;
   - CODEMAP lines for `data/places.js` and the preview script;
   - the plan's phase 4 heading marked done;
   - `HANDOFF.md` 2f.

**Rules:**
- Picture only, apart from fights standing on the new cover. That cover is the point.
- No save change: the map comes from the key. If you find you need one, stop and ask the owner.
- Every crisis keeps its abort and extract. Nothing here touches them.
- If a rule must change, update its test on purpose and log why. Never loosen a test to pass.

## Open questions for the owner (ask, don't guess)

- The new parts' names and labels (e.g. "EXECUTIVE LOBBY", "WEIGHING ROOM") are placeholders. Note them in `drafts/writing-tasks.md` so the owner can mark them.
- Is rain (1 in 5 jobs) too often or too rare? That's for the playtest; don't change `MOODS` unasked.

## After these

Phase 5 is fully-inside floors, the dark and a close camera (the plan's biggest phase). Write a short proposal for it with mockups before building.
