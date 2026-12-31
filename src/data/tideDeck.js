// The Lucky Tide's open deck (2026-12-31, drafts/PLAN-the-lucky-tide.md part 2): where a journey aboard has its big fight with the wreckers. A plot like
// the Nines' yard (data/nines.js): one map, the same every time, at anchor in the Silt with the city's lights across the water.
//
// `DECK_COVER` is the cover, each a footprint: the rules read it as `sp-cover`, the flat map draws it in its own colour and ui/tiltTide.js draws each
// piece as itself. x, y, w, h on the usual 360 x 240 map.
const piece = (id, x, y, w, h, fill) => ({ id, x, y, w, h, fill });
export const DECK_COVER = [
  piece('container', 34, 90, 54, 16, '#a8432c'), piece('winch', 104, 122, 28, 11, '#2f6f73'), piece('crates', 62, 152, 16, 11, '#5d4138'), piece('vents', 122, 178, 24, 9, '#c4562c'), piece('table', 56, 198, 20, 11, '#3a8a5a'), piece('barrels', 98, 208, 18, 9, '#7a2a2a'),
  piece('hatch', 156, 134, 50, 18, '#5a4a3a'), piece('derrick', 172, 94, 18, 11, '#d99a2e'), piece('sacks', 166, 204, 18, 9, '#8a7f62'),
  piece('boat', 238, 100, 52, 13, '#d8dde2'), piece('chain', 226, 176, 26, 10, '#6b4a3a'), piece('capstan', 276, 144, 18, 11, '#59616f'), piece('plates', 306, 122, 28, 10, '#7a4a34'), piece('generator', 290, 194, 28, 11, '#c9a227'), piece('crates', 236, 212, 16, 11, '#5d4138'),
];
const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });

/** `inside` and `fight` as the Nines' yard has them. The crew comes up the stairs on the left; the wreckers come over the bow or up their ladder on the far side. */
export const TIDE_DECK = {
  name: 'the open deck of the Lucky Tide',
  aria: 'Site plan of the Lucky Tide’s open deck: the ship’s rail and the water along the far side, a cargo hatch and a small crane in the middle, a container and crates for cover, stairs on the left and the bow on the right',
  look: 'tide', light: '#3de8d8', inside: true,
  points: { van: [22, 188], perch: [340, 78], target: [120, 160] },
  paths: { in: [[22, 188], [42, 180]], inside: [[42, 180], [120, 160]], target: [[120, 160], [120, 160]], out: [[120, 160], [22, 188]] },
  posts: { in: [262, 134], inside: [262, 134], target: [262, 134] },
  views: { in: [0, 0, 360, 240], inside: [0, 0, 360, 240], target: [0, 0, 360, 240] },
  sight: { rifle: [[340, 78], [40, 80], [40, 220]], drone: [[340, 78], [40, 80], [40, 220]] },
  shapes: [ // `sp-deck` has no style of its own: each takes the colour it is given
    rect('sp-deck', 0, 0, 360, 240, '#0b1a26'), // the water
    ...[[20, 12, 60], [120, 24, 44], [210, 10, 70], [300, 28, 40], [60, 38, 36], [250, 42, 50]].map(([x, y, w]) => rect('sp-deck', x, y, w, 1.4, '#1f4a5c')),
    rect('sp-deck', 8, 56, 344, 176, '#6a2c22'), rect('sp-deck', 10, 62, 340, 166, '#3a2f2a'), // the hull's edge, then the planks
    ...Array.from({ length: 13 }, (_, i) => rect('sp-deck', 10, 74 + i * 12, 340, 0.8, '#2a211e')),
    rect('sp-deck', 10, 59, 246, 2, '#b8c4cc'), rect('sp-deck', 282, 59, 68, 2, '#b8c4cc'), // the rail, with the ladder's gap in it
    rect('sp-alley', 257, 50, 24, 12), rect('sp-alley', 346, 142, 14, 36),
    { t: 'row', cls: 'sp-step', x: 0, y: 170, w: 10, h: 3, step: 6, n: 5, axis: 'y' },
    ...DECK_COVER.map((q) => rect('sp-cover', q.x, q.y, q.w, q.h, q.fill)),
  ],
  rooms: [], furniture: [],
  fight: { ground: { x: 10, y: 62, w: 340, h: 166 }, hold: { x: 96, y: 92, w: 176, h: 112 }, lit: true, entrances: [[352, 160], [269, 74]] },
  labels: [{ x: 160, y: 164, text: 'CARGO HATCH' }, { x: 14, y: 166, text: 'STAIRS' }, { x: 326, y: 139, text: 'BOW' }],
};
