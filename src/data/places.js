// Generated stop maps, ported from docs/mockups/2026-11-23-interiors.mjs.
import { hashRng, pick } from '../core/rng.js';
import { FURNITURE } from './furniture.js';
import { furnishRoom } from '../core/furnish.js';

const PLACES = {
  lockup: { name: 'a rented lock-up', label: 'BACK OFFICE', entry: 'garage', rooms: ['store', 'office', 'bathroom'], target: 'office', depth: 2, minW: 90, minH: 70, doorW: 30 },
  parlour: { name: 'a mahjong parlour', label: 'BACK ROOM', entry: 'parlour', rooms: ['kitchen', 'store', 'office', 'bathroom'], target: 'parlour', depth: 3, minW: 65, minH: 50 },
  stairwell: { name: 'a tenement stairwell', label: "COURIER'S FLAT", entry: 'hall', rooms: ['bedroom'], target: 'bedroom' },
  alley: { name: 'a back alley', label: 'BACK DOOR' },
  shop: { name: 'a flat above a shop', label: 'UPSTAIRS FLAT', entry: 'workshop', rooms: ['store', 'hall', 'bathroom'], target: 'bedroom', depth: 2, minW: 66, minH: 53 },
  warehouse: { name: "a wholesaler's yard", label: 'DISPATCH BAY', entry: 'garage', rooms: ['store', 'store', 'workshop'], target: 'store', depth: 2, minW: 100, minH: 65, doorW: 34, yard: true },
  // For Salt in the Seals and Signed for the Shift (2027-01-02). `hull`: a boat beside a pier, its rooms inside this box with water round it; `names`: what its rooms are called on the map.
  canteen: { name: "a workers' canteen", label: 'DINING HALL', entry: 'dining', rooms: ['kitchen', 'store'], target: 'dining', depth: 2, minW: 80, minH: 60, names: { dining: 'FRONT ROOM' } },
  freightOffice: { name: 'a freight-yard office', label: 'YARD OFFICE', entry: 'garage', rooms: ['store', 'store', 'hall'], target: 'office', depth: 2, minW: 84, minH: 62, doorW: 30 },
  receivingBay: { name: 'a warehouse receiving bay', label: 'RECEIVING DESK', entry: 'garage', rooms: ['store'], target: 'office', depth: 2, minW: 92, minH: 65, doorW: 34, names: { garage: 'LOADING BAY' } },
  lighter: { name: 'a cargo boat at a pier', label: 'WHEELHOUSE', entry: 'store', rooms: ['store', 'store', 'bedroom'], target: 'office', depth: 2, minW: 92, minH: 60, doorW: 20,
    hull: { x: 30, y: 46, w: 268, h: 152 }, names: { store: 'HOLD', bedroom: 'BUNKS' } },
};
export const isPlaceKind = (kind) => typeof kind === 'string' && Object.hasOwn(PLACES, kind);

const B = { x: 14, y: 16, w: 332, h: 182 };
const W = 360, H = 240;
const ROAD = [
  { t: 'rect', cls: 'sp-road', x: 0, y: 212, w: W, h: 28 },
  { t: 'line', cls: 'sp-road__line', x1: 0, y1: 226, x2: W, y2: 226 },
];
const FLOORS = { garage: '#1c1f24', parlour: '#22192a', kitchen: '#1a2328', bedroom: '#211d1a', workshop: '#1a2228' };
const RIGHT_LIGHT = { docks: '#ff3d5f', oldTown: '#f2b544', nightMarket: '#b48cff', heights: '#3de8d8', basin: '#f7efc8' };
const between = (r, lo, hi) => Math.round(lo + r() * (hi - lo));
const mid = (a, b) => Math.round((a + b) / 2);
const centre = (q) => [mid(q.x, q.x + q.w), mid(q.y, q.y + q.h)];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });
const wall = ([x1, y1], [x2, y2]) => ({ t: 'line', cls: 'sp-wall', x1, y1, x2, y2 });
const boxAround = ([x, y], pad) => ({ x: x - pad, y: y - pad, w: 2 * pad, h: 2 * pad });
const lane = ([ax, ay], [bx, by], pad) => ({
  x: Math.min(ax, bx) - pad, y: Math.min(ay, by) - pad,
  w: Math.abs(ax - bx) + pad * 2, h: Math.abs(ay - by) + pad * 2,
});
const roomLabel = (q, text, hi = false) => ({ x: q.x + 6, y: q.y + 11, text, hi });

