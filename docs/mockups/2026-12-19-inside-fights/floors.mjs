// Three ways to make one inside floor of a Glass Heights tower to fight on (mockup only; nothing in src/ reads this).
// Each returns a site in the game's own shape (data/sites.js: shapes, furniture, paths, points, posts, labels), so the
// real site plan (ui/siteplan.js) draws it and the real engine (core/fight.js through core/fightmap.js) stages a fight
// on it. Each also returns what a build would add to the site for an inside fight:
//   rooms     [{ id, name, x, y, w, h }]   the rooms, for the dark and the close camera
//   ground    { crew, guards, entrances, helpDoor, room }   the fight's spots (stageSpots' shape) plus the ways in
//
//   A  handFloor()        every wall, piece and spot placed by hand, like data/sites.js PLOTS
//   B  genFloor(key)      rooms split from the floor's key, like data/places.js floorPlan, with an office kit;
//                         spots from the furniture's cover through core/fightspots.js, as placeSite gives today
//   C  shellFloor(key)    the tower's shell by hand (core, lifts, stairs, pillars), the fit-out generated per floor
//
// Run nothing here directly: build.mjs imports it.
import { hashRng, pick } from '../../../src/core/rng.js';
import { FURNITURE } from '../../../src/data/furniture.js';
import { furnishRoom } from '../../../src/core/furnish.js';
import { stageSpots, stageNeed } from '../../../src/core/fightmap.js';

export const W = 360, H = 240;
const F = { x: 6, y: 6, w: 348, h: 228 }; // the floor, wall to wall: the curtain glass is its edge
const LIGHT = '#3de8d8'; // Glass Heights' light (data/places.js RIGHT_LIGHT.heights)
const CARPET = '#151a22', CORE = '#0f1217', SERVER = '#101820', GLASSROOM = '#141c24', STAIR = '#111317';

const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });
const wall = (x1, y1, x2, y2, cls = 'sp-wall') => ({ t: 'line', cls, x1, y1, x2, y2 });
const glass = (x1, y1, x2, y2) => wall(x1, y1, x2, y2, 'ff-glass');
const between = (r, lo, hi) => Math.round(lo + r() * (hi - lo));
const centre = (q) => [Math.round(q.x + q.w / 2), Math.round(q.y + q.h / 2)];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const inRoom = (p, q) => p[0] >= q.x && p[0] <= q.x + q.w && p[1] >= q.y && p[1] <= q.y + q.h;

/** A wall from a to b along one axis with door gaps [from, to] cut out of it. */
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

/** The curtain wall: the floor's edge as glass with mullions, the city's light coming through on the right. */
function curtain() {
  const m = [];
  for (let x = F.x + 12; x < F.x + F.w; x += 24) m.push(rect('ff-mullion', x - 0.6, F.y - 1.2, 1.2, 2.4), rect('ff-mullion', x - 0.6, F.y + F.h - 1.2, 1.2, 2.4));
  for (let y = F.y + 12; y < F.y + F.h; y += 24) m.push(rect('ff-mullion', F.x - 1.2, y - 0.6, 2.4, 1.2), rect('ff-mullion', F.x + F.w - 1.2, y - 0.6, 2.4, 1.2));
  return [rect('ff-curtain', F.x, F.y, F.w, F.h), ...m];
}
const lift = (x, y, w, h, face) => { // a lift car with its doors on one face (n, s, e or w)
  const d = face === 'e' ? rect('ff-liftdoor', x + w - 1.5, y + 3, 3, h - 6) : face === 'w' ? rect('ff-liftdoor', x - 1.5, y + 3, 3, h - 6)
    : face === 's' ? rect('ff-liftdoor', x + 3, y + h - 1.5, w - 6, 3) : rect('ff-liftdoor', x + 3, y - 1.5, w - 6, 3);
  return [rect('ff-lift', x, y, w, h), d];
};
const steps = (x, y, w, h) => ({ t: 'row', cls: 'sp-step', x, y, w, h: 1.5, step: 5, n: Math.floor(h / 5), axis: 'y' });
const stairDoor = (x, y, v) => (v ? rect('ff-stairdoor', x - 1.5, y - 7, 3, 14) : rect('ff-stairdoor', x - 7, y - 1.5, 14, 3));
const pillar = (x, y) => rect('ff-pillar', x - 6, y - 6, 12, 12);
/** Pieces as fight geometry: what the fight reads, the same as data/places.js (only `cover: true` pieces). */
const coversOf = (furniture) => furniture.filter(({ id }) => FURNITURE[id].cover).map(({ x, y, w, h }) => ({ ...rect('sp-cover', x, y, w, h), hidden: true }));
/** Pillars as fight geometry. Today a 12x12 block reads as half cover (core/fightspots.js FULL_AT is 24 long); see the README. */
const pillarCover = (x, y) => ({ ...rect('sp-cover', x - 6, y - 6, 12, 12), hidden: true, grade: 'full' });

