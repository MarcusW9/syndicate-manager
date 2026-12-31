// The picture on City › Map: Lantern Bay as a tilted model, walls and lit windows showing (the owner's pick of three,
// 2026-12-27, docs/mockups/2026-12-27-city-map/). ui/cityAreas.js says where everything is and what it is built of; this
// file paints it on a canvas, once (again only when an area opens or the map's box changes shape), and puts it under the
// taps, labels and crews that ui/citymap.js draws. A picked area is painted by itself on a second canvas and lifted out
// of the darkened city. Without a canvas the flat map (ui/citymap.js) shows as before.
//
// The buildings come from the area's outline and style, seeded by its key: the same every time, and adding an area
// changes no other area's. LANDMARKS are optional extras by key.

import { mix } from './art.js';
import { hashRng } from '../core/rng.js';
import { AREAS, STYLES, RAIL, boundsOf, wholeView, inside, edgeDist } from './cityAreas.js';

const rgba = (c, a) => `rgba(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(',')},${a})`;
const lockTone = (c) => mix(c, '#262d3c', 0.62);
const toneOf = (dark) => (dark ? lockTone : (c) => c);
/** The outline round a set of points. */
const hull = (pts) => { pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (L) => { const h = []; for (const p of L) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; }; return [...half(pts), ...half([...pts].reverse())]; };

// --- the plan: what stands where --------------------------------------------------------------------------------

const taken = (p, c) => { const u = (p[0] - c.at[0]) / c.r[0], v = (p[1] - c.at[1]) / c.r[1]; return c.box ? Math.abs(u) < 1 && Math.abs(v) < 1 : u * u + v * v < 1; };

