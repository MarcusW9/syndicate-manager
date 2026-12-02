# Old Town, atmosphere pass (mockup, 2026-12-02)

The owner, after the Docks: "now do old town the same way". So, as with the Docks' round 2 (`../2026-12-02-docks-atmosphere/`):
the game's Old Town picture (the 2026-10-29 `oldTownScene` in `src/ui/districtArt.js`), the same layout, redrawn by the
Glass Heights recipe (ART.md "Scenes") on 720 x 360, the old 720 x 300 picture moved down 40 for more sky, and darker,
as the owner asked of the Docks. Not in the game yet. `node docs/mockups/2026-12-02-oldtown-atmosphere/capture.mjs docs/mockups/2026-12-02-oldtown-atmosphere`
redraws the pictures; the Basin folder's `crop.mjs` and `bench.mjs` work on it.

- `compare.png`: Glass Heights now, Old Town now, the Old Town mockup.
- `oldtown-night.png`: the mockup at 1440 wide. `oldtown-night-390.png`: at phone width (3x).

## Round 15 (owner, same day): the tram's passengers as silhouettes

- "The head and the body should be blended to be less cartoonish; a lot of the people overlap with the left window
  edge". Each passenger is now one silhouette (head, neck and shoulders in a single curved shape), placed inside its
  window (one in the middle, or two side by side) and clipped to the glass, so nobody crosses a window's edge.

## Round 14 (owner, same day): the tram's lines, its passengers, drones in the sky

- "Polish these lines and make the human shadows continuous here; good job overall; add a few drones in the dark
  skyline". The tram's circuit is one clean trace along the lower panel under the windows (right-angled steps, a node at
  each turn); the sun and balloons that poked into the windows are gone. Every window on both decks has a passenger or
  two now, a continuous row. Seven drones cross the dark sky over the blocks, each with its light trail.
- Cost: the drones and passengers took it to 1.66x Glass Heights; the sky drones draw their lights as gradients (no
  filter), the passengers are one path per deck, and the lanterns lose a glow filter each (their spill already glows).
  **Old Town 239 ms, Glass Heights 200 ms** (1.2x).

## Round 13 (owner, same day): nobody hovering

- "She's hovering a bit and no solid stuff under here so looks like feet missing" (Auntie Fung and the two in the ice
  café). Auntie Fung now stands behind a solid wooden counter up to her waist (panels, a tray and a cup on it); the café's
  two sit behind a solid table (a lit top edge, its front and legs) rather than a thin line. `counters-closeup.png`.

## Round 12 (owner, same day): the tram and its rail in neon

- "Can you make it a bit cyberpunky? like the rail and maybe some neon pattern on it". The rail: a cyan strip along the
  girder's top, a pink one under it, a run of violet LED markers, rings of cyan light round each column, a pink glow
  falling on the facades below. The tram: a cyan tube round its body, pink lines under each deck, a violet circuit
  pattern across the lower panels, a pink light bar on the roof, a cyan underglow on the rail.

## Round 11 (owner, same day): a Hong Kong tram on the viaduct

- "A lot better. Can we also have a Hong Kong tram on top instead of the train" (with a photo of a double-decker tram
  in an advertising wrap). The monorail's train is gone; the viaduct now carries a tram line (canon: the city's electric
  trams): a boxy double-decker in a red advertising wrap (a rainbow, balloons, the band 請食雲吞麵 · 24H, our city's own
  ad, nothing from the photo), two decks of lit windows with passengers, folding doors at both ends, the route box (9)
  on the roof, 舊城 on its destination, the trolley pole up to an overhead wire with a spark, its headlight down the line.
  `tram-closeup.png` shows it.

## Round 10 (owner, same day): a higher, layered view

