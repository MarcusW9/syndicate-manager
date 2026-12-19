// Round 2: two Glass Heights buildings, each with its own shell, and a generator that lays out every floor fresh inside it.
// Mockup only; nothing in src/ reads this.
//
// The owner's rule (2026-12-19): buildings differ a lot; within one building the core (lifts, stairs, service lift) and the
// pillars stay put on every floor, as in a real tower; every floor's fit-out differs. So:
//   a shell (by hand, one per building)   the floor's outline, the core, the stairs, the lifts, the pillars, and the stretches
//                                          of outside wall that rooms may be built against
//   a floor (generated from building + floor number)   rooms along those walls (one is the job's target), their doors,
//                                          desk clusters on the open floor, the fight's spots, the ways in, the help's door
//
// Each floor comes back in floors.mjs's shape { look, site, rooms, ground }, so build.mjs draws it and capture.mjs stages a
// real engine fight on it. Run `node docs/mockups/2026-12-19-inside-fights/towers.mjs` for the generator's numbers over
// many floors (the README quotes them).
import { hashRng, pick } from '../../../src/core/rng.js';
import { FURNITURE } from '../../../src/data/furniture.js';
import { furnishRoom } from '../../../src/core/furnish.js';
import { stageSpots, stageNeed } from '../../../src/core/fightmap.js';

const W = 360, H = 240;
const LIGHT = '#3de8d8';
const CARPET = '#151a22', SERVER = '#101820', GLASSROOM = '#141c24', SOLIDROOM = '#13161c', STAIR = '#111317', OUTSIDE = '#06080b';

const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });
const wall = (x1, y1, x2, y2, cls = 'sp-wall') => ({ t: 'line', cls, x1, y1, x2, y2 });
const between = (r, lo, hi) => Math.round(lo + r() * (hi - lo));
const centre = (q) => [Math.round(q.x + q.w / 2), Math.round(q.y + q.h / 2)];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const inBox = (p, q, m = 0) => p[0] >= q.x + m && p[0] <= q.x + q.w - m && p[1] >= q.y + m && p[1] <= q.y + q.h - m;
const box = (x, y, w, h) => ({ x, y, w, h });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const hidden = (cls, q) => ({ ...rect(cls, q.x, q.y, q.w, q.h), hidden: true });

function wallWithGaps(x1, y1, x2, y2, gaps = [], cls = 'sp-wall') {
  const v = x1 === x2;
  const lo = v ? y1 : x1, hi = v ? y2 : x2;
  const out = [];
  let at = lo;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > at) out.push(v ? wall(x1, at, x1, a, cls) : wall(at, y1, a, y1, cls));
    at = b;
  }
  if (at < hi) out.push(v ? wall(x1, at, x1, hi, cls) : wall(at, y1, hi, y1, cls));
  return out;
}
const lift = (q, face) => {
  const { x, y, w, h } = q;
  const d = face === 'e' ? rect('ff-liftdoor', x + w - 1.5, y + 3, 3, h - 6) : face === 'w' ? rect('ff-liftdoor', x - 1.5, y + 3, 3, h - 6)
    : face === 's' ? rect('ff-liftdoor', x + 3, y + h - 1.5, w - 6, 3) : rect('ff-liftdoor', x + 3, y - 1.5, w - 6, 3);
  return [rect('ff-lift', x, y, w, h), d];
};
const steps = (q, axis = 'y') => (axis === 'y'
  ? { t: 'row', cls: 'sp-step', x: q.x + 4, y: q.y + 6, w: q.w - 8, h: 1.5, step: 5, n: Math.floor((q.h - 10) / 5), axis: 'y' }
  : { t: 'row', cls: 'sp-step', x: q.x + 6, y: q.y + 4, w: 1.5, h: q.h - 8, step: 5, n: Math.floor((q.w - 10) / 5), axis: 'x' });
const stairDoor = ([x, y], face) => (face === 'e' || face === 'w' ? rect('ff-stairdoor', x - 1.5, y - 7, 3, 14) : rect('ff-stairdoor', x - 7, y - 1.5, 14, 3));
const pillar = ([x, y]) => rect('ff-pillar', x - 6, y - 6, 12, 12);
const OUT = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
/** A point a step out of a door that faces this way. */
const outOf = ([x, y], face, d = 14) => [x + OUT[face][0] * d, y + OUT[face][1] * d];

