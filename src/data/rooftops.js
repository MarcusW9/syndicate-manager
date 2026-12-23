// Rooftop maps (2026-12-23; the owner on the new fight look: "rooftop sort of maps", and on the concept in docs/mockups/2026-12-23-rooftop-maps/:
// "Yes build"). Two roofs with a drop between them. The crew come up onto one and cross to the other, by the planks or by the pipe bridge
// further back, and the target is in a hut there. A plot like the districts' own (data/sites.js PLOTS): a way in, a cover layout and a target.
//
// `jobs`: the jobs fought up here, always: those whose own text is on a roof. Any other job keeps its district's streets.
//
// `grounds`: the part of the map each zone's fight keeps to: { x, y, w, h }, `ways` (where more enemies come in) and `van` (where the crew get
// out to the van from there; without one, the map's own). A fight is on one roof, so nobody is ever moved, or drawn, across the drop
// (core/fightspots.js, core/fightmap.js). The drop is solid to the rules (`sp-drop`); there is no rule for falling, and nobody can.

/** What a piece of cover is, by its tone (as the Docks' containers): water tanks, air-con units, a skylight, a planter, crates. */
export const ROOF_TONES = { tanks: '#2f5f6d', vents: '#4a5566', glass: '#8a7440', beds: '#2b4a3a', crates: '#5b4a2e' };
const T = ROOF_TONES;
const cover = (kind, x, y, w, h) => ({ t: 'rect', cls: 'sp-cover', x, y, w, h, fill: T[kind] });
const rect = (cls, x, y, w, h) => ({ t: 'rect', cls, x, y, w, h });
/** The top of a fixed ladder over the roof's edge. */
const ladder = (x, y) => ({ t: 'row', cls: 'sp-step', x: x - 5, y, w: 10, h: 1.5, step: 4, n: 2, axis: 'y' });

const NEAR = { x: 6, y: 8, w: 154, h: 224 }, FAR = { x: 210, y: 8, w: 144, h: 224 };
const OVER = { ...FAR, van: [222, 222], ways: [[354, 150], [346, 10]] };
const TARGET = { point: [296, 46], path: [[236, 138], [262, 138], [262, 100], [296, 100], [296, 46]], view: [150, 10, 204, 136], post: [240, 58], rifle: [[44, 32], [10, 226], [350, 226], [350, 112], [204, 62]] };

