// Site plans for the watch screen (PLAN-CORE-LOOP.md, slice 4): one per district, drawn as data.
// Content only: ui/siteplan.js draws the shapes and walks the crew along the paths.
//
// The map is 360 x 240 (a hall compound is taller, 360 x 330: `h`, see siteHeight). Every site has:
// - points.van and points.perch (overwatch), and a path per zone (core/incidents.js zones: in,
//   inside, target, out). Each zone's path starts where the last one ended; the out path walks
//   from the target back to the van.
// - views: camera boxes per zone, all 3:2 like the full map.
// - sight: what the rifle sees (the open ground, never inside the target) and the drone sees (all).
// - shapes: drawn in order. rect, line, poly (points; closed or not), circle, ellipse, and
//   row: n copies of a rect, `step` apart, skipping the indexes in `skip`, filled from `tones`.
// - labels: small map captions (the second one in `hi` is the target).
// - posts: where the guards a run will meet wait in each zone (in, inside, target), until they come
//   into it (core/battle.js guardPosts; the plan draws them there).
// Coordinates were set by hand and are checked by tests/sites.test.js (on the map, routes join,
// the rifle can't see the target, the drone can).

import { buildShapes } from './hallBuild.js';
import { placeSite } from './places.js';
import { ROOFTOPS } from './rooftops.js';
import { NINES_YARD } from './nines.js';
import { TIDE_DECK } from './tideDeck.js';

const CONTAINER_TONES = ['#1b2433', '#2a1d26', '#1d2a24', '#2b2618'];
const STALL_TONES = ['#ff3d5f', '#3de8d8', '#f2d541', '#b48cff'];

/** Cover drawn as what it is, told by its colour (ui/tiltStreet.js; the last two in ui/siteart.js too): bamboo scaffolding, an incense burner, cars waiting to be shipped, a bundle of steel pipe. */
export const BAMBOO = '#4a3c1c', BURNER = '#4a2a1c', PARKED = ['#2f4a63', '#6a2f3a', '#4c5666'], PIPE = '#4d4a46', CLAW = '#3a2450';

const ROAD = [
  { t: 'rect', cls: 'sp-road', x: 0, y: 212, w: 360, h: 28 },
  { t: 'line', cls: 'sp-road__line', x1: 0, y1: 226, x2: 360, y2: 226 },
];

// The plan every job used before slice 4, still used for any district without its own.
const GENERIC = {
  name: 'a job site',
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'car', x: 150, y: 216 }, { kind: 'car', x: 252, y: 218, c: '#ff3d5f' },
    { kind: 'holo', x: 14, y: 14, w: 44, h: 14, c: '#3de8d8' }, { kind: 'drone', x: 76, y: 20 },
    { kind: 'billboard', x: 284, y: 42, w: 20, h: 7, c: '#ff3d5f' }, { kind: 'dish', x: 242, y: 42 },
    { kind: 'vending', x: 336, y: 184 }, { kind: 'junction', x: 10, y: 186 },
  ],
  aria: 'Site plan: the way in through the gate, the grounds inside, the target building, the overwatch perch and the van',
  points: { van: [40, 224], perch: [176, 24], target: [272, 74] },
  paths: {
    in: [[40, 224], [106, 224], [106, 196]],
    inside: [[106, 196], [106, 135], [186, 135]],
    target: [[186, 135], [236, 100], [272, 74]],
    out: [[272, 74], [236, 100], [186, 135], [106, 135], [106, 196], [106, 224], [40, 224]],
  },
  views: { in: [6, 126, 171, 114], inside: [0, 46, 249, 166], target: [150, 4, 204, 136] },
  posts: { in: [122, 184], inside: [150, 122], target: [290, 92] },
  sight: { rifle: [[176, 24], [12, 194], [232, 194], [232, 40]], drone: [[176, 24], [8, 206], [314, 206], [314, 30]] },
  shapes: [
    ...ROAD,
    { t: 'poly', cls: 'sp-fence', points: [[8, 196], [94, 196]] },
    { t: 'poly', cls: 'sp-fence', points: [[118, 196], [352, 196]] },
    { t: 'row', cls: 'sp-cover', x: 16, y: 56, w: 27, h: 14, step: 31, n: 7, tones: CONTAINER_TONES },
    { t: 'row', cls: 'sp-cover', x: 16, y: 96, w: 27, h: 14, step: 31, n: 7, skip: [2, 3], tones: CONTAINER_TONES, shift: 1 },
    { t: 'row', cls: 'sp-cover', x: 16, y: 150, w: 27, h: 14, step: 31, n: 7, skip: [2, 3], tones: CONTAINER_TONES, shift: 2 },
    { t: 'rect', cls: 'sp-building', x: 236, y: 38, w: 72, h: 72 },
    { t: 'rect', cls: 'sp-door', x: 233, y: 94, w: 5, h: 12 },
    { t: 'line', cls: 'sp-perch', x1: 146, y1: 24, x2: 206, y2: 24 },
    { t: 'line', cls: 'sp-perch', x1: 150, y1: 24, x2: 150, y2: 40 },
    { t: 'line', cls: 'sp-perch', x1: 202, y1: 24, x2: 202, y2: 40 },
  ],
  labels: [
    { x: 124, y: 206, text: 'WAY IN' }, { x: 18, y: 140, text: 'INSIDE' },
    { x: 252, y: 32, text: 'TARGET', hi: true }, { x: 212, y: 20, text: 'OVERWATCH' }, { x: 8, y: 236, text: 'VAN' },
  ],
};



// The Night Market: in through a gate, down lanes of stalls in the crowd, to the job's door. Overwatch
// on the footbridge over the market. A plot (2026-11-24): three ways in, three layouts of stalls, four usual
// doors (the mahjong parlour's back room, a tea house, a pawn shop and, since 2026-12-30, a chrome clinic). A lane runs clear through every
// layout (x 88-118 up the west side, y 138 across, x 236-266 down the east side) so every route fits.
const NIGHT_MARKET = {
  name: 'a night market',
  look: 'nightMarket', // drawn on the tilted street (ui/tiltDistricts.js); the flat map has no drawings of its own for it
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'holo', x: 18, y: 18, w: 56, h: 16, c: '#ff3d5f' }, { kind: 'drone', x: 96, y: 34, c: '#ff3d5f' },
    { kind: 'car', x: 132, y: 216, c: '#b48cff' }, { kind: 'car', x: 190, y: 218 },
    { kind: 'billboard', x: 274, y: 44, w: 18, h: 6, c: '#b48cff' }, { kind: 'vending', x: 6, y: 180, c: '#f2d541' },
    { kind: 'junction', x: 160, y: 194 }, { kind: 'vent', x: 228, y: 196 },
  ],
  aria: 'Site plan of a night market',
  // How it's lit (ui/siteart.js): paving slabs, and the stalls' neon falling across the lanes and the
  // wet road from the right, in hard-edged planes (signal red, sodium, violet).
  paving: true,
  glow: [
    { points: [[360, 138], [360, 206], [96, 212], [132, 150]], color: '#ff3d5f', op: 0.09 },
    { points: [[360, 58], [360, 122], [70, 128], [104, 86]], color: '#f2b544', op: 0.07 },
    { points: [[360, 0], [360, 50], [150, 54], [170, 16]], color: '#9b8cff', op: 0.06 },
    { points: [[40, 213], [100, 213], [86, 239], [26, 239]], color: '#ff3d5f', op: 0.07 },
    { points: [[150, 213], [180, 213], [166, 239], [136, 239]], color: '#3de8d8', op: 0.07 },
    { points: [[250, 213], [320, 213], [306, 239], [236, 239]], color: '#f2b544', op: 0.07 },
  ],
  perch: [196, 26],
  hub: [180, 138],
  drone: [[196, 26], [6, 14], [6, 206], [354, 206], [354, 14]],
  shapes: [
    ...ROAD,
    { t: 'rect', cls: 'sp-bridge', x: 140, y: 21, w: 112, h: 10 },
  ],
  labels: [{ x: 150, y: 16, text: 'FOOTBRIDGE' }],
  approaches: [
    {
      id: 'gate', aria: 'the van at the market gate',
      van: [40, 224], in: [[40, 224], [92, 224], [92, 196]], inside: [[92, 196], [92, 138], [180, 138]],
      views: { in: [0, 112, 192, 128], inside: [10, 40, 270, 180] },
      posts: { in: [112, 184], inside: [228, 138] },
      shapes: [
        { t: 'line', cls: 'sp-gatepost', x1: 80, y1: 192, x2: 80, y2: 204 },
        { t: 'line', cls: 'sp-gatepost', x1: 104, y1: 192, x2: 104, y2: 204 },
        { t: 'line', cls: 'sp-neon', x1: 78, y1: 190, x2: 106, y2: 190 },
        // A cart and crates by the gate: cover for a fight there (core/fightspots.js).
        { t: 'rect', cls: 'sp-cover', x: 50, y: 196, w: 24, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 22, y: 200, w: 14, h: 10, fill: CONTAINER_TONES[1] },
      ],
      labels: [{ x: 110, y: 206, text: 'MARKET GATE' }, { x: 8, y: 236, text: 'VAN' }],
    },
    {
      id: 'side-lane', aria: 'the van at the far end of the road and a side lane in by the noodle bars',
      van: [316, 224], in: [[316, 224], [250, 224], [250, 198]], inside: [[250, 198], [250, 150], [200, 138], [180, 138]],
      views: { in: [189, 126, 171, 114], inside: [100, 60, 255, 170] },
      posts: { in: [270, 186], inside: [214, 144] },
      shapes: [
        { t: 'line', cls: 'sp-gatepost', x1: 238, y1: 192, x2: 238, y2: 204 },
        { t: 'line', cls: 'sp-gatepost', x1: 262, y1: 192, x2: 262, y2: 204 },
        { t: 'line', cls: 'sp-neon', x1: 236, y1: 190, x2: 264, y2: 190 },
        // Gas bottles and a noodle trolley at the lane's mouth.
        { t: 'rect', cls: 'sp-cover', x: 266, y: 198, w: 18, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 206, y: 198, w: 14, h: 10, fill: CONTAINER_TONES[0] },
      ],
      labels: [{ x: 178, y: 190, text: 'SIDE LANE' }, { x: 292, y: 236, text: 'VAN' }],
    },
    {
      id: 'glow-arcade', added: 4, aria: 'the van down the road and the Glow Street arcade, a walkway under hoops of light between claw machines',
      van: [250, 224], in: [[250, 224], [198, 224], [198, 196]], inside: [[198, 196], [198, 188], [250, 188], [250, 138], [180, 138]],
      views: { in: [102, 112, 192, 128], inside: [90, 40, 270, 180] },
      posts: { in: [218, 184], inside: [140, 138] },
      instead: [{ kind: 'car', x: 82, y: 216, c: '#b48cff' }, { kind: 'car', x: 136, y: 218 }, { kind: 'vent', x: 142, y: 196 }], // the traffic clear of the crossing, and the vent out from under a machine
      shapes: [
        ...[190, 200, 210].map((y) => ({ t: 'line', cls: 'sp-neon', x1: 170, y1: y, x2: 226, y2: y })),
        { t: 'rect', cls: 'sp-cover', x: 173, y: 197, w: 13, h: 10, fill: CLAW },
        { t: 'rect', cls: 'sp-cover', x: 211, y: 197, w: 13, h: 10, fill: CLAW },
      ],
      labels: [{ x: 118, y: 206, text: 'GLOW ARCADE' }, { x: 272, y: 236, text: 'VAN' }],
    },
  ],
  covers: [
    {
      id: 'stalls', aria: 'lanes of stalls in the crowd',
      shapes: [
        { t: 'row', cls: 'sp-stall', x: 22, y: 152, w: 18, h: 12, step: 24, n: 9, skip: [3], tones: STALL_TONES },
        { t: 'row', cls: 'sp-stall', x: 22, y: 112, w: 18, h: 12, step: 24, n: 9, skip: [3], tones: STALL_TONES, shift: 1 },
        { t: 'row', cls: 'sp-stall', x: 22, y: 72, w: 18, h: 12, step: 24, n: 9, skip: [3], tones: STALL_TONES, shift: 2 },
        { t: 'row', cls: 'sp-crowd', x: 30, y: 134, w: 3, h: 3, step: 17, n: 13, skip: [4], tones: ['#5f6878'] },
        { t: 'row', cls: 'sp-crowd', x: 38, y: 96, w: 3, h: 3, step: 21, n: 10, tones: ['#5f6878'] },
        { t: 'row', cls: 'sp-crowd', x: 26, y: 176, w: 3, h: 3, step: 19, n: 12, skip: [3, 4], tones: ['#5f6878'] },
        // A hawker's cart and crates between the lanes.
        { t: 'rect', cls: 'sp-cover', x: 128, y: 166, w: 24, h: 9, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 196, y: 92, w: 14, h: 10, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 150, y: 66, text: 'STALLS' }],
    },
    {
      id: 'food-court', aria: 'a food court of plastic tables under strings of lamps',
      shapes: [
        { t: 'row', cls: 'sp-stall', x: 22, y: 152, w: 18, h: 12, step: 24, n: 9, skip: [3], tones: STALL_TONES, shift: 3 },
        { t: 'row', cls: 'sp-stall', x: 22, y: 72, w: 18, h: 12, step: 24, n: 9, skip: [3], tones: STALL_TONES, shift: 1 },
        // Tables and stools in the open middle: cover for a fight (core/fightspots.js).
        { t: 'row', cls: 'sp-cover', x: 128, y: 100, w: 20, h: 10, step: 30, n: 3, tones: CONTAINER_TONES, shift: 1 },
        { t: 'row', cls: 'sp-cover', x: 128, y: 164, w: 20, h: 10, step: 30, n: 2, tones: CONTAINER_TONES, shift: 2 },
        { t: 'poly', cls: 'sp-laundry', points: [[120, 90], [170, 96], [230, 88]] },
        { t: 'poly', cls: 'sp-laundry', points: [[120, 182], [170, 188], [230, 180]] },
        { t: 'row', cls: 'sp-crowd', x: 124, y: 126, w: 3, h: 3, step: 15, n: 8, tones: ['#5f6878'] },
        { t: 'row', cls: 'sp-crowd', x: 30, y: 134, w: 3, h: 3, step: 19, n: 4, tones: ['#5f6878'] },
      ],
      labels: [{ x: 150, y: 66, text: 'FOOD COURT' }],
    },
    {
      id: 'closing', aria: 'stalls closing for the night, shutters half down and carts in the lane',
      shapes: [
        { t: 'row', cls: 'sp-stall', x: 22, y: 112, w: 18, h: 12, step: 24, n: 9, skip: [3, 5, 6], tones: ['#3a4150', '#ff3d5f', '#3a4150', '#f2d541'] },
        { t: 'row', cls: 'sp-stall', x: 22, y: 72, w: 18, h: 12, step: 24, n: 9, skip: [3, 7], tones: ['#3a4150', '#3de8d8', '#3a4150', '#b48cff'], shift: 2 },
        { t: 'row', cls: 'sp-stall', x: 22, y: 152, w: 18, h: 12, step: 24, n: 5, skip: [3], tones: ['#3a4150', '#f2d541', '#3a4150', '#ff3d5f'] },
        { t: 'row', cls: 'sp-crowd', x: 40, y: 100, w: 3, h: 3, step: 41, n: 3, tones: ['#5f6878'] },
        // Carts and trikes left in the lane, stacks of folded awnings.
        { t: 'rect', cls: 'sp-cover', x: 150, y: 160, w: 26, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 190, y: 90, w: 24, h: 9, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 138, y: 100, w: 14, h: 10, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 210, y: 170, w: 16, h: 10, fill: CONTAINER_TONES[0] },
      ],
      labels: [{ x: 150, y: 66, text: 'CLOSING UP' }],
    },
  ],
  targets: [
    {
      id: 'parlour', aria: 'a mahjong parlour with a back room',
      point: [318, 72], path: [[180, 138], [240, 120], [266, 120], [300, 110], [318, 72]], view: [180, 20, 180, 120],
      post: [300, 118],
      rifle: [[196, 26], [16, 80], [16, 198], [262, 198], [262, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 268, y: 40, w: 80, h: 110 },
        { t: 'rect', cls: 'sp-door', x: 265, y: 114, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 296, y: 48, w: 44, h: 46 },
        { t: 'rect', cls: 'sp-sign', x: 274, y: 140, w: 40, h: 5, fill: '#b48cff' },
        { t: 'rect', cls: 'sp-cover', x: 258, y: 138, w: 12, h: 10, fill: CONTAINER_TONES[2] },
        // A mahjong table inside: cover for a fight (core/fightspots.js).
        { t: 'rect', cls: 'sp-desk', x: 306, y: 122, w: 16, h: 10 },
      ],
      labels: [{ x: 268, y: 34, text: 'BACK ROOM', hi: true }],
    },
    {
      id: 'silk-shop', jobs: ['the_second_fitting'], name: 'the silk and sari shop',
      aria: 'Madam Rao’s shop, from the counter through the fitting corridor to the upstairs workroom',
      point: [319, 72], path: [[180, 138], [240, 120], [266, 120], [300, 120], [300, 81], [319, 72]],
      view: [180, 20, 180, 120], post: [312, 120],
      rifle: [[196, 26], [16, 80], [16, 198], [262, 198], [262, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 268, y: 40, w: 80, h: 110 },
        { t: 'rect', cls: 'sp-room', x: 271, y: 101, w: 74, h: 46 },
        { t: 'rect', cls: 'sp-door', x: 265, y: 114, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-desk', x: 279, y: 130, w: 26, h: 8 },
        { t: 'rect', cls: 'sp-room', x: 289, y: 86, w: 22, h: 19 },
        { t: 'row', cls: 'sp-step', x: 291, y: 89, w: 18, h: 2, step: 4, n: 4, axis: 'y' },
        { t: 'rect', cls: 'sp-room', x: 277, y: 51, w: 65, h: 35 },
        { t: 'rect', cls: 'sp-desk', x: 280, y: 52, w: 20, h: 8 },
        { t: 'rect', cls: 'sp-sign', x: 323, y: 136, w: 18, h: 4, fill: '#b48cff' },
      ],
      labels: [{ x: 267, y: 34, text: 'SILK SHOP', hi: true }, { x: 278, y: 69, text: 'WORKROOM' }, { x: 305, y: 111, text: 'FITTING' }, { x: 280, y: 145, text: 'COUNTER' }],
    },
    {
      id: 'tea-house', aria: 'a tea house at the top of the west lane',
      point: [70, 52], path: [[180, 138], [103, 138], [103, 78], [103, 52], [70, 52]], view: [0, 20, 210, 140],
      post: [112, 110],
      rifle: [[196, 26], [16, 80], [16, 198], [262, 198], [262, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 30, y: 36, w: 80, h: 32 },
        { t: 'rect', cls: 'sp-door', x: 97, y: 65, w: 12, h: 5 },
        { t: 'rect', cls: 'sp-room', x: 38, y: 42, w: 40, h: 20 },
        { t: 'rect', cls: 'sp-sign', x: 40, y: 70, w: 30, h: 4, fill: '#3de8d8' },
        { t: 'rect', cls: 'sp-desk', x: 82, y: 44, w: 16, h: 8 },
      ],
      labels: [{ x: 78, y: 30, text: 'TEA HOUSE', hi: true }],
    },
    {
      id: 'pawn-shop', aria: 'a pawn shop at the market\'s lower corner',
      point: [318, 180], path: [[180, 138], [240, 146], [270, 180], [300, 180], [318, 180]], view: [180, 90, 180, 120],
      post: [276, 198],
      rifle: [[196, 26], [16, 80], [16, 198], [262, 198], [262, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 290, y: 158, w: 58, h: 46 },
        { t: 'rect', cls: 'sp-door', x: 287, y: 174, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 308, y: 164, w: 32, h: 20 },
        { t: 'rect', cls: 'sp-sign', x: 296, y: 206, w: 34, h: 4, fill: '#f2d541' },
        { t: 'rect', cls: 'sp-desk', x: 298, y: 190, w: 20, h: 8 },
      ],
      labels: [{ x: 290, y: 152, text: 'PAWN SHOP', hi: true }],
    },
    {
      id: 'chrome-clinic', added: 4, also: { chrome: 4 }, // Counterfeit Chrome is a raid on one: its new offers always end here
      aria: 'a back-alley implant clinic under the footbridge',
      point: [174, 52], path: [[180, 138], [103, 138], [103, 78], [103, 52], [174, 52]], view: [84, 20, 180, 120],
      post: [112, 110],
      rifle: [[196, 26], [236, 72], [122, 72], [16, 80], [16, 198], [262, 198], [262, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 126, y: 36, w: 106, h: 32 },
        { t: 'rect', cls: 'sp-door', x: 123, y: 46, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 182, y: 40, w: 46, h: 24 },
        { t: 'rect', cls: 'sp-sign', x: 140, y: 70, w: 30, h: 4, fill: '#3de8d8' },
        { t: 'rect', cls: 'sp-desk', x: 142, y: 40, w: 22, h: 7 },
        { t: 'rect', cls: 'sp-desk', x: 194, y: 45, w: 18, h: 10 },
      ],
      labels: [{ x: 146, y: 62, text: 'CLINIC', hi: true }],
    },
  ],
};