// Each split joins two leaf rooms across its wall. Choose the doorway after splitting the children,
// so a doorway cannot land against a perpendicular partition.
function splitRooms(r, q, { minW, minH }, depth, joins) {
  const canV = q.w >= minW * 2 + 4, canH = q.h >= minH * 2 + 4;
  if (!depth || (!canV && !canH)) return [q];
  const v = canV && (!canH || q.w / q.h > between(r, 90, 150) / 100);
  const x = v ? between(r, q.x + minW, q.x + q.w - minW) : q.x;
  const y = v ? q.y : between(r, q.y + minH, q.y + q.h - minH);
  const spec = { minW, minH };
  const left = splitRooms(r, { ...q, ...(v ? { w: x - q.x } : { h: y - q.y }) }, spec, depth - 1, joins);
  const right = splitRooms(r, { x, y, w: q.x + q.w - x, h: q.y + q.h - y }, spec, depth - 1, joins);
  const openings = [];
  for (const a of left) for (const b of right) {
    if (v ? a.x + a.w !== x || b.x !== x : a.y + a.h !== y || b.y !== y) continue;
    const lo = v ? Math.max(a.y, b.y) : Math.max(a.x, b.x);
    const hi = v ? Math.min(a.y + a.h, b.y + b.h) : Math.min(a.x + a.w, b.x + b.w);
    if (hi - lo >= 28) openings.push({ a, b, lo, hi });
  }
  const { a, b, lo, hi } = pick(r, openings);
  const at = between(r, lo + 14, hi - 14);
  joins.push({ a, b, v, door: v ? [x, at] : [at, y], start: [x, y], end: v ? [x, q.y + q.h] : [q.x + q.w, y] });
  return [...left, ...right];
}

const doorEdges = ({ door: [x, y], v }, gap) => v ? [[x, y - gap], [x, y + gap]] : [[x - gap, y], [x + gap, y]];
function partition(join) {
  const [a, b] = doorEdges(join, 7);
  return [wall(join.start, a), wall(b, join.end), join.v
    ? rect('sp-indoor', a[0] - 1, a[1], 2, 14, '#6a7389')
    : rect('sp-indoor', a[0], a[1] - 1, 14, 2, '#6a7389')];
}

function streetShapes([x, y], width, light, box = B) {
  const half = width / 2;
  return [
    wall([box.x, y], [x - half, y]), wall([x + half, y], [box.x + box.w, y]),
    rect('sp-door', x - half, y - 2, width, 4),
    rect('sp-sign', x - half, y + 5, width, 3, light),
  ];
}

function addLeg(route, ...points) {
  for (const p of points) if (!same(route.at(-1), p)) route.push(p);
}

function floorPlan(r, spec, light) {
  const joins = [], box = spec.hull ?? B;
  const rooms = splitRooms(r, box, spec, spec.depth, joins);
  const entry = pick(r, rooms.filter((q) => q.y + q.h === box.y + box.h));
  const door = [between(r, entry.x + 24, entry.x + entry.w - 24), box.y + box.h];
  const walk = [{ room: entry, path: [] }];
  for (const { room, path } of walk) for (const join of joins) {
    const other = room === join.a ? join.b : room === join.b ? join.a : null;
    if (other && !walk.some((p) => p.room === other)) walk.push({ room: other, path: [...path, { join, from: room }] });
  }
  walk.sort((a, b) => b.path.length - a.path.length || b.room.w * b.room.h - a.room.w * a.room.h);
  const { room: target, path } = walk[0];
  const route = [[door[0], door[1] - 12]];
  let split;
  for (const { join, from } of path) {
    const [x, y] = join.door;
    const step = from === join.a ? -8 : 8;
    const at = route.at(-1);
    addLeg(route, join.v ? [at[0], y] : [x, at[1]], join.v ? [x + step, y] : [x, y + step]);
    split = route.length - 1;
    addLeg(route, join.door, join.v ? [x - step, y] : [x, y - step]);
  }
  const p = centre(target);
  addLeg(route, path.at(-1).join.v ? [route.at(-1)[0], p[1]] : [p[0], route.at(-1)[1]], p);
  const shapes = [...joins.flatMap(partition), ...streetShapes(door, spec.doorW ?? 14, light, box)];
  return { rooms, entry, target, route, split, door, shapes, doors: joins.map((j) => j.door) };
}

