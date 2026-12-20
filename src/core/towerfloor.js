// A floor of a Glass Heights tower to fight on (phase 5 of drafts/PLAN-map-variety.md; design log "Inside floors to fight on",
// 2026-12-19). Pure and seeded: the same tower and floor number always give the same floor. Ported from the mockup's
// generator (docs/mockups/2026-12-19-inside-fights/towers.mjs, round 2), with the help's way kept off the enemies' side.
//
// The tower's shell (data/towers.js) is the same on every floor; inside it, the floor is laid out fresh:
//   1. rooms along the glass, a run of outside wall at a time: a room, or a stretch left open
//   2. the target (the server room): a wall first, then a room on it big enough, so it moves round the floor
//   3. a door on each room's inner face, clear of the pillars
//   4. the runners' way: off the passenger lift, across the floor to the target's door
//   5. desks back to back in clusters with aisles; the rooms' own pieces
//   6. the fight's ground: the target and the open floor in front of its door; the enemies' ways in (the service lift and the
//      stair nearer the fight), their post out on the floor, and the way the runner sent for comes in (one the enemies don't
//      use, nearer the runners than the enemies)
// A floor must give both sides cover (BAR), or the next roll is tried; the best of TRIES is kept.
//
// towerFloor(towerId, floor) returns a site in data/sites.js's shape (shapes, labels, furniture, paths, points, posts) with
//   inside: true, tower, floor, rooms [{ id, kind, x, y, w, h, side, door }], and
//   fight: { ground (the fight's box), entrances (the enemies' ways in), helpDoor, helpWay ('lift' | 'stair'), target (room id) }.
// 2026-12-20: towerFloor(towerId, floor, room) — the target may be a room other than the server room (a job's INSIDE_FIGHTS `room`:
// the study, the records room), fitted from TARGET_FIT; the rest of the floor is laid out as for the server room.
// Slice 2 (2026-12-19): the rooms' walls block spots (core/fightspots.js reads wall lines on a site with inside: true), so hidden
// blocks are kept only where no wall stands (the open floor beyond the fight's ground, the core, the city below); stageSpots
// takes the ways in and the help's door from site.fight. Played by one job for now: Relay Courier's dig-in (core/multimap.js
// runSite, insideFloor).
import { hashRng, hash01, pick } from './rng.js';
import { FURNITURE } from '../data/furniture.js';
import { furnishRoom } from './furnish.js';
import { stageSpots, stageNeed } from './fightmap.js';
import { TOWERS, TOWER_W as W, TOWER_H as H, TOWER_ROOMS, TOWER_OTHER_ROOMS, INSIDE_FIGHTS } from '../data/towers.js';

const LIGHT = '#3de8d8';
const CARPET = '#151a22', SERVER = '#101820', GLASSROOM = '#141c24', SOLIDROOM = '#13161c', OUTSIDE = '#06080b';
/** The bar a floor must meet: covered spots for each side, and the two sides this far apart. */
export const BAR = { crew: 3, guards: 2, apart: 70 };
const TRIES = 16;

