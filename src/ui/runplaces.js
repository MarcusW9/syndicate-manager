// Where a run's moment is acted out on the map (2026-12-28, step 1 of drafts/PROPOSAL-runs-acted-out.md): from what stands on a tilted map
// (ui/tilt.js, ui/tiltStreet.js) and where the crew is, the way round the furniture, who hides where, where a patrol comes from and where a
// camera hangs. Pure geometry, no DOM; the same map, place and salt always give the same answer. ui/runscenes.js plays it. Picture only: the
// rules never read any of it.
//
// Streets (2026-12-29: the Docks, Old Town and its roofs) are played the same way from their own things: `gatesOf` for where people come from
// (the alleys, the doors, the ends of the road), `sees` for what hides someone, `lockOn` for what a lock hangs on.
import { siteRects, BLOCK } from '../core/fightspots.js';
import { siteHeight } from '../data/sites.js';

/** Which scene each incident (data/incidents.js) is played as. */
export const SCENE_OF = {
  lock: 'work', safe: 'work', firewall: 'work',
  camera: 'camera', sweep: 'drone', patrol: 'patrol',
  response: 'patrol', guard: 'close', backup: 'rush', breakout: 'rush',
  checkpoint: 'talk', staff: 'talk', mark: 'talk', blown: 'talk', hold: 'talk',
};

/** What moves or gives way on a street, so no camera hangs on it. */
const NO_HANG = new Set(['car', 'van', 'parked', 'washing', 'vending', 'fence']);
const CELL = 4, PAD = 3; // the grid the ways are found on, and how far off a thing's edge people keep
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inPoly = (pts, x, y) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) on = !on; } return on; };

const middle = (r) => [r.x + r.w / 2, r.y + r.h / 2];

/** What a map's floor is like to walk: memory per drawing, since a map never changes. tilt: tiltSite's or tiltStreet's things. */
const plans = new WeakMap();
export function planOf(site, tilt) {
  if (plans.has(tilt)) return plans.get(tilt);
  const solid = [...tilt.things, ...(site.inside ? tilt.far ?? [] : [])].filter((q) => q.kind !== 'door' && q.kind !== 'steam' && !q.flat && q.z > 4 && q.low == null && q.w > 0 && q.h > 0);
  if (!site.inside) solid.push(...siteRects(site).filter((r) => BLOCK.has(r.cls)).map((r) => ({ ...r, z: 9 })));
  if (site.inside) solid.push(...site.shapes.filter((q) => q.cls === 'sp-core').map((q) => ({ x: q.x + 3, y: q.y + 3, w: q.w - 6, h: q.h - 6, z: 24, kind: 'core' }))); // nobody waits in a lift shaft
  const ring = site.inside ? site.shapes.find((s) => s.t === 'poly' && s.cls === 'sp-curtain')?.points : null, box = site.inside && !ring ? site.shapes.find((s) => s.t === 'rect' && s.cls === 'sp-curtain') : null;
  const H = siteHeight(site), cols = 90, rows = Math.ceil(H / CELL);
  const within = (x, y) => (ring ? [[-8, 0], [8, 0], [0, -8], [0, 8]].every(([a, b]) => inPoly(ring, x + a, y + b)) : box ? x > box.x + 8 && x < box.x + box.w - 8 && y > box.y + 8 && y < box.y + box.h - 8 : x > 8 && x < 352 && y > 30 && y < H - 10);
  const hit = (x, y, pad) => solid.some((q) => x > q.x - pad && x < q.x + q.w + pad && y > q.y - pad && y < q.y + q.h + pad);
  const free = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * CELL + 2, y = r * CELL + 2; free[r * cols + c] = within(x, y) && !hit(x, y, PAD) ? 1 : 0; }
  // On a street a fence is walked round but seen through, and nobody hides behind a drop, the harbour or a lamp post.
  const blocks = site.inside ? solid : solid.filter((q) => !q.through && q.kind !== 'fence' && !/sp-(water|jetty|drop)/.test(q.cls ?? '') && (q.z >= 7) && Math.max(q.w, q.h) > 5);
  const plan = { solid, free, cols, rows, at: (i) => [(i % cols) * CELL + 2, Math.floor(i / cols) * CELL + 2] };
  /** Nothing in the way of the straight line (pad: how wide whoever goes along it is). */
  plan.clear = (a, b, pad = 0) => { const n = Math.ceil(dist(a, b) / 2); for (let i = 1; i < n; i++) if (hit(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, pad)) return false; return true; };
  /** Nothing to hide behind on the straight line. */
  plan.sees = (a, b) => { const n = Math.ceil(dist(a, b) / 2); for (let i = 1; i < n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; if (blocks.some((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h)) return false; } return true; };
  /** Whoever stands here is behind something that covers half of them or more. */
  plan.lost = ([x, y]) => solid.some((q) => x + 4 > q.x && x - 4 < q.x + q.w && y + 5 < q.y + q.h && y - 7 > q.y - (q.z ?? 0));
  const doors = site.inside ? [...(site.rooms ?? []).map((r) => r.door), ...(site.fight?.entrances ?? [])].filter(Boolean) : siteRects(site).filter((r) => r.cls === 'sp-door').map(middle);
  plan.hangs = site.inside ? [] : tilt.things.filter((q) => LOCKS[q.kind]);
  plan.door = (p) => doors.reduce((b, d) => (dist(d, p) < b[1] ? [d, dist(d, p)] : b), [null, 1e9]); // the nearest door and how far it is
  plan.cell = (p) => { // the free cell nearest a point
    let best = -1, d = 1e9;
    for (let i = 0; i < free.length; i++) if (free[i]) { const e = dist(plan.at(i), p); if (e < d) { d = e; best = i; } }
    return best;
  };
  /** How far everywhere is on foot from a point: { far: distance per cell, from: the cell before it }. */
  plan.field = (p) => {
    const far = new Float32Array(free.length).fill(1e9), from = new Int32Array(free.length).fill(-1), start = plan.cell(p);
    if (start < 0) return { far, from };
    far[start] = 0; const line = [[start]]; // buckets by distance in fives
    for (let b = 0; b < line.length; b++) for (const i of line[b] ?? []) {
      if (Math.round(far[i] / 0.8) !== b) continue;
      const c = i % cols, r = (i - c) / cols;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue; const nc = c + dc, nr = r + dr; if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        const j = nr * cols + nc; if (!free[j] || (dr && dc && !(free[r * cols + nc] && free[nr * cols + c]))) continue;
        const d = far[i] + (dr && dc ? 5.6 : 4); if (d < far[j] - 0.01) { far[j] = d; from[j] = i; (line[Math.round(d / 0.8)] ??= []).push(j); }
      }
    }
    return { far, from };
  };
  plans.set(tilt, plan);
  return plan;
}

