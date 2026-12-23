# Plan: small bodies and tilted maps in the fights (2026-12-22)

The owner liked the job fight mockup (`docs/mockups/2026-12-22-job-fight/`, four rounds) and said "Plan the build". This is the order to build it in. Nothing here is built.

**What the player gets:** in a job's fight, runners and enemies are small people who crouch, aim, run and fall, in place of round portraits. The map is seen from a slight tilt, with walls, containers and shops that have height, and the view stands a fifth further back.

## Rules for every slice
- **Picture only, except slice 3.** No roll, cover, spot, route or death rule changes. The drawing reads the same site data and the same fight steps as today. Nothing goes in the save.
- **Drawn from the site's data, never by hand per map.** The mockup's three maps are hand-drawn. The game assembles streets from 41 parts and generates floors and stops, so each kind of thing is drawn once and every map gets it.
- **Behind a setting until slice 6:** "New fight look", off by default. The owner can play each slice on a phone while everyone else keeps today's look. A place the new look doesn't cover yet falls back to today's map and portraits.
- **Both sides must stay readable at 390 wide.** Anything that hides a person fades. Names, bars, numbers and call-outs stay above everything.
- **One pull request per slice**, with a design row, a changelog entry, screenshots at 390x844 and 844x390, and the full `npm test`.

## What has to be drawn
| Where fights happen | How the map is made | Work |
| --- | --- | --- |
| Glass Heights floors (7 jobs) | `core/towerfloor.js`, 4 tower shells, rooms rolled | walls, glass, lifts, stairs, pillars, office furniture |
| District streets | `data/sites.js PLOTS`: 5 districts, 12 approaches, 12 middles, 17 targets | about 38 kinds of shape, and the props |
| The Silt and the plain job site | `data/sites.js SITES` | the same kinds |
| Stops on multi-map jobs | `data/places.js`, 6 kinds of place, generated | room walls and the furniture pack (54 pieces) |
| Raids on halls | the hall's compound or floor | houses, defences, posts |

## The slices

### 1. Proof: a generated floor drawn from data (medium)
**Built 2026-12-22; the owner: "Looks ok for now":** `docs/mockups/2026-12-22-tilt-floors/`.

The biggest unknown, so it goes first. If generated floors don't look good, the rest of the plan changes.
- `ui/tilt.js`: the mockup's `kit` (footprint, height, front, shadow, depth order, fading) as pure strings, and `tiltSite(site)` returning the flat ground and the standing things.
- `ui/tiltFurniture.js`: a tilted drawing per piece, beside `FURNITURE_ART`. This slice does the office pieces only.
- A contact sheet of 12 rolled floors across the tower shells, next to today's drawing.
- **Tests:** everything that is cover or a wall on the site is drawn, on its own footprint; no fight spot is fully hidden by something that doesn't fade; the same site gives the same picture.
- **Stop here for the owner to look.** Nothing is in the game yet.