// --------------------------------------------------------------------------------------------------------------
// The shells: each building's own, by hand. Ways: every door a runner or a drone can come onto the floor by.
// --------------------------------------------------------------------------------------------------------------
function curtain(F) {
  const m = [];
  for (let x = F.x + 12; x < F.x + F.w; x += 24) m.push(rect('ff-mullion', x - 0.6, F.y - 1.2, 1.2, 2.4), rect('ff-mullion', x - 0.6, F.y + F.h - 1.2, 1.2, 2.4));
  for (let y = F.y + 12; y < F.y + F.h; y += 24) m.push(rect('ff-mullion', F.x - 1.2, y - 0.6, 2.4, 1.2), rect('ff-mullion', F.x + F.w - 1.2, y - 0.6, 2.4, 1.2));
  return [rect('ff-curtain', F.x, F.y, F.w, F.h), ...m];
}

/** Tower 1: a square tower round a central core. Passenger lifts face north, the service lift south, a stair each side. */
const CORE_TOWER = (() => {
  const F = box(6, 6, 348, 228);
  const core = box(136, 84, 88, 76);
  const lifts = [box(core.x + 10, core.y + 4, 30, 22), box(core.x + 48, core.y + 4, 30, 22)];
  const svc = box(core.x + 32, core.y + 46, 24, 26);
  const stW = box(core.x + 4, core.y + 32, 24, 40), stE = box(core.x + 60, core.y + 32, 24, 40);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + 44, core.y], face: 'n', label: 'LIFTS' },
    { id: 'svc', kind: 'service', at: [core.x + 44, core.y + core.h], face: 's', label: 'SERVICE LIFT' },
    { id: 'stW', kind: 'stair', at: [core.x, core.y + 52], face: 'w', label: 'STAIRS' },
    { id: 'stE', kind: 'stair', at: [core.x + core.w, core.y + 52], face: 'e', label: 'STAIRS' },
  ];
  const pillars = [[72, 62], [72, 178], [288, 62], [288, 178]];
  const shapes = [
    rect('ff-core', core.x, core.y, core.w, core.h),
    ...lifts.flatMap((q) => lift(q, 'n')), ...lift(svc, 's'),
    rect('sp-floor', stW.x, stW.y, stW.w, stW.h, STAIR), steps(stW), rect('sp-floor', stE.x, stE.y, stE.w, stE.h, STAIR), steps(stE),
    stairDoor(ways[2].at, 'w'), stairDoor(ways[3].at, 'e'),
  ];
  const labels = [{ x: core.x + 30, y: core.y - 4, text: 'LIFTS' }, { x: core.x + 14, y: core.y + core.h + 10, text: 'SERVICE LIFT' }];
  return {
    id: 'core', name: 'Tower 1: centre core', F, outside: [], solid: [core], ways, pillars, shapes, labels,
    // where rooms may go: against the glass, all the way round (the core and the lobbies keep them off the middle)
    runs: [{ side: 'n', a: F.x, b: F.x + F.w }, { side: 's', a: F.x, b: F.x + F.w }, { side: 'w', a: F.y, b: F.y + F.h }, { side: 'e', a: F.y, b: F.y + F.h }],
  };
})();