// Glass Heights: the plaza keeps its west and east edges and its middle crosswalk clear.
// Overwatch on the next tower's roof.
const HEIGHTS_RIFLE = [[80, 30], [16, 100], [16, 198], [228, 198], [228, 60]];
const HEIGHTS_TOWER = [
  { t: 'rect', cls: 'sp-tower', x: 232, y: 20, w: 116, h: 176 },
  { t: 'row', cls: 'sp-glass', x: 244, y: 24, w: 1, h: 168, step: 14, n: 8, tones: ['#1f3a44'] },
];
const HEIGHTS = {
  name: 'a corporate tower',
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'holo', x: 124, y: 14, w: 64, h: 22, c: '#3de8d8' }, { kind: 'holo', x: 196, y: 44, w: 24, h: 10, c: '#ff3d5f' },
    { kind: 'car', x: 190, y: 216, c: '#f2d541' }, { kind: 'car', x: 296, y: 218, c: '#3de8d8' },
    { kind: 'vending', x: 204, y: 200 }, { kind: 'junction', x: 8, y: 200 }, { kind: 'drone', x: 92, y: 40 },
  ],
  aria: 'Site plan of a Glass Heights tower, with overwatch on the next tower\'s roof',
  // How it's drawn (ui/siteart.js): cyan off the tower's glass across a tiled plaza, sodium in the loading bay.
  look: 'heights', light: '#3de8d8',
  texture: [{ kind: 'tiles', x: 16, y: 96, w: 212, h: 102 }],
  glow: [
    { points: [[232, 24], [232, 196], [16, 198], [50, 120]], color: '#3de8d8', op: 0.06 },
    { points: [[110, 198], [176, 198], [190, 212], [100, 212]], color: '#f2b544', op: 0.1 },
  ],
  perch: [80, 30], hub: [210, 150],
  drone: [[80, 30], [6, 6], [6, 206], [354, 206], [354, 6]],
  shapes: [
    ...ROAD,
    { t: 'rect', cls: 'sp-plaza', x: 16, y: 96, w: 212, h: 102 },
    { t: 'rect', cls: 'sp-block', x: 20, y: 10, w: 90, h: 50 },
  ],
  labels: [{ x: 26, y: 70, text: 'ROOFTOP' }],
  approaches: [
    {
      id: 'loading-bay', aria: 'the loading bay',
      van: [52, 224], in: [[52, 224], [120, 224], [120, 198]], inside: [[120, 198], [140, 160], [210, 150]],
      views: { in: [0, 112, 192, 128], inside: [0, 60, 270, 180] },
      posts: { in: [100, 188], inside: [180, 130] },
      shapes: [
        { t: 'line', cls: 'sp-barrier', x1: 104, y1: 198, x2: 136, y2: 198 },
        { t: 'rect', cls: 'sp-cover', x: 126, y: 204, w: 24, h: 9, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 160, y: 199, w: 14, h: 9, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 140, y: 208, text: 'LOADING BAY' }, { x: 8, y: 236, text: 'VAN' }],
    },
    {
      id: 'service-road', aria: 'a service road along the edge of the plaza',
      van: [70, 224], in: [[70, 224], [36, 224], [36, 196]], inside: [[36, 196], [22, 165], [22, 150], [210, 150]],
      views: { in: [0, 112, 192, 128], inside: [0, 60, 270, 180] },
      posts: { in: [62, 196], inside: [76, 132] },
      shapes: [
        { t: 'rect', cls: 'sp-alley', x: 16, y: 148, w: 26, h: 64 },
        { t: 'rect', cls: 'sp-cover', x: 48, y: 197, w: 26, h: 10, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-sign', x: 48, y: 192, w: 20, h: 3, fill: '#3de8d8' },
      ],
      labels: [{ x: 76, y: 206, text: 'SERVICE ROAD' }, { x: 62, y: 236, text: 'VAN' }],
    },
    {
      id: 'plaza-steps', aria: 'the steps up to the plaza',
      van: [152, 224], in: [[152, 224], [180, 224], [180, 191]], inside: [[180, 191], [180, 155], [210, 150]],
      views: { in: [72, 112, 192, 128], inside: [72, 60, 255, 170] },
      posts: { in: [156, 188], inside: [198, 132] },
      shapes: [
        { t: 'row', cls: 'sp-step', x: 172, y: 188, w: 22, h: 2, step: 5, n: 5, axis: 'y' },
        { t: 'line', cls: 'sp-neon', x1: 194, y1: 187, x2: 194, y2: 207 },
      ],
      labels: [{ x: 110, y: 196, text: 'PLAZA STEPS' }, { x: 144, y: 236, text: 'VAN' }],
    },
  ],
  covers: [
    {
      id: 'planters', aria: 'a plaza with planters',
      shapes: [
        { t: 'row', cls: 'sp-planter', x: 30, y: 110, w: 22, h: 8, step: 40, n: 5, tones: ['#1d2a24'] },
        { t: 'row', cls: 'sp-planter', x: 30, y: 176, w: 22, h: 8, step: 40, n: 5, skip: [2], tones: ['#1d2a24'] },
      ],
      labels: [{ x: 24, y: 92, text: 'PLAZA' }],
    },
    {
      id: 'delivery-pods', aria: 'parked delivery drones and cargo pods',
      shapes: [
        { t: 'row', cls: 'sp-cover', x: 50, y: 111, w: 32, h: 16, step: 48, n: 3, tones: ['#293a48', '#283641', '#324450'] },
        { t: 'row', cls: 'sp-window', x: 54, y: 115, w: 9, h: 3, step: 48, n: 3, tones: ['#3de8d8', '#f2d541'] },
        { t: 'row', cls: 'sp-cover', x: 62, y: 166, w: 24, h: 16, step: 34, n: 2, tones: CONTAINER_TONES },
        { t: 'circle', cls: 'sp-drone-pad', cx: 74, cy: 174, r: 6, fill: '#425763' },
        { t: 'circle', cls: 'sp-drone-pad', cx: 108, cy: 174, r: 6, fill: '#425763' },
      ],
      labels: [{ x: 46, y: 103, text: 'DELIVERY PADS' }],
    },
    {
      id: 'security-queue', aria: 'a closed-off security queue',
      shapes: [
        { t: 'row', cls: 'sp-cover', x: 58, y: 106, w: 126, h: 4, step: 13, n: 3, axis: 'y', tones: ['#354251', '#414c5b'] },
        { t: 'rect', cls: 'sp-cover', x: 56, y: 170, w: 37, h: 14, fill: '#34404a' },
        { t: 'rect', cls: 'sp-sign', x: 61, y: 173, w: 20, h: 4, fill: '#ff3d5f' },
      ],
      labels: [{ x: 48, y: 99, text: 'SECURITY QUEUE' }],
    },
  ],
  targets: [
    {
      id: 'server-room', aria: 'the tower server room', rifle: HEIGHTS_RIFLE,
      point: [310, 56], path: [[210, 150], [232, 150], [290, 140], [290, 90], [310, 56]],
      view: [150, 40, 204, 136], post: [270, 110],
      shapes: [
        ...HEIGHTS_TOWER,
        { t: 'rect', cls: 'sp-door', x: 229, y: 144, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 280, y: 30, w: 60, h: 50 },
        { t: 'rect', cls: 'sp-desk', x: 240, y: 158, w: 10, h: 26 },
        { t: 'rect', cls: 'sp-cover', x: 256, y: 154, w: 24, h: 9, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-desk', x: 300, y: 120, w: 16, h: 8 },
      ],
      labels: [{ x: 282, y: 92, text: 'SERVER ROOM', hi: true }],
    },
    {
      id: 'shift-records', jobs: ['keep_one_copy'], name: 'the shift records office',
      aria: 'The service entrance and break room below the glass bridge to the records office', rifle: HEIGHTS_RIFLE,
      point: [310, 59], path: [[210, 150], [232, 150], [280, 150], [280, 106], [280, 59], [310, 59]],
      view: [150, 26, 204, 136], post: [288, 90],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 232, y: 118, w: 112, h: 74 },
        { t: 'rect', cls: 'sp-door', x: 229, y: 144, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 292, y: 129, w: 48, h: 47 },
        { t: 'rect', cls: 'sp-desk', x: 304, y: 155, w: 22, h: 8 },
        { t: 'row', cls: 'sp-step', x: 269, y: 118, w: 22, h: 2, step: 4, n: 5, axis: 'y' },
        { t: 'rect', cls: 'sp-room', x: 266, y: 77, w: 28, h: 41 },
        { t: 'line', cls: 'sp-window', x1: 269, y1: 79, x2: 269, y2: 115 },
        { t: 'line', cls: 'sp-window', x1: 291, y1: 79, x2: 291, y2: 115 },
        { t: 'rect', cls: 'sp-building', x: 249, y: 32, w: 95, h: 45 },
        { t: 'rect', cls: 'sp-room', x: 256, y: 38, w: 81, h: 35 },
        { t: 'rect', cls: 'sp-desk', x: 302, y: 42, w: 22, h: 8 },
      ],
      labels: [{ x: 255, y: 27, text: 'RECORDS OFFICE', hi: true }, { x: 293, y: 104, text: 'BRIDGE' },
        { x: 291, y: 185, text: 'BREAK ROOM' }, { x: 236, y: 166, text: 'SERVICE' }],
    },
    {
      id: 'clinic-floor', aria: 'a corporate clinic floor', rifle: HEIGHTS_RIFLE,
      point: [313, 100], path: [[210, 150], [225, 150], [225, 112], [264, 112], [313, 100]],
      view: [156, 48, 198, 132], post: [282, 132],
      shapes: [
        ...HEIGHTS_TOWER,
        { t: 'rect', cls: 'sp-door', x: 229, y: 106, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 270, y: 74, w: 68, h: 48 },
        { t: 'row', cls: 'sp-cot', x: 274, y: 80, w: 14, h: 8, step: 19, n: 3 },
        { t: 'rect', cls: 'sp-desk', x: 250, y: 125, w: 15, h: 24 },
        { t: 'rect', cls: 'sp-sign', x: 242, y: 91, w: 24, h: 5, fill: '#a8e8f0' },
      ],
      labels: [{ x: 270, y: 68, text: 'CLINIC FLOOR', hi: true }],
    },
    {
      id: 'executive-lobby', aria: 'an executive lobby', rifle: HEIGHTS_RIFLE,
      point: [308, 164], path: [[210, 150], [232, 150], [266, 150], [308, 164]],
      view: [156, 66, 198, 132], post: [290, 136],
      shapes: [
        ...HEIGHTS_TOWER,
        { t: 'rect', cls: 'sp-door', x: 229, y: 144, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 270, y: 130, w: 68, h: 60 },
        { t: 'rect', cls: 'sp-desk', x: 250, y: 162, w: 20, h: 8 },
        { t: 'row', cls: 'sp-cover', x: 280, y: 177, w: 21, h: 6, step: 30, n: 2, tones: ['#343347'] },
        { t: 'rect', cls: 'sp-sign', x: 276, y: 119, w: 38, h: 5, fill: '#b48cff' },
      ],
      labels: [{ x: 274, y: 113, text: 'EXECUTIVE LOBBY', hi: true }],
    },
  ],
};