/** The way on foot from a to b round what stands there: points, a first and b last. Straight there when there is no way at all. */
export function wayTo(plan, a, b, field = plan.field(a)) {
  const end = plan.cell(b), pts = [];
  if (end < 0 || field.far[end] >= 1e9) return [a, b];
  for (let i = end; i >= 0; i = field.from[i]) pts.push(plan.at(i));
  const line = [a, ...pts.reverse(), b], out = [a];
  for (let i = 0; i < line.length - 1;) { let j = line.length - 1; while (j > i + 1 && !plan.clear(line[i], line[j], PAD - 0.6)) j--; out.push(line[j]); i = j; }
  return out;
}

export const lengthOf = (way) => way.slice(1).reduce((t, p, i) => t + dist(way[i], p), 0);
/** The last `len` of a way: where someone comes into sight, and on from there. */
export function lastOf(way, len) {
  const out = [way.at(-1)]; let left = len;
  for (let i = way.length - 1; i > 0 && left > 0; i--) { const d = dist(way[i], way[i - 1]); if (d >= left) { const k = left / d; out.push([way[i][0] + (way[i - 1][0] - way[i][0]) * k, way[i][1] + (way[i - 1][1] - way[i][1]) * k]); return out.reverse(); } out.push(way[i - 1]); left -= d; }
  return out.reverse();
}

/**
 * Where someone could come onto a street from: out of an alley or a door, off the stairs or a ladder, along the road from either end, or from
 * the shops under a block. Points people can stand on, no two alike.
 */
const gates = new WeakMap();
export function gatesOf(site, tilt) {
  if (gates.has(tilt)) return gates.get(tilt);
  const plan = planOf(site, tilt), H = siteHeight(site), rects = siteRects(site), out = [];
  const add = (p, off = 14) => { const i = plan.cell(p); if (i < 0) return; const q = plan.at(i); if (dist(q, p) <= off && out.every((o) => dist(o, q) > 18)) out.push(q); };
  for (const r of rects) {
    const [x, y] = middle(r);
    if (r.cls === 'sp-alley') add([x, Math.min(r.y + r.h, H - 14)], 24);
    else if (r.cls === 'sp-step') add([x, Math.max(34, Math.min(H - 14, y))], 24);
    else if (r.cls === 'sp-door') add([x, y], 20);
    else if (r.cls === 'sp-house') add([x, r.y + r.h + 6]);
    else if (r.cls === 'sp-block') for (const k of [0.25, 0.75]) add([r.x + r.w * k, r.y + r.h + 6]);
  }
  for (const y of [60, 130, 222]) for (const x of [10, 350]) add([x, y], 40);
  gates.set(tilt, out);
  return out;
}

