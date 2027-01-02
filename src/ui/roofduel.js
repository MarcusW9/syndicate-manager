// The one against one on a roof, watched side on (2026-12-23; the owner, of the 1v1 mockup: "The one on one can be that other screen u had
// that was cool"; docs/mockups/2026-12-22-rooftop/). Two small full-body runners, a health bar each, their tongs watching from the wall.
// core/roofduel.js settled every roll at the answer and core/feuds.js kept it on the message (payload.duel); this turns each beat into
// movement on one scene clock (pause, Faster, slow motion and the stop on a hit bend that clock and nothing else). It never draws a number
// of its own, and leaving early changes nothing. Bodies: ui/roofrig.js. Words: data/feuds.js FEUD_TEXT.watch.
//
// Three against three (2027-01-02; core/roofteam.js, docs/mockups/2027-01-01-rooftop-3v3-side/) is played here too, by the same moves: more runners,
// two things at once, each turned to whoever they are fighting (`foe`), and two moves of their own (BEAT.together, BEAT.step).
//
// It stands outside the page's own markup (on document.body), so a redraw underneath can't touch it.

import { FEUD_TEXT, fill } from '../data/feuds.js';
import { hash, makeRng } from '../core/rng.js';
import { rollLook, HAS_LOOKS } from '../core/looks.js';
import { figure } from './figure.js';
import { wornOf } from './fightkit.js';
import { gearArt, lightOf, portrait } from './art.js';
import { RoofFighter } from './roofrig.js';
import { playSound, loadSounds } from './sound.js';
import { holdScene } from './music.js';
import { esc } from './shared.js';
import { keyBtn } from './keybtn.js';

