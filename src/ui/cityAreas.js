// Lantern Bay's ground plan, for City › Map (ui/citymap.js draws the taps, labels and crews; ui/cityModel.js the picture).
// North is up; about one unit is one CSS pixel on a 360px phone.
//
// ADDING AN AREA is one entry in AREAS. Everything else follows from it: the map's size and shape on screen, the sea and
// mainland round it, what it is built of, its tap target, its zoom and its label (tests/cityareas.test.js checks the entry).
//   pts       its outline, corners in order. Neighbours share corners. It must not overlap another area.
//   plate     where its label sits, inside the outline.
//   style     what it is built of: a key of STYLES (a new area can reuse one).
//   tint      its light when no gang holds it (else the gang's colour, ui/city.js turfHex).
//   mainland  true for one on the south shore: the unnamed mainland is drawn round these.
//   clear     (optional) places the buildings leave free, for a landmark: { at: [x, y], r: [rx, ry] }, round or `box: true`.
//   A landmark of its own is optional too: LANDMARKS in ui/cityModel.js, by the same key.
// Room to grow: a phone fits the map to its WIDTH, so new areas in the open water north or south of the island, or further
// south on the mainland, only make the map taller. One past x 0-362 makes everything smaller on a phone.
// The rest of a new district is not the map's: its name (config/names.js), its card (data/city.js), its work (data/districts.js).

export const AREAS = {
  ironPeak: { style: 'estates', tint: '#8a93a6', plate: [184, 50], pts: [[128, 30], [170, 14], [222, 20], [244, 46], [232, 74], [186, 84], [140, 72], [116, 52]] },
  heights: { style: 'glass', tint: '#3de8d8', plate: [288, 120], clear: [{ at: [280, 89], r: [13, 11], box: true }],
    pts: [[244, 46], [290, 50], [326, 78], [332, 116], [310, 140], [258, 138], [236, 112], [232, 74]] },
  basin: { style: 'flats', tint: '#ff9a3d', plate: [170, 113], clear: [{ at: [170, 113], r: [45, 25] }, { at: [171, 139], r: [25, 9], box: true }],
    pts: [[116, 52], [140, 72], [186, 84], [232, 74], [236, 112], [216, 146], [158, 152], [112, 138], [92, 104]] },
  oldTown: { style: 'tenements', tint: '#f2d541', plate: [100, 172], clear: [{ at: [70, 203], r: [9, 8], box: true }],
    pts: [[92, 104], [112, 138], [158, 152], [174, 186], [160, 222], [112, 232], [62, 218], [36, 180], [48, 132]] },
  nightMarket: { style: 'market', tint: '#b48cff', plate: [244, 170], clear: [{ at: [212, 194], r: [30, 9], box: true }, { at: [268, 200], r: [30, 9], box: true }],
    pts: [[158, 152], [216, 146], [236, 112], [258, 138], [310, 140], [322, 172], [300, 212], [244, 228], [196, 232], [160, 222], [174, 186]] },
  amberReach: { style: 'exchange', tint: '#c98a4a', plate: [204, 279], clear: [{ at: [190, 267], r: [11, 11] }],
    pts: [[162, 264], [204, 252], [244, 260], [250, 284], [212, 302], [168, 292]] },
  docks: { style: 'yards', tint: '#ff3d5f', plate: [102, 366], mainland: true, clear: [{ at: [104, 308], r: [110, 18], box: true }],
    pts: [[4, 318], [34, 314], [34, 296], [52, 296], [52, 314], [92, 315], [92, 292], [112, 292], [112, 316], [150, 317], [150, 300], [168, 300], [168, 318], [204, 322], [214, 338], [210, 404], [4, 404]] },
  silt: { style: 'stilts', tint: '#7f9a86', plate: [288, 366], mainland: true,
    pts: [[214, 338], [236, 326], [268, 331], [300, 322], [330, 329], [358, 324], [358, 404], [210, 404]] },
};

/** The maglev, from the Night Market through the Amber Reach to the Docks (drawn, never moving). */
export const RAIL = [[268, 206], [214, 262], [186, 285], [150, 330]];

