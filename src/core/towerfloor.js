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
import { siteRects, BLOCK, COVER } from './fightspots.js';
import { TOWERS, TOWER_W as W, TOWER_H as H, TOWER_ROOMS, TOWER_OTHER_ROOMS, TOWER_HOME_ROOMS, INSIDE_FIGHTS } from '../data/towers.js';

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
 *  `v` in from that face ('back': against the glass), turned with the room; `turn` runs it the other way (along a side wall). */
function inRoom(q, id, u, v, turn = false) {
  const f = FURNITURE[id];
  const [w, h] = across(q) !== turn ? [f.w, f.h] : [f.h, f.w]; // turn: the piece runs across the room, along a side wall
  const len = faceLen(q), deep = depthOf(q);
  const uu = u === 0.5 ? Math.round((len - (across(q) ? w : h)) / 2) : u < 0 ? len + u - (across(q) ? w : h) : u; // 0.5: centred along the face
  const vv = v === 'back' ? deep - (across(q) ? h : w) - 4 : v === 'mid' ? Math.round((deep - (across(q) ? h : w)) / 2) : v;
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
  // Penthouse Heist's study on its job's floor (lay 2, 2026-12-20; the vault door and the scroll painting drawn at last): the bookcases, the
  // desk on its rug, and the vault door set in a side wall with the scroll painting hung beside it.
  studyVault: [ // the vault and its painting first: they are the job
    [['vaultDoor', -4, 12, true], ['vaultDoor', 4, 12, true], ['vaultDoor', -4, 8, true], ['vaultDoor', 4, 8, true], ['vaultDoor', -4, 28, true], ['vaultDoor', 4, 28, true], ['vaultDoor', 0.5, 'back'], ['vaultDoor', -14, 'back'], ['vaultDoor', 14, 'back']],
    [['scrollPainting', -4, 42, true], ['scrollPainting', 4, 42, true], ['scrollPainting', -4, 38, true], ['scrollPainting', 4, 38, true], ['scrollPainting', -16, 'back'], ['scrollPainting', 16, 'back'], ['scrollPainting', -26, 'back'], ['scrollPainting', 26, 'back'], ['scrollPainting', -8, 2], ['scrollPainting', 8, 2]],
    [['shelving', 6, 'back'], ['shelving', 30, 'back']], [['shelving', -6, 'back'], ['shelving', -30, 'back']], [['rug', 24, 18], ['rug', -24, 18]], [['desk', 30, 20], ['desk', -30, 20]],
  ],

  // A penthouse's other rooms (2026-12-20): a bedroom (the bed against the glass, a rug, a sofa, a plant), a dining room (the table, a fish
  // tank, a plant).
  bedroom: [
    [['bed', 0.5, 'back'], ['bed', 8, 'back'], ['bed', -8, 'back']], [['rug', 8, 6], ['rug', -8, 6]], [['sofa', -6, 4], ['sofa', 6, 4]], [['plant', 4, 4], ['plant', -4, 4]],
  ],
  dining: [
    [['diningTable', 0.5, 'mid'], ['diningTable', 10, 12], ['diningTable', -10, 12]], [['aquarium', 6, 'back'], ['aquarium', -6, 'back']], [['plant', 4, 4], ['plant', -4, 4]],
  ],
  // A Clean Record's records room: the terminal and a filing wall at the back, the nurses' station counter by the door.
  records: [
    [['terminal', 10, 'back'], ['terminal', -10, 'back']], [['shelving', -6, 'back'], ['shelving', 6, 'back']],
    [['barCounter', -8, 10], ['barCounter', 8, 10], ['barCounter', -8, 22], ['barCounter', 8, 22], ['barCounter', -8, 32], ['barCounter', 8, 32]],
  ],
};

