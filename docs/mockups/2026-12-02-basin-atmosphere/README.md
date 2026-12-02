# The Basin, atmosphere pass (mockup, 2026-12-02)

The owner asked to bring the Basin's picture in line with Glass Heights after its atmosphere pass
(`src/ui/heightsArt.js`, ART.md "Scenes"). Not in the game yet: `basinArt.mjs` here is the whole scene,
`horse.mjs` the galloping horse. Run `capture.mjs` to redraw the pictures.

- `compare.png`: Glass Heights now, the Basin now, the Basin mockup.
- `basin-race-night.png`: the mockup at 1440 wide. `basin-race-night-390.png`: at phone width (3x).

## Round 8 (owner, same day): C it is, and the neon closed up

- The owner picked **C, stepped and vaulted**; A and B are gone from the code (`stand-A.png`, `stand-B.png` stay as the
  record of what was compared).
- The gaps in the neon: the stand's outline and the pink tube were sampled from the roofline every 2 px, so their
  corners slanted and missed the amber arcs. Both now have exact square corners, and each amber arc starts and ends
  on the pink tube's corners (round joins and caps). The tiers meet the domed towers at their faces.

## Round 7 (owner, same day): viewing pods, the Old Stand's shape

- Viewing pods (owner's reference picture): glass cabins with a few people at the window, two glowing ring rotors,
  a light strip underneath and beams straight down, three of them at different distances over the course. The beams
  draw their glow as a wide faint stroke: an SVG filter on a perfectly vertical line has no area and erases it.
- The Old Stand in three shapes to choose from (as of this round); `stands-compare.png` shows the stand
  alone, `stand-A.png`, `stand-B.png`, `stand-C.png` the whole picture with each:
  - **A, Victorian bays**: a gable over every bay with a lit round vent, iron fretwork scalloped under the eaves,
    arched box fronts, the end bays stepping down, a clock tower with an open lantern, a cupola and a flag.
  - **B, Sweep**: one great iron canopy rising in the middle, its top running back, raking ties to the columns; the
    boxes' front bowed towards the course; raked end walls showing the stand's section; the clock hung under it.
  - **C, Stepped and vaulted**: three tiers stepping back, each under a ribbed barrel vault, domed towers where the
    middle tier ends, the clock on top.
  The stand is now built from its roofline and its deck line, so a shape is two small functions plus its roof.
- Cost: unchanged (the pods are cheap; the measured times wobble).

## Round 6 (owner, same day): closer, no front crowd

- The scene is still drawn on 720 x 360 but framed on a 600 x 300 window (the same 2:1 shape) that ends just under
  the near rail: everything is a fifth bigger and the terrace crowd is out of shot, so it is no longer drawn.
- The crowd is now the Old Stand's. One of yours watches from the stand's stair landing across the course, hood up,
  the cyan visor the only thing looking this way.

## Round 5 (owner, same day): the cost pass

Measured at 6x CPU throttle, the middle of nine runs each, alternating: **Basin before 559 ms, after 266 ms;
Glass Heights 206 ms.**

- Why it was slow: the wet infield and the wet track each mirrored the whole scene above them (sky, bowl, masts,
  the Old Stand), blurred, so everything was painted three times and two large areas blurred; and the stand drew
  over a thousand heads as separate circles (4,500 shapes in all against Glass Heights' 1,500).
- The wet ground now mirrors only the lights, as plain strips fading down under one mask, no blur: the hoarding's
  panels, the stand's lamps and pink tube, the board, the signs, the masts. The horses' reflection stays, unblurred.
- The stand's heads are three repeating tiles (the cheap rows, two kinds of box), not a shape per head.
- The board's and the hoarding's words share one glow each, not one per line.

## Round 4 (owner, same day): more neon

Amber stays the main light; pink, cyan and violet come in as accents, as in the owner's reference.
- Above the course: a rooftop billboard with a horse drawn in one pink tube ("RACE NIGHT 好運"), and 金龍酒家
  (a restaurant) in a horizontal sign over the stand's roof.
- The Old Stand: a pink tube under the roof's fascia, a cyan line on the boxes' rail, the pediment and clock traced in
  amber, 馬場 down the stair tower.
- The hoarding is a run of lit LED panels, each its own colour, mirrored in the wet infield.
- The track: neon lane lines on the going, distance markers on the inside rail (400, 300, 200), FINISH 終點 painted
  at the post, and the signs' colours streaking down the wet.
- The crowd: neon-rimmed umbrellas and glow sticks among the tickets and phones.

## Round 3 (owner's notes, same day): scale

- The betting hall read as a train next to the stand: gone.
- One scale for everything. A punter across the course is about 9 px tall (head about 1 px), a horse on the near
  straight about 17 px to the withers (horses about half their round-2 size), a punter on our terrace 19 to 23 px.
- The crowd stands in terrace rows, one size per row (0.33, 0.36, 0.39, 0.42 of the figure), stepping up the flanks;
  builds and poses vary, heights barely: arms up with a slip, both arms up, hands on the head, filming on a phone,
  a cap, long hair, a hood, a head turned to a neighbour, a child on the shoulders. The light catches crowns and
  shoulders only, so raised arms stay dark against the course. One of yours is the same size as everyone round them.
- The Old Stand is the biggest thing on the course: two tiers across half the frame, the old family boxes upstairs
  each with its lamp and brass number, the cheap rows packed below, cast-iron columns, a pediment with the clock.
- The odds board is smaller, on its own lattice frame; the winning post is in scale with the field.

## Round 2 (owner's notes, same day)

- The stands were blocking the course: the Old Stand now sits side-on behind the far straight, and the Glass
  Galleries are out for now.
- The horses ran behind the odds board: the board now stands on the betting hall's roof, behind the course, and the
  field runs on the near straight in front of everything.
- From the owner's reference picture (a neon race in the rain, not our angle): bigger horses with spray off a wet,
  shining track that mirrors them; lit strips along both rails (cyan telemetry inside, amber on our side); the
  winning post with a photo-finish line just ahead of the leader; the crowd low through the middle and packed up
  both flanks; vertical neon on the nearest blocks (pawnshop, racing form, cha chaan teng, mahjong, massage, betting).
- The jockeys rebuilt: crouched, white breeches, a boot, arms to the reins, a numbered saddle cloth (the leader is
  1, Pepper, as on the board).

## What round 1 did, by the Heights recipe

- **Warm against cold.** Floodlight amber everywhere, with Glass Heights' cyan on the ridge above (Veridian-Apex's
  mark) and in the Glass Galleries' glass on the right, the corporate boxes, with the private bridge climbing out
  of frame towards the Heights (WORLD.md: "Glass Heights arrives through a private elevated entrance").
- **Depth in rows.** The ridge, then three hazy rows of the bowl's cramped blocks, taller towards both edges
  (the bowl), windows on a grid: warm homes, the blue of a set with the race on, strip-lit balconies, signs.
- **Four floodlight masts** with lamp banks, wide cones, and the rain showing only where the light is.
- **The horses.** Kept small on the far straight, which is what makes them work: a hand-drawn galloping
  silhouette in two strides, lit by drawing a light copy and the dark body nudged down-left (a rim of light on
  the back and the front, no outline), silks and caps, spray off the hooves, camera drones pacing the leaders.
- **The Old Stand** (left, 1891) in perspective, packed, warm lamps under the iron roof, pennants.
- **Wet ground twice.** The infield mirrors the masts, the bowl and the odds board; the apron mirrors the crowd.
- **Track level.** A packed crowd at the rail, lit from behind, arms up with tickets, umbrellas; a dai pai dong
  with steam; paper slips in the air and on the ground; a cleaning drone; a front row close to us; one of yours,
  hood up, the only one facing away from the race.
- **Finish.** Bloom, a soft-light grade, grain, vignette.