/**
 * What an area is built of. ang: the street grid's turn; cell: a block, gap: a street, cut: how a block divides into lots;
 * h: heights; roofs, win(dows), ground and road are colours. `trim` picks the roof's details in ui/cityModel.js.
 */
export const STYLES = {
  tenements: { trim: 'clutter', ang: -0.16, cell: [21, 15], gap: 3.2, cut: [3, 2], h: [5, 11], roofs: ['#7a6040', '#8a7046', '#5f5a48', '#8a5a44', '#5c6650'], win: ['#f2c14e', '#ffd98a', '#5fc9b8'], ground: '#2f2a22', road: '#17161a' },
  market: { trim: 'awnings', ang: 0.1, cell: [24, 15], gap: 3.4, cut: [3, 2], h: [4, 9], roofs: ['#54427a', '#64468a', '#3f467a', '#7a4478', '#4a3a66'], win: ['#ff7ab0', '#b48cff', '#f2c14e', '#5fe0d0'], ground: '#2c2438', road: '#17131f' },
  glass: { trim: 'glass', ang: 0.05, cell: [11.5, 10.5], gap: 3.6, cut: [1, 1], h: [9, 24], roofs: ['#2c6a74', '#23575f', '#38808a', '#2a5f70'], win: ['#7ff0e4', '#c8fff8', '#4fb8c8'], ground: '#1a3238', road: '#0f1c22' },
  flats: { trim: 'clutter', ang: -0.08, cell: [8.5, 7.5], gap: 2.2, cut: [1, 1], h: [6, 13], roofs: ['#7a5a42', '#6a4c3e', '#8a6a48', '#5c4a44'], win: ['#ffb45e', '#ffe0a0', '#5fc9b8'], ground: '#33291f', road: '#1b1614' },
  yards: { trim: 'containers', ang: 0, cell: [27, 15], gap: 3.4, cut: [4, 5], h: [2.4, 5.5], roofs: ['#b5473f', '#2f7796', '#c98e34', '#4e8262', '#8d929d', '#7d3b52'], win: ['#ffb45e'], ground: '#34333a', road: '#1a1b20' },
  exchange: { trim: 'clutter', ang: 0.1, cell: [13, 11], gap: 2.6, cut: [1, 1], h: [5, 10], roofs: ['#8a6a3a', '#7a5c3a', '#96784a'], win: ['#ffcf7a'], ground: '#332c20', road: '#1a1712' },
  stilts: { trim: 'huts', ang: 0.22, cell: [16, 13], gap: 5, cut: [2, 2], h: [2, 4], roofs: ['#6a6048', '#5a6054', '#76644a', '#4c5a5c'], win: ['#ffcf7a'], ground: '#2b2c26', road: '#1b2022' },
  estates: { trim: 'villas', ang: -0.1, cell: [14, 10], gap: 8, cut: [1, 1], h: [4, 6], roofs: ['#8a8474', '#767a74', '#94886e'], win: ['#ffe0a0'], ground: '#24382e', road: '#17241e' },
  // The unnamed mainland behind the south shore: always dark.
  beyond: { trim: 'clutter', ang: 0, cell: [23, 16], gap: 4, cut: [2, 2], h: [3, 7], roofs: ['#2a3040', '#262b3a', '#303648'], win: ['#4a5468'], ground: '#161b28', road: '#10141f' },
};

const span = (list, i) => { const v = list.flatMap((a) => a.pts.map((p) => p[i])); return [Math.min(...v), Math.max(...v)]; };
/** The box round a set of areas: { x0, x1, y0, y1 }. */
export function boundsOf(areas) { const l = Object.values(areas), [x0, x1] = span(l, 0), [y0, y1] = span(l, 1); return { x0, x1, y0, y1 }; }
/** The whole city with a little water round it, [x, y, width, height]; the room at the top is for the towers. */
export function wholeView(areas = AREAS) { const b = boundsOf(areas); return [b.x0 - 2, b.y0 - 22, b.x1 - b.x0 + 4, b.y1 - b.y0 + 24]; }

/** Is (x, y) inside the outline? */
export function inside([x, y], P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
}
/** How far a point is from the outline. */
export function edgeDist([x, y], P) {
  let m = Infinity;
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); });
  return m;
}