// The Basin: in at the service gate by Lantern Course, along the stable rows, into the vet block.
// Overwatch on the roof of the Old Stand (the grandstand, WORLD.md; 2026-11-12, after the owner
// found a floodlight drawn from the side odd in a view from above).
const BASIN_RIFLE = [[200, 30], [140, 120], [160, 198], [348, 198], [348, 114], [246, 114], [246, 34]];
const basinFence = (left, right) => [
  { t: 'poly', cls: 'sp-fence', points: [[8, 198], [left, 198]] },
  { t: 'poly', cls: 'sp-fence', points: [[right, 198], [352, 198]] },
];
const BASIN = {
  name: 'the racecourse stables',
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'holo', x: 10, y: 108, w: 44, h: 16, c: '#f2d541' }, { kind: 'drone', x: 30, y: 20, c: '#f2d541' },
    { kind: 'car', x: 60, y: 216 }, { kind: 'car', x: 150, y: 218, c: '#ff3d5f' },
    { kind: 'vending', x: 336, y: 115, c: '#f2d541' }, { kind: 'junction', x: 188, y: 104 },
  ],
  // How it's drawn (ui/siteart.js): race-night cream light, gravel yards, the Old Stand's roof.
  look: 'basin', light: '#f7efc8',
  texture: [{ kind: 'gravel', x: 160, y: 112, w: 200, h: 86 }, { kind: 'gravel', x: 236, y: 0, w: 124, h: 112 }],
  glow: [
    { points: [[250, 198], [300, 198], [316, 212], [236, 212]], color: '#f2b544', op: 0.07 },
  ],
  aria: 'Site plan by the racecourse, with overwatch on the roof of the Old Stand',
  perch: [200, 30], hub: [230, 118],
  drone: [[200, 30], [6, 6], [6, 206], [354, 206], [354, 6]],
  shapes: [
    ...ROAD,
    // Lantern Course at its real size (owner, 2026-11-12): only the near bend of a far bigger oval,
    // running off the top and left edges; the dirt between two rails, the infield inside. It still
    // stops short of the stable rows (owner, 2026-11-06) and the Old Stand.
    { t: 'ellipse', cls: 'sp-track', cx: -50, cy: -70, rx: 240, ry: 250 },
    { t: 'ellipse', cls: 'sp-infield', cx: -50, cy: -70, rx: 224, ry: 234 },
    { t: 'rect', cls: 'sp-stand', x: 190, y: 8, w: 54, h: 34 },
  ],
  labels: [{ x: 192, y: 52, text: 'OLD STAND' }, { x: 16, y: 60, text: 'LANTERN COURSE' }],
  approaches: [
    {
      id: 'service-gate', aria: 'the service gate',
      van: [300, 224], in: [[300, 224], [250, 224], [250, 198]], inside: [[250, 198], [250, 156], [200, 156], [230, 118]],
      views: { in: [168, 112, 192, 128], inside: [100, 60, 255, 170] },
      posts: { in: [186, 192], inside: [215, 106] },
      shapes: [
        ...basinFence(236, 264),
        { t: 'rect', cls: 'sp-cover', x: 258, y: 204, w: 26, h: 9, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 300, y: 200, w: 14, h: 10, fill: '#6b5a2e' },
      ],
      labels: [{ x: 178, y: 210, text: 'SERVICE GATE' }, { x: 300, y: 236, text: 'VAN' }],
    },
    {
      id: 'stable-lane', aria: 'the lane behind the stables',
      van: [316, 224], in: [[316, 224], [344, 224], [344, 198]], inside: [[344, 198], [344, 156], [200, 156], [230, 118]],
      views: { in: [168, 112, 192, 128], inside: [100, 60, 255, 170] },
      posts: { in: [342, 138], inside: [282, 152] },
      shapes: [
        ...basinFence(334, 352),
        { t: 'rect', cls: 'sp-cover', x: 314, y: 198, w: 18, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-sign', x: 318, y: 199, w: 10, h: 3, fill: '#f2d541' },
      ],
      labels: [{ x: 280, y: 193, text: 'STABLE LANE' }, { x: 300, y: 236, text: 'VAN' }],
    },
    {
      id: 'public-stand', aria: 'the public stand entrance',
      van: [128, 224], in: [[128, 224], [128, 198], [164, 190]], inside: [[164, 190], [164, 156], [200, 156], [230, 118]],
      views: { in: [48, 112, 192, 128], inside: [76, 60, 255, 170] },
      posts: { in: [146, 184], inside: [184, 151] },
      shapes: [
        ...basinFence(116, 144),
        { t: 'rect', cls: 'sp-cover', x: 100, y: 187, w: 18, h: 16, fill: '#473d2d' },
        { t: 'rect', cls: 'sp-sign', x: 102, y: 189, w: 12, h: 3, fill: '#ff9a3d' },
      ],
      labels: [{ x: 74, y: 181, text: 'PUBLIC STAND' }, { x: 117, y: 236, text: 'VAN' }],
    },
  ],
  // Both ends of the stable rows and the cross-lane between them stay open in every layout.
  covers: [
    {
      id: 'stable-blocks', aria: 'rows of stables',
      shapes: [
        { t: 'rect', cls: 'sp-stable', x: 170, y: 128, w: 30, h: 20 },
        { t: 'rect', cls: 'sp-stable', x: 232, y: 128, w: 98, h: 20 },
        { t: 'rect', cls: 'sp-stable', x: 170, y: 164, w: 69, h: 20 },
        { t: 'rect', cls: 'sp-stable', x: 261, y: 164, w: 69, h: 20 },
        { t: 'row', cls: 'sp-stall-line', x: 186, y: 128, w: 1, h: 20, step: 16, n: 9, skip: [1, 2], tones: ['#2a303b'] },
        { t: 'row', cls: 'sp-stall-line', x: 186, y: 164, w: 1, h: 20, step: 16, n: 9, skip: [4], tones: ['#2a303b'] },
      ],
      labels: [{ x: 176, y: 124, text: 'STABLES' }],
    },
    {
      id: 'feed-stores', aria: 'feed and tack stores',
      shapes: [
        { t: 'rect', cls: 'sp-stable', x: 238, y: 125, w: 90, h: 20 },
        { t: 'row', cls: 'sp-window', x: 244, y: 140, w: 8, h: 3, step: 16, n: 5, tones: ['#f2b544', '#3a3030'] },
        { t: 'row', cls: 'sp-cover', x: 173, y: 128, w: 10, h: 18, step: 13, n: 2, tones: ['#6b5a2e', '#4f4834'] },
        { t: 'row', cls: 'sp-cover', x: 177, y: 166, w: 27, h: 14, step: 34, n: 4, skip: [2], tones: ['#514031', '#46463c'] },
      ],
      labels: [{ x: 270, y: 122, text: 'FEED & TACK' }],
    },
    {
      id: 'horse-floats', aria: 'parked horse floats',
      shapes: [
        { t: 'row', cls: 'sp-cover', x: 238, y: 129, w: 34, h: 16, step: 48, n: 2, tones: ['#5a5648', '#374b48'] },
        { t: 'row', cls: 'sp-cover', x: 177, y: 166, w: 45, h: 15, step: 95, n: 2, tones: ['#3f4d49', '#554e45'] },
        { t: 'row', cls: 'sp-window', x: 239, y: 132, w: 7, h: 3, step: 48, n: 2, tones: ['#f2d541'] },
        { t: 'rect', cls: 'sp-cover', x: 176, y: 133, w: 15, h: 11, fill: '#5a512d' },
      ],
      labels: [{ x: 246, y: 124, text: 'HORSE FLOATS' }],
    },
  ],
  targets: [
    {
      id: 'vet-block', aria: 'the vet block', rifle: BASIN_RIFLE,
      point: [300, 70], path: [[230, 118], [250, 96], [300, 70]], view: [180, 10, 180, 120], post: [318, 98],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 250, y: 40, w: 90, h: 70 },
        { t: 'rect', cls: 'sp-door', x: 247, y: 90, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 276, y: 52, w: 52, h: 36 },
        { t: 'rect', cls: 'sp-cover', x: 214, y: 84, w: 10, h: 24, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 228, y: 70, w: 12, h: 10, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-desk', x: 296, y: 90, w: 16, h: 8 },
      ],
      labels: [{ x: 262, y: 34, text: 'VET BLOCK', hi: true }],
    },
    {
      id: 'weighing-room', aria: 'the weighing room', rifle: BASIN_RIFLE,
      point: [279, 53], path: [[230, 118], [230, 96], [252, 96], [279, 53]],
      view: [180, 12, 180, 120], post: [298, 83],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 252, y: 30, w: 68, h: 76 },
        { t: 'rect', cls: 'sp-door', x: 249, y: 90, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 260, y: 39, w: 41, h: 33 },
        { t: 'rect', cls: 'sp-desk', x: 291, y: 90, w: 21, h: 8 },
        { t: 'rect', cls: 'sp-sign', x: 286, y: 24, w: 25, h: 3, fill: '#f2d541' },
      ],
      labels: [{ x: 252, y: 20, text: 'WEIGHING ROOM', hi: true }],
    },
    {
      id: 'betting-office', aria: 'the betting office', rifle: BASIN_RIFLE,
      point: [320, 81], path: [[230, 118], [275, 118], [275, 94], [320, 81]],
      view: [180, 30, 180, 120], post: [297, 64],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 270, y: 50, w: 78, h: 60 },
        { t: 'rect', cls: 'sp-door', x: 269, y: 108, w: 12, h: 5 },
        { t: 'rect', cls: 'sp-room', x: 302, y: 67, w: 38, h: 28 },
        { t: 'rect', cls: 'sp-desk', x: 284, y: 99, w: 32, h: 8 },
        { t: 'row', cls: 'sp-window', x: 278, y: 54, w: 10, h: 3, step: 14, n: 4, tones: ['#ff9a3d', '#f2d541'] },
      ],
      labels: [{ x: 270, y: 44, text: 'BETTING OFFICE', hi: true }],
    },
  ],
};

// --- plots and parts (DESIGN.md, 2026-10-29) ----------------------------------------------------
// A district with parts is a plot (the place itself: what's always there, the overwatch perch, the
// hub where every way in meets every target, what the drone sees) and three kinds of hand-drawn
// part, put together per job (after XCOM 2's plots and parcels):
// - approaches: where the van stops and the way in to the hub (its own fence and gate), with the
//   camera views for the way in and inside, and its labels;
// - covers: what's stacked in the open ground between (no route may cross one);
// - targets: the building the job is about, with the walk from the hub, its camera view and what
//   the rifle sees past it. A target with `jobs` is that job's own place (Clinic Night's clinic);
//   the others are the district's usual targets, for every other job there.
// assemble() turns a choice of parts into the same site shape the plain sites have, so the plan
// draws it the same way. The core reads a site for one thing: where a fight stands, off its drawn
// cover (core/fightspots.js, in the districts data/battle.js spotsIn names).

