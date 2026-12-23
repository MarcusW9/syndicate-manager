// A tower floor seen from a slight tilt, drawn from the site's own data (2026-12-22, slices 1 and 2 of drafts/PLAN-fight-look.md). The map
// under the new fight look (Save › Look): ui/siteplan.js puts it in the page, ui/fightbodies.js stands the people on it. The look is the job fight mockup's
// (docs/mockups/2026-12-22-job-fight/maps.js), whose floor was drawn by hand for one site; here every wall, door, lift, pillar and piece
// comes from `site.shapes`, `site.rooms` and `site.furniture` (core/towerfloor.js), so every rolled floor gets it.
//
// The ground plan never moves: a thing's footprint stays where the rules have it and its height is drawn straight up the screen. Inside walls
// are cut to waist height, glass is seen through, and a thing tall enough to hide someone says so (`fades`), for the map to fade it while it
// covers a person. The core is a cutaway (its lifts and stairs seen from above) with a full-height front only where a door faces us, unless it
// stands against the far glass, where nobody can be behind it: there it is solid.
//
// tiltSite(site) returns
//   ground   flat, never hides anyone: the city beyond, the floors, the core's inside, shadows, and whatever stands outside the fight's ground
//   dark     the dark over the floor beyond the fight's ground; drawn over `ground`, under `things`
//   things   what stands in the fight, back to front: { id, kind, x, y, w, h (the footprint), z, base (its near edge: the depth it is sorted
//            by), top (the highest it is drawn), fades, through (glass, a door frame: seen through),
//            dim (beyond the fight's ground, on a way in: drawn faint, so whoever comes that way goes behind it), svg }. A person goes in front of a thing when their feet are lower than its base.
//   far      the same records for what is drawn into `ground` (without svg)
//   labels   [{ x, y, text, hi }], moved onto open floor
//   box      [x, y, w, h]: everything drawn, the city and the front of the building included
// Pure strings, no DOM; seeded by the tower and the floor, so the same site always gives the same picture.
import { hashRng } from '../core/rng.js';
import { TOWERS } from '../data/towers.js';
import { labelWidth } from './siteplan.js';
import { R, P, L, C, E, op, times, choose, cast, box, tidy } from './tiltdraw.js';
import { tiltPiece } from './tiltFurniture.js';

/** Heights, in map units; a standing person is about 24. */
export const TILT = { wall: 11, glass: 19, door: 26, storey: 32, pillar: 30, ledge: 10 };
/** How far below a unit's spot its feet are drawn (the mockup's bodies.js: 7 at 0.74 of their size). */
export const FEET = 5.2;

/** Each building has its own materials: carpet, its grid and patches, walls (top, front, edge), wood, and the core's front. */
const LOOK = {
  slab: { floor: '#1d2430', alt: ['#202835', '#1a212c'], line: '#161c26', inlay: '#252e3d', wall: ['#5a6579', '#2a313f', '#8b98b0'], wood: ['#7a5c3d', '#3a2b1e', '#b58b5a'], core: ['#343d4e', '#1b212c', '#8b98b0'], light: '#3de8d8', cell: [18, 14] },
  core: { floor: '#1b2629', alt: ['#1f2c2f', '#182225'], line: '#141d20', inlay: '#22332f', wall: ['#586b6c', '#283435', '#8aa3a2'], wood: ['#8a8474', '#474338', '#c9c1aa'], core: ['#304044', '#182124', '#86a3a4'], light: '#5fe0a5', cell: [16, 16] },
  corner: { floor: '#242029', alt: ['#29242f', '#1f1b24'], line: '#1a171f', inlay: '#312a3b', wall: ['#6a6278', '#332e3d', '#9d93b0'], wood: ['#5f4034', '#33221c', '#99705c'], core: ['#40394c', '#211d29', '#9d93b0'], light: '#b48cff', cell: [24, 24] },
  side: { floor: '#25241f', alt: ['#2a2923', '#201f1a'], line: '#1b1a16', inlay: '#33302a', wall: ['#716b5c', '#38342b', '#aaa189'], wood: ['#4f5a63', '#2a3138', '#8494a0'], core: ['#45413a', '#24211c', '#aaa189'], light: '#f2b544', cell: [12, 24] },
};
/** A room's floor: its colours and how it is laid. */
const FLOORS = {
  server: ['#13242d', '#182c37', 'vents'], records: ['#1c2a2c', '#223335', 'tiles'], study: ['#33251c', '#3b2b20', 'boards'], meeting: ['#23303c', '#2b3d4b', 'carpet'], office: ['#222a38', '#2a3446', 'carpet'],
  pantry: ['#2a2c2c', '#343736', 'tiles'], kitchen: ['#2a2c2c', '#343736', 'tiles'], store: ['#1c2027', '#22272f', 'concrete'], bedroom: ['#2f2733', '#372e3c', 'boards'], dining: ['#352a20', '#3e3125', 'boards'],
};
const RED = '#ff5a72', TEAL = '#5ff5e6', SIGN = '#1f8a5e';

const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const shared = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const has = (q, x, y, m = 0) => x >= q.x - m && x <= q.x + q.w + m && y >= q.y - m && y <= q.y + q.h + m;

/** The outside glass as edges, each with the way out of the building: [{ x1, y1, x2, y2, out: n | s | e | w }]. */
function edgesOf(site) {
  const poly = site.shapes.find((s) => s.t === 'poly' && s.cls === 'sp-curtain'), q = site.shapes.find((s) => s.t === 'rect' && s.cls === 'sp-curtain');
  const ring = poly?.points ?? (q ? [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]] : []);
  return ring.map(([ax, ay], i) => { // the corners run clockwise, so the way out is on the left
    const [bx, by] = ring[(i + 1) % ring.length];
    return { x1: Math.min(ax, bx), y1: Math.min(ay, by), x2: Math.max(ax, bx), y2: Math.max(ay, by), out: ay === by ? (bx > ax ? 'n' : 's') : by > ay ? 'e' : 'w' };
  });
}