const box = (x, y, w, h) => ({ x, y, w, h });
const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });
const wall = (x1, y1, x2, y2, cls = 'sp-wall') => ({ t: 'line', cls, x1, y1, x2, y2 });
const hidden = (cls, q) => ({ ...rect(cls, q.x, q.y, q.w, q.h), hidden: true });
const between = (r, lo, hi) => Math.round(lo + r() * (hi - lo));
const centre = (q) => [Math.round(q.x + q.w / 2), Math.round(q.y + q.h / 2)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const inBox = (p, q, m = 0) => p[0] >= q.x + m && p[0] <= q.x + q.w - m && p[1] >= q.y + m && p[1] <= q.y + q.h - m;
const OUT = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
/** A point a step out of a door that faces this way. */
export const outOf = ([x, y], face, d = 14) => [x + OUT[face][0] * d, y + OUT[face][1] * d];
const across = (q) => q.inner === 'n' || q.inner === 's'; // the inner face runs east-west

function wallWithGaps(x1, y1, x2, y2, gaps, cls) {
  const v = x1 === x2;
  const out = [];
  let at = v ? y1 : x1;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > at) out.push(v ? wall(x1, at, x1, a, cls) : wall(at, y1, a, y1, cls));
    at = b;
  }
  const hi = v ? y2 : x2;
  if (at < hi) out.push(v ? wall(x1, at, x1, hi, cls) : wall(at, y1, hi, y1, cls));
  return out;
}
function curtain(F, outline) {
  if (outline) { // a floor that is not a plain box (the corner tower): the glass along each edge, a mullion every 24
    const m = [];
    outline.forEach(([x1, y1], i) => {
      const [x2, y2] = outline[(i + 1) % outline.length];
      const len = Math.hypot(x2 - x1, y2 - y1);
      for (let d = 12; d < len; d += 24) {
        const [x, y] = [x1 + ((x2 - x1) * d) / len, y1 + ((y2 - y1) * d) / len];
        m.push(x1 === x2 ? rect('sp-mullion', x - 1.2, y - 0.6, 2.4, 1.2) : rect('sp-mullion', x - 0.6, y - 1.2, 1.2, 2.4));
      }
    });
    return [{ t: 'poly', cls: 'sp-curtain', closed: true, points: outline }, ...m];
  }
  const m = [];
  for (let x = F.x + 12; x < F.x + F.w; x += 24) m.push(rect('sp-mullion', x - 0.6, F.y - 1.2, 1.2, 2.4), rect('sp-mullion', x - 0.6, F.y + F.h - 1.2, 1.2, 2.4));
  for (let y = F.y + 12; y < F.y + F.h; y += 24) m.push(rect('sp-mullion', F.x - 1.2, y - 0.6, 2.4, 1.2), rect('sp-mullion', F.x + F.w - 1.2, y - 0.6, 2.4, 1.2));
  return [rect('sp-curtain', F.x, F.y, F.w, F.h), ...m];
}

/** A room against the glass on this side; `inner` is the face it opens onto the floor by. */
function roomOn(F, side, pos, L, D) {
  const q = side === 'n' ? box(pos, F.y, L, D) : side === 's' ? box(pos, F.y + F.h - D, L, D) : side === 'w' ? box(F.x, pos, D, L) : box(F.x + F.w - D, pos, D, L);
  return { ...q, side, inner: { n: 's', s: 'n', w: 'e', e: 'w' }[side] };
}
/** The point t along a room's inner face. */
const onFace = (q, t) => (q.inner === 's' ? [q.x + t, q.y + q.h] : q.inner === 'n' ? [q.x + t, q.y] : q.inner === 'e' ? [q.x + q.w, q.y + t] : [q.x, q.y + t]);
const faceLen = (q) => (across(q) ? q.w : q.h);
const depthOf = (q) => (across(q) ? q.h : q.w);

/** A room's walls: its inner face with a gap for the door, and its ends where they stand out on the floor (glass for a meeting
 *  room or an office, solid for the rest). Lines (sp-wall, sp-glass): core/fightspots.js keeps spots on their side of them. */
function roomWalls(F, q) {
  const cls = TOWER_ROOMS[q.kind].glass ? 'sp-glass' : 'sp-wall';
  const [a, b] = [onFace(q, 0), onFace(q, faceLen(q))];
  const at = across(q) ? q.door[0] : q.door[1];
  const out = wallWithGaps(a[0], a[1], b[0], b[1], [[at - 8, at + 8]], cls);
  if (across(q)) {
    if (q.x > F.x) out.push(wall(q.x, q.y, q.x, q.y + q.h, cls));
    if (q.x + q.w < F.x + F.w) out.push(wall(q.x + q.w, q.y, q.x + q.w, q.y + q.h, cls));
  } else {
    if (q.y > F.y) out.push(wall(q.x, q.y, q.x + q.w, q.y, cls));
    if (q.y + q.h < F.y + F.h) out.push(wall(q.x, q.y + q.h, q.x + q.w, q.y + q.h, cls));
  }
  return out;
}

/** A piece in a room against the glass, in the room's own frame: `u` along the door's face (from its start; negative from its end),
 *  `v` in from that face ('back': against the glass), turned with the room. */
