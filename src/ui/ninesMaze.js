// The Nines as a journey's stage (2026-12-29; the owner's pick of the mockups, "The run through the Nines"; drafts/PLAN-the-nines.md step 2): the block
// cut open from the side, three floors and a roof. core/ninesMaze.js decides the way and the rooms, and this only draws them. The runners, the fights and the
// camera are ui/cutaway.js, whose `set` this is; before the big fight they stand in the yard, and once it is won they leave over the roofs.
// ui/ninesPics.js brings the pictures in the first time.

import { BAYS, DECKS, MAZE_PLACES } from '../data/ninesMaze.js';
import { mazeOf, spotOn, placeAt } from '../core/ninesMaze.js';
import { helpersFor, moodWord, shopTalk } from '../core/ninesMood.js';
import { hashRng } from '../core/rng.js';
import { BAY as W, H, ST, SLOPE, LONG, FLAT, SIDE, at, playCutaway } from './cutaway.js';
import { state } from './view.js';

const DEEP = 170, ROOM = 230, WELL = 600;
const NO = Object.fromEntries(BAYS.map((b, i) => [b.id, i]));
const SHUT = { against: 0.75, stranger: 0.16, side: 0 }; // how many shops have their shutters down, by how the Nines feels
const SPARKS = [[-150, 62, 0.1], [-138, 54, 0.62], [-120, 58, 0.35], [-126, 34, 0.85], [-104, 72, 0.5], [-91, 40, 0.05], [-80, 38, 0.7], [-66, 32, 0.28], [-58, 62, 0.92], [-47, 48, 0.42], [-34, 52, 0.77], [-22, 66, 0.2]]; // each one's way, how far it flies and when
const FOLK = 25; // how many neighbours are drawn (`who<n>l`, `who<n>r`)

let pics = null; // the pictures, asked for once
const load = () => (pics ??= import('./ninesPics.js').catch(() => { pics = null; }));

/** A journey in the Nines: ui/cutaway.js's scene in this block. */
export const playMaze = (e, opts) => playCutaway(e, opts, block);

/**
 * Runners exploring the Nines (core/nines.js), in the same block: one floor of it, which they stroll along and back for as long as somebody looks.
 * run: { id, since, crewIds, day, zone, came (the zone they were in yesterday, on the day they reach a new one: they take the stairs from there first; else null),
 * where (what the corner says), pairs, news: { who, t, tone, room } or null }.
 */
export function playRoam(run, opts) {
  const e = { id: run.id, startDay: run.since, crewIds: run.crewIds, fights: [], log: [] };
  return playCutaway(e, { show: null, again: false, over: () => {}, ...opts }, (o) => block({ ...o, roam: run }));
}
const FLOOR = { market: 0, cellars: 0, works: 1, flats: 2 }, DECK = { market: 'market', cellars: 'cellar', works: 'works', flats: 'flats' };
/** The way in from yesterday's floor, a bay at a time: some of that floor, then a flight for each storey, with a landing between two. [{ s, t, to }], as in `way`. */
function wayIn(was, s) {
  const t = s > was ? 'up' : 'down', by = Math.sign(s - was), out = [{ s: was, t: 'flat', to: was }];
  for (let f = was; f !== s; f += by) { if (f !== was) out.push({ s: f, t: 'flat', to: f }); out.push({ s: f, t, to: f + by }); }
  return out;
}
/**
 * The stretch a day is spent on, as core/ninesMaze.js mazeOf gives a journey's: a flat hall of their zone's rooms, there and back. On the day they reach
 * the zone the way in stands before it, past the two bays of the lane, and everything else moves along by as much. It is walked once: along it is less than 0.
 */