const hash = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

/** The point `d` along a way. */
export function along(way, d) {
  let left = Math.max(0, d);
  for (let i = 1; i < way.length; i++) { const L = dist(way[i - 1], way[i]); if (left <= L && L) { const k = left / L; return [way[i - 1][0] + (way[i][0] - way[i - 1][0]) * k, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * k]; } left -= L; }
  return way.at(-1);
}
/**
 * Where on the walk to the target each of its moments happens (2026-12-29): spread along the way, a little different on every job, and never
 * further back than the one before. A lock at the end of the walk is the target's own door. moments: [{ step, incident }] in order; salt: the
 * job's id. Gives { [step]: distance along the way }.
 */
export function stopsOn(way, moments, salt = '') {
  const all = lengthOf(way), n = moments.length, out = {};
  moments.forEach((m, i) => { out[m.step] = i === n - 1 && m.incident === 'lock' ? all : all * (0.24 + (0.72 * (i + ((hash(`${salt}|${m.step}|stop`) >>> 4) % 100) / 130)) / n); });
  return out;
}
/**
 * The whole walk to the target's door that moments happen on, and where each zone's stretch of it ends: { way, ends: { zone: distance } }. On a
 * tower floor that is the walk inside, from the lift; on a street the way in from the van comes first.
 */
export function walkOf(site) {
  const { in: a, inside: b } = site.paths; if (site.inside) return { way: b, ends: { inside: lengthOf(b) } };
  const first = lengthOf(a); return { way: [...a, ...b.slice(1)], ends: { in: first, inside: first + lengthOf(b) } };
}
/** stopsOn for every zone of the walk. moments: [{ step, incident, zone }] in order (no zone: inside). Those of other zones have no stop. */
export function walkStops(site, moments, salt = '') {
  const { ends } = walkOf(site), out = {}; let from = 0;
  for (const [zone, end] of Object.entries(ends)) { for (const [step, d] of Object.entries(stopsOn(site.paths[zone], moments.filter((m) => (m.zone ?? 'inside') === zone), salt))) out[step] = from + d; from = end; }
  return out;
}
/** Where a guard waits for the moment at stops[step]: further along the walk, past its end, or by another door, clear of every place the crew
 *  stops before they meet; failing that the place furthest from those. */
export function postFor(site, stops, step, tilt = null) {
  const way = walkOf(site).way, stop = stops[step], met = Object.keys(stops).filter((s) => +s <= +step).map((s) => along(way, stops[s])), gap = (p) => Math.min(...met.map((q) => dist(p, q)));
  const list = [...[stop + 80, stop + 66].filter((d) => d <= lengthOf(way) - 8).map((d) => along(way, d)), ...(site.inside || !tilt ? [] : gatesOf(site, tilt).filter((p) => dist(p, along(way, stop)) < 150)), site.posts.inside, site.posts.target, ...(site.fight?.entrances ?? []), ...(site.rooms ?? []).filter((r) => r.id !== site.fight?.target).map((r) => r.door)].filter(Boolean);
  return list.find((p) => gap(p) >= 62) ?? list.sort((a, b) => gap(b) - gap(a))[0];
}

const inBox = (r, [x, y], pad = 0) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;
const WALLS = new Set(['wall', 'glass', 'core', 'pillar']);
/** What nobody works at on a street, and what a lock hangs on there, the likeliest first. */
const NO_WORK = new Set([...WALLS, 'fence', 'gatepost', 'post', 'door', 'block', 'crane', 'lamp', 'van', 'car', 'steam', 'holo', 'rail', 'parapet', 'aerial', 'ladder', 'stairs']);
const LOCKS = { gatepost: 60, door: 60, wall: 30, container: 25, block: 25, stairs: 25, post: 20, junction: 20 };
/** Where a street's lock is, and how far off: on the gate post or the door frame they have come to, else on the nearest wall that has a front to stand at,
 *  else on a reader post of its own (`post`) a few steps from them. */