function inRoom(q, id, u, v) {
  const f = FURNITURE[id];
  const [w, h] = across(q) ? [f.w, f.h] : [f.h, f.w];
  const len = faceLen(q), deep = depthOf(q);
  const uu = u < 0 ? len + u - (across(q) ? w : h) : u;
  const vv = v === 'back' ? deep - (across(q) ? h : w) - 4 : v;
  if (q.inner === 'n') return { id, w, h, x: q.x + uu, y: q.y + vv }; // a room on the south glass opens north
  if (q.inner === 's') return { id, w, h, x: q.x + uu, y: q.y + q.h - vv - h };
  if (q.inner === 'w') return { id, w, h, x: q.x + vv, y: q.y + uu };
  return { id, w, h, x: q.x + q.w - vv - w, y: q.y + uu };
}
/** The pieces a target room other than the server room is fitted with (2026-12-20; the inside-next mockup's part a): each a list of
 *  places [id, u, v] for inRoom, the first that fits taken; a piece with no place clear of the door's way, the pillars, the room's walls
 *  and the pieces already in is left out. */
const TARGET_FIT = {
  // Penthouse Heist's study: bookcases along the glass, a desk on a rug, the vault (a safe and a locker) against a side wall.
  study: [
    [['shelving', 6, 'back']], [['shelving', -6, 'back']], [['rug', 24, 18], ['rug', -24, 18]], [['desk', 30, 20], ['desk', -30, 20]],
    [['safe', -8, 12], ['safe', 8, 12], ['safe', -8, 26], ['safe', 8, 26]], [['gunLocker', -8, 28], ['gunLocker', 8, 28], ['gunLocker', -22, 12], ['gunLocker', 22, 12]],
  ],
  // A Clean Record's records room: the terminal and a filing wall at the back, the nurses' station counter by the door.
  records: [
    [['terminal', 10, 'back'], ['terminal', -10, 'back']], [['shelving', -6, 'back'], ['shelving', 6, 'back']],
    [['barCounter', -8, 10], ['barCounter', 8, 10], ['barCounter', -8, 22], ['barCounter', 8, 22], ['barCounter', -8, 32], ['barCounter', 8, 32]],
  ],
};

/** A room's pieces by kind: racks in rows in the server room, a holo table in a meeting room, the pack's kits for the rest. */
function fitRoom(r, q, kind, door, keepOut) {
  const keep = [box(door[0] - 14, door[1] - 14, 28, 28), ...keepOut];
  if (TARGET_FIT[kind]) {
    const out = [];
    const fits = (b) => {
      const inside = b.x >= q.x + 3 && b.y >= q.y + 3 && b.x + b.w <= q.x + q.w - 3 && b.y + b.h <= q.y + q.h - 3;
      const under = b.id === 'desk' ? out.filter((z) => z.id !== 'rug') : out; // the desk stands on the rug
      return inside && !keep.some((z) => overlap(b, z)) && !under.some((z) => overlap(b, z, 2));
    };
    for (const places of TARGET_FIT[kind]) {
      const b = places.map(([id, u, v]) => inRoom(q, id, u, v)).find(fits);
      if (b) out.push(b);
    }
    return out;
  }
  if (kind === 'server') {
    const out = [];
    const along = q.w >= q.h; // racks stand across the room's long side, in rows
    const rows = Math.max(1, Math.floor(((along ? q.h : q.w) - 26) / 38));
    for (let i = 0; i < rows; i++) {
      for (let k = 0; k < 6; k++) {
        const b = along ? { id: 'serverRack', x: q.x + 12 + k * 22, y: q.y + 10 + i * 40, w: 12, h: 30 } : { id: 'serverRack', x: q.x + 10 + i * 40, y: q.y + 12 + k * 22, w: 30, h: 12 };
        if (b.x + b.w > q.x + q.w - 8 || b.y + b.h > q.y + q.h - 8 || keep.some((z) => overlap(b, z, 4))) continue;
        out.push(b);
      }
    }
    for (const [x, y] of [[q.x + q.w - 38, q.y + q.h - 22], [q.x + 8, q.y + q.h - 22], [q.x + q.w - 38, q.y + 8]]) {
      const b = { id: 'terminal', w: 30, h: 16, x, y };
      if (!keep.some((z) => overlap(b, z, 2)) && !out.some((z) => overlap(b, z, 3))) { out.push(b); break; }
    }
    return out;
  }
  if (kind === 'meeting') {
    const t = { id: 'holoTable', w: 26, h: 18, x: Math.round(q.x + q.w / 2 - 13), y: Math.round(q.y + q.h / 2 - 9) };
    if (keep.some((z) => overlap(t, z))) return [];
    const extra = q.w * q.h > 4200 ? furnishRoom(r, q, 'office', [...keep, box(t.x - 6, t.y - 6, 38, 30)]).filter((p) => ['plant', 'sofa', 'aquarium'].includes(p.id)) : [];
    return [t, ...extra];
  }
  if (kind === 'pantry') {
    const out = [];
    for (const id of ['fridge', 'sink', 'stools', 'roundTable']) {
      const f = FURNITURE[id];
      for (let k = 0; k < 20; k++) {
        const b = { id, w: f.w, h: f.h, x: between(r, q.x + 5, q.x + q.w - f.w - 5), y: between(r, q.y + 5, q.y + q.h - f.h - 5) };
        if (keep.some((z) => overlap(b, z)) || out.some((z) => overlap(b, z, 3))) continue;
        out.push(b); break;
      }
    }
    return out;
  }
  return furnishRoom(r, q, kind, keep);
}