export function hall(run, seed) {
  const roll = (...k) => hashRng('nines-hall', seed, run.id, run.day, ...k)(), s = FLOOR[run.zone], first = run.came ? wayIn(FLOOR[run.came], s) : [], n = first.length;
  const cols = 13 + n, from = (2 + n) * W + 190, to = from + 7 * W, lead = n && n * W - 20;
  const deal = (deck) => { const out = []; while (out.length < cols) out.push(...DECKS[deck].map((id, i) => [roll(deck, out.length, i), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1])); return out; };
  const rooms = [0, 1, 2].map((f) => deal(f === 0 ? (run.zone === 'cellars' ? 'cellar' : 'market') : f === 1 ? 'works' : 'flats'));
  if (run.news?.room) rooms[s][4 + n] = run.news.room;
  const way = Object.fromEntries(Array.from({ length: cols }, (_, c) => [c, first[Math.max(0, c - 2)] ?? { s, t: 'flat', to: s }])), length = 2 * (to - from), mid = (c) => (c - 2) * W;
  return { cols, rooms, way, path: [], stops: [{ day: run.day, from: -lead, to: 0 }], crossings: [], dead: [], lift: null, yard: -9, start: from,
    roam: { stops: [mid(4), mid(6), mid(9), length - mid(7), length - mid(3)], length, news: run.news && { ...run.news, at: 0 }, pairs: run.pairs },
    spot: (q) => { if (n && q < 0) return { x: from + q, face: 1 }; const d = ((q % length) + length) % length, back = d > length / 2; return { x: from + (back ? length - d : d), face: back ? -1 : 1 }; } };
}

