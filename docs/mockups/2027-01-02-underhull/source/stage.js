// The picture of a dive (2027-01-02): a cut through what lies under the Lucky Tide, in the way ui/cutaway.js draws the ship: flat pictures set in depth, moved by a
// camera and never repainted. The runners' bodies, guns and the people are the game's own. dive.js says what happens; this shows it.
import { RoofFighter } from '../../../../src/ui/roofrig.js';
import { armed, calm, foeParts, person, rigged, CASUAL } from '../../../../src/ui/streetStage.js';
import { LYING, PUNCH } from '../../../../src/ui/journeyFight.js';
import { hashRng } from '../../../../src/core/rng.js';
import { SHIP_ROOMS } from '../../../../src/data/luckyTide.js';
import { ROOMS as OURS } from './rooms.js';
import { layerOf } from './world.js';
import { Machine } from './machines.js';
import { PUPPET } from './puppet.js';

export const BAY = 440, H = 290, ST = 350, D = 270, HOLE = 222;
const at = (x, y, z, r = '') => `translate3d(${x}px,${y}px,${z}px) ${r}`, FLAT = 'rotateX(90deg)', SIDE = 'rotateY(-90deg)', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TIDE = Object.fromEntries(Object.values(SHIP_ROOMS).flat().map((r) => [r.id, r]));
const DARK = { 1: 0, 2: 0.3, 3: 0.3, 4: 0.86 }, PACE = 235, KNEEL = { legN: 90, legNk: 92, legF: 8, legFk: 100, ftF: 40, rr: 16, armN: 62, armNe: 18, armF: 44, armFe: 30, head: 14 }, WORK = { ...CASUAL, armN: 74, armNe: 30, armF: 66, armFe: 36, rr: 8, head: 8 };
class Body extends RoofFighter { get s() { return this.big ?? 1; } place() { this.el.style.transform = `translate(120px,215px) scale(${this.face * this.s},${this.s})`; } }

/** A suit with nobody in it: it hangs from its own shoulders, and now and then it jerks. */
class Suit extends Body {
  stance(t) { const j = Math.sin(t * 3.1 + this.n) > 0.86 ? Math.sin(t * 46) * 9 : 0, b = Math.sin(t * 1.4 + this.n); return { ...super.stance(t), legN: 10, legNk: 12, legF: -12, legFk: 8, rr: 9 + 2 * b, armN: 58 + 5 * b + j, armNe: 14 - j, armF: 40 - 4 * b, armFe: 10 + j, head: 22 + 4 * b + j }; }
  gait(o) { const p = this.phase * 0.62, s = Math.sin(p); return Object.assign(o, { legN: 6 + 24 * s, legNk: 8 + 14 * Math.max(0, Math.cos(p)), legF: 6 - 24 * s, legFk: 8 + 14 * Math.max(0, -Math.cos(p)) }); }
}