/** Desks back to back in clusters of four (two where four won't fit), packed row by row with an aisle between; now and then a
 *  sofa and a plant, or a cluster's place left empty. Clear of everything in `blocked`. */
function openFloor(r, F, blocked) {
  const out = [];
  const turned = r() < 0.4; // the desks face east-west on this floor
  const aisle = between(r, 14, 22);
  const four = turned ? [[0, 0], [20, 0], [0, 26], [20, 26]].map(([x, y]) => [x, y, 18, 26]) : [[0, 0], [26, 0], [0, 20], [26, 20]].map(([x, y]) => [x, y, 26, 18]);
  const two = four.slice(0, 2);
  const sofa = [[0, 6, 30, 14, 'sofa'], [36, 8, 9, 9, 'plant']];
  const clear = (b) => !blocked.some((z) => overlap(b, z)) && !out.some((z) => overlap(b, z, z.id === 'desk' && b.id === 'desk' ? aisle : 8));
  const fits = (x, y, set) => set.every(([dx, dy, w, h, id = 'desk']) => clear({ id, x: x + dx, y: y + dy, w, h }) && x + dx + w <= F.x + F.w - 6 && y + dy + h <= F.y + F.h - 6);
  const ox = between(r, 0, 5), oy = between(r, 0, 5);
  for (let y = F.y + 8 + oy; y < F.y + F.h - 20; y += 6) {
    for (let x = F.x + 8 + ox; x < F.x + F.w - 20; x += 6) {
      const roll = r();
      const set = roll < 0.07 ? sofa : fits(x, y, four) ? four : roll < 0.8 ? two : null;
      if (!set || !fits(x, y, set)) continue;
      if (roll > 0.9 && set !== sofa) { out.push({ id: 'gap', x, y, w: 40, h: 30 }); continue; }
      out.push(...set.map(([dx, dy, w, h, id = 'desk']) => ({ id, x: x + dx, y: y + dy, w, h })));
    }
  }
  for (let k = 0; k < 6; k++) { // a few plants against the glass
    const b = { id: 'plant', w: 9, h: 9, x: k % 2 ? F.x + 4 : F.x + F.w - 13, y: between(r, F.y + 8, F.y + F.h - 17) };
    if (r() < 0.5 && !blocked.some((z) => overlap(b, z, 2)) && !out.some((z) => overlap(b, z, 4))) out.push(b);
  }
  return out.filter((p) => p.id !== 'gap');
}