/** Tower 2: a long, thin slab. The lifts sit in the north wall's middle, a stair in each end, the service lift north-east. */
const SLAB = (() => {
  const F = box(6, 36, 348, 168);
  const core = box(136, 36, 88, 46);
  const lifts = [box(core.x + 8, core.y + 6, 34, 34), box(core.x + 46, core.y + 6, 34, 34)];
  const stW = box(6, 36, 42, 58), stE = box(312, 146, 42, 58);
  const svc = box(312, 36, 42, 40);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + 44, core.y + core.h], face: 's', label: 'LIFTS' },
    { id: 'svc', kind: 'service', at: [svc.x + 21, svc.y + svc.h], face: 's', label: 'SERVICE LIFT' },
    { id: 'stW', kind: 'stair', at: [stW.x + 21, stW.y + stW.h], face: 's', label: 'STAIRS' },
    { id: 'stE', kind: 'stair', at: [stE.x, stE.y + 24], face: 'w', label: 'STAIRS' },
  ];
  const pillars = [[94, 120], [180, 128], [266, 120]];
  const shapes = [
    rect('ff-core', core.x, core.y, core.w, core.h), ...lifts.flatMap((q) => lift(q, 's')),
    rect('ff-core', svc.x, svc.y, svc.w, svc.h), ...lift(box(svc.x + 6, svc.y + 6, 30, 28), 's'),
    rect('ff-core', stW.x, stW.y, stW.w, stW.h), rect('sp-floor', stW.x + 3, stW.y + 3, stW.w - 6, stW.h - 6, STAIR), steps(box(stW.x + 3, stW.y + 3, stW.w - 6, stW.h - 6)), stairDoor(ways[2].at, 's'),
    rect('ff-core', stE.x, stE.y, stE.w, stE.h), rect('sp-floor', stE.x + 3, stE.y + 3, stE.w - 6, stE.h - 6, STAIR), steps(box(stE.x + 3, stE.y + 3, stE.w - 6, stE.h - 6)), stairDoor(ways[3].at, 'w'),
  ];
  const labels = [{ x: core.x + 30, y: core.y + core.h + 10, text: 'LIFTS' }, { x: svc.x - 2, y: svc.y + svc.h + 10, text: 'SERVICE LIFT' }, { x: stW.x + 4, y: stW.y + stW.h + 12, text: 'STAIRS' }, { x: stE.x + 4, y: stE.y - 4, text: 'STAIRS' }];
  return {
    id: 'slab', name: 'Tower 2: long slab', F, solid: [core, stW, stE, svc], ways, pillars, shapes, labels,
    outside: [box(0, 0, W, F.y), box(0, F.y + F.h, W, H - F.y - F.h)], // the city below: nobody stands there
    runs: [{ side: 'n', a: stW.x + stW.w + 2, b: core.x - 2 }, { side: 'n', a: core.x + core.w + 2, b: svc.x - 2 }, { side: 's', a: F.x, b: stE.x }, { side: 'w', a: stW.y + stW.h, b: F.y + F.h }, { side: 'e', a: svc.y + svc.h, b: stE.y }],
  };
})();

export const SHELLS = { core: CORE_TOWER, slab: SLAB };

// --------------------------------------------------------------------------------------------------------------
// A floor: rooms against the glass, one of them the target; desks on the open floor; the fight's ground.
// --------------------------------------------------------------------------------------------------------------
const NAMES = { server: 'SERVER ROOM', meeting: 'MEETING ROOM', office: 'OFFICE', pantry: 'PANTRY', store: 'STORE ROOM' };
const GLASSY = new Set(['meeting', 'office']);

/** A room against the glass on this side: { x, y, w, h, side, inner: the face it opens onto the floor by }. */
function roomOn(F, side, pos, L, D) {
  const q = side === 'n' ? box(pos, F.y, L, D) : side === 's' ? box(pos, F.y + F.h - D, L, D) : side === 'w' ? box(F.x, pos, D, L) : box(F.x + F.w - D, pos, D, L);
  return { ...q, side, inner: { n: 's', s: 'n', w: 'e', e: 'w' }[side] };
}
/** A point on a room's inner face, t along it. */
function onFace(q, t) {
  return q.inner === 's' ? [q.x + t, q.y + q.h] : q.inner === 'n' ? [q.x + t, q.y] : q.inner === 'e' ? [q.x + q.w, q.y + t] : [q.x, q.y + t];
}
const faceLen = (q) => (q.inner === 'n' || q.inner === 's' ? q.w : q.h);