const DOCKS = {
  name: 'a container yard',
  aria: 'Site plan of a container yard on the harbour',
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'holo', x: 322, y: 146, w: 32, h: 14, c: '#ff3d5f' }, { kind: 'drone', x: 334, y: 16, c: '#ff3d5f' },
    { kind: 'car', x: 150, y: 216 }, { kind: 'car', x: 196, y: 218, c: '#f2d541' },
    { kind: 'billboard', x: 20, y: 14, w: 40, h: 9, c: '#ff3d5f' }, { kind: 'junction', x: 8, y: 200 }, { kind: 'dish', x: 70, y: 14 },
  ],
  // How it's drawn (ui/siteart.js): Red Lantern red off the harbour, sodium yard lamps, concrete slabs.
  look: 'docks', light: '#ff3d5f',
  texture: [{ kind: 'concrete', x: 0, y: 0, w: 318, h: 212 }],
  glow: [
    { points: [[318, 40], [318, 110], [90, 120], [120, 50]], color: '#ff3d5f', op: 0.07 },
    { points: [[318, 120], [318, 190], [40, 196], [70, 130]], color: '#f2b544', op: 0.06 },
    { points: [[60, 213], [110, 213], [96, 239], [46, 239]], color: '#f2b544', op: 0.07 },
    { points: [[200, 213], [240, 213], [226, 239], [186, 239]], color: '#ff3d5f', op: 0.07 },
  ],
  perch: [176, 24],
  hub: [186, 135],
  drone: [[176, 24], [8, 12], [8, 212], [352, 212], [352, 12]],
  shapes: [
    { t: 'rect', cls: 'sp-road', x: 0, y: 212, w: 318, h: 28 },
    { t: 'line', cls: 'sp-road__line', x1: 0, y1: 226, x2: 318, y2: 226 },
    { t: 'rect', cls: 'sp-water', x: 318, y: 0, w: 42, h: 240 },
    { t: 'rect', cls: 'sp-jetty', x: 310, y: 186, w: 24, h: 9 },
    { t: 'line', cls: 'sp-perch', x1: 146, y1: 24, x2: 206, y2: 24 },
    { t: 'line', cls: 'sp-perch', x1: 150, y1: 24, x2: 150, y2: 40 },
    { t: 'line', cls: 'sp-perch', x1: 202, y1: 24, x2: 202, y2: 40 },
  ],
  labels: [{ x: 212, y: 20, text: 'CRANE' }],
  approaches: [
    {
      id: 'gate', aria: 'the van on the service road and a gate in the fence',
      van: [40, 224], in: [[40, 224], [106, 224], [106, 196]], inside: [[106, 196], [106, 135], [186, 135]],
      views: { in: [6, 126, 171, 114], inside: [0, 46, 249, 166] },
      posts: { in: [122, 184], inside: [150, 122] },
      shapes: [
        { t: 'poly', cls: 'sp-fence', points: [[8, 196], [94, 196]] },
        { t: 'poly', cls: 'sp-fence', points: [[118, 196], [352, 196]] },
        // Pallets stacked by the gate: cover for a fight at the fence (core/fightspots.js).
        { t: 'rect', cls: 'sp-cover', x: 60, y: 199, w: 26, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 30, y: 199, w: 18, h: 10, fill: CONTAINER_TONES[1] },
      ],
      labels: [{ x: 124, y: 206, text: 'THE FENCE' }, { x: 8, y: 236, text: 'VAN' }],
    },
    {
      id: 'quay', aria: 'the van at the harbour end of the road and a gate by the quay',
      van: [300, 224], in: [[300, 224], [282, 224], [282, 196]], inside: [[282, 196], [282, 150], [230, 135], [186, 135]],
      views: { in: [189, 126, 171, 114], inside: [100, 60, 255, 170] },
      posts: { in: [298, 186], inside: [250, 150] },
      shapes: [
        { t: 'poly', cls: 'sp-fence', points: [[8, 196], [262, 196]] },
        { t: 'poly', cls: 'sp-fence', points: [[294, 196], [352, 196]] },
        // Pallets stacked by the gate: cover for a fight at the fence (core/fightspots.js).
        { t: 'rect', cls: 'sp-cover', x: 236, y: 199, w: 26, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 208, y: 199, w: 18, h: 10, fill: CONTAINER_TONES[1] },
      ],
      labels: [{ x: 196, y: 206, text: 'THE FENCE' }, { x: 292, y: 236, text: 'VAN' }],
    },
    {
      id: 'rail', added: 2, aria: 'the van by a railway siding and a goods gate in the middle of the fence',
      van: [272, 224], in: [[272, 224], [232, 224], [232, 196]], inside: [[232, 196], [232, 152], [186, 135]],
      views: { in: [138, 126, 171, 114], inside: [90, 60, 255, 170] },
      posts: { in: [256, 178], inside: [206, 126] },
      shapes: [
        { t: 'poly', cls: 'sp-fence', points: [[8, 196], [218, 196]] },
        { t: 'poly', cls: 'sp-fence', points: [[246, 196], [352, 196]] },
        // Sleepers and a pallet by the siding: cover for a fight at the gate (core/fightspots.js).
        { t: 'rect', cls: 'sp-cover', x: 184, y: 199, w: 28, h: 10, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 254, y: 199, w: 18, h: 10, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 276, y: 206, text: 'GOODS GATE' }, { x: 284, y: 236, text: 'VAN' }],
    },
  ],
  covers: [
    {
      id: 'stacks', aria: 'rows of containers',
      // Each row of crates is one long container (2026-12-22, the fight look slice 3), so what the tilted map draws is what the
      // fight uses. Rows close together are one block where both sides keep their cover: nobody fits behind the middle pair
      // joined (core/fightspots.js measures from a block's middle), so that pair and the south-west one stay two containers each.
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 16, y: 100, w: 58, h: 38, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 150, w: 58, h: 14, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 172, w: 58, h: 14, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 130, y: 156, w: 89, h: 14, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 130, y: 176, w: 89, h: 14, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 114, y: 44, w: 58, h: 14, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 250, y: 160, w: 22, h: 12, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 140, y: 70, w: 58, h: 14, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 208, y: 48, w: 27, h: 14, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 120, w: 20, h: 12, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 142, w: 20, h: 34, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 66, w: 22, h: 12, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 82, w: 22, h: 10, fill: CONTAINER_TONES[1] },
      ],
      labels: [{ x: 18, y: 122, text: 'THE YARD' }],
    },
    {
      id: 'open', aria: 'a few containers and loose crates',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 16, y: 150, w: 58, h: 14, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 140, y: 160, w: 58, h: 14, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 208, y: 48, w: 27, h: 14, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 24, y: 104, w: 18, h: 12, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 60, y: 176, w: 18, h: 12, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 146, y: 72, w: 20, h: 12, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 140, w: 20, h: 12, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 70, w: 18, h: 12, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 200, y: 178, w: 18, h: 12, fill: CONTAINER_TONES[1] },
      ],
      labels: [{ x: 18, y: 140, text: 'THE YARD' }],
    },
    {
      id: 'reefers', added: 2, aria: 'rows of refrigerated containers with narrow lanes between them',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 16, y: 100, w: 14, h: 44, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 38, y: 100, w: 14, h: 44, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 60, y: 100, w: 14, h: 44, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 156, w: 14, h: 30, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 44, y: 158, w: 30, h: 14, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 130, y: 152, w: 14, h: 38, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 160, y: 152, w: 14, h: 38, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 192, y: 154, w: 14, h: 36, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 114, y: 44, w: 14, h: 40, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 146, y: 44, w: 14, h: 36, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 212, y: 42, w: 14, h: 38, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 254, y: 152, w: 14, h: 22, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 120, w: 14, h: 40, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 68, w: 22, h: 12, fill: CONTAINER_TONES[3] },
      ],
      labels: [{ x: 46, y: 186, text: 'COLD CARGO' }],
    },
    {
      id: 'breakers', added: 2, aria: 'a ship-breaker\'s corner with cut steel plate, cable drums and a long section of hull',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 18, y: 112, w: 46, h: 16, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 146, w: 16, h: 16, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 46, y: 150, w: 16, h: 16, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 22, y: 172, w: 30, h: 12, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 72, w: 20, h: 16, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 124, y: 178, w: 16, h: 12, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 150, y: 156, w: 48, h: 18, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 206, y: 172, w: 14, h: 14, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 118, y: 52, w: 16, h: 16, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 142, y: 66, w: 40, h: 14, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 206, y: 44, w: 18, h: 18, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 256, y: 158, w: 16, h: 14, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 124, w: 18, h: 18, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 152, w: 18, h: 26, fill: CONTAINER_TONES[3] },
      ],
      labels: [{ x: 18, y: 107, text: 'SHIP SCRAP' }],
    },
    {
      id: 'export-cars', added: 3, aria: 'rows of cars waiting to be shipped',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 16, y: 98, w: 40, h: 13, fill: PARKED[0] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 122, w: 40, h: 13, fill: PARKED[2] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 146, w: 40, h: 13, fill: PARKED[1] },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 170, w: 40, h: 13, fill: PARKED[0] },
        { t: 'rect', cls: 'sp-cover', x: 60, y: 170, w: 40, h: 13, fill: PARKED[2] },
        { t: 'rect', cls: 'sp-cover', x: 120, y: 150, w: 40, h: 13, fill: PARKED[1] },
        { t: 'rect', cls: 'sp-cover', x: 170, y: 154, w: 40, h: 13, fill: PARKED[2] },
        { t: 'rect', cls: 'sp-cover', x: 120, y: 174, w: 40, h: 13, fill: PARKED[0] },
        { t: 'rect', cls: 'sp-cover', x: 172, y: 176, w: 40, h: 13, fill: PARKED[1] },
        { t: 'rect', cls: 'sp-cover', x: 114, y: 46, w: 40, h: 13, fill: PARKED[2] },
        { t: 'rect', cls: 'sp-cover', x: 140, y: 68, w: 40, h: 13, fill: PARKED[0] },
        { t: 'rect', cls: 'sp-cover', x: 190, y: 64, w: 40, h: 13, fill: PARKED[1] },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 72, w: 22, h: 12, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 250, y: 160, w: 20, h: 12, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 120, w: 18, h: 12, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 144, w: 18, h: 28, fill: CONTAINER_TONES[0] },
      ],
      labels: [{ x: 62, y: 130, text: 'EXPORT CARS' }],
    },
    {
      id: 'pipe-yard', added: 3, aria: 'long low bundles of steel pipe',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 16, y: 96, w: 66, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 122, w: 48, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 146, w: 74, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 16, y: 172, w: 56, h: 12, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 120, y: 154, w: 62, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 150, y: 178, w: 68, h: 11, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 114, y: 46, w: 78, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 146, y: 70, w: 80, h: 10, fill: PIPE },
        { t: 'rect', cls: 'sp-cover', x: 18, y: 72, w: 18, h: 12, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 196, y: 154, w: 16, h: 12, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 206, y: 46, w: 18, h: 14, fill: CONTAINER_TONES[2] },
        { t: 'rect', cls: 'sp-cover', x: 252, y: 158, w: 16, h: 14, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 120, w: 18, h: 14, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 292, y: 146, w: 18, h: 26, fill: CONTAINER_TONES[3] },
      ],
      labels: [{ x: 18, y: 118, text: 'PIPE YARD' }],
    },
  ],
  targets: [
    {
      id: 'office', aria: 'the yard office',
      point: [272, 74], path: [[186, 135], [236, 100], [272, 74]], view: [150, 4, 204, 136],
      post: [290, 92],
      rifle: [[176, 24], [12, 194], [232, 194], [232, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 236, y: 38, w: 72, h: 72 },
        { t: 'rect', cls: 'sp-door', x: 233, y: 94, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-desk', x: 252, y: 52, w: 20, h: 8 },
        { t: 'rect', cls: 'sp-desk', x: 282, y: 80, w: 16, h: 16 },
      ],
      labels: [{ x: 246, y: 32, text: 'YARD OFFICE', hi: true }],
    },
    {
      id: 'cable-hut', jobs: ['cable'], aria: 'the cable hut on Pier 12, its cable running into the water',
      point: [298, 58], path: [[186, 135], [250, 110], [276, 74], [298, 58]], view: [170, 20, 180, 120],
      post: [306, 74],
      rifle: [[176, 24], [12, 194], [300, 194], [270, 92], [270, 36]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 282, y: 34, w: 34, h: 50 },
        { t: 'rect', cls: 'sp-door', x: 279, y: 62, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-desk', x: 292, y: 42, w: 14, h: 8 },
        { t: 'line', cls: 'sp-cable', x1: 316, y1: 60, x2: 360, y2: 72 },
      ],
      labels: [{ x: 262, y: 28, text: 'PIER 12 HUT', hi: true }],
    },
    {
      id: 'container-409', jobs: ['container409'], aria: 'Container 409 in a stack by the fence',
      point: [76, 74], path: [[186, 135], [130, 104], [104, 78], [76, 74]], view: [40, 40, 180, 120],
      post: [62, 76],
      rifle: [[176, 24], [118, 58], [118, 194], [300, 194], [300, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 50, y: 40, w: 57, h: 14, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-building', x: 50, y: 62, w: 50, h: 24 },
        { t: 'rect', cls: 'sp-door', x: 98, y: 68, w: 5, h: 12 },
      ],
      labels: [{ x: 40, y: 34, text: 'CONTAINER 409', hi: true }],
    },
    {
      id: 'cold-store', added: 2, aria: 'a cold store with its loading door on the yard',
      point: [274, 88], path: [[186, 135], [224, 122], [252, 100], [274, 88]], view: [150, 10, 204, 136],
      post: [294, 74],
      rifle: [[176, 24], [12, 194], [232, 194], [232, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 242, y: 58, w: 72, h: 54 },
        { t: 'rect', cls: 'sp-door', x: 239, y: 96, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-desk', x: 252, y: 66, w: 14, h: 14 },
        { t: 'rect', cls: 'sp-desk', x: 276, y: 64, w: 28, h: 6 },
        { t: 'rect', cls: 'sp-desk', x: 290, y: 92, w: 16, h: 12 },
      ],
      labels: [{ x: 246, y: 52, text: 'COLD STORE', hi: true }],
    },
    {
      id: 'customs-shed', added: 2, aria: 'the customs shed on the side of the yard away from the water',
      point: [76, 64], path: [[186, 135], [130, 104], [106, 82], [76, 64]], view: [32, 20, 192, 128],
      post: [62, 76],
      rifle: [[176, 24], [118, 58], [118, 194], [300, 194], [300, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 46, y: 36, w: 60, h: 52 },
        { t: 'rect', cls: 'sp-door', x: 103, y: 70, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-desk', x: 54, y: 44, w: 26, h: 7 },
        { t: 'rect', cls: 'sp-desk', x: 88, y: 42, w: 10, h: 14 },
      ],
      labels: [{ x: 46, y: 30, text: 'CUSTOMS SHED', hi: true }],
    },
    {
      id: 'boat-shed', added: 3, aria: 'a boat shed with its big doors facing the yard',
      point: [268, 76], path: [[186, 135], [230, 130], [268, 118], [268, 76]], view: [150, 4, 204, 136],
      post: [290, 60],
      rifle: [[176, 24], [12, 194], [232, 194], [232, 40]],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 238, y: 36, w: 72, h: 68 },
        { t: 'rect', cls: 'sp-door', x: 257, y: 101, w: 22, h: 5 },
        { t: 'rect', cls: 'sp-desk', x: 246, y: 46, w: 32, h: 8 },
        { t: 'rect', cls: 'sp-desk', x: 288, y: 74, w: 14, h: 18 },
        { t: 'rect', cls: 'sp-desk', x: 243, y: 78, w: 12, h: 12 },
      ],
      labels: [{ x: 246, y: 30, text: 'BOAT SHED', hi: true }],
    },
  ],
};

// Old Town: up an alley of steps from the lane, across a courtyard strung with laundry, into a
// tenement. Overwatch on the next block's roof, by the water tank. Block 9's stairwell clinic is
// Clinic Night's own target.
const TENEMENT = [
  { t: 'rect', cls: 'sp-building', x: 24, y: 28, w: 96, h: 84 },
  { t: 'rect', cls: 'sp-door', x: 117, y: 92, w: 5, h: 12 },
];
const OLD_TOWN_TARGET = {
  point: [72, 64], path: [[140, 118], [118, 100], [72, 64]], view: [10, 10, 204, 136],
  post: [100, 60],
  rifle: [[292, 40], [128, 96], [128, 156], [222, 212], [300, 212], [300, 100]],
};
const OLD_TOWN = {
  name: 'a tenement',
  aria: 'Site plan of a tenement in Old Town',
  // The city's tech dotted round (ui/siteprops.js): decoration only, never cover, never on the route.
  props: [
    { kind: 'billboard', x: 234, y: 26, w: 8, h: 36, c: '#ff3d5f' }, { kind: 'dish', x: 320, y: 36 },
    { kind: 'cables', points: [[120, 36], [135, 41], [150, 36]] }, { kind: 'cables', points: [[226, 70], [238, 75], [250, 72]] },
    { kind: 'car', x: 60, y: 216, c: '#f2d541' }, { kind: 'car', x: 130, y: 218 },
    { kind: 'vending', x: 300, y: 186, c: '#ff3d5f' }, { kind: 'junction', x: 8, y: 200 }, { kind: 'vent', x: 14, y: 150 },
  ],
  // How it's drawn (ui/siteart.js): sodium street light, a cobbled courtyard, the red sign at the alley's foot.
  look: 'oldTown', light: '#f2b544', paving: true,
  texture: [{ kind: 'cobble', x: 132, y: 100, w: 170, h: 52 }],
  glow: [
    { points: [[302, 100], [302, 150], [132, 152], [160, 100]], color: '#f2b544', op: 0.07 },
    { points: [[256, 202], [286, 202], [280, 212], [236, 212]], color: '#ff3d5f', op: 0.14 },
    { points: [[226, 40], [226, 90], [132, 98], [150, 48]], color: '#3de8d8', op: 0.05 },
  ],
  perch: [292, 40],
  hub: [140, 118],
  drone: [[292, 40], [8, 12], [8, 212], [352, 212], [352, 12]],
  shapes: [
    ...ROAD,
    { t: 'rect', cls: 'sp-yard', x: 132, y: 100, w: 170, h: 52 },
    { t: 'rect', cls: 'sp-alley', x: 226, y: 150, w: 20, h: 62 },
    { t: 'row', cls: 'sp-step', x: 228, y: 156, w: 16, h: 1.5, step: 7, n: 8, axis: 'y' },
    { t: 'rect', cls: 'sp-block', x: 150, y: 20, w: 76, h: 72 },
    { t: 'rect', cls: 'sp-block', x: 250, y: 30, w: 92, h: 66 },
    { t: 'row', cls: 'sp-window', x: 158, y: 30, w: 5, h: 4, step: 12, n: 6, tones: ['#2a303b', '#f2d541', '#2a303b', '#2a303b', '#3de8d8', '#2a303b'] },
    { t: 'row', cls: 'sp-window', x: 158, y: 50, w: 5, h: 4, step: 12, n: 6, tones: ['#2a303b', '#2a303b', '#ff3d5f', '#2a303b', '#2a303b', '#f2d541'] },
    { t: 'row', cls: 'sp-window', x: 158, y: 70, w: 5, h: 4, step: 12, n: 6, tones: ['#f2d541', '#2a303b', '#2a303b', '#2a303b', '#2a303b', '#2a303b'] },
    { t: 'row', cls: 'sp-window', x: 258, y: 58, w: 5, h: 4, step: 12, n: 7, tones: ['#2a303b', '#2a303b', '#3de8d8', '#2a303b', '#f2d541', '#2a303b', '#2a303b'] },
    { t: 'row', cls: 'sp-window', x: 258, y: 78, w: 5, h: 4, step: 12, n: 7, tones: ['#2a303b', '#ff3d5f', '#2a303b', '#2a303b', '#2a303b', '#2a303b', '#f2d541'] },
    { t: 'circle', cls: 'sp-tank', cx: 292, cy: 40, r: 7 },
    { t: 'rect', cls: 'sp-sign', x: 256, y: 196, w: 30, h: 6, fill: '#ff3d5f' },
    // Cover for fights (core/fightspots.js, 2026-10-30): bins and a dumpster at the foot of the alley.
    { t: 'rect', cls: 'sp-cover', x: 252, y: 178, w: 12, h: 12, fill: CONTAINER_TONES[2] },
    { t: 'rect', cls: 'sp-cover', x: 248, y: 204, w: 24, h: 8, fill: CONTAINER_TONES[0] },
    { t: 'rect', cls: 'sp-cover', x: 196, y: 184, w: 14, h: 10, fill: CONTAINER_TONES[3] },
  ],
  labels: [{ x: 304, y: 26, text: 'ROOF' }],
  approaches: [
    {
      id: 'alley', aria: 'the lane and the van, and an alley of steps',
      van: [316, 224], in: [[316, 224], [236, 224], [236, 198]], inside: [[236, 198], [236, 160], [200, 128], [140, 118]],
      views: { in: [189, 126, 171, 114], inside: [105, 72, 195, 130] },
      posts: { in: [216, 200], inside: [180, 140] },
      shapes: [],
      labels: [{ x: 252, y: 188, text: 'ALLEY' }, { x: 300, y: 236, text: 'VAN' }],
    },
    {
      id: 'market-back', aria: 'the passage behind a shuttered wet market',
      van: [108, 224], in: [[108, 224], [106, 208], [106, 188]], inside: [[106, 188], [106, 142], [122, 118], [140, 118]],
      views: { in: [30, 112, 192, 128], inside: [30, 72, 195, 130] },
      posts: { in: [128, 184], inside: [148, 154] },
      shapes: [
        { t: 'rect', cls: 'sp-alley', x: 94, y: 143, w: 25, h: 69 },
        { t: 'row', cls: 'sp-stall', x: 54, y: 158, w: 32, h: 12, step: 16, n: 3, axis: 'y', tones: ['#35414a', '#494345'] },
        { t: 'rect', cls: 'sp-cover', x: 118, y: 195, w: 20, h: 8, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-sign', x: 60, y: 152, w: 22, h: 4, fill: '#f2d541' },
      ],
      labels: [{ x: 34, y: 145, text: 'WET MARKET' }, { x: 95, y: 236, text: 'VAN' }],
    },
    {
      id: 'arcade', added: 2, aria: 'the covered arcade down the east side of the block',
      van: [292, 224], in: [[292, 224], [330, 222], [330, 196]], inside: [[330, 196], [330, 126], [240, 124], [140, 118]],
      views: { in: [189, 126, 171, 114], inside: [105, 60, 250, 167] },
      posts: { in: [328, 152], inside: [200, 142] },
      shapes: [
        { t: 'rect', cls: 'sp-alley', x: 318, y: 102, w: 24, h: 110 },
        { t: 'rect', cls: 'sp-sign', x: 318, y: 204, w: 24, h: 4, fill: '#3de8d8' },
        // Shop shutters and a delivery trolley under the arches.
        { t: 'rect', cls: 'sp-cover', x: 344, y: 166, w: 10, h: 26, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 290, y: 198, w: 20, h: 9, fill: CONTAINER_TONES[3] },
      ],
      labels: [{ x: 268, y: 172, text: 'COVERED WALK' }, { x: 262, y: 236, text: 'VAN' }],
    },
  ],
  covers: [
    {
      id: 'laundry', aria: 'a courtyard with laundry lines',
      shapes: [
        { t: 'poly', cls: 'sp-laundry', points: [[150, 106], [190, 112], [250, 104]] },
        { t: 'poly', cls: 'sp-laundry', points: [[150, 140], [210, 146], [290, 138]] },
        // Cover for fights: a handcart, washing tubs, a stack of crates.
        { t: 'rect', cls: 'sp-cover', x: 150, y: 128, w: 24, h: 9, fill: CONTAINER_TONES[3] },
        { t: 'rect', cls: 'sp-cover', x: 128, y: 128, w: 12, h: 10, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 196, y: 150, w: 14, h: 10, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 150, y: 160, text: 'COURTYARD' }],
    },
    {
      id: 'food-stalls', added: 2, aria: 'a courtyard of food stalls with the stools stacked',
      shapes: [
        { t: 'row', cls: 'sp-stall', x: 158, y: 101, w: 26, h: 10, step: 38, n: 4, tones: ['#ff3d5f', '#f2d541', '#3de8d8'] },
        { t: 'rect', cls: 'sp-stall', x: 144, y: 133, w: 26, h: 11, fill: '#f2d541' },
        { t: 'rect', cls: 'sp-stall', x: 256, y: 136, w: 26, h: 11, fill: '#ff3d5f' },
        { t: 'rect', cls: 'sp-cover', x: 190, y: 148, w: 14, h: 10, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 126, y: 134, w: 11, h: 11, fill: CONTAINER_TONES[3] },
      ],
      labels: [{ x: 150, y: 164, text: 'FOOD STALLS' }],
    },
    {
      id: 'scaffold', added: 2, aria: 'a courtyard half taken up by bamboo scaffolding and building sand',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 152, y: 100, w: 52, h: 9, fill: BAMBOO },
        { t: 'rect', cls: 'sp-cover', x: 262, y: 100, w: 36, h: 9, fill: BAMBOO },
        { t: 'rect', cls: 'sp-cover', x: 146, y: 132, w: 16, h: 14, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-cover', x: 174, y: 140, w: 28, h: 9, fill: BAMBOO },
        { t: 'rect', cls: 'sp-cover', x: 126, y: 134, w: 11, h: 11, fill: CONTAINER_TONES[1] },
        { t: 'rect', cls: 'sp-cover', x: 254, y: 138, w: 34, h: 10, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 150, y: 164, text: 'SCAFFOLD' }],
    },
    {
      id: 'shrine', added: 2, aria: 'a shrine court with a banyan, stone planters and an incense burner',
      shapes: [
        { t: 'rect', cls: 'sp-planter', x: 168, y: 100, w: 30, h: 10 },
        { t: 'rect', cls: 'sp-planter', x: 232, y: 100, w: 30, h: 10 },
        { t: 'rect', cls: 'sp-planter', x: 148, y: 134, w: 26, h: 12 },
        { t: 'rect', cls: 'sp-cover', x: 192, y: 144, w: 14, h: 12, fill: BURNER },
        { t: 'rect', cls: 'sp-planter', x: 258, y: 136, w: 30, h: 12 },
        { t: 'rect', cls: 'sp-cover', x: 126, y: 134, w: 11, h: 11, fill: CONTAINER_TONES[2] },
      ],
      labels: [{ x: 150, y: 164, text: 'SHRINE COURT' }],
    },
  ],
  targets: [
    {
      id: 'flat', aria: 'the tenement with the flat', ...OLD_TOWN_TARGET,
      shapes: [...TENEMENT, { t: 'rect', cls: 'sp-room', x: 40, y: 44, w: 50, h: 36 }, { t: 'rect', cls: 'sp-desk', x: 94, y: 70, w: 16, h: 8 }],
      labels: [{ x: 40, y: 22, text: 'THE FLAT', hi: true }],
    },
    {
      id: 'tram-stop', jobs: ['one_stop_short'], name: 'the Old Town tram stop',
      aria: 'An Old Town tram stop with a shelter and a marked set-down bay', ...OLD_TOWN_TARGET,
      shapes: [
        { t: 'rect', cls: 'sp-alley', x: 16, y: 24, w: 111, h: 20 },
        { t: 'line', cls: 'sp-fence', x1: 16, y1: 29, x2: 127, y2: 29 },
        { t: 'line', cls: 'sp-fence', x1: 16, y1: 39, x2: 127, y2: 39 },
        { t: 'rect', cls: 'sp-building', x: 32, y: 47, w: 74, h: 30 },
        { t: 'rect', cls: 'sp-room', x: 37, y: 51, w: 64, h: 21 },
        { t: 'rect', cls: 'sp-cover', x: 42, y: 54, w: 20, h: 6, fill: CONTAINER_TONES[0] },
        { t: 'rect', cls: 'sp-sign', x: 91, y: 51, w: 8, h: 4, fill: '#f2d541' },
        { t: 'rect', cls: 'sp-yard', x: 32, y: 84, w: 76, h: 17 },
      ],
      labels: [{ x: 35, y: 21, text: 'TRAM STOP', hi: true }, { x: 34, y: 113, text: 'SET-DOWN BAY' }],
    },
    {
      id: 'clinic', jobs: ['clinic'], aria: 'Block 9, with Doc Siu\'s clinic down the stairwell', ...OLD_TOWN_TARGET,
      shapes: [
        ...TENEMENT,
        { t: 'rect', cls: 'sp-room', x: 40, y: 44, w: 50, h: 36 },
        { t: 'row', cls: 'sp-cot', x: 44, y: 50, w: 12, h: 5, step: 16, n: 3 },
        { t: 'row', cls: 'sp-cot', x: 44, y: 68, w: 12, h: 5, step: 16, n: 3 },
        { t: 'rect', cls: 'sp-sign', x: 100, y: 100, w: 12, h: 4, fill: '#3de8d8' },
        { t: 'rect', cls: 'sp-desk', x: 94, y: 70, w: 16, h: 8 },
      ],
      labels: [{ x: 26, y: 22, text: 'BLOCK 9 CLINIC', hi: true }],
    },
    {
      id: 'print-shop', added: 2, aria: 'a print shop with its presses and paper store', ...OLD_TOWN_TARGET,
      point: [64, 74], path: [[140, 118], [118, 100], [92, 88], [64, 74]], post: [92, 64],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 24, y: 46, w: 96, h: 66 },
        { t: 'rect', cls: 'sp-door', x: 117, y: 92, w: 5, h: 12 },
        { t: 'row', cls: 'sp-desk', x: 34, y: 54, w: 20, h: 8, step: 28, n: 3 },
        { t: 'rect', cls: 'sp-desk', x: 34, y: 94, w: 30, h: 10 },
        { t: 'rect', cls: 'sp-sign', x: 100, y: 114, w: 14, h: 4, fill: '#f2d541' },
      ],
      labels: [{ x: 28, y: 40, text: 'PRINT SHOP', hi: true }],
    },
    {
      id: 'bathhouse', added: 2, aria: 'an old bathhouse with its boiler room at the back', ...OLD_TOWN_TARGET,
      point: [58, 52], path: [[140, 118], [118, 100], [86, 76], [58, 52]], view: [10, 10, 204, 136], post: [92, 50],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 24, y: 28, w: 96, h: 84 },
        { t: 'rect', cls: 'sp-door', x: 117, y: 92, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 32, y: 36, w: 42, h: 28 },
        { t: 'rect', cls: 'sp-desk', x: 32, y: 78, w: 34, h: 24 },
        { t: 'rect', cls: 'sp-desk', x: 100, y: 38, w: 12, h: 20 },
        { t: 'rect', cls: 'sp-sign', x: 100, y: 114, w: 14, h: 4, fill: '#ff3d5f' },
      ],
      labels: [{ x: 34, y: 22, text: 'BATHHOUSE', hi: true }],
    },
  ],
};