/** The core's boxes with their doors: [{ x, y, w, h, solid, doors: [{ kind: lift | service | stair, face, at (along that face), len }] }]. */
function coresOf(site, edges) {
  const rects = site.shapes.filter((s) => s.t === 'rect'), ways = TOWERS[site.tower]?.ways ?? [];
  const cores = rects.filter((s) => s.cls === 'sp-core').map((q) => ({ x: q.x, y: q.y, w: q.w, h: q.h, doors: [], solid: edges.some((e) => e.out === 'n' && e.y1 === q.y && e.x1 <= q.x && e.x2 >= q.x + q.w) }));
  const lifts = rects.filter((s) => s.cls === 'sp-lift');
  for (const d of rects.filter((s) => s.cls === 'sp-liftdoor' || s.cls === 'sp-stairdoor')) {
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2, core = cores.find((q) => has(q, cx, cy, 2));
    if (!core) continue;
    const from = d.cls === 'sp-liftdoor' ? lifts.find((q) => has(q, cx, cy, 2)) ?? core : core; // the car the door is on, or the core itself
    const flat = d.w > d.h, face = flat ? (cy < from.y + from.h / 2 ? 'n' : 's') : cx < from.x + from.w / 2 ? 'w' : 'e';
    const near = [...ways].sort((a, b) => Math.hypot(a.at[0] - cx, a.at[1] - cy) - Math.hypot(b.at[0] - cx, b.at[1] - cy))[0];
    core.doors.push({ kind: d.cls === 'sp-stairdoor' ? 'stair' : near?.kind === 'service' ? 'service' : 'lift', face, at: flat ? cx : cy, len: flat ? d.w : d.h });
  }
  return cores;
}

/** Which way a piece has its back: to the nearest wall of its room; out on the floor, to the far side (or to us, behind a rug it faces). */
function backOf(site, p) {
  const q = site.rooms.find((a) => overlap(a, p));
  if (q) { const d = { n: p.y - q.y, s: q.y + q.h - p.y - p.h, w: p.x - q.x, e: q.x + q.w - p.x - p.w }; return p.w === p.h ? 'n' : p.w > p.h ? (p.id === 'sofa' && d.s < d.n ? 's' : 'n') : d.w <= d.e ? 'w' : 'e'; }
  return site.furniture.some((b) => b.id === 'rug' && b.y + b.h <= p.y + 2 && p.y - b.y - b.h < 8 && b.x < p.x + p.w && p.x < b.x + b.w) ? 's' : 'n';
}

/** One path of tiles or lines rather than a rect each: the strings stay short. */
export const tiles = (q, [cw, ch], gap, keep) => { let d = ''; for (let y = q.y; y < q.y + q.h; y += ch) for (let x = q.x; x < q.x + q.w; x += cw) if (keep(x, y)) d += `M${x + gap} ${y + gap}h${Math.min(cw, q.x + q.w - x) - gap * 2}v${Math.min(ch, q.y + q.h - y) - gap * 2}h${gap * 2 - Math.min(cw, q.x + q.w - x)}Z`; return d; };
export const grid = (q, [cw, ch]) => { let d = ''; for (let y = q.y + ch; y < q.y + q.h; y += ch) d += `M${q.x} ${y}h${q.w}`; for (let x = q.x + cw; x < q.x + q.w; x += cw) d += `M${x} ${q.y}v${q.h}`; return d; };

function roomFloor(q, r, light) {
  const [a, b, how] = FLOORS[q.kind] ?? FLOORS.store; let s = R(q.x, q.y, q.w, q.h, a);
  if (how === 'vents') { let d = ''; s += P(tiles(q, [10, 10], 0.5, () => true), b); for (let y = q.y; y < q.y + q.h - 9; y += 10) for (let x = q.x; x < q.x + q.w - 9; x += 10) if (r() < 0.2) d += `M${x + 2} ${y + 3}h6m-6 2h6m-6 2h6`; s += L(d, '#2fbdb1', 0.5, op(0.55)) + E(q.x + q.w / 2, q.y + q.h / 2, q.w * 0.42, q.h * 0.36, '#3de8d8', op(0.06)); }
  else if (how === 'tiles') s += P(tiles(q, [8, 8], 0.3, (x, y) => ((x - q.x) / 8 + (y - q.y) / 8) % 2 === 0), b);
  else if (how === 'boards') { let d = ''; for (let x = q.x + 6; x < q.x + q.w; x += 6) d += `M${x} ${q.y}v${q.h}`; s += P(tiles(q, [6, q.h], 0, () => r() < 0.4), b) + L(d, '#000', 0.4, op(0.28)); } // long boards, never staggered: staggered ones read as a brick wall
  else if (how === 'carpet') s += (q.w > 34 && q.h > 34 ? R(q.x + 8, q.y + 12, q.w - 16, q.h - 22, b) + L(`M${q.x + 10} ${q.y + 14}h${q.w - 20}v${q.h - 26}h${20 - q.w}Z`, light, 0.6, op(0.22)) : '');
  else s += L(grid(q, [28, 28]), '#12151a', 0.7) + P(tiles(q, [28, 28], 0, () => r() < 0.35), b) + L(`M${q.x + 5} ${q.y + 5}h${q.w - 10}v${q.h - 10}h${10 - q.w}Z`, '#d8a92c', 0.8, 'stroke-dasharray="5 3" opacity=".3"');
  return s;
}

