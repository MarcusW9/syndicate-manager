# Art bible

How the game looks, and how to make more of it so it fits. The values here are the ones the code uses (`src/ui/art.js`, the skin block at the end of `src/ui/styles.css`). If you change one, change both, and log the change in `DESIGN.md`.

**Who this is for:** a future coding session extending the art, someone generating reference or promo images, or an illustrator commissioned for portraits. Each has a copy-paste prompt in [Prompts](#prompts).

---

## The look in one paragraph

A street terminal in a wet neon city, after Cyberpunk 2077's interface and Citizen Sleeper's calm. Dark, sharp panels with one corner cut off; a condensed display font for structure and numbers; readable system text for anything you read. Faces are flat-colour vector portraits with hard light and shadow shapes instead of outlines, real skin tones, and one colour of city neon falling across each face from the right. Warm with an edge: friendly faces, cute Joss, but scars, chrome and bandages are part of the city.

## Rules that never change

1. **Text first.** Every picture is decorative to a screen reader (`aria-hidden`). Anything a picture shows (injured, tired, neural load, mood) is also written as text.
2. **Faces tell the truth.** Expression and condition come from game state, never from chance. A dead-eyed stare means burnout or dangerous neural load. Gear may *hide* condition (a mask over the eyes, a visor), since the text always says it; a face must never *show* a condition that isn't true.
3. **Real skin tones for everyone.** The city is Cantonese at its base, with Filipino, South Asian, Southeast Asian, African and European communities. Every face is fully readable on every tone: eyes carry a highlight, lips are a shade of the skin, tattoos are thin neon ink.
4. **No caricature.** Culture only widens or narrows a broad, overlapping band of skin tones and nudges hair texture. Every style is possible for everyone. No "tribal" tattoos; use geometric line work.
5. **Everyone is 18 or older**, and drawn with adult proportions.
6. **No magic.** Chrome is cheap, second-hand, glitchy street hardware (`WORLD.md`, Tech and neural load). Nothing glows that isn't technology or neon.
7. **One face per person, forever.** Faces are built from a stable hash of the person's ID and name. Nothing about the face is stored in the save; nothing is random at draw time.
8. **Works offline.** Fonts and art ship with the game (the iOS app has no network guarantee).

---

## Scenes: atmosphere over flat planes (since 2026-11-29)

Scene pictures (Glass Heights, the Basin, the Docks, Old Town, the Night Market and the Silt on their district pages and in Today's feed, the great halls on City › Tongs) keep flat planes and hard light underneath and add atmosphere on top. Code: `ui/heightsArt.js`, `ui/basinArt.js`, `ui/docksArt.js`, `ui/oldTownArt.js`, `ui/nightMarketArt.js`, `ui/siltArt.js`, `ui/greatHallArt.js`. All are 2:1: 720 × 360, the Basin drawn on 720 × 360 and framed on a 600 × 300 view, Old Town and the Night Market drawn in 720 × 360 coordinates and framed on 1000 × 500 from (-150, -170).

- **Warm against cold.** The low sky glows with the city's own warm haze; the glass and neon stay in the scene's cold light. Clouds with lit undersides, a few light pillars rising only from real crowns, faint searchlights, traffic with tail-light streaks in the distance.
- **Depth in rows.** Four rows of distant city as dark silhouettes with glowing haze between them (domes, arches, shards and spires among the flat roofs), then a middle row, then the front row. Each row further back is paler and closer to the haze.
- **Windows on a grid.** One window size and one grid per building; lights sit on the grid, mostly singles with the odd short run along a floor. Never random splatter, never long dotted lines.
- **Buildings, not drawings.** No outlines. A shadow that fades across the face, a rim of light that falls off on the lit side, a soft glow along the roofline, faint floor slabs and mullions, a mechanical floor every few storeys, sky reflection at the top fading to a dark base, one diagonal sheen. Shapes vary: shard, curve, cylinder, taper, cantilever, twin shafts, setbacks.
- **Scale.** People are tiny next to the towers; street-level buildings (lobbies, Venn House) are small. Logos sit on towers in the back rows, not in the viewer's face.
- **Wet ground.** The city is mirrored in the street or plaza (a mirrored copy, blurred, faded), with streaks under lamps and ripples.
- **Finish.** Bloom on neon, light spill from signs, a soft-light grade, faint grain, a vignette.
- **One scale.** Decide how tall a person is at each depth and keep to it: in the Basin a punter across the course is about 9 px, a horse on the near straight about 17 px to the withers. Vary people by build and pose, not height. Animals are hard: keep them small and in silhouette, lit by a rim (a light copy under the dark shape, nudged down-left), never outlined.
- **Mirror the lights, not the city.** Wet ground reflects the bright things (lamps, signs, panels) as strips fading down under one mask. A blurred, flipped copy of the whole scene costs as much again as the scene.
- **Crowds as tiles.** A stand full of heads is a repeating pattern, not a shape per head.
- **No filter on a straight line.** A glow on a perfectly vertical or horizontal line has no area to draw in and erases the line; draw the glow as a wide faint stroke under a thin bright one.
- **Polish, not a new layout** (the Docks, 2026-12-02). When the owner likes a flat picture's layout, keep every element where it is and redraw each one by these rules; a new composition is not the default.
- **Machines in scale, in the gaps.** A working yard's robots (straddle carriers, driverless carriers, drones) are sized against the boxes they carry and stand in a gap in a row, not over other things. Each carries a beacon and a cyan sensor strip, and its lights go in the wet ground.
- **No crossed marks on wet ground.** A lamp's reflection is one vertical streak; horizontal bars or pools across it read as a cross or a shadow.
- **People read as people** (Old Town, 2026-12-02). One drawing for everyone at a scene's scale: a head with a lit cheek and hair, a neck, sloped shoulders, arms with hands, a coat lit down one edge, legs. Since 2026-12-26 that drawing is `folk` in `ui/sceneCrowd.js`: give each person a pose, clothes and the colour of the light beside them, put them in knots, queues and streams, and draw a runner at the same scale as the people level with them. A walkway or bridge ends in a doorway or off the edge of the picture. Far away or in a window, one silhouette (head, neck and shoulders in a single curved shape), clipped to the glass. Never a ball on a hump.
- **Scale to the room.** A person inside a shop is sized against its opening (about 2.6 m), smaller than one out on the lane; a counter or table in front of anyone cut off at the waist, never empty air under them.
- **A higher, layered view for a crowded place.** When the ground looks sparse, raise the camera: a near roof's parapet along the bottom, the street a strip below, layers crossing above it (a tram on a viaduct, footbridges with people on them, drones in the sky).
- **Count the filters.** Every glow or bloom filter costs; a picture with a hundred small lights draws them as radial gradients and batches repeated shapes (windows, passengers) into one path each.
- **Cost.** Glass Heights takes about 1.2 s to draw on a phone at a sixth of desktop speed (the great hall about 0.2 s; the Basin about as long as Glass Heights, after its cost pass); all are cached strings. Baking the district pictures to images at build time is the planned fix (design log, 2026-11-29).
- **Baked** (2026-12-02). The district pictures are drawn once at build time (`scripts/bake-art.mjs`, in CI and the deploy) and shown as WebP images, 860 and 1600 wide; the game falls back to the SVG when nothing was baked (dev, tests). Paint cost no longer limits detail on the district pictures; the string is still built at bake time, so keep a picture under a second there. The great halls are not baked yet.

---

## UI skin ("street terminal")

Moved to [`docs/UI-SKIN.md`](docs/UI-SKIN.md) (2026-11-13): tokens, type, panels, and the look of each screen and drawn element. Read that file before any UI work or mock-up; add new UI skin notes there.

---

## Portraits

### Frame and grid
- Drawn on a **64×64 grid**, shown cropped to `9 6 46 46` (head and upper shoulders), in a **square with the top-right corner cut** (7px at 48px size, 12px at 104px).
- Sizes in the game: 48px (Crew list, leads, level-up cards), 104px (profiles, a lead's page, graduation cards), 32px (memorial wall, job planning picks, on-the-job crew strip).
- One pose for everyone: straight on, neutral head angle.

### Machine portraits in battle

`src/ui/machineart.js` supplies the security droid, heavy gun drone, and Hound art to the battle map and enemy strip. The Hound uses its Patrol head in the strip and an inset four-legged silhouette on the map. The gun drone's portrait and ring are about a quarter larger than the standard token, with the armor arc and continuous health bar moved outward to match. The police spotter (2026-12-10) is a quadcopter in police livery: a red and blue light bar, a chequered band, a camera ball underneath. The swarm's map knot keeps its own art. The [portrait study](docs/mockups/2026-12-06-machine-portraits.html) uses the same SVGs.

**Drawn like the people (since 2026-12-15, later the same day; supersedes the finish below for the portraits).** The four machine portraits are drawn from scratch the way a face is: every plate is one flat colour and, clipped to it, a hard navy facet on the left and a city-lit facet on the right (`machineart.js` `plate`; a left part's right-hand twin swaps its facets, `pair`), with a thin rim of the city light down a body's right edge. No gradients on the bodies and no lighting layer on top; lights keep the people's halo. Each machine keeps its parts in the same places. The Hound's map marker keeps the earlier drawing and finish. Comparison: `docs/mockups/2026-12-15-machines-redraw/`.

**The raid bosses (2026-12-15).** The police gun drone is the gun drone in police navy (`#26375f`) with the patrol blue light (`#3d7bff`) and 警察 on its plates; the Juggernaut is the gun drone in corporate white with a cyan light and 重裝, and both draw with the gun drone's parts unchanged (`machineart.js` DRAW, `fightsides.js MACHINE_FINISH`). The Red Pole (a red silk jacket, a dragon inked up the neck, a broad blade's hilt over the shoulder), the White Paper Fan (a pale silver changshan, wire glasses, a folded paper fan) and the collectors (charcoal suits, the silver fan pin, a card reader showing the debt) are outfits over the face in `foeart.js`, from `docs/mockups/2026-12-15-gang-bosses/`. A boss (`heavy`) draws as the bigger token on the stage.

**The people's finish (since 2026-12-15).** Every machine portrait and the Hound's map marker are lit the way a person is, as one layer over the drawing and masked to it (`machineart.js lightPass`): a navy shadow from the left that only darkens (multiply), the city light as a rim down the right and a sheen from the top right (soft light), so blacks stay black. The lights a machine already has get the people's halo (a wide faint stroke under the line, `halo`). The gun drone's shell and leg armour have rounded corners, its lit edge leans to the city light, and its shell carries seams and bolts in the people's fine-line weight. No design changed: nothing added, no new livery (owner: "just bring the current version in terms of stylistically up to par with the people"). Before and after: `docs/mockups/2026-12-15-police-gun-drone/finish.html`.

### Faction portraits (since 2026-12-10)

Human enemies are people, so each is the crew's portrait (same anatomy, skin, light and grid, from the unit's id) with their side's uniform on top (`src/ui/foeart.js`, through `portrait(op, { outfit })`). The crop ends at y 52, so what says who they are sits on the head and the collar line, and reads at 16px on the map:

| Kind | Look |
| --- | --- |
| Police officer, patrol (`police`, half of them) | Navy and the peaked cap, so they still read as police, but of 2057 (owner, 2026-12-10): the cap's chequered band is an LED strip with a red and a blue end light, a hologram hex badge with 警, the peak edged in red light; an AR eyepiece over the lit eye (two in three) or a jaw mic; a comm rig with a lit screen, the precinct's 4 lit on the shoulder, a lit collar; the "Wet Sleeve" rain cape, clear plastic catching the neon |
| Police officer, tactical (`police`, three in ten) | A low ballistic helmet with ear comms marked 4 and a small red and blue light, a brow guard down to the goggles (no forehead shows) with a camera pod in the middle (a lit lens) and a small red and a blue camera either side, clear goggles (the eyes show through), a segmented respirator with a grey snout and filter, a grey neck guard with a coiled radio lead, shoulder plates, a plate carrier with a white POLICE patch over a hi-vis edge |
| Police officer, faceless (`police`, one in five) | A full black helmet over the whole head, angular and built up rather than round (a flat chamfered crown with a centre fin, a brow ridge, cheek guards that flare at the ears with vents and bolts, then taper so the jaw stays inside the shoulders, a squared chin), matte, and a dark hex faceplate glossy like smoked glass, with streaks of reflection across it and the city light along its edge with the city light in it, the siren built in as two light bars (blue left, red right), a serial in bars on the brow, cyan lights at the cheeks; segmented neck armour, a chest badge with 警 |
| Riot officer (`riotPolice`) | Police navy; a domed helmet with red and blue light strips, a helmet camera and an aerial; the visor down, tinted, a HUD reticle on it; a jaw guard with two lit filters; the riot shield across the chest, a hex grid with a red-blue light bar along its top and 警察 in light |
| Corporate security (`secforce`) | A white helmet with a dark visor and the city light as a HUD line, a hex emblem; white chest and shoulder plates over a dark suit, a high collar. No hair shows |
| Security guard (`corp`) | A dark suit, white shirt and tie, a lapel ID; an earpiece with its coiled wire. Neat hair (long styles slicked back) |
| Enforcer (`enforcer`) | Black leather with a popped collar, a red shirt, a gold chain, a red lantern pin; stubble, ink, and shades on half of them |
| Hired gun (`hired`) | Drab street cloth: the hood up or a beanie, a rig strap, and on a third of them a gaiter over the mouth |

Which of the three looks a police officer wears is a hash of the unit (`foeart.js policeLook`), so a squad mixes them and each officer keeps theirs. Gear may hide the eyes or mouth (the visor, shades, a gaiter, the faceless helmet), as rule 2 allows: an enemy's condition is always in the text. No conical hats, robes or full masks under a uniform; the rest of the face is the person's own.

### Lighting recipe (the core of the style)
Every face is lit by **one city-light colour from the right**, chosen from the person's ID:

| City light | Hex |
| --- | --- |
| Cyan | `#3de8d8` |
| Signal red | `#ff3d5f` |
| Sodium | `#f2b544` |
| Violet neon | `#9b8cff` |

Colours are blends of the skin (or hair, or shirt) with the light or the shadow:

| Part | Recipe |
| --- | --- |
| Background | `#0d1016`, with the light as a gradient from the right edge (28% opacity, fading by 65%; 10% when tired) |
| Shadow side of the face (left, a broad plane) | skin blended 42% toward cool navy `#1b2340` |
| Mid shadows (eye sockets, under the cheekbone) | skin blended 20% toward `#1b2340` |
| Lit rim (right edge of face, neck, ear) | skin blended 38% toward the light |
| Lips and fine lines | skin blended 50% toward `#2a1210` |
| Brows | hair blended 45% toward `#0d0a09` |
| Hair highlight band (right side) | hair blended 50% toward the light |
| Shirt lit side | shirt blended 38% toward the light |
| Eyes | `#120d0b` almond shapes with a small white catchlight |

No outlines around the head. Depth comes from the planes: shadow side, cheekbone, nose side, lit rim.

### Skin tones
Twelve tones, light to deep: `#f6d7c3 #efc3a4 #e3b08f #d49a76 #c68863 #b07350 #9a6142 #855236 #6f432b #5c3623 #4a2b1d #3b2218`.

Culture comes from the surname, using the game's own name lists (`src/data/recruitPools.js`). It sets a wide band, and the bands overlap:

| Culture | Tones (index) |
| --- | --- |
| Hong Kong / Cantonese | 1–6 |
| Filipino | 3–8 |
| South Asian | 3–10 |
| Southeast Asian | 2–8 |
| African | 6–11 |
| European | 0–5 |
| Unknown | all |

### Head shapes
Four (half-width / jaw / chin / chin height): oval 11.5/7.5/3.2/45, round 12.5/9/4/44, square 12/10/5/45, long 10.8/7/3/46.5. Eyes sit around y 29, brows around y 25, mouth around y 40, hairline around y 19. Each person's anatomy (below) then adjusts width, jaw and chin.

### Face anatomy (since 2026-10-28)
Everyone used to share one set of eyes, brows, nose and mouth. Now each face has its own, from continuous measurements on a **third seed** (`id|name|face`, `anatomyOf()`), so hair, chrome and gear keep their picks. New measurements go at the end of `anatomyOf()`, never earlier. `portrait(op, { anatomy: false })` still draws the earlier shared face for comparison sheets.

| Part | Range (64-grid) |
| --- | --- |
| Head | half-width ±1.2, jaw −2.2 to +1.8 (never wider than the head less 1.2), chin width −1 to +1.6, chin height −1.2 to +1.8 |
| Eyes | centre 4.1–5.2 from the midline, height y 28.5–29.6, half-width 1.6–2.6, upper-lid arc 0.45–1.4, tilt −0.8 (outer corners down) to +1 (up). Lids: **monolid**, **crease** (a fine line above), **hooded** (a fold of skin over the outer lid), **deep-set** (a shadowed socket); half the time the lid leans by culture (Hong Kong: mono, hooded; Southeast Asian: mono, hooded; Filipino: mono, crease; African: crease, deep; South Asian and European: crease, deep, hooded). **Eyes with an arc over 0.85 show their whites** (`#e8e2d8` blended 25% toward the skin) with a dark iris looking slightly toward the light. |
| Brows | tapered shapes, thick at the inner end: thickness 0.7–2.6, arch −0.2 to 1.5, height ±0.5. Expressions move the ends from each person's own line. |
| Nose | tip at y 34.6–37.3, width 1.1–2.8; bridge straight (3 in 6), **hooked** (a line down the lit side), **button** (a round highlight on the tip) or **broad** (shaded nostril wings). |
| Mouth | half-width 1.9–3.4, at y 39.4–40.9; an upper lip shows when its fullness is over 0.45; lower lip 0.7–2.6. Moustaches and beards move with the mouth. |
| Cheeks | low (as before, 2 in 4), **high** (the cheekbone plane higher and darker) or **soft** (faint). |
| Ears, neck | ears 0.85–1.2× and up to 0.8 further out; neck half-width 3.7–5.1. |
| Skin | freckles 10% (nine dots over the nose and cheeks), a mole 12% (one of six spots). |
| Age | lines from nose to mouth from 33 (stronger with age), eye bags and a forehead line from 45. |

Lenses (cyber-eye, half-chrome), glasses and moustaches follow the eyes and mouth to wherever they sit.

### Small details (since 2026-12-22)
The plain face plus small flat shapes, on every portrait drawn at **44px or larger** (`src/ui/facedetail.js`; `portrait(op, { detail: false })` draws the plain face for comparison sheets). Smaller ones (32px picks, fight chips, map tokens) stay plain.

- **Rules:** flat shapes only, no soft gradients, no outlines, never photoreal. Detail only adds: the plain face's own shapes are all still there. **The mouth gets nothing** (owner: "the simple mouths original were fine"). Tired and dead stares get no colour in the iris.
- **Hair:** locks in darker, paler and lit tones inside each style's outline; ties, plaits, curls and stubble specks. A split dye keeps its two colours.
- **Face and clothes:** lid lines and a tint low in the iris, ear folds, planes on the cheekbone, nose bridge and lit eye socket, a shadow under the jaw, collar flaps, seams and stitching.
- **Ink and worn things:** a finer second set of lines on each tattoo; rivets, vents, filter teeth and panel lines on masks; glints and hinges on glasses; the weave, rivets or rim lights of each hat; a hoop and drop on the earring; a housing for the temple port and an inner ring in each lens.
- **Seeds:** each layer has its own (`id|name|detail|layer`), so changing one never moves another.

### Career marks (since 2026-10-28, from game state)
What the job leaves on a face, for good. `src/core/marks.js` records each one in `op.marks` (with a history line, and "Marked: ..." on the profile); `art.js` draws them and places them from the person's own seed (`id|name|scarN`), so a mark never moves. Drawn on the anatomy face; hidden under a faceplate (the text still says so).

| Mark | When | What the face shows |
| --- | --- | --- |
| Scar (up to 3) | a serious or critical wound, at most one a day | a raised pale line (skin blended 50% toward `#ffe0dc`) over a dark edge (skin 45% toward `#2a1210`), with stitch marks across it. Sites, from the seed: shadow cheek, through the shadow-side brow (the brow keeps a gap; skipped if the face already has a random scar or cut there), through the lip, the chin, across the nose, the lit cheek (skipped under a half-chrome plate). |
| Extra chrome (up to 2) | a job that ends with neural load over 70 (the line the game warns at) | on the **shadow side**, so it never clashes with bought chrome on the lit side, in the chrome colour, glowing and haloing with load like other chrome: first a port at the temple with a trace to a node by the eye; second, three ringed ports along the jaw. |
| The crew's mark (once) | ten jobs with the crew | a small neon **lantern** (the city is Lantern Bay) in the city-light colour, under the shadow-side eye. |

### Features and how often they appear (random, fixed per person)

| Feature | Options and odds |
| --- | --- |
| Hair style | crop, buzz, long, bob, bun, curls, locs, undercut (with a geometric tattoo on the shaved side), slick-back (wet shine), fiber-optic dreads (glowing strands and tips), bald. A third of the time the style leans by culture (African: curls, locs, buzz; South Asian: long, crop; European: crop, bob). |
| Hair colour | natural `#17171b #241c19 #3a291e #563820 #7f5428 #a37540`; 15% dyed `#ff4f7b #36d6c3 #a78bfa #f5b942 #7dd3fc`; grey `#b9bcc4` for 60% of those 45 or older |
| Split-dye | 12% of people with hair: the left half in a second neon colour |
| Chrome | temple port (3 in 7; the cheap street standard), circuit lines on the jaw, temple or nose bridge (2 in 7), cyber-eye lens on the lit side (1 in 7), synthetic-skin patch with a clean-cut seam (1 in 7). Chrome colour: cyan (half), red or amber. The side view's figures (`ui/figure.js lensOfProfile`, 2026-12-11) draw the lens too, not a glow: a seam round the socket, a steel bracket back to the temple with a status light, a dark housing in a steel rim, the iris lit round a dark aperture looking forward, a sheen and a catchlight; asleep it dims to standby. No glasses over a lens, as on the portrait. |
| Markings | none (3 in 7), geometric neon tattoo (one of six designs fixed by the runner's id, `art.js TATTOO_LOOKS`: nested diamond, corner brackets, circuit trace, scale pattern, stepped line, reticle), neck barcode, jagged street scar, clean cut. All ink is drawn twice, a dark ink under the skin and a thin neon line on top, with square ends and mitred corners; the undercut's shaved side carries stepped chevrons on a spine, and the crew's mark is a small hanging lantern under the shadow-side eye |
| Eyewear | visor 5% (never with a cyber-eye); glasses 12% otherwise |
| Other | stubble 12%, earring 25% (sodium gold), shirt in one of five dark colours |

**Gear and looks** (added 2026-10-25). Drawn from a **second seed** (`id|name|gear`, in `withGear()`), so adding them left every feature above exactly as it was. New gear goes at the end of that pick list, never in the middle.

| Feature | Options and odds |
| --- | --- |
| Monk | 6% of Hong Kong names, 1.5% of everyone else. Shaved head; no earring, dye or facial hair. Robes replace the shirt: **grey** (2 in 4), a Chinese crossed-collar robe `#6b6f78` with a dark collar band; **ochre**, a brown robe `#5e4630` with an ochre kasaya `#b06a24` across the left shoulder, patchwork seams; **cyber**, a dark robe `#22252d` with a collar edged in the chrome colour. All wear a mala of 13 wooden beads `#7a4a2a` round the neck (the cyber monk's every third bead glows in the chrome colour). 35% of monks wear the woven hat. |
| Shaolin monk | Added 2026-10-28, the last pick on the gear seed (so nobody else changed): 4% of Hong Kong names, 3% of Southeast Asian ones, 0.4% of everyone else, among people not already monks. Saffron robe `#c8681c` with a dark crossed collar `#7a3410`; a heavier mala of 11 big dark beads `#3a2214`; nine ordination dots in three rows on the shaved crown (skin blended 55% toward `#f3e2d6`, a faint shadow under each). Always bare-faced: no hat, mask, glasses, visor or half-chrome plate. |
| Half-chrome face | 3%. A gunmetal plate `#58606b` over the lit half of the face, seamed into the skin just right of the nose and mouth, with panel lines, rivets and a cheek vent; the lit-side eye is a lens and the ear a metal disc, both glowing with neural load. It replaces any other chrome, glasses and visor. |
| Mask | 7%: **Respirator**: rounded `#2a2f38` with twin filter cans and a status LED. **Jaw plate**: angular gunmetal `#4a525d` from nose to chin with breathing slots. **LED grille**: black `#101318` with an LED line where the mouth is, drawn to match the real mood (flat, smirk, zigzag when stressed, dotted and dim for the dead stare, drooping when tired). These can come with a visor. A mask hides facial hair. |
| Full mask | 3%, from its own pick, replacing any other mask, glasses and visor; it hides the eyes. **Goggles**: the respirator plus sealed round goggles with tinted lenses that catch the city light, on a strap. **Faceplate**: a smooth plate `#2b3039` over the whole face with a centre seam, mouth vents and two angled LED eye slits in the chrome colour that brighten (and halo) with neural load; it hides other chrome, and injury shows as a crack across the plate instead of a plaster. |
| Conical hat | 7% (non-monks). **Steel war hat** (2 in 4): a shallow riveted cone `#5b636e` with ribs and a lit rim. **Carbon hat with a neon rim**: dark `#1c2028`, its rim a glowing line in the chrome colour. **Woven hat**: a deeper straw cone `#a8844c` with weave lines and a chin cord. All cast a shadow band across the brow; hair is clipped under the cone and a bun is hidden. |
| Facial hair | 20%, anyone, in the hair colour: pencil moustache, goatee (2 in 6), long drooping moustache, soul patch, short full beard (follows the jaw, with a chin tuft). |

### Condition and expression (from game state, never random)

| What the game says | What the face shows |
| --- | --- |
| Light injury | one of four presets, fixed by the runner's id (`art.js WOUND_LOOKS`): a crossed plaster on the lit cheek; a split brow held with butterfly strips; a bruised eye; a graze on the lit cheek (cuts and bruises go on the shadow side, pads on the lit cheek) |
| Serious injury | one of three: a gauze band across the brow with a blood spot and the plaster; a taped gauze pad on the lit cheek with a bruised eye; a split lip with a bruised eye and a stitched brow |
| Critical injury | a gauze wrap round the head with blood coming through, and a dark swollen eye |
| Fatigue over 60 | heavy lids, shadowed eyes, flatter mouth, the city light dims |
| Neural load | chrome glows brighter, with a halo above 40% |
| Neural load over 70 or burnout 60+ | dead-eyed stare: flat lids, no catchlight |
| Morale below 35 | stressed: narrow eyes, inward brows, clenched teeth |
| Morale 80+ | smirk: one mouth corner up, one brow raised |
| Fallen (memorial wall) | greyscale at 70% opacity |

Tired eyes override any expression. First match wins: dead stare, then stressed, then smirk, then neutral.

---

## Rifle looks (since 2026-10-29)

Every rifle is built from a kit of parts and has its own name. The parts, their names and the odds are data (`src/data/gearLooks.js`), `src/core/looks.js` rolls them from the game's seed and the item's id (never the shared dice), and `rifleBuild()` in `src/ui/art.js` draws them in the 96×32 item frame, lit by the carrier's city light (the safehouse's sodium lamp in the stash). The same drawing hangs on the portrait.

| Part | Options |
| --- | --- |
| Frame | **marksman** (scope, suppressor, folded bipod), **carbine** (collapsible stock, curved magazine, red dot), **bullpup** (one-piece shell, magazine behind the grip, carry-handle scope), **heavy** (big box magazine, thick barrel, slotted muzzle brake, long scope), **heritage** (long wooden stock to the muzzle, barrel bands, iron sights, bolt with a ball knob) |
| Finish, street | gunmetal and old wood (grain, taped grip) `#6b4a2e`/`#454c57`; rust (chipped olive and rusted metal) `#4b4f3b`/`#6b4733`; urban camo `#5b616b` with grey blocks; bamboo `#b8995a` with node rings; candy-pink paint `#ff4f7b` (gloss) |
| Finish, pro | rosewood and brass `#5a2a1c`/`#a07c44` with mother-of-pearl inlay; carbon `#272c35` with a thumbhole and a neon line; cinnabar lacquer `#a8261e` with gold trim `#d9a441`; jade and bronze `#3d8a68`/`#7a5c34` with pale veins; temple bronze (green patina `#6fa08a`, gold trim); black lacquer and gold `#16171b`/`#c9a24a`; white ceramic `#d8dce2` with a neon line |
| Engraving | gold xiangyun **clouds** on the stock; **dragon scales** across the handguard; a **neon circuit** along the receiver in the carrier's chrome colour. Street 15%, pro 60%. |
| Charm | **red silk tassel** from the butt; **paper talisman** (yellow `#e9d27c`, red strokes `#b3261e`) on the stock; **lucky coin** (gold, square hole) on red cord; **prayer beads** from the swivel; **mahjong tile**; **lucky sticker** (pink cat face); **hazard tape** on the handguard. About half of rifles have one; street and pro shelves stock different charms. |

**Names** are two words: one from the finish, engraving or charm, one from the frame ("Vermilion Heron", "Ghost Heirloom", "Emerald Hornet"). Every part is drawn with flat planes: a lit band along each part's top and a shaded band along its bottom.

## Sidearm looks (since 2026-10-29)

Sidearms use the rifle's kit idea, drawn bigger in the same 96×32 frame by `sidearmBuild()`, and lean into the city's neon. Parts, names and odds in `SIDEARM_LOOKS` (`src/data/gearLooks.js`). They show in the armoury and on gear tiles, **not on faces** (owner's call: a chest holster was too small to read at this crop).

| Part | Options |
| --- | --- |
| Frame | compact, revolver (fluted cylinder, hammer), machine pistol (long magazine, foregrip, folded wire stock), heritage (broom-handle grip, magazine ahead of the trigger), hand cannon (ported slide, compensator); pro only: **smart pistol** (rounded slide, light strip, floating holo sight, status lights, a smartlink cable to the wrist) and **coil pistol** (twin rails with glowing rings, a lit power cell and cable) |
| Finish, street | blued steel (stippled grip), stainless and walnut, black polymer, desert tan, hazard yellow (black stripes), black with neon edges |
| Finish, pro | cinnabar lacquer (gold trim), jade grips and bronze, pearl grips (pink and blue sheen), rosewood and brass (inlay), black and gold (grip medallion), holographic chrome (cyan, violet and pink bands), clinic white with a light strip, ronin (matte black, red-wrapped grip, red eyes) |
| Mod | laser sight (always red, the beam to the frame's edge), holo sight, glowing vents, LED ammo counter, dragon scales, gold clouds, neon circuit |
| Charm | red silk tassel, lucky coin, paper talisman, mahjong tile, lucky sticker, neon keychain, data shard, hologram lucky cat (pink) |

### Glow colours (rifles and sidearms)
A gun **only glows when something on it lights up** (marked `glows: true` in the data: carbon and ceramic rifles, neon circuits; neon-edged, clinic-white, smart and coil sidearms, holo sights, vents, LED counters, keychains and data shards). Those roll a colour: **cyan** `#3de8d8`, **neon purple** `#b26bff`, **red** `#ff3d5f`, **gold** `#ffc23d`, and since 2026-12-06 **acid green** `#8dff3d` and **hot pink** `#ff4fb8` (`GLOW_COLOURS` in `art.js`). A **brass temple bell** joined the rifle and sidearm charms the same day. A glow is drawn flat: a wide faint stroke, a narrower one and a bright core, never a blur. Rifles bought before glows existed light up in their carrier's chrome colour.

## Bow looks (since 2026-12-06)

The folding bow (mockup and every round of the owner's notes: `docs/mockups/2026-12-06-cyber-bow/`) is drawn by `ui/bowart.js`: open in the gear's 96×32 frame (`bowBuild`), folded in the 64×64 square (`bowFolded`) when it sits in one bag cell. Same hand as the guns: flat planes, hard light from the right, no outlines. Parts, names and odds in `BOW_LOOKS` (`src/data/gearLooks.js`); not on faces. Every bow glows, because every bow has a lit string.

| Part | Options |
| --- | --- |
| Frame | **Jackknife** (folding compound: split limbs on hinge knuckles, two cams), **Kingfisher** (takedown recurve, limbs off at two bolts), **Cricket** (pocket compound, telescoping limbs, the smallest), **Old Moon** (horn bow, its ears hooking in, carried in a silk bag); pro only: **Railwire** (coil bow: a sealed shell, coil rings, emitter tips, monofilament string) |
| Finish, street | bare aluminium (taped grip, one scavenged hazard cam), black polymer, hazard yellow, bamboo laminate, birch bark and horn, candy-pink paint |
| Finish, pro | anodised black (hex-dot light panels), cinnabar lacquer (gold trim), jade and bronze, black lacquer and gold, clinic white, holographic chrome |
| Mod | pin sight, stabiliser, bow quiver, rangefinder, gold clouds, dragon scales, neon circuit |
| Charm | red silk tassel, paper talisman, lucky coin, prayer beads, mahjong tile, lucky sticker, neon keychain, hologram lucky cat, brass temple bell |

On every frame: the **draw-lit string** (pro: lit in the bow's glow colour; street: a salvaged thread that only just lights), **hush dampers** (magnetic pucks; a lit ring on the pro), and on the pro a **bend thread** along each limb. Compound strings run cam centre to cam centre, behind the wheels; a cam is a plain wheel with a dark rim, a lit top, five lightening holes and a hub (three holes read as a radiation sign). The lore behind each: `WORLD.md`, "Weapons and drones".

## Rifle and sidearm parts (since 2026-12-10)

Rifles and sidearms are built from parts round their frame (owner: "Do the same parts idea for rifles and sidearms"). The frame's silhouette stays as drawn in `ui/art.js`; each slot is the frame's own piece (the likeliest) or another drawn by `ui/gunparts.js` at the frame's anchor (`at`). A gun owned before this has no parts and draws as it always did. Parts and odds in `RIFLE_PARTS` and `SIDEARM_PARTS` (`src/data/gearLooks.js`).

| Slot | Options |
| --- | --- |
| Rifle optic | own, red-dot sight, holo sight (a lit window and reticle), long scope (length from the gun's seed), iron sights |
| Rifle muzzle | own, brake (ported), suppressor (ringed, by length), flash cone |
| Rifle magazine | own, box, curved, drum (a round drum, its size from the seed), twin-stack |
| Under the barrel | own (the marksman's and heavy's folded bipod), none, foregrip, bipod, gun light |
| Sidearm muzzle | own, compensator (in the slide's colour, ported), suppressor, neon ring |
| Sidearm grip | own, cord wrap (red, gold, jade or pink cord), skeleton (cut-outs) |
| Sidearm slide | own, windows (the barrel showing), vented top |
| Dress | the Liners': hanzi decal on the stock or slide, LED readout on the receiver, neon cable, chevrons on the handguard or slide, barcode; tape wound round the grip on half the street ones |

## Small details on weapons and gear (since 2026-12-22)

Rifles, sidearms, shotguns, Liners and folding bows carry small flat shapes over the plain drawing (`src/ui/gundetail.js`; `gearArt(item, { detail: false })` draws the plain weapon). The figures in a building's side view stay plain.

- **Rules:** as on the portraits: flat shapes only, no gradients, no outlines, never photoreal, and the silhouette stays as it was. Nothing is random, so a weapon looks the same everywhere. Each detail is drawn at its part's depth, so parts, mods and charms still cover it.
- **Every body:** a paler upper plane, a darker lower one, a lit end on the right and a shaded one on the left. Pistol grips have no planes (they band on pale grips).
- **Metal:** an ejection port with the bolt in it, seams (a dark line with a lit edge under it), slotted screws, a trigger, a muzzle bore with a lit rim, toothed rails, ribs on magazines and drums, turrets and rings on scopes.
- **Furniture:** a second, finer grain and a knot on wood; chequering on plain grips (never on wood, pearl, stippled, wrapped or medallion grips); rubber ribs on butts; a stitched sling with a buckle.
- **Bows:** laminated limbs, turned knuckles, ribbed grips, and thread wound on the string where the arrow sits.
- **Near-black colours are lifted** (`lift`), the darkest still the darkest, so a black gun's grip and magazine show against the frame.
- **Order:** body, details, engraving or mod, the ejection port, the panel, then the labels and readouts, then the charm. On a sidearm, clouds, chevrons and the barcode go either side of the port.
- **Everything else** (`src/ui/tooldetail.js`: nunchaku, drones, decks, vests, kits, charges, implants): stitches, buckles and press studs on cloth; screws, seams, vents and ribbed cables on machines; legends on keys, a faint shine on screens; labels and marks on ampoules. A black item's pouches, patches and keys are a step paler than its cloth.

## Liner looks (since 2026-12-10)

The Liner, a laser blaster (mockup and the owner's picks: `docs/mockups/2026-12-10-laser-blaster/`, round 3 for the parts), is **built from parts** and drawn by `ui/linerart.js` (`linerBuild`) in the gear's 96×32 frame, scaled up a little when it is short so each fills the frame about as much. Same hand as the guns: flat planes, hard light from the right, no outlines, a lit band on top, a navy shadow under. Parts, odds and names in `LINER_LOOKS` and `LINER_PARTS` (`src/data/gearLooks.js`), rolled by `core/looks.js linerParts`. Every Liner glows in its beam's colour (lens, crystal, canister, coil); a street one fires red with its lights dimmed.

| Part | Options |
| --- | --- |
| Frame (a family: odds over the parts) | **Lighthouse** (bullpup: shroud body, the cell behind the grip), **Torch** (breaker-yard cutter: slab or ribbed, coils, canisters, forks), **Strobe** (printed slab, no stock), **Longline** (survey carbine: brace or skeleton stock, long finned barrel), **Spine** (beam rifle from the owner's picture: dorsal plates over a dark body with bone bands, three barrels bound, a crystal tip, a skeleton stock, a veined canister); pro only: **Prism** (shroud, open coil, crystal or fork) |
| Stock | none, solid, skeleton (an open frame with ribs and a shell butt plate), wire brace |
| Body | slab, shroud (a perforated vent), spined (plates rising to the rear like scales), ribbed (bands round a lit seam) |
| Barrel | one, twin, three bound (rings in the trim colour, a lit core), finned jacket, open coil |
| Emitter | lens, crystal tip, fork (a spark between prongs), cooling crown |
| Cell | behind the grip (a bullpup), canister (glowing, veined, banded), twin vials on top, a hip-pack cable |
| Top | none, bank sight, holo reticle, carry handle, heat fins (hot tips on a pro) |
| Dress | hanzi decal (光 線 龍 雷 鬼 福 夜 電; a paper sticker on a street one), LED readout, neon cable, chevrons, barcode; tape on every street one |
| Finish, street | gunmetal, yard orange, surplus olive, printed grey polymer, hazard yellow; one part (barrel, stock or cell) salvaged in gunmetal |
| Finish, pro | blue-black, anodised black, clinic white, black lacquer and gold, cinnabar lacquer, violet and bone, jade and gold, holo chrome |
| Mod | bank sight (as the top part), racing stripes, grip tape, neon circuit, gold clouds |
| Charm | red silk tassel, paper talisman, lucky coin, lucky sticker, neon keychain, data shard, hologram lucky cat, brass temple bell |

Numbers from each Liner's own seed: body and barrel length (by family), stock length, rings, plates, fins, body depth and the canister's veins.

In a fight the beam is thin and held (the Bank-shot look): a glow, a bright core, a crawl along it, a scorch where it lands, and the bank leg drawn on from the target while the first beam holds. The lore behind it: `WORLD.md`, "Weapons and drones".

## Joss

The crew's bootleg AI (`WORLD.md`, "Joss"). They/them.

- **Current design:** the **Old Town Lantern**, Joss's on-screen avatar. A round Chinese paper lantern in warm vermilion, with amber-lit ribs, a strip of yellow repair tape, and a cable tassel. The face stays cyan against a dark centre. The larger drawing (`jossIcon`, 64 px and up) adds a soft warm halo and two extra ribs; the 32 px badge leaves them out. This is how Joss appears on comms, not a change to the handset and salvaged relay boards they run on.
- **Face on the screen:** cyan strokes (2.4 wide, round caps): two short eye strokes and a mouth. Four moods:
  - **neutral:** straight eyes, flat mouth.
  - **happy:** arched eyes, smile (quiet days, first day).
  - **worried:** brows angled up, frown (bills short, broke, crew hurt).
  - **smug:** one eye squinting, crooked smile (Sunday, bills paid).
- **Frame on Today:** a hexagon "comms channel" badge with a cyan tint, labelled "JOSS · ONLINE".
- **Motion:** blinks every 6 seconds; the light at the end of the cable breathes every 3; both stop for reduced motion.
- **Earlier looks:** the handset, round droid and relay box remain in `jossIcon` for comparison.

---

## Prompts

### 1. For a coding session (paste at the start of a new chat)

```
You're extending the art in Syndicate Manager (repo MarcusW9/syndicate-manager).
Read CLAUDE.md, then ART.md, then src/ui/art.js before changing anything.

The art is inline SVG drawn in code (src/ui/art.js), no image files. Portraits:
64×64 grid cropped to "9 6 46 46", square frame with the top-right corner cut,
flat-colour vector, Citizen Sleeper style: real skin tones lit from the right by one
city-light colour per person (cyan #3de8d8, red #ff3d5f, sodium #f2b544, violet
#9b8cff), shadow side blended 42% toward navy #1b2340, lit rim 38% toward the light,
no outlines, depth from light and shadow planes.

Non-negotiables: faces come from a stable hash of id+name (no Math.random, nothing
stored in the save); expressions and condition marks come from game state only
(stateOf), never chance; every tone readable (catchlights, neon ink); no "tribal"
designs; everyone 18+; portraits are aria-hidden and every fact they show is also in
text; no DOM in src/core. New features: add the choice with its odds at the END of
withGear()'s picks, or a new face measurement at the END of anatomyOf() (never
earlier, or existing faces change); marks that come from play are recorded in
src/core/marks.js and only drawn in art.js. Draw
it in portrait(), add a row to ART.md's feature table, add a test in
tests/art.test.js, log the decision in DESIGN.md, and add a changelog entry (docs/changelog/).
Check results by rendering a sheet of real generated crew with Playwright at 48px and
104px before committing.
```

### 2. For an image-generation tool (reference, mood boards, promo)

Using AI-generated images in the game itself is the owner's decision (rights, consistency and how players feel about it). These prompts are for reference and exploration unless the owner says otherwise.

**Style prompt (use as-is, then add a character line):**
```
Flat-colour vector portrait, head and upper shoulders, straight-on, neutral pose,
square crop. Minimalist cyberpunk illustration in the style of Citizen Sleeper:
bold flat shapes, hard-edged light and shadow planes, no outlines, very little line
detail, small almond eyes with a tiny highlight, short thick brows. Real natural
skin tone. One coloured city light falling from the right side of the face (choose:
cyan #3de8d8 / signal red #ff3d5f / sodium yellow #f2b544 / violet #9b8cff), the left
half of the face in cool navy shadow (#1b2340). Dark near-black background (#0d1016)
with a soft glow of the same light colour from the right edge. Muted, grown-up, warm
with an edge. Adult, 18+.
```

**Negative prompt:**
```
photorealistic, 3D render, painterly brush texture, thick outlines, anime, chibi,
exaggerated features, caricature, tribal tattoos, magic, glowing eyes without
hardware, text, watermark, busy background, multiple people, child, teenager
```

**Character line, fill the brackets:**
```
Character: [name], [age], [role]. [skin tone: e.g. deep brown / light olive / tan].
Hair: [style and colour]. Chrome: [temple port / cyber-eye lens in cyan / glowing
circuit lines along the jaw / synthetic skin patch with a clean seam]. Marking:
[none / small geometric neon tattoo on the cheek / barcode on the neck / jagged scar].
Wearing [dark shirt or jacket]. Expression: [neutral / slight smirk / tired, heavy
lids / stressed, jaw clenched / blank dead-eyed stare]. Condition: [none / plaster on
the cheek / gauze across the brow].
```

**Named cast, ready to use with the style prompt.** Ages, jobs and props come from `WORLD.md`; skin tone, hair and clothing beyond what it says are **suggestions, not canon**. Confirm them with the owner (and add them to `WORLD.md`) before final art.
- **Auntie Fung:** 71, Old Town tea-shop elder and quiet fence. Light olive skin, deeply lined, grey hair in a low bun, reading glasses pushed down her nose, plain dark high-collared top. Sodium-yellow light. Expression: calm, knowing, unreadable. Chrome: an old, scuffed temple port.
- **Mr. Szeto:** property developer, Glass Heights. Light tan skin, neat short black hair greying at the temples, expensive charcoal suit, white shirt, no tie. Cold cyan light. Expression: composed, faint smile that doesn't reach the eyes. Chrome: none visible (he's rich: the hardware is hidden).
- **The Ferryman ("Leung Ka-wai"):** older boatman who never steps ashore. Weathered brown skin, short salt-and-pepper hair, stubble, a clove cigarette held backwards between his lips, salt-stained work jacket. Signal-red light like a harbour lamp. Expression: guarded, tired eyes.
- **Madam Rao:** Night Market moneylender in a silk shop. Medium brown skin, black hair pulled back, gold earrings, a saffron-and-crimson silk sari border at the shoulder. Sodium-yellow light. Expression: a warm smile that's the dangerous part.
- **Ruth Okonkwo:** off-books broker for Aether-Harbour. Deep brown skin, short natural hair, grey suit, plain earrings. Violet light. Expression: flat, watchful, gives nothing away. Chrome: a thin circuit line at the temple.
- **Doc Siu:** ex-hospital surgeon, unlicensed clinic under Tenement Block 9. Light olive skin, hair scraped back, a cigarette, surgical mask pulled under the chin. Cyan light. Expression: dry, unimpressed.
- **Joss:** a round vermilion Chinese paper lantern with amber ribs and a wire tassel, a strip of repair tape, and a simple cyan face against a dark centre. Warm light comes through the paper.

### 3. For an illustrator (commissioning a parts kit)

> We're making a text-first crew-management game set in a fictional, Hong Kong-inspired cyberpunk city in 2057. Hundreds of characters are generated, so we need portraits as a **kit of vector parts** that code assembles and colours, in the style described in our art bible (ART.md, attached).
>
> **Style:** flat colour, hard light and shadow planes, no outlines, minimal line detail, like Citizen Sleeper. Straight-on, head and upper shoulders, one pose.
>
> **Format:** SVG, one part per file, on a shared 64×64 grid (head centred at x 32, eyes at y 29). Flat fills only, named by role so code can recolour them: `skin`, `skin-shadow`, `skin-mid`, `skin-lit`, `hair`, `hair-lit`, `brow`, `lip`, `shirt`, `shirt-lit`, `chrome`, `ink`. No gradients, filters or embedded raster.
>
> **Parts:**
> - 4–6 head shapes, each with its shadow, cheek and rim planes.
> - 12+ hairstyles, each with a back layer, top layer and highlight: crop, buzz, long, bob, bun, curls, locs, undercut, slick-back, fiber dreads, bald.
> - Eyes in 5 states: neutral, tired, stressed, dead stare, smirk.
> - Brows and mouths matching those states.
> - 3 noses, 2 ears.
> - Chrome: temple port, cyber-eye, 3 circuit routes, synthetic seam.
> - Markings: 4 geometric tattoos, barcode, 2 scars.
> - Injuries: plaster, gauze.
> - Glasses, visor, earring, stubble.
> - Facial hair: pencil moustache, goatee, long drooping moustache, soul patch, short beard.
> - Gear: 3 masks (respirator, jaw plate, LED grille), 3 conical hats (steel war hat, carbon with neon rim, woven straw), a half-chrome face plate.
> - Monk robes: grey crossed-collar, ochre kasaya over a brown robe, dark cyber robe; a mala of beads.
> - 5 shirt or jacket shapes.
>
> **Must:** work on every skin tone from very light to very deep; adult proportions (all characters are 18+); no "tribal" tattoo designs; readable at 48px.
>
> **Also wanted, separately:** finished portraits of 6 named characters (see "Named cast" in ART.md), and Joss, the crew's AI, drawn as the warm Old Town Lantern.