/** An area's buildings, back to front: [{ q: its four corners, h, roof, win, k: 0-1 its own number, store }]. */
export function buildingsOf(key, area) {
  const L = STYLES[area.style], P = area.pts, r = hashRng('city', key), out = [];
  const { x0, x1, y0, y1 } = boundsOf([area]), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 20;
  const c = Math.cos(L.ang), s = Math.sin(L.ang), at = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  const free = (q) => q.every((p) => inside(p, P) && edgeDist(p, P) > 1.8 && !(area.clear ?? []).some((z) => taken(p, z)) && !(area.avoid ?? []).some((A) => inside(p, A)));
  const yards = L.trim === 'containers', huts = L.trim === 'huts';
  for (let v = -R; v < R; v += L.cell[1] + L.gap) for (let u = -R; u < R; u += L.cell[0] + L.gap) {
    if (Math.abs(u) > R || !boxNear(at(u + L.cell[0] / 2, v + L.cell[1] / 2), x0, x1, y0, y1, 24)) continue;
    const store = yards && r() < 0.24; // a warehouse in place of a container stack
    if (yards && !store && r() < 0.1) continue;
    const [n, m] = store ? [1, 1] : L.cut, w = L.cell[0] / n, d = L.cell[1] / m, g = yards ? 0.35 : n * m > 1 ? 0.6 : 0;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      if (huts && r() < 0.35) continue;
      if (yards && !store && r() < 0.14) continue;
      const jig = huts ? r() * 2 : 0, a = u + i * w + g + jig, b = v + j * d + g + jig, a1 = u + (i + 1) * w - g, b1 = v + (j + 1) * d - g;
      const q = [at(a, b), at(a1, b), at(a1, b1), at(a, b1)];
      if (!free(q)) continue;
      out.push({ q, h: store ? 6 : L.h[0] + r() * (L.h[1] - L.h[0]), roof: store ? '#5c5f6c' : L.roofs[Math.floor(r() * L.roofs.length)], win: L.win[Math.floor(r() * L.win.length)], k: r(), store });
    }
  }
  return out.sort((a, b) => foot(a) - foot(b));
}
const boxNear = ([x, y], x0, x1, y0, y1, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
const foot = (b) => Math.max(...b.q.map((p) => p[1]));

/** The unnamed mainland behind the south shore, from one side of the picture to the other. */
export function mainland(areas, W) {
  const south = Object.values(areas).filter((a) => a.mainland);
  if (!south.length) return null;
  const { x0, x1, y1 } = boundsOf(south);
  const shore = (x) => Math.min(...south.flatMap((a) => a.pts).filter((p) => Math.abs(p[0] - x) < 1).map((p) => p[1])) + 3;
  const inner = Math.max(shore(x0), shore(x1)) + 24, bottom = Math.max(W.y + W.h, y1) + 10;
  return [[W.x - 10, shore(x0)], [x0, shore(x0)], [x0 + 3, inner], [x1 - 3, inner], [x1, shore(x1)], [W.x + W.w + 10, shore(x1)], [W.x + W.w + 10, bottom], [W.x - 10, bottom]];
}

// --- the painter ------------------------------------------------------------------------------------------------

const trace = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const fill = (g, P, c) => { trace(g, P); g.fillStyle = c; g.fill(); };
const line = (g, P, c, w) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const oval = (g, x, y, rx, ry, c, w) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (w) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } else { g.fillStyle = c; g.fill(); } };
const glow = (g, x, y, r, c, a) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, rgba(c, a)); G.addColorStop(1, rgba(c, 0)); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** One building: its shadow, the walls that face us with their lit windows, then its roof. Locked areas are drawn dark. */
function building(g, trim, b, dark) {
  const { q, k } = b, h = b.h, tone = dark ? lockTone : (c) => c;
  const roof = tone(b.roof), lite = mix(roof, '#ffe2a8', dark ? 0.12 : 0.42), shade = mix(roof, '#1b2340', 0.5);
  const up = h * (trim === 'glass' ? 1.25 : 1.1), top = q.map(([x, y]) => [x, y - up]);
  {
    fill(g, hull([...q, ...q.map(([x, y]) => [x - h * 0.5, y + 0.8])]), rgba('#080b18', 0.6));
    for (let i = 0; i < 4; i++) {
      const a = q[i], c = q[(i + 1) % 4], nx = c[1] - a[1], ny = a[0] - c[0], l = Math.hypot(nx, ny);
      if (ny / l < 0.02) continue; // faces away from us
      fill(g, [a, c, [c[0], c[1] - up], [a[0], a[1] - up]], mix(roof, '#121830', nx > 0 ? 0.42 : 0.6));
      if (trim === 'containers' && !b.store) { for (let t = 0.2; t < 1; t += 0.2) { const p = lerp(a, c, t); line(g, [p, [p[0], p[1] - up]], rgba('#080b18', 0.3), 0.3); } continue; }
      if (dark || l < 2.5) continue;
      const step = trim === 'glass' ? 2.1 : 2.5, n = Math.max(1, Math.floor(l / 1.9));
      for (let y = 1.7, f = 0; y < up - 0.9; y += step, f++) for (let w = 0; w < n; w++) {
        const on = Math.sin(k * 997 + f * 12.9 + w * 78.2 + i) * 0.5 + 0.5;
        if (on < 0.42) continue;
        const p = lerp(a, c, (w + 0.5) / n); box(g, p[0] - 0.45, p[1] - y - 0.55, 0.95, trim === 'glass' ? 1.35 : 1.1, on > 0.68 ? b.win : rgba(b.win, 0.45));
      }
    }
  }
  fill(g, top, roof);
  const [A, B, C, D] = top, wd = Math.hypot(B[0] - A[0], B[1] - A[1]), dp = Math.hypot(D[0] - A[0], D[1] - A[1]);
  if (trim === 'containers' && !b.store) { // a container: ribs along it
    for (let t = 0.2; t < 1; t += 0.2) line(g, [lerp(A, B, t), lerp(D, C, t)], rgba('#080b18', 0.28), 0.3);
    line(g, [B, C], lite, 0.45); return;
  }
  fill(g, [A, lerp(A, B, 0.4), lerp(D, C, 0.4), D], mix(roof, shade, 0.55));
  line(g, [A, B, C], lite, 0.55);
  const at = (u, v) => lerp(lerp(A, B, u), lerp(D, C, u), v);
  if (b.store) { for (const t of [0.3, 0.55, 0.8]) line(g, [at(t, 0.15), at(t, 0.85)], dark ? shade : rgba('#ffcf7a', 0.75), 1); return; }
  if (trim === 'huts') { line(g, [at(0.5, 0), at(0.5, 1)], shade, 0.5); return; }
  if (trim === 'villas') { const p = at(0.62, 0.5); if (wd > 11) { box(g, p[0] - 2.5, p[1] - 1.8, 6, 3.6, dark ? '#33505c' : '#3f9fb0'); } line(g, [at(0.45, 0), at(0.45, 1)], shade, 0.5); return; }
  if (trim === 'awnings' && k < 0.42) { // awnings
    const cs = [['#e0a83a', '#f4e6bd'], ['#7c5cd6', '#e2d6ff'], ['#d8475f', '#f6d5d0'], ['#2f9a8c', '#d2f4ea']][Math.floor(k * 9.5)];
    const n = Math.max(3, Math.round(wd / 1.5)); for (let i = 0; i < n; i++) fill(g, [at(i / n, 0), at((i + 1) / n, 0), at((i + 1) / n, 1), at(i / n, 1)], cs[i % 2]);
    line(g, [D, C], rgba('#ffcf7a', 0.9), 0.5); return;
  }
  if (Math.min(wd, dp) < 4) return;
  if (trim === 'glass' && k > 0.35 && k <= 0.6 && !dark) { box(g, at(0.3, 0.3)[0], at(0.3, 0.3)[1], wd * 0.42, dp * 0.4, '#4c9a72'); return; } // a roof garden
  if (trim === 'glass') { // glass towers: a lit crown, some with a pad
    line(g, [at(0.16, 0.16), at(0.84, 0.16), at(0.84, 0.84), at(0.16, 0.84), at(0.16, 0.16)], rgba('#7ff0e4', 0.75), 0.45);
    const p = at(0.5, 0.5); if (k > 0.6) { oval(g, p[0], p[1], 3.1, 2.5, '#d8fffa', 0.5); box(g, p[0] - 1, p[1] - 1, 0.5, 2, '#d8fffa'); box(g, p[0] + 0.6, p[1] - 1, 0.5, 2, '#d8fffa'); box(g, p[0] - 0.6, p[1] - 0.2, 1.3, 0.45, '#d8fffa'); }
    else { box(g, p[0] - 2.4, p[1] - 1.7, 4.8, 3.4, shade); box(g, p[0] + 1.5, p[1] - 1.7, 0.9, 3.4, lite); }
    return;
  }
  const p = at(0.3 + k * 0.35, 0.35); // rooftop clutter: tanks, huts, a garden, a red shack
  if (k < 0.3) { oval(g, p[0], p[1], 1.2, 1.1, shade); oval(g, p[0] + 0.2, p[1] - 0.2, 0.9, 0.8, lite); }
  else if (k < 0.6) { box(g, p[0] - 1.2, p[1] - 0.9, 2.6, 1.9, shade); box(g, p[0] + 0.9, p[1] - 0.9, 0.5, 1.9, lite); }
  else if (k < 0.72 && !dark) box(g, p[0] - 1.4, p[1] - 1, 2.8, 2, '#4c8a5c');
  else if (k > 0.9 && !dark) box(g, p[0] - 1.4, p[1] - 0.6, 3, 1.2, b.win);
}
/** One landmark building, by its box. */
const block = (x0, y0, x1, y1, h, roof, win, k) => ({ q: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], h, roof, win, k });