- "Can I see more multilayered view and less street level since I think the people on the ground are too sparse but we
  can solve it with a higher view". The view is now from a rooftop across the lane, framed on 1000 x 500 from (-150, -170):
  - the tenements rise out of the top (two more at the edges), Block 9's stairwell climbing all the way;
  - a monorail on a rusted girder crosses high up, a train of three lit cars with passengers running left (canon: the
    city's rusted overhead monorails);
  - three footbridges at different heights between the blocks (pink, cyan, violet light strips under the decks), people
    crossing them, some under umbrellas;
  - our own roof along the bottom: the parapet, a water tank on legs, air-con units, a dish, laundry on a line, the back
    of a rooftop sign glowing pink at the right edge; one of yours at the parapet looking down;
  - the lane is now a strip far below, its stalls, shops and crowd small.

## Round 9 (owner, same day): the mahjong players

- "This group of people look out of place": the players were drawn as big blobs, giants against the block's windows.
  The parlour is now three window bays at the block's own size, lit green from the table, with cage bars like every
  other window; the players are small figures (the same `human()`, a third of the lane's scale) seated at the table
  under a green shade. `mahjong-closeup.png` shows it.

## Round 8 (owner's reference picture, same day): the feeling of a crowded neon street

- The owner shared a reference picture (an isometric neon street in the rain, from another game). Taken as a feeling,
  not an angle and nothing copied: our side-on lane, made as crowded as that street.
- **Signs at every height:** eleven more box signs on brackets sticking out of the blocks (當舖, 花店, 理髮, 金舖, 藥房, 酒吧,
  電器, 涼粉, 針灸, 按摩, 夜宵), each glowing in its colour.
- **Outline neon shaped like what is sold:** a lotus over the shrine, a fish over the fishball stall, a cup over the ice café.
- **Red lanterns strung across the lane** on three sagging lines.
- **Awnings along the ground floor:** corrugated tarps on brackets, a light strip under each, bulbs hanging.
- **A crowd under umbrellas:** nine more people on the lane at one scale, some with umbrellas, some walking away.
- **A magenta wash from the right**, as in the reference's far side.
- Cost: **Old Town 228 ms, Glass Heights 208 ms.**

## Round 7 (owner, same day): zoomed out

- "Maybe again zoom a bit out so we don't need to see the people as closely". The scene keeps its coordinates and is
  framed on a wider 900 x 450 window (still 2:1, from -90, -70), so everything is a fifth smaller. What the wider view
  shows is drawn: a tenement each side, the sky and the hill out to the new edges, more lane in front; the three tall
  blocks were raised so they still run out of the top.
- Cost: the two extra blocks took it to 1.6x Glass Heights, so the windows are now batched (one path per kind of thing
  per block: frames, lit windows in three tones, cages, air-con boxes, laundry). **Old Town 212 ms, Glass Heights 198 ms.**

## Round 6 (owner, same day): shopkeepers to the shops' scale

- "Shopkeepers a lot better but quite big in the shop; scale them relative to the shop and people around them". A shop's
  opening is about 2.6 m and 40 px, so a person standing inside it is about 25 px: Auntie Fung at 0.72 of the lane's
  36 px, the café's two and the corner store's clerk at 0.66-0.7, the stallholders (out on the lane, behind a counter
  about 0.9 m high) at 0.9.

## Round 5 (owner, same day): people that read as people; more cyberpunk, a busy lane

- "Auntie Fung doesn't really look like a person and the silhouettes of the other shop keepers aren't great either. Make
  the whole vibe a bit more cyberpunky with neon lights scattered around, some stalls, some cyberpunk vehicles moving in
  the street to make it bustling, drones flying around".
- **People:** one `human()` drawing for everyone at the shopfronts, 36 px tall: a head with a lit cheek and hair, a neck,
  sloped shoulders, arms and hands, a coat with its lit edge, legs. Auntie Fung (grey bun, apron, arms folded at her
  counter), the two in the ice café, the corner store's clerk and the two stallholders all use it.
- **Neon:** LED strips along balcony rails (pink, cyan, violet), a hologram off the mahjong block (a pink koi, 雲吞麵,
  24H · 夜宵, scanlines, its projector beam), a pink tube under the tea shop's awning.
- **Stalls on the lane:** fishballs (魚蛋, pink) and roast meat (燒味, cyan), each with a tarp roof edged in neon, bulbs,
  bowls, steam and a stallholder.
- **Traffic:** two hover bikes with riders, light trails and headlight beams (cyan one way, pink the other), a delivery
  pod gliding on its glow with a face on its screen.
- **Drones:** a delivery drone carrying a parcel, a police drone sweeping a cyan scan down the lane, small ones blinking
  between the blocks.
- Cost (`bench.mjs`): **Old Town mockup 256 ms, Glass Heights 208 ms** (1.23x, inside the 1.3x aim).

## Round 4 (owner, same day): Auntie Fung drawn like the neighbour

- "This guy looks the best out of those NPCs. The shop keeper looks awful and lanky": Auntie Fung is now drawn the way the
  neighbour under the umbrella is (a blocky coat with a lit edge, a round head, the same size), behind her counter with
  an apron, her hair in a bun, her arms resting on the counter.

## Round 3 (owner, same day): one scale, a lane not a road

- "Look how small the guy in the shop is compared to the character ... also is this a road? Does it make sense for a
  busy street of cars shops at the bottom etc". One scale: a person is about 36 px against the tea shop's 46 px door.
  One of yours is scaled to that (0.52 of the old figure), Auntie Fung now stands at her counter at the same size, and
  a neighbour under an umbrella walks by at it.
- It is Alley 4 (canon: Old Town's alleys), a lane on foot, not a road: no cars. The ground is now paving (slabs in
  perspective, a gutter along the shopfronts, wet), and the ground floors are shops as on any Old Town lane. At 3am
  most are shuttered (three now); the ice café under the mahjong parlour is open (two at a table, a cup steaming) and
  so is a corner store (士多) under Block 9, its shelves and a fridge's cold light. The scooter is parked by the wall.

## Round 2 (owner, same day): a smaller man, taller blocks

- "I think the man should be a little smaller in scale right and can the buildings be taller so some are cropped out
  on the top": one of yours is a fifth smaller (scaled about the feet); the six street blocks now rise from above the
  frame to just under it, so three run out of the top, and Block 9's stairwell climbs the whole height.

## Round 1

- **Sky:** low cloud lit warm from below, Brass Anchor sodium from the right.
- **The hill behind:** three rows of tenements climbing it in haze, one window grid per block (warm homes, the blue of a
  television), water tanks and aerials with red lights, the odd small sign; villa lights on the hill.
- **The street row** (the same six blocks): shaded faces with a sodium rim on the right, floor slabs, a drainpipe,
  water tanks and aerials on the roofs; window bays on one grid with caged balconies, curtains, televisions, pot plants,
  air-con boxes dripping, laundry; the street level darker, with rolled shutters. Cables strung across the alley with
  bare bulbs.
- **Block 9's stairwell:** treads, railings, a bulb on every other landing.
- **The neon** (涼茶, 跌打, 押, 冰室, 麻雀, 九座, 麻雀館, 芬記涼茶): backed, blooming, spilling light, on brackets.
- **The mahjong parlour:** green table light spilling out, the lamp's cone, the players' shadows.
- **Auntie Fung's tea shop:** the lit doorway throwing light onto the street, jars on two shelves, the urn steaming, her
  shape at the counter, the awning's fringe, the cup of bitter tea steaming on the step.
- **The shrine:** red glow, oranges, incense burning, a thread of smoke.
- **The joss fire:** bloom, sparks and burning paper rising, smoke, its light on the street and the walls.
- **The street:** wet, every sign, the shop and the fire mirrored as streaks; a drain grate; a scooter outside the
  pawnshop; the alley's steps on the right.
- **One of yours:** the Docks' figure, sodium rim on the right, the fire's orange on the left.
- **Finish:** far and near rain, bright near the fire and the shop; mist; a dark wash, grain, a vignette.
- Cost (`bench.mjs`): **Old Town mockup 162 ms, Glass Heights 181 ms.**