/** The mockup's central stair core, with both rows of flats opening onto its landings. */
function stairPlan(r, light) {
  const x = between(r, 120, 240), door = [x, B.y + B.h];
  const core = { x: x - 17, y: B.y, w: 34, h: B.h };
  const shapes = streetShapes(door, 14, light);
  const rooms = [];
  const doors = [];
  for (const left of [true, false]) {
    const edge = left ? core.x : core.x + core.w;
    const a = left ? B.x : edge, b = left ? edge : B.x + B.w;
    const n = pick(r, [2, 3]);
    const cuts = Array.from({ length: n - 1 }, (_, i) => between(r, B.y + B.h * (i + 1) / n - 9, B.y + B.h * (i + 1) / n + 9));
    let y = B.y, start = B.y;
    for (const end of [...cuts, door[1]]) {
      const d = [edge, between(r, y + 14, end - 14)];
      rooms.push({ x: a, y, w: b - a, h: end - y, door: d });
      doors.push(d);
      const join = { v: true, door: d, start: [edge, start], end: [edge, d[1] + 7] };
      shapes.push(...partition(join).filter((s, i) => i !== 1));
      if (end !== door[1]) shapes.push(wall([a, end], [b, end]));
      start = d[1] + 7;
      y = end;
    }
    shapes.push(wall([edge, start], [edge, door[1]]));
  }
  const target = pick(r, rooms.filter((q) => q.y === B.y));
  const [, dy] = target.door;
  const p = centre(target);
  const entryX = target.door[0] + (target.door[0] < x ? -8 : 8);
  const route = [[x, door[1] - 12], [x, dy], target.door, [entryX, dy]];
  addLeg(route, [entryX, p[1]]);
  addLeg(route, p);
  shapes.push({ t: 'row', cls: 'sp-step', x: core.x + 5, y: B.y + 8, w: 24, h: 1.5, step: 5, n: 34, axis: 'y' });
  return { rooms, entry: core, target, route, split: 1, door, shapes, doors, core };
}

/** Keep the route and every threshold empty, including doors the crew don't walk through. */
function clearOf(route, doors, pad = 9) {
  return [...route.slice(1).map((p, i) => lane(route[i], p, pad)), ...doors.map((p) => boxAround(p, 12))];
}

/** Water round a hull (never under it: nobody can stand on water), and its bow pointing right. */
function afloat({ x, y, w, h }) {
  const right = x + w, tip = Math.min(W - 6, right + 46);
  return [
    rect('sp-water', 0, 0, W, y), rect('sp-water', 0, y, x, 212 - y), rect('sp-water', right, y, W - right, 212 - y),
    { t: 'poly', closed: true, cls: 'sp-building', points: [[right, y], [tip, y + h / 2], [right, y + h]] },
    rect('sp-building', x, y, w, h),
  ];
}

function interior(r, spec, plan, light) {
  const { rooms, entry, target, route, door, doors, core } = plan;
  const post = [door[0], Math.max(entry.y + 10, door[1] - 62)];
  const blocked = [...clearOf(route, [door, ...doors]), boxAround(post, 8)];
  const furniture = [];
  const floors = [];
  const labels = [];
  for (const q of rooms) {
    const kind = q === target ? spec.target : q === entry ? spec.entry : pick(r, spec.rooms);
    const text = q === target ? spec.label : spec.names?.[kind] ?? kind.toUpperCase();
    const label = { x: q.x + 5, y: q.y + 4, w: text.length * 4 + 2, h: 9 };
    furniture.push(...furnishRoom(r, q, kind, [...blocked, label]));
    floors.push(rect('sp-floor', q.x + 1, q.y + 1, q.w - 2, q.h - 2, q === target ? '#2a1820' : (FLOORS[kind] ?? '#1b1d22')));
    if (q === target || !core) labels.push({ ...roomLabel(q, text, q === target), ...(spec.hull && { minX: spec.hull.x + 4 }) });
  }
  if (core) {
    floors.push(rect('sp-floor', core.x + 1, core.y + 1, core.w - 2, core.h - 2, '#16181d'));
    labels.push({ x: door[0] + 12, y: 211, text: 'STAIRWELL' });
  }
  return {
    furniture, labels, post,
    shapes: [
      ...(spec.hull ? afloat(spec.hull) : [rect(spec.yard ? 'sp-yard' : 'sp-building', B.x, B.y, B.w, B.h)]), ...floors,
      rect('sp-room-outline', target.x + 3, target.y + 3, target.w - 6, target.h - 6),
      ...plan.shapes,
      rect('sp-sign', target.x + 8, target.y + target.h - 5, Math.min(28, target.w - 16), 3, light),
    ],
  };
}