### 2. Bodies and tower floors, playable (large)
- `ui/fightrig.js` (the mockup's `rig.js`) and `ui/fightbodies.js` (its `bodies.js`). `figure.js` takes the uniform (`wear`). The base's people keep `figrig.js`: it has no weapons, and merging the two is not needed for this.
- `fightstage.js` calls the bodies directly at each step, and passes the round's stage so cover and hunkering drive the crouch. The mockup did this with build patches.
- `siteplan.js`: the tilted ground under the tokens, standing things in the token layer sorted by depth, the wider camera in `frameFight` (`tests/fightcamera.test.js` updated on purpose).
- What the mockup never showed: swarms, the gun drones and juggernaut, the last-blow close-up, the sniper's window, the downed being carried, Run and gun, help arriving, someone shot at the glass.
- Reduced motion: people hold their pose, no swaying.
- **Done when** all 7 inside jobs can be played start to finish with the setting on.

### 3. The Docks yard, with its crates joined (small, changes fights)
**Built 2026-12-22.** The middle pair and the south-west pair stay two containers each, or the crew or the enemies lose their cover (design log).

The rules' 27-by-14 crates can't be drawn as real containers. Join each row into one long container in `data/sites.js`, so the picture and the cover agree.
- This moves cover and closes gaps of 4 to 10 units, so it is the one slice that changes play. Compare Docks fights on the same seeds before and after: wins, runners down, deaths, rounds.
- Check the route, both sides' spots, and a fight saved halfway through.
- It is its own pull request, so it can be undone alone.

### 4. The streets (large)
**The Docks and Old Town built 2026-12-23** (owner: "overall looks ok"). The owner on the same pictures: "refer more to Hong Kong style buildings I mean this is ok too so don't throw it away but have some assets as more high rises and rooftop sort of maps also refer to the fact it's cyberpunk so we can have random drone flying around maybe flying vehicles and other futuristic ideas". High-rises, roofs, drones and flying vehicles: built 2026-12-23 (`src/ui/tiltCity.js`). Rooftop maps: built 2026-12-23 for *Eviction Notice* and *Before the Fault* (`src/data/rooftops.js`, `src/ui/tiltRoof.js`).
- Docks and Old Town first (both mocked up), then Night Market, Glass Heights streets and the Basin, then the Silt and the plain site. Two or three pull requests.
- Night and rain (`sitemood.js`) redone for the tilt: light pools on the ground, the darkening under the people.
- The rifle's perch and the drone on a roof that now has height.
- The walk between stops uses the same map, so the crew walks as small people there too, in file.

### 4b. Generated Docks yards (medium, changes fights)
The owner, 2026-12-22: "Can we have some level docks procedurally generated too like floors". After the Docks have their tilted look, in a pull request of its own.
- Some yards, not all: the four hand-drawn ones stay, and about half of new Docks offers get a generated one. Container 409 and the cable hut stay as fixed places, with the containers round them changing.
- What changes: where the containers sit, their length and direction, the loose crates, how open the yard is. The water, road, fence, crane and a clear way from the van to the target stay.
- Each yard is checked (the way open, nobody inside a container, fair cover for both sides) and rolled again if it fails. It is fixed by the offer's id; offers already made keep their yard.
- Before any goes in the game: a few hundred against today's yards on the same seeds, and a sheet of about 12 for the owner.

### 4c. Tough runners at the front (small, picture only)
The owner, 2026-12-22: "Tanks should naturally go to the front", and "Only how it looks for now". After the Docks and Old Town have the new look, in a pull request of its own. Today places go by crew order, and only the runner being protected picks first.
- Suggested order for who stands nearest the enemy: whoever is told to protect someone, then the weapon's reach (close weapons and shotguns in front, rifles and bows at the back), then HP plus armour. Medics in the middle, the protected runner at the back, a badly hurt runner drops back. Enemies the same way: the juggernaut and shields in front.
- Cover, targets and odds stay as they are. The shotgun's cone reads where people stand, so compare shotgun fights on the same seeds.

### Later, not part of the look: traits that draw fire
The owner, 2026-12-22: "there should be traits which lead to drawing fire etc". No trait does this today: an enemy's shot goes to the protected runner, the one with the lowest HP, or anyone at random (`core/fight.js telegraph`). It changes the fight, so it needs its own design, sims and the owner's pick of traits first.

### 5. Generated stops, then raids on halls (medium each)
- Stops: the rest of the furniture pack, tilted, with the same tests over a few hundred seeds.
- Raids: compounds are taller maps with more people. Measure the biggest raid on a phone before drawing anything. If it is too crowded or slow, raids keep portraits and the plan ends there.

### 6. On for everyone (small)
- The setting goes on by default after the owner has played it. Today's look stays as a choice for one release, then goes, so there are not two to keep up.
- Update `docs/UI-SKIN.md`, `ART.md`, `CODEMAP.md`, `docs/BATTLES.md` and the Ability Lab, so new abilities are mocked up on small people.

## Risks
| Risk | What we do |
| --- | --- |
| People too small, or too crowded, on a phone | The owner checks the mockup on a phone before slice 1, and each slice after it |
| Slow on older phones | Measured so far only in a desktop browser: 59 to 60 frames a second. Slice 2 measures at 4x slowdown and on a real phone. If slow: draw the ground once as an image, and move idle people at half rate. **Slice 2, measured at 4x slowdown with nine standing: 32 to 34 frames a second, against 49 for today's look.** Idle people now move at a lower rate; an image for the ground would not help (hiding it changed nothing). The real phone is still to do |
| Generated floors look plain beside the hand-drawn one | Slice 1 answers this first |
| Two looks to keep up while it is being built | New fight visuals wait, or go into both, until slice 6 |
| Effects drawn for a flat map look wrong on the tilt | Blasts and rings looked fine in the mockup. Slice 2 checked them on tower floors with `scripts/preview-livebattle.mjs --tower --effect`: shots go to the body, the rest needed no change |

## For the owner to settle
**Settled 2026-12-22:** 1 yes, 2 yes, 3 last and only if they run well on a phone. The owner on slice 1's floors and the size of the people, the same day: "Looks ok for now". Slice 2 keeps the mockup's size (0.74) and asks again once it can be played on a phone.

1. **Join the Docks crates in the rules (slice 3)?** Recommended: yes. Otherwise the picture closes gaps the rules leave open.
2. **Drop the portraits after slice 6?** Recommended: yes. They stay everywhere else: the strip under the map, cards and lists.
3. **Raids in this plan?** Recommended: last, and only if they measure well.

## Not in this plan
The trials between tongs, the side-on 1v1 view, and new animations for each ability. They can use the same bodies later.

## Before slice 1
- The owner plays the mockup on a phone.
- Start from the latest `main`. The runner portraits gained detail there (#419) after this mockup was made, so check the small bodies still match them.