export function lockOn(plan, here) {
  let best = [null, 1e9], score = -1e9;
  for (const q of plan.hangs) { const at = [Math.max(q.x + 1, Math.min(q.x + q.w - 1, here[0])), q.y + q.h], d = dist(at, here), s = LOCKS[q.kind] - d; if (d < 60 && s > score) { score = s; best = [at, d]; } }
  if (best[0] && best[1] < 45) return [...best, false];
  const own = pick(plan, plan.field(here), 1, (p, d) => (d < 12 ? null : (plan.lost(p) ? 0 : 40) - d), { reach: 40 })[0];
  return own ? [own, dist(own, here), true] : best;
}

/** Free places near `here`, at least `apart` from each other and from `taken`, the best score first. score(point, steps away): higher is better, null is no. */
function pick(plan, field, n, score, { apart = 12, taken = [], reach = 64, vary = null } = {}) { // vary: a moment's own number, so places about as good are not always the same one
  const list = [];
  for (let i = 0; i < plan.free.length; i++) if (field.far[i] <= reach) { const p = plan.at(i), s = score(p, field.far[i]); if (s != null) list.push([vary == null ? s : s + ((Math.imul((i + 1) ^ vary, 2654435761) >>> 0) % 100) * 0.14, p]); }
  const out = [];
  for (const [, p] of list.sort((a, b) => b[0] - a[0])) { if (out.length >= n) break; if ([...out, ...taken].every((q) => dist(p, q) >= apart)) out.push(p); }
  return out;
}
/** Out of sight of `eye`, the nearest places first; short of those, the ones furthest from it. */
export const hideSpots = (plan, field, eye, n, opt = {}) => pick(plan, field, n, (p, d) => (dist(p, eye) < 16 ? null : (plan.sees(eye, p) ? dist(p, eye) * 0.5 : 100) - d - (plan.door(p)[1] < 8 ? 30 : 0)), { apart: 13, ...opt });
/** Beside someone, `gap` away and level with them if there is room: where another person stands to talk to them or go for them. */
export const besideSpot = (plan, at, from, gap = 14) => pick(plan, plan.field(at), 1, (p) => { const d = dist(p, at); return d < gap - 3 || d > gap + 12 ? null : (plan.lost(p) ? 0 : 40) - Math.abs(p[1] - at[1]) * 2 - Math.abs(d - gap) - dist(p, from) * 0.05; }, { reach: gap + 24 })[0] ?? [at[0] + gap, at[1]];

/**
 * Everyone's places for one scene. scene: SCENE_OF's; here: the middle of the crew; n: how many are in it, whoever rolls first; salt: the
 * moment's own words, so the same moment is always staged the same; from: a guard's post they come from, if they had one.
 * Gives { actor, crew: [spots of the others], foe?: { way, stop }, eye?: { at, z }, focus: the points the camera holds }.
 */