export const ROOFTOP = {
  name: 'the roofs of Old Town',
  aria: 'Site plan of two roofs in Old Town with a drop between them',
  jobs: ['eviction', 'before_the_fault'],
  look: 'rooftop', light: '#f2b544', paving: true,
  props: [{ kind: 'dish', x: 92, y: 24 }, { kind: 'drone', x: 116, y: 34 }, { kind: 'cables', points: [[150, 26], [186, 36], [222, 26]] }, { kind: 'junction', x: 148, y: 82 }, { kind: 'vent', x: 338, y: 216 }],
  glow: [{ points: [[262, 66], [330, 66], [344, 100], [250, 100]], color: '#f2b544', op: 0.08 }, { points: [[14, 188], [44, 188], [56, 214], [8, 214]], color: '#3de8d8', op: 0.08 }],
  perch: [44, 32], hub: [236, 138],
  drone: [[44, 32], [8, 10], [8, 230], [352, 230], [352, 10]],
  grounds: { in: { ...NEAR, ways: [[156, 138], [140, 10]] }, inside: OVER, target: OVER },
  shapes: [
    rect('sp-roof', 0, 0, 168, 240), rect('sp-roof', 204, 0, 156, 240),
    rect('sp-drop', 168, 0, 36, 58), rect('sp-drop', 168, 68, 36, 61), rect('sp-drop', 168, 147, 36, 93),
    rect('sp-planks', 164, 129, 44, 18), rect('sp-pipes', 164, 58, 44, 10),
    rect('sp-block', 12, 14, 62, 36), // the tank room: the overwatch is on top of it
    ladder(140, 2), ladder(346, 2), ladder(222, 233),
  ],
  labels: [{ x: 18, y: 28, text: 'TANK ROOM' }, { x: 170, y: 160, text: 'PLANKS' }],
  approaches: [
    {
      id: 'stairs', aria: 'up the stairs and over the planks',
      van: [30, 196], in: [[30, 196], [64, 196], [64, 168]], inside: [[64, 168], [64, 138], [236, 138]],
      views: { in: [0, 84, 216, 144], inside: [48, 40, 300, 200] }, posts: { in: [128, 94], inside: [320, 96] },
      shapes: [rect('sp-house', 14, 168, 30, 20)], labels: [{ x: 10, y: 214, text: 'STAIRS TO THE VAN' }],
    },
    {
      id: 'ladder', aria: 'up a fire ladder and over the pipe bridge',
      van: [24, 222], in: [[24, 222], [24, 112], [52, 112]], inside: [[52, 112], [52, 63], [214, 63], [214, 138], [236, 138]],
      views: { in: [0, 84, 225, 150], inside: [30, 20, 318, 212] }, posts: { in: [134, 162], inside: [320, 188] },
      shapes: [ladder(24, 233)], labels: [{ x: 36, y: 230, text: 'LADDER TO THE VAN' }],
    },
  ],
  covers: [
    {
      id: 'tanks', aria: 'water tanks and air-con units',
      shapes: [
        cover('tanks', 74, 100, 45, 12), cover('vents', 76, 150, 26, 9), cover('crates', 40, 148, 14, 10), cover('beds', 98, 80, 20, 8), cover('vents', 136, 112, 13, 9),
        cover('beds', 98, 182, 20, 8), cover('tanks', 122, 188, 30, 12),
        cover('vents', 228, 154, 26, 9), cover('beds', 226, 106, 20, 8), cover('tanks', 316, 114, 30, 12), cover('glass', 272, 152, 34, 18), cover('vents', 226, 78, 13, 9),
        cover('crates', 244, 28, 12, 10), cover('beds', 326, 158, 20, 8), cover('tanks', 250, 196, 30, 12), cover('vents', 330, 78, 13, 9),
      ],
      labels: [],
    },
    {
      id: 'gardens', aria: 'planters and a skylight, washing on a line',
      shapes: [
        { t: 'poly', cls: 'sp-laundry', points: [[74, 120], [108, 126], [148, 118]] },
        cover('glass', 88, 88, 34, 18), cover('beds', 78, 148, 20, 8), cover('beds', 36, 142, 20, 8), cover('vents', 106, 158, 26, 9), cover('crates', 138, 104, 14, 10),
        cover('beds', 84, 186, 20, 8), cover('tanks', 120, 196, 30, 12), cover('vents', 72, 74, 13, 9),
        cover('beds', 226, 152, 20, 8), cover('tanks', 236, 170, 30, 12), cover('vents', 228, 104, 26, 9), cover('glass', 304, 112, 34, 18), cover('beds', 220, 82, 20, 8),
        cover('crates', 242, 30, 14, 10), cover('vents', 280, 160, 26, 9), cover('beds', 318, 160, 20, 8), cover('crates', 290, 194, 14, 10), cover('vents', 334, 80, 13, 9),
      ],
      labels: [],
    },
  ],
  targets: [
    {
      id: 'radio', jobs: ['eviction'], aria: 'the radio shack on Block 9', ...TARGET,
      shapes: [rect('sp-building', 262, 18, 66, 48), rect('sp-room', 268, 24, 40, 20), rect('sp-door', 289, 64, 14, 4), { t: 'rect', cls: 'sp-desk', x: 312, y: 26, w: 10, h: 18 }],
      labels: [{ x: 264, y: 15, text: 'RADIO SHACK', hi: true }],
    },
    {
      id: 'flats', jobs: ['before_the_fault'], aria: 'the flats built on the roof', ...TARGET,
      shapes: [rect('sp-building', 262, 18, 66, 48), rect('sp-room', 268, 24, 24, 20), rect('sp-door', 289, 64, 14, 4), { t: 'row', cls: 'sp-cot', x: 308, y: 26, w: 14, h: 6, step: 12, n: 2, axis: 'y' }],
      labels: [{ x: 264, y: 15, text: 'ROOF FLATS', hi: true }],
    },
  ],
};
export const ROOFTOPS = [ROOFTOP];