/** One roll at a floor: its layout and fight ground, or null if this roll can't hold a fight. */
function layFloor(T0, key, target = 'server') {
  const r = hashRng('tower', T0.id, key);
  const { F } = T0;
  const liftWay = T0.ways.find((w) => w.kind === 'lift');
  const keep = [
    ...T0.ways.map((w) => { const [x, y] = outOf(w.at, w.face, 18); return box(x - 22, y - 22, 44, 44); }),
    ...T0.ways.filter((w) => w.kind === 'lift').map((w) => { const [x, y] = outOf(w.at, w.face, 20); return box(x - 44, y - 20, 88, 40); }),
  ];
  const solid = T0.solid.map((q) => box(q.x - 2, q.y - 2, q.w + 4, q.h + 4));
  const pills = T0.pillars.map(([x, y]) => box(x - 8, y - 8, 16, 16));
  // 1. Rooms along the glass.
  const rooms = [];
  for (const run of T0.runs.map((x) => ({ ...x, o: r() })).sort((a, b) => a.o - b.o)) {
    let pos = run.a;
    while (run.b - pos >= 56) {
      if (r() < 0.32) { pos += between(r, 28, 84); continue; }
      let L = Math.min(between(r, 62, 132), run.b - pos);
      if (run.b - pos - L < 44) L = run.b - pos;
      if (L > 150) L = between(r, 70, 120);
      let placed = null;
      for (const D of [between(r, 48, 80), 60, 46]) {
        const q = roomOn(F, run.side, pos, L, D);
        if (![...solid, ...keep, ...rooms].some((z) => overlap(q, z))) { placed = q; break; } // a pillar may stand in a room
      }
      if (placed) { rooms.push(placed); pos += L; } else pos += 18;
    }
  }
  // 2. The target: a wall first, then a room on it deep, long and wide enough for its label.
  const cands = rooms.filter((q) => faceLen(q) >= 70 && depthOf(q) >= 54 && q.w >= 72);
  if (!cands.length || rooms.length < 2) return null;
  const wallOf = pick(r, [...new Set(cands.map((c) => c.side))]);
  const T = pick(r, cands.filter((q) => q.side === wallOf));
  rooms.forEach((q, i) => { q.kind = q === T ? target : pick(r, TOWER_OTHER_ROOMS); q.id = `r${i}`; });
  // 3. Doors.
  for (const q of rooms) {
    const len = faceLen(q);
    for (let k = 0; k < 8 && !q.door; k++) {
      const t = between(r, 16, len - 16);
      const d = onFace(q, t);
      const [fx, fy] = outOf(d, q.inner, 14);
      const front = box(fx - 10, fy - 10, 20, 20);
      if (!pills.some((z) => overlap(front, z)) && ![...rooms, ...solid].some((z) => z !== q && overlap(front, z))) { q.door = d; q.t = t; }
    }
    if (!q.door) { if (q === T) return null; q.t = Math.round(len / 2); q.door = onFace(q, q.t); }
    q.walls = roomWalls(F, q);
  }
  // 4. The runners' way, off the lift to the target's door.
  const start = outOf(liftWay.at, liftWay.face, 16);
  const end = outOf(T.door, T.inner, 16);
  const lane = (a, b) => box(Math.min(a[0], b[0]) - 10, Math.min(a[1], b[1]) - 10, Math.abs(a[0] - b[0]) + 20, Math.abs(a[1] - b[1]) + 20);
  const inTheWay = [...rooms.filter((q) => q !== T), ...solid, ...pills, ...T0.outside]; // the corner tower's cut corner too
  const hits = (path) => path.slice(1).reduce((n, p, i) => n + inTheWay.filter((z) => overlap(lane(path[i], p), z, -3)).length, 0);
  const step = outOf(start, liftWay.face, 24);
  const route = [[start, [end[0], start[1]], end], [start, [start[0], end[1]], end], [start, step, [end[0], step[1]], end]]
    .map((p, i) => ({ p, n: hits(p), i })).sort((a, b) => a.n - b.n || a.i - b.i)[0].p;
  const lanes = route.slice(1).map((p, i) => lane(route[i], p));
  // 5. Pieces.
  const blocked = [
    ...rooms.map((q) => box(q.x - 10, q.y - 10, q.w + 20, q.h + 20)),
    ...rooms.map((q) => { const [x, y] = outOf(q.door, q.inner, 12); return box(x - 16, y - 16, 32, 32); }),
    ...solid.map((q) => box(q.x - 8, q.y - 8, q.w + 16, q.h + 16)), ...keep, ...pills.map((q) => box(q.x - 2, q.y - 2, q.w + 4, q.h + 4)), ...lanes, ...T0.outside,
  ];
  const desks = openFloor(r, F, blocked);
  const furniture = [...desks];
  for (const q of rooms) furniture.push(...fitRoom(r, q, q.kind, q.door, pills));
  // 6. The fight's ground: the target and the open floor in front of its door.
  const deep = 150, wide = 70;
  const front = across(T)
    ? box(T.x - wide, T.inner === 's' ? T.y + T.h : T.y - deep, T.w + wide * 2, deep)
    : box(T.inner === 'e' ? T.x + T.w : T.x - deep, T.y - wide, deep, T.h + wide * 2);
  const clip = (q) => { const x = Math.max(F.x, q.x), y = Math.max(F.y, q.y); return box(x, y, Math.min(F.x + F.w, q.x + q.w) - x, Math.min(F.y + F.h, q.y + q.h) - y); };
  const fb = clip(front);
  const x0 = Math.min(fb.x, T.x), y0 = Math.min(fb.y, T.y);
  const ground = clip(box(x0, y0, Math.max(fb.x + fb.w, T.x + T.w) - x0, Math.max(fb.y + fb.h, T.y + T.h) - y0));
  const svc = T0.ways.find((w) => w.kind === 'service');
  const stairs = T0.ways.filter((w) => w.kind === 'stair').sort((a, b) => dist(a.at, end) - dist(b.at, end));
  const enemyWays = [svc, stairs[0]];
  // The enemies' post: out on the floor in front of the door, towards their ways in, clear of the rooms, the shell and the pieces.
  const toward = [0, 1].map((i) => (outOf(enemyWays[0].at, enemyWays[0].face, 20)[i] + outOf(enemyWays[1].at, enemyWays[1].face, 20)[i]) / 2);
  const dir = OUT[T.inner];
  const solidAll = [...rooms.filter((q) => q !== T), ...solid, ...pills, ...desks, ...T0.outside];
  let post = null;
  for (const d of [130, 115, 100, 145, 85]) {
    for (const s of [0, 0.3, -0.3, 0.6, -0.6]) {
      const v = [toward[0] - end[0], toward[1] - end[1]];
      const n = Math.hypot(...v) || 1;
      const u = [v[0] / n + dir[0] * 1.2 - (v[1] / n) * s, v[1] / n + dir[1] * 1.2 + (v[0] / n) * s];
      const m = Math.hypot(...u);
      const p = [Math.round(end[0] + (u[0] / m) * d), Math.round(end[1] + (u[1] / m) * d)];
      if (inBox(p, ground, 12) && !inBox(p, T) && !solidAll.some((z) => inBox(p, box(z.x - 6, z.y - 6, z.w + 12, z.h + 12)))) { post = p; break; }
    }
    if (post) break;
  }
  // Else the clear point of the ground at least 80 from the door that is nearest their ways in.
  const clearAt = (p) => !inBox(p, T, -4) && !solidAll.some((z) => inBox(p, box(z.x - 6, z.y - 6, z.w + 12, z.h + 12)));
  if (!post) {
    for (let y = ground.y + 12; y <= ground.y + ground.h - 12; y += 8) {
      for (let x = ground.x + 12; x <= ground.x + ground.w - 12; x += 8) {
        const p = [x, y];
        if (dist(p, end) >= 80 && clearAt(p) && (!post || dist(p, toward) < dist(post, toward))) post = p;
      }
    }
  }
  if (!post) return null;
  // The runner sent for comes in by a way the enemies don't use, nearer the runners than the enemies (else the one furthest from
  // the enemies), the nearest such to the runners.
  const free = T0.ways.filter((w) => !enemyWays.includes(w));
  const ours = free.filter((w) => dist(w.at, end) <= dist(w.at, post)).sort((a, b) => dist(a.at, end) - dist(b.at, end));
  const helpWay = ours[0] ?? [...free].sort((a, b) => dist(b.at, post) - dist(a.at, post))[0];
  // Fight geometry, hidden. The rooms' walls are drawn lines that block spots (core/fightspots.js, site.inside: a spot on the far
  // side of a wall is out unless a doorway lets it through), so the other rooms need no blocks. Blocked still: the open floor
  // beyond the fight's ground (no wall stands there), the core and the city beyond the glass. The target's wall either side of
  // its door is full cover, so the runners dig in round the door.
  const block = [
    box(0, 0, W, ground.y), box(0, ground.y + ground.h, W, H - ground.y - ground.h), box(0, ground.y, ground.x, ground.h), box(ground.x + ground.w, ground.y, W - ground.x - ground.w, ground.h),
    ...T0.solid, ...T0.outside,
  ].filter((q) => q.w > 0 && q.h > 0);
  const strip = (t0, t1) => { const [a, b] = [onFace(T, t0), onFace(T, t1)]; return box(Math.min(a[0], b[0]) - 1.5, Math.min(a[1], b[1]) - 1.5, Math.abs(a[0] - b[0]) + 3, Math.abs(a[1] - b[1]) + 3); };
  const faceWalls = [T.t - 10 > 6 && strip(0, T.t - 10), faceLen(T) - T.t - 10 > 6 && strip(T.t + 10, faceLen(T))].filter(Boolean);
  const geo = [
    ...block.map((q) => hidden('sp-block', q)), ...faceWalls.map((q) => hidden('sp-cover', q)),
    ...furniture.filter(({ id }) => FURNITURE[id].cover).map((q) => hidden('sp-cover', q)),
    ...T0.pillars.map(([x, y]) => ({ ...hidden('sp-cover', box(x - 6, y - 6, 12, 12)), grade: 'full' })),
  ];
  return { T, rooms, route, end, furniture, ground, post, enemyWays, helpWay, geo };
}