/** The mockup's winding cell lane, with the blocks trimmed back from it. */
function alleyPlan(r, light) {
  const C = 6, R = 4, cw = 60, rh = 49;
  let col = pick(r, [1, 2, 3, 4]);
  const cells = [];
  for (let row = R - 1; row >= 0; row--) {
    cells.push([col, row]);
    if (r() < 0.7) {
      col = Math.max(0, Math.min(C - 1, col + pick(r, [-1, 1])));
      if (cells.at(-1)[0] !== col) cells.push([col, row]);
    }
  }
  const route = cells.map(([c, row]) => [c * cw + 30, row * rh + 35]);
  const door = [route[0][0], 206], target = route.at(-1);
  const lanes = [lane(door, route[0], 22), ...route.slice(1).map((p, i) => lane(route[i], p, 22))];
  const shapes = lanes.map((q) => rect('sp-alley', q.x, q.y, q.w, q.h));
  const blocked = clearOf([door, ...route], [door, target], 10);
  const furniture = [];
  for (const [c, row] of cells) {
    const room = { x: c * cw + 8, y: row * rh + 13, w: 44, h: 44 };
    furniture.push(...furnishRoom(r, room, 'alley', [...blocked, ...furniture]));
  }
  for (let c = 0; c < C; c++) for (let row = 0; row < R; row++) {
    if (cells.some(([x, y]) => x === c && y === row)) continue;
    const x = c * cw + between(r, 3, 7), y = row * rh + between(r, 12, 15);
    const q = { x, y, w: (c + 1) * cw - x - 5, h: (row + 1) * rh + 5 - y };
    if (lanes.some((l) => overlap(q, l, 2))) continue;
    shapes.push(rect('sp-block', q.x, q.y, q.w, q.h));
    shapes.push({ t: 'row', cls: 'sp-window', x: x + 5, y: y + 7, w: 4, h: 3, step: 9, n: 5, tones: ['#2a303b', light, '#2a303b', '#f2d541'], shift: between(r, 0, 3) });
  }
  shapes.push(rect('sp-door', target[0] - 6, target[1] - 8, 12, 4), rect('sp-sign', target[0] - 12, target[1] - 15, 24, 3, light));
  return {
    route, split: Math.floor(route.length / 2), door, shapes, furniture,
    labels: [{ x: door[0] - 18, y: 204, text: 'ALLEY' }, { x: target[0] - 24, y: target[1] - 19, text: PLACES.alley.label, hi: true }],
  };
}

function finish(spec, plan, art, look, light) {
  const { route, split, door } = plan;
  const van = [door[0], 226];
  const perch = [door[0] < W / 2 ? W - 20 : 20, spec.hull ? 220 : 205];
  const target = route.at(-1);
  const paths = {
    in: [van, door, route[0]], inside: route.slice(0, split + 1), target: route.slice(split),
    out: [van, door, ...route].reverse(),
  };
  const view = [0, 0, W, H];
  const covers = art.furniture.filter(({ id }) => FURNITURE[id].cover)
    .map(({ x, y, w, h }) => ({ ...rect('sp-cover', x, y, w, h), hidden: true }));
  return {
    name: spec.name, aria: `Site plan of ${spec.name}`, look, light, paths,
    points: { van, perch, target },
    views: { in: view, inside: view, target: view },
    posts: { in: art.post ?? route[1], inside: route[split + 2] ?? target, target },
    sight: {
      rifle: [[0, 200], [W, 200], [W, H], [0, H]],
      drone: [[0, 0], [W, 0], [W, H], [0, H]],
    },
    shapes: [...ROAD, ...art.shapes, ...covers],
    labels: art.labels,
    furniture: art.furniture,
  };
}

/** A visual layout from the stop key alone. It never uses the game's roll stream. */
export function placeSite(kind, key, district) {
  if (!isPlaceKind(kind)) throw new Error(`Unknown generated place kind: ${kind}`);
  const spec = PLACES[kind];
  const light = RIGHT_LIGHT[district] ?? '#3de8d8';
  const r = hashRng(kind, key);
  if (kind === 'alley') {
    const plan = alleyPlan(r, light);
    return finish(spec, plan, plan, district, light);
  }
  const plan = kind === 'stairwell' ? stairPlan(r, light) : floorPlan(r, spec, light);
  return finish(spec, plan, interior(r, spec, plan, light), district, light);
}