// ---- the building's own parts
/** A pair of lift doors, their sill at b. */
const liftDoors = (x, b, w, n) => R(x - 1.6, b - 25, w + 3.2, 25, '#12161e') + R(x, b - 23.4, w, 23.4, '#8793a8') + R(x, b - 23.4, w / 2 - 0.3, 23.4, '#a5b1c5') + R(x + w / 2 - 0.4, b - 23.4, 0.8, 23.4, '#262d3a')
  + P(`M${x + 2} ${b - 2}L${x + 8} ${b - 23}h3L${x + 5} ${b - 2}Z`, '#fff', op(0.25)) + R(x + w / 2 - 5, b - 29, 10, 3.2, '#07090d') + `<text x="${x + w / 2}" y="${b - 26.5}" class="tm-num">${n}</text>` + R(x, b - 1, w, 1.2, TEAL, op(0.85));
const exitSign = (x, y, w = 14) => R(x - w / 2, y, w, 3.6, SIGN) + L(`M${x - w / 2 + 2} ${y + 1.8}h${w - 5}m-2 -1l2 1l-2 1`, '#dfffee', 0.6);
const stairDoorFront = (x, b, w) => R(x - 1.4, b - 25, w + 2.8, 25, '#12161e') + R(x, b - 23.6, w, 23.6, '#c49a35') + R(x, b - 23.6, w, 1, '#f1cc6a') + R(x + 3, b - 20, w - 6, 8, '#1d2430') + P(`M${x + 4} ${b - 12.4}l4 -7.2h1.6l-4 7.2Z`, '#8fb0c4', op(0.4)) + R(x + w - 3, b - 11, 1.4, 3, '#3a2f12') + exitSign(x + w / 2, b - 30, w - 2);
/** A wall across the way we look hides whoever crouches behind it, so it stands in short lengths, each fading by itself. */
export const lengths = (a, b) => { const k = Math.max(1, Math.round((b - a) / 24)), w = (b - a) / k; return Array.from({ length: k }, (_, i) => [a + i * w, a + (i + 1) * w]); };
/** What hangs on the near face of a wall cut to the waist, so a long one is not bare: a panel, a notice, a socket and its cable. */
const wallBits = (x1, x2, y, r) => { let s = ''; for (let x = x1 + 4 + r() * 20; x < x2 - 9; x += 24 + r() * 22) s += choose(r, [
  () => R(x, y - 8.4, 6, 4.4, '#0f151e') + R(x + 0.6, y - 7.8, 4.8, 3.2, '#1f7f7c', op(0.8)), () => R(x, y - 8.8, 4, 5, '#ded8c8', op(0.75)) + R(x + 4.8, y - 8.2, 3, 3.6, '#c9b88a', op(0.7)),
  () => R(x, y - 7.6, 3, 5.4, '#a83240') + R(x + 1, y - 8.6, 1, 1.2, '#1b212c'), () => L(`M${x} ${y - 6}h9M${x} ${y - 4.6}h9M${x} ${y - 3.2}h9`, '#0c1018', 0.6, op(0.7))])(); return s; };

/** The widest open stretches of floor, clear of rooms, the core, pillars and pieces: [{ x, y, w, h }], the largest first, at most three. */
function openFloor(site, F, ring) {
  const U = 12, nx = Math.floor(F.w / U), ny = Math.floor(F.h / U), taken = [...site.rooms, ...site.furniture, ...site.shapes.filter((s) => s.cls === 'sp-core' || s.cls === 'sp-pillar')];
  const within = (x, y) => { let n = false; ring.forEach(([x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]; if ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) n = !n; }); return n; };
  const free = Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => { const q = { x: F.x + i * U, y: F.y + j * U, w: U, h: U }; return within(q.x + 6, q.y + 6) && !taken.some((t) => overlap(t, q, 2)); })), out = [];
  for (let k = 0; k < 3; k++) {
    let best = null;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let w = 0, h = ny; i + w < nx && h > 0; w++) { let d = 0; while (d < h && j + d < ny && free[j + d][i + w]) d++; h = d; const a = (w + 1) * h; if (h > 2 && w > 1 && (!best || a > best.a)) best = { a, i, j, w: w + 1, h }; }
    if (!best || best.a < 12) break;
    out.push({ x: F.x + best.i * U, y: F.y + best.j * U, w: best.w * U, h: best.h * U });
    for (let j = 0; j < best.h; j++) for (let i = 0; i < best.w; i++) free[best.j + j][best.i + i] = false;
  }
  return out;
}

/** What lies on open floor so it is not one bare sheet: an inlay, a runner, a run of cable under its cover, lamplight. Flat and quiet: nothing here may look like cover. */
function dress(q, home, K, r) {
  const [x, y, w, h] = [q.x + 4, q.y + 4, q.w - 8, q.h - 8], line = (d) => `M${x + d} ${y + d}h${w - d * 2}v${h - d * 2}h${d * 2 - w}Z`, cx = x + w / 2, cy = y + h / 2;
  let s = home ? R(x, y, w, h, '#3a2b27', op(0.55)) + L(line(2) + line(4.5), '#b08a5a', 0.5, op(0.4)) : R(x, y, w, h, K.inlay, op(0.6)) + L(line(1.5), K.light, 0.5, op(0.16));
  if (home) { const k = Math.min(w, h) * 0.3; s += L(`M${cx} ${cy - k}L${cx + k * 1.5} ${cy}L${cx} ${cy + k}L${cx - k * 1.5} ${cy}Z`, '#b08a5a', 0.5, op(0.35)); } else if (w > h) s += L(`M${x} ${cy}h${w}`, K.line, 3, op(0.8)) + L(`M${x} ${cy}h${w}`, K.light, 0.4, 'stroke-dasharray="6 5" opacity=".22"'); else s += L(`M${cx} ${y}v${h}`, K.line, 3, op(0.8)) + L(`M${cx} ${y}v${h}`, K.light, 0.4, 'stroke-dasharray="6 5" opacity=".22"');
  for (let i = 0; i < Math.max(1, Math.round((w * h) / 4200)); i++) { const lx = x + (0.2 + 0.6 * r()) * w, ly = y + (0.25 + 0.5 * r()) * h, c = home ? '#ffcf87' : '#cfe4ff'; s += E(lx, ly, 26, 15, c, op(0.04)) + E(lx, ly, 15, 8.5, c, op(0.05)); }
  return s;
}