function site({ name, paths, points, posts, shapes, labels, furniture }) {
  const view = [0, 0, W, H];
  return {
    name, aria: `Site plan of ${name}`, look: 'heights', light: LIGHT, paths, points, posts,
    views: { in: view, inside: view, target: view },
    sight: { rifle: [[0, 0], [1, 0], [1, 1]], drone: [[0, 0], [W, 0], [W, H], [0, H]] },
    shapes, labels, furniture, inside: true,
  };
}

// --------------------------------------------------------------------------------------------------------------
// A. By hand: one authored floor (like a PLOTS part). Every wall, piece and fight spot is written down.
// --------------------------------------------------------------------------------------------------------------
export function handFloor() {
  const core = { id: 'core', name: 'Lifts', x: 6, y: 6, w: 70, h: 112 };
  const meet = { id: 'meet', name: 'Meeting room', x: 6, y: 152, w: 70, h: 82 };
  const open = { id: 'open', name: 'Open floor', x: 76, y: 6, w: 200, h: 228 };
  const server = { id: 'server', name: 'Server room', x: 276, y: 6, w: 78, h: 144 };
  const stair = { id: 'stair', name: 'Fire stair', x: 276, y: 150, w: 78, h: 84 };
  const hall = { id: 'hall', name: 'Corridor', x: 6, y: 118, w: 70, h: 34 };
  const desk = (x, y) => ({ id: 'desk', x, y, w: 26, h: 18 });
  const furniture = [
    // reception, facing the lifts
    { id: 'terminal', x: 88, y: 40, w: 16, h: 30 }, { id: 'plant', x: 90, y: 12, w: 9, h: 9 },
    // two columns of desks, back to back, with an aisle down the middle of the floor
    desk(118, 26), desk(146, 26), desk(118, 46), desk(146, 46),
    desk(118, 104), desk(146, 104), desk(118, 124), desk(146, 124),
    desk(118, 184), desk(146, 184),
    desk(206, 26), desk(234, 26), desk(206, 46), desk(234, 46),
    desk(206, 112), desk(234, 112),
    desk(206, 184), desk(234, 184), desk(206, 204), desk(234, 204),
    { id: 'plant', x: 186, y: 222, w: 9, h: 9 }, { id: 'sofa', x: 96, y: 210, w: 30, h: 14 },
    // the meeting room behind glass
    { id: 'holoTable', x: 28, y: 180, w: 26, h: 18 }, { id: 'aquarium', x: 12, y: 222, w: 26, h: 8 },
    // the server room: two rows of racks and the console
    { id: 'serverRack', x: 290, y: 14, w: 12, h: 30 }, { id: 'serverRack', x: 312, y: 14, w: 12, h: 30 }, { id: 'serverRack', x: 334, y: 14, w: 12, h: 30 },
    { id: 'serverRack', x: 290, y: 62, w: 12, h: 30 }, { id: 'serverRack', x: 312, y: 62, w: 12, h: 30 }, { id: 'serverRack', x: 334, y: 62, w: 12, h: 30 },
    { id: 'terminal', x: 312, y: 128, w: 30, h: 16 },
  ];
  const pillars = [[190, 84], [190, 160], [100, 160]];
  const shapes = [
    rect('sp-floor', F.x, F.y, F.w, F.h, CARPET),
    rect('sp-floor', core.x, core.y, core.w, core.h, CORE), rect('sp-floor', hall.x, hall.y, hall.w, hall.h, '#13161c'),
    rect('sp-floor', meet.x, meet.y, meet.w, meet.h, GLASSROOM), rect('sp-floor', server.x, server.y, server.w, server.h, SERVER),
    rect('sp-floor', stair.x, stair.y, stair.w, stair.h, STAIR),
    ...lift(48, 14, 22, 26, 'e'), ...lift(48, 50, 22, 26, 'e'), steps(12, 14, 26, 94),
    ...wallWithGaps(76, 6, 76, 118, [[17, 37], [53, 73]]), // the lift doors open onto the floor
    ...wallWithGaps(6, 118, 76, 118, [[18, 34]]), stairDoor(26, 118, false), // the service stair's door
    ...wallWithGaps(42, 6, 42, 118, [[94, 110]]),
    ...wallWithGaps(6, 152, 76, 152, [], 'ff-glass'), ...wallWithGaps(76, 152, 76, 234, [[166, 182]], 'ff-glass'),
    ...wallWithGaps(276, 6, 276, 234, [[102, 122], [190, 206]]), stairDoor(276, 198, true),
    wall(276, 150, 354, 150), steps(296, 162, 50, 64),
    ...pillars.map(([x, y]) => pillar(x, y)),
    ...curtain(),
    ...coversOf(furniture), ...pillars.map(([x, y]) => pillarCover(x, y)),
  ];
  const labels = [
    { x: 12, y: 15, text: 'SERVICE STAIRS' }, { x: 46, y: 90, text: 'LIFTS' }, { x: 10, y: 163, text: 'MEETING ROOM' },
    { x: 282, y: 108, text: 'SERVER ROOM', hi: true }, { x: 282, y: 178, text: 'FIRE STAIRS' },
  ];
  // The fight's spots by hand: the crew dug in round the server room's door, the drones out on the open floor.
  const C = (x, y, cover) => ({ at: [x, y], cover });
  const ground = {
    room: { x: 76, y: 6, w: 278, h: 150 }, // the open floor's east half and the server room: the camera's box
    crew: [C(268, 92, 'full'), C(286, 112, 'full'), C(286, 58, 'full'), C(264, 30, 'half'), C(264, 50, 'half'), C(264, 118, 'half'), C(200, 92, 'full'), C(306, 112, 'open'), C(286, 132, 'half'), C(240, 92, 'open'), C(250, 140, 'open')],
    guards: [C(110, 30, 'half'), C(110, 112, 'half'), C(112, 50, 'half'), C(182, 84, 'full'), C(180, 30, 'half'), C(182, 160, 'full'), C(110, 132, 'half'), C(140, 84, 'open'), C(150, 156, 'open'), C(98, 90, 'open'), C(176, 108, 'half'), C(160, 72, 'open')],
    entrances: [[78, 27], [78, 63], [26, 122]], // two lifts and the service stair
    helpDoor: [278, 198], // the fire stair's door, behind the crew
    floorTag: 'FLOOR 31 · SERVER ROOM',
  };
  return {
    look: 'A', site: site({
      name: 'a Glass Heights office floor', shapes, labels, furniture,
      paths: { in: [[60, 27], [88, 27]], inside: [[88, 27], [196, 92]], target: [[196, 92], [284, 112], [320, 110]], out: [[320, 110], [284, 112], [196, 92], [88, 27], [60, 27]] },
      points: { van: [60, 27], perch: [60, 63], target: [320, 110] },
      posts: { in: [100, 80], inside: [150, 92], target: [140, 92] },
    }),
    rooms: [core, hall, meet, open, server, stair], ground,
  };
}

