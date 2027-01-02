// The Lucky Tide as a journey's stage (2026-12-30; the owner's pick of the mockup docs/mockups/2026-12-30-lucky-tide/, "Looks awesome"): a stranded ferry cut
// open from the side, three decks in the hull and one above. core/luckyTide.js decides the ship, the way and what has been seen, and this only draws them.
// The runners, the fights and the camera are ui/cutaway.js, whose `set` this is.
//
// The ship leans; people, lamps and the sea don't, so those are turned back (PLUMB). A room nobody has seen is behind the ship's side: its wall comes off
// as they reach it, and stays off (`state.luckyTide.found`). At low water the water rises behind them. After the big fight they walk home through a deck of the
// bow that has just opened (`way.bow`), or, once all of it is open, a dock crane lifts them off. The captain's plan puts a star on every special room still to be found.
// ui/luckyTidePics.js brings the pictures in the first time.

import { SHIP_PLACES, SHIP_ROOMS, SHIP_TALK } from '../data/luckyTide.js';
import { FAVOURS, SHIP_LINES } from '../data/shipPeople.js';
import { BOW_TALK, SPECIAL_ROOMS } from '../data/shipRooms.js';
import { riseOf } from '../core/shipPeople.js';
import { COLS, END, LEAN, MUD, SUPER, foundOf, heightAt, inShip, shipOf, waterAt, wayOf } from '../core/luckyTide.js';
import { hashRng } from '../core/rng.js';
import { BAY as W, H, ST, SLOPE, LONG, FLAT, SIDE, at, playCutaway } from './cutaway.js';
import { state } from './view.js';