/** A door seen edge on says so on the floor: a lit mat on its near side with arrows into it. (dx: which way out of the door, ±1.) */
export const mat = (x, y, half, dx, c) => R(dx > 0 ? x + 1.5 : x - 11.5, y - half, 10, half * 2, c, op(0.2)) + L(`M${x + dx * 1.5} ${y - half}h${dx * 10}v${half * 2}h${dx * -10}`, c, 0.7, op(0.65)) + L([0, 1].map((i) => `M${x + dx * (9 - i * 3.4)} ${y - 3}l${dx * -3} 3l${dx * 3} 3`).join(''), c, 1.1, op(0.8));

/** The core's inside, seen from above where it is cut away: shafts with their cars, flights of steps. */
function coreInside(q, site, K) {
  let s = R(q.x, q.y, q.w, q.h, '#10141b') + L(`M${q.x + 2} ${q.y + 2}h${q.w - 4}v${q.h - 4}h${4 - q.w}Z`, '#1d2430', 0.8);
  for (const f of site.shapes) {
    if (f.t === 'rect' && f.cls === 'sp-lift' && has(q, f.x + 1, f.y + 1)) s += R(f.x, f.y, f.w, f.h, '#05070a') + R(f.x + 2, f.y + 2, f.w - 4, f.h - 4, K.core[0]) + R(f.x + 2, f.y + f.h - 5, f.w - 4, 3, K.core[1]) + L(`M${f.x + 2} ${f.y + 2}L${f.x + f.w - 2} ${f.y + f.h - 5}M${f.x + f.w - 2} ${f.y + 2}L${f.x + 2} ${f.y + f.h - 5}`, K.core[1], 0.8) + C(f.x + f.w / 2, f.y + f.h / 2 - 1.5, 2.4, '#10141b') + L(`M${f.x + f.w / 2 - 1} ${f.y}v${f.h / 2}m2 0v${-f.h / 2}`, '#8a94a6', 0.5);
    if (f.t === 'row' && f.cls === 'sp-step' && has(q, f.x + 1, f.y + 1)) s += R(f.x - 1, f.y - 3, f.w + 2, f.n * f.step + 3, '#0b0e13') + times(f.n, (i) => { const y = f.y - 2 + i * f.step, c = 0.4 + (0.6 * i) / Math.max(1, f.n - 1); return R(f.x, y, f.w, 3.4, '#5d6678', op(c.toFixed(2))) + R(f.x, y, f.w, 0.7, '#a5b1c5', op(c.toFixed(2))); }) + R(f.x + f.w / 2 - 0.5, f.y - 3, 1, f.n * f.step + 2, '#c49a35', op(0.7));
  }
  return s;
}