// --------------------------------------------------------------------------------------------------------------
// B. Generated rooms: data/places.js floorPlan's split, with an office kit. Spots come from the furniture's cover.
// --------------------------------------------------------------------------------------------------------------
const OFFICE = { entry: 'hall', rooms: ['office', 'office', 'lab', 'office'], target: 'server', depth: 3, minW: 72, minH: 58 };
// Copied from data/places.js splitRooms (a build would add an `office` kind there instead).
function splitRooms(r, q, spec, depth, joins) {
  const { minW, minH } = spec;
  const canV = q.w >= minW * 2 + 4, canH = q.h >= minH * 2 + 4;
  if (!depth || (!canV && !canH)) return [q];
  const v = canV && (!canH || q.w / q.h > between(r, 90, 150) / 100);
  const x = v ? between(r, q.x + minW, q.x + q.w - minW) : q.x;
  const y = v ? q.y : between(r, q.y + minH, q.y + q.h - minH);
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
/** stageSpots kept inside one room: everything outside it is blocked (hidden rects the plan never draws), the guards' post
 *  just inside its door and the crew's anchor at its far side. What core/fightspots.js would do with walls that block. */
export function roomSpots(s, room, post, far, need = stageNeed(4)) {
  const out = (x, y, w, h) => ({ t: 'rect', cls: 'sp-block', x, y, w, h, hidden: true });
  const walls = [out(0, 0, W, room.y), out(0, room.y + room.h, W, H - room.y - room.h), out(0, room.y, room.x, room.h), out(room.x + room.w, room.y, W - room.x - room.w, room.h)].filter((q) => q.w > 0 && q.h > 0);
  const sub = { ...s, shapes: [...s.shapes, ...walls], posts: { ...s.posts, target: post }, paths: { ...s.paths, target: [post, far, far] } };
  return stageSpots(sub, 'target', need);
}
const doorGap = (j) => (j.v ? [[j.start[0], j.start[1]], [j.door[1] - 7, j.door[1] + 7]] : [[j.start[0], j.start[1]], [j.door[0] - 7, j.door[0] + 7]]);

export function genFloor(key = 'floor31') {
  const r = hashRng('office', key);
  const joins = [];
  const rooms = splitRooms(r, F, OFFICE, OFFICE.depth, joins).map((q, i) => ({ ...q, id: `r${i}` }));
  const byBox = (q) => rooms.find((x) => x.x === q.x && x.y === q.y && x.w === q.w && x.h === q.h);
  for (const j of joins) { j.a = byBox(j.a); j.b = byBox(j.b); }
  // The lifts open into a room on the floor's south edge (in place of placeSite's street door).
  const entry = pick(r, rooms.filter((q) => q.y + q.h === F.y + F.h));
  const liftAt = [between(r, entry.x + 26, entry.x + entry.w - 26), F.y + F.h];
  // The deepest room is the target (placeSite's rule): the server room.
  const walk = [{ room: entry, path: [] }];
  for (const { room, path } of walk) for (const j of joins) {
    const other = room === j.a ? j.b : room === j.b ? j.a : null;
    if (other && !walk.some((p) => p.room === other)) walk.push({ room: other, path: [...path, j] });
  }
  walk.sort((a, b) => b.path.length - a.path.length || b.room.w * b.room.h - a.room.w * a.room.h);
  const { room: target, path } = walk[0];
  // The way the crew walked: lift, then each door, then the target's middle.
  const route = [[liftAt[0], liftAt[1] - 14]];
  for (const j of path) { const at = route.at(-1); route.push(j.v ? [at[0], j.door[1]] : [j.door[0], at[1]], j.door); }
  route.push(centre(target));
  // Every leaf room touching the floor's edge on a side away from its doors gets a fire stair door there: the second way in
  // a dead-end room needs, so help doesn't come through the same door as the drones (the rule a build would add).
  const kinds = new Map(rooms.map((q) => [q, q === target ? 'server' : q === entry ? 'hall' : pick(r, OFFICE.rooms)]));
  const NAMES = { server: 'SERVER ROOM', hall: 'LIFT LOBBY', office: 'OFFICE', lab: 'LAB' };
  const blocked = [
    ...route.slice(1).map((p, i) => ({ x: Math.min(p[0], route[i][0]) - 9, y: Math.min(p[1], route[i][1]) - 9, w: Math.abs(p[0] - route[i][0]) + 18, h: Math.abs(p[1] - route[i][1]) + 18 })),
    ...joins.map((j) => ({ x: j.door[0] - 12, y: j.door[1] - 12, w: 24, h: 24 })),
  ];
  // The target's fire stair: on its longest outside edge.
  const edges = [
    target.y === F.y && ['n', [Math.round(target.x + target.w / 2), F.y]],
    target.y + target.h === F.y + F.h && ['s', [Math.round(target.x + target.w / 2), F.y + F.h]],
    target.x === F.x && ['w', [F.x, Math.round(target.y + target.h / 2)]],
    target.x + target.w === F.x + F.w && ['e', [F.x + F.w, Math.round(target.y + target.h / 2)]],
  ].filter(Boolean);
  const [fireSide, fireAt] = edges[0] ?? ['n', centre(target)];
  blocked.push({ x: fireAt[0] - 14, y: fireAt[1] - 14, w: 28, h: 28 }, { x: liftAt[0] - 16, y: liftAt[1] - 20, w: 32, h: 20 });
  const furniture = [];
  const labels = [];
  const shapes = [rect('sp-floor', F.x, F.y, F.w, F.h, CARPET)];
  for (const q of rooms) {
    const kind = kinds.get(q);
    const text = NAMES[kind];
    shapes.push(rect('sp-floor', q.x + 1, q.y + 1, q.w - 2, q.h - 2, kind === 'server' ? SERVER : kind === 'hall' ? CORE : kind === 'lab' ? '#141b1e' : CARPET));
    furniture.push(...furnishRoom(r, q, kind === 'hall' ? 'hall' : kind, [...blocked, { x: q.x + 5, y: q.y + 4, w: text.length * 5.6 + 2, h: 9 }]));
    labels.push({ x: q.x + 6, y: q.y + 11, text, hi: q === target });
  }
  for (const j of joins) {
    const [, [a, b]] = doorGap(j);
    shapes.push(...(j.v ? wallWithGaps(j.start[0], j.start[1], j.end[0], j.end[1], [[a, b]]) : wallWithGaps(j.start[0], j.start[1], j.end[0], j.end[1], [[a, b]])));
    shapes.push(j.v ? rect('sp-indoor', j.door[0] - 1, j.door[1] - 7, 2, 14, '#6a7389') : rect('sp-indoor', j.door[0] - 7, j.door[1] - 1, 14, 2, '#6a7389'));
  }
  shapes.push(...lift(liftAt[0] - 24, liftAt[1] - 18, 20, 16, 'n'), ...lift(liftAt[0] + 4, liftAt[1] - 18, 20, 16, 'n'));
  shapes.push(stairDoor(fireAt[0] + (fireSide === 'e' ? -2 : fireSide === 'w' ? 2 : 0), fireAt[1] + (fireSide === 's' ? -2 : fireSide === 'n' ? 2 : 0), fireSide === 'e' || fireSide === 'w'));
  shapes.push(...curtain(), ...coversOf(furniture));
  const tgt = centre(target);
  // The post the drones push from: the door the crew came in by (they followed them up).
  const lastDoor = path.at(-1)?.door ?? liftAt;
  const s = site({
    name: 'a generated Glass Heights floor', shapes, labels, furniture,
    paths: { in: [[liftAt[0], liftAt[1] - 6], route[0]], inside: route.slice(0, -1), target: [route.at(-2), tgt], out: [...route].reverse() },
    points: { van: [liftAt[0], liftAt[1] - 6], perch: [liftAt[0], liftAt[1] - 6], target: tgt },
    posts: { in: route[0], inside: route.at(-2), target: lastDoor },
  });
  const fight = target;
  // Kept to the fight room: core/fightspots.js reads rects only and walls are lines, so without this the spots spill
  // through the walls into the next room (see the README). The drones push in from the door the crew came by.
  const inDoor = path.at(-1);
  const step = inDoor ? (inDoor.v ? [inDoor.door[0] < tgt[0] ? 10 : -10, 0] : [0, inDoor.door[1] < tgt[1] ? 10 : -10]) : [0, -10];
  const post = [lastDoor[0] + step[0], lastDoor[1] + step[1]];
  const far = [Math.max(fight.x + 14, Math.min(fight.x + fight.w - 14, tgt[0] + step[0] * 3)), Math.max(fight.y + 14, Math.min(fight.y + fight.h - 14, tgt[1] + step[1] * 3))];
  const staged = roomSpots(s, fight, post, far);
  const roomOf = (p) => rooms.find((q) => inRoom(p, q));
  // Ways in: every door of the fight room (the drones come through them), and the lifts if the fight is in the lobby.
  const doors = joins.filter((j) => j.a === fight || j.b === fight).map((j) => j.door);
  const ground = { ...staged, entrances: doors.length ? doors : staged.entrances, helpDoor: fireAt, room: { x: fight.x, y: fight.y, w: fight.w, h: fight.h }, floorTag: 'FLOOR 31 · SERVER ROOM' };
  return { look: 'B', site: s, rooms: rooms.map((q) => ({ ...q, name: NAMES[kinds.get(q)] })), ground, roomOf, kinds };
}

// --------------------------------------------------------------------------------------------------------------
// C. The tower's shell by hand, the fit-out generated: one core (lifts, stairs), the pillars and the glass are the
//    building's and the same on every floor; each floor's key picks what each bay is and furnishes it.
// --------------------------------------------------------------------------------------------------------------
const SHELL = { core: { x: 146, y: 78, w: 68, h: 84 }, pillars: [[76, 64], [76, 176], [284, 64], [284, 176]] };
const BAYS = { // the floor round the core, in four bays; each gets a kind from the floor's key
  west: { x: 6, y: 6, w: 140, h: 228 }, east: { x: 214, y: 6, w: 140, h: 228 },
  north: { x: 146, y: 6, w: 68, h: 72 }, south: { x: 146, y: 162, w: 68, h: 72 },
};
const BAY_KINDS = ['open', 'open', 'meeting', 'server', 'exec'];

/** An open-plan bay: desks back to back in rows with an aisle, clear of the pillars and the way through. */
function deskRows(r, q, blocked) {
  const out = [];
  const across = q.w >= 120;
  const cols = across ? [q.x + 14, q.x + q.w - 66] : [q.x + 8];
  for (const x0 of cols) for (let y = q.y + 16; y + 38 < q.y + q.h - 6; y += between(r, 54, 66)) {
    for (const [dx, dy] of [[0, 0], [26, 0], [0, 20], [26, 20]]) {
      const b = { id: 'desk', x: x0 + dx, y: y + dy, w: 26, h: 18 };
      if (!blocked.some((z) => overlap(b, z, 2)) && b.x + b.w < q.x + q.w - 3) out.push(b);
    }
  }
  return out;
}

export function shellFloor(key = 'floor31') {
  const r = hashRng('shell', key);
  const core = SHELL.core;
  // The west and east bays pick a kind; one of them is always the server room (the job's target).
  const serverEast = r() < 0.5;
  const west = serverEast ? pick(r, ['open', 'open', 'meeting', 'exec']) : 'server';
  const east = serverEast ? 'server' : pick(r, ['open', 'open', 'meeting', 'exec']);
  const kindOf = { west, east, north: 'lobby', south: 'service' };
  const tgtBay = serverEast ? 'east' : 'west';
  const otherBay = serverEast ? 'west' : 'east';
  // A server room takes part of its bay behind a wall; the rest of that bay stays open floor in front of it.
  const T = BAYS[tgtBay];
  const depth = between(r, 64, 80);
  const tgtRoom = serverEast ? { x: T.x + T.w - depth, y: T.y, w: depth, h: between(r, 120, 150) } : { x: T.x, y: T.y, w: depth, h: between(r, 120, 150) };
  const tgtDoorY = between(r, tgtRoom.y + 30, tgtRoom.y + tgtRoom.h - 20);
  const doorX = serverEast ? tgtRoom.x : tgtRoom.x + tgtRoom.w;
  const lobbyLift = [core.x + core.w / 2, core.y];
  const route = [[lobbyLift[0], core.y - 12], [serverEast ? core.x + core.w + 24 : core.x - 24, core.y - 12], [serverEast ? core.x + core.w + 24 : core.x - 24, tgtDoorY], [doorX, tgtDoorY], centre(tgtRoom)];
  const blocked = [
    ...route.slice(1).map((p, i) => ({ x: Math.min(p[0], route[i][0]) - 10, y: Math.min(p[1], route[i][1]) - 10, w: Math.abs(p[0] - route[i][0]) + 20, h: Math.abs(p[1] - route[i][1]) + 20 })),
    ...SHELL.pillars.map(([x, y]) => ({ x: x - 9, y: y - 9, w: 18, h: 18 })),
    { x: core.x - 12, y: core.y - 12, w: core.w + 24, h: core.h + 24 },
  ];
  const furniture = [];
  const shapes = [rect('sp-floor', F.x, F.y, F.w, F.h, CARPET)];
  const labels = [];
  const rooms = [];
  // The target room: racks along its walls, a console; its own fire stair on the outside wall.
  shapes.push(rect('sp-floor', tgtRoom.x, tgtRoom.y, tgtRoom.w, tgtRoom.h, SERVER));
  furniture.push(...furnishRoom(r, tgtRoom, 'server', [...blocked, { x: tgtRoom.x + 4, y: tgtRoom.y + 3, w: 70, h: 10 }]));
  const wallX = serverEast ? tgtRoom.x : tgtRoom.x + tgtRoom.w;
  shapes.push(...wallWithGaps(wallX, tgtRoom.y, wallX, tgtRoom.y + tgtRoom.h, [[tgtDoorY - 9, tgtDoorY + 9]]), wall(tgtRoom.x, tgtRoom.y + tgtRoom.h, tgtRoom.x + tgtRoom.w, tgtRoom.y + tgtRoom.h));
  shapes.push(rect('sp-indoor', wallX - 1, tgtDoorY - 9, 2, 18, '#6a7389'));
  labels.push({ x: tgtRoom.x + 6, y: tgtRoom.y + 11, text: 'SERVER ROOM', hi: true });
  rooms.push({ id: 'server', name: 'Server room', ...tgtRoom });
  // The fire stair: below the server room in the same bay, opening onto the floor in front of it.
  const fire = { x: tgtRoom.x, y: tgtRoom.y + tgtRoom.h, w: tgtRoom.w, h: F.y + F.h - tgtRoom.y - tgtRoom.h };
  shapes.push(rect('sp-floor', fire.x, fire.y, fire.w, fire.h, STAIR), steps(fire.x + 14, fire.y + 12, fire.w - 28, fire.h - 22));
  const fireDoorY = fire.y + Math.round(fire.h / 2);
  shapes.push(...wallWithGaps(wallX, fire.y, wallX, fire.y + fire.h, [[fireDoorY - 8, fireDoorY + 8]]), stairDoor(wallX, fireDoorY, true));
  labels.push({ x: fire.x + 6, y: fire.y + 11, text: 'FIRE STAIRS' });
  rooms.push({ id: 'fire', name: 'Fire stair', ...fire });
  // The open floor in front of the server room, and the other bay.
  const front = serverEast ? { x: T.x, y: T.y, w: T.w - depth, h: T.h } : { x: T.x + depth, y: T.y, w: T.w - depth, h: T.h };
  furniture.push(...deskRows(r, front, blocked));
  rooms.push({ id: 'front', name: 'Open floor', ...front });
  const O = BAYS[otherBay];
  const okind = kindOf[otherBay];
  if (okind === 'open') furniture.push(...deskRows(r, O, blocked));
  else {
    // A glass-walled room in the bay (meeting or an executive's), its door onto the aisle by the core.
    const gx = serverEast ? O.x : O.x + 30, gw = O.w - 30, gy = between(r, O.y + 20, O.y + 60), gh = between(r, 90, 130);
    const g = { x: gx, y: gy, w: gw, h: gh };
    const doorEdge = serverEast ? g.x + g.w : g.x;
    shapes.push(rect('sp-floor', g.x, g.y, g.w, g.h, GLASSROOM), glass(g.x, g.y, g.x + g.w, g.y), glass(g.x, g.y + g.h, g.x + g.w, g.y + g.h),
      ...wallWithGaps(doorEdge, g.y, doorEdge, g.y + g.h, [[g.y + g.h / 2 - 8, g.y + g.h / 2 + 8]], 'ff-glass'));
    furniture.push(...furnishRoom(r, g, okind === 'meeting' ? 'office' : 'office', blocked));
    labels.push({ x: g.x + 6, y: g.y + 11, text: okind === 'meeting' ? 'MEETING ROOM' : 'OFFICE' });
    rooms.push({ id: 'glass', name: okind === 'meeting' ? 'Meeting room' : 'Office', ...g });
  }
  rooms.push({ id: 'other', name: 'Open floor', ...O });
  // The core (the shell's): passenger lifts north, the service lift and stair south.
  shapes.push(rect('ff-core', core.x, core.y, core.w, core.h));
  shapes.push(...lift(core.x + 8, core.y + 4, 22, 22, 'n'), ...lift(core.x + 38, core.y + 4, 22, 22, 'n'));
  shapes.push(...lift(core.x + 8, core.y + core.h - 26, 22, 22, 's'), steps(core.x + 38, core.y + 32, 22, core.h - 40), stairDoor(core.x + 49, core.y + core.h, false));
  labels.push({ x: core.x + 6, y: core.y - 4, text: 'LIFTS' }, { x: core.x + 4, y: core.y + core.h + 10, text: 'SERVICE LIFT' });
  rooms.push({ id: 'lobby', name: 'Lift lobby', ...BAYS.north }, { id: 'service', name: 'Service', ...BAYS.south });
  shapes.push(...SHELL.pillars.map(([x, y]) => pillar(x, y)), ...curtain(), ...coversOf(furniture), ...SHELL.pillars.map(([x, y]) => pillarCover(x, y)));
  const tgt = centre(tgtRoom);
  const s = site({
    name: 'a Glass Heights tower floor', shapes, labels, furniture,
    paths: { in: [[lobbyLift[0], core.y + 4], route[0]], inside: route.slice(0, 3), target: [route[2], route[3], tgt], out: [...route].reverse() },
    points: { van: [lobbyLift[0], core.y + 4], perch: [lobbyLift[0], core.y + 4], target: tgt },
    // The drones come up the service lift and stair, south of the core, and push round to the server room's front.
    posts: { in: route[0], inside: route[1], target: [serverEast ? core.x + core.w + 10 : core.x - 10, core.y + core.h + 20] },
  });
  const staged = stageSpots(s, 'target', stageNeed(4));
  const ground = {
    ...staged,
    entrances: [[core.x + 19, core.y + core.h + 4], [core.x + 49, core.y + core.h + 4]], // the service lift and the service stair
    helpDoor: [lobbyLift[0], core.y - 4], // the passenger lift, behind the crew; the fire stair's door is the other way up
    helpStair: [wallX + (serverEast ? -4 : 4), fireDoorY],
    floorTag: 'FLOOR 31 · SERVER ROOM',
    room: serverEast ? { x: front.x - 24, y: F.y, w: F.x + F.w - front.x + 24, h: F.h } : { x: F.x, y: F.y, w: front.x + front.w + 24 - F.x, h: F.h },
  };
  return { look: 'C', site: s, rooms, ground, serverEast };
}