export function makeStage(box, row, ops) {
  box.innerHTML = '<div class="nz__world" aria-hidden="true"></div><div class="uh-dark" aria-hidden="true"></div><svg class="jny__fx" aria-hidden="true"></svg><div class="jny__say" aria-hidden="true"></div><span class="nz__talk" hidden></span>';
  const $ = (q) => box.querySelector(q), world = $('.nz__world'), dark = $('.uh-dark'), fx = $('.jny__fx'), word = $('.jny__say'), bubble = $('.nz__talk'), still = calm();
  let clock = 0, speed = 1, waits = [], folk = [], shots = [], raised = 0, cx = 0, cy = 0, wide = 0, wideTo = 0, live = true, said = null, focus = null, tight = 0, dim = null, drawn = 0, drawnAt = 0;
  const plane = (pic) => { const el = document.createElement('i'), paint = pic[0] === '#' || pic.includes('('); el.className = `pl ${paint ? '' : pic}`; if (paint) el.style.background = pic; el.style.display = 'none'; world.append(el); return el; };

  // ---- rooms, made as they are needed and let go when they are far above
  const rooms = new Map(), key = (c, s) => `${c},${s}`;
  function make(cell) {
    const { c, s, layer, room: id, hole, ladder } = cell, r = (...k) => hashRng('under-look', cell.seed, ...k)(), p = [], add = (pic, w, h, tf) => { const el = plane(pic); el.style.width = `${w}px`; el.style.height = `${h}px`; p.push({ el, tf }); return el; };
    const tide = layer === 1, mine = tide ? null : OURS[layer].find((x) => x.id === id), pre = tide ? 'lt' : 'uh', who = tide ? (TIDE[id].who ?? []).map(([x, d]) => [x, d]) : mine.who;
    add(`${pre}-b-${id}`, BAY, H, at(0, -H, -D));
    add(hole ? `uh-floorh${layer}` : tide ? 'lt-f-homes' : `uh-floor${layer}`, BAY + 1, D, at(0, 0, -D, FLAT)); add(tide ? 'lt-ceil' : `uh-ceil${layer}`, BAY + 1, D, at(0, -H, -D, FLAT));
    for (const [x, d] of who) add(`nz-who${Math.floor(r('who', x) * 25)}${d > 0 ? 'r' : 'l'}`, 200, 220, at(x - 100, -215, -D + 46));
    if (!ladder && !hole) add(`${pre}-s-${id}`, BAY, H, at(0, -H, -D + 72));
    if (ladder) add('uh-ladder', 110, 410, at(HOLE - 55, -410, -122));
    if (tide || mine.lamp) add(`${pre}-l-${id}`, 120, 260, at(ladder || hole ? 40 : 250, -H, -D / 2 - 20));
    for (const q of [0, BAY]) add(tide ? 'lt-bulk' : `uh-bulk${layer}`, D, H, at(q, -H, -D, SIDE));
    const front = [], put = (pic, w, h, tf, z) => { const el = plane(pic); el.style.width = `${w}px`; el.style.height = `${h}px`; el.style.zIndex = z; const q = { el, tf }; front.push(q); return q; };
    put(hole ? `uh-slabh${layer}` : tide ? 'lt-slab0' : `uh-slab${layer}`, BAY, 60, at(0, 0, 0), 200000);
    const over = put(`uh-side${layer}${r('side') < 0.5 ? 0 : 1}`, BAY, ST, at(0, -ST + 60, 1), 200100); // what hides it until they get there
    const water = row(s).water; if (water) { put('linear-gradient(#3f9aa050,#1d5a6060)', BAY + 1, D - 70, at(0, -water, -D, FLAT), 148000); put('linear-gradient(#5fb8b02e,#123c4490)', BAY + 1, water, at(0, -water, 1), 200050); put('repeating-linear-gradient(90deg,#c8fff080 0 60px,#c8fff020 74px 118px,#c8fff080 130px 176px)', BAY + 1, 3, at(0, -water, 2), 200051); }
    const u = { ...cell, x: c * BAY, y: s * ST, p, front, over, k: 0, open: false, show: null, rank: -1, talker: who[0] ? { x: c * BAY + who[0][0], y: s * ST - 232, z: -D + 50 } : null };
    rooms.set(key(c, s), u); return u;
  }
  const made = new Set();
  function need(s) {
    for (const k of [s, s + 1]) if (k >= 0 && !made.has(k)) { made.add(k); for (const cell of row(k).cells) make(cell); }
    for (const [k, u] of rooms) if (u.s < s - 3) { for (const q of [...u.p, ...u.front]) q.el.remove(); rooms.delete(k); }
  }
  const pool = Array.from({ length: 84 }, () => { const el = plane('uh-side10'); el.style.width = `${BAY + 1}px`; el.style.height = `${ST + 1}px`; el.style.zIndex = 199000; return { el, k: '' }; });

  // ---- bodies
  function raise(f, el, body, deep, dir) {
    const sh = document.createElement('i'); el.className = 'nz__at'; sh.className = 'nz__shade'; el.append(body); world.append(sh, el); raised += 1; el.style.zIndex = 150010 + (raised % 900); sh.style.zIndex = 149000;
    return Object.assign(f, { box: el, sh, deep, limp: 0, dash: 0, dashTo: 0, wx: 0, wy: 0, face: dir, pace: 1, n: raised });
  }
  const figure = (op, held, art, deep, dir) => { const el = document.createElement('div'), body = document.createElement('div'); body.className = 'rd-fig'; const f = new Body(body, rigged(op), held, art); f.reset(0, 0, dir); f.phase = raised * 1.9; return raise(f, el, body, deep, dir); };
  const suit = (id, deep, dir) => { const el = document.createElement('div'), body = document.createElement('div'); body.className = 'rd-fig'; const f = new Suit(body, rigged(person(id, 'Suit', PUPPET)), 'fists', ''); f.n = raised; f.reset(0, 0, dir); return raise(f, el, body, deep, dir); };
  const crew = ops.map((op, i) => Object.assign(figure(op, ...armed(op), [-72, -104, -40][i], 1), { op, i }));
  const OFF = [64, 0, -64];
  function foe(kind, n, x, dir, seed) {
    const deep = [-62, -112, -34, -88][n % 4]; let f;
    if (['stray', 'ripper', 'patchwork', 'hound', 'eel'].includes(kind)) { const el = document.createElement('div'), body = document.createElement('div'); body.className = 'uh-machine'; f = raise(new Machine(body, kind), el, body, ['ripper', 'patchwork'].includes(kind) ? -60 : deep, -dir); f.machine = true; }
    else if (kind === 'puppet') { f = suit(`suit-${seed}-${n}`, deep, -dir); f.slow = 0.62; }
    else { const q = foeParts(kind, seed, n); f = figure(q.who, q.held, q.art, deep, -dir); }
    Object.assign(f, { foe: true, kind, wy: crew[0].wy, wx: x }); folk.push(f); return f;
  }
  const clear = () => { for (const f of folk) { f.box.remove(); f.sh.remove(); } folk = []; };

  // ---- what dive.js asks for
  const sleep = (s) => new Promise((ok) => waits.push({ at: clock + s, ok }));
  const until = (test) => new Promise((ok) => waits.push({ test, ok }));
  const chest = (f) => [f.wx, f.wy - (f.machine ? 110 : 78), f.deep], muzzle = (f) => { if (!f.hold) return chest(f); const m = f.at(f.muz); return [f.wx + m[0] - f.x, f.wy + m[1] - f.y, f.deep]; };
  const aim = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 5, legN: 34, legNk: 30, legF: -30, legFk: 12, head: 2 }, 300); };
  const S = {
    crew, sleep, until, clear, foe, aim, need, still,
    get clock() { return clock; }, set speed(v) { speed = v; }, get folk() { return folk; },
    enter(cell) { need(cell.s); crew.forEach((f, i) => { f.wx = cell.c * BAY + HOLE + OFF[i]; f.wy = cell.s * ST; }); cx = cell.c * BAY + HOLE; cy = cell.s * ST; S.open(cell.c, cell.s); },
    open(c, s) { const u = rooms.get(key(c, s)); if (u) u.open = true; },
    /** The crew goes to x along their row, spread out, and turns to face `dir`. */
    async go(x, dir, { spread = 1, pace = 1 } = {}) { for (const f of crew) { f.base = null; f.to = x + OFF[f.i] * dir * spread; f.pace = pace * (1 - 0.3 * f.limp); } await until(() => crew.every((f) => f.to == null)); for (const f of crew) f.face = dir; },
    /** Down the ladder one after another to the row below. */
    async down(x, s, dir) {
      need(s); await S.go(x - 70 * dir, dir, { spread: 0.9 });
      const first = [...crew].sort((a, b) => dir * (b.wx - a.wx)), to = S.talkRow(s); S.open(to.cells[0].c, s);
      await Promise.all(first.map(async (f, n) => { await sleep(n * 0.55); f.to = x; f.pace = 1; await until(() => f.to == null); f.keep = f.deep; f.deep = -112; f.climb = { t: 0, from: f.wy, to: s * ST }; await until(() => !f.climb); f.deep = f.keep; f.to = x + to.dir * (150 - n * 64); await until(() => f.to == null); f.face = to.dir; }));
    },
    talkRow: (s) => row(s),
    say(t, c = '#e9ecf1') { word.textContent = t; word.style.color = c; word.classList.remove('is-on'); void word.offsetWidth; word.classList.add('is-on'); },
    /** A line over somebody's head for a while: a runner, or whoever lives in a room. */
    speak(who, t, s = 3.4) { said = { who, until: clock + s }; bubble.textContent = t; bubble.hidden = false; }, hush() { said = null; bubble.hidden = true; },
    resident: (c, s) => rooms.get(key(c, s))?.talker, lean(v) { focus = v; },
    work(f, how) { f.pose(how === 'kneel' ? KNEEL : WORK, 90); }, rest(f) { f.base = null; }, casual(f) { f.pose(CASUAL); },
    hurt(f) { f.act([[0, { rr: -18, head: -14 }, 1100]], 0.22); flashAt(f); }, flash() { box.classList.remove('is-bang'); void box.offsetWidth; box.classList.add('is-bang'); },
    drop(f) { f.out = true; f.clip = null; f.pose(LYING, 120); f.el.classList.add('is-shut'); }, up(f) { f.out = false; f.base = null; f.el.classList.remove('is-shut'); },
    strike(a, b, how) {
      const land = () => { if (how) { if (a.kind === 'eel') shock(b); if (b.machine) b.act(); else b.act([[0, { rr: -14, head: -12 }, 1200]], 0.12); flashAt(b); if (how === 2) S.drop(b); } };
      if (a.machine) { a.dashTo = (b.wx - a.wx) - Math.sign(b.wx - a.wx) * (a.kind === 'eel' ? 96 : a.kind === 'hound' ? 84 : 120); waits.push({ at: clock + 0.18, ok: () => a.act({ jab: 1 }) }, { at: clock + 0.34, ok: land }, { at: clock + 0.6, ok: () => { a.dashTo = 0; } }); return; }
      if (a.close) { a.dashTo = b.wx - a.wx - a.face * 74; waits.push({ at: clock + 0.16, ok: () => { a.act(PUNCH, 0.14); land(); } }, { at: clock + 0.36, ok: () => { a.dashTo = 0; } }); return; }
      const q = chest(b); shots.push({ p: muzzle(a), q: how ? q : [q[0] + a.face * 60, q[1] - 46, q[2]], t: clock }); a.act([[0, { gx: a.hold.aim[0] - 8, ga: a.hold.aim[2] - 12, rr: 0 }, 1400]], 0.08); land();
    },
    zoom() { wideTo = wideTo ? 0 : 1; if (still) wide = wideTo; return !!wideTo; }, tighten(v) { tight = v; },
    get frames() { return drawn; }, destroy() { live = false; },
  };
  const shock = (b) => { const q = chest(b); for (let i = 0; i < 4; i++) shots.push({ p: [q[0] - 34 + Math.random() * 24, q[1] - 50 + i * 34, q[2]], q: [q[0] + 10 + Math.random() * 30, q[1] - 40 + i * 34, q[2]], t: clock + 0.1 + i * 0.03, zap: true }); };
  const flashAt = (f) => { const q = chest(f); shots.push({ p: q, q, t: clock }); };

  // ---- a frame
  function bodies(dt) {
    for (const f of [...crew, ...folk]) {
      f.run = 0; const s = Math.round(f.wy / ST), deepWater = row(Math.max(0, s)).water;
      if (f.climb) { const c = f.climb; c.t = Math.min(1, c.t + dt / 1.05); f.wy = c.from + (c.to - c.from) * c.t; const a = Math.sin(c.t * 22); f.pose({ armN: 150 + 22 * a, armNe: 20, armF: 150 - 22 * a, armFe: 20, legN: 34 + 26 * a, legNk: 56, legF: 34 - 26 * a, legFk: 56, rr: 0, head: 12, gx: 8, gy: -6 }, 500); if (c.t >= 1) { f.wy = c.to; f.climb = null; f.base = null; } }
      else if (f.to != null) { const d = f.to - f.wx, by = PACE * f.pace * (1 - Math.min(0.35, deepWater / 150)) * dt; if (Math.abs(d) <= by) { f.wx = f.to; f.to = null; } else { f.wx += Math.sign(d) * by; f.face = Math.sign(d); f.run = 0.56 * Math.max(0.6, f.pace); } }
      if (f.fled) { f.face = f.fled; f.wx += f.fled * 340 * dt; f.run = 0.62; }
      f.dash += (f.dashTo - f.dash) * Math.min(1, dt * 14);
    }
    const gone = folk.filter((f) => f.fled && Math.abs(f.wx - cx) > 1100); for (const f of gone) { f.box.remove(); f.sh.remove(); } if (gone.length) folk = folk.filter((f) => !gone.includes(f));
  }
  function draw(dt) {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const k = wide * wide * (3 - 2 * wide), near = (w < 600 ? Math.min(h, 400) : h) / 400 * (1 - 0.17 * tight), K = near * Math.pow((h / 2050) / near, k), P = 620 + 2800 * k, a = 0.37 + 0.13 * k, ex = cx, ey = (cy - 188) * (1 - k) + (cy - 175) * k;
    const cam = `translate(${(w / 2).toFixed(1)}px,${(h * a).toFixed(1)}px) scale(${K.toFixed(4)}) perspective(${P.toFixed(0)}px)`, hx = w / 2 / K * (1 + 420 / P) + 40, hy = Math.max(a, 1 - a) * h / K * (1 + 300 / P) + 40, here = Math.round(cy / ST), T = (x, y) => `${cam} translate3d(${(x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,0) `;
    for (const u of rooms.values()) {
      const show = u.x < ex + hx && u.x + BAY > ex - hx && u.y - ST < ey + hy && u.y + 60 > ey - hy; u.k = u.open ? (still ? 1 : Math.min(1, u.k + dt * 2.6)) : 0;
      const inside = show && u.k > 0, t = T(u.x, u.y);
      if (inside !== u.inside) { u.inside = inside; for (const q of u.p) q.el.style.display = inside ? '' : 'none'; }
      if (show !== u.show) { u.show = show; for (const q of u.front) q.el.style.display = show ? '' : 'none'; u.was = null; }
      if (!show) continue;
      if (inside) { const ds = Math.abs(u.y - ST / 2 - ey), dx = Math.max(0, u.x - ex, ex - u.x - BAY), rank = (1600 - Math.round(Math.min(1500, ds) / 10) * 10) * 80 - Math.min(78, Math.ceil(dx / BAY * 2)) * 10, moved = rank !== u.rank; u.rank = rank; u.p.forEach((q, i) => { q.el.style.transform = t + q.tf; if (moved) q.el.style.zIndex = rank + Math.min(i, 9); }); }
      for (const q of u.front) { q.el.style.transform = t + q.tf; if (q !== u.over) q.el.style.visibility = u.k ? 'visible' : 'hidden'; }
      if (u.was !== u.k) { u.was = u.k; u.over.el.style.opacity = (1 - u.k).toFixed(2); }
    }
    let n = 0; // everything nobody has cut open yet
    for (let s = Math.floor((ey - hy) / ST); s <= Math.ceil((ey + hy) / ST) + 1; s++) for (let c = Math.floor((ex - hx) / BAY); c <= Math.floor((ex + hx) / BAY); c++) {
      if (rooms.has(key(c, s)) || n >= pool.length) continue;
      const q = pool[n++], up = s < 0, id = `uh-side${layerOf(Math.max(0, s))}${(c * 7 + s * 3) & 1}`; if (q.k !== id) { q.k = id; q.el.className = `pl ${id}`; } q.el.style.display = ''; q.el.style.filter = up ? 'brightness(1.5)' : ''; q.el.style.transform = `${T(c * BAY, s * ST)}${at(0, -ST + 60, 0)}`;
    }
    for (; n < pool.length; n++) if (pool[n].k) { pool[n].k = ''; pool[n].el.style.display = 'none'; }
    for (const f of [...crew, ...folk]) {
      f.update(Math.max(dt, 0.001), clock); f.place(); const x = f.wx + f.dash, sp = `${cam} translate3d(${(x - ex).toFixed(1)}px,${(f.wy - ey).toFixed(1)}px,${f.deep}px)`;
      f.box.style.transform = `${sp} translate(${f.machine ? -160 : -120}px,${f.machine ? -300 : -215}px)`; f.sh.style.transform = `${sp} ${FLAT} translate(-38px,-16px) ${f.machine ? 'scale(1.8,1)' : ''}`; f.sh.style.visibility = f.climb ? 'hidden' : 'visible';
    }
    const seenAt = ([x, y, z]) => { const q = K * P / (P - z); return [(w / 2 + (x - ex) * q).toFixed(1), (h * a + (y - ey) * q).toFixed(1)]; };
    const dimTo = DARK[layerOf(Math.max(0, here))] * (1 - 0.75 * k); dim = dim == null || still ? dimTo : dim + (dimTo - dim) * Math.min(1, dt * 1.5); dark.style.opacity = dim.toFixed(3);
    const lead = crew.reduce((s, f) => s + f.wx, 0) / crew.length, [lx, ly] = seenAt([lead + crew[0].face * 60, crew[0].wy - 90, -70]); dark.style.transform = `translate(${lx}px,${ly}px) translate(-50%,-50%) scale(${(near * (1 + 1.4 * k)).toFixed(3)})`;
    if (said && clock > said.until) S.hush();
    if (said) { const q = said.who, [x, y] = seenAt(q.op || q.foe ? [q.wx, q.wy - 176, q.deep] : [q.x, q.y, q.z]).map(Number), bw = bubble.offsetWidth / 2 + 8, bh = bubble.offsetHeight + 46; bubble.style.visibility = k > 0.15 ? 'hidden' : 'visible'; bubble.style.transform = `translate(${clamp(x, bw, w - bw).toFixed(1)}px,${Math.max(bh, y).toFixed(1)}px) translate(-50%,-100%)`; }
    shots = shots.filter((b) => clock - b.t < 0.13); let out = shots.map((b) => { const p = seenAt(b.p), q = seenAt(b.q); if (b.zap) { const m = [(+p[0] + +q[0]) / 2, (+p[1] + +q[1]) / 2]; return `<path d="M${p.join(' ')}L${m[0] - 5} ${m[1] + 9}L${m[0] + 6} ${m[1] - 8}L${q.join(' ')}" stroke="#9ff6ff" stroke-width="3.5" fill="none"/>`; } return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${q[0]}" cy="${q[1]}" r="8" fill="#ffcf5a"/><circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#fff"/>`; }).join('');
    for (const f of crew) { const wet = row(Math.max(0, Math.round(f.wy / ST))).water; if (!wet || f.climb || k > 0.3) continue; const [x, y] = seenAt([f.wx, f.wy - wet, f.deep]).map(Number), r = (26 + (f.run ? 8 * Math.sin(clock * 14 + f.deep) : 0)) * K; out += `<ellipse cx="${x}" cy="${y}" rx="${(r * 1.5).toFixed(1)}" ry="${(r * 0.32).toFixed(1)}" fill="none" stroke="#d8fff0" stroke-width="2" opacity=".45"/>`; }
    if (out !== fx.last) { fx.last = out; fx.innerHTML = out; }
  }
  function step(dt) {
    clock += dt; bodies(dt);
    for (const u of [...waits]) if (u.test ? u.test() : u.at <= clock) { waits.splice(waits.indexOf(u), 1); u.ok(); }
    const mid = crew.reduce((s, f) => s + f.wx, 0) / crew.length, low = crew.reduce((s, f) => s + f.wy, 0) / crew.length, x = focus ?? mid + crew[0].face * (box.clientWidth < 600 ? 34 : 80), q = 1 - Math.exp(-dt * 4);
    cx += (x - cx) * q; cy += (low - cy) * q; if (wide !== wideTo) wide = wideTo > wide ? Math.min(1, wide + dt) : Math.max(0, wide - dt);
    draw(dt);
  }
  let was = 0; const frame = (ms) => { if (!live) return; requestAnimationFrame(frame); if (document.hidden) return; const real = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; drawn += 1; for (let i = 0; i < speed; i++) step(still ? real * 1.6 : real); };
  requestAnimationFrame(frame); return S;
}