/** The fight's spots on one roll (core/fightmap.js stageSpots on the roll's fight geometry). */
const stage = (lay) => stageSpots({
  inside: true, furniture: lay.furniture, shapes: [...lay.rooms.flatMap((q) => q.walls), ...lay.geo], paths: { in: [lay.route[0], lay.route[0]], inside: lay.route.slice(0, -1), target: [lay.end, centre(lay.T)] },
  posts: { target: lay.post }, points: { van: lay.route[0], target: centre(lay.T) },
}, 'target', stageNeed(4));

/** A roll whose spots wander deep into a room other than the target (slice 4, 2026-12-19: a side's post by another room's door lets the
 *  doorway step in core/fightspots.js spread its spots across that room) is no floor to fight on: the next roll is tried. */
const wanders = (lay, s) => [...s.crew, ...s.guards].some(({ at }) => lay.rooms.some((q) => q !== lay.T && inBox(at, q, 1) && dist(at, q.door) > 72));

/** How well a roll's spots meet BAR (higher is better; 12 meets it in full). */
const covered = (xs) => xs.filter((x) => x.cover !== 'open').length;
export const barScore = (s) => Math.min(covered(s.crew), BAR.crew + 1) + Math.min(covered(s.guards), BAR.guards + 1) * 2 + (dist(s.anchors.crew, s.anchors.guards) >= BAR.apart ? 2 : 0);
export const meetsBar = (s) => covered(s.crew) >= BAR.crew && covered(s.guards) >= BAR.guards && dist(s.anchors.crew, s.anchors.guards) >= BAR.apart;

