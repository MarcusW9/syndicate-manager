// The Nines (2026-12-27, drafts/PLAN-the-nines.md step 1): Old Town's walled block, somewhere a journey can go besides the five districts.
// Its big fight is always in the workshops' yard at the foot of the light well. A plot like a hall's: one map, the same every time.
//
// `YARD` is the cover, what the shops leave outside, each a footprint. The rules read it as `sp-cover`; the flat map draws it in its own colour
// and ui/tiltNines.js draws each piece as itself. x, y, w, h on the usual 360 x 240 map.
const piece = (id, x, y, w, h, fill) => ({ id, x, y, w, h, fill });
export const YARD = [
  piece('sewing', 70, 150, 34, 11, '#5b4a2e'), piece('crates', 98, 196, 16, 11, '#5d4138'), piece('barrels', 44, 128, 18, 9, '#7a2a2a'), piece('cart', 118, 122, 28, 11, '#8b95a6'), piece('sacks', 58, 208, 18, 9, '#8a7f62'), piece('stoolTable', 138, 172, 18, 12, '#2f6152'),
  piece('shrine', 168, 128, 34, 15, '#8a2430'),
  piece('lathe', 236, 112, 32, 11, '#2f6152'), piece('ducks', 250, 170, 34, 11, '#4a5566'), piece('crates', 214, 198, 16, 11, '#5d4138'), piece('tanks', 300, 96, 26, 10, '#1f78b0'), piece('fridges', 304, 196, 18, 10, '#8b9aab'), piece('noodleBench', 296, 146, 28, 10, '#8a6a44'), piece('scooter', 214, 150, 18, 8, '#2f4f9a'),
];
/** The shop fronts along the far wall: [x, width, sign, its light, its wall]. The gap between the fifth and the sixth is the north door. */
export const SHOPS = [[12, 46, '麵', '#ff8a4a', '#6a3a26'], [62, 44, '牙科', '#7df0e0', '#2f5a5c'], [110, 46, '五金', '#ffb454', '#54432f'], [160, 46, '玩具', '#ff8ad0', '#5a3a56'], [210, 40, '修理', '#3de8d8', '#2c4860'], [274, 40, '印刷', '#ffd34a', '#4c4630'], [318, 32, '洗衣', '#8fe0ff', '#38505e']];
const GROUND = { x: 10, y: 62, w: 340, h: 166 };
const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });

/** `inside` and `fight`, as a tower floor has them (core/towerfloor.js): `hold` is what the camera keeps to
 *  besides whoever is in the fight, and `lit` leaves out the dark a floor has round it. The enemies come in by the alley or by the north door. */
export const NINES_YARD = {
  name: 'the workshops\' yard in the Nines',
  aria: 'Site plan of the workshops\' yard in the Nines: shop fronts along the far wall, a shrine in the middle, benches and crates for cover, stairs on the left and an alley on the right',
  look: 'nines', light: '#ffb454', inside: true,
  points: { van: [22, 196], perch: [340, 76], target: [112, 178] },
  paths: { in: [[22, 196], [40, 186]], inside: [[40, 186], [112, 178]], target: [[112, 178], [112, 178]], out: [[112, 178], [22, 196]] },
  posts: { in: [258, 138], inside: [258, 138], target: [258, 138] },
  views: { in: [0, 0, 360, 240], inside: [0, 0, 360, 240], target: [0, 0, 360, 240] },
  sight: { rifle: [[340, 76], [40, 80], [40, 220]], drone: [[340, 76], [40, 80], [40, 220]] },
  shapes: [
    rect('sp-yard', 8, 62, 344, 170, '#1c1e24'),
    rect('sp-ninesfloor', 8, 62, 344, 170, '#23262f'),
    ...SHOPS.flatMap(([x, w, , light, wall]) => [rect('sp-block', x, 34, w, 28), rect('sp-shop', x, 34, w, 28, wall), // the sign, the lit counter and its light on the ground
      rect('sp-shop', x + 5, 38, w - 10, 6, light), rect('sp-shop', x + 3, 52, w - 6, 8, `${light}88`), rect('sp-shop', x + 2, 62, w - 4, 16, `${light}26`)]),
    rect('sp-alley', 251, 34, 22, 28), rect('sp-alley', 346, 142, 14, 36),
    { t: 'row', cls: 'sp-step', x: 0, y: 178, w: 10, h: 3, step: 6, n: 5, axis: 'y' },
    ...YARD.map((q) => rect('sp-cover', q.x, q.y, q.w, q.h, q.fill)),
  ],
  rooms: [], furniture: [],
  fight: { ground: GROUND, hold: { x: 96, y: 92, w: 176, h: 112 }, lit: true, entrances: [[352, 160], [262, 74]] },
  labels: [{ x: 172, y: 154, text: 'SHRINE' }, { x: 14, y: 174, text: 'STAIRS' }, { x: 320, y: 139, text: 'ALLEY' }],
};