export function tiltSite(site) {
  const r = hashRng('tilt', site.tower, site.floor), K = LOOK[site.tower] ?? LOOK.slab, edges = edgesOf(site), cores = coresOf(site, edges), T = TILT;
  const lit = site.fight?.ground ?? { x: 0, y: 0, w: 360, h: 240 }, all = [];
  let n = 0;
  /** Stands a thing on its footprint. `at`: how tall it is drawn (z and whatever rises above it); `sz`: the height its shadow is cast from. */
  const put = (kind, x, y, w, h, z, svg, { up = 0, fades = false, shade = z, ref = null, flat = false, through = false } = {}) => { all.push({ id: `${kind}${n++}`, kind, x, y, w, h, z, base: y + h, top: y - z - up, fades, through, flat, shade, svg, ...(ref ? { ref } : {}) }); };

  // ---- flat: the city, the floors, the light
  const xs = edges.flatMap((e) => [e.x1, e.x2]), ys = edges.flatMap((e) => [e.y1, e.y2]), F = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  const view = [F.x - 6, F.y - T.storey - 6, F.w + 12, F.h + T.storey + T.ledge + 16];
  let g = R(-200, -200, 760, 640, '#05070a');
  const ring = edges.length ? (site.shapes.find((s) => s.cls === 'sp-curtain')?.points ?? [[F.x, F.y], [F.x + F.w, F.y], [F.x + F.w, F.y + F.h], [F.x, F.y + F.h]]) : [];
  const clip = `tm-floor-${site.tower}-${site.floor}`;
  g += `<clipPath id="${clip}"><path d="M${ring.map((p) => p.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#${clip})">`;
  if (site.home) g += R(F.x, F.y, F.w, F.h, '#2b231d') + P(tiles(F, [7, F.h], 0, () => r() < 0.45), '#302720') + L(times(F.w / 7, (i) => `M${F.x + i * 7} ${F.y}v${F.h}`), '#1f1914', 0.5);
  else { const [a, b] = K.alt; g += R(F.x, F.y, F.w, F.h, K.floor) + P(tiles(F, K.cell, 0, () => r() < 0.16), a) + P(tiles(F, K.cell, 0, () => r() < 0.16), b) + L(grid(F, K.cell), K.line, 0.5); }
  // a paler carpet under each island of desks, with a line round it: the open floor reads as places, not one grey sheet
  const desks = site.furniture.filter((p) => p.id === 'desk' && !site.rooms.some((q) => overlap(q, p))), isles = [];
  for (const d of desks) { let q = { x: d.x, y: d.y, w: d.w, h: d.h }; for (let i = isles.length - 1; i >= 0; i--) if (overlap(isles[i], q, 6)) { const o = isles.splice(i, 1)[0], x = Math.min(o.x, q.x), y = Math.min(o.y, q.y); q = { x, y, w: Math.max(o.x + o.w, q.x + q.w) - x, h: Math.max(o.y + o.h, q.y + q.h) - y }; } isles.push(q); }
  for (const q of isles) g += R(q.x - 5, q.y - 3, q.w + 10, q.h + 7, K.inlay) + L(`M${q.x - 3.6} ${q.y - 1.6}h${q.w + 7.2}v${q.h + 4.2}h${-q.w - 7.2}Z`, K.light, 0.5, op(0.2));
  for (const [i, q] of openFloor(site, F, ring).entries()) if (!isles.some((o) => overlap(o, q, 2))) g += dress(q, !!site.home, K, hashRng('open', site.tower, site.floor, i));
  for (const q of site.rooms) g += roomFloor(q, r, K.light);
  for (const q of site.rooms.filter((a) => a.id === site.fight?.target)) g += L(`M${q.x + 3} ${q.y + 3}h${q.w - 6}v${q.h - 6}h${6 - q.w}Z`, RED, 0.6, 'stroke-dasharray="4 3" opacity=".35"');
  for (const e of edges) { // the glass: moonlight through the far side, a dark skirting along the rest
    if (e.out === 'n') { for (let x = e.x1 + 12; x < e.x2 - 16; x += 24) if (!cores.some((q) => has(q, x + 8, e.y1 + 2, 6))) g += P(`M${x} ${e.y1}h18l16 34h-18Z`, '#7fd9ff', op(0.055)); g += R(e.x1, e.y1, e.x2 - e.x1, 3, '#000', op(0.3)); }
    else g += e.out === 's' ? R(e.x1, e.y1 - 2, e.x2 - e.x1, 2, '#000', op(0.25)) : R(e.out === 'w' ? e.x1 : e.x1 - 2, e.y1, 2, e.y2 - e.y1, '#000', op(0.25));
  }
  // what each door throws on the floor in front of it
  for (const q of cores) for (const d of q.doors) {
    const c = d.kind === 'stair' ? '#5fe0a5' : TEAL, [x, y] = { n: [d.at, q.y], s: [d.at, q.y + q.h], w: [q.x, d.at], e: [q.x + q.w, d.at] }[d.face], [dx, dy] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[d.face], k = d.len / 2;
    g += P(dy ? `M${x - k} ${y}h${k * 2}l7 ${dy * 20}h${-k * 2 - 14}Z` : `M${x} ${y - k}v${k * 2}l${dx * 22} 6v${-k * 2 - 12}Z`, c, op(0.09)) + E(x + dx * 12, y + dy * 9, dy ? k + 12 : 16, dy ? 9 : k + 7, c, op(0.07));
    if (dx) g += mat(x, y, k, dx, d.kind === 'service' ? '#d8a92c' : c);
    if (d.kind === 'service') g += dy ? L(`M${x - k - 2} ${y + dy * 5}h${k * 2 + 4}`, '#d8a92c', 2.4, 'stroke-dasharray="3 2" opacity=".5"') : L(`M${x + dx * 5} ${y - k - 2}v${k * 2 + 4}`, '#d8a92c', 2.4, 'stroke-dasharray="3 2" opacity=".5"');
  }
  g += '</g>';

  // ---- the city past the far glass, and the building's own edge
  const sky = Math.max(0.35, 1 - site.floor / 90); // the higher the floor, the lower the roofs outside
  for (const e of edges) {
    const w = e.x2 - e.x1;
    if (e.out === 'n') {
      const y = e.y1, Z = T.storey; g += R(e.x1, y - Z, w, Z, '#0a1020') + R(e.x1, y - 14, w, 14, '#2b3f73', op(0.28));
      let win = ['', '', '']; for (let x = e.x1; x < e.x2; ) { const bw = Math.min(9 + r() * 12, e.x2 - x), bh = Math.min(Z - 1, (8 + r() * 24) * sky + 3); g += R(x, y - bh, bw, bh, choose(r, ['#101a2b', '#14213a', '#0c1422'])); for (let k = 0; k < bh / 4; k++) if (r() < 0.6 && bw > 5) win[Math.floor(r() * 3)] += `M${x + 1.5 + r() * (bw - 4)} ${y - bh + 2 + r() * (bh - 5)}h1.3v1h-1.3Z`; x += bw; }
      g += win.map((d, i) => P(d, ['#f2c85a', '#5ff5e6', '#ff6d8a'][i], op(0.8))).join('');
      for (let x = e.x1 + 12; x < e.x2; x += 24) g += R(x - 0.7, y - Z, 1.4, Z, '#4b586e');
      g += R(e.x1, y - 3, w, 3, '#3a4559') + R(e.x1, y - 3, w, 0.7, '#7d8ca6') + R(e.x1 - 2, y - Z - 3, w + 4, 3, '#3a4559') + R(e.x1 - 2, y - Z - 3, w + 4, 0.8, '#8b98b0') + R(e.x1, y - 17, w, 0.8, '#4b586e');
    } else if (e.out === 's') { g += R(e.x1 - 3, e.y1, w + 6, 5, '#2a313f') + R(e.x1 - 3, e.y1, w + 6, 0.9, '#8b98b0') + R(e.x1 - 3, e.y1 + 5, w + 6, T.ledge, '#0c1018'); for (let x = e.x1 + 12; x < e.x2; x += 24) g += R(x, e.y1 + 5, 1, T.ledge, '#1b2230') + R(x + 4, e.y1 + 7, 14, 5, r() < 0.3 ? '#2e6d78' : '#121a27'); }
    else { const x = e.out === 'w' ? e.x1 - 3 : e.x1, y = e.y1 - T.storey - 3; g += R(x, y, 3, e.y2 - y, '#323b4c') + R(x, y, 0.8, e.y2 - y, '#8b98b0', op(e.out === 'w' ? 1 : 0.6)); for (let k = e.y1 + 12; k < e.y2; k += 24) g += R(x, k, 3, 1, '#12161e'); }
  }

  // ---- the core
  for (const q of cores) {
    const [front, foot, edge] = K.core, b = q.y + q.h, south = q.doors.filter((d) => d.face === 's'), Z = T.storey;
    if (q.solid) { // against the far glass: a roof with its ducts, nobody can stand behind it
      const top = q.y - Z; g += R(q.x, top, q.w, q.h, '#171c26') + L(`M${q.x + 2} ${top + 2}h${q.w - 4}v${q.h - 4}h${4 - q.w}Z`, '#232a37', 0.8) + R(q.x + 6, top + 10, q.w - 12, 7, '#2b3341') + R(q.x + 6, top + 10, q.w - 12, 0.8, '#4b586e') + R(q.x + 6, top + 15, q.w - 12, 2, '#1a202b') + L(times((q.w - 14) / 8, (i) => `M${q.x + 12 + i * 8} ${top + 10}v7`), '#1a202b', 0.7) + box(q.x + 11, top + 28, 14, Math.min(8, q.h - 32), 5, '#3a4557', '#232a37', '#59637a') + (q.w > 60 ? box(q.x + q.w - 28, top + 28, 17, 9, 6, '#3a4557', '#232a37', '#59637a') + C(q.x + q.w - 19, top + 26.4, 2.6, '#171c26') : '');
    } else g += coreInside(q, site, K);
    if (q.solid || south.length) { // the wall towards us, full height, with its doors in it
      let s = R(q.x, b - Z, q.w, Z, front) + R(q.x, b - Z, q.w, 7, '#000', op(0.12)) + R(q.x, b - Z, q.w, 1, edge) + R(q.x, b - 2.4, q.w, 2.4, foot) + L(times(q.w / 22, (i) => `M${q.x + 11 + i * 22} ${b - Z + 7}V${b - 2.4}`), foot, 0.6, op(0.6));
      for (const d of south) s += d.kind === 'stair' ? stairDoorFront(d.at - 8, b, 16) : liftDoors(d.at - (d.len > 24 ? 12 : d.len / 2), b, Math.min(24, d.len), d.kind === 'service' ? 'S' : site.floor);
      const calls = south.filter((d) => d.kind !== 'stair'); if (calls.length > 1) { const x = (calls[0].at + calls.at(-1).at) / 2; s += R(x - 1.5, b - 14, 3, 5, '#0c1018') + C(x, b - 12.4, 0.7, TEAL) + C(x, b - 10.4, 0.7, '#5b6577'); }
      put('core', q.x, b - 3, q.w, 3, Z - 3, s, { shade: 18 });
    } else for (const [a, c] of lengths(q.x, q.x + q.w)) put('core', a, b - 2.6, c - a, 2.6, T.wall, box(a, b - 2.6, c - a, 2.6, T.wall, edge, front, '#c4cad3') + wallBits(a, c, b, r));
    // its other walls are cut to the waist, open where a door is
    if (!q.solid) {
      const side = (face) => q.doors.filter((d) => d.face === face).sort((a, c) => a.at - c.at), cut = (lo, hi, ds) => { const out = []; let at = lo; for (const d of ds) { if (d.at - d.len / 2 > at) out.push([at, d.at - d.len / 2]); at = d.at + d.len / 2; } if (at < hi) out.push([at, hi]); return out; };
      for (const [a, c] of cut(q.x, q.x + q.w, side('n'))) for (const [u, v] of lengths(a, c)) put('core', u, q.y, v - u, 2.6, T.wall, box(u, q.y, v - u, 2.6, T.wall, edge, front, '#c4cad3'), { fades: true });
      for (const d of side('n')) { const x = d.at - d.len / 2; put('door', x, q.y, d.len, 2.6, 6, box(x, q.y, d.len / 2 - 0.3, 2.6, 6, '#a5b1c5', '#6a7689', '#dfe6f2') + box(x + d.len / 2 + 0.3, q.y, d.len / 2 - 0.3, 2.6, 6, '#8793a8', '#59657a', '#c4cad3') + R(x, q.y - 6.6, d.len, 1.1, TEAL), { shade: 0 }); }
      for (const face of ['w', 'e']) { const x = face === 'w' ? q.x : q.x + q.w - 2.6;
        for (const [a, c] of cut(q.y, b, side(face))) put('core', x, a, 2.6, c - a, T.wall, box(x, a, 2.6, c - a, T.wall, edge, front, '#c4cad3'));
        for (const d of side(face)) { const a = d.at - d.len / 2, stair = d.kind === 'stair', lx = face === 'w' ? x : x + 1.6; put('door', x, a, 2.6, d.len, 6, box(x, a, 2.6, d.len, 6, stair ? '#c49a35' : '#a5b1c5', stair ? '#7d6120' : '#59657a', stair ? '#f1cc6a' : '#dfe6f2') + R(x, a - 6 + d.len / 2, 2.6, 0.7, '#262d3a') + R(lx, a - 6, 1, d.len, stair ? '#5fe0a5' : TEAL) + (stair ? R(x + 0.9, a - 20, 0.8, 14, '#59637a') + exitSign(x + 1.3, a - 23, 10) : ''), { shade: 0 }); } }
    }
  }

  // ---- the rooms' walls, cut to the waist; a length that leaves the fight's ground is two things, so its far part stays in the dark
  const parts = (lo, hi, a, b) => { const out = []; let at = lo; for (const c of [a, b]) if (c - at > 4 && hi - c > 4) { out.push([at, c]); at = c; } return [...out, [at, hi]]; }; // never a sliver
  for (const s of site.shapes) {
    if (s.t !== 'line' || (s.cls !== 'sp-wall' && s.cls !== 'sp-glass')) continue;
    const glass = s.cls === 'sp-glass', x1 = Math.min(s.x1, s.x2), x2 = Math.max(s.x1, s.x2), y1 = Math.min(s.y1, s.y2), y2 = Math.max(s.y1, s.y2), [t, f, e] = K.wall, z = glass ? T.glass : T.wall;
    if (y1 === y2) for (const [a, b] of parts(x1, x2, lit.x, lit.x + lit.w)) {
      const w = b - a, y = y1;
      if (glass) { const k = Math.max(1, Math.round(w / 20)); let v = R(a, y - z, w, z, '#7fe9ff', op(0.09)) + R(a, y - z, w, 1, '#9deefc') + R(a, y - 1.4, w, 1.6, '#4d6f80') + times(k + 1, (i) => R(a + (i * w) / k - 0.4, y - z, 0.9, z, '#5b8395')); for (let x = a + 5; x < b - 10; x += 21) v += P(`M${x} ${y - 2}l7 ${4 - z}h3l-7 ${z - 4}Z`, '#dffaff', op(0.12)); put('glass', a, y - 1, w, 1.2, z, v, { shade: 0, through: true }); }
      else for (const [c, d] of lengths(a, b)) put('wall', c, y - 2.4, d - c, 2.8, z, box(c, y - 2.4, d - c, 2.8, z, t, f, e) + R(c, y - 2.2, d - c, 1, '#0d1118', op(0.6)) + wallBits(c, d, y, r), { fades: true });
    } else for (const [a, b] of parts(y1, y2, lit.y, lit.y + lit.h)) {
      if (glass) put('glass', x1 - 0.8, a, 1.6, b - a, z, R(x1 - 0.8, a - z, 1.6, b - a, '#9deefc', op(0.4)) + R(x1 - 0.8, b - z, 1.6, z, '#7fb7c6', op(0.8)), { shade: 0, through: true });
      else put('wall', x1 - 1.3, a, 2.6, b - a, z, box(x1 - 1.3, a, 2.6, b - a, z, t, f, e));
    }
  }
  // ---- the rooms' doorways: a frame as tall as a door across the way we look, two lit posts where it is seen edge on
  for (const q of site.rooms) {
    const target = q.id === site.fight?.target, glass = q.kind === 'meeting' || q.kind === 'office' || q.kind === 'dining', c = glass ? '#5b8395' : '#79879f', on = target ? RED : glass ? TEAL : '#d9b36a', [x, y] = q.door;
    if (q.side === 'n' || q.side === 's') { const z = T.door; put('door', x - 9.5, y - 2, 19, 2.4, z, R(x - 9.6, y - z, 2.2, z, c) + R(x + 7.4, y - z, 2.2, z, c) + R(x - 9.6, y - z - 2.4, 19.2, 3, c) + R(x - 7, y - z - 0.2, 14, 0.9, on), { up: 2.4, shade: 0, through: true }); g += P(`M${x - 7} ${y}h14l5 ${q.side === 'n' ? 14 : -14}h-24Z`, on, op(0.1)); }
    else { const dx = q.side === 'w' ? 1 : -1; for (const k of [-9.4, 7.4]) put('door', x - 1.6, y + k, 3.2, 2, 15, box(x - 1.6, y + k, 3.2, 2, 15, on, c, '#c4cad3'), { shade: 0 }); g += R(x - 1.2, y - 7.4, 2.4, 14.8, on, op(0.6)) + mat(x, y, 7.4, -dx, on) + P(`M${x} ${y - 7}v14l${dx * 15} 5v-24Z`, on, op(0.1)); }
  }
  // ---- pillars and the pieces
  for (const s of site.shapes) if (s.cls === 'sp-pillar') put('pillar', s.x, s.y, s.w, s.h, T.pillar, box(s.x, s.y, s.w, s.h, T.pillar, '#5d6a80', '#39435a', '#97a5be') + R(s.x + s.w / 2 - 1, s.y + s.h - 24, 2, 20, K.light, op(0.75)) + R(s.x, s.y + s.h - 4, s.w, 4, '#e0b23e', op(0.55)), { fades: true });
  for (const p of site.furniture) {
    const t = tiltPiece(p.id), svg = t.draw(p.x, p.y, p.w, p.h, { r: hashRng('piece', site.tower, site.floor, p.id, p.x, p.y), back: backOf(site, p), wood: K.wood });
    put(p.id, p.x, p.y, p.w, p.h, t.z, svg, { up: t.up, fades: t.fades, flat: !!t.flat, ref: 'piece', shade: t.flat ? 0 : t.thin ? 4 : t.z });
  }

  // ---- what the fight is among stands; the rest is drawn flat with the ground, under the dark
  all.sort((a, b) => a.base - b.base || a.x - b.x);
  // Whoever comes in from beyond the ground passes between what stands on the way there, so that stands too, faintly.
  const ways = [...(site.fight?.entrances ?? []), site.fight?.helpDoor].filter(Boolean).map(([x, y]) => { const nx = Math.max(lit.x, Math.min(lit.x + lit.w, x)), ny = Math.max(lit.y, Math.min(lit.y + lit.h, y)); return { x: Math.min(x, nx) - 8, y: Math.min(y, ny) - 6, w: Math.abs(x - nx) + 16, h: Math.abs(y - ny) + 30, on: nx === x && ny === y }; }).filter((q) => !q.on);
  const inLight = (q) => shared(q, lit) >= q.w * q.h * 0.25, stands = (q) => !q.flat && (inLight(q) || ways.some((a) => overlap(a, q)));
  let shade = ''; for (const q of all) if (q.shade) shade += cast(q.x, q.y, q.w, q.h, q.shade);
  const far = all.filter((q) => !stands(q));
  const rugs = far.filter((q) => q.flat), rest = far.filter((q) => !q.flat);
  const ground = g + rugs.map((q) => q.svg).join('') + P(shade, '#020306', `${op(0.45)} class="tm-shade"`) + rest.map((q) => q.svg).join('');
  const bare = ({ svg, shade: s, ref, ...q }) => ({ ...q, piece: !!ref }); // eslint-disable-line no-unused-vars
  return {
    ground: tidy(ground), dark: tidy(darkOf(site, lit, edges)), things: all.filter(stands).map((q) => ({ ...bare(q), ...(inLight(q) ? {} : { dim: true }), svg: tidy(q.svg) })), far: far.map(bare),
    labels: placeOnFloor(site, all, lit, cores), box: view,
  };
}