export function stageScene(site, tilt, scene, here, n, salt = '', from = null) {
  const plan = planOf(site, tilt), field = plan.field(here), k = hash(salt), others = n - 1, cell = plan.at(plan.cell(here)), own = dist(cell, here) < 4 ? here : cell; // own: where they are, off anything they'd stand in
  const street = !site.inside;
  const ends = () => { // where someone could come from: the floor's own ways in, else anywhere far enough
    const doors = site.inside ? [...(site.fight?.entrances ?? []), ...(site.fight?.helpDoor ? [site.fight.helpDoor] : []), ...(site.rooms ?? []).filter((r) => r.id !== site.fight?.target).map((r) => r.door).filter(Boolean)] : []; // the lifts, the stairs, or out of one of the rooms
    const reach = (p) => field.far[plan.cell(p)] ?? 1e9, near = street ? gatesOf(site, tilt).filter((p) => reach(p) > 70 && reach(p) < 170).sort((a, b) => reach(a) - reach(b)).slice(0, 3) : []; // a street: out of the nearest alleys and doors
    if (near.length) return near[k % near.length];
    const far = doors.filter((p) => { const i = plan.cell(p); return i >= 0 && field.far[i] > 60 && field.far[i] < 1e9; });
    if (far.length) return far[k % far.length];
    const list = []; for (let i = 0; i < plan.free.length; i++) if (field.far[i] > 80 && field.far[i] < 130) list.push(i);
    return list.length ? plan.at(list[k % list.length]) : [here[0] + 60, here[1]];
  };
  /** Someone's way in, seen for its last `len`, stopping `short` of the crew. */
  const comes = (len, short) => {
    const post = from && plan.cell(from) >= 0 && field.far[plan.cell(from)] > short + 14 && field.far[plan.cell(from)] < 160 ? from : null;
    const whole = wayTo(plan, here, post ?? ends(), field).reverse(), all = lengthOf(whole), cut = Math.min(short, all * 0.5);
    const way = lastOf(whole, (street ? Math.max(len, Math.min(all - cut, 116)) : len) + cut), back = lastOf([...way].reverse(), Math.max(1, lengthOf(way) - cut)).reverse(); // drop the last stretch: they stop short
    const seen = lengthOf(way) - cut; let left = seen; const out = [way[0]];
    for (let i = 1; i < way.length && left > 0; i++) { const d = dist(way[i - 1], way[i]); if (d >= left) { const q = left / d; out.push([way[i - 1][0] + (way[i][0] - way[i - 1][0]) * q, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * q]); left = 0; } else { out.push(way[i]); left -= d; } }
    return { way: out.length > 1 ? out : back, stop: out.at(-1) };
  };
  /** Where they stand to be seen: the middle of the crew, or the nearest place clear of the furniture in front and of a doorway. */
  const stand = (reach = street ? 56 : 30) => pick(plan, field, 1, (p, d) => (plan.lost(p) ? 0 : 40) + (plan.door(p)[1] < 10 ? 0 : 20) - d, { reach })[0] ?? own;
  if (scene === 'patrol' || scene === 'drone') {
    const foe = comes(scene === 'drone' ? 62 : 78, 34), spots = hideSpots(plan, field, foe.stop, n, { vary: k });
    if (spots.length < n) spots.push(...pick(plan, field, n - spots.length, (p, d) => (dist(p, foe.stop) < 16 ? null : -d), { apart: 9, taken: spots, reach: 95 })); // a tight place: wherever there is room
    while (spots.length < n) spots.push([own[0] - 6 + spots.length * 6, own[1]]);
    // Whoever rolls is the one nearest the light: the last to be out of sight.
    spots.sort((a, b) => dist(a, foe.stop) - dist(b, foe.stop));
    // Passed by: on across the floor by another way when there is one clear of everyone hiding, else back the way it came.
    const start = plan.field(foe.stop), ways = scene === 'patrol' && k % 3 ? (street ? gatesOf(site, tilt).filter((p) => start.far[plan.cell(p)] < 260) : [...(site.fight?.entrances ?? []), ...(site.rooms ?? []).map((r) => r.door)].filter(Boolean)).map((p) => wayTo(plan, foe.stop, p, start)) : [];
    const on = ways.filter((w) => lengthOf(w) > 60 && dist(along(w, 40), along([...foe.way].reverse(), 40)) > 26 && [10, 20, 30, 40, 50, 60, 70, 80].every((d) => spots.every((s) => dist(along(w, d), s) > 15)));
    if (on.length) { const w = on[(k >>> 5) % on.length], end = Math.min(95, lengthOf(w)); let left = end; foe.leave = [w[0]]; for (let i = 1; i < w.length && left > 0; i++) { const d = dist(w[i - 1], w[i]); foe.leave.push(d <= left ? w[i] : along(w, end)); left -= d; } }
    return { actor: spots[0], crew: spots.slice(1), foe, focus: [...spots, foe.stop] };
  }
  /** A tight place: whoever has no place yet stands wherever there is room, off the furniture. */
  const fill = (crew, actor, off = null) => { for (const [apart, clear] of [[9, 16], [6, 9], [5, 0]]) if (crew.length < others) crew.push(...pick(plan, field, others - crew.length, (p, d) => (off && dist(p, off) < clear ? null : -d), { apart, taken: [actor, ...crew], reach: 95 })); };
  if (scene === 'camera') {
    const bridge = siteRects(site).filter((q) => q.cls === 'sp-planks' || q.cls === 'sp-pipes'); // no camera stands on the way over a drop
    const hang = street ? plan.solid.filter((q) => q.z >= 14 && !q.through && !NO_HANG.has(q.kind)) : plan.solid;
    const [at] = pick(plan, field, 1, (p) => { const d = dist(p, here); if (d < 40 || d > (street ? 88 : 72) || !plan.sees(p, here)) return null; const on = hang.some((q) => q.z >= 14 && p[0] > q.x - 1 && p[0] < q.x + q.w + 1 && p[1] - q.y - q.h > 0 && p[1] - q.y - q.h < 7); if (street && !on && bridge.some((q) => inBox(q, p, 8))) return null; return (on ? (street ? 70 : 40) : 0) - Math.abs(d - 54) + ((k >> 3) % 7) * (p[0] > here[0] ? 1 : -1); }, { reach: 110 });
    const eye = at ?? [here[0] + 50, here[1] - 8], wall = hang.filter((q) => q.z >= 14 && eye[0] > q.x - 1 && eye[0] < q.x + q.w + 1 && eye[1] - q.y - q.h > 0 && eye[1] - q.y - q.h < 7).sort((a, b) => b.z - a.z)[0];
    const [actor = own] = pick(plan, field, 1, (p) => (dist(p, eye) < 34 || !plan.sees(eye, p) ? null : (plan.lost(p) ? 0 : 30) - Math.abs(dist(p, eye) - 42)), { reach: 30 });
    const crew = pick(plan, field, others, (p, d) => (dist(p, eye) < dist(actor, eye) + 5 ? null : (plan.lost(p) ? 0 : 20) - d), { apart: 14, taken: [actor], reach: 60, vary: k });
    fill(crew, actor, eye);
    return { actor, crew, eye: { at: eye, z: wall ? Math.min(26, wall.z) : 0 }, focus: [eye, actor, ...crew] };
  }
  if (scene === 'work') {
    const lock = salt.startsWith('lock'), room = site.inside && !lock ? site.rooms.find((q) => q.id === site.fight?.target) : null, inRoom = (q) => !room || (q.x + q.w / 2 > room.x && q.x + q.w / 2 < room.x + room.w && q.y + q.h / 2 > room.y && q.y + q.h / 2 < room.y + room.h);
    const house = street && !lock ? siteRects(site).find((r) => r.cls === 'sp-building' && inBox(r, site.points.target, 12)) : null; // a street's target: what stands in the building
    const kinds = /serverRack|terminal|vault|safe|scroll|cabinet|file|shelv|locker/i, near = lock ? [] : plan.solid.filter((q) => q.id && !(street ? NO_WORK : WALLS).has(q.kind) && inRoom(q) && (!house || inBox(house, middle(q)))).map((q) => ({ q, d: dist([q.x + q.w / 2, q.y + q.h], here) - (kinds.test(q.id) || (street && q.kind === 'table') ? 50 : 0) })).filter((x) => x.d < 60).sort((a, b) => a.d - b.d);
    const thing = near[0]?.q ?? null, mid = thing ? [thing.x + thing.w / 2, thing.y + thing.h / 2] : null;
    const beside = thing && pick(plan, field, 1, (p) => { const dx = Math.max(thing.x - p[0], 0, p[0] - thing.x - thing.w), dy = Math.max(thing.y - p[1], 0, p[1] - thing.y - thing.h), d = Math.hypot(dx, dy); return d > 9 ? null : 30 - d + (p[1] > thing.y + thing.h * 0.6 ? 12 : 0) - (plan.lost(p) ? 25 : 0); }, { reach: 80 })[0];
    // A lock is on the nearest door: they kneel at it, on the side they come from.
    const [door, off, post] = !lock ? [null, 1e9] : street ? lockOn(plan, here) : plan.door(here), at = door && off < 60 ? pick(plan, field, 1, (p, d) => (dist(p, door) < 5 || dist(p, door) > 14 ? null : (plan.lost(p) ? 0 : 20) - d * 0.3 - dist(p, door)), { reach: 80 })[0] : null;
    const actor = beside ?? at ?? stand(), crew = pick(plan, field, others, (p, d) => (plan.lost(p) ? 0 : 30) - d - Math.abs(dist(p, actor) - 24), { apart: 14, taken: [actor], reach: 60, vary: k });
    fill(crew, actor);
    return { actor, crew, thing: beside ? mid : at ? door : null, ...(street && lock && at ? { lock: door, post } : {}), focus: [actor, ...crew] };
  }
  // Face to face: one person comes up to them (a guard, someone to talk to), or two come running.
  const foe = comes(scene === 'rush' ? 80 : scene === 'talk' ? 46 : 40, 14), actor = stand(), stop = besideSpot(plan, actor, foe.stop);
  const crew = pick(plan, field, others, (p, d) => (dist(p, stop) < 20 ? null : (plan.lost(p) ? 0 : 30) - Math.abs(dist(p, actor) - 20)), { apart: 14, taken: [actor, stop], reach: 60, vary: k });
  fill(crew, actor, stop);
  return { actor, crew, foe: { way: [...foe.way.slice(0, -1), stop], stop }, focus: [actor, stop, ...crew] };
}