/**
 * A hall of ours, from above (raids, 2026-11-05): one shared layout for now, every district's hall
 * drawn the same until each gets its own. Our people are in the back room by the stairs (the way
 * out); the raiders come in through the front door off the street. The cover between is the hall's
 * furniture: bunks, a table turned on its side, crates, the kitchen counter.
 */
export const HALL = {
  name: 'our hall',
  aria: 'Plan of our hall: the back stairs and the bunk room, the main room with a table and crates, the kitchen, and the front door onto the street',
  points: { van: [40, 30], perch: [320, 30], target: [180, 56] },
  paths: {
    in: [[40, 30], [70, 44]],
    inside: [[70, 44], [130, 52], [180, 56]],
    target: [[180, 56], [180, 56]],
    out: [[180, 56], [130, 52], [70, 44], [40, 30]],
  },
  views: { in: [0, 0, 360, 240], inside: [0, 0, 360, 240], target: [0, 0, 360, 240] },
  posts: { in: [180, 190], inside: [180, 190], target: [180, 190] },
  sight: { rifle: [[320, 30], [330, 34], [330, 40]], drone: [[320, 30], [8, 206], [352, 206], [352, 8]] },
  shapes: [
    ...ROAD,
    { t: 'rect', cls: 'sp-building', x: 16, y: 14, w: 328, h: 184 },
    { t: 'rect', cls: 'sp-door', x: 172, y: 195, w: 16, h: 5 },
    { t: 'row', cls: 'sp-step', x: 24, y: 22, w: 26, h: 1.5, step: 5, n: 6, axis: 'y' },
    { t: 'line', cls: 'sp-wall', x1: 110, y1: 14, x2: 110, y2: 92 },
    { t: 'line', cls: 'sp-wall', x1: 260, y1: 14, x2: 260, y2: 92 },
    { t: 'line', cls: 'sp-wall', x1: 16, y1: 120, x2: 120, y2: 120 },
    { t: 'line', cls: 'sp-wall', x1: 240, y1: 120, x2: 344, y2: 120 },
    // The bunk room (left), the back room (centre top), the kitchen (right).
    { t: 'row', cls: 'sp-cot', x: 26, y: 132, w: 22, h: 8, step: 30, n: 3 },
    { t: 'row', cls: 'sp-cot', x: 26, y: 160, w: 22, h: 8, step: 30, n: 3 },
    { t: 'rect', cls: 'sp-desk', x: 150, y: 88, w: 30, h: 10 }, // the table, on its side
    { t: 'rect', cls: 'sp-cover', x: 206, y: 96, w: 14, h: 12 }, // crates
    { t: 'rect', cls: 'sp-cover', x: 126, y: 104, w: 12, h: 12 },
    { t: 'rect', cls: 'sp-desk', x: 276, y: 130, w: 48, h: 9 }, // the kitchen counter
    { t: 'rect', cls: 'sp-cover', x: 150, y: 150, w: 14, h: 10 }, // a shrine table by the door
    { t: 'rect', cls: 'sp-cover', x: 204, y: 156, w: 12, h: 10 }, // shoes and umbrellas
  ],
  labels: [
    { x: 22, y: 10, text: 'BACK STAIRS' }, { x: 26, y: 128, text: 'BUNKS' }, { x: 272, y: 126, text: 'KITCHEN' },
    { x: 150, y: 30, text: 'OUR HALL', hi: true }, { x: 156, y: 210, text: 'FRONT DOOR' },
  ],
};