/** The dark beyond the fight's ground, with a little light at each way in; as siteplan.js darkSvg, but the light climbs the far glass. */
function darkOf(site, q, edges) {
  if (!site.fight?.ground) return '';
  const id = `tm-lit-${site.tower}-${site.floor}`, Z = TILT.storey;
  let holes = R(q.x + 2, q.y + 2, q.w - 4, q.h - 4, '#000');
  for (const e of edges) {
    const a = Math.max(e.x1, q.x + 2), w = Math.min(e.x2, q.x + q.w - 2) - a;
    if (e.out === 'n' && w > 0 && e.y1 >= q.y - 1 && e.y1 <= q.y + q.h) holes += R(a, e.y1 - Z - 6, w, Z + 10, '#000');
    if (e.out === 's' && w > 0 && Math.abs(e.y1 - q.y - q.h) < 1) holes += R(a, e.y1 - 4, w, TILT.ledge + 10, '#000');
  }
  for (const [x, y] of [...(site.fight.entrances ?? []), site.fight.helpDoor].filter(Boolean)) holes += E(x, y - 6, 15, 19, '#000', op(0.75));
  return `<defs><filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="760" height="640"><rect x="-200" y="-200" width="760" height="640" fill="#fff"/><g filter="url(#${id}-soft)">${holes}</g></mask></defs><rect x="-200" y="-200" width="760" height="640" fill="#030405" opacity=".84" mask="url(#${id})"/>`;
}

