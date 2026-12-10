# Every addition to a hall is a room (2026-12-09, mockup, not decided)

Owner: "Instead of individual beds should it be rooms that are being added", then "Design each addition as a room in mockup".
Today a hall's beds come with its buildings and are laid on the floor one square each by the game (`core/hallbuild.js
bedsOnFloor`); the only bed you build is the Bunk room (+2). The screens count single beds ("7/8 beds", a "Free bed" card, "+2
beds"). Here sleeping is a room you add like any other, and beds are only the count of places in the sleeping rooms.

The real game on the filled save of `scripts/capture-hall-page.mjs` (a police raid warned on Old Town), on the hall page as built on
2026-12-09; `capture.mjs` swaps panels for mockup markup, with the runners' faces from the real Crew tab. Nothing here is in the game.

**The rooms** (mockup numbers): sleeping rooms **Bunks** (sleeps 2, 2×1, ¥6,000), **Dorm** (sleeps 4, 2×2, ¥12,000), **Bunk hall**
(sleeps 6, 3×2, ¥18,000; the bigger room is cheaper a place but needs the floor); then the game's rooms as they are (Clinic,
Lookout, Stash, Canteen, Den, Work board; one each a hall). Old Town's Room holds two Dorms (8 places, 7 slept in) and the work
board, with a 2×2 free. **Expand** takes the next building as floor, and it comes with one sleeping room (the Flat with a Dorm, so
it still adds 4 places as today; the Kitchen with Bunks).

Shared by A and B:
- **Status**: a building's card lists its rooms as tiles (`DORM 1 4/4`, `DORM 2 3/4`, `WORK BOARD`, `+ 2×2 FREE`) and "Sleeps 7/8";
  a locked building says what floor it has and which sleeping room comes with it.
- **Crew** (`crew`, `phone-crew`): who sleeps here grouped by room, a row of four places a dorm, a free place dashed in its room.
  Move someone in says "1 free place".
- **Grow**: **Add a room** (sleeping rooms first, then the rest; each with its size, what it does, and its price as the button, or
  why not: "Needs 3×2", "Built", short) beside Expand and Buy.

| Shot | What |
| --- | --- |
| `A-floor-*` | **A, rooms on the floor**: rooms keep their sizes and are placed on the building's floor grid, as the build screen does now. Inside a building the floor is drawn as rooms: a sleeping room shows its cots with a face on each (faces only on a phone), a room its name and what it does, free floor dashed ("2×2 free, pick a room"); beside it, what fits the free floor. More choice (a Bunk hall packs more people but needs a 3×2), and the plan art can draw each room as it does the bunk room now |
| `B-slots-*` | **B, room slots**: no grid inside; each building has a number of slots (the Room 4, the Flat 4, the Kitchen 2) and any room fills one. Inside a building, four equal tiles; Add here lists every room without a size. Simpler, the same on a phone and a computer, no shapes to fit; Bunks drops out (a slot for 2 would be a waste) |

## A, drawn: three looks for the inside of a building (owner: "Can we see A with different varieties can we bring the art in line with the quality and polish of art in the rest of the game")

The hall plan art today (`ui/hallart.js`, `ui/hallsprites.js`) is flat slabs with a light edge. These draw the Room (two Dorms, the Work
board, a free 2×2) to the finish of the scene pictures (ART.md "Scenes": warm lamp light against cold neon through the windows,
materials, soft shadows, a grade, grain, a vignette), in `roomart.mjs`. Who sleeps where is a name chip with the real portrait over
each bed, so the text still says it; the hair and Valve's hat on the pillows are picked by hand from the portraits for the mockup.

| Shot | What |
| --- | --- |
| `A1-plan-*` | **A1, straight down**, the camera the game has now, polished: plank floor, cots with a blanket over a sleeper and the head (or a straw hat) on the pillow, the free cot's blanket folded, lockers, bags and shoes, a fan, rugs; pink and cyan neon spilling in through the north windows, warm pools under the bulbs. The Work board is cork on the wall with notes and red string, a table with a map and a lit terminal. The free floor is dusty, a tarp and crates, the outline and a + to build. Fits the floor grid exactly, so placing rooms reads as now |
| `A2-cutaway-*` | **A2, a cutaway** (three-quarter): the back wall stands with its windows onto the city (neon signs, lit windows), a poster and a clock; the inner walls are cut low so you see into every room; cots, lockers, the table and crates have height, lamps hang on cords. More life than A1, the same grid underneath; rooms at the back sit higher on the screen than the front |
| `A3-section-*` | **A3, a cross-section** from the front: the building sliced open in the rain, each room a lit box. Bunk beds two high with sleepers under their blankets, a washing line, a poster; the work board's cork and red string over a desk and terminal; the empty room dark with a bare bulb, crates and plastic sheeting. Reads at a glance and has the most character, but the floor becomes storeys and widths (a room's size is its width), so placing rooms works differently from the plan, and on a phone the name chips cover the beds (put the faces under the picture there) |

`-inside` at 1440x900; `-phone-inside` at 390x844, scrolled to the picture.

## H1-H3: the same three, higher fidelity (owner: "Can I see the three mockups higher fidelity")

Redrawn in `roomhifi.mjs` as a kit of finished pieces, the way the room art would be made for real (drawn once per room type,
baked to an image at build time like the district pictures, so detail costs nothing at play time):

- **People who read as people.** From above, a face on the pillow (shut eyes, brows, a nose, a mouth) with the hair spread out behind,
  an arm over the blanket; from the side, a head in profile, the body's shape under the blanket, its hem hanging over the mattress.
  Valve sleeps with the straw hat over the face; Static is awake on the phone, its light on the face. Hair, skin and the hat are
  hand-picked from the portraits for the mockup.
- **Materials.** Planks each their own tone, ticking on the mattresses, blankets with stripes and folds, brushed steel, cork, plaster
  come away to brick, concrete with grime, wet glass with the city behind it.
- **Who lives here.** Lockers, bags, slippers, noodles, a thermos, a lucky cat, a washing line, a film poster, a calendar; on the Work
  board the map with pins and red string, two screens, takeaway, an ashtray, a jacket on the chair, the shrine by the door with its
  candles, and Joss's red lantern; the free room boarded up, crates, tins, a ladder, a bucket under a drip.
- **Light.** Dark ambient, warm pendant lamps with cones and pools, pink and cyan neon through the windows, the shrine's red, the
  screens' cyan, a cold bare bulb in the empty room, shadows under everything, ambient occlusion along the walls, then a grade,
  grain and a vignette.

| Shot | What |
| --- | --- |
| `H1-plan-art`, `H1-plan-inside`, `H1-plan-phone-inside` | A1 at the higher finish: straight down, the build grid's camera |
| `H2-cutaway-art`, `H2-cutaway-inside`, `H2-cutaway-phone-inside` | A2: the back wall standing with its windows, inner walls cut low (the Work board's cork board on the cut wall), things with height |
| `H3-section-art`, `H3-section-inside`, `H3-section-phone-inside` | A3: the block sliced open in the rain, two storeys, bunks two high, the roof with its tank, aerial and lantern string, the street |

`-art` is the picture alone at twice its size; `-inside` in the hall page at 1440x900; `-phone-inside` at 390x844. Regenerate the
pictures: `DSF=2 node docs/mockups/2026-12-09-hall-rooms/render-hifi.mjs`; the page shots: `ONLY=hifi node …/capture.mjs`.

`-status`, `-grow` and `-inside` at 1440x900 (each fits one screen, the owner's desktop rule); `-phone-inside` at 390x844, full page.

Open questions for a build: whether a new building comes empty and cheaper, or with its sleeping room (shown); what happens to an old
save's beds (each building's share turned into the sleeping rooms that hold it: 8 = two Dorms, 2 = Bunks); whether the bed counts in
the head and the readouts become "places". Rules change (core `bedsOf`, `bedsOnFloor`, the Bunk room), a save migration and the
tests that count beds; the screens alone could ship first (the Crew grouping and the room tiles work on today's numbers).

Regenerate: `node docs/mockups/2026-12-09-hall-rooms/capture.mjs` (only the drawn looks: `ONLY=art node …`)

## L: the people in it (owner: "The only issue is seeing your guys moving around ... top down you can just see the icons moving around just like during runs"; "Can I see both with the people in it")

The inside from above at H1's finish, with the beds made and empty: the people are face tokens, drawn as runs draw them (a round
face with a ring; hurt gets the runs' red box with a cross), placed by what each is doing, with a name under each. The free 2×2
is built as a Clinic, and a stair goes up. Beside the picture: **Floors**, the building as a small cross-section, a storey a row
(Roof, 2F to add for ¥30,000, 1F Canteen · Den with who's up there, GF lit as the one shown, and who is out along the street), and
**Who's where**, the same in words (text first: the picture never says anything the list doesn't).

| Shot | What |
| --- | --- |
| `L-home` | The ground floor now: Mist hurt in the Clinic, Gale asleep (z), Valve at the board, Static at the terminal; Brass upstairs in the Canteen, Spool and Hex out |
| `L-home-phone`, `L-home-phone-floors` | The same on a phone: the picture, then the floors and the list under it |
| `L-raid-posts` | A raid called: on the compound (the game's own plan), Valve and Static at the gate posts, Brass on the roof, Gale at the window, the police in the street; Mist stays in bed |
| `L-clip.mp4` | 25 seconds, 1440x900: Static goes to sit with Mist, Valve sits down, Brass comes down the stair from the Canteen (the floor counts change); then the raid: the alarm, everyone able runs to the door, and out on the compound to the posts |
| `L-home-art` | The picture alone |

The idle walks follow doorways, not straight through walls; in the game they would be a seeded walk (`core/rng.js`), and every
place would come from the state (hurt in the Clinic, out on a job off the floor). Regenerate: `ONLY=life node …/capture.mjs`
(`life.mjs`; needs ffmpeg for the clip).

## S: the side view with the people in it (owner: "What about the sideview?")

The same people, the same evening and the same raid as L, but the hall as a cross-section: three storeys seen at once (GF the
Work board and a Clinic, 1F the two Dorms, 2F a Canteen and a Den), a steel fire escape up the outside as the way between floors,
and a rooftop nest of sandbags on the roof. The crew are little figures: their face token from the runs for a head on a small
body, walking (legs swing), sitting, lying in a bed with a blanket over them, hurt with the runs' red box. "+ Add a floor" sits
over the roof; the side has **Who's where** and **Floors** (3F to add, then each storey).

| Shot | What |
| --- | --- |
| `S-home` | Now: Mist hurt in the Clinic bed, Gale asleep in a Dorm 2 bunk, Valve at the board, Static at the terminal, Brass at the Canteen table on 2F; Spool and Hex out |
| `S-home-phone` | The whole building on a phone: every floor fits, but the faces are about 15px |
| `S-home-phone-zoom` | The same pinched in on 1F and GF: faces back to token size, the rest of the building off screen |
| `S-raid-posts` | On the compound: Valve and Static at the gate posts, Gale on the roof (she climbed to it), Brass at the window |
| `S-clip.mp4` | 25 seconds, 1440x900: Static goes through to sit with Mist, Valve takes the terminal, Brass comes down from the Canteen through the Den, out onto the fire escape, down two floors and in through the Clinic; then the raid: Gale out of her bunk and up the fire escape to the nest, the rest out of the front door, then the compound |
| `S-side-art` | The picture alone |

Side against top-down (L): the side view shows every floor at once, so growing upward reads at a glance and nobody is ever on
another screen; climbing the fire escape is fun to watch. Its costs: the people need bodies and poses (sit, lie, walk, climb),
the faces are about half L's size (a phone needs a pinch to read them), moving within a floor is only left and right, and a raid
still cuts to the compound from above.

**The owner's take:** "Sideview looks nicer standalone but doesnt work with the portraits on the body's that looks goofy so I
think we'll have to go to the top down view probably." Then: "what about once you click on a building you can build it up with the
sideview (no icons / crew) just a building mode". Regenerate: `ONLY=side node …/capture.mjs` (`side.mjs`; needs ffmpeg).

## T: building mode, and the dorms upgraded (owner: "what about once you click on a building you can build it up with the sideview (no icons / crew) just a building mode"; "Can the bedrooms be upgraded? ... something maybe like a cyberpunk pod")

Building mode is the side view with nobody drawn in it: a chip on each room says what it is and who uses it, in words ("Dorm 2 ·
Capsules · 4 beds · 4 taken · Gale asleep", "Clinic · Mist · hurt, 3 days"), "+ Add a floor" sits over the roof, and tapping a
room picks it. Living stays top-down (L): tap a floor to go in and see the crew. The picked room's panel offers its upgrades. A
dorm has three tiers, drawn in `roomhifi.mjs drawDormTier`: **Bunks** (the old steel bunks, as before), **Capsules** (a plywood
box each fitted into the old room, a blind and a reading light, drawers under), **Pods** (white moulded pods three high, frosted
sliding doors, light strips and a screen inside, the room panelled and lit by LED). The numbers are placeholders for the owner
to judge, nothing in the rules yet: Capsules sleep 4 and shed 2 more fatigue a night (¥8,000); Pods sleep 6 and shed 4 more
(¥20,000, the hall at level 2).

| Shot | What |
| --- | --- |
| `T-build` | Building mode on a desktop: Dorm 1 (bunks) picked, Dorm 2 already Capsules, the upgrade panel with the three tiers |
| `T-build-phone`, `T-build-phone-upgrade` | The same on a phone: the building, then the upgrade panel under it |
| `T-tiers` | The same dorm at the three tiers, side by side |
| `T-tiers-art`, `T-build-art` | The pictures alone (the building with Dorm 1 as Capsules and Dorm 2 as Pods) |

The owner on seeing the tiers: "Great", "Looks good". Regenerate: `ONLY=build node …/capture.mjs` (`build.mjs`).

## C: the compound redrawn (owner: "Can we also redesign the compound view too to bring it in line")

The hall page's Build tab with the compound drawn at the rooms art's finish (`compoundart.mjs compoundHifi`) in place of the flat
plan: the room's tar roof with its tanks, air conditioners, pots and a skylight lit warm; the flat's corrugated roof with solar
panels and a pigeon loft; the back kitchen's tiles; the lane's wet cobbles, steam and lanterns on a cable; the forecourt's slabs,
puddles and the red sign's light; brick walls with glass along the top and the yellow gate; the street with its trike and cart;
the alley behind. It is drawn on the game's own geometry (`data/sites.js compound()`, 360 × 330, four times larger), so the game's
overlay sits on it unchanged: the buildings to tap, the part to Expand, the doors, the labels, the way in, the posts. What isn't
ours yet is in shadow and hatched. Defences have pieces drawn from above (sandbags, a steel plate, the turret with its arc).

| Shot | What |
| --- | --- |
| `C-compound` | Build tab, Old Town at level 1: the room ours, the flat next (Expand ¥20,000), the yard and back kitchen later; the police's way in |
| `C-compound-phone` | The same on a phone |
| `C-compound-raid` | A raid on it: Valve and Static at the gate posts, Gale on the roof, Brass at the window, the police in the street, the gate lamps red |
| `C-compound-art`, `C-compound-grown-art` | The art alone; grown: every part ours, sandbags, a steel plate and the turret by the gate (as art, the save is level 1) |

The owner's picks the same day: **a building opens in the side view** (building mode, no crew drawn); outside it, **the compound
from above** is the hall's map; **dorms upgrade** Bunks → Capsules → Pods, with quicker healing as well as rest. Regenerate:
`ONLY=compound node …/capture.mjs` and `node …/render-compound.mjs` (`compound.mjs`, `compoundart.mjs`).


## F: the side view with people drawn in profile (owner: "yes build the option 1 mockup")

S again, with the one thing the owner objected to changed: no face tokens on bodies. Each person is drawn whole, in profile, from
the same face data as their portrait (`ui/art.js faceOf`, `lightOf`): skin, hair style and colour, a dyed streak, hat, mask,
glasses or visor, chrome, facial hair, earring, monk robes, and their city light as the rim along the lit edge. One new pick, the
clothes (a jacket colour and cut: bomber, hoodie, coat, vest, track top; trousers; one in four in white trainers), comes from a seed
of its own (`id|name|outfit`) so nothing the portrait picks moves. Flat colour, hard light and shadow planes, no outlines (ART.md);
the light stays on the world's right whichever way someone faces. About 188 units tall against a 340-unit storey.

They are SVG with a jointed rig (hips, knees, shoulders, elbows, head) animated in the page (`figure.mjs PF_RIG`): standing and
breathing, a walk whose stride matches its speed so the feet don't slide, a run with a forward lean, sitting at a seat's height,
typing, eating, talking, pointing at the board, asleep in a bed under a blanket that rises and falls (eyes shut), hurt with a
bandage. Poses come from where someone is and what state they're in, as the game would read them, never at random. The same
building, people and moves as S, so the two clips compare.

| Shot | What |
| --- | --- |
| `F-home` | Now, on a desktop: Brass eating at the Canteen table, Gale asleep in her bunk, Static at the terminal, Valve at the board, Mist hurt in the Clinic bed |
| `F-home-phone` | The whole building on a phone: everyone about 45px tall, readable by hair, hat and jacket colour, with their name chip |
| `F-home-phone-zoom` | Pinched in on the Work board with Static tapped: a ring at the feet and a card with the face, where they are, "Tap again to open" (nothing is shown only on hover) |
| `F-clip.mp4` | 34 seconds, 1440x900: S's moves (Static to the Clinic, Valve to the terminal, Brass down the fire escape), then the raid: everyone looks up (a red "!"), Gale out of her bunk and running up the fire escape to the nest, the rest running out of the front door, then the compound |
| `F-sheet` | The twelve runners of the save up close: portrait, standing, two walking frames, running, sitting, at a terminal, asleep, facing left |
| `F-walk` | Static's walk and run cycles, eight frames each |

What it shows: from a portrait you can pick out the figure (Valve's hat, Spool's dyed buzz, Thimble's cyan bob, Hex's long hair
and glasses, Brass's curls and red bomber), and the side view's strengths from S stay. What it doesn't settle yet: the motion is
done in code and is serviceable rather than lovely (Fallout Shelter's charm is mostly its animation), and two people with the same
hair can be told apart only by their clothes. If the motion needs to be better, the parts and the face data carry over to a rig
made in Rive. Regenerate: `ONLY=figures node …/capture.mjs` (`figures.mjs`, `figure.mjs`; needs ffmpeg) and `node …/figsheet.mjs`.


## G: body shapes, armour and weapons (owner: "how a more artistic approach in body shape like the fallout shelter look like or chibi")

F's people, rig and moves, in two more body shapes, then dressed for work. Nothing new is picked per person: the same face data,
clothes and city light, with the proportions changed by a build (`figure.mjs BUILDS`): **real** (F, about seven heads tall),
**stocky** (a head half again as big, short thick legs, wide hands and boots, a little neck: the Fallout Shelter direction) and
**chibi** (a head twice as big, rounded, half-length legs, big eyes). All three stand at about the same height, so the building and
its furniture don't change; the rig solves sitting, sleeping and the blanket from each shape.

Most of the time they'll be seen kitted out, so each person also has an **armour** kit (from a seed of its own, `id|name|kit`): back
and front plates, a cummerbund and pouches, a strip of LEDs in their own light, a pauldron and bracer, knee pads and shin guards,
heavy boots with a neon sole, dark gloves and an earpiece with a mic. They carry the game's own weapons, drawn by the game's own gear
art (`core/gear.js makeItem`, `ui/art.js gearArt`): a rifle slung on the back, a pistol in a thigh holster, the folding bow folded
on the back, nunchaku in the belt; raised to aim, the hands are solved onto the grip and the barrel (two-joint reach), the bow held
upright with the string drawn to the cheek. On the stocky and chibi heads that hold put the bow and string across the face
(short arms can't reach past a big head), so there the bow drops below the chin, cants forward and is drawn to the chest; the
nunchaku come down to the chest, the earpiece loses its mic boom (it read as a mouth) and the brow grows half as much as the eyes. Mist: custom rifle; Gale: bow; Valve: nunchaku; Static: verified pistol; Brass: rifle;
Spool: pistol; Hex: premium rifle.

| Shot | What |
| --- | --- |
| `G-lineup` | The seven with weapons: portrait, then real, stocky and chibi standing side by side in street clothes |
| `G-armour-lineup` | The same in armour, weapons up, the three builds side by side |
| `G-armour-real`, `G-armour-stocky`, `G-armour-chibi` | Each build in armour: standing (weapon at rest), walking, running, aiming, facing left |
| `G-sheet-stocky`, `G-sheet-chibi` | F's sheet (every pose) in the other two shapes |
| `G-walk` | The walk and run cycles in all three shapes |
| `G-home-stocky`, `G-home-chibi` (and `-phone`, `-phone-zoom`) | F's home stills in each shape |
| `G-raid-real`, `G-raid-stocky`, `G-raid-chibi` | A raid: the alarm on, Mist hurt in the Clinic bed, Gale aiming from the roof nest, Valve, Static and Brass in armour running for the door with their weapons |
| `G-clip-stocky.mp4`, `G-clip-chibi.mp4` | F's 34-second clip in each shape |
| `G-base-real.mp4`, `G-base-stocky.mp4`, `G-base-chibi.mp4` | The base close up (owner: "in the base definitely looks good can I see them animated"): the building alone, 1280 wide, so people are about 150px tall; everyone at rest for a few seconds, then the clip's moves (Static to Mist with noodles, Valve to the terminal, Brass down the fire escape), the raid called and everyone out |

What it shows: the stocky and chibi shapes read better at phone size (the head carries the face data, and that is what tells people
apart), and they suit a home that is mostly people eating, sleeping and lounging; real suits the fights and the armour best, where
the kit and the weapon read at their true size. Chibi makes the guns toy-like, which cuts against the tone in a raid; stocky keeps
some weight. Not decided: the owner is still exploring the art direction. Regenerate: `ONLY=builds node …/capture.mjs` (stocky
and chibi homes, raids and clips), `ONLY=figures node …/capture.mjs` (F and `G-raid-real`) and `node …/figsheet.mjs` (every sheet
and lineup); `ONLY=base node …/capture.mjs` for the three base close-ups. The owner's call after G: the figures are for the base,
not for fights, for now (hard to read at fight scale).


## H: the chibi with a cooler look (owner: "Can I see the chibi prototypes with a bit more cooler look")

**In the game since 2026-12-10** (owner: "Add to game now I think settled"): the taller chibi (`sd`, `cool`) and the side view are ported to `src/ui/figure.js`, `src/ui/figrig.js`, `src/ui/sideart.js` and `src/ui/sideview.js`. The files here stay as they were, the record of the mockups.

After G the owner set fights aside for these figures ("in the base definitely looks good") and asked for the chibi to look cooler.
A style of its own (`figure.mjs`, `style: 'cool'`), over the same face data, so who's who doesn't move: sharper almond eyes with a
catchlight in their own city light, a straight brow set low, a flat mouth instead of the smile, a jaw; techwear over the same
clothes (a high collar edged in neon, neon piping down the jacket and round the hem in their light, a strap and tag on the chest,
cargo pockets with a knee strap, cuff stripes, dark gloves, chunky boots with a glowing sole; the white trainers stay white); and
a looser stance (feet apart, chin up, arms back). Shown on the chibi as it was and on a taller chibi, **sd**: the head a little
smaller (1.8 against 2.1), the legs longer, the eyes a little smaller, so it reads less like a toddler.

| Shot | What |
| --- | --- |
| `H-lineup` | The seven: portraits, then the chibi as in G, the cool chibi, and the cool taller chibi |
| `H-sheet-cool`, `H-sheet-sd` | Every pose for all twelve runners, cool, in each shape |
| `H-base-chibi.png`, `H-base-sd.png` | The base close up at rest, cool, in each shape |
| `H-base-chibi.mp4`, `H-base-sd.mp4` | The base close up animated (as `G-base`): at rest, moving between rooms, the raid called and everyone out |
| `H-moves-sd.mp4` (and `.gif`) | The owner's pick so far ("cool taller looks good") up close: seven of them side by side through every move the base uses (at rest, walking and running on a floor that moves at their pace, sitting, at a terminal, eating, talking, the alarm, asleep); `node …/hmoves.mjs` |

**Motion, second pass** (owner: "make the animation smoother with more bounce can the stairs animation be slightly more
careful ... right now it clearly looks like theyre sort of gliding up"). In the rig (`figure.mjs PF_RIG`): springs instead of plain
easing (stiff and nearly critical while moving; softer with a little overshoot between poses, so sitting, standing and stopping
settle), stepped implicitly so a slow frame can't throw them; a walk and a run with weight (the body drops onto each footfall and
springs up as the legs pass, a little squash on contact, the head and elbows a beat behind, the shoulders rolling); breathing,
a sway and a weight shift at rest. The stairs: each flight of the fire escape is now ten treads with a sawtooth stringer and a
handrail (`roomhifi.mjs`, `STAIR_TREADS`), and a figure climbs them a tread a footstep (`figures.mjs walk`): the body moves tread
to tread with an ease (the push, then the weight settling) while the legs step in time, a high knee and a lean in on the way up,
a reaching leg and a bending knee on the way down, eyes on the steps. Earlier clips (F, G) keep the first motion; that's the
history.

| Shot | What |
| --- | --- |
| `H-stairs-sd.mp4` | The fire escape up close, the camera following: Brass down two floors, then Gale up to the roof when the alarm goes |
| `H-moves-sd.mp4`, `H-base-sd.mp4`, `H-base-chibi.mp4` | Re-recorded with the new motion |

Regenerate: `node …/hsheet.mjs` (the lineup and sheets), `ONLY=cool node …/capture.mjs` (the base stills and clips and the stairs
close up; `ONLY=stairs` for that alone) and `node …/hmoves.mjs`.