/**
 * What only this area has. ground(g, area, tone) goes under its buildings; stands is what stands up: [{ y, draw(g, tone,
 * dark) }], y where its foot is, so it goes in front of what is behind it and behind what is in front.
 */
const TRACK = { x: 170, y: 113, rx: 40, ry: 20 };
const LANDMARKS = {
  basin: { // Lantern Course under its floodlights, and the Old Stand
    ground(g) {
      const { x, y, rx, ry } = TRACK;
      glow(g, x, y, 58, '#ffd98a', 0.3);
      oval(g, x, y, rx + 1.5, ry + 1.5, '#f4ead2'); oval(g, x, y, rx + 0.7, ry + 0.7, '#9a6a42'); oval(g, x, y, rx - 5, ry - 5, '#f4ead2'); oval(g, x, y, rx - 5.8, ry - 5.8, '#3f8a5c');
      g.save(); g.beginPath(); g.ellipse(x, y, rx - 5.8, ry - 5.8, 0, 0, 7); g.clip(); for (let i = -40; i < 40; i += 12) fill(g, [[x + i, y - 20], [x + i + 6, y - 20], [x + i - 2, y + 20], [x + i - 8, y + 20]], '#4a9a68'); g.restore();
      for (const [a, b] of [[-39, -21], [39, -21], [-41, 20], [41, 20]]) { const hgt = 9; line(g, [[x + a, y + b], [x + a, y + b - hgt]], '#a08c78', 0.8); box(g, x + a - 2.6, y + b - hgt - 1.2, 5.2, 2.4, '#fff3cf'); glow(g, x + a, y + b - hgt, 11, '#fff0c0', 0.5); }
    },
    stands: [{ y: 143, draw: (g, tone, dark) => building(g, 'clutter', block(149, 135, 192, 143, 8, '#3f7a6a', '#ffd98a', 0.8), dark) }],
  },
  nightMarket: { // the lantern street
    ground(g) {
      const Y = (x) => 197 + (x - 240) * 0.1; g.save();
      line(g, [[182, Y(182)], [298, Y(298)]], '#4a2a4c', 9); for (const x of [195, 225, 255, 285]) glow(g, x, Y(x), 17, '#ff5a8a', 0.4);
      for (let i = 0; i < 17; i++) { const x = 187 + i * 6.6, c = ['#d8475f', '#e0a83a', '#2f9a8c', '#7c5cd6'][i % 4]; for (const s of [-1, 1]) { const yy = Y(x) + s * 3.4 - 1.4; box(g, x - 2, yy + 1, 4.2, 2.6, '#2a1c34'); box(g, x - 2.4, yy, 5, 2.6, c); for (let t = 0; t < 2; t++) box(g, x - 1.4 + t * 2, yy, 1, 2.6, '#f6e6d6'); } }
      for (let i = 0; i < 25; i++) { const x = 185 + i * 4.6; oval(g, x, Y(x) + Math.sin(i * 1.3) * 0.7 - 1, 0.95, 1.05, i % 3 ? '#ff6a6a' : '#ffcf5a'); } g.restore();
    },
  },
  ironPeak: { // terraces, trees, the funicular and Foundry Stack 3
    ground(g, A, tone) {
      g.save(); trace(g, A.pts); g.clip();
      for (const [s, c] of [[0.8, '#2b4438'], [0.56, '#33503f'], [0.32, '#3c5c47']]) fill(g, A.pts.map(([x, y]) => [182 + (x - 182) * s, 46 + (y - 46) * s]), tone(c)); g.restore();
      line(g, [[228, 72], [204, 60], [190, 40]], tone('#c98a4a'), 1.1);
      const r = hashRng('city', 'trees'); for (let i = 0; i < 150; i++) { const p = [118 + r() * 124, 16 + r() * 66]; if (!inside(p, A.pts) || edgeDist(p, A.pts) < 2.5) continue; oval(g, p[0] - 0.5, p[1] + 0.5, 1.8, 1.4, rgba('#0a1018', 0.5)); oval(g, p[0], p[1], 1.6, 1.5, tone(r() < 0.5 ? '#3f7350' : '#4f8a5c')); }
    },
    stands: [{ y: 31, draw(g, tone) { box(g, 158, 19, 3.4, 12, tone('#8a5a44')); box(g, 160.4, 19, 1, 12, tone('#c98a6a')); oval(g, 159.7, 19, 1.7, 1, tone('#d09a78')); } }],
  },
  silt: { // tide pools and the Floating Timber Bridge
    ground(g, A, tone) {
      const r = hashRng('city', 'pools'); for (let i = 0; i < 15; i++) { const p = [220 + r() * 134, 332 + r() * 68]; if (inside(p, A.pts) && edgeDist(p, A.pts) > 8) oval(g, p[0], p[1], 4 + r() * 6, 2 + r() * 2.4, '#1c2a36'); }
      line(g, [[224, 352], [262, 346], [300, 356], [350, 342]], tone('#8a7048'), 1.6); line(g, [[262, 346], [270, 398]], tone('#8a7048'), 1.2); line(g, [[300, 356], [326, 398]], tone('#8a7048'), 1.2);
    },
  },
  docks: { // the piers' gantry cranes
    ground(g) {
      for (const x of [43, 102, 159]) { line(g, [[x - 5, 306], [x - 5, 325]], rgba('#f2d541', 0.6), 0.5); line(g, [[x + 5, 306], [x + 5, 325]], rgba('#f2d541', 0.6), 0.5); } line(g, [[8, 324], [200, 326]], '#f2d541', 0.5);
    },
    stands: [{ y: 326, draw(g) { for (const x of [43, 102, 159]) {
      for (const s of [-5, 5]) line(g, [[x + s, 319], [x + s, 308]], '#b5702c', 1.3);
      box(g, x - 7, 305, 14, 2.4, '#e08c34'); box(g, x - 7, 305, 14, 0.7, '#ffcf7a'); box(g, x - 1.5, 285, 3, 34, '#e08c34'); box(g, x + 0.8, 285, 0.7, 34, '#ffcf7a'); box(g, x - 2.4, 295, 4.8, 3.6, '#2f3340'); glow(g, x, 316, 16, '#ffb45e', 0.32);
    } } }],
  },
  oldTown: { // the Red Incense Shrine
    stands: [{ y: 208, draw(g) {
      glow(g, 70, 204, 20, '#ff5a4a', 0.55); box(g, 63.5, 201, 13, 7, '#8a2c2c'); for (const x of [65, 69, 73]) box(g, x, 202.5, 2, 4.5, '#ffcf7a');
      fill(g, [[60, 202], [63, 194], [77, 194], [80, 202]], '#c23b36'); fill(g, [[60, 202], [63, 194], [69, 194], [68, 202]], '#8a2434'); line(g, [[63, 194], [77, 194]], '#ffcf7a', 0.9); line(g, [[60, 202], [80, 202]], '#ffb45e', 0.7);
    } }],
  },
  heights: { // Veridian-Apex Central Tower
    stands: [{ y: 97, draw(g, tone, dark) {
      glow(g, 280, 60, 30, '#3de8d8', 0.35); building(g, 'glass', block(272, 82, 288, 97, 34, '#3f98a2', '#c8fff8', 0.7), dark);
      line(g, [[280, 47], [280, 31]], '#c8fff8', 0.8); oval(g, 280, 31, 1.1, 1.1, '#ff4a4a');
    } }],
  },
  amberReach: { // the Central Maglev Rotunda
    stands: [{ y: 274, draw(g, tone) {
      const x = 190, y = 267, r = 9; box(g, x - r, y - 6, r * 2, 6, tone('#5a4428')); oval(g, x, y, r, r * 0.8, tone('#5a4428'));
      oval(g, x, y - 6, r, r * 0.8, tone('#a87c40')); oval(g, x, y - 6, r * 0.62, r * 0.5, tone('#6a4c28')); oval(g, x, y - 6, r * 0.3, r * 0.24, tone('#e0b060'));
    } }],
  },
};
export const LANDMARK_KEYS = Object.keys(LANDMARKS);