let PICS = {};
try { PICS = import.meta.glob('./art/roof/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }

const W0 = 1600, H0 = 900; let LO = 450, HI = 1150; // the roof's own units, and how far along it they may stand (more of it for six, `size`)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const lerp = (a, b, t) => a + (b - a) * t;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => t * t * (3 - 2 * t), lin: (t) => t, in: (t) => t * t };
const GONE = Symbol('gone');
const T = FEUD_TEXT.watch;

/** The game's drawing of what someone holds (their own item when it is still the same kind), without its frame. */
export function heldArt(held, op, item) {
  if (held === 'fists' || held === 'nunchaku') return '';
  const it = item?.type === held && item.look ? item : { type: held, tier: 'standard', ...(HAS_LOOKS[held] ? { look: rollLook({ seed: 0 }, `${op.id}|roof`, 'standard', held) } : {}) };
  const s = gearArt(it, { carrier: op, bare: true, detail: false }) ?? '';
  return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
}

const bar = (i, op, name, d) => `<div class="rd-side ${i ? 'is-theirs' : ''}" data-side="${i}"><span class="rd-face">${portrait(op, { size: 46 })}</span>
  <div><div class="rd-name"><span>${esc(name)}</span><em>${d.start[i]}</em></div><div class="rd-bar"><s></s><i></i></div></div></div>`;

/** Three a side: a small portrait each, over its own health bar. */
const chip = (op, name, n) => `<div class="rd-chip" data-side="${n}"><span class="rd-face">${portrait(op, { size: 46 })}</span><div class="rd-bar"><s></s><i></i></div><span class="rd-nick">${esc(name.length > 6 ? name.split(' ')[0] : name)}</span></div>`;

/** The screen's markup: d is payload.duel; ops and names ours first, then theirs; result { won, text }. */
export function roofDuelHtml({ duel: d, ops, names, result }) {
  const team = ops.length > 2, half = ops.length / 2, each = (fn) => ops.map((_, n) => fn(n)).join('');
  const row = (label, k) => `<tr><td>${d[k][0]}</td><th scope="row">${esc(label)}</th><td>${d[k][1]}</td></tr>`;
  return `<div class="rd ${team ? 'is-team' : ''}" role="dialog" aria-modal="true" aria-label="${esc(team ? FEUD_TEXT.team.label : fill(T.label, { runner: names[0], rival: names[1] }))}">
    <div class="rd-stage"><div class="rd-back" aria-hidden="true"></div><div class="rd-figs" aria-hidden="true"><i class="rd-light"></i>${each(() => '<i class="rd-shade"></i>')}${each((n) => `<i class="rd-ring ${n < half ? '' : 'is-theirs'}"></i>`)}${each(() => '<div class="rd-fig"></div>')}</div><canvas class="rd-front" aria-hidden="true"></canvas>
      <div class="rd-hud">${team ? `<div class="rd-team">${ops.slice(0, half).map((op, n) => chip(op, names[n], n)).join('')}</div><div class="rd-team is-theirs">${ops.slice(half).map((op, n) => chip(op, names[n + half], n + half)).join('')}</div>` : `${bar(0, ops[0], names[0], d)}${bar(1, ops[1], names[1], d)}`}</div>
      <div class="rd-shout" aria-hidden="true"></div>
      <div class="rd-end" hidden><h2>${esc(result.won ? T.ours : T.theirs)}</h2><p>${esc(result.text)}</p>
        <table><tbody>${team ? row(FEUD_TEXT.team.standing, 'up') : ''}${row(T.damage, 'dealt')}${row(T.landed, 'landed')}</tbody></table>
        <div class="rd-row">${keyBtn(T.done, 'data-rd="done"')}<button class="btn" data-rd="again">${esc(T.again)}</button></div></div></div>
    <p class="rd-line" aria-live="polite"></p>
    <div class="rd-row rd-ctl"><button class="btn" data-rd="pause">${esc(T.pause)}</button><button class="btn" data-rd="fast" aria-pressed="false">${esc(T.fast)}</button><button class="btn" data-rd="skip">${esc(T.skip)}</button></div></div>`;
}

const TUCK = { legN: 98, legNk: 128, legF: 86, legFk: 120, rr: 26, armN: 60, armNe: 100, armF: 60, armFe: 100, gx: 10, gy: 22, ga: 40, head: 14 };
const SWINGS = {
  rods: [
    [[0, { armN: 168, armNe: 42, rr: -8, legN: 34, legNk: 40, armF: 40, armFe: 60 }, 900], [0.11, { armN: 72, armNe: 6, rr: 17, legN: 52, legNk: 46, legF: -38, legFk: 8, armF: -30, armFe: 50 }, 1500]],
    [[0, { armN: -24, armNe: 30, rr: 16, legN: 46, legNk: 50 }, 900], [0.11, { armN: 112, armNe: 12, rr: 0, legN: 50, legNk: 34, legF: -34, legFk: 10, armF: -20, armFe: 70 }, 1500]],
    [[0, { armN: 104, armNe: 128, rr: 12, armF: 70, armFe: 90 }, 900], [0.1, { armN: 90, armNe: 0, rr: 13, legN: 56, legNk: 54, legF: -40, legFk: 6, armF: -40, armFe: 40 }, 1600]],
  ],
  fists: [
    [[0, { armN: 20, armNe: 120, rr: -4 }, 1100], [0.09, { armN: 88, armNe: 2, rr: 16, legN: 54, legNk: 50, legF: -38, legFk: 6, armF: 50, armFe: 100 }, 1900]],
    [[0, { armF: 10, armFe: 120, rr: -8, armN: 60, armNe: 100 }, 1100], [0.1, { armF: 92, armFe: 0, rr: 22, legN: 58, legNk: 54, legF: -42, legFk: 4, armN: 40, armNe: 110 }, 1900]],
    [[0, { armN: -30, armNe: 60, rr: 20, legN: 56, legNk: 74 }, 1000], [0.12, { armN: 136, armNe: 50, rr: -10, legN: 36, legNk: 16, legF: -24, legFk: 6, armF: 20, armFe: 90 }, 1800]],
  ],
};
const KICK = [[0, { legN: 78, legNk: 118, rr: -8, legF: -4, legFk: 16 }, 1100], [0.12, { legN: 96, legNk: 2, ftN: -72, rr: -28, legF: -6, legFk: 14, armN: -30, armNe: 60, armF: 40, armFe: 70, head: 16 }, 1700]];
const STEADY = { rr: 9, legN: 42, legNk: 36, legF: -36, legFk: 10, head: 3 };
const KNEEL = { legN: 88, legNk: 92, legF: -8, legFk: 84, rr: 26, head: 24, gx: 16, gy: 34, ga: 58, armN: 30, armNe: 30, armF: 14, armFe: 24 }; // pinned: down on one knee for the turn they lose
const SKID = { rr: 30, legN: 74, legNk: 58, legF: -52, legFk: 10, armN: 100, armNe: 40, armF: -50, armFe: 20, head: -14 }; // knocked back, on their feet
const COLD = 'saturate(.4) brightness(1.2) sepia(.3) hue-rotate(160deg)', FROZEN = 'grayscale(1) brightness(1.5) sepia(.35) hue-rotate(160deg) drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff)', ICE = '#8fe3ff';
const LYING = { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 };
const SHOT = { shotgun: 'shotgun', rifle: 'sniper', assault: 'assault', pistol: 'pistol', liner: 'beam', bow: 'bowLoose' };

/**
 * Play it over everything. o: { duel, ops (ours, then theirs: one each, or three each), names, items (item|null for each), crowd: [[ops], [ops]], result: { won, text } }.
 * Resolves when the player leaves. Does nothing where there is no page to stand on (the tests).
 */
export function playRoofDuel(o) {
  if (typeof document === 'undefined' || !document.body?.appendChild || typeof requestAnimationFrame !== 'function') return Promise.resolve();
  const d = o.duel; const box = document.createElement('div'); box.innerHTML = roofDuelHtml(o);
  const root = document.body.appendChild(box.firstElementChild); const $ = (q) => root.querySelector(q);
  const stage = $('.rd-stage'), back = $('.rd-back'), front = $('.rd-front').getContext('2d'), layer = $('.rd-figs'); const shades = root.querySelectorAll('.rd-shade'), rings = root.querySelectorAll('.rd-ring'), flash = $('.rd-light');
  const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const rng = makeRng(hash(JSON.stringify(d.beats))); // picture only, and the same each time it is watched
  const rnd = (a = 1, b = 0) => b + rng() * (a - b); const any = (list) => list[Math.floor(rng() * list.length)];
  const lights = o.ops.map(lightOf); const own = ['#3de8d8', '#ff5f7f'];
  const team = o.ops.length > 2, half = o.ops.length / 2;
  const F = o.ops.map((op, n) => { const f = new RoofFighter(root.querySelectorAll('.rd-fig')[n], figure(op, { id: `rd${n}`, build: 'sd', style: 'cool', worn: wornOf(op, { kit: true, drone: false }) }), d.held[n], heldArt(d.held[n], op, o.items?.[n])); f.n = n; f.i = n < half ? 0 : 1; return f; }); // n: which of them; i: which side
  const facing = () => F.forEach((f) => { f.foe = F[(f.n + half) % F.length]; }); facing(); // whoever they are fighting now
  const other = (f) => f.foe, mates = (f) => F.filter((g) => g.i === f.i && g !== f), nm = (f) => o.names[f.n];
  const beats = team ? d.beats : d.beats.map((b) => { const by = b.by === 'us' ? 0 : 1; return { ...b, by, on: 1 - by, left: b.hp[1 - by] }; }); // both kinds of fight, told the same way
  const wasFocus = document.activeElement;
  loadSounds(); holdScene('fight'); // the fight's music while it is on screen
  let live = true, leave; const left = new Promise((ok) => { leave = ok; });

  // ---- the backdrop, and the two tongs along the wall, each drawn once in two poses
  // All of it is moved, never repainted (a canvas the size of the screen, redrawn every frame, cost a slow phone three quarters of its time).
  const load = (src) => { const im = new Image(); im.src = src; return im; };
  const [far, near] = ['far', 'near'].map((n) => { const src = PICS[`./art/roof/roof-${n}.webp`], im = src ? load(src) : document.createElement('i'); im.className = `rd-pic is-${n}`; im.alt = ''; back.append(im); return im; });
  const drawnAs = (f, css) => { f.el.firstElementChild.style.filter = css; };
  const wall = document.createElement('div'); wall.className = 'rd-pic rd-wall'; back.append(wall);
  const crowd = o.crowd.flatMap((ops, side) => ops.slice(0, 4).map((op, i) => {
    const el = document.createElement('div'); el.innerHTML = figure(op, { id: `rdc${side}${i}`, build: 'sd', style: 'cool', worn: wornOf(op) }); const svg = el.firstElementChild;
    const hide = side ? '.rf,.sb' : '.rb,.sf'; svg.querySelectorAll(`${hide},.pf-blanket,.pf-shadow,.pf-face-shut`).forEach((n) => n.remove());
    const take = (pose) => {
      svg.querySelectorAll('[data-j]').forEach((g) => g.setAttribute('transform', `translate(${g.dataset.at ?? '0,0'}) rotate(${pose[g.dataset.j] ?? 0})`));
      for (const [k, v] of [['width', 270], ['height', 375], ['viewBox', '-90 -230 180 250'], ['xmlns', 'http://www.w3.org/2000/svg']]) svg.setAttribute(k, v);
      const cv = document.createElement('canvas'); cv.width = 270; cv.height = 375; const im = load(`data:image/svg+xml,${encodeURIComponent(svg.outerHTML)}`);
      im.onload = () => cv.getContext('2d').drawImage(im, 0, 0, 270, 375);
      return cv;
    };
    const rest = i % 3 === 1 ? { armN: -58, armNe: -112, armF: -50, armFe: -116, legN: -7, legF: 7 } : { armN: 6, armNe: -18, armF: -8, armFe: -24, legN: -6, legF: 6, head: -3 };
    const who = document.createElement('div'); who.className = 'rd-who'; const x = side ? [948, 1024, 1092, 1160][i] : [668, 588, 524, 452][i], y = 596 + (i % 2) * 9;
    who.append(take(rest), take({ armN: -158, armNe: -24, armF: -140, armFe: -30, legN: -8, legF: 8, head: -8 })); who.style.left = `${x}px`; who.style.top = `${y}px`; who.classList.toggle('is-left', !!side); wall.append(who);
    return { el: who, side, joy: 0, p: rnd(6) };
  }));

  // ---- the scene clock
  let now = 0, user = 1, slow = 1, stop = 0, paused = false, run = 0, waits = [], tweens = [];
  const wait = (s) => { const id = run; return new Promise((ok, no) => waits.push({ at: now + s, ok, no, id })); };
  const tween = (dur, fn, e = 'out') => new Promise((ok, no) => tweens.push({ t0: now, dur, fn, e: EASE[e], ok, no }));
  const cut = () => { run += 1; const w = [...waits, ...tweens]; waits = []; tweens = []; w.forEach((x) => x.no(GONE)); };
  const go = (p) => { p.catch((e) => { if (e !== GONE) throw e; }); return p; };

  // ---- the camera
  const cam = { x: 800, y: 560, z: 0.6, sx: 0, sy: 0, kick: 0, push: 0, on: null }; let W = 1, H = 1, D = 1;
  const aimTeam = (k) => { // whoever is doing something, or else everyone still up
    const busy = F.filter((f) => f.busy && !f.out), set = busy.length ? busy : F.filter((f) => !f.out); if (!set.length) return;
    const xs = set.map((f) => f.x), lo = Math.min(...xs), hi = Math.max(...xs), mid = (lo + hi) / 2, midY = set.reduce((n, f) => n + f.y, 0) / set.length;
    const z = clamp(W / (Math.max(330, hi - lo) + 330), Math.max(W / W0, H / H0), Math.max(H / 450, W / W0)) * (1 + cam.push), tx = cam.on ? lerp(mid, cam.on.x - cam.on.face * 40, 0.75) : mid;
    cam.z = lerp(cam.z, z, k); const hx = W / cam.z / 2, hy = H / cam.z / 2;
    cam.x = clamp(lerp(cam.x, tx, k), hx, Math.max(hx, W0 - hx)); cam.y = clamp(lerp(cam.y, midY - 0.2 * H / z, k), hy, Math.max(hy, H0 - hy));
  };
  const aim = (k) => {
    if (team) return aimTeam(k);
    const [A, B] = F, dist = Math.abs(A.x - B.x), z = clamp(W / (dist + 330 + 130 * Math.max(A.cur.d, B.cur.d, 0)), Math.max(W / W0, H / H0), Math.max(H / 450, W / W0)) * (1 + cam.push);
    const mid = (A.x + B.x) / 2, tx = cam.on ? lerp(mid, cam.on.x - cam.on.face * 40, 0.75) : mid;
    cam.z = lerp(cam.z, z, k); const hx = W / cam.z / 2, hy = H / cam.z / 2;
    cam.x = clamp(lerp(cam.x, tx, k), hx, Math.max(hx, W0 - hx)); cam.y = clamp(lerp(cam.y, (A.y + B.y) / 2 - 0.2 * H / z, k), hy, Math.max(hy, H0 - hy)); return undefined;
  };
  const size = () => { const r = stage.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; [LO, HI] = !team ? [450, 1150] : W > H * 1.3 ? [390, 1210] : [470, 1130]; D = Math.min(1.5, devicePixelRatio || 1); front.canvas.width = Math.round(W * D); front.canvas.height = Math.round(H * D); aim(1); };
  const shake = (n) => { if (!calm) cam.kick = Math.max(cam.kick, n); };

  // ---- sparks, dust, light, words
  let bits = [], nums = [], light = 0, lightAt = [0, 0], glow = '#ffcf80';
  const bit = (b) => { if (bits.length < 260) bits.push({ t: 0, life: 0.4, vx: 0, vy: 0, g: 0, r: 3, ...b }); };
  const dust = (x, y, n = 6, k = 1) => { for (let i = 0; i < n; i++) bit({ kind: 'puff', x: x + rnd(12, -12), y: y + rnd(3, -3), vx: rnd(90, -90) * k, vy: rnd(-10, -46) * k, r: rnd(11, 5) * k, life: rnd(0.55, 0.3), c: '#b9b6d8' }); };
  const sparks = (p, dir, n, c, v = 420) => { for (let i = 0; i < n; i++) { const a = (dir > 0 ? 0 : Math.PI) + rnd(1.1, -1.1); bit({ kind: 'line', x: p[0], y: p[1], vx: Math.cos(a) * rnd(v, v * 0.3), vy: Math.sin(a) * rnd(v, v * 0.3) - 60, g: 900, life: rnd(0.36, 0.16), r: rnd(3.4, 1.6), c }); } };
  const burst = (p, r, c) => bit({ kind: 'star', x: p[0], y: p[1], r, c, life: 0.16, a: rnd(6) });
  const ring = (p, r, c, life = 0.4, flat = 0) => bit({ kind: 'ring', x: p[0], y: p[1], r, c, life, flat });
  const num = (f, text, big, c) => nums.push({ x: clamp(f.x + rnd(18, -18), cam.x - W / cam.z / 2 + 60, cam.x + W / cam.z / 2 - 60), y: f.y - (170 + f.air) * f.s, t: 0, text, big, c, lane: nums.length % 3 });
  const say = (t) => { $('.rd-line').textContent = t; };
  const line = ({ do: what, hit, with: w }, a, v) => say( // with the blow, never before it
    fill(any(FEUD_TEXT.team.watch[what] ?? T[what][hit ? 'hit' : 'miss']), { a: nm(a), b: nm(v), g: o.names[w] }));
  const shout = (t, f) => { const e = $('.rd-shout'); e.textContent = t; e.style.color = own[f.i]; e.classList.remove('is-on'); void e.offsetWidth; e.classList.add('is-on'); };
  const hear = (id, f) => { if (live) playSound(id, { pan: f ? clamp((f.x - 800) / 600, -0.6, 0.6) : 0, theirs: f?.i === 1, pace: user > 1 ? 'fast' : 'watch' }); };
  const health = (f, v) => { const s = $(`[data-side="${f.n}"]`), w = `${(100 * v) / d.max[f.n]}%`, low = v <= d.max[f.n] * 0.3, n = s.querySelector('em'); s.querySelector('i').style.width = w; s.querySelector('s').style.width = w; if (n) n.textContent = v; s.classList.toggle('is-low', low); s.classList.toggle('is-out', v <= 0); f.limp = low ? 1 : 0; };
  const bars = (hp) => F.forEach((f) => health(f, hp[f.n]));
  const cheer = (f, k = 0.7) => crowd.forEach((c) => { if (c.side === f.i && rng() < 0.75) c.joy = Math.max(c.joy, k + rnd(0.3)); });

  // ---- moves
  const gap = (f) => Math.abs(f.x - f.foe.x); const farOff = () => (W > H ? 390 : 285), widest = () => (W > H ? 560 : 330); // a tall phone sees less of the roof
  const toward = (f) => (other(f).x >= f.x ? 1 : -1);
  const move = (f, x, dur, { z = f.z, run: r = 0, e = 'out' } = {}) => { const x0 = f.x, z0 = f.z, x1 = clamp(x, LO, HI), z1 = clamp(z, 0.12, 0.92); f.run = r; f.back = (x1 - x0) * f.face < 0; return tween(dur, (t) => { f.x = lerp(x0, x1, t); f.z = lerp(z0, z1, t); }, e).then(() => { f.run = 0; }); };
  /** Come to `g` from the other one, moving them along when there is no roof left on that side. */
  const near2 = (f, g, dur, opt = {}) => {
    const v = other(f); let dir = toward(f), x = v.x - dir * g, z = v.z + 0.03 * (f.i ? -1 : 1); // with a teammate already on this side, they go round to the other
    const full = (dx) => mates(f).some((m) => !m.out && Math.abs(m.x - dx) < 70 && Math.abs(m.z - v.z) < 0.22); let round = false;
    if (full(x) && !full(v.x + dir * g) && v.x + dir * g > LO && v.x + dir * g < HI) { dir = -dir; x = v.x - dir * g; round = Math.sign(f.x - v.x) === dir; dur = Math.max(dur, 0.42); }
    if (x < LO || x > HI) { x = clamp(x, LO, HI); if (Math.abs(x - v.x) < g) go(move(v, x + dir * g, dur)); }
    const at = f.z; const p = move(f, x, dur, { z, run: 1, e: 'io', ...opt }); if (round) go(tween(dur, (t) => { f.z = clamp(lerp(at, z, t) + 0.34 * Math.sin(Math.PI * t) * (v.z > 0.5 ? -1 : 1), 0.06, 0.96); }, 'io').then(() => { f.z = clamp(z, 0.12, 0.92); })); return p;
  };
  const hop = (f, h, dur) => tween(dur, (t) => { f.air = h * 4 * t * (1 - t); }, 'lin').then(() => { f.air = 0; dust(f.x, f.y, 4, 0.6); });
  const flip = (f, dir, dur) => tween(dur, (t) => { f.spin = 360 * dir * t; }, 'io').then(() => { f.spin = 0; });
  const roll = (f, x, dur) => { f.act([[0, TUCK, 900], [dur * 0.82, {}, 400]], 0); f.whirl = 0; dust(f.x, f.y, 5); return Promise.all([move(f, x, dur, { e: 'io' }), flip(f, (x - f.x) * f.face > 0 ? 1 : -1, dur)]); };
  const swing = (f, n, hold = 0.12) => { f.whirl = 0; if (f.rods) f.nv += n === 1 ? 900 : -900; f.act((f.rods ? SWINGS.rods : SWINGS.fists)[n], hold); hear('swing', f); };
  const butt = (f) => f.act([[0, { ga: -64, gx: -2, gy: 6, rr: -12 }, 800], [0.15, { ga: -84, gx: 34, gy: 4, rr: 24, legN: 56, legNk: 44, legF: -44, legFk: 4 }, 1700]], 0.12); // the butt of whatever they hold
  const body = (f, h = 92) => [f.x - f.face * 4, f.y - (h + f.air) * f.s];

  // ---- abilities (2026-12-31): what a hit leaves on them until the turn they lose, or until the chill wears off
  /** 'cold' (slow and pale, breath showing), 'frozen' (stopped dead, white-edged) or null. */
  const chill = (f, to) => { if (f.ice === to) return; f.ice = to; f.rate = to === 'cold' ? 0.45 : to ? 0 : 1; f.puff = 0; drawnAs(f, to === 'cold' ? COLD : to ? FROZEN : ''); };
  const thaw = (f) => { if (f.ice !== 'frozen') return chill(f, null); chill(f, null); f.clip = null; f.pose(null); const p = body(f, 70); for (const s of [-1, 1]) sparks(p, s, 14, '#dff7ff', 420); burst(p, 60, '#e9fbff'); ring(p, 100, ICE, 0.35); shake(5); hear('crack', f); return null; };
  const calmDown = () => { F.forEach((f) => { if (f.out && team) return; chill(f, null); f.pose(null); f.el.style.opacity = ''; }); layer.querySelectorAll('.rd-ghost').forEach((g) => g.remove()); };
  /** What the hit did besides, and the word for it. */
  function mark(v, b, by, dir) {
    if (b.ice) { ring(body(v), 70, ICE, 0.4); sparks(body(v), dir, 12, '#dff7ff', 300); }
    if (b.ice === 'chill') { chill(v, 'cold'); shout(T.chilled, by); hear('frost', v); }
    if (b.ice === 'freeze') { shout(T.frozen, by); hear('freeze', v); v.act([[0, { rr: -22, armF: -50, gx: 20, gy: 2, ga: -34, legN: 48, head: -16 }, 1400]], 9); chill(v, null); drawnAs(v, COLD); go(wait(0.12).then(() => { chill(v, 'frozen'); ring(body(v), 110, '#fff', 0.35); })); }
    if (b.pin) { shout(T.pinned, by); hear('pin', v); go(wait(0.16).then(() => { v.clip = null; v.pose(KNEEL, 420); dust(v.x, v.y, 7); ring([v.x, v.y], 66, own[by.i], 0.6, 0.32); })); }
    if (b.knock) { // they keep their feet, and slide until there is a roof's width between them
      shout(T.knocked, by); hear('knock', v); v.clip = null; v.pose(SKID, 900); const far = Math.max(190, farOff() + 30 - gap(v)), to = clamp(v.x + dir * far, LO, HI), short = far - Math.abs(to - v.x);
      for (const d of [-7, 7]) bit({ kind: 'scuff', x: v.x, y: v.y + d, f: v, d, life: 2 });
      go(move(v, to, 0.62)); if (short > 40) go(move(by, by.x - dir * short, 0.5, { run: 0.5 })); for (let i = 0; i < 9; i++) go(wait(i * 0.06).then(() => dust(v.x - dir * 20, v.y, 4, 1)));
    }
  }
  /** How long to leave a hit before the next thing: an ability needs the time to be read. */
  const rest = (b, s) => wait(b.knock || b.ice || b.pin ? 0.85 : s);

  /** A blow lands: the beat's own numbers, once. */
  function hurt(v, b, { push = 24, high = false } = {}) {
    const by = other(v), dir = by.x < v.x ? 1 : -1, heavy = b.strong || b.dose; health(v, b.left); line(b, by, v);
    const p = body(v, high ? 130 : 88); p[0] -= dir * 16;
    num(v, `-${b.hit}`, heavy, heavy ? '#ffd23f' : '#fff'); burst(p, heavy ? 58 : 34, heavy ? '#ffd23f' : '#fff'); sparks(p, dir, heavy ? 16 : 8, heavy ? '#ffb03a' : '#fff3d0'); if (heavy) ring(p, 90, '#fff', 0.28);
    if (b.do === 'answer') shout(T.answer_, by); else if (b.dose) shout(T.dose, by); else if (b.do === 'together') shout(FEUD_TEXT.team.together, by); else if (b.do === 'step') shout(FEUD_TEXT.team.step, v); else if (b.strong) shout(T.strong, by);
    hear(heavy ? 'crit' : v.i ? 'hitThem' : 'hitUs', v); stop = Math.max(stop, calm ? 0 : heavy ? 0.1 : 0.045); shake(heavy ? 13 : 6); cheer(by, heavy ? 0.9 : 0.4); v.whirl = 0; v.pose(null);
    if (b.left <= 0) return ko(v, dir);
    v.act([[0, { rr: heavy ? -31 : -19, head: -26, armN: 20, armNe: 40, armF: -30, armFe: 40, legN: 30, legNk: 14, legF: -34, legFk: 34, gx: 5, gy: 18, ga: 30 }, 1500], [heavy ? 0.24 : 0.12, { rr: 13, head: 9 }, 300]], 0.1);
    if (b.pin || b.knock || b.ice) { mark(v, b, by, dir); if (b.knock) return null; }
    go(move(v, v.x + dir * push, heavy ? 0.42 : 0.22)); if (heavy) for (let i = 1; i < 5; i++) go(wait(i * 0.06).then(() => dust(v.x, v.y, 2, 0.8)));
    return null;
  }
  const block = (v, b, push = 14) => { line(b, other(v), v); const dir = other(v).x < v.x ? 1 : -1, p = [v.x - dir * 34, v.y - 92 * v.s]; v.act(v.hold ? [[0, { ga: -72, gx: 24, gy: 12, rr: -6, legF: -34 }, 1700]] : [[0, { armN: 100, armNe: 66, armF: 96, armFe: 60, rr: -8 }, 1700]], 0.16); sparks(p, -dir, 9, '#ffe08a', 500); burst(p, 22, '#ffe9b8'); hear('crack', v); shake(3); go(move(v, v.x + dir * push, 0.16)); num(v, T.missed, false, '#aab4d4'); };
  const dodge = (v, dur = 0.46) => {
    v.whirl = 0; num(v, T.missed, false, '#aab4d4'); const room = v.x + v.face * (gap(v) > farOff() * 0.9 ? 90 : -60), k = Math.floor(rnd(3));
    if (k === 0) return roll(v, room, dur);
    if (k === 1) { v.act([[0, { ...TUCK, rr: 10 }, 900], [dur * 0.8, {}, 400]], 0); return Promise.all([hop(v, 110, dur), flip(v, 1, dur), move(v, room, dur, { e: 'io' })]); }
    v.act([[0, { rr: 58, head: -34, legN: 74, legNk: 96, legF: -44, legFk: 24, armN: -40, armF: -60, armNe: 10, armFe: 10, gy: 26 }, 1100]], dur * 0.75);
    for (let i = 0; i < 5; i++) go(wait(i * 0.05).then(() => bit({ kind: 'streak', x: v.x, y: v.y - rnd(110, 30), r: rnd(110, 60), dir: v.face, life: 0.2, c: lights[v.n] })));
    return move(v, room, dur * 0.8);
  };
  /** A shot leaves: its light, its smoke and its kick, by what fired it. */
  function fire(a, big) {
    const p = a.at(a.muz), dir = a.face, a0 = ((a.cur.ga + a.cur.rr) * Math.PI) / 180, kind = a.held; const beam = kind === 'liner', arrow = kind === 'bow'; const n = kind === 'shotgun' ? 9 : 1;
    if (!arrow) { light = 1; lightAt = [p[0], a.y]; glow = beam ? '#ff5f7f' : '#ffc46b'; if (!beam) { bit({ kind: 'cone', x: p[0], y: p[1], dir, a: a0, life: 0.13, r: kind === 'shotgun' ? clamp(gap(a) - 70, 46, 150) : 54, w: kind === 'shotgun' ? 0.36 : 0.2 }); burst(p, big ? 46 : 26, '#fff2b0'); } }
    if (beam) bit({ kind: 'beam', x: p[0], y: p[1], len: gap(a) - 40, dir, life: 0.2, c: '#ff5f7f' });
    else for (let i = 0; i < n; i++) { const ang = a0 + (i - (n - 1) / 2) * 0.045, v = rnd(2700, 2200); bit({ kind: 'line', x: p[0], y: p[1], vx: Math.cos(ang) * v * dir, vy: Math.sin(ang) * v, life: 0.17, r: arrow ? 4 : 2.6, c: arrow ? '#ffe9b8' : '#ffe08a' }); }
    if (!beam && !arrow) for (let i = 0; i < 4; i++) bit({ kind: 'puff', x: p[0] + dir * i * 9, y: p[1], vx: dir * rnd(150, 30), vy: rnd(-20, -60), r: rnd(16, 8), life: rnd(0.8, 0.45), c: '#cfcbe6' });
    const k = kind === 'shotgun' ? 1 : kind === 'rifle' ? 0.8 : arrow || beam ? 0.15 : 0.4; a.vel.gx -= 420 * k; a.vel.ga -= 900 * k; a.vel.rr -= 260 * k; shake(9 * k);
    if (a.port && !beam) { const q = a.at(a.port); bit({ kind: 'shell', x: q[0], y: q[1], vx: -dir * rnd(150, 70), vy: -330, g: 1100, life: 1.5, r: kind === 'shotgun' ? 4 : 2.5, c: kind === 'shotgun' ? '#e8483f' : '#e9b949', floor: a.y + 4, sp: rnd(20, -20) }); }
  }

  const BEAT = {
    async shot(b, a, v) {
      if (team && Math.abs(a.z - v.z) > 0.08) { const z0 = a.z; go(tween(0.34, (t) => { a.z = lerp(z0, v.z, t); }, 'io')); } // on the same line as whoever they shoot at
      const long = !v.close || b.far; // up close they fire from the hip
      if (long && gap(a) < farOff() * 0.85) await near2(a, farOff(), 0.34, { run: 0.8 }); else if (!long && gap(a) > 170) await near2(a, 140, 0.2);
     
      const [gx, gy, ga] = a.hold.aim; a.pose({ ...STEADY, gx: long ? gx : Math.min(gx, 12), gy: long ? gy : gy + 9, ga }, 420); if (a.bow) { hear('bowDraw', a); a.act([[0, { pull: 1 }, 260]], 0.5); }
      if (v.close && long) { v.whirl = 900; go(near2(v, Math.max(farOff() * 0.72, gap(a) - 110), 0.44, { e: 'in' })); } else if (long) go(move(v, v.x, 0.4, { z: v.z + rnd(0.2, -0.2), run: 0.5 }));
      await wait(a.bow ? 0.5 : 0.38);
      let p = null; if (!b.hit) { line(b, a, v); p = dodge(v); go(p); await wait(0.09); }
      if (a.bow) a.clip = null;
      hear(SHOT[a.held], a); for (let i = 0; i < (a.held === 'assault' ? 3 : 1); i++) { if (i) await wait(0.075); fire(a, b.strong); }
      await wait(0.04); a.pose(null);
      if (b.hit) { const ends = hurt(v, b, { push: b.strong ? 110 : 40 }); if (ends) return ends; await rest(b, 0.3); } else await p;
      if (a.held === 'shotgun') { a.act([[0, { pump: 1, ga: -14, gy: 10 }, 1200], [0.13, { pump: 0, ga: -4 }, 1200]], 0.06); hear('tick', a); await wait(0.2); }
      return null;
    },
    async rush(b, a, v) {
      a.whirl = 1000; await near2(a, 190, clamp(gap(a) / 900, 0.2, 0.45));
      a.whirl = 0; a.act([[0, { legN: 60, legNk: 110, legF: 20, legFk: 90, rr: -6, armN: 130 }, 900], [0.16, { legN: 98, legNk: 2, ftN: -76, legF: 30, legFk: 116, rr: -34, armN: -20, armNe: 50, armF: 60, head: 20 }, 1500]], 0.12);
      go(hop(a, 64, 0.4)); const p = near2(a, 100, 0.32, { run: 0 }); go(p); await wait(0.26);
      if (b.hit) { const ends = hurt(v, b, { push: 60 }); if (ends) return ends; } else block(v, b, 40);
      await p; await rest(b, 0.18); if (gap(a) > 160 || gap(a) < 120) await near2(a, 134, 0.2); return null;
    },
    async swing(b, a, v) {
      if (gap(a) > 150) await near2(a, 126, 0.24);
      if (b.strong) { // up, and down hard
        a.whirl = 1300; if (gap(a) < 160) await move(a, a.x - a.face * 60, 0.16); a.act([[0, { legN: 76, legNk: 116, legF: 46, legFk: 100, rr: 20 }, 900]], 0.02); await wait(0.1); dust(a.x, a.y, 7);
        a.act([[0, { armN: 186, armNe: 30, armF: 160, armFe: 20, rr: -20, legN: 40, legNk: 100, legF: -20, legFk: 90, head: 8 }, 700], [0.33, { armN: 52, armNe: 0, armF: 40, armFe: 10, rr: 34, legN: 62, legNk: 70, legF: -40, legFk: 20 }, 1800]], 0.2);
        const j = hop(a, 128, 0.44); go(j); go(near2(a, 112, 0.42, { e: 'lin', run: 0 })); await wait(0.26); a.whirl = 0; a.nv = -1600; await wait(0.14);
        const ends = hurt(v, b, { push: v.close ? 60 : 230, high: true }); if (ends) return ends; await j; await rest(b, 0.24); return null;
      }
      const order = [0, 1, 2].sort(() => rng() - 0.5); const n = Math.floor(rnd(3)); // blows that are read before the one that counts
      for (let i = 0; i < n; i++) { swing(a, order[i]); go(near2(a, 122, 0.12, { run: 0 })); await wait(0.15); const p = [v.x - v.face * -30, v.y - 92 * v.s]; v.act(v.hold ? [[0, { ga: -72, gx: 24, gy: 12, rr: -6 }, 1700]] : [[0, { armN: 100, armNe: 66, armF: 96, armFe: 60, rr: -8 }, 1700]], 0.1); sparks(p, a.face, 5, '#ffe08a', 380); hear('crack', v); await wait(0.13); }
      if (rng() < 0.4) { a.act(KICK, 0.14); go(near2(a, 98, 0.14, { run: 0 })); hear('swing', a); await wait(0.16); } else { swing(a, order[2]); go(near2(a, 120, 0.12, { run: 0 })); await wait(0.15); }
      if (b.hit) { const ends = hurt(v, b, { push: 30, high: rng() < 0.5 }); if (ends) return ends; } else block(v, b, 24);
      await rest(b, 0.28); return null;
    },
    async counter(b, a, v) {
      if (gap(a) > 160) await near2(a, 128, 0.16);
      if (b.hit) shout(T.counter_, a);
            if (a.close) { go(flip(a, -1, 0.28)); swing(a, 1, 0.2); go(hop(a, 40, 0.28)); await wait(0.17); }
      else { butt(a); await wait(0.22); }
      if (b.hit) { const ends = hurt(v, b, { push: 50, high: true }); if (ends) return ends; } else block(v, b, 20);
      await wait(0.26); return null;
    },
    /** A turn gone: they are held where they are, and then they are not. */
    async lost(b, a) {
      if (team && b.why === 'pin') a.pose(KNEEL, 420); // someone else may have hit them up again
      say(fill(T.lost[b.why], { a: nm(a) })); await wait(b.why === 'knock' ? 0.45 : 0.95);
      if (b.why === 'ice') thaw(a); else { a.pose(null); dust(a.x, a.y, 3, 0.5); }
      await wait(0.45); return null;
    },
    /** Counter: the blow that misses (m, by v) and the answer to it (b, by a) are one movement, drawn by who does it (core/fightmap.js counterLook). */
    async answer(b, a, v, m) {
      const shot = m.do === 'shot', long = shot && (!a.close || m.far); a.whirl = 0;
      if (shot) {
        if (long && gap(a) < farOff() * 0.85) await near2(v, farOff(), 0.34, { run: 0.8 });
        const [gx, gy, ga] = v.hold.aim; v.pose({ ...STEADY, gx, gy, ga }, 420); if (v.bow) { hear('bowDraw', v); v.act([[0, { pull: 1 }, 260]], 0.6); } await wait(v.bow ? 0.55 : 0.45);
      } else { await near2(v, 170, clamp(gap(a) / 900, 0.16, 0.45)); v.whirl = 1000; await wait(0.12); }
      const from = shot ? v.at(v.muz) : null;
      const loose = () => { line(m, v, a); num(a, T.missed, false, '#aab4d4'); if (v.bow) v.clip = null; if (shot) { hear(SHOT[v.held], v); fire(v, false); } else swing(v, 0, 0.3); };
      const reply = async () => { v.pose(null); if (a.close) swing(a, 1, 0.2); else butt(a); await wait(0.13); return hurt(v, b, { push: 90, high: true }); };
      const ends = await ANSWER[b.look in ANSWER ? b.look : 'under']({ a, v, loose, reply, from }); if (ends) return ends;
      await wait(0.8); return null;
    },
    /** Between blows, now and then, they circle. */
    async circle() { const s = F[0].z > 0.5 ? -1 : 1; F[0].whirl = F[1].whirl = 760; go(move(F[0], F[0].x + F[0].face * 26, 0.7, { z: F[0].z + 0.26 * s, e: 'io', run: 0.4 })); await move(F[1], F[1].x + F[1].face * 26, 0.7, { z: F[1].z - 0.16 * s, e: 'io', run: 0.4 }); },
    // ---- three against three only
    /** Two of them on one: both come in together, from either side. */
    async together(b, a, v, g) {
      const s = a.x <= v.x ? -1 : 1, place = (f, k) => { const x = clamp(v.x + k * 150, LO, HI), x0 = f.x, z0 = f.z, pass = Math.sign(f.x - v.x) !== k; f.run = 1; if (f.rods) f.whirl = 1200; return tween(0.5, (t) => { f.x = lerp(x0, x, t); f.z = clamp(lerp(z0, v.z + 0.02, t) + (pass ? 0.3 * Math.sin(Math.PI * t) : 0), 0.06, 0.96); }, 'io').then(() => { f.run = 0; }); };
      if (v.x < LO + 150 || v.x > HI - 150) go(move(v, clamp(v.x, LO + 160, HI - 160), 0.45, { run: 0.6 }));
      go(place(g, -s)); await place(a, s); ring([v.x, v.y - 80], 90, own[a.i], 0.4); await wait(0.1);
      slow = calm ? 1 : 0.4; cam.push = 0.15; for (const f of [a, g]) { f.whirl = 0; go(hop(f, 54, 0.34)); go(move(f, v.x + Math.sign(f.x - v.x) * 92, 0.3)); f.act(f.close ? KICK : [[0, { ga: -64, gx: -2, gy: 6, rr: -12 }, 800], [0.15, { ga: -84, gx: 34, gy: 4, rr: 24 }, 1700]], 0.14); }
      await wait(0.2); slow = 1; cam.push = 0; const ends = hurt(v, b, { push: 0, high: true }); burst(body(v, 60), 70, '#fff'); if (ends) return ends;
      for (const f of [a, g]) go(move(f, f.x + Math.sign(f.x - v.x) * 46, 0.3)); await wait(0.5); return null;
    },
    /** A blow that would put a teammate out: v shoves g clear and takes it. */
    async step(b, a, v, g) {
      a.foe = g; g.foe = a; const dir = Math.sign(a.x - g.x) || 1, shot = !a.close;
      if (shot) { if (gap(a) < farOff() * 0.8) await near2(a, farOff(), 0.3, { run: 0.8 }); const [gx, gy, ga] = a.hold.aim; a.pose({ ...STEADY, gx, gy, ga }, 420); await wait(0.3); } else { await near2(a, 190, 0.34); a.whirl = 1200; }
      const room = Math.abs(clamp(g.x - dir * 120, LO, HI) - g.x), x = g.x + dir * (34 + (120 - room) * 0.6), z = g.z + 0.02; // at the roof's edge g can't give ground, so v stands further out v.whirl = 0; await move(v, x - dir * 90, 0.26, { z, run: 1, e: 'in' });
      v.act([[0, { rr: 24, armN: 92, armNe: 4, armF: 84, armFe: 4, gx: 30, legN: 56, legNk: 44, legF: -44 }, 1700]], 0.16); g.act([[0, { rr: -20, head: -14, legN: 34, legF: -40, legFk: 30 }, 1400]], 0.3); dust(g.x, g.y, 8);
      go(move(g, g.x - dir * 120, 0.36, { z: g.z > 0.5 ? g.z - 0.2 : g.z + 0.2 })); await move(v, x, 0.12, { z }); a.foe = v; v.foe = a; await wait(0.06);
      if (shot) { hear(SHOT[a.held], a); fire(a, true); await wait(0.04); a.pose(null); } else { go(near2(a, 104, 0.14, { run: 0 })); swing(a, 0, 0.2); await wait(0.14); }
      const ends = hurt(v, b, { push: 44 }); if (ends) return ends; await wait(0.7); return null;
    },
  };

  /** Counter's three looks: the rule is the same for all of them. */
  const ANSWER = {
    /** Quick on their feet: time slows, the shot goes over in a bright line, and they run in underneath. */
    async under({ a, loose, reply, from }) {
      loose(); slow = calm ? 1 : 0.2; cam.push = 0.22; if (from) bit({ kind: 'over', x: from[0], y: from[1] - 8, to: a.x - a.face * 260, life: 0.42 });
      a.whirl = 1200; a.act([[0, { rr: 62, head: -40, legN: 84, legNk: 104, legF: -46, legFk: 20, gy: 28 }, 1400]], 0.3); go(near2(a, 104, 0.4, { run: 0.9, e: 'lin' })); await wait(0.4);
      slow = 1; cam.push = 0; a.whirl = 0; return reply();
    },
    /** A tech, or someone wired: it goes through where they were, and they are already there. */
    async blink({ a, loose, reply }) {
      const x0 = a.x, g = a.el.cloneNode(true); g.classList.add('rd-ghost'); g.style.zIndex = 1; a.el.after(g); a.el.style.opacity = 0; go(tween(0.7, (t) => { g.style.opacity = 0.75 * (1 - t); }, 'lin').then(() => g.remove())); loose(); hear('shock', a);
      await wait(0.05); await near2(a, 108, 0.14, { e: 'lin', run: 0 }); const dir = a.x > x0 ? 1 : -1;
      for (let i = 0; i < 6; i++) bit({ kind: 'streak', x: a.x - dir * i * 14, y: a.y - 24 - i * 17, r: Math.max(60, Math.abs(a.x - x0) - 40), dir, life: 0.26, c: own[a.i] });
      a.el.style.opacity = ''; ring([a.x, a.y - 80], 80, own[a.i], 0.3); return reply();
    },
    /** A trained fighter: reads it, spins past and comes down on them. */
    async spin({ a, loose, reply }) {
      ring([a.x, a.y - 88], 86, own[a.i], 0.34); await wait(0.1); loose();
      go(flip(a, 1, 0.36)); go(hop(a, 74, 0.36)); await near2(a, 118, 0.38, { run: 0.6 }); go(hop(a, 34, 0.24)); return reply();
    },
  };

  const WON = (f) => (f.close ? { armN: 72, armNe: 74, armF: 70, armFe: 72, rr: 15, legN: 6, legNk: 4, legF: -5, legFk: 3, head: 10 } : { ga: -70, gx: 10, gy: 8, rr: -3, legN: 9, legNk: 4, legF: -9, legFk: 3, head: -6 });
  /** Where on the roof, front to back, someone falling to `x` has room: clear of anyone already lying there. */
  const room = (v, to) => { const x = clamp(to, LO, HI), down = F.filter((f) => f !== v && f.out && Math.abs(f.x - x) < 170), free = (z) => Math.min(1, ...down.map((f) => Math.abs(f.z - z))); return [v.z, 0.1, 0.3, 0.5, 0.7, 0.9].reduce((a, b) => (free(a) >= 0.26 || free(a) >= free(b) ? a : b)); };
  /** Out, with teammates still up: a shorter fall, and the fight goes on around them. */
  async function fall(v, dir) {
    const w = other(v); chill(v, null); v.clip = null; v.out = true; v.run = w.run = 0; v.whirl = w.whirl = 0; v.spin = w.spin = 0; w.pose(null); cam.push = 0.16; cam.on = v; slow = calm ? 1 : 0.5;
    v.pose({ ...LYING, rr: -70, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 90); go(move(v, v.x + dir * 130, 0.8, { z: room(v, v.x + dir * 130) })); const z0 = v.air;
    await tween(0.52, (t) => { v.air = z0 * (1 - t) + 92 * 4 * t * (1 - t); }, 'lin'); v.air = 0; slow = 1; shake(12); hear(v.i ? 'kill' : 'down', v); dust(v.x, v.y, 14, 1.3);
    v.pose(LYING, 240); await hop(v, 14, 0.2); v.el.classList.add('is-shut'); say(fill(T.ko, { b: nm(v) })); cheer(w, 1); ring([v.x - v.face * 60, v.y - 14], 100, '#6ff0dd', 0.9, 0.34); await wait(0.3);
    cam.push = 0; cam.on = null; await wait(0.45); return true;
  }
  /** Out: the dose takes them before the body is in danger. */
  async function ko(v, dir) {
    if (F.some((f) => f.i === v.i && f !== v && !f.out)) return fall(v, dir);
    cut(); calmDown(); const w = other(v); v.clip = null; v.out = true; v.run = w.run = 0; v.whirl = w.whirl = 0; v.spin = w.spin = 0; w.pose(null); cam.push = 0.3; cam.on = v; slow = calm ? 1 : 0.24; stage.classList.add('is-barred');
    v.pose({ ...LYING, rr: -70, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 90); go(move(v, v.x + dir * 210, 0.8, { z: room(v, v.x + dir * 210) })); const z0 = v.air, w0 = w.air;
    await tween(0.52, (t) => { v.air = z0 * (1 - t) + 92 * 4 * t * (1 - t); w.air = w0 * (1 - t); }, 'lin'); v.air = w.air = 0; slow = 1; shake(12); hear(v.i ? 'kill' : 'down', v); dust(v.x, v.y, 14, 1.3);
    v.pose(LYING, 240); await hop(v, 14, 0.2); v.el.classList.add('is-shut'); say(fill(T.ko, { b: nm(v) }));
    for (let i = 0; i < 3; i++) { ring([v.x - v.face * 60, v.y - 14], 100, '#6ff0dd', 0.9, 0.34); await wait(0.3); }
    cam.push = 0; cam.on = null; w.pose(WON(w), 120);
    cheer(w, 3);
    if (team) { for (const f of mates(w)) if (!f.out) { f.whirl = 0; f.run = 0; f.pose(WON(f), 120); } } else if (gap(w) > 260) await move(w, v.x + toward(v) * 230, 0.7, { run: 0.55, e: 'io' }); await wait(1.3); stage.classList.remove('is-barred'); return true;
  }

  function finish() { // the end card, however they got there
    cut(); calmDown(); slow = 1; paused = false; bars(d.hp); stage.classList.remove('is-barred'); cam.push = 0; cam.on = null;
    for (const f of F) f.air = f.spin = f.run = f.whirl = 0; // skipped in the middle of a jump or a fall: feet, or backs, on the roof
    for (const v of F.filter((f) => d.hp[f.n] <= 0)) { v.out = true; v.clip = null; v.pose(LYING, 240); v.el.classList.add('is-shut'); if (v.i === (d.won ? 1 : 0)) say(fill(T.ko, { b: nm(v) })); }
    if (team) for (const f of F) { f.busy = 0; if (!f.out) { f.z = clamp(f.z, 0.12, 0.92); f.pose(WON(f), 120); } }
    hear(d.won ? 'win' : 'lose'); root.classList.add('is-over'); $('.rd-end').hidden = false; $('[data-rd="done"]').focus({ preventScroll: true });
  }
  /** Six of them: two things may happen at once, unless one of them needs the eye to itself (`solo`), and nobody is in two at a time. */
  async function playTeam() {
    const running = new Set();
    for (let n = 0; n < beats.length; n++) {
      let b = beats[n], miss = null; if (beats[n + 1]?.do === 'answer') { miss = b; n += 1; b = beats[n]; }
      const a = F[b.by], v = F[b.on], g = b.with == null ? null : F[b.with], who = [a, v, g].filter(Boolean);
      if (b.solo) await Promise.all(running); else { while (running.size > 1) await Promise.race(running); await Promise.all(who.map((f) => f.job)); }
      a.foe = v; v.foe = a; if (b.do === 'together') g.foe = v; for (const f of F) if (f.ice === 'cold' && !b.cold?.includes(f.n)) chill(f, null);
      who.forEach((f) => { f.busy += 1; }); const job = BEAT[b.do](b, a, v, miss ?? g).then(() => { running.delete(job); who.forEach((f) => { f.busy -= 1; }); });
      go(job); running.add(job); who.forEach((f) => { f.job = job; }); await (b.solo ? job : wait(0.62));
    }
    await Promise.all(running);
  }
  async function play() {
    cut(); calmDown(); root.classList.remove('is-over'); $('.rd-end').hidden = true; $('.rd-shout').classList.remove('is-on'); bits = []; nums = []; clean = false; cam.on = null; cam.push = 0; slow = 1; stop = 0; paused = false; $('[data-rd="pause"]').textContent = T.pause;
    facing(); if (team) F.forEach((f) => { const k = f.n % half, x = k === 1 ? 50 : -k * 20; f.reset(f.i ? 1040 - x : 560 + x, [0.16, 0.5, 0.86][k], f.i ? -1 : 1); f.busy = 0; f.job = Promise.resolve(); }); else { F[0].reset(600, 0.55, 1); F[1].reset(1000, 0.5, -1); }
    F.forEach((f) => { f.whirl = 700; }); bars(d.start); say(T.start); aim(1);
    try {
      await wait(0.9);
      if (team) await playTeam();
      else for (let n = 0; n < beats.length; n++) {
        let b = beats[n], miss = null; F.forEach((f, i) => { if (f.ice === 'cold' && !(b.cold?.[i] || (n && beats[n - 1].cold?.[i] && b.ice === 'freeze'))) chill(f, null); });
        if (n && !['counter', 'answer', 'lost'].includes(b.do) && rng() < 0.3) await BEAT.circle();
        if (beats[n + 1]?.do === 'answer') { miss = b; n += 1; b = beats[n]; } // the miss and the answer to it are one movement
        const a = F[b.by]; if (await BEAT[b.do](b, a, other(a), miss)) break;
        if (gap(a) > widest()) await near2(a, farOff(), 0.3, { run: 0.8 }); else await wait(0.12);
      }
      finish();
    } catch (e) { if (e !== GONE) { finish(); throw e; } }
  }

  // ---- drawing
  const cast = (c) => { const z = cam.z * D; c.setTransform(z, 0, 0, z, (W / 2 + cam.sx) * D - cam.x * z, (H / 2 + cam.sy) * D - cam.y * z); };
  function drawBack(t) {
    const x0 = W / 2 + cam.sx, y0 = H / 2 + cam.sy, put = (el, x, y, k) => { el.style.transform = `translate(${(x0 + (x - cam.x) * cam.z).toFixed(1)}px,${(y0 + (y - cam.y) * cam.z).toFixed(1)}px) scale(${(cam.z * k).toFixed(4)})`; };
    put(far, (cam.x - 800) * 0.4 - 60, (cam.y - 560) * 0.3 - 30, 1.075); put(near, 0, 0, 1); put(wall, 0, 0, 1); put(layer, 0, 0, 1);
    for (const p of crowd) { const j = p.joy > 0, h = calm ? 0 : j ? Math.abs(Math.sin(t * 11 + p.p)) * 12 : Math.sin(t * 2 + p.p); p.el.style.transform = `translateY(${-h.toFixed(1)}px)`; p.el.classList.toggle('is-up', j); }
    flash.style.opacity = light > 0.02 ? light * 0.6 : 0; if (light > 0.02) { flash.style.color = glow; flash.style.transform = `translate(${lightAt[0]}px,${lightAt[1]}px)`; }
    F.forEach((f, i) => { const k = (1 - Math.min(0.6, f.air / 260)) * f.s, low = f.cur.d > 0.5; shades[i].style.transform = `translate(${f.x - (low ? f.face * 34 : 0)}px,${f.y + 2}px) scale(${k * (low ? 1.85 : 1)},${k})`; rings[i].style.transform = `translate(${f.x}px,${f.y + 2}px) scale(${f.s})`; rings[i].style.opacity = team && f.out ? 0 : ''; });
  }
  const trails = F.map(() => []);
  let clean = false;
  function drawFront(dt) {
    const c = front, empty = !bits.length && !nums.length && !F.some((f) => f.rods); if (empty && clean) return; clean = empty; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); cast(c); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const f of F) if (f.rods) { const tr = trails[f.n]; if (dt > 0) { tr.push({ a: f.at(f.tipL), b: f.at(f.midL), v: Math.abs(f.nv) }); if (tr.length > 9) tr.shift(); } for (let i = 1; i < tr.length; i++) { const p = tr[i - 1], q = tr[i]; if (q.v < 420) continue; c.globalAlpha = (i / tr.length) ** 2 * Math.min(0.75, q.v / 1700); c.fillStyle = q.v > 900 ? '#ffe9a8' : lights[f.n]; c.beginPath(); c.moveTo(...p.a); c.lineTo(...q.a); c.lineTo(...q.b); c.lineTo(...p.b); c.fill(); } c.globalAlpha = 1; }
    bits = bits.filter((b) => (b.t += dt) < b.life);
    for (const b of bits) {
      const k = b.t / b.life, q = 1 - k; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, q * 1.6); c.fillStyle = c.strokeStyle = b.c ?? '#fff';
      if (b.kind === 'puff') { b.vx *= Math.max(0, 1 - 3 * dt); c.globalAlpha = q * 0.4; c.beginPath(); c.arc(b.x, b.y, b.r * (1 + k * 1.3), 0, 7); c.fill(); }
      else if (b.kind === 'line') { c.lineWidth = b.r * q + 0.6; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.032, b.y - b.vy * 0.032); c.stroke(); }
      else if (b.kind === 'beam') { c.lineWidth = 9 * q; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + b.dir * b.len, b.y); c.stroke(); c.lineWidth = 3 * q; c.strokeStyle = '#fff'; c.stroke(); }
      else if (b.kind === 'star') { c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const a = b.a + (i * Math.PI) / 8, r = b.r * (0.5 + k * 0.8) * (i % 2 ? 0.34 : 1) * (i % 4 ? 0.8 : 1.15); c.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } c.fill(); }
      else if (b.kind === 'ring') { c.lineWidth = 7 * q + 1; c.beginPath(); c.ellipse(b.x, b.y, b.r * EASE.out(k), b.r * EASE.out(k) * (b.flat || 1), 0, 0, 7); c.stroke(); }
      else if (b.kind === 'cone') { c.save(); c.translate(b.x, b.y); c.scale(b.dir, 1); c.rotate(b.a); for (const [r, w, col] of [[1, 1, '#ff8a3a'], [0.72, 0.72, '#ffd25a'], [0.42, 0.5, '#fffbe0']]) { const x = b.r * r * Math.cos(b.w * w), y = b.r * r * Math.sin(b.w * w); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(x, -y); c.quadraticCurveTo(b.r * r * 1.15, 0, x, y); c.fill(); } c.restore(); }
      else if (b.kind === 'streak') { c.globalAlpha = q * 0.6; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.dir * b.r, b.y); c.stroke(); }
      else if (b.kind === 'scuff') { c.globalAlpha = Math.min(0.5, q); c.strokeStyle = '#0a0c28'; c.lineWidth = 7; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.f.x + b.d * 3, b.f.y + b.d); c.stroke(); }
      else if (b.kind === 'over') { const x = lerp(b.x, b.to, k), tail = b.to < b.x ? Math.min(b.x, x + 190) : Math.max(b.x, x - 190); c.globalAlpha = 0.9 * (1 - k * 0.5); c.strokeStyle = '#ffe08a'; c.lineWidth = 5; c.beginPath(); c.moveTo(tail, b.y); c.lineTo(x, b.y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      else if (b.kind === 'shell') { if (b.y > b.floor) { b.y = b.floor; b.vy *= -0.4; b.vx *= 0.5; } c.save(); c.translate(b.x, b.y); c.rotate(b.t * b.sp); c.fillRect(-b.r * 1.6, -b.r * 0.7, b.r * 3.2, b.r * 1.4); c.restore(); }
    }
    c.textAlign = 'center'; nums = nums.filter((n) => (n.t += dt) < 1.05);
    for (const n of nums) { const y = n.y - 46 * EASE.out(Math.min(1, n.t / 0.7)) - n.lane * 14; c.globalAlpha = Math.min(1, (1.05 - n.t) * 3.4); c.font = `700 ${n.big ? 56 : 36}px Rajdhani, 'Arial Narrow', sans-serif`; c.lineWidth = 8; c.strokeStyle = '#0a0c18'; c.strokeText(n.text, n.x, y); c.fillStyle = n.c; c.fillText(n.text, n.x, y); }
    c.globalAlpha = 1;
  }
  let last = performance.now();
  function frame(t) {
    if (!live) return;
    const real = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; let dt = paused ? 0 : real * user * slow; if (stop > 0 && !paused) { stop -= real; dt *= 0.06; }
    now += dt;
    for (const w of tweens.slice()) { const k = clamp((now - w.t0) / w.dur, 0, 1); w.fn(w.e(k)); if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.ok(); } }
    for (const w of waits.slice()) if (now >= w.at) { waits.splice(waits.indexOf(w), 1); w.ok(); }
    for (const f of F) { if (!f.out && !other(f).out && !f.spin && gap(f) > 20) f.face = toward(f); if (dt) f.update(dt * (f.rate ?? 1), now); if (f.ice === 'cold' && now > (f.puff ?? 0)) { f.puff = now + 0.34; bit({ kind: 'puff', x: f.x + f.face * 22, y: f.y - 142 * f.s, vx: f.face * 34, vy: -14, r: 8, life: 0.8, c: '#dff7ff' }); } f.place(); f.el.style.zIndex = team ? Math.round(f.y - (f.out ? 30 : 0)) : f.y > other(f).y ? 2 : 1; }
    if (team) for (const f of F) if (!f.out && !f.busy) for (const m of mates(f).concat(F.filter((x) => x.i !== f.i))) { const dx = f.x - m.x, dz = f.z - m.z; if (!m.out && Math.abs(dx) < 62 && Math.abs(dz) < 0.16) { f.x = clamp(f.x + (Math.sign(dx) || 1) * 70 * dt, LO, HI); f.z = clamp(f.z + (Math.sign(dz) || 1) * 0.3 * dt, 0.12, 0.92); } } // nobody stands inside anybody
    for (const p of crowd) p.joy -= dt;
    light *= Math.exp(-dt * 16); cam.kick *= Math.exp(-real * 12); cam.sx = cam.kick * Math.sin(t / 9); cam.sy = cam.kick * 0.7 * Math.cos(t / 7); aim(1 - Math.exp(-real * (team ? 3 : 5)));
    drawBack(now); drawFront(dt); requestAnimationFrame(frame);
  }

  // ---- controls
  const close = () => { if (!live) return; live = false; holdScene(null); cut(); window.removeEventListener('resize', size); document.removeEventListener('keydown', key, true); root.remove(); wasFocus?.focus?.({ preventScroll: true }); leave(); };
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (root.classList.contains('is-over')) close(); else finish(); return; }
    if (e.key !== 'Tab') return;
    const list = [...root.querySelectorAll('button')].filter((b) => b.offsetParent); const i = list.indexOf(document.activeElement); // focus stays on this screen
    e.preventDefault(); list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus();
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rd]'); if (!b) return;
    const what = b.dataset.rd;
    if (what === 'done') close();
    else if (what === 'skip') finish();
    else if (what === 'again') play();
    else if (what === 'pause') { paused = !paused; b.textContent = paused ? T.play : T.pause; }
    else if (what === 'fast') { user = user > 1 ? 1 : 2; b.textContent = user > 1 ? T.normal : T.fast; b.setAttribute('aria-pressed', String(user > 1)); }
  });
  window.addEventListener('resize', size); document.addEventListener('keydown', key, true);
  size(); $('[data-rd="skip"]').focus({ preventScroll: true }); requestAnimationFrame(frame); go(play());
  return left;
}