// Each district's own hall (2026-11-05: a hall map per district, after the shared HALL): the places
// data/halls.js names, each with our people by the back way out (paths.inside's end) and the
// raiders' way in (posts). Cover is furniture and the place's own stuff, so a fight there reads as
// that hall. Checked by tests/hallmaps.test.js (on the map, spots in cover on both sides).
/** A hall's way in for a raid: where the raiders come in (entry), where ours stand (anchor), and ours' way out. */
export const hallWay = ({ exit, anchor, entry, via = null, perch = [340, 18] }) => {
  const mid = via ?? [(exit[0] + anchor[0]) / 2, (exit[1] + anchor[1]) / 2];
  return {
    points: { van: exit, perch, target: anchor },
    paths: { in: [exit, mid], inside: [mid, anchor], target: [anchor, anchor], out: [anchor, exit] },
    posts: { in: entry, inside: entry, target: entry },
  };
};
const hallSite = (name, aria, way) => ({
  name, aria, ...hallWay(way),
  views: { in: [0, 0, 360, 240], inside: [0, 0, 360, 240], target: [0, 0, 360, 240] },
  sight: { rifle: [way.perch ?? [340, 18], [(way.perch ?? [340, 18])[0] - 6, (way.perch ?? [340, 18])[1] + 4], [(way.perch ?? [340, 18])[0] + 6, (way.perch ?? [340, 18])[1] + 4]], drone: [way.perch ?? [340, 18], [4, 236], [356, 236], [356, 4], [4, 4]] },
});
/** The usual map height; a hall compound is taller (`h`: 330, 12 × 11 squares, with a walled forecourt in front of the buildings, 2026-11-12). */
export const SITE_H = 240;
export const siteHeight = (site) => site?.h ?? SITE_H;
const FORECOURT = 90; // how much taller a compound is than the usual map: three rows of squares in front of the buildings
const SILK = ['#b48cff', '#ff5fae', '#f2d541', '#3de8d8'];
const SADDLE = '#4a3424';

// Every hall is a compound that grows with Expand (owner, 2026-11-07: Old Town first, "a bit of gap
// between some of the buildings ... raids look better because they are fighting between buildings",
// then "do the other four halls the same way"). One layout, drawn per district (mirrored for some):
// separate buildings with a lane, a yard and a passage between them, a strip along the top (an
// alley, a market lane, a walkway) and one along the bottom (the street, a yard, a loading dock).
// `parts` are what the hall can hold, each from a level, in build cells (core/hallbuild.js
// heldParts): the first building and the lane beside it at level 1, then the building across the
// lane, the walled yard behind with its gate, and the small building across the passage. An inside
// part's `beds` is how many of the hall's beds stand in it (the yard's go in the second building).
// The buildings are solid in a fight (sp-house), so a raid is fought outside: `ways` are up the lane
// from the bottom strip, and (with the yard) through the yard's gate from the top strip. The names
// and places of the other four halls are the owner's lore (2026-11-07, after
// drafts/BRIEF-hall-compounds.md); a way's `line` opens a raid that comes in by it.
const mirrorX = (shape) => {
  if (shape.t === 'rect') return { ...shape, x: 360 - shape.x - shape.w };
  if (shape.t === 'line') return { ...shape, x1: 360 - shape.x1, x2: 360 - shape.x2 };
  return shape;
};
const flipPt = ([x, y]) => [360 - x, y];
const flipGrid = ([x0, y0, x1, y1]) => [11 - x1, y0, 11 - x0, y1];
/** The forecourt part, the same in every hall until its words are written (add-lore): ours, inside the front gate. */
const FORECOURT_PART = { name: 'The Forecourt', about: 'The walled ground inside the front gate, between the buildings and the street. Outside: defences go here, and a raid comes in through the front gate.' };
/**
 * A hall drawn as a compound. spec: { name, aria, mirror, top: { cls, label }, bottom: { shapes, label },
 * lit, sign, covers: [8 fills], gate, parts: [5 × { name, about }], beds: [3 shares],
 * costs: [3], say: { street, gate } ("<who> come ...") or line: { street, gate } (a sentence of its own) }.
 */
function compound(spec) {
  const m = spec.mirror;
  const S = (shape) => (m ? mirrorX(shape) : shape);
  const P = (pt) => (m ? flipPt(pt) : pt);
  const G = (g) => (m ? flipGrid(g) : g);
  const way = (w) => ({ ...w, exit: P(w.exit), anchor: P(w.anchor), entry: P(w.entry), via: P(w.via) });
  // The street way (2026-11-12): raiders come in at the front gate off the street and our people hold
  // the forecourt inside it, so what's built there is cover on our side of the fight. The gate way is
  // from behind, as before; its crew gather in the lane.
  const street = way({ exit: [180, 326], anchor: [180, 262], entry: [180, 318], via: [180, 300] });
  const gate = way({ exit: [180, 318], anchor: [180, 100], entry: [135, 16], via: [180, 262] });
  const [room, lane, flat, yard, kitchen] = spec.parts;
  const down = (sh) => (sh.t === 'rect' ? { ...sh, y: sh.y + FORECOURT } : sh.t === 'line' ? { ...sh, y1: sh.y1 + FORECOURT, y2: sh.y2 + FORECOURT } : sh);
  // The forecourt: ours, walled in, one gate onto the street. Its ground and walls, then the street strip below it.
  const forecourt = [
    { t: 'rect', cls: 'sp-yard', x: 22, y: 210, w: 316, h: 90 },
    { t: 'line', cls: 'sp-wall', x1: 22, y1: 210, x2: 22, y2: 298 },
    { t: 'line', cls: 'sp-wall', x1: 338, y1: 210, x2: 338, y2: 298 },
    { t: 'line', cls: 'sp-wall', x1: 22, y1: 298, x2: 165, y2: 298 },
    { t: 'line', cls: 'sp-wall', x1: 195, y1: 298, x2: 338, y2: 298 },
    { t: 'rect', cls: 'sp-gate', x: 165, y: 296, w: 30, h: 4, fill: spec.gate },
  ];
  const fill = spec.covers;
  return {
    ...hallSite(spec.name, spec.aria, street),
    h: SITE_H + FORECOURT,
    views: { in: [0, 0, 360, SITE_H + FORECOURT], inside: [0, 0, 360, SITE_H + FORECOURT], target: [0, 0, 360, SITE_H + FORECOURT] },
    ways: {
      street: { lvl: 1, say: spec.say?.street, line: spec.line?.street, ...hallWay(street) },
      gate: { lvl: 3, say: spec.say?.gate, line: spec.line?.gate, ...hallWay(gate) },
    },
    // Stands for posts (2026-11-12; `stands`, not `posts`, which is where each side starts a fight): where our people can stand to hold the front gate. `part`: the part it belongs to
    // (held from that part's level); `kind`: which post goes there ('window', 'roof', 'gate'); `at`: the
    // spot on the plan (a rooftop's is on the roof, a window's just outside the wall).
    stands: [
      { id: 'room-window', part: 'room', kind: 'window', at: P([90, 216]), name: `${room.name} window` },
      { id: 'room-roof', part: 'room', kind: 'roof', at: P([90, 114]), name: `${room.name} roof` },
      { id: 'flat-window', part: 'flat', kind: 'window', at: P([270, 216]), name: `${flat.name} window` },
      { id: 'flat-roof', part: 'flat', kind: 'roof', at: P([270, 114]), name: `${flat.name} roof` },
      { id: 'gate-left', part: 'front', kind: 'gate', at: P([148, 286]), name: 'Gate post, left' },
      { id: 'gate-right', part: 'front', kind: 'gate', at: P([212, 286]), name: 'Gate post, right' },
    ],
    parts: [
      { id: 'room', lvl: 1, inside: true, grid: G([1, 3, 4, 6]), bedCorner: P([1, 3]).map((v, i) => (i ? v : m ? 11 - 1 : 1)), beds: spec.beds[0], ...room },
      { id: 'lane', lvl: 1, inside: false, grid: G([5, 3, 6, 6]), ...lane },
      { id: 'front', lvl: 1, inside: false, grid: G([1, 7, 10, 9]), ...FORECOURT_PART },
      { id: 'flat', lvl: 2, inside: true, grid: G([7, 3, 10, 6]), bedCorner: [m ? 1 : 10, 6], beds: spec.beds[1], cost: spec.costs[0], ...flat },
      { id: 'yard', lvl: 3, inside: false, grid: G([1, 1, 7, 2]), cost: spec.costs[1], ...yard,
        shapes: [{ t: 'line', cls: 'sp-wall', x1: 26, y1: 30, x2: 120, y2: 30 }, { t: 'line', cls: 'sp-wall', x1: 150, y1: 30, x2: 240, y2: 30 }, { t: 'rect', cls: 'sp-gate', x: 120, y: 28, w: 30, h: 4, fill: spec.gate }].map(S) },
      { id: 'kitchen', lvl: 4, inside: true, grid: G([9, 1, 11, 2]), bedCorner: [m ? 0 : 11, 1], beds: spec.beds[2], cost: spec.costs[2], ...kitchen },
    ],
    shapes: [
      { t: 'rect', cls: spec.top.cls, x: 0, y: 0, w: 360, h: 30 },
      ...spec.bottom.shapes.map(down),
      ...forecourt.map(S),
      ...[
        { t: 'rect', cls: 'sp-house', x: 26, y: 92, w: 128, h: 118 },
        { t: 'rect', cls: 'sp-house', x: 206, y: 92, w: 128, h: 118 },
        { t: 'rect', cls: 'sp-house', x: 266, y: 32, w: 90, h: 58 },
        { t: 'rect', cls: 'sp-block', x: 0, y: 32, w: 22, h: 268 },
        { t: 'rect', cls: 'sp-block', x: 338, y: 92, w: 22, h: 208 },
        { t: 'rect', cls: 'sp-sign', x: 50, y: 206, w: 44, h: 5, fill: spec.sign },
        { t: 'rect', cls: 'sp-door', x: 151, y: 140, w: 4, h: 16 },
        { t: 'rect', cls: 'sp-door', x: 80, y: 90, w: 16, h: 4 },
        { t: 'rect', cls: 'sp-door', x: 205, y: 140, w: 4, h: 16 },
        { t: 'rect', cls: 'sp-door', x: 264, y: 52, w: 4, h: 16 },
        // Outside, as cover: two things in the yard, one in the passage, two in the top strip, three in the bottom.
        { t: 'rect', cls: 'sp-cover', x: 182, y: 40, w: 26, h: 8, fill: fill[0] },
        { t: 'rect', cls: 'sp-cover', x: 124, y: 66, w: 12, h: 12, fill: fill[1] },
        { t: 'rect', cls: 'sp-cover', x: 244, y: 60, w: 8, h: 26, fill: fill[2] },
        { t: 'rect', cls: 'sp-cover', x: 96, y: 16, w: 26, h: 8, fill: fill[3] },
        { t: 'rect', cls: 'sp-cover', x: 170, y: 16, w: 14, h: 8, fill: fill[4] },
        // The forecourt's own things, a hall with nothing built still has some cover on our side of the gate.
        { t: 'rect', cls: 'sp-cover', x: 120, y: 228, w: 26, h: 8, fill: fill[3] },
        { t: 'rect', cls: 'sp-cover', x: 214, y: 228, w: 26, h: 8, fill: fill[1] },
        { t: 'rect', cls: 'sp-cover', x: 124, y: 212 + FORECOURT, w: 26, h: 8, fill: fill[5] },
        { t: 'rect', cls: 'sp-cover', x: 244, y: 213 + FORECOURT, w: 14, h: 8, fill: fill[6] },
        { t: 'rect', cls: 'sp-cover', x: 300, y: 212 + FORECOURT, w: 26, h: 8, fill: fill[7] ?? '#2f3442' },
      ].map(S),
    ],
    labels: [
      { x: m ? 250 : 52, y: 236 + FORECOURT, text: spec.bottom.label },
      { x: m ? 20 : 262, y: 236 + FORECOURT, text: spec.lit, hi: true },
      { x: m ? 250 : 6, y: 10, text: spec.top.label },
    ],
  };
}
const ROADWAY = (cls = 'sp-road') => [{ t: 'rect', cls, x: 0, y: 212, w: 360, h: 28 }, ...(cls === 'sp-road' ? [{ t: 'line', cls: 'sp-road__line', x1: 0, y1: 226, x2: 360, y2: 226 }] : [])];