/** A room's pieces by kind: racks in rows in the server room, a holo table in a meeting room, the pack's kits for the rest. */
function fitRoom(r, q, kind, door, keepOut, lay = 1) {
  const keep = [box(door[0] - 14, door[1] - 14, 28, 28), ...keepOut];
  const fit = kind === 'study' && lay >= 2 ? TARGET_FIT.studyVault : TARGET_FIT[kind];
  if (kind === 'kitchen') kind = 'pantry'; // a penthouse's kitchen has a pantry's pieces
  if (fit) {
    const out = [];
    const fits = (b) => {
      const inside = b.x >= q.x + 3 && b.y >= q.y + 3 && b.x + b.w <= q.x + q.w - 3 && b.y + b.h <= q.y + q.h - 3;
      const under = ['desk', 'sofa', 'bed', 'diningTable'].includes(b.id) ? out.filter((z) => z.id !== 'rug') : out; // these stand on the rug
      return inside && !keep.some((z) => overlap(b, z)) && !under.some((z) => overlap(b, z, 2));
    };
    for (const places of fit) {
      const b = places.map(([id, u, v, turn]) => inRoom(q, id, u, v, turn)).find(fits);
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

/** The lift's lobby (lay 2): the floor just off the passenger lift's doors, LOBBY wide and deep. */
const LOBBY = [64, 34];
function lobby(w) {
  const [x, y] = w.at; const [L, D] = LOBBY;
  return { n: box(x - L / 2, y - D, L, D), s: box(x - L / 2, y, L, D), e: box(x, y - L / 2, D, L), w: box(x - D, y - L / 2, D, L) }[w.face];
}

/** How far the target room's middle stands from the passenger lift's doors on a floor laid out for the whole job (lay 2, 2026-12-20). */
export const RUN_APART = 120;
const OFF_RUN = 75; // how far the enemies' post stands off the line from the target's door to the lift, when it is nearer the lift
/** lay 3 (2026-12-20, design log "Enemy spots off the crew's lift"): no enemy spot within LIFT_CLEAR of the passenger lift's doors
 *  (`site.fight.keepOff`, read by core/fightspots.js); on lay 2 the slab gave one on 31 of its 53 office floors, taken in 1 run in 5 there. */
export const LIFT_CLEAR = 40;
/** lay 4 (2026-12-20, glass as cover, step 1; design log "Glass as cover, step 1: spots at the glass"): a glass room (TOWER_ROOMS glass: a
 *  meeting room, an office, a dining room) whose door opens onto the fight's ground gets hidden `sp-pane` pieces just inside each length of its
 *  glass that faces a side's anchor (the runners' at the target's door, the enemies' post). core/fightspots.js counts a pane as half cover
 *  (COVER) and puts its spot on the room's side, so whichever side reaches the room through its door (wallsAllow) can stand at the glass;
 *  a spot out on the floor beyond the glass never comes of it (it would stand within WALL_CLEAR of the wall). PANE: each piece `len` long,
 *  `thick` deep, its middle `in` inside the glass, one every `step` along a length of wall, `end` clear of the length's ends. A piece is
 *  shorter than a container (fightspots FULL_AT), so it is half cover. */
export const PANE = { len: 16, thick: 3, in: 4, step: 20, end: 3 };
/** lay 4: how many more rolls a floor tries, once one meets BAR, for one with a pane spot among either side's first spots (the runners' best
 *  3, the enemies' first 4); none found, the first roll to meet the bar is kept (the owner's pick 2026-12-21, "Reach 72 prefer glass"). */
export const PANE_PREFER = 4;
function panes(rooms, T, ground, anchors) {
  const out = [];
  for (const q of rooms) {
    if (q === T || !TOWER_ROOMS[q.kind]?.glass || !inBox(q.door, ground)) continue;
    const c = [q.x + q.w / 2, q.y + q.h / 2];
    for (const w of q.walls) {
      const flat = w.y1 === w.y2; // the length runs east-west
      const mid = [(w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2];
      const n = flat ? [0, Math.sign(mid[1] - c[1])] : [Math.sign(mid[0] - c[0]), 0]; // out of the room
      if (!anchors.some((a) => (a[0] - mid[0]) * n[0] + (a[1] - mid[1]) * n[1] > 0)) continue; // faces neither side
      const lo = Math.min(flat ? w.x1 : w.y1, flat ? w.x2 : w.y2) + PANE.end, hi = Math.max(flat ? w.x1 : w.y1, flat ? w.x2 : w.y2) - PANE.end;
      const k = Math.floor((hi - lo - PANE.len) / PANE.step) + 1;
      if (k < 1) continue;
      const a0 = lo + (hi - lo - PANE.len - (k - 1) * PANE.step) / 2; // the pieces centred along the length
      for (let i = 0; i < k; i++) {
        const a = a0 + i * PANE.step;
        const inner = (flat ? w.y1 : w.x1) - (flat ? n[1] : n[0]) * PANE.in - PANE.thick / 2;
        out.push(hidden('sp-pane', flat ? box(a, inner, PANE.len, PANE.thick) : box(inner, a, PANE.thick, PANE.len)));
      }
    }
  }
  return out;
}

/** A penthouse's open floor (2026-12-20, Penthouse Heist): no desks. A dining table, then lounges (a rug between two sofas) packed with room
 *  to walk round them, a fish tank now and then, and plants against the glass. Clear of everything in `blocked`. */
function homeFloor(r, F, blocked) {
  const out = [];
  const clear = (b, pad = 14) => !blocked.some((z) => overlap(b, z)) && !out.some((z) => overlap(b, z, pad)) && b.x >= F.x + 6 && b.y >= F.y + 6 && b.x + b.w <= F.x + F.w - 6 && b.y + b.h <= F.y + F.h - 6;
  const put = (set, x, y) => { const bs = set.map(([dx, dy, id]) => ({ id, x: x + dx, y: y + dy, w: FURNITURE[id].w, h: FURNITURE[id].h })); if (!bs.every((b) => clear(b))) return false; out.push(...bs); return true; };
  // The dining table: the first clear place, scanning from a hashed corner.
  const ox = between(r, 0, 5), oy = between(r, 0, 5);
  const xs = []; for (let x = F.x + 10 + ox; x < F.x + F.w - 40; x += 6) xs.push(x);
  const ys = []; for (let y = F.y + 10 + oy; y < F.y + F.h - 22; y += 6) ys.push(y);
  if (r() < 0.5) xs.reverse();
  if (r() < 0.5) ys.reverse();
  done: for (const y of ys) for (const x of xs) if (put([[0, 0, 'diningTable']], x, y)) break done;
  // Lounges: a sofa, a rug, a sofa, facing each other.
  const lounge = [[0, 0, 'sofa'], [0, 16, 'rug'], [0, 38, 'sofa']];
  for (const y of [...ys].reverse()) for (const x of xs) if (r() < 0.5) put(lounge, x, y);
  if (!out.some((p) => p.id === 'sofa')) sofa: for (const y of ys) for (const x of xs) if (put([[0, 0, 'sofa']], x, y)) break sofa; // a home has somewhere to sit
  fish: for (const y of ys) for (const x of xs) if (r() < 0.02 && put([[0, 0, 'aquarium']], x, y)) break fish; // one fish tank at most
  for (let k = 0; k < 6; k++) { // plants against the glass
    const b = { id: 'plant', w: 9, h: 9, x: k % 2 ? F.x + 4 : F.x + F.w - 13, y: between(r, F.y + 8, F.y + F.h - 17) };
    if (r() < 0.6 && !blocked.some((z) => overlap(b, z, 2)) && !out.some((z) => overlap(b, z, 4))) out.push(b);
  }
  return out;
}

/** One roll at a floor: its layout and fight ground, or null if this roll can't hold a fight. lay 2 (the floor is the job's, from the walk
 *  inside; the run to the lift): the target stands RUN_APART or more from the lift, and the fight's ground reaches the lift's doors. */
function layFloor(T0, key, target = 'server', lay = 1, home = false) {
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
  const cands = rooms.filter((q) => faceLen(q) >= 70 && depthOf(q) >= 54 && q.w >= 72 && (lay < 2 || dist(centre(q), liftWay.at) >= RUN_APART));
  if (!cands.length || rooms.length < 2) return null;
  const wallOf = pick(r, [...new Set(cands.map((c) => c.side))]);
  const T = pick(r, cands.filter((q) => q.side === wallOf));
  rooms.forEach((q, i) => { q.kind = q === T ? target : pick(r, home ? TOWER_HOME_ROOMS : TOWER_OTHER_ROOMS); q.id = `r${i}`; });
  if (home && !rooms.some((q) => q.kind === 'bedroom')) { const q = rooms.find((x) => x !== T); if (q) q.kind = 'bedroom'; } // a home has a bedroom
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
  const desks = home ? homeFloor(r, F, blocked) : openFloor(r, F, blocked);
  const furniture = [...desks];
  for (const q of rooms) furniture.push(...fitRoom(r, q, q.kind, q.door, pills, lay));
  // 6. The fight's ground: the target and the open floor in front of its door.
  const deep = 150, wide = 70;
  const front = across(T)
    ? box(T.x - wide, T.inner === 's' ? T.y + T.h : T.y - deep, T.w + wide * 2, deep)
    : box(T.inner === 'e' ? T.x + T.w : T.x - deep, T.y - wide, deep, T.h + wide * 2);
  const clip = (q) => { const x = Math.max(F.x, q.x), y = Math.max(F.y, q.y); return box(x, y, Math.min(F.x + F.w, q.x + q.w) - x, Math.min(F.y + F.h, q.y + q.h) - y); };
  const fb = clip(front);
  const x0 = Math.min(fb.x, T.x), y0 = Math.min(fb.y, T.y);
  const hold = clip(box(x0, y0, Math.max(fb.x + fb.w, T.x + T.w) - x0, Math.max(fb.y + fb.h, T.y + T.h) - y0));
  // lay 2: the ground stretches on to the lift's doors (the runners' way off the lift, and room either side of it), so the walk, a run to the
  // lift and the light all cover it. The enemies' post stays out in front of the target's door (`hold`).
  const reach = (() => {
    if (lay < 2) return hold;
    const xs = [...route.map((p) => p[0]), hold.x, hold.x + hold.w], ys = [...route.map((p) => p[1]), hold.y, hold.y + hold.h];
    const [a, b2] = [Math.min(...xs) - 24, Math.min(...ys) - 24];
    return clip(box(a, b2, Math.max(...xs) + 24 - a, Math.max(...ys) + 24 - b2));
  })();
  const ground = hold; // where the enemies' post is looked for (below); the blocks and the dark go by `reach`
  const svc = T0.ways.find((w) => w.kind === 'service');
  const stairs = T0.ways.filter((w) => w.kind === 'stair').sort((a, b) => dist(a.at, end) - dist(b.at, end));
  const enemyWays = [svc, stairs[0]];
  // The enemies' post: out on the floor in front of the door, towards their ways in, clear of the rooms, the shell and the pieces.
  const toward = [0, 1].map((i) => (outOf(enemyWays[0].at, enemyWays[0].face, 20)[i] + outOf(enemyWays[1].at, enemyWays[1].face, 20)[i]) / 2);
  const dir = OUT[T.inner];
  const solidAll = [...rooms.filter((q) => q !== T), ...solid, ...pills, ...desks, ...T0.outside];
  let post = null;
  // lay 2: the lift is the crew's way out, behind them, so the enemies' post stands off their run to it: no nearer the lift than the target's
  // door, or else at least OFF_RUN from the straight line between the door and the lift's doors (a run crosses the floor past them, not
  // through them).
  const offRun = (p) => {
    const [ax, ay] = end, [bx, by] = start;
    const L = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L));
    return Math.hypot(p[0] - (ax + t * (bx - ax)), p[1] - (ay + t * (by - ay)));
  };
  const awayFromLift = (p) => lay < 2 || dist(p, start) >= dist(end, start) || offRun(p) >= OFF_RUN;
  for (const d of [130, 115, 100, 145, 85]) {
    for (const s of [0, 0.3, -0.3, 0.6, -0.6]) {
      const v = [toward[0] - end[0], toward[1] - end[1]];
      const n = Math.hypot(...v) || 1;
      const u = [v[0] / n + dir[0] * 1.2 - (v[1] / n) * s, v[1] / n + dir[1] * 1.2 + (v[0] / n) * s];
      const m = Math.hypot(...u);
      const p = [Math.round(end[0] + (u[0] / m) * d), Math.round(end[1] + (u[1] / m) * d)];
      if (inBox(p, ground, 12) && !inBox(p, T) && awayFromLift(p) && !solidAll.some((z) => inBox(p, box(z.x - 6, z.y - 6, z.w + 12, z.h + 12)))) { post = p; break; }
    }
    if (post) break;
  }
  // Else the clear point of the ground at least 80 from the door that is nearest their ways in.
  const clearAt = (p) => !inBox(p, T, -4) && !solidAll.some((z) => inBox(p, box(z.x - 6, z.y - 6, z.w + 12, z.h + 12)));
  if (!post) {
    for (let y = ground.y + 12; y <= ground.y + ground.h - 12; y += 8) {
      for (let x = ground.x + 12; x <= ground.x + ground.w - 12; x += 8) {
        const p = [x, y];
        if (dist(p, end) >= 80 && clearAt(p) && awayFromLift(p) && (!post || dist(p, toward) < dist(post, toward))) post = p;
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
    box(0, 0, W, reach.y), box(0, reach.y + reach.h, W, H - reach.y - reach.h), box(0, reach.y, reach.x, reach.h), box(reach.x + reach.w, reach.y, W - reach.x - reach.w, reach.h),
    ...T0.solid, ...T0.outside,
    // lay 2: nobody takes a spot in the lift's lobby, just off its doors: it is where a run ends, so nobody stands there to fight.
    ...(lay >= 2 ? [lobby(liftWay)] : []),
  ].filter((q) => q.w > 0 && q.h > 0);
  const strip = (t0, t1) => { const [a, b] = [onFace(T, t0), onFace(T, t1)]; return box(Math.min(a[0], b[0]) - 1.5, Math.min(a[1], b[1]) - 1.5, Math.abs(a[0] - b[0]) + 3, Math.abs(a[1] - b[1]) + 3); };
  const faceWalls = [T.t - 10 > 6 && strip(0, T.t - 10), faceLen(T) - T.t - 10 > 6 && strip(T.t + 10, faceLen(T))].filter(Boolean);
  const geo = [
    ...block.map((q) => hidden('sp-block', q)), ...faceWalls.map((q) => hidden('sp-cover', q)),
    ...furniture.filter(({ id }) => FURNITURE[id].cover).map((q) => hidden('sp-cover', q)),
    ...T0.pillars.map(([x, y]) => ({ ...hidden('sp-cover', box(x - 6, y - 6, 12, 12)), grade: 'full' })),
    ...(lay >= 4 ? panes(rooms, T, reach, [end, post]) : []),
  ];
  return { T, rooms, route, end, furniture, ground: reach, hold, post, enemyWays, helpWay, geo, ...(lay >= 3 ? { keepOff: { at: route[0], r: LIFT_CLEAR } } : {}) };
}

/** The fight's spots on one roll (core/fightmap.js stageSpots on the roll's fight geometry). */
const stageSite = (lay) => ({
  inside: true, furniture: lay.furniture, shapes: [...lay.rooms.flatMap((q) => q.walls), ...lay.geo], paths: { in: [lay.route[0], lay.route[0]], inside: lay.route.slice(0, -1), target: [lay.end, centre(lay.T)] },
  posts: { target: lay.post }, points: { van: lay.route[0], target: centre(lay.T) }, ...(lay.keepOff ? { fight: { keepOff: lay.keepOff } } : {}),
});
const stage = (lay) => stageSpots(stageSite(lay), 'target', stageNeed(4));

/** A roll whose spots wander deep into a room other than the target (slice 4, 2026-12-19: a side's post by another room's door lets the
 *  doorway step in core/fightspots.js spread its spots across that room) is no floor to fight on: the next roll is tried. */
const wanders = (lay, s) => [...s.crew, ...s.guards].some(({ at }) => lay.rooms.some((q) => q !== lay.T && inBox(at, q, 1) && dist(at, q.door) > 72));

/** How well a roll's spots meet BAR (higher is better; 12 meets it in full). */
const covered = (xs) => xs.filter((x) => x.cover !== 'open').length;
export const barScore = (s) => Math.min(covered(s.crew), BAR.crew + 1) + Math.min(covered(s.guards), BAR.guards + 1) * 2 + (dist(s.anchors.crew, s.anchors.guards) >= BAR.apart ? 2 : 0);
export const meetsBar = (s) => covered(s.crew) >= BAR.crew && covered(s.guards) >= BAR.guards && dist(s.anchors.crew, s.anchors.guards) >= BAR.apart;

/**
 * The floor of a tower an inside job is played on (data/towers.js INSIDE_FIGHTS): { tower, floor, lay, room? } for a job on that list, else
 * null. The tower (unless the job names one) and the floor (unless its brief does) are hashes of the job's id, so the same job is always in
 * the same building, on the same floor. 2026-12-20 (the floor is the job's, from the walk inside): every fight from the zone inside on is
 * fought on it, Run and gun included, and the floor is laid out for that (`lay: 2`: core/towerfloor.js layFloor). `mode` is kept for old
 * callers and no longer matters. plan (2026-12-29): which layout of a floor its brief names (`layouts`), 1 and up; a floor saved without one
 * is laid out as it was. lay 3 (2026-12-20): no enemy spot by the lift. lay 4 (2026-12-20): panes in the glass rooms (`panes`).
 */
export function insideFloorFor(templateId, jobId, mode = null) { // eslint-disable-line no-unused-vars
  const x = INSIDE_FIGHTS[templateId];
  if (!x) return null;
  const towers = x.tower ? [x.tower] : (x.towers ?? Object.keys(TOWERS)).filter((id) => TOWERS[id]);
  if (!towers.length || !TOWERS[towers[0]]) return null;
  const tower = towers.length === 1 ? towers[0] : towers[Math.floor(hashRng('tower', templateId, jobId ?? '')() * towers.length)];
  const room = { ...(x.room && x.room !== 'server' ? { room: x.room } : {}), ...(x.home ? { home: true } : {}) }; // the target, when the job names one other than the server room; a home
  if (x.floor != null) return { tower, floor: x.floor, lay: 4, ...room, ...(x.layouts ? { plan: 1 + Math.floor(hashRng('plan', templateId, jobId ?? '')() * x.layouts) } : {}) };
  const [lo, hi] = x.floors;
  return { tower, floor: lo + Math.floor(hash01('floor', jobId ?? '') * (hi - lo + 1)), lay: 4, ...room };
}

/**
 * A run to the lift on a job's floor (lay 2, 2026-12-20): spots for the runners along their way from the target's door to the lift, a stop
 * every RUN_STEP, beside cover where there is some (half) and in the open where there is none, clear of every spot already taken and of the
 * lift's lobby. The fight's own spots are round the target's door, on the runners' side of it, and none lie towards the lift (the enemies'
 * side is across it): without these the bounding (core/fightmap.js runLayout) had nowhere to go but the door. Picture only: a run's cover is the
 * rules' (core/fight.js startRound, `inOpen`). [] off a lay-2 floor.
 */
const RUN_STEP = 26;
export function runSpots(site, spots) {
  if (!site?.inside || (site.fight?.lay ?? 1) < 2) return [];
  const route = [...site.paths.inside].reverse(); // the target's door to the lift's doors
  const rects = siteRects(site);
  const blocks = rects.filter((r) => BLOCK.has(r.cls) && !COVER.has(r.cls));
  const covers = rects.filter((r) => COVER.has(r.cls));
  const taken = [...spots.crew, ...spots.guards].map((x) => x.at);
  const gap = (p, r) => Math.hypot(Math.max(r.x - p[0], 0, p[0] - r.x - r.w), Math.max(r.y - p[1], 0, p[1] - r.y - r.h));
  const free = (p) => !blocks.some((r) => gap(p, r) < 4) && !covers.some((r) => gap(p, r) < 3) && taken.every((q) => dist(p, q) >= 14);
  const legs = route.slice(1).map((p, i) => [route[i], p]);
  const total = legs.reduce((n, [a, b]) => n + dist(a, b), 0);
  const out = [];
  for (let d = 30; d < total - 30; d += RUN_STEP) {
    let left = d;
    const [a, b] = legs.find(([x, y]) => { const L = dist(x, y); if (left <= L) return true; left -= L; return false; }) ?? legs.at(-1);
    const L = dist(a, b) || 1;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const p0 = [a[0] + u[0] * left, a[1] + u[1] * left];
    const at = [0, 12, -12, 22, -22].map((k) => [Math.round(p0[0] - u[1] * k), Math.round(p0[1] + u[0] * k)]).find(free);
    if (!at) continue;
    taken.push(at);
    out.push({ at, cover: covers.some((r) => r.cls !== 'sp-pane' && gap(at, r) <= 10) ? 'half' : 'open', run: true }); // a pane is the room's cover, not the floor's
  }
  return out;
}

/** The site of a job's floor as `am.insideFloor` holds it (a floor saved before lay 2 is laid out as it was then). */
export const floorSite = (f) => towerFloor(f.tower, f.floor, f.room, f.lay ?? 1, !!f.home, f.plan ?? 0);

/** The point halfway along a route, by its length. */
function midRoute(route) {
  const legs = route.slice(1).map((p, i) => dist(route[i], p));
  let left = legs.reduce((a, b) => a + b, 0) / 2;
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i]) { const k = legs[i] ? left / legs[i] : 0; return [Math.round(route[i][0] + (route[i + 1][0] - route[i][0]) * k), Math.round(route[i][1] + (route[i + 1][1] - route[i][1]) * k)]; }
    left -= legs[i];
  }
  return route.at(-1);
}

const made = new Map(); // floors already laid out: the same tower and floor always give the same site, and the watch asks often
/** A floor of a tower to fight on (see the top of this file). Throws for an unknown tower. The site is shared: never write to it.
 *  `room`: the target's kind (data/towers.js TOWER_ROOMS; the server room unless the job names another, 2026-12-20). `lay`: 1, the
 *  dig-in's floor (slices 1–4); 2, the job's floor (2026-12-20: the target away from the lift, the ground reaching it); 3, no enemy spot by
 *  the lift; 4, panes in the glass rooms on the fight's ground (half cover, `panes`). `home`: a penthouse,
 *  no desks (homeFloor; Penthouse Heist, 2026-12-20). `plan`: another layout of the same floor (0: the first one). */
export function towerFloor(towerId, floor, room = 'server', lay = 1, home = false, plan = 0) {
  room ??= 'server';
  const k = `${towerId}#${floor}#${room}#${lay}#${home ? 'home' : 'office'}#${plan}`;
  if (!made.has(k)) { if (made.size > 64) made.clear(); made.set(k, layOut(towerId, floor, room, lay, home, plan)); }
  return made.get(k);
}

function layOut(towerId, floor, room, layN, home, plan) {
  const T0 = TOWERS[towerId];
  if (!T0) throw new Error(`no tower ${towerId}`);
  let best = null;
  let firstMet = null; // lay 4 with PANE_PREFER: the first roll that met the bar, kept unless one with glass among the first spots follows
  for (let n = 0; n < (plan ? TRIES * 12 : layN >= 2 ? TRIES * 4 : TRIES); n++) { // a job's floor (lay 2) has fewer rooms the target can be, so it gets more rolls
    const lay = layFloor(T0, plan ? `${floor}/${plan}#${n}` : `${floor}#${n}`, room, layN, home);
    const spots = lay && stage(lay);
    if (!spots || wanders(lay, spots)) continue;
    const score = barScore(spots);
    if (!best || score > best.score) best = { lay, spots, score, roll: n };
    if (meetsBar(spots)) {
      if (!PANE_PREFER || layN < 4) break;
      firstMet ??= { lay, spots, score, roll: n };
      if (spots.crew.slice(0, 3).some((x) => x.pane) || spots.guards.slice(0, 4).some((x) => x.pane)) { best = { lay, spots, score, roll: n }; firstMet = null; break; }
      if (n - firstMet.roll >= PANE_PREFER) break;
    }
  }
  if (firstMet) best = firstMet;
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
  const perchOf = layN >= 3 ? nextTower(T0, lay.post) : null;
  return {
    name: T0.name, aria: `Site plan of ${T0.name}, floor ${floor}`, look: 'heights', light: LIGHT,
    // lay 2 (the walk is played on the floor): the walk inside goes all the way to the target's door, round the corner, not through a wall.
    paths: { in: [route[0], route[0]], inside: layN >= 2 ? route : route.slice(0, -1), target: [end, tgt], out: [tgt, ...[...route].reverse()] },
    // lay 3: the sniper's perch is a window in the next tower, across the street from the glass nearest the fight (nextTower); before, the
    // lift's doors (a floor saved with lay 2 keeps them).
    points: { van: route[0], perch: perchOf?.perch ?? route[0], target: tgt },
    // lay 2: whoever waits on the walk inside stands halfway along it, ahead of the crew (the walk now ends at the target's door).
    posts: { in: route[0], inside: layN >= 2 ? midRoute(route) : route.at(-2), target: lay.post },
    views: { in: view, inside: view, target: view },
    sight: { rifle: [[0, 0], [1, 0], [1, 1]], drone: [[0, 0], [W, 0], [W, H], [0, H]] },
    shapes, labels: [...labels, ...T0.labels], furniture,
    inside: true, tower: towerId, floor, ...(home ? { home: true } : {}),
    rooms: rooms.map(({ id, kind, x, y, w, h, side, door }) => ({ id, kind, x, y, w, h, side, door })),
    fight: {
      ground: lay.ground, target: T.id, ...(layN >= 2 ? { hold: lay.hold, lay: layN } : {}), ...(lay.keepOff ? { keepOff: lay.keepOff } : {}),
      entrances: lay.enemyWays.map((w) => outOf(w.at, w.face, 4)),
      helpDoor: outOf(lay.helpWay.at, lay.helpWay.face, 4), helpWay: lay.helpWay.kind,
      ...(perchOf ? { glass: perchOf.glass } : {}),
    },
  };
}

/**
 * The sniper's perch on a job's floor (lay 3, 2026-12-20; the owner's pick "Picture only" of docs/mockups/2026-12-20-inside-after-lift/ part
 * b; design log "A sniper through the glass"): a window in the next tower, across the street from the face of the curtain glass nearest
 * the enemies' post (`at`), PERCH.along along that face and PERCH.out beyond it, so the shot comes in through the glass at an
 * angle. glass: that face, [[x, y], [x, y]], where ui/fightstage.js cracks the pane. Picture only: the rules never read where the perch is.
 */
const PERCH = { along: 22, out: 34 };
function nextTower(T0, at) {
  const { F } = T0;
  const ring = T0.outline ?? [[F.x, F.y], [F.x + F.w, F.y], [F.x + F.w, F.y + F.h], [F.x, F.y + F.h]];
  const c = at;
  const inside = ([x, y]) => { let n = false; ring.forEach(([x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]; if ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) n = !n; }); return n; };
  let best = null;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 40) return;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const k = Math.max(PERCH.along + 6, Math.min(L - PERCH.along - 6, (c[0] - a[0]) * u[0] + (c[1] - a[1]) * u[1]));
    const foot = [a[0] + u[0] * k, a[1] + u[1] * k];
    let n = [-u[1], u[0]]; if (inside([foot[0] + n[0] * 3, foot[1] + n[1] * 3])) n = [-n[0], -n[1]];
    const d = Math.hypot(c[0] - foot[0], c[1] - foot[1]);
    if (!best || d < best.d) best = { d, glass: [a, b], perch: [Math.round(foot[0] - u[0] * PERCH.along + n[0] * PERCH.out), Math.round(foot[1] - u[1] * PERCH.along + n[1] * PERCH.out)] };
  });
  return { perch: best.perch, glass: best.glass.map((p) => [...p]) };
}