/** An area's ground: its streets, a wash of its holder's light, and what lies flat on it. */
function ground(g, key, A, look) {
  const L = STYLES[A.style], tone = toneOf(look.locked);
  fill(g, A.pts, tone(L.road));
  g.save(); trace(g, A.pts); g.clip();
  if (!look.locked) glow(g, A.plate[0], A.plate[1], 75, look.turf ?? A.tint, 0.28);
  fill(g, A.pts, rgba(tone(L.ground), 0.6)); g.restore();
  LANDMARKS[key]?.ground?.(g, A, tone);
}
/** What stands on it, each with where its foot is: [y, draw]. */
const standing = (key, A, look) => [
  ...plan(key, A).map((b) => [foot(b), (g) => building(g, STYLES[A.style].trim, b, look.locked)]),
  ...(LANDMARKS[key]?.stands ?? []).map((s) => [s.y, (g) => s.draw(g, toneOf(look.locked), look.locked)]),
];
const plans = new Map();
const plan = (key, A) => { if (plans.get(key)?.A !== A) plans.set(key, { A, list: buildingsOf(key, A) }); return plans.get(key).list; };
const backToFront = (g, list) => { for (const [, draw] of list.sort((a, b) => a[0] - b[0])) draw(g); };

const BOATS = [[118, 252], [285, 262], [320, 292], [30, 262], [-140, 180], [430, 170], [40, 60], [470, 90], [-60, 90], [560, 240]];
const SHIPS = [[54, 299, 36, 10, '#3a4456'], [114, 303, 34, 9, '#5a3440'], [-90, 268, 60, 14, '#3a4456'], [410, 280, 54, 13, '#5a3440']];
/** The harbour: the water, a glow along every shore, and what floats on it (nothing where an area now stands). */
function sea(g, W, shores) {
  box(g, W.x, W.y, W.w, W.h, '#0c1626');
  for (const [w, c] of [[30, '#0f1c2f'], [18, '#13253a'], [8, '#1a3448']]) for (const P of shores) { trace(g, P); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  const r = hashRng('city', 'sea');
  for (let i = 0; i < 420; i++) { const x = W.x + r() * W.w, y = W.y + r() * W.h, w = 3 + r() * 7; line(g, [[x, y], [x + w, y]], rgba(r() < 0.2 ? '#ffb45e' : '#4a8aa8', 0.1 + r() * 0.16), 0.5); }
}
function boats(g, shores) {
  const afloat = (x, y, w, h) => [[x - 4, y], [x + w, y], [x + w, y + h], [x - 4, y + h], [x + w / 2, y + h / 2]].every((p) => !shores.some((P) => inside(p, P)));
  for (const [x, y, w, h, c] of SHIPS) {
    if (!afloat(x, y, w, h)) continue;
    fill(g, [[x - 3, y + 3], [x + w - 2, y + 3], [x + w - 5, y + h + 2], [x - 3, y + h + 2]], rgba('#050812', 0.6)); fill(g, [[x, y], [x + w - 5, y], [x + w, y + h / 2], [x + w - 5, y + h], [x, y + h]], c); box(g, x, y, w - 5, 0.6, '#8fb0c0');
    for (let i = 0; i < (w - 14) / 5; i++) for (let j = 0; j < 2; j++) box(g, x + 7 + i * 5, y + 1.2 + (j * (h - 2.4)) / 2, 4.5, (h - 3) / 2, STYLES.yards.roofs[(i * 3 + j * 2) % 6]);
    box(g, x + 1.5, y + 1.2, 4, h - 2.4, '#d8dce4');
  }
  for (const [x, y] of BOATS) { if (!afloat(x, y, 10, 4)) continue; line(g, [[x - 14, y + 1.5], [x, y + 1.5]], rgba('#9fd0e0', 0.3), 1.4); fill(g, [[x, y], [x + 7, y], [x + 9.5, y + 1.6], [x + 7, y + 3.2], [x, y + 3.2]], '#c9a45e'); box(g, x + 1.5, y + 0.7, 3.6, 1.8, '#fff0c0'); }
}
function rail(g) {
  const P = RAIL.map(([x, y]) => [x, y - 7]); line(g, RAIL, rgba('#050812', 0.5), 2.4);
  for (let i = 0; i < RAIL.length - 1; i++) for (const t of [0, 0.33, 0.66]) { const p = lerp(RAIL[i], RAIL[i + 1], t); box(g, p[0] - 0.7, p[1] - 7, 1.4, 7, '#4a5268'); }
  line(g, P, '#5a6480', 3); line(g, P, '#c9b4ff', 0.8); const a = lerp(P[0], P[1], 0.35), b = lerp(P[0], P[1], 0.62); line(g, [a, b], '#f4f0ff', 2.2); line(g, [a, b], '#ff5a8a', 0.6);
}

/** Paint the whole city over the world box W. looks: { key: { locked, turf } }. */
export function paintCity(g, W, looks, areas = AREAS) {
  const all = Object.entries(areas), land = mainland(areas, W), shores = [...all.map(([, A]) => A.pts), ...(land ? [land] : [])], look = (k) => looks[k] ?? { locked: true };
  sea(g, W, shores);
  if (land) {
    fill(g, land, STYLES.beyond.ground);
    for (const b of buildingsOf('beyond', { style: 'beyond', pts: land, avoid: all.filter(([, A]) => A.mainland).map(([, A]) => A.pts) })) building(g, 'clutter', b, true);
  }
  for (const [, A] of all) { fill(g, A.pts.map(([x, y]) => [x, y + 4]), '#262d3c'); trace(g, A.pts); g.strokeStyle = '#3a4456'; g.lineWidth = 2.6; g.stroke(); } // the sea wall
  boats(g, shores);
  for (const [k, A] of all) ground(g, k, A, look(k));
  backToFront(g, all.flatMap(([k, A]) => standing(k, A, look(k)))); // the whole city at once, so a tower stands in front of the next area's streets
  for (const [k, A] of all) { trace(g, A.pts); g.strokeStyle = look(k).locked ? rgba('#8a93a6', 0.35) : rgba(look(k).turf ?? A.tint, 0.45); g.lineWidth = 0.9; g.stroke(); }
  rail(g);
}
const SLAB = 8; // how thick a lifted area is, and how far it lifts
/** Paint one area by itself, with the side of the slab it stands on. */
export function paintArea(g, key, look, areas = AREAS) {
  const A = areas[key], P = A.pts, side = look.turf ?? A.tint, cw = P.reduce((n, a, i) => { const b = P[(i + 1) % P.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
  fill(g, P.map(([x, y]) => [x, y + SLAB]), '#05070d');
  P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (cw ? a[0] > b[0] : a[0] < b[0]) fill(g, [a, b, [b[0], b[1] + SLAB], [a[0], a[1] + SLAB]], mix(side, '#121830', 0.55)); });
  ground(g, key, A, look); backToFront(g, standing(key, A, look));
}

// --- on the page ------------------------------------------------------------------------------------------------

/** The holder the picture goes in, under the taps and labels. `picked`: the area to lift. */
export const cityModelHolder = (picked = null, looks = {}) => `<div class="cm-model" aria-hidden="true" data-picked="${picked ?? ''}" data-looks='${JSON.stringify(looks)}'><div class="cm-model__world"></div></div>`;

const MAX_PX = 12e6; // the largest canvas, in pixels (an iPhone refuses one over 16.7 million)
let city = null, lifted = null; // what is painted now: { sig, W, canvas }, { sig, canvas }

function canvasOf(box, scale) {
  const c = document.createElement('canvas');
  c.width = Math.round(box.w * scale); c.height = Math.round(box.h * scale);
  const g = c.getContext?.('2d');
  if (!g) return null;
  g.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale); g.lineJoin = 'round';
  return { c, g };
}
/** The box painted for a map of `aspect` (width / height): the whole city and the water and mainland at its sides. */
export function worldBox(aspect) {
  const [x, y, w, h] = wholeView(), a = Math.ceil(Math.max(w / h, aspect || 0) * 4 + 0.01) / 4, W = Math.max(w, h * a), H = Math.max(h, aspect ? w / aspect : h);
  return { x: x - (W - w) / 2, y: y - (H - h) / 2, w: W, h: H };
}
function paintedCity(sig, looks, aspect, need) {
  const W = worldBox(aspect), scale = Math.min(Math.max(2, Math.min(4, need)), Math.sqrt(MAX_PX / (W.w * W.h)));
  const key = `${sig}|${W.w.toFixed(1)}x${W.h.toFixed(1)}`;
  if (city?.sig === key && city.scale >= scale - 0.05) return city;
  const made = canvasOf(W, scale);
  if (!made) return null;
  if (city) city.canvas.width = 0; // give the old one's memory back now (Safari keeps it otherwise)
  paintCity(made.g, W, looks);
  return (city = { sig: key, scale, W, canvas: made.c });
}
function paintedArea(key, sig, looks, scale) {
  const id = `${key}|${sig}|${scale}`;
  if (lifted?.sig === id) return lifted;
  const { x0, x1, y0, y1 } = boundsOf([AREAS[key]]), top = 60, box = { x: x0 - 16, y: y0 - top, w: x1 - x0 + 32, h: y1 - y0 + top + SLAB + 4 };
  const made = canvasOf(box, scale);
  if (!made) return null;
  if (lifted) lifted.canvas.width = 0;
  paintArea(made.g, key, looks[key] ?? { locked: true });
  return (lifted = { sig: id, box, canvas: made.c });
}

/** Point the picture at view v ([x, y, w, h]), as the drawing over it. */
export function aimCityModel(el, v) {
  const world = el?.querySelector?.('.cm-model__world'), w = el?.clientWidth;
  if (world && w) world.style.transform = `scale(${w / v[2]}) translate(${-v[0]}px, ${-v[1]}px)`;
}
const put = (c, b) => { c.style.left = `${b.x}px`; c.style.top = `${b.y}px`; c.style.width = `${b.w}px`; c.style.height = `${b.h}px`; };

/** Today's feed map fills its box, whatever its shape (2026-12-30): a taller or wider box shows the same city with more water over it and mainland under it. */
export function feedView(aspect) {
  const [x, y, w, h] = wholeView(), W = Math.max(w, h * aspect), H = Math.max(h, w / aspect);
  return [x - (W - w) / 2, y - (H - h) / 2, W, H];
}

let lastPicked = null;
/** After a draw: put the painted city in each map's holder under `root` (City's map, or Today's small ones, which get a copy). */
export function mountCityModel(root) {
  const holders = root?.querySelectorAll?.('.cm-model') ?? [];
  if (!holders.length || typeof document === 'undefined') return;
  let copy = false;
  for (const el of holders) {
    const box = el.parentElement, svg = box?.querySelector?.('svg.citymap'), world = el.querySelector?.('.cm-model__world');
    if (!svg || !world || !box.clientWidth) continue;
    const feed = !!box.closest('.dfeed__map'), size = `${box.clientWidth}x${box.clientHeight}`;
    if (feed && world.firstChild && el.dataset.size !== size) world.replaceChildren(); // the window changed size: paint it for the new box
    if (world.firstChild) continue;
    el.dataset.size = size;
    if (feed && box.clientHeight) {
      const fit = feedView(box.clientWidth / box.clientHeight);
      svg.setAttribute('viewBox', fit.map((n) => n.toFixed(2)).join(' '));
      box.style.setProperty('--spare', `${(((fit[3] - wholeView()[3]) / 2 / fit[3]) * 100).toFixed(2)}%`); // the mainland under the city, which fades out
    }
    const v = svg.getAttribute('viewBox').split(' ').map(Number), looks = JSON.parse(el.dataset.looks), picked = el.dataset.picked || null;
    const px = (box.clientWidth / v[2]) * (window.devicePixelRatio || 1);
    const made = paintedCity(el.dataset.looks, looks, box.clientWidth / box.clientHeight, feed ? px : px * 2);
    if (!made) return;
    let c = made.canvas;
    if (feed || copy) { c = document.createElement('canvas'); const k = Math.min(1, px / made.scale); c.width = Math.round(made.canvas.width * k); c.height = Math.round(made.canvas.height * k); c.getContext('2d').drawImage(made.canvas, 0, 0, c.width, c.height); }
    copy = true;
    c.className = 'cm-model__city'; put(c, made.W); world.append(c);
    if (picked && AREAS[picked]) {
      const up = paintedArea(picked, el.dataset.looks, looks, Math.min(6, px * 2));
      const veil = document.createElement('i'); veil.className = 'cm-model__veil'; put(veil, made.W);
      up.canvas.className = 'cm-model__lift'; put(up.canvas, up.box); world.append(veil, up.canvas);
      if (picked === lastPicked) el.classList.add('is-still', 'is-lifted');
      else { void el.offsetWidth; el.classList.add('is-lifted'); }
    }
    if (!feed) lastPicked = picked;
    aimCityModel(box, v); box.classList.add('has-model');
  }
}