export const HALLS = {
  // Old Town: the room above the noodle shop, and the block around it.
  oldTown: compound({
    name: 'the room above the noodle shop',
    aria: 'Plan of our Old Town hall: the room above the noodle shop, the lane beside it, the flat across the lane, the yard behind with a gate onto the back alley, and the back kitchen across the passage',
    top: { cls: 'sp-alley', label: 'BACK ALLEY' }, bottom: { shapes: ROADWAY(), label: 'NOODLE SHOP' }, lit: 'OUR BLOCK', sign: '#ff3d5f', gate: '#f2d541',
    covers: ['#3a2d22', CONTAINER_TONES[2], CONTAINER_TONES[3], CONTAINER_TONES[0], CONTAINER_TONES[1], CONTAINER_TONES[2], '#7a2a2a', '#2f3442'], // pallets, bins, a water tank, bins, crates, noodle crates, a hawker's cart, a delivery trike
    parts: [
      { name: 'The room', about: 'Where it started, above the noodle shop. Rooms and beds go in here.' },
      { name: 'The lane', about: 'The lane between the buildings, up from the street. Outside: a raid from the street is fought here.' },
      { name: 'The flat', about: 'The flat across the lane. Room for a clinic and more beds.' },
      { name: 'The yard', about: 'The yard behind the block, walled in, with a gate onto the back alley. Outside: defences go here, and a raid can come through the gate.' },
      { name: 'The back kitchen', about: 'The old back kitchen across the passage. With it the whole block is ours.' },
    ],
    beds: [8, 4, 2], costs: [20000, 30000, 40000],
    say: { street: 'come up the lane from the street', gate: 'come through the yard gate' },
  }),
  // The Night Market: Wok Court (owner's lore, 2026-11-07). Rooms behind a dai pai dong courtyard,
  // leased from the stallholders' association; Mrs. Ip makes the introduction. The public eating
  // court is outside the compound, past the Supper Frontage.
  nightMarket: compound({
    name: 'Wok Court',
    aria: 'Plan of Wok Court, our Night Market hall: the Late Rooms, the Wash Passage beside them, the Prep House across the passage, the Delivery Court behind with the Cart Gate onto the market service lane, and the Rice Store across the way',
    top: { cls: 'sp-alley', label: 'MARKET SERVICE LANE' }, bottom: { shapes: ROADWAY(), label: 'SUPPER FRONTAGE' }, lit: 'WOK COURT', sign: '#ff5fae', gate: '#8b9aab',
    // A folded-table rack, a washing-water drum, a washing cabinet, stacked steel delivery crates, an
    // insulated delivery chest, a shuttered food-service cart, a delivery scooter, a retired refrigerator.
    covers: ['#6b5a2a', '#2f5f8a', '#8b9aab', '#5d6b7a', '#c8c2b0', '#8b9aab', '#7a2a2a', '#a9b2bc'],
    parts: [
      { name: 'The Late Rooms', about: 'Overnight quarters for cooks and delivery workers once: a stubborn ceiling fan, windows on the eating court, faded names on the hooks by the door. Rooms and beds go in here.' },
      { name: 'The Wash Passage', about: 'Wet paving and drain grilles where the shared washing stations stood, up from the Supper Frontage. Outside: a raid from the front is fought here. Nobody leaves crates blocking it.' },
      { name: 'The Prep House', about: 'The stalls\' old shared preparation building: pale rectangles where the benches stood, a wall clock seven minutes fast. Room for more beds and a room or two.' },
      { name: 'The Delivery Court', about: 'The walled receiving yard behind, with the Cart Gate onto the market service lane, its lower panels dented by decades of handcarts. Outside: defences go here, and a raid can come through the gate.' },
      { name: 'The Rice Store', about: 'A dry store across the passage, emptied when the association changed suppliers. Sack weights still pencilled by the door, and an argument about a missing scoop.' },
    ],
    beds: [2, 4, 2], costs: [20000, 30000, 40000],
    line: {
      street: 'Stools scrape across the eating court as the stallholders pull people inside. Footsteps turn into the Wash Passage.',
      gate: 'The Cart Gate bangs against its frame. Figures push into the Delivery Court from the market service lane.',
    },
  }),
  // The Docks: the Stove Pier (owner's lore, 2026-11-07). A container office on an old working pier,
  // leased from the pier cooperative; the Ferryman makes the introduction.
  docks: compound({
    mirror: true,
    name: 'the Stove Pier',
    aria: 'Plan of the Stove Pier, our Docks hall: the Stove Office, the Working Deck beside it, the Relief Box across the deck, the Rope Court behind with the Jetty Gate onto the pier walkway, and the Net House across the way',
    top: { cls: 'sp-pier', label: 'PIER WALKWAY' }, bottom: { shapes: ROADWAY('sp-yard'), label: 'CONTAINER YARD' }, lit: 'THE STOVE PIER', sign: '#ff3d5f', gate: '#ff3d5f',
    // A strapped pallet stack, an insulated fish chest, a container door panel on a repair cradle, a
    // cable-reel stand, a mooring-equipment bin, a retired forklift, a ballast drum, an engine-parts crate.
    covers: ['#3a2d22', '#c8c2b0', CONTAINER_TONES[0], '#2f3442', '#4a5566', '#8a7440', '#5a1e24', CONTAINER_TONES[1]],
    parts: [
      { name: 'The Stove Office', about: 'A container office with a narrow stove, a scarred desk and beds behind a partition. Old dispatch numbers show through the paint when the walls sweat. Rooms and beds go in here.' },
      { name: 'The Working Deck', about: 'The open deck between the containers, up from the container yard; drain channels run to the pier edge. Outside: a raid from the front is fought here.' },
      { name: 'The Relief Box', about: 'A container fitted out for relief crews between shifts; the cooperative put bunks in after the Grid Blackout. Room for more beds and a room or two.' },
      { name: 'The Rope Court', about: 'The fenced pier end where mooring lines were sorted, with the Jetty Gate onto the pier walkway. Outside: defences go here, and a raid can come through the gate.' },
      { name: 'The Net House', about: 'A low net-mending store across the way: salt marks where the drying frames were, a roof patched in three materials.' },
    ],
    beds: [2, 4, 2], costs: [20000, 30000, 40000],
    line: {
      street: 'Boots strike the Working Deck from the container yard. A loose chain rings against the office wall.',
      gate: 'The Jetty Gate jolts sideways. People are pushing through from the pier walkway.',
    },
  }),
  // The Basin: the Unlisted Rooms (owner's lore, 2026-11-07). Service premises leased from a small
  // property trust; the flat "doesn't exist" as a dwelling on paper. Okonkwo arranges access.
  basin: compound({
    mirror: true,
    name: 'the Unlisted Rooms',
    aria: 'Plan of the Unlisted Rooms, our Basin hall: the Unlisted Flat over the tack workshop, the Buckle Passage beside it, the Saddler\'s Store across the passage, the Wash Yard behind with the Course Gate onto the course lane, and the Chaff House across the way',
    top: { cls: 'sp-alley', label: 'THE COURSE LANE' }, bottom: { shapes: ROADWAY(), label: 'WORKSHOP ROW' }, lit: 'THE UNLISTED ROOMS', sign: '#ff9a3d', gate: '#ff9a3d',
    // A compressed straw stack, a feed-storage bin, a steel saddle stand, a transport-crate stack, a
    // tack trunk, a retired horsebox trailer, an old water trough, a tip-seller's cart.
    covers: ['#6b5a2a', '#4a5566', '#8b9aab', '#3a2d22', SADDLE, '#2f3442', '#5d6b7a', '#7a2a2a'],
    parts: [
      { name: 'The Unlisted Flat', about: 'Rooms over the tack workshop, up through its trapdoor, with windows facing the Old Stand. Leather dressing and wet coats below. Rooms and beds go in here.' },
      { name: 'The Buckle Passage', about: 'The passage between the buildings, up from Workshop Row, named for a brass buckle on an old repair-shop sign. Outside: a raid from the front is fought here.' },
      { name: 'The Saddler\'s Store', about: 'A stockroom with high shelves and chalk outlines where the saddle trees hung. Room for more beds and a room or two.' },
      { name: 'The Wash Yard', about: 'The walled yard where tack was washed, with the Course Gate onto the course lane. The old fittings stay; no horses. Outside: defences go here, and a raid can come through the gate.' },
      { name: 'The Chaff House', about: 'A small old feed store across the way, still called a loft by older workers though its room is at yard level.' },
    ],
    beds: [2, 4, 2], costs: [20000, 30000, 40000],
    line: {
      street: 'Footsteps come up the Buckle Passage from Workshop Row. Someone knocks the old repair sign against the wall.',
      gate: 'The Course Gate bangs open. Figures enter the Wash Yard from the service lane.',
    },
  }),
  // Glass Heights: the Underterrace (owner's lore, 2026-11-07). An old maintenance compound in the
  // ridge under the corporate terraces, its court open to the sky; a maintenance cooperative holds
  // the occupancy, and Forewoman Tse makes the introduction. The sealed inspection tunnel is scenery.
  heights: compound({
    name: 'the Underterrace',
    aria: 'Plan of the Underterrace, our Glass Heights hall: the Night Rooms, the Rain Passage beside them, the Stores across the passage, the Sunken Court behind with the Delivery Gate onto the service road, and the Survey Room across the way',
    top: { cls: 'sp-alley', label: 'SERVICE ROAD' }, bottom: { shapes: ROADWAY('sp-yard'), label: 'LOWER APPROACH' }, lit: 'THE UNDERTERRACE', sign: '#3de8d8', gate: '#5d6b7a',
    // A paving-slab pallet, an inspection-equipment chest, a barrier-panel rack, a drain-cover stack, a
    // retired pump casing, a cable-reel cradle, a maintenance trolley, a weatherproof storage cabinet.
    covers: ['#8b8578', '#3a4352', '#a8892a', '#2f3442', '#4a5566', '#3a2d22', '#5d6b7a', '#3a4a3a'],
    parts: [
      { name: 'The Night Rooms', about: 'Rest rooms for maintenance workers on overnight call: duty hooks, a faded storm checklist, a patch where a time clock was. Rooms and beds go in here.' },
      { name: 'The Rain Passage', about: 'The service approach between the buildings, down from the maintenance steps, drainage channels under removable grilles. Outside: a raid from the front is fought here. It stays clear for inspection.' },
      { name: 'The Stores', about: 'A former equipment store: work clothes, fittings and tools once signed out against numbered brass tags. Room for more beds and a room or two.' },
      { name: 'The Sunken Court', about: 'A walled receiving yard open to the sky, with the Delivery Gate onto the service road. Outside: defences go here, and a raid can come through the gate.' },
      { name: 'The Survey Room', about: 'A small inspection office across the way; pencil height marks still by the door.' },
    ],
    beds: [2, 4, 2], costs: [25000, 35000, 45000],
    line: {
      street: 'Footsteps descend the maintenance steps. Figures turn into the Rain Passage beneath the terrace lights.',
      gate: 'The Delivery Gate strikes the retaining wall. People are coming in from the service road.',
    },
  }),
};

/** Districts drawn as parts, by key. */
/** The Silt (2026-12-27; WORLD.md "The Silt: life at high water"): the shelf at low water. A quay of old pier timbers in the road's place, a tide creek with the
 * Floating Timber Bridge going out over it, homes on stilts. Nobody drives here: the crew comes by boat. */
const SILT_RIFLE = [[160, 30], [220, 120], [200, 198], [12, 198], [12, 114], [114, 114], [114, 34]];
const siltRail = (left, right) => [
  { t: 'poly', cls: 'sp-fence', points: [[8, 198], [left, 198]] },
  { t: 'poly', cls: 'sp-fence', points: [[right, 198], [352, 198]] },
];
const PACK = '#2b3f4a', HULL = '#4a3a28', TIN = '#4a4640';
const SILT_PLOT = {
  name: 'the Silt',
  props: [
    { kind: 'drone', x: 334, y: 16 }, { kind: 'dish', x: 20, y: 14 }, { kind: 'dish', x: 344, y: 126 }, { kind: 'junction', x: 344, y: 170 },
  ],
  since: 4, // the batch it came in (MAPS)
  look: 'silt', light: '#d9c27a',
  aria: 'Site plan of the Silt at low water, with overwatch on the old pier\'s watch platform',
  perch: [160, 30], hub: [130, 118],
  drone: [[160, 30], [354, 6], [354, 206], [6, 206], [6, 6]],
  shapes: [
    { t: 'rect', cls: 'sp-pier', x: 0, y: 212, w: 360, h: 20 },
    { t: 'rect', cls: 'sp-water', x: 0, y: 233, w: 360, h: 7 },
    { t: 'rect', cls: 'sp-water', x: 240, y: 0, w: 120, h: 100 },
    { t: 'rect', cls: 'sp-jetty', x: 292, y: 0, w: 18, h: 100 },
    { t: 'rect', cls: 'sp-stand', x: 116, y: 8, w: 54, h: 34 },
  ],
  labels: [{ x: 118, y: 52, text: 'WATCH PLATFORM' }, { x: 256, y: 112, text: 'TIMBER BRIDGE' }],
  approaches: [
    {
      id: 'tide-steps', aria: 'the Tide Steps',
      van: [60, 224], in: [[60, 224], [110, 224], [110, 198]], inside: [[110, 198], [110, 156], [160, 156], [130, 118]],
      views: { in: [0, 112, 192, 128], inside: [5, 60, 255, 170] },
      posts: { in: [174, 192], inside: [145, 106] },
      shapes: [
        ...siltRail(96, 124),
        { t: 'rect', cls: 'sp-cover', x: 76, y: 203, w: 26, h: 9, fill: HULL },
        { t: 'rect', cls: 'sp-cover', x: 46, y: 200, w: 14, h: 10, fill: PACK },
      ],
      labels: [{ x: 132, y: 210, text: 'TIDE STEPS' }],
    },
    {
      id: 'mud-road', aria: 'the mud road behind the homes',
      van: [44, 224], in: [[44, 224], [16, 224], [16, 198]], inside: [[16, 198], [16, 156], [160, 156], [130, 118]],
      views: { in: [0, 112, 192, 128], inside: [5, 60, 255, 170] },
      posts: { in: [18, 138], inside: [78, 152] },
      shapes: [
        ...siltRail(8, 26),
        { t: 'rect', cls: 'sp-cover', x: 28, y: 198, w: 18, h: 10, fill: PACK },
      ],
      labels: [{ x: 30, y: 193, text: 'MUD ROAD' }],
    },
    {
      id: 'bridge-foot', aria: 'the foot of the Floating Timber Bridge',
      van: [232, 224], in: [[232, 224], [232, 198], [196, 190]], inside: [[196, 190], [196, 156], [160, 156], [130, 118]],
      views: { in: [120, 112, 192, 128], inside: [29, 60, 255, 170] },
      posts: { in: [214, 184], inside: [176, 151] },
      shapes: [
        ...siltRail(216, 244),
        { t: 'rect', cls: 'sp-cover', x: 242, y: 187, w: 18, h: 16, fill: TIN },
      ],
      labels: [{ x: 246, y: 181, text: 'FERRY HUT' }],
    },
  ],
  // The gap at x 128-160 and the lane at y 148-164 stay open in every layout.
  covers: [
    {
      id: 'stilt-homes', aria: 'homes on stilts',
      shapes: [
        { t: 'rect', cls: 'sp-stable', x: 32, y: 127, w: 42, h: 19 }, { t: 'rect', cls: 'sp-stable', x: 84, y: 127, w: 42, h: 19 }, { t: 'rect', cls: 'sp-stable', x: 163, y: 128, w: 26, h: 18 },
        { t: 'rect', cls: 'sp-stable', x: 30, y: 165, w: 30, h: 18 }, { t: 'rect', cls: 'sp-stable', x: 70, y: 165, w: 28, h: 18 }, { t: 'rect', cls: 'sp-stable', x: 122, y: 165, w: 30, h: 18 }, { t: 'rect', cls: 'sp-stable', x: 161, y: 165, w: 28, h: 18 },
      ],
      labels: [{ x: 60, y: 122, text: 'STILT HOMES' }],
    },
    {
      id: 'boat-repairs', aria: 'boats hauled up for repair',
      shapes: [
        { t: 'rect', cls: 'sp-cover', x: 36, y: 129, w: 36, h: 14, fill: HULL }, { t: 'rect', cls: 'sp-cover', x: 86, y: 129, w: 36, h: 14, fill: HULL }, { t: 'rect', cls: 'sp-cover', x: 168, y: 131, w: 16, h: 12, fill: TIN },
        { t: 'rect', cls: 'sp-cover', x: 44, y: 167, w: 44, h: 14, fill: HULL }, { t: 'rect', cls: 'sp-cover', x: 128, y: 167, w: 24, h: 9, fill: TIN }, { t: 'rect', cls: 'sp-cover', x: 164, y: 167, w: 18, h: 12, fill: TIN },
      ],
      labels: [{ x: 60, y: 122, text: 'BOAT REPAIRS' }],
    },
    {
      id: 'battery-stacks', aria: 'Uncle Po\'s stacks of salvaged batteries',
      shapes: [
        { t: 'row', cls: 'sp-cover', x: 34, y: 129, w: 22, h: 13, step: 34, n: 3, tones: [PACK, PACK, '#3a3344'] }, { t: 'rect', cls: 'sp-cover', x: 166, y: 129, w: 18, h: 14, fill: PACK },
        { t: 'row', cls: 'sp-cover', x: 38, y: 167, w: 26, h: 13, step: 34, n: 2, tones: [PACK, TIN] }, { t: 'row', cls: 'sp-cover', x: 124, y: 167, w: 22, h: 13, step: 36, n: 2, tones: [PACK] },
      ],
      labels: [{ x: 50, y: 122, text: 'UNCLE PO\'S STACKS' }],
    },
  ],
  targets: [
    {
      id: 'pump-house', aria: 'the Pump House', rifle: SILT_RIFLE, jobs: ['above_the_waterline'], also: { heron_walked_off: 5, short_on_the_count: 5 }, name: 'the Pump House',
      point: [60, 70], path: [[130, 118], [110, 96], [60, 70]], view: [0, 10, 180, 120], post: [42, 98],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 20, y: 40, w: 90, h: 70 }, { t: 'rect', cls: 'sp-door', x: 108, y: 90, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 32, y: 52, w: 52, h: 36 },
        { t: 'rect', cls: 'sp-cover', x: 136, y: 84, w: 10, h: 24, fill: TIN }, { t: 'rect', cls: 'sp-cover', x: 120, y: 70, w: 12, h: 10, fill: PACK },
        { t: 'rect', cls: 'sp-desk', x: 48, y: 90, w: 18, h: 8 },
      ],
      labels: [{ x: 34, y: 34, text: 'PUMP HOUSE', hi: true }],
    },
    {
      id: 'survey-pad', aria: 'the port surveyors\' fenced pad', rifle: SILT_RIFLE, jobs: ['before_the_survey'], also: { heron_walked_off: 5, short_on_the_count: 5 }, name: 'the survey pad',
      point: [81, 53], path: [[130, 118], [130, 96], [108, 96], [81, 53]], view: [0, 12, 180, 120], post: [62, 83],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 40, y: 30, w: 68, h: 76 }, { t: 'rect', cls: 'sp-door', x: 106, y: 90, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 59, y: 39, w: 41, h: 33 },
        { t: 'rect', cls: 'sp-desk', x: 48, y: 90, w: 21, h: 8 }, { t: 'rect', cls: 'sp-cover', x: 14, y: 72, w: 20, h: 11, fill: '#6b5a2e' }, { t: 'rect', cls: 'sp-cover', x: 142, y: 82, w: 20, h: 11, fill: '#6b5a2e' },
      ],
      labels: [{ x: 48, y: 22, text: 'SURVEY PAD', hi: true }],
    },
    {
      id: 'battery-shed', also: { above_the_waterline: 5 }, aria: 'Uncle Po\'s battery shed', rifle: SILT_RIFLE, name: 'Uncle Po\'s Yard',
      point: [40, 81], path: [[130, 118], [85, 118], [85, 94], [40, 81]], view: [0, 30, 180, 120], post: [63, 64],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 12, y: 50, w: 78, h: 60 }, { t: 'rect', cls: 'sp-door', x: 79, y: 108, w: 12, h: 5 },
        { t: 'rect', cls: 'sp-room', x: 20, y: 67, w: 38, h: 28 },
        { t: 'rect', cls: 'sp-desk', x: 44, y: 99, w: 30, h: 8 }, { t: 'rect', cls: 'sp-cover', x: 136, y: 76, w: 20, h: 12, fill: PACK },
      ],
      labels: [{ x: 14, y: 44, text: 'UNCLE PO\'S YARD', hi: true }],
    },
    {
      id: 'high-water-kitchen', also: { above_the_waterline: 5, heron_walked_off: 5, short_on_the_count: 5, high_water_full_house: 5 }, aria: 'the High Water Kitchen', rifle: SILT_RIFLE, name: 'the High Water Kitchen',
      point: [58, 66], path: [[130, 118], [112, 94], [58, 66]], view: [0, 10, 180, 120], post: [40, 80],
      shapes: [
        { t: 'rect', cls: 'sp-building', x: 22, y: 36, w: 86, h: 72 }, { t: 'rect', cls: 'sp-door', x: 106, y: 88, w: 5, h: 12 },
        { t: 'rect', cls: 'sp-room', x: 30, y: 44, w: 46, h: 30 },
        { t: 'rect', cls: 'sp-desk', x: 32, y: 91, w: 20, h: 8 }, { t: 'rect', cls: 'sp-desk', x: 64, y: 91, w: 20, h: 8 }, { t: 'rect', cls: 'sp-cover', x: 138, y: 80, w: 18, h: 10, fill: TIN },
      ],
      labels: [{ x: 22, y: 28, text: 'HIGH WATER KITCHEN', hi: true }],
    },
  ],
};