/** The pieces in a room, by kind. A server room gets rows of racks (as data/sites.js PLOTS draw them), the rest a kit. */
function fitRoom(r, q, kind, door, pills = []) {
  const keep = [box(door[0] - 14, door[1] - 14, 28, 28), ...pills];
  if (kind === 'server') {
    const out = [];
    const along = q.w >= q.h; // racks stand across the room's long side, in rows
    const rows = along ? Math.max(1, Math.floor((q.h - 26) / 38)) : Math.max(1, Math.floor((q.w - 26) / 38));
    for (let i = 0; i < rows; i++) {
      for (let k = 0; k < 6; k++) {
        const b = along ? { id: 'serverRack', x: q.x + 12 + k * 22, y: q.y + 10 + i * 40, w: 12, h: 30 } : { id: 'serverRack', x: q.x + 10 + i * 40, y: q.y + 12 + k * 22, w: 30, h: 12 };
        if (b.x + b.w > q.x + q.w - 8 || b.y + b.h > q.y + q.h - 8 || keep.some((z) => overlap(b, z, 4))) continue;
        out.push(b);
      }
    }
    const t = { id: 'terminal', w: 30, h: 16 };
    const spots = [[q.x + q.w - 38, q.y + q.h - 22], [q.x + 8, q.y + q.h - 22], [q.x + q.w - 38, q.y + 8]];
    for (const [x, y] of spots) { const b = { ...t, x, y }; if (!keep.some((z) => overlap(b, z, 2)) && !out.some((z) => overlap(b, z, 3))) { out.push(b); break; } }
    return out;
  }
  if (kind === 'meeting') {
    const t = { id: 'holoTable', w: 26, h: 18, x: Math.round(q.x + q.w / 2 - 13), y: Math.round(q.y + q.h / 2 - 9) };
    const out = [t];
    if (q.w * q.h > 4200) out.push(...furnishRoom(r, q, 'office', [...keep, box(t.x - 6, t.y - 6, 38, 30)]).filter((p) => p.id === 'plant' || p.id === 'sofa' || p.id === 'aquarium'));
    return out;
  }
  if (kind === 'pantry') {
    const pieces = [];
    for (const id of ['fridge', 'sink', 'stools', 'roundTable']) {
      const f = FURNITURE[id];
      for (let k = 0; k < 20; k++) {
        const b = { id, w: f.w, h: f.h, x: between(r, q.x + 5, q.x + q.w - f.w - 5), y: between(r, q.y + 5, q.y + q.h - f.h - 5) };
        if (b.x < q.x + 4 || b.y < q.y + 4 || keep.some((z) => overlap(b, z)) || pieces.some((z) => overlap(b, z, 3))) continue;
        pieces.push(b); break;
      }
    }
    return pieces;
  }
  return furnishRoom(r, q, kind, keep);
}

/** Desks back to back in clusters, packed row by row with an aisle between clusters; now and then a sofa and a plant
 *  instead, or a pair where four won't fit. Clear of everything in `blocked`. */
export function openFloor(r, F, blocked) {
  const out = [];
  const turned = r() < 0.4; // the desks face east-west on this floor
  const aisle = between(r, 14, 22);
  const four = turned ? [[0, 0], [20, 0], [0, 26], [20, 26]].map(([x, y]) => [x, y, 18, 26]) : [[0, 0], [26, 0], [0, 20], [26, 20]].map(([x, y]) => [x, y, 26, 18]);
  const two = turned ? four.filter(([, y]) => !y) : four.filter(([, y]) => !y);
  const sofa = [[0, 6, 30, 14, 'sofa'], [36, 8, 9, 9, 'plant']];
  const clear = (b) => !blocked.some((z) => overlap(b, z)) && !out.some((z) => overlap(b, z, z.id === 'desk' && b.id === 'desk' ? aisle : 8));
  const fits = (x, y, set) => set.every(([dx, dy, w, h, id = 'desk']) => clear({ id, x: x + dx, y: y + dy, w, h }) && x + dx + w <= F.x + F.w - 6 && y + dy + h <= F.y + F.h - 6);
  const ox = between(r, 0, 5), oy = between(r, 0, 5);
  for (let y = F.y + 8 + oy; y < F.y + F.h - 20; y += 6) {
    for (let x = F.x + 8 + ox; x < F.x + F.w - 20; x += 6) {
      const roll = r();
      const set = roll < 0.07 ? sofa : fits(x, y, four) ? four : roll < 0.8 ? two : null;
      if (!set || !fits(x, y, set)) continue;
      if (roll > 0.9 && set !== sofa) { out.push({ id: 'gap', x, y, w: 40, h: 30 }); continue; } // left empty
      out.push(...set.map(([dx, dy, w, h, id = 'desk']) => ({ id, x: x + dx, y: y + dy, w, h })));
    }
  }
  // a few plants against the glass
  for (let k = 0; k < 6; k++) {
    const b = { id: 'plant', w: 9, h: 9, x: k % 2 ? F.x + 4 : F.x + F.w - 13, y: between(r, F.y + 8, F.y + F.h - 17) };
    if (r() < 0.5 && !blocked.some((z) => overlap(b, z, 2)) && !out.some((z) => overlap(b, z, 4))) out.push(b);
  }
  return out.filter((p) => p.id !== 'gap');
}