/** The site's labels, each moved to the nearest place on open floor (a room's in its room, a lift's or a stair's by its door): clear of whatever stands up, of the walls and of each other. */
export function placeOnFloor(site, all, lit, cores, low = 226, reach = 48) {
  const taken = all.filter((q) => !q.flat && q.kind !== 'glass').map((q) => ({ x: q.x, y: q.top, w: q.w, h: q.base - q.top })), out = [];
  const doors = cores.flatMap((q) => q.doors.map((d) => ({ kind: d.kind, at: { n: [d.at, q.y - 9], s: [d.at, q.y + q.h + 11], w: [q.x - 24, d.at], e: [q.x + q.w + 24, d.at] }[d.face] })));
  const KIND = { LIFTS: 'lift', 'SERVICE LIFT': 'service', STAIRS: 'stair' };
  for (const l of site.labels) {
    const w = labelWidth(l.text), q = site.rooms.find((a) => l.x === a.x + 5 && l.y === a.y + 11), at = (x, y) => ({ x, y: y - 6.5, w, h: 8.5 });
    let best = null;
    const own = q ? [] : doors.filter((d) => d.kind === KIND[l.text]), off = (d) => Math.hypot(d.at[0] - l.x - w / 2, d.at[1] - l.y);
    const door = [...own].sort((a, b) => off(a) - off(b))[0], [lx, ly] = door ? [Math.round(door.at[0] - w / 2), Math.round(door.at[1])] : [l.x, l.y];
    const [x0, x1, y0, y1] = q ? [q.x + 3, Math.max(q.x + 3, q.x + q.w - w - 3), q.y + 9, q.y + q.h - 3] : [lx - reach, lx + reach, ly - 34, ly + 40];
    for (let y = y0; y <= y1; y += 3) for (let x = x0; x <= x1; x += 4) {
      const b = at(x, y); if (b.x < 8 || b.x + w > 352 || b.y < 2 || b.y > low) continue;
      if (!q && (site.rooms.some((a) => overlap(a, b)) || site.shapes.some((s) => s.cls === 'sp-core' && overlap({ x: s.x, y: s.y, w: s.w, h: s.h }, b)))) continue;
      const cover = [...taken, ...out.map((o) => o.b)].reduce((t, a) => t + shared(a, b), 0), dark = lit && shared(lit, b) < w * 4 ? 30 : 0;
      const cost = cover * 3 + dark + Math.hypot(x - lx, y - ly);
      if (!best || cost < best.cost) best = { cost, x, y, b, cover };
    }
    best ??= { x: l.x, y: l.y, b: at(l.x, l.y), cover: 0 };
    out.push({ b: best.b, l: { x: best.x, y: best.y, text: l.text, ...(l.hi ? { hi: true } : {}) } });
  }
  return out.map((o) => o.l);
}