function block({ e, home, today, plane: paint, roam = null }) {
  const M = roam ? hall(roam, state.seed) : mazeOf(state.seed, e, home ? e.days : Math.min(today, e.fights.at(-1).day), { out: home }), feels = moodWord(state);
  const roll = (...k) => hashRng('nines-look', state.seed, e.id, ...k)();
  const units = [], slabs = [], plane = (pic, w, h) => paint(pic[0] === '#' ? pic : `nz-${pic}`, w, h);
  const unit = (col, s, wide = 1) => { const u = { x: col * W, w: wide * W, s, p: [], rank: -1, show: null }; units.push(u); return u; };
  const add = (u, pic, w, h, tf, o = {}) => { const el = plane(pic, w, h); if (o.size) el.style.backgroundSize = o.size; u.p.push({ el, tf, side: o.side }); };
  const front = (x, w, y, pic, h, tf, z = 200000, wide = w) => { const el = plane(pic, wide, h); el.style.zIndex = z; slabs.push({ el, x, w, y, tf, near: z === 300000, show: null }); };
  const inWell = (c) => c === M.yard || c === M.yard + 1, neighbour = (...k) => Math.floor(roll(...k) * FOLK);
  const stairsAt = (c, s) => { const w = M.way[c]; return w && (w.t === 'up' || w.t === 'down') && (s === Math.min(w.s, w.to) || s === Math.max(w.s, w.to)); };
  /** No floor over this one: a stair, the lift's shaft, the light well or the gap between two roofs. */
  const open = (c, s) => { const w = M.way[c]; return w?.t === 'gap' || (w && (w.t === 'up' || w.t === 'down') && Math.min(w.s, w.to) === s) || (w?.t === 'lift' && s >= w.s) || (inWell(c) && s > 0); };
  function kindAt(c, s) {
    const w = M.way[c];
    if (w?.t === 'gap') return 'gap';
    if (stairsAt(c, s)) return 'stair';
    if (w?.t === 'lift' && s >= w.s) return 'shaft';
    if (inWell(c) && s) return 'well';
    if (s === 0 && c < 2) return `lane${c}`;
    if (M.dead.some(([col, f]) => col === c && f === s)) return 'gate';
    if (M.crossings.some(([col, f]) => col === c && f === s)) return 'cross';
    return M.rooms[s][c];
  }
  /** The metal shop's grinder at work (styles.css `.nz-sparks`): the bench's picture has none. `n`: no two of them in step. */
  function sparks(u, n) {
    add(u, 'sparks', W, H, at(0, -H, -DEEP - 94)); const el = u.p.at(-1).el; el.style.setProperty('--t', `${-(n % 9) * 0.7}s`);
    el.innerHTML = `<b></b>${SPARKS.map(([a, d, t], i) => `<i style="--a:${a}deg;--d:${d}px;--w:${(-t * 0.9).toFixed(2)}s;--c:${i % 2 ? '#ffe14d' : '#ff9a33'}"></i>`).join('')}`;
  }
  function bay(c, s) {
    const k = kindAt(c, s);
    if (k === 'well') {
      if (c !== M.yard) return;
      const u = unit(c, s, 2); add(u, `wback${s - 1}`, 2 * W, ST, at(0, -ST, -WELL));
      for (const q of [0, 2 * W]) add(u, `wside${s - 1}`, WELL, ST, at(q, -ST, -WELL, SIDE));
      if (s === 1) { add(u, 'wfloor', 2 * W, WELL, at(0, 0, -WELL, FLAT)); add(u, 'who14r', 200, 220, at(150, -215, -400)); add(u, 'shrine', 360, 300, at(260, -300, -360)); add(u, 'who8r', 200, 220, at(170, -215, -270)); add(u, 'who12l', 200, 220, at(560, -215, -300)); add(u, 'net', 2 * W, 60, at(0, -ST - 20, -300)); }
      else for (const [q, z] of [[-60, -480], [-190, -330], [-300, -200]]) add(u, 'wash', 2 * W, 80, at(0, q, z));
      return;
    }
    const u = unit(c, s);
    if ((k === 'stair' || k === 'shaft') && open(c, s)) for (const q of [0, W]) add(u, '#17151c', DEEP, 60, at(q, -ST, -DEEP, SIDE));
    if (k === 'stair') { add(u, 'stairwall', W, ST, at(0, -ST, -DEEP)); if (!open(c, s)) add(u, 'ceil0', W + 1, DEEP, at(0, -H, -DEEP, FLAT)); return; }
    if (k === 'shaft') { add(u, 'shaft', W, ST, at(0, -ST, -DEEP)); return; }
    if (k === 'gap') {
      add(u, `wback${s}`, W, ST, at(0, -ST, -420), { size: '200% 100%' }); for (const q of [0, W]) add(u, `wside${s}`, 420, ST, at(q, -ST, -420, SIDE));
      add(u, 'lfloor', W, 420, at(0, 0, -420, FLAT)); if (s) add(u, 'wash', W, 60, at(0, -250, -300), { size: '200% 100%' }); return;
    }
    if (k === 'gate') { add(u, 'lane1', W, H, at(0, -H, -DEEP)); add(u, 'floor8', W + 1, DEEP, at(0, 0, -DEEP, FLAT)); add(u, 'ceil5', W + 1, DEEP, at(0, -H, -DEEP, FLAT)); add(u, '#07070a', W - 290, H, at(290, -H, -DEEP + 2)); add(u, 'blocked', DEEP, H, at(290, -H, 0, 'rotateY(90deg)')); return; }
    if (k === 'lane0' || k === 'lane1') { add(u, k, W, H, at(0, -H, -130)); add(u, 'lfloor', W + 1, 130, at(0, 0, -130, FLAT)); add(u, 'ceil5', W + 1, 130, at(0, -H, -130, FLAT)); if (k === 'lane1') add(u, 'who9l', 200, 220, at(110, -215, -118)); return; }
    const i = NO[k], b = BAYS[i];
    if (!b.solid) {
      add(u, `back${i}`, W, H, at(0, -H, -DEEP - ROOM)); add(u, `rfloor${i}`, W, ROOM, at(0, 0, -DEEP - ROOM, FLAT)); add(u, '#17151c', W, ROOM, at(0, -H, -DEEP - ROOM, FLAT)); for (const q of [0, W]) add(u, `side${i}`, ROOM, H, at(q, -H, -DEEP - ROOM, SIDE));
      (b.who ?? []).forEach(([x, dir], n) => add(u, `who${neighbour(c, s, n)}${dir > 0 ? 'r' : 'l'}`, 200, 220, at(x - 100, -216, -DEEP - 128)));
      add(u, `set${i}`, W, H, at(0, -H, -DEEP - 95)); if (k === 'metal') sparks(u, c + s * 7); for (const q of [62, 378]) add(u, '#26222c', 26, 218, at(q, -218, -DEEP - 26, SIDE));
    }
    add(u, `facade${i}`, W, H, at(0, -H, -DEEP)); if (!b.solid && roll(c, s, 'shut') < SHUT[feels]) add(u, 'shutter', 316, 218, at(62, -218, -DEEP + 1));
    add(u, `floor${i}`, W + 1, DEEP, at(0, 0, -DEEP, FLAT)); add(u, `ceil${i}`, W + 1, DEEP, at(0, -H, -DEEP, FLAT));
    if (b.solid && roll(c, s, 'by') < 0.6) add(u, `who${neighbour(c, s, 'by')}${c % 2 ? 'l' : 'r'}`, 200, 220, at(30, -215, -150));
    for (const d of [-1, 1]) add(u, `sign${i}`, 66, b.sign, at(0, -H + 34, d < 0 ? -DEEP : -DEEP + 66, `rotateY(${d * 90}deg)`), { side: d });
  }
  /** Whoever could speak up in a bay: { x, z, room }, or null: a shop that is open (or shut on purpose), or somebody standing in the hall. */
  function speaker(c, s) {
    const k = kindAt(c, s), b = BAYS[NO[k]];
    if (!b) return null;
    if (b.solid) return roll(c, s, 'by') < 0.6 ? { x: 130, z: -150, room: k } : null;
    return b.who?.length && (feels === 'against' || roll(c, s, 'shut') >= SHUT[feels]) ? { x: b.who[0][0], z: -DEEP, room: k } : null;
  }
  function flight(c, s, down) {
    const x = c * W, y = -s * ST;
    front(x, W, y, 'tread', DEEP, down ? at(0, -ST, -DEEP, `rotateZ(${SLOPE}deg) ${FLAT}`) : at(0, 0, -DEEP, `rotateZ(${-SLOPE}deg) ${FLAT}`), 140000, LONG);
    front(x, W, y, 'rail', ST + 70, down ? at(W, -ST - 70, -DEEP + 8, 'scaleX(-1)') : at(0, -ST - 70, -DEEP + 8), 140001);
    front(x, W, y, 'stairfront', ST, down ? at(W, -ST, 0, 'scaleX(-1)') : at(0, -ST, 0), 200001);
  }
  const PAD = (M.cols - 2) * W + 470;
  let car = null; // the goods lift: its back, its front and its floor
  function build() {
    for (let s = 0; s < 3; s++) for (let c = 0; c < M.cols; c++) bay(c, s);
    let deck = [];
    for (let c = 0; c < M.cols - 1; c++) { // the roof
      if (inWell(c) || open(c, 2)) continue;
      const last = c === M.cols - 2, u = unit(c, 3, last ? 2 : 1);
      if (last) { add(u, 'pad', 2 * W, 400, at(0, 0, -400, FLAT)); add(u, 'car0', 675, 225, at(250, -191, -150)); continue; }
      add(u, `rooff${c % 2}`, W + 1, 400, at(0, 0, -400, FLAT));
      if (c === M.cols - 3) { add(u, 'bigsign', 420, 320, at(10, -320, -390)); continue; }
      if (!deck.length) deck = [0, 1, 2, 3, 4, 5].map((n) => [roll('roof', c, n), n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      add(u, `roof${deck.shift()}`, W, H, at(0, -H, -330)); if (roll('by', c) < 0.3) add(u, `who${neighbour('roof', c)}${c % 2 ? 'l' : 'r'}`, 200, 220, at(120, -215, -250));
    }
    const u = unit(-3, 0, 3); for (let i = 0; i < 3; i++) add(u, 'street', W + 1, DEEP, at(i * W, 0, -DEEP, FLAT)); add(u, 'taxi', 675, 225, at(560, -196, -120));
    for (let c = 0; c < M.cols; c++) for (let s = 0; s <= 3; s++) if (!(s && open(c, s - 1))) front(c * W, W, -s * ST, 'slab', 60, at(0, 0, 0));
    for (let c = -3; c < M.cols; c++) { if (c < 0) front(c * W, W, 0, 'slab', 60, at(0, 0, 0)); front(c * W, W, 0, '#0b0b0f', 900, at(0, 58, 0)); }
    for (const [k, w] of Object.entries(M.way)) {
      const c = Number(k);
      if (w.t === 'up' || w.t === 'down') flight(c, Math.min(w.s, w.to), w.t === 'down');
      else if (w.t === 'gap') front(c * W, W, -3 * ST, 'plank', 90, at(-30, 0, -125, FLAT), 148000, W + 60);
      else if (w.s < 3 && w.t === 'flat' && c > 1 && !inWell(c) && roll('near', c) < 0.3) front(c * W, W, -w.s * ST, `near${Math.floor(roll('which', c) * 3)}`, 300, at(120, -300, 120), 300000);
    }
    if (M.lift) car = ['liftback', 'liftfront', '#3a2f24'].map((n, i) => { const el = plane(n, W, [300, 304, DEEP][i]); el.style.zIndex = [145000, 200002, 145001][i]; return el; });
  }

  // ---- where the ground is
  let lift = 0, lifted = -1; // 0 at the bottom, 1 on the roof
  const lastFloor = M.way[Math.max(...Object.keys(M.way).map(Number))].to;
  function ground(x) {
    const c = Math.max(0, Math.min(M.cols - 1, Math.floor(x / W))), w = M.way[c];
    if (!w) return -lastFloor * ST;
    if (w.t === 'lift') return -(w.s + (3 - w.s) * lift) * ST;
    return -(w.s + (w.to - w.s) * Math.max(0, Math.min(1, (x - c * W) / W))) * ST;
  }
  const height = (p) => (p.on == null ? ground(p.x) : -p.on * ST);
  /** Every plane in sight, set where the camera has it. Whatever is nearer the eye goes over: by floor, then along it. */
  function draw(cam, { w, h, K, P, a, ex, ey }, { k, moved, meetK, sky }) {
    if (!moved && lift === lifted) return;
    lifted = lift;
    const hx = w / 2 / K * (1 + WELL / P), hy = Math.max(a, 1 - a) * h / K * (1 + (k > 0.02 ? 400 : 200) / P);
    for (const u of units) {
      const y = -u.s * ST, show = u.x < ex + hx && u.x + u.w > ex - hx && y - ST * 1.05 < ey + hy && y > ey - hy;
      if (show !== u.show) { u.show = show; for (const q of u.p) q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      const ds = Math.abs(u.s * ST + ST / 2 + ey), dx = Math.max(0, u.x - ex, ex - u.x - u.w), rank = (1600 - Math.round(Math.min(1500, ds) / 10) * 10) * 80 - Math.min(78, Math.ceil(dx / W * 2)) * 10, fresh = rank !== u.rank; u.rank = rank;
      const T = `${cam} translate3d(${(u.x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,0) `;
      u.p.forEach((q, i) => { if (q.side) q.el.style.visibility = (q.side < 0) === (u.x > ex) ? 'visible' : 'hidden'; q.el.style.transform = T + q.tf; if (fresh) q.el.style.zIndex = rank + Math.min(i, 9); });
    }
    for (const q of slabs) {
      const show = q.x < ex + hx && q.x + q.w > ex - hx && q.y - ST - 60 < ey + hy && q.y + 60 > ey - hy;
      if (show !== q.show) { q.show = show; q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      if (q.near) q.el.style.opacity = (1 - 0.94 * meetK).toFixed(2);
      q.el.style.transform = `${cam} translate3d(${(q.x - ex).toFixed(1)}px,${(q.y - ey).toFixed(1)}px,0) ${q.tf}`;
    }
    if (car) { const y = -(M.lift.s + (3 - M.lift.s) * lift) * ST, T = (z) => `${cam} translate3d(${(M.lift.bay * W - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,${z}px)`; car[0].style.transform = `${T(-DEEP + 4)} translateY(-290px)`; car[1].style.transform = `${T(0)} translateY(-290px)`; car[2].style.transform = `${T(-DEEP)} ${FLAT}`; }
    const tall = h * 1.5; sky.style.transform = `translate3d(${(-(ex / (M.cols * W)) * Math.max(0, tall * 2 - w) * 0.8).toFixed(1)}px,${(-h * 0.5 + Math.max(0, -ey) / 1300 * h * 0.42).toFixed(1)}px,0)`;
  }
  const heard = []; // what has been said to runners exploring, who come by the same doors again and again
  /** Whoever could speak up where they are: a shop on the flat, not a stair, a dead end or the roof. */
  function near(p) {
    const c = Math.floor(p.x / W), w = M.way[c];
    if (p.on != null || w?.t !== 'flat' || w.s > 2) return null;
    return { id: `${c}|${w.s}`, line() { const who = speaker(c, w.s), t = who && shopTalk(state.seed, e, c, w.s, who.room, feels, heard); if (t && roam) heard.push(t); return t ? { x: c * W + who.x, y: -w.s * ST - 222, z: who.z, t } : null; } };
  }
  return {
    stops: M.stops, feels, sky: 'nz-sky', load, build, draw, ground, near, high: height, edge: PAD + 140, spot: M.spot ?? ((q) => spotOn(M, q)), roam: M.roam,
    where: (q) => { if (roam) return roam.where; const p = placeAt(M, q); return MAZE_PLACES[p] ?? p; }, far: (w, h, cx) => ({ K: h / 1720, ex: cx, ey: -1.5 * ST - 60, P: 3220, a: 0.5 }),
    ride: M.lift && { at: M.lift.at, go: (dt) => (lift = Math.min(1, lift + dt / (1.2 * (3 - M.lift.s)))) === 1 }, arrive: () => { lift = M.lift ? 1 : 0; },
    helpers: () => (e.feels === 'side' ? helpersFor(state.seed, e) : []),
  };
}