export const PLOTS = { docks: DOCKS, oldTown: OLD_TOWN, nightMarket: NIGHT_MARKET, heights: HEIGHTS, basin: BASIN, silt: SILT_PLOT };

/** A choice of parts as a site, the same shape as a plain site. */
export function assemble(plot, approach, cover, target) {
  const rev = (path) => [...path].reverse();
  return {
    name: target.name ?? plot.name,
    look: plot.look, light: plot.light, paving: plot.paving, texture: plot.texture, glow: plot.glow,
    props: approach.instead ? [...plot.props.filter((p) => !approach.instead.some((q) => q.kind === p.kind)), ...approach.instead] : plot.props,
    ...(plot.grounds && { grounds: plot.grounds }), // where each zone's fight keeps to (data/rooftops.js)
    aria: `${plot.aria}: ${approach.aria}, ${cover.aria}, ${target.aria}`,
    parts: { approach: approach.id, cover: cover.id, target: target.id },
    points: { van: approach.van, perch: plot.perch, target: target.point },
    paths: {
      in: approach.in, inside: approach.inside, target: target.path,
      out: [...rev(target.path), ...rev(approach.inside).slice(1), ...rev(approach.in).slice(1)],
    },
    views: { ...approach.views, target: target.view },
    posts: { ...approach.posts, target: target.post },
    sight: { rifle: target.rifle, drone: plot.drone },
    shapes: [...plot.shapes, ...cover.shapes, ...approach.shapes, ...target.shapes],
    labels: [...approach.labels, ...cover.labels, ...target.labels, ...plot.labels],
  };
}

/** The targets a job can get in a plot: its own if it has one, else the district's usual ones. `also`: a usual target a job can end at too, from that batch on (MAPS). */
export const targetsFor = (plot, templateId, batch = Infinity) => {
  const own = plot.targets.filter((t) => t.jobs?.includes(templateId) || t.also?.[templateId] <= batch);
  return own.length ? own : plot.targets.filter((t) => !t.jobs);
};

const usual = (plot) => assemble(plot, plot.approaches[0], plot.covers[0], targetsFor(plot, null)[0]);

/** Site plans by district key (data/districts.js); `generic` for anywhere without one. A district
 * drawn as parts is here as its first approach, cover and usual target. */
const SILT = {
  name: 'the Pump House landing',
  props: [
    { kind: 'drone', x: 32, y: 99 }, { kind: 'dish', x: 315, y: 50 },
    { kind: 'junction', x: 124, y: 122 }, { kind: 'vending', x: 278, y: 108 },
  ],
  aria: 'Site plan of the Silt: from the Tide Steps across the timber walkway to the Pump House',
  points: { van: [44, 218], perch: [158, 39], target: [285, 68] },
  paths: {
    in: [[44, 218], [104, 218], [104, 176]],
    inside: [[104, 176], [104, 140], [217, 140]],
    target: [[217, 140], [217, 92], [285, 68]],
    out: [[285, 68], [217, 92], [217, 140], [104, 140], [104, 218], [44, 218]],
  },
  views: { in: [6, 120, 180, 120], inside: [60, 66, 225, 150], target: [150, 10, 210, 140] },
  posts: { in: [184, 158], inside: [267, 153], target: [327, 123] },
  sight: { rifle: [[158, 39], [72, 155], [185, 202], [313, 149], [313, 107], [229, 107], [197, 44]], drone: [[158, 39], [7, 10], [7, 228], [352, 228], [352, 10]] },
  shapes: [
    { t: 'rect', cls: 'sp-water', x: 0, y: 0, w: 66, h: 188 },
    { t: 'rect', cls: 'sp-water', x: 123, y: 163, w: 237, h: 77 },
    { t: 'rect', cls: 'sp-water', x: 0, y: 234, w: 123, h: 6 },
    { t: 'rect', cls: 'sp-jetty', x: 7, y: 153, w: 47, h: 17 },
    { t: 'rect', cls: 'sp-pier', x: 91, y: 88, w: 25, h: 137 },
    { t: 'rect', cls: 'sp-pier', x: 105, y: 130, w: 124, h: 20 },
    { t: 'rect', cls: 'sp-building', x: 236, y: 34, w: 102, h: 64 },
    { t: 'rect', cls: 'sp-door', x: 233, y: 80, w: 6, h: 12 },
    { t: 'rect', cls: 'sp-cover', x: 134, y: 107, w: 25, h: 11 },
    { t: 'rect', cls: 'sp-cover', x: 162, y: 145, w: 27, h: 12 },
    { t: 'rect', cls: 'sp-cover', x: 247, y: 111, w: 24, h: 10 },
    { t: 'rect', cls: 'sp-cover', x: 307, y: 135, w: 25, h: 11 },
    { t: 'line', cls: 'sp-perch', x1: 134, y1: 40, x2: 181, y2: 40 },
  ],
  labels: [
    { x: 9, y: 207, text: 'TIDE STEPS' }, { x: 108, y: 128, text: 'WALKWAY' },
    { x: 245, y: 29, text: 'PUMP HOUSE', hi: true }, { x: 124, y: 31, text: 'OVERWATCH' },
  ],
};

/**
 * Each district's palette for the map moods (ui/sitemood.js; drafts/PLAN-map-variety.md phase 2): the
 * night colour the plan is pulled down to in the rain, the district's tint over it, the fog and the
 * water's shimmer. From the lighting mockup (docs/mockups/2026-11-23-map-lighting.mjs): the Docks cold
 * teal, Old Town warm amber; the rest in their own lights.
 */
export const MOOD_LOOK = {
  docks: { night: '#06121f', tint: '#2fb8c8', fog: '#9ad7e6', water: '#57e3ff' },
  oldTown: { night: '#1a0d10', tint: '#f2b544', fog: '#f0c9a0', water: '#f2b544' },
  nightMarket: { night: '#140a1e', tint: '#ff3d5f', fog: '#d9a6ff', water: '#ff5fae' },
  heights: { night: '#061420', tint: '#3de8d8', fog: '#a8e8f0', water: '#3de8d8' },
  basin: { night: '#0f1410', tint: '#f7efc8', fog: '#d8e0c8', water: '#f7efc8' },
  silt: { night: '#0b1210', tint: '#d9c27a', fog: '#b8c4a8', water: '#8fd0b8' }, // brackish night, lamplight on timber, mudflat fog
  generic: { night: '#0a1024', tint: '#3de8d8', fog: '#a6b8d8', water: '#57e3ff' },
};

export const SITES = { generic: GENERIC, docks: usual(DOCKS), oldTown: usual(OLD_TOWN), nightMarket: usual(NIGHT_MARKET), heights: usual(HEIGHTS), basin: usual(BASIN), silt: SILT };

const layouts = (key, plot) => plot.approaches.flatMap((a) => plot.covers.flatMap((c) => plot.targets.map((t) => ({ key, variant: `${a.id}+${c.id}+${t.id}`, site: assemble(plot, a, c, t) }))));
/** Every site there can be, for the tests and the preview: [{ key, variant, site }], every combination of parts. A rooftop's key is its jobs' district.
 *  Job maps only: a hall's plot and the Nines' yard (data/nines.js) are fight maps, with no target to reach, and have tests of their own. */
export const allSites = () => [...Object.entries(SITES).flatMap(([key, base]) => (PLOTS[key] ? layouts(key, PLOTS[key]) : [{ key, variant: 'base', site: base }])),
  ...ROOFTOPS.flatMap((p) => layouts('oldTown', p))];

const hash = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const stir = (h) => { let v = Math.imul(h ^ (h >>> 16), 0x85ebca6b); v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35); return (v ^ (v >>> 16)) >>> 0; };

/**
 * Work offered since 2026-12-25 says so in its id (`MAPS`: job-12b, a journey's fight x3b-2), so new map parts never move the map of a job
 * or a journey a save already holds. A later batch of parts takes the next letter, and `added` says which batch a part came in:
 * b is batch 2 (2026-12-25), c is batch 3 (2026-12-26, the Docks). An id sees its own batch and every one before it.
 * d is batch 4 (2026-12-28, the Silt drawn as parts: `since` on its plot, so older work there keeps the one map it had; only Silt work says d, `mapsFor`);
 * e is batch 5 (2026-12-28, more places for a Silt job to end: `also` on a target).
 * The Night Market says d too since 2026-12-30: its arcade and its clinic are batch 4, and work there from then on has a dressing of its own (`dress`).
 */
export const MAPS = 'c';
/** The letter for work in a district: its own plot's batch where that is newer, so no other district's ids (nor the rolls seeded by them) change. */
export const mapsFor = (district, { lead = false } = {}) => {
  const plot = PLOTS[district], late = [plot?.since ?? 1, ...[...(plot?.approaches ?? []), ...(plot?.covers ?? []), ...(plot?.targets ?? [])].map((p) => p.added ?? 1), ...(lead ? [] : (plot?.targets ?? []).flatMap((t) => Object.values(t.also ?? {})))]; // a story's first job (lead) ends where its story says
  return String.fromCharCode(96 + Math.max(MAPS.charCodeAt(0) - 96, ...late));
};
const NEW_MAPS = /^(?:job-\d+|x\d+)([b-e])(?=[-:]|$)/;
const batchOf = (jobId) => { const m = NEW_MAPS.exec(String(jobId)); return m ? m[1].charCodeAt(0) - 96 : 1; };

/**
 * The site for a job: in a district drawn as parts, an approach, a cover and a target picked from
 * the job's id (the job's own target if it has one), so the same job always shows the same place
 * and two offers of the same work can differ. Nothing is stored: the id is the seed. Anywhere else,
 * the district's site or the generic one. A job fought on the roofs (data/rooftops.js) gets them instead of the district's plot.
 */
export function pickSite(district, jobId = '', templateId = null, build = null, placeKind = null) {
  if (String(templateId).startsWith('raid:')) { // a raid is fought in the hall itself, with what's built there (data/hallBuild.js)
    const hall = HALLS[String(templateId).slice(5)] ?? HALL;
    if (!build?.length) return hall;
    // A compound's parts held (their walls and gate) and the way the raid came in (core/hallbuild.js floorPieces).
    const way = build.find((b) => b.piece === 'way');
    const parts = build.filter((b) => b.piece === 'part').flatMap((b) => hall.parts?.find((x) => x.id === b.id)?.shapes ?? []);
    return { ...hall, ...(way && hall.ways?.[way.id]), shapes: [...hall.shapes, ...parts, ...buildShapes(build)] };
  }
  if (String(templateId).startsWith('exp:') && String(templateId).endsWith(':nines')) return NINES_YARD; // a journey's big fight in the Nines (core/expeditions.js)
  if (String(templateId).startsWith('exp:') && String(templateId).endsWith(':luckyTide')) return TIDE_DECK; // and aboard the Lucky Tide
  if (placeKind != null) return placeSite(placeKind, jobId, district);
  const roof = ROOFTOPS.find((p) => p.jobs.includes(templateId)), plot = roof ?? PLOTS[district];
  if (!plot || (plot.since ?? 1) > batchOf(jobId)) return SITES[district] ?? SITES.generic;
  // The hash's low bits move together from one salt to the next, so some of a street's layouts never come up (their maps are as they are);
  // the roofs stir it once more first, and every layout does.
  // So do a journey's fights (2026-12-24, core/expeditions.js planFights: ids like x3-2), or a street would have two maps for five fights.
  // A journey also goes to every place in the district, the ones kept for single jobs too.
  const road = String(templateId).startsWith('exp:') && String(jobId).includes('-');
  // Everything offered since the 2026-12-25 maps is stirred too, and it sees the parts added up to its own batch (`added`): work already on offer keeps its place.
  const batch = batchOf(jobId), stirred = roof || road || batch > 1;
  const pick = (all, salt) => { const h = hash(`${jobId}:${salt}`), list = all.filter((p) => (p.added ?? 1) <= batch); return list[(stirred ? stir(h) : h) % list.length]; };
  const site = assemble(plot, pick(plot.approaches, 'a'), pick(plot.covers, 'c'), pick(road ? plot.targets : targetsFor(plot, templateId, batch), 't'));
  return plot.since || (plot === NIGHT_MARKET && batch >= 4) ? { ...site, dress: 1 + (stir(hash(`${jobId}:dress`)) % 9973) } : site; // the Silt's pictures differ from job to job too (ui/tiltSilt.js), and the Night Market's newer ones
}