/**
 * The floor a run's fight is fought on (data/towers.js INSIDE_FIGHTS): { tower, floor } when this job's fight started by the
 * way-out call `mode` goes inside, else null. The tower (unless the job names one) and the floor (unless its brief does) are hashes of
 * the job's id, so the same job is always in the same building, on the same floor.
 */
export function insideFloorFor(templateId, jobId, mode) {
  const x = INSIDE_FIGHTS[templateId];
  if (!x || x.mode !== mode) return null;
  const towers = x.tower ? [x.tower] : (x.towers ?? Object.keys(TOWERS)).filter((id) => TOWERS[id]);
  if (!towers.length || !TOWERS[towers[0]]) return null;
  const tower = towers.length === 1 ? towers[0] : towers[Math.floor(hashRng('tower', templateId, jobId ?? '')() * towers.length)];
  const room = x.room && x.room !== 'server' ? { room: x.room } : {}; // the target, when the job names one other than the server room
  if (x.floor != null) return { tower, floor: x.floor, ...room };
  const [lo, hi] = x.floors;
  return { tower, floor: lo + Math.floor(hash01('floor', jobId ?? '') * (hi - lo + 1)), ...room };
}

const made = new Map(); // floors already laid out: the same tower and floor always give the same site, and the watch asks often
/** A floor of a tower to fight on (see the top of this file). Throws for an unknown tower. The site is shared: never write to it.
 *  `room`: the target's kind (data/towers.js TOWER_ROOMS; the server room unless the job names another, 2026-12-20). */