/** Spots and the ways in for one try at a floor; null if this try's layout can't hold a fight worth having. */
const why = (...a) => { if (process.env.WHY) console.log("why", ...a); return null; };
function layFloor(shell, key) {
  const r = hashRng('tower', shell.id, key);
  const { F } = shell;
  const liftWay = shell.ways.find((w) => w.kind === 'lift');
  // Kept clear for the shell: in front of every way in, round the pillars, round the core.
  const keep = [
    ...shell.ways.map((w) => { const [x, y] = outOf(w.at, w.face, 18); return box(x - 22, y - 22, 44, 44); }),
    ...shell.ways.filter((w) => w.kind === 'lift').map((w) => { const [x, y] = outOf(w.at, w.face, 20); return box(x - 44, y - 20, 88, 40); }),
  ];
  const solid = shell.solid.map((q) => box(q.x - 2, q.y - 2, q.w + 4, q.h + 4));
  const pills = shell.pillars.map(([x, y]) => box(x - 8, y - 8, 16, 16));
  // 1. Rooms against the glass, run by run: a room, or a stretch left open, until the run is used up.
  const rooms = [];
  for (const run of shell.runs.map((x) => ({ ...x, o: r() })).sort((a, b) => a.o - b.o)) {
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
  // 2. The target: a room deep and long enough, with open floor in front of it for the fight.
  const room = (q) => faceLen(q) >= 70 && (q.inner === 'n' || q.inner === 's' ? q.h : q.w) >= 54 && q.w >= 72; // wide enough for its name
  const cands = rooms.filter(room);
  if (!cands.length || rooms.length < 2) return why("rooms", rooms.length, cands.length);
  const wallOf = pick(r, [...new Set(cands.map((c) => c.side))]); // a wall first, then a room on it, so the target moves round
  const T = pick(r, cands.filter((q) => q.side === wallOf));
  const others = ['meeting', 'office', 'meeting', 'pantry', 'store', 'office'];
  rooms.forEach((q, i) => { q.kind = q === T ? 'server' : pick(r, others); q.id = `r${i}`; });
  // 3. Doors on each room's inner face, clear of the pillars.
  for (const q of rooms) {
    const len = faceLen(q);
    for (let k = 0; k < 8; k++) {
      const t = between(r, 16, len - 16);
      const d = onFace(q, t);
      const front = box(...outOf(d, q.inner, 14).map((v) => v - 10), 20, 20);
      if (!pills.some((z) => overlap(front, z)) && ![...rooms, ...solid].some((z) => z !== q && overlap(front, z))) { q.door = d; q.t = t; break; }
    }
    if (!q.door) { if (q === T) return why("door"); q.door = onFace(q, Math.round(len / 2)); q.t = Math.round(len / 2); }
  }
  // 4. The way the runners came: off the lift, across the floor to the target's door.
  const start = outOf(liftWay.at, liftWay.face, 16);
  const end = outOf(T.door, T.inner, 16);
  const lane = (a, b) => box(Math.min(a[0], b[0]) - 10, Math.min(a[1], b[1]) - 10, Math.abs(a[0] - b[0]) + 20, Math.abs(a[1] - b[1]) + 20);
  const hits = (path) => path.slice(1).reduce((n, p, i) => n + [...rooms.filter((q) => q !== T), ...solid, ...pills].filter((z) => overlap(lane(path[i], p), z, -3)).length, 0);
  const routes = [[start, [end[0], start[1]], end], [start, [start[0], end[1]], end], [start, outOf(start, liftWay.face, 24), [end[0], outOf(start, liftWay.face, 24)[1]], end]];
  const route = routes.sort((a, b) => hits(a) - hits(b))[0];
  const lanes = route.slice(1).map((p, i) => lane(route[i], p));
  // 5. The open floor's desks, clear of the rooms (a corridor along their glass), the shell, the lanes and the doors.
  const roomPad = rooms.map((q) => box(q.x - 10, q.y - 10, q.w + 20, q.h + 20));
  const doorPad = rooms.map((q) => { const [x, y] = outOf(q.door, q.inner, 12); return box(x - 16, y - 16, 32, 32); });
  const blocked = [...roomPad, ...doorPad, ...solid.map((q) => box(q.x - 8, q.y - 8, q.w + 16, q.h + 16)), ...keep, ...pills.map((q) => box(q.x - 2, q.y - 2, q.w + 4, q.h + 4)), ...lanes,
    ...(shell.outside ?? [])];
  const desks = openFloor(r, F, blocked);
  const furniture = [...desks];
  for (const q of rooms) furniture.push(...fitRoom(r, q, q.kind, q.door, pills).filter((p) => !(q.kind === 'server' && p.x < q.x)));
  // 6. The fight's ground: the target and the open floor in front of it, the drones coming up the service lift or a stair.
  const dir = OUT[T.inner];
  const deep = 150, wide = 70;
  const front = T.inner === 'n' || T.inner === 's'
    ? box(T.x - wide, T.inner === 's' ? T.y + T.h : T.y - deep, T.w + wide * 2, deep)
    : box(T.inner === 'e' ? T.x + T.w : T.x - deep, T.y - wide, deep, T.h + wide * 2);
  const clip = (q) => { const x = Math.max(F.x, q.x), y = Math.max(F.y, q.y); return box(x, y, Math.min(F.x + F.w, q.x + q.w) - x, Math.min(F.y + F.h, q.y + q.h) - y); };
  const fb = clip(front);
  const fight = clip(box(Math.min(fb.x, T.x), Math.min(fb.y, T.y), Math.max(fb.x + fb.w, T.x + T.w) - Math.min(fb.x, T.x), Math.max(fb.y + fb.h, T.y + T.h) - Math.min(fb.y, T.y)));
  // Who comes in where: the drones by the service lift and the stair nearer the fight; the help by the way nearest the runners
  // that the drones don't use.
  const svc = shell.ways.find((w) => w.kind === 'service');
  const stairs = shell.ways.filter((w) => w.kind === 'stair').sort((a, b) => dist(a.at, end) - dist(b.at, end));
  const enemyWays = [svc, stairs[0]];
  const helpWay = shell.ways.filter((w) => !enemyWays.includes(w)).sort((a, b) => dist(a.at, end) - dist(b.at, end))[0];
  // The drones' post: out on the floor in front, towards their ways in, clear of the shell and the rooms.
  const toward = centre(box(...[0, 1].map((i) => (outOf(enemyWays[0].at, enemyWays[0].face, 20)[i] + outOf(enemyWays[1].at, enemyWays[1].face, 20)[i]) / 2), 0, 0));
  const solidAll = [...rooms.filter((q) => q !== T), ...solid, ...pills, ...desks.map((d) => box(d.x, d.y, d.w, d.h))];
  let post = null;
  for (const d of [130, 115, 100, 145, 85]) {
    for (const s of [0, 0.3, -0.3, 0.6, -0.6]) {
      const v = [toward[0] - end[0], toward[1] - end[1]];
      const n = Math.hypot(...v) || 1;
      const u = [v[0] / n + dir[0] * 1.2 + -v[1] / n * s, v[1] / n + dir[1] * 1.2 + v[0] / n * s];
      const m = Math.hypot(...u);
      const p = [Math.round(end[0] + (u[0] / m) * d), Math.round(end[1] + (u[1] / m) * d)];
      if (inBox(p, fight, 12) && !inBox(p, T) && !solidAll.some((z) => inBox(p, box(z.x - 6, z.y - 6, z.w + 12, z.h + 12)))) { post = p; break; }
    }
    if (post) break;
  }
  if (!post) return why("post");
  // Fight geometry, hidden: everything outside the fight's ground is blocked; inside it, the other rooms and the shell too; the
  // target's walls are full cover (a 3-wide strip each side of its door), so the runners dig in round the door.
  const block = [
    box(0, 0, W, fight.y), box(0, fight.y + fight.h, W, H - fight.y - fight.h), box(0, fight.y, fight.x, fight.h), box(fight.x + fight.w, fight.y, W - fight.x - fight.w, fight.h),
    ...rooms.filter((q) => q !== T), ...shell.solid, ...(shell.outside ?? []),
  ].filter((q) => q.w > 0 && q.h > 0);
  const faceWalls = [];
  const flen = faceLen(T);
  const strip = (t0, t1) => { const [a, b] = [onFace(T, t0), onFace(T, t1)]; return box(Math.min(a[0], b[0]) - 1.5, Math.min(a[1], b[1]) - 1.5, Math.abs(a[0] - b[0]) + 3, Math.abs(a[1] - b[1]) + 3); };
  if (T.t - 10 > 6) faceWalls.push(strip(0, T.t - 10));
  if (flen - T.t - 10 > 6) faceWalls.push(strip(T.t + 10, flen));
  const pillarCover = shell.pillars.map(([x, y]) => ({ ...rect('sp-cover', x - 6, y - 6, 12, 12), hidden: true, grade: 'full' }));
  const coverOf = furniture.filter(({ id }) => FURNITURE[id].cover).map((q) => hidden('sp-cover', q));
  return { r, T, rooms, route, start, end, furniture, fight, post, enemyWays, helpWay, geo: [...block.map((q) => hidden('sp-block', q)), ...faceWalls.map((q) => hidden('sp-cover', q)), ...coverOf, ...pillarCover] };
}

/** One floor of one building: { look, site, rooms, ground, building, floor, tries }. */
export function towerFloor(shellId, floorNo) {
  const shell = SHELLS[shellId];
  let lay = null, tries = 0, staged = null, best = null;
  const good = (xs) => xs.filter((x) => x.cover !== 'open').length;
  for (; tries < 12; tries++) {
    const l = layFloor(shell, `${floorNo}#${tries}`);
    const s = l && stage(shell, l);
    if (!s) continue;
    const score = Math.min(good(s.crew), 4) + Math.min(good(s.guards), 3) * 2 + (dist(s.anchors.crew, s.anchors.guards) >= 70 ? 2 : 0);
    if (!best || score > best.score) best = { l, s, score, tries };
    if (score >= 12) break;
  }
  if (best) ({ l: lay, s: staged, tries } = best);
  if (!staged) throw new Error(`no floor for ${shellId} ${floorNo}`);
  const { F } = shell;
  const { T, rooms, furniture, route, end, fight, enemyWays, helpWay } = lay;
  const shapes = [rect('sp-floor', 0, 0, W, H, OUTSIDE), rect('sp-floor', F.x, F.y, F.w, F.h, CARPET)];
  const labels = [];
  for (const q of rooms) {
    shapes.push(rect('sp-floor', q.x, q.y, q.w, q.h, q.kind === 'server' ? SERVER : GLASSY.has(q.kind) ? GLASSROOM : SOLIDROOM));
    const cls = GLASSY.has(q.kind) ? 'ff-glass' : 'sp-wall';
    // the inner face with its door; the side walls (where they don't run along the glass)
    const flen = faceLen(q);
    const [a, b] = [onFace(q, 0), onFace(q, flen)];
    shapes.push(...wallWithGaps(a[0], a[1], b[0], b[1], [[(q.inner === 'n' || q.inner === 's' ? q.door[0] : q.door[1]) - 8, (q.inner === 'n' || q.inner === 's' ? q.door[0] : q.door[1]) + 8]], cls));
    if (q.inner === 'n' || q.inner === 's') { if (q.x > F.x) shapes.push(wall(q.x, q.y, q.x, q.y + q.h, cls)); if (q.x + q.w < F.x + F.w) shapes.push(wall(q.x + q.w, q.y, q.x + q.w, q.y + q.h, cls)); }
    else { if (q.y > F.y) shapes.push(wall(q.x, q.y, q.x + q.w, q.y, cls)); if (q.y + q.h < F.y + F.h) shapes.push(wall(q.x, q.y + q.h, q.x + q.w, q.y + q.h, cls)); }
    const v = q.inner === 'e' || q.inner === 'w';
    shapes.push(v ? rect('sp-indoor', q.door[0] - 1, q.door[1] - 8, 2, 16, '#6a7389') : rect('sp-indoor', q.door[0] - 8, q.door[1] - 1, 16, 2, '#6a7389'));
    const text = NAMES[q.kind];
    if (q.w >= text.length * 5.6 + 10) labels.push({ x: q.x + 5, y: q.y + 11, text, hi: q === T });
  }
  shapes.push(...shell.shapes, ...shell.pillars.map(pillar), ...curtain(F), ...lay.geo);
  const tgt = centre(T);
  const site = {
    name: `${shell.name}, floor ${floorNo}`, aria: `Site plan of ${shell.name}, floor ${floorNo}`, look: 'heights', light: LIGHT,
    paths: { in: [route[0], route[0]], inside: route.slice(0, -1), target: [end, tgt], out: [tgt, ...[...route].reverse()] },
    points: { van: route[0], perch: route[0], target: tgt },
    posts: { in: route[0], inside: route.at(-2), target: lay.post },
    views: { in: [0, 0, W, H], inside: [0, 0, W, H], target: [0, 0, W, H] },
    sight: { rifle: [[0, 0], [1, 0], [1, 1]], drone: [[0, 0], [W, 0], [W, H], [0, H]] },
    shapes, labels: [...labels, ...shell.labels], furniture, inside: true,
  };
  const ground = {
    ...staged,
    entrances: enemyWays.map((w) => outOf(w.at, w.face, 4)),
    helpDoor: outOf(helpWay.at, helpWay.face, 4),
    helpWay: helpWay.kind,
    room: fight,
    floorTag: `FLOOR ${floorNo} · SERVER ROOM`,
  };
  return { look: `${shellId}-${floorNo}`, building: shell.name, floor: floorNo, tries, site, rooms: rooms.map((q) => ({ ...q, name: NAMES[q.kind] })), ground };
}

function stage(shell, lay) {
  const s = { shapes: lay.geo, paths: { in: [lay.route[0], lay.route[0]], inside: lay.route.slice(0, -1), target: [lay.end, centre(lay.T)] }, posts: { target: lay.post }, points: { van: lay.route[0], target: centre(lay.T) } };
  return stageSpots(s, 'target', stageNeed(4));
}

// The generator's numbers, for the README: `node docs/mockups/2026-12-19-inside-fights/towers.mjs`
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const id of Object.keys(SHELLS)) {
    const n = 200;
    let tries = 0, fails = 0, crewCover = 0, guardCover = 0, rooms = 0;
    const sides = {}, help = {};
    for (let f = 1; f <= n; f++) {
      try {
        const x = towerFloor(id, f);
        tries += x.tries; rooms += x.rooms.length;
        crewCover += x.ground.crew.filter((c) => c.cover !== 'open').length; guardCover += x.ground.guards.filter((c) => c.cover !== 'open').length;
        const T = x.rooms.find((q) => q.kind === 'server'); sides[T.side] = (sides[T.side] ?? 0) + 1;
        help[x.ground.helpWay] = (help[x.ground.helpWay] ?? 0) + 1;
      } catch { fails++; }
    }
    const ok = n - fails;
    console.log(`${SHELLS[id].name}: ${ok}/${n} floors, re-rolls ${(tries / ok).toFixed(2)} a floor, rooms ${(rooms / ok).toFixed(1)}, crew in cover ${(crewCover / ok).toFixed(1)}, drones in cover ${(guardCover / ok).toFixed(1)}, server room against ${JSON.stringify(sides)}, help by ${JSON.stringify(help)}`);
  }
}