const D = 270, TILT = 3, PLUMB = `rotate(${TILT}deg)`, FOLK = 25; // how deep the ship is, how far it leans, how many neighbours are drawn
const ROOM = Object.fromEntries(Object.values(SHIP_ROOMS).flat().map((r) => [r.id, r]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CRANE = END * W + 110, UP_S = 5; // where the crane's platform stands, and how long it is watched going up

let pics = null; // the pictures, asked for once
const load = () => (pics ??= import('./luckyTidePics.js').catch(() => { pics = null; }));

/** A journey aboard: ui/cutaway.js's scene in the ship. */
export const playShip = (e, opts) => playCutaway(e, opts, ship);

function ship({ e, show, home, today, still, world, plane: paint, flash }) {
  const { seed } = state, found = foundOf(state), S = shipOf(seed), way = wayOf(seed, e, home ? e.days : Math.min(today, e.fights.at(-1).day), found, { out: home });
  const { stairs, stops, tide, bow } = way, onStairs = (c) => bow == null && stairs[c], roll = (...k) => hashRng('tide-look', seed, ...k)();
  const units = [], slabs = [], cells = {}, plane = (pic, w, h) => paint(pic[0] === '#' || pic.includes('(') ? pic : pic.startsWith('who') ? `nz-${pic}` : `lt-${pic}`, w, h);
  let level = null, off = 0, clock = 0, along = 0, seenTo = -1e9, rise = riseOf(e), halts = [], shut = null; // the water, how long the crane has been lifting, how far the ship has been seen, how the water stands, what they stop for, in order, and a stuck door

  // ---- the ship
  const flight = (c, s) => stairs[c]?.lo === s; // stairs in use from this deck to the next: no floor over it
  function build({ stop, run }) {
    const fresh = (q) => { const [id, day] = (found[q] ?? '').split('|'); return run && id === e.id && Number(day) >= stop.day; }; // seen for the first time on the stretch about to be run
    const unit = (c, s, wide = 1) => { const u = { x: c * W, w: wide * W, c, n: wide, s, p: [], rank: -1, show: null, k: 1 }; units.push(u); return u; };
    const add = (u, pic, w, h, tf) => { u.p.push({ el: plane(pic, w, h), tf }); };
    const front = (x, w, y, pic, h, tf, z = 200000, wide = w) => { const el = plane(pic, wide, h); el.style.zIndex = z; const q = { el, x, w, y, tf, show: null }; slabs.push(q); return q; };
    const one = (n, ...k) => Math.floor(roll(...k) * n);
    for (let s = 0; s < 4; s++) for (let c = 0; c < COLS; c++) {
      if (!inShip(c, s)) continue;
      const id = S.cell(c, s), up = flight(c, s), over = flight(c, s - 1), room = ROOM[S.rooms[id]], wide = room && SHIP_ROOMS.wide.includes(room);
      if (cells[id]) continue; // the other half of a wide room
      const n = wide ? 2 : 1, u = unit(c, s, n), zone = ['hold', 'homes', 'homes', 'cabins'][s];
      if (up || over) { add(u, 'stairwall', W, ST, at(0, -ST, -D)); if (over) add(u, 'ceil', W + 1, D, at(0, -H, -D, FLAT)); }
      else {
        const pic = room?.id ?? 'well';
        add(u, `b-${pic}`, n * W, H, at(0, -H, -D));
        for (let i = 0; i < n; i++) { add(u, `f-${zone}`, W + 1, D, at(i * W, 0, -D, FLAT)); add(u, 'ceil', W + 1, D, at(i * W, -H, -D, FLAT)); }
        for (const [x, dir, who] of room?.who ?? []) add(u, `who${(who + one(FOLK, 'who', c, s)) % FOLK}${dir > 0 ? 'r' : 'l'}`, 200, 220, `${at(x, 0, -D + 52)} ${PLUMB} translate(-100px,-215px)`);
        if (room) add(u, `s-${pic}`, n * W, H, at(0, -H, -D + (wide ? 34 : 72)));
        if (pic === 'ball') for (const x of [220, 660]) add(u, 'chand', 300, 260, `${at(x, -H, -D / 2 - 20)} ${PLUMB} translate(-150px,0)`);
        else for (let i = 0; i < n; i++) add(u, `l-${pic}`, 120, 260, `${at(i * W + (i % 2 ? 250 : 190), -H, -D / 2 - 20)} ${PLUMB} translate(-60px,0)`);
      }
      for (const q of [0, n * W]) add(u, 'bulk', D, H, at(q, -H, -D, SIDE));
      cells[id] = Object.assign(u, { id, room, seen: !!found[id], k: found[id] && !fresh(id) ? 1 : 0 });
      for (let i = 0; i < n; i++) front((c + i) * W, W, -s * ST, `p${s === 2 ? 1 : s}${one(5, 'side', c + i, s)}`, 294, at(0, -292, 1), 199500).over = u; // the ship's side
    }
    const back = unit(0, 0); add(back, 'stern', W, ST, at(0, -ST + 40, -150)); add(back, 'f-hold', W, 150, at(0, 0, -150, FLAT));
    for (let c = 0; c < COLS; c++) { // the open deck, fore and aft
      if (c >= SUPER[0] && c <= SUPER[1]) continue;
      const u = unit(c, 3);
      if (flight(c, 2)) { add(u, 'd2', W, H, at(0, -H, -385)); add(u, 'deck', W, 130, at(0, 0, -400, FLAT)); continue; }
      add(u, 'deck', W + 1, 400, at(0, 0, -400, FLAT));
      if (c === END) { add(u, 'd4', W, H, at(0, -H, -385)); add(u, 'derrick', 460, 1000, at(120, -1000, -300)); continue; }
      add(u, `d${c < SUPER[0] ? (c + one(3, 'aft')) % 3 : [0, 3, 2, 3][(c + one(4, 'fore')) % 4]}`, W, H, at(0, -H, -385));
      if (c % 2) add(u, `who${one(FOLK, 'deck', c)}${c % 4 > 1 ? 'l' : 'r'}`, 200, 220, `${at(110, 0, -300)} ${PLUMB} translate(-100px,-215px)`);
    }
    for (let c = SUPER[0]; c <= SUPER[1]; c++) { // what has been built on the cabins
      const u = unit(c, 4); add(u, 'deck', W + 1, 400, at(0, 0, -400, FLAT));
      if (c === 9 || c === 14) add(u, 'funnel', 420, 500, at(10, -500, -260)); else if (c === 18) add(u, 'mast', 400, 760, at(20, -760, -240)); else add(u, `r${one(5, 'roof', c)}`, W, H, at(0, -H, -330));
    }
    for (let c = 0; c < COLS; c++) for (let s = 0; s <= 4; s++) {
      if ((s === 4 && (c < SUPER[0] || c > SUPER[1])) || (s === 0 && (c < 1 || c >= END))) continue;
      const q = front(c * W, W, -s * ST, `slab${s % 2}`, 60, at(0, 0, 0)); if (s && flight(c, s - 1)) q.over = cells[S.cell(c, s - 1)];
    }
    for (let c = 1; c < END; c++) front(c * W, W, 0, 'linear-gradient(#5a1f2c,#2a1226)', 90, at(0, 58, 0));
    front(END * W, 1300, 0, 'bow', 1510, at(0, -1200, 0), 199400);
    for (const k in stairs) {
      const c = Number(k), { lo, down } = stairs[k], y = -lo * ST, x = c * W, u = cells[S.cell(c, lo)];
      front(x, W, y, 'tread', D, down ? at(0, -ST, -D, `rotateZ(${SLOPE}deg) ${FLAT}`) : at(0, 0, -D, `rotateZ(${-SLOPE}deg) ${FLAT}`), 140000, LONG).with = u;
      front(x, W, y, 'rail', ST + 80, down ? at(W, -ST - 80, -D + 10, 'scaleX(-1)') : at(0, -ST - 80, -D + 10), 140001).with = u;
      front(x, W, y, 'stairfront', ST, down ? at(W, -ST, 0, 'scaleX(-1)') : at(0, -ST, 0), 200001).with = u;
    }
    if (found[S.special.captain]) for (const q of Object.values(S.special)) { // the captain's plan
      if (found[q]) continue;
      const [c, s] = q.split(',').map(Number), m = front(c * W + 130, 180, -s * ST, '#0a0c0fe6', 180, at(0, -235, 3), 199700);
      m.el.textContent = '★'; m.el.style.cssText += ';border:5px solid #ffcf6a;box-sizing:border-box;color:#ffcf6a;font:normal 700 130px/164px system-ui,sans-serif;text-align:center'; m.over = cells[q];
    }
    // the bank it sits on
    const m = document.createElement('i'), g = (x) => 800 + MUD + x * LEAN, bank = (o) => `M0 ${g(-3000) - 20 + o}L2940 ${g(-60) + o}Q3300 ${930 + o} 3700 ${935 + o}L13800 ${945 + o}Q14500 ${1010 + o} 15300 ${g(12300) - 60 + o}L18000 ${g(15000) - 60 + o}V7000H0Z`;
    m.className = 'pl'; m.style.zIndex = 149; m.innerHTML = `<svg width="18000" height="7000" style="display:block"><path d="${bank(0)}" fill="#2b2a42"/><path d="${bank(36)}" fill="#171730"/></svg>`; world.append(m);
    slabs.push({ el: m, x: -3000, w: 18000, y: -800, tf: '', all: true });
    const flats = plane('linear-gradient(#2a2350,#3c3560 45%,#4a4468)', 4300, 1000); flats.style.zIndex = 150; slabs.push({ el: flats, x: -3500, w: 4300, y: MUD - 3500 * LEAN - 10, tf: `translateZ(-900px) ${PLUMB} ${FLAT}`, all: true });
    if (!run) seenTo = 1e9; else { if (met?.kind === 'door') stuck(stop); if (!home) worth(stop); halts.sort((a, b) => a.at - b.at); }
  }

  /** Today's stuck door: shut between the last two rooms they come to, until they have seen to it. */
  function stuck({ from, to }) {
    for (let c = Math.floor(to / W); c * W - 200 > from; c--) {
      const s = deckAt(c * W - 1), u = cells[S.cell(c - 1, s)], next = cells[S.cell(c, s)];
      if (stairs[c] || stairs[c - 1] || !u || !next || u === next || deckAt(c * W + 1) !== s) continue;
      const el = plane('shutdoor', D, H), blown = met.id === 'blow'; u.p.push({ el, tf: at(c * W - u.x - 3, -H, -D, SIDE) }); shut = { el, x: c * W };
      if (met.wet && !blown) rise = Math.max(-1, rise - 1); // it gains on them while they work at it
      halts.push({ at: c * W - 200, s: blown ? 1.1 : 2.2, pose: blown ? null : { armN: 84, armNe: 8, armF: 80, armFe: 12, rr: 22, legN: 40, legNk: 40, legF: -42, legFk: 8, gx: 20 }, word: blown ? 'Blown open' : 'Forced open', colour: blown ? '#ff9a7a' : '#ffcf6a', go() { this.done = true; open(); if (blown) flash(); } });
      return;
    }
  }
  /** A special room found today: they stop in it for a moment, and its name comes up. */
  function worth({ day, from, to }) {
    const id = Object.keys(S.special).find((k) => found[S.special[k]] === `${e.id}|${day}`);
    if (id) halts.push({ at: clamp(parseInt(S.special[id], 10) * W + 220, from + 20, to - 10), s: 1.2, pose: { armN: 128, armNe: 18, rr: -3, head: -14 }, word: SPECIAL_ROOMS[id].name, colour: '#ffcf6a', go() { this.done = true; } });
  }
  function open() { if (shut) shut.el.style.visibility = 'hidden'; shut = null; rise = riseOf(e); }

  // ---- the sea: level with the world, so it lies at a slant across a ship that leans
  const NEON = 'linear-gradient(#0000,#101a4a) 0 0/100% 520px no-repeat,linear-gradient(90deg,#0000 2%,#ff3fa466 5%,#0000 8% 15%,#2ff3ff50 17%,#0000 20% 29%,#ff8ad04d 31%,#0000 34% 43%,#ffb52e4d 45%,#0000 47% 56%,#a06bff66 59%,#0000 63% 70%,#2ff3ff55 73%,#0000 77% 85%,#ff3fa45c 88%,#0000 92%) 0 0/100% 519px no-repeat,linear-gradient(#1c4a8880,#141f55c8 170px,#0a0f2eee)';
  const sea = [['linear-gradient(#142a63b0,#2f8fb880)', D - 70, 148000], ['linear-gradient(#3fa0d060,#ff8ad060)', 70, 201000], [NEON, 4200, 201001], ['repeating-linear-gradient(90deg,#9ff6ff80 0 70px,#9ff6ff18 80px 130px,#9ff6ff80 140px 190px,#9ff6ff18 200px 260px)', 4, 201002]]
    .map(([css, h, z]) => { const el = plane(css, 1000, h); el.style.zIndex = z; return el; });
  const wl = (x) => (level ?? waterAt(tide, stops.at(-1).to, rise)) + x * LEAN;
  const boat = plane('boat', 580, 180), sling = plane('sling', 420, 1100), raft = plane('deck', 420, 170); boat.style.zIndex = 200500; sling.style.zIndex = 148998; raft.style.zIndex = 148999; boat.hidden = tide !== 'high';
  const lifted = () => (home && bow == null && along >= CRANE - 1 ? Math.max(0, off - 0.7) ** 1.6 * 95 : 0);
  const afloat = (x) => tide === 'high' && x < -30;
  /** How high the ground is along the way: the boat, the ship, or the crane's platform. */
  const ground = (x) => (afloat(x) ? wl(x) - 26 : heightAt(way.points, x) - lifted());
  const depth = (x) => (afloat(x) ? 0 : Math.max(0, ground(x) - wl(x)));

  // ---- the air: flying cars behind, drones and a fish of light over the ship
  const CARS = ['taxi', 'minibus', 'seven', 'patrol', 'cruiser', 'van', 'taxi', 'cruiser'].map((id, i) => ({ el: plane(`car-${id}`, 460, 220), i, dir: i % 2 ? -1 : 1, v: [70, 42, 58, 105, 84, 50, 64, 92][i], y: [0.13, 0.3, 0.22, 0.09, 0.36, 0.17, 0.42, 0.26][i], k: [0.5, 0.42, 0.4, 0.55, 0.32, 0.48, 0.28, 0.36][i] }));
  const FLY = [[2.2, 4.25, 60], [11.6, 5.3, 40], [23.2, 4.5, 30], [-1, 3.6, 20]].map(([x, y, z], i) => ({ el: plane('drone', 240, 410), x: x * W, y: -y * ST, z, i, half: 120, s: 1, dx: 120, dy: 22 }));
  FLY.push({ el: plane('koi', 1040, 450), x: 16.2 * W, y: -6.6 * ST, z: -420, i: 5, half: 520, s: 1.9, dx: 160, dy: 40 });
  CARS.forEach((c) => { c.el.style.zIndex = 10 + Math.round(c.k * 20); }); FLY.forEach((d) => { d.el.style.zIndex = d.s > 1 ? 148 : 199000; });
  function air(cam, { w, h, ex, ey }, k) {
    const t = still ? 20 : clock, z = 1 - 0.62 * k;
    for (const c of CARS) {
      const q = c.k * z * (w < 600 ? 0.72 : 1), span = w + 700 * q + 200, x = ((c.i * 571 + t * c.v * z * c.dir - ex * 0.12 * (1 - k)) % span + span) % span - 360 * q, y = h * c.y + clamp(-ey / 9, -60, 150) * (1 - k) + Math.sin(t * 0.9 + c.i) * 5;
      c.el.style.transform = `translate(${(c.dir < 0 ? x + 460 * q : x).toFixed(1)}px,${y.toFixed(1)}px) scale(${q * c.dir},${q})`;
    }
    for (const d of FLY) {
      const x = d.x + Math.sin(t * 0.5 + d.i * 2) * d.dx, y = d.y + Math.sin(t * 1.1 + d.i) * d.dy, show = k > 0.05 || Math.abs(x - ex) < 1900;
      if (show !== d.show) { d.show = show; d.el.style.display = show ? '' : 'none'; }
      if (show) d.el.style.transform = `${cam} translate3d(${(x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,${d.z}px) ${PLUMB} scale(${d.s}) translate(${-d.half}px,-40px)`;
    }
  }

  // ---- everything in sight, set where the camera has it. Whatever is nearer the eye goes over: by deck, then along it
  function draw(cam, view, { k, sky }) {
    const { w, h, K, P, a, ex, ey } = view, hx = w / 2 / K * (1 + 420 / P) + 60, hy = Math.max(a, 1 - a) * h / K * (1 + 420 / P) + (k > 0.02 ? 500 : 120);
    air(cam, view, k);
    for (const u of units) {
      const y = -u.s * ST, show = u.k !== 0 && u.x < ex + hx && u.x + u.w > ex - hx && y - ST * (u.s > 2 ? 2.6 : 1.05) < ey + hy && y > ey - hy;
      if (show !== u.show) { u.show = show; for (const q of u.p) q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      const ds = Math.abs(u.s * ST + ST / 2 + ey), dx = Math.max(0, u.x - ex, ex - u.x - u.w), rank = (1600 - Math.round(Math.min(1500, ds) / 10) * 10) * 80 - Math.min(78, Math.ceil(dx / W * 2)) * 10, moved = rank !== u.rank; u.rank = rank;
      const T = `${cam} translate3d(${(u.x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,0) `;
      u.p.forEach((q, i) => { q.el.style.transform = T + q.tf; if (moved) q.el.style.zIndex = rank + Math.min(i, 9); });
    }
    for (const q of slabs) {
      const show = q.all || (!(q.over?.k === 1) && !(q.with && !q.with.k) && q.x < ex + hx && q.x + q.w > ex - hx && q.y - ST - 980 < ey + hy && q.y + 1060 > ey - hy);
      if (show !== q.show) { q.show = show; q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      if (q.over) q.el.style.opacity = (1 - q.over.k).toFixed(2);
      q.el.style.transform = `${cam} translate3d(${(q.x - ex).toFixed(1)}px,${(q.y - ey).toFixed(1)}px,0) ${q.tf}`;
    }
    // the sea has a flat top in two halves, behind the crew's legs and in front of them, and a cut face at the front
    const x0 = Math.floor((ex - hx * 1.4) / 260) * 260, wide = Math.ceil(hx * 2.9 / 1000 * 10) / 10, y0 = wl(x0) + (still ? 0 : Math.sin(clock * 1.3) * 2.5);
    sea.forEach((el, i) => { const under = i < 2 && wl(ex) < ey + 8; el.style.display = under ? 'none' : ''; if (!under) el.style.transform = `${cam} translate3d(${(x0 - ex).toFixed(1)}px,${(y0 - ey).toFixed(1)}px,${[-D, -70, 1, 1][i]}px) ${PLUMB} ${i < 2 ? FLAT : i === 3 ? `translate(${(-(clock * 26) % 260).toFixed(1)}px,-2px)` : ''} scale(${wide + 0.3},1)`; });
    const bx = Math.min(along, -330), py = -3 * ST - lifted();
    if (tide === 'high') boat.style.transform = `${cam} translate3d(${(bx - ex).toFixed(1)}px,${(wl(bx) - ey).toFixed(1)}px,-20px) ${PLUMB} translate(-290px,-168px)`;
    sling.style.transform = `${cam} translate3d(${(CRANE - ex).toFixed(1)}px,${(py - ey).toFixed(1)}px,-90px) ${PLUMB} translate(-210px,-1100px)`;
    raft.style.transform = `${cam} translate3d(${(CRANE - ex).toFixed(1)}px,${(py - ey).toFixed(1)}px,-150px) ${PLUMB} ${FLAT} translate(-210px,0)`;
    const sw = Math.max(h * 3, w * 1.1); if (sky.style.width !== `${sw}px`) sky.style.width = `${sw}px`;
    sky.style.transform = `translate3d(${(-(clamp(ex, -800, 12200) + 800) / 13000 * (sw - w)).toFixed(1)}px,${(-h * 0.42 + clamp(-ey / 2000, 0, 1) * h * 0.3).toFixed(1)}px,0)`;
  }
  /** A frame: the wall comes off a room as they reach it, the water comes up, and the crane lifts. */
  function step(dt, { travel }) {
    clock += dt; along = travel; seenTo = Math.max(seenTo, Math.min(travel + 400, shut ? shut.x - 1 : Infinity));
    if (travel >= stops.at(-1).to - 1) seenTo = 1e9;
    for (const u of Object.values(cells)) { const to = u.seen && (u.k === 1 || u.x < seenTo) ? 1 : 0; if (u.k !== to) u.k = still ? to : Math.min(1, u.k + dt * 2.6); }
    const aim = waterAt(tide, travel, rise); level = level == null || still ? aim : level + (aim - level) * (1 - Math.exp(-dt * 1.6));
    if (home && bow == null && !still && travel >= CRANE - 1) off = Math.min(UP_S, off + dt);
  }
  const deckAt = (x) => Math.round(-heightAt(way.points, x) / ST);
  /** Where they are: the room by its name, else what part of the ship it is. */
  function where(x) {
    if (x < 0) return tide === 'high' ? SHIP_PLACES.boat : SHIP_PLACES.mud;
    if (home && off > 2) return SHIP_PLACES.off;
    const c = Math.floor(x / W);
    if (onStairs(c)) return SHIP_PLACES.stairs;
    const u = cells[S.cell(c, deckAt(x))];
    return u ? u.room?.name ?? SHIP_PLACES.stairs : c < 1 ? SHIP_PLACES.hull : SHIP_PLACES.deck;
  }
  const roomAt = (c) => c >= 0 && !onStairs(c) && cells[S.cell(c, deckAt(c * W + 220))];
  /** Whoever speaks up: one room a day, and no line twice until all of them have been said on this journey. */
  const now = show ? stops[Math.min(show.day, stops.length - 1)] : stops.at(-1);
  const met = home || show ? null : e.met?.[today], paid = !show && e.fights.find((f) => f.day === today && f.past === 'pay'); // what today met (core/shipPeople.js)
  let talker; // once the rooms are there
  const speaks = () => { const bays = []; for (let c = Math.max(0, Math.floor(now.from / W)); c <= Math.floor(now.to / W); c++) if (roomAt(c)?.room?.who.length) bays.push(roomAt(c).id); return bays[Math.floor(roll('says', e.id, now.day) * bays.length)]; };
  const line = SHIP_TALK.map((t, i) => [roll('what', e.id, i), t]).sort((a, b) => a[0] - b[0])[Math.max(0, now.day - 1) % SHIP_TALK.length][1];
  const says = bow == null ? line : BOW_TALK[bow];
  function near({ x }) {
    const c = Math.floor(x / W), u = roomAt(c);
    if (!u?.room?.who.length) return null;
    return { id: u.id, line: () => (u.id === (talker ??= speaks()) ? { x: u.x + u.room.who[0][0], y: -u.s * ST - 232, z: -D + 50, t: says } : null) };
  }
  /** Rings and splashes round whoever is standing in the water. */
  function fx(seenAt, bodies, { K, P }, t) {
    let s = '';
    for (const f of bodies) {
      if (depth(f.wx) < 5) continue;
      const [x, y] = seenAt([f.wx, wl(f.wx), f.deep]).map(Number), q = K * P / (P - f.deep), r = (26 + (f.run ? 8 * Math.sin(t * 14 + f.deep) : 0)) * q;
      s += `<ellipse cx="${x}" cy="${y}" rx="${(r * 1.5).toFixed(1)}" ry="${(r * 0.32).toFixed(1)}" fill="none" stroke="#d8fff0" stroke-width="2" opacity=".45"/>`;
      if (f.run) for (let i = 0; i < 4; i++) { const p = (((t * 2.4 + i * 0.25 + f.deep) % 1) + 1) % 1; s += `<circle cx="${(x + (i - 1.5) * r * (0.5 + p)).toFixed(1)}" cy="${(y - Math.sin(p * Math.PI) * 30 * q).toFixed(1)}" r="${(3.4 * q).toFixed(1)}" fill="#d8fff0" opacity=".8"/>`; }
    }
    return s;
  }
  return {
    get halt() { return halts.find((h) => !h.done); }, arrive: open, thanks: met?.kind === 'favour' && met.id === 'help' ? FAVOURS.thanks[met.wet ? 'wet' : 'dry'] : null, by: paid ? { kinds: paid.waves[0].slice(0, 3), line: SHIP_LINES.letBy } : null,
    stops, goodbye: bow != null, feels: 'stranger', sky: 'lt-sky', lean: TILT, load, build, draw, step, ground, where, near, fx, high: (p) => ground(p.x), spot: (x) => ({ x, face: 1 }), edge: END * W + 60, talkS: 4,
    eye: (p) => ground(p.x) + Math.max(0, lifted() - 260), slow: (x) => 1 - Math.min(0.4, depth(x) / 260), carried: afloat, dry: (x) => depth(x) < 4 && !lifted(),
    far: (w, h, cx) => ({ K: h / 2300, ex: clamp(cx, 700, 11600), ey: -2.25 * ST, P: 3420, a: 0.6 }), // from the mud to the funnels, and as much of its length as fits
  };
}