export function towerFloor(towerId, floor, room = 'server') {
  room ??= 'server';
  const k = `${towerId}#${floor}#${room}`;
  if (!made.has(k)) { if (made.size > 64) made.clear(); made.set(k, layOut(towerId, floor, room)); }
  return made.get(k);
}

function layOut(towerId, floor, room) {
  const T0 = TOWERS[towerId];
  if (!T0) throw new Error(`no tower ${towerId}`);
  let best = null;
  for (let n = 0; n < TRIES; n++) {
    const lay = layFloor(T0, `${floor}#${n}`, room);
    const spots = lay && stage(lay);
    if (!spots || wanders(lay, spots)) continue;
    const score = barScore(spots);
    if (!best || score > best.score) best = { lay, spots, score, roll: n };
    if (meetsBar(spots)) break;
  }
  if (!best) throw new Error(`no floor ${floor} in tower ${towerId}`); // never on the towers in data/towers.js (tests/towerfloor.test.js)
  const { lay } = best;
  const { F } = T0;
  const { T, rooms, furniture, route, end } = lay;
  const shapes = [rect('sp-floor', 0, 0, W, H, OUTSIDE), rect('sp-floor', F.x, F.y, F.w, F.h, CARPET)];
  const labels = [];
  for (const q of rooms) {
    const kind = TOWER_ROOMS[q.kind];
    shapes.push(rect('sp-floor', q.x, q.y, q.w, q.h, q === T ? SERVER : kind.glass ? GLASSROOM : SOLIDROOM));
    shapes.push(...q.walls);
    shapes.push(across(q) ? rect('sp-indoor', q.door[0] - 8, q.door[1] - 1, 16, 2, '#6a7389') : rect('sp-indoor', q.door[0] - 1, q.door[1] - 8, 2, 16, '#6a7389'));
    if (q === T || q.w >= kind.label.length * 5.6 + 10) labels.push({ x: q.x + 5, y: q.y + 11, text: kind.label, hi: q === T }); // the target's always (RECORDS ROOM may run a little past a narrow room)
  }
  shapes.push(...T0.shapes, ...T0.pillars.map(([x, y]) => rect('sp-pillar', x - 6, y - 6, 12, 12)), ...curtain(F, T0.outline), ...lay.geo);
  const tgt = centre(T);
  const view = [0, 0, W, H];
  return {
    name: T0.name, aria: `Site plan of ${T0.name}, floor ${floor}`, look: 'heights', light: LIGHT,
    paths: { in: [route[0], route[0]], inside: route.slice(0, -1), target: [end, tgt], out: [tgt, ...[...route].reverse()] },
    points: { van: route[0], perch: route[0], target: tgt },
    posts: { in: route[0], inside: route.at(-2), target: lay.post },
    views: { in: view, inside: view, target: view },
    sight: { rifle: [[0, 0], [1, 0], [1, 1]], drone: [[0, 0], [W, 0], [W, H], [0, H]] },
    shapes, labels: [...labels, ...T0.labels], furniture,
    inside: true, tower: towerId, floor,
    rooms: rooms.map(({ id, kind, x, y, w, h, side, door }) => ({ id, kind, x, y, w, h, side, door })),
    fight: {
      ground: lay.ground, target: T.id,
      entrances: lay.enemyWays.map((w) => outOf(w.at, w.face, 4)),
      helpDoor: outOf(lay.helpWay.at, lay.helpWay.face, 4), helpWay: lay.helpWay.kind,
    },
  };
}
