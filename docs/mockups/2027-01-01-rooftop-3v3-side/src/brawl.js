// Three against three on a roof, side on: src/ui/roofduel.js (2026-12-31) opened up from two fighters to six. What is new is marked NEW; the
// moves, the abilities, the sparks and the camera's feel are the game's own. src/plan.js settled the fight; this only draws it.

import { FEUD_TEXT, fill } from '../../../../src/data/feuds.js';
import { hash, makeRng } from '../../../../src/core/rng.js';
import { rollLook, HAS_LOOKS } from '../../../../src/core/looks.js';
import { figure } from '../../../../src/ui/figure.js';
import { wornOf } from '../../../../src/ui/fightkit.js';
import { gearArt, lightOf, portrait } from '../../../../src/ui/art.js';
import { RoofFighter } from '../../../../src/ui/roofrig.js';
import { playSound } from '../../../../src/ui/sound.js';
import { esc } from '../../../../src/ui/shared.js';

const PICS = { './art/roof/roof-far.webp': 'roof-far.webp', './art/roof/roof-near.webp': 'roof-near.webp' };

const W0 = 1600, H0 = 900; let LO = 390, HI = 1210; // the roof's own units, and how far along it they may stand
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const lerp = (a, b, t) => a + (b - a) * t;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => t * t * (3 - 2 * t), lin: (t) => t, in: (t) => t * t };
const GONE = Symbol('gone');
const T = { ...FEUD_TEXT.watch, start: 'Knockout doses only, so nobody dies up here.', // NEW
  together: { hit: ['{a} and {g} hit {b} from both sides at once.'] }, step: { hit: ['{b} steps in front of {g} and takes the hit.'] } };

/** The game's drawing of what someone holds (their own item when it is still the same kind), without its frame. */
export function heldArt(held, op, item) {
  if (held === 'fists' || held === 'nunchaku') return '';
  const it = item?.type === held && item.look ? item : { type: held, tier: 'standard', ...(HAS_LOOKS[held] ? { look: rollLook({ seed: 0 }, `${op.id}|roof`, 'standard', held) } : {}) };
  const s = gearArt(it, { carrier: op, bare: true, detail: false }) ?? '';
  return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
}

/** NEW: three small portraits a side, each over its own health bar. */
const chip = (f, n) => `<div class="tr-chip" data-n="${n}"><span class="tr-face">${portrait(f.op, { size: 46 })}</span><span class="tr-bar"><s></s><i></i></span><span class="tr-name">${esc(f.short)}</span></div>`;
const html = (o) => `<div class="rd tr is-${o.fight.mode}" role="img" aria-label="Three runners against three, on a roof"><div class="rd-stage"><div class="rd-back"></div><div class="rd-figs"><i class="rd-light"></i>${o.cast.map(() => '<i class="rd-shade"></i>').join('')}${o.cast.map((f, n) => `<i class="rd-ring ${n > 2 ? 'is-theirs' : ''}"></i>`).join('')}${o.cast.map(() => '<div class="rd-fig"></div>').join('')}</div><canvas class="rd-front"></canvas>
  <div class="tr-hud"><div>${o.cast.slice(0, 3).map(chip).join('')}</div><div class="is-theirs">${o.cast.slice(3).map((f, i) => chip(f, i + 3)).join('')}</div></div><div class="rd-shout"></div><div class="tr-end" hidden></div></div><p class="rd-line" aria-live="polite"></p></div>`;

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

/** o: { fight (plan.js), cast: [fighters], crowd: [[ops], [ops]], into, done }. */
export function playBrawl(o) {
  const d = o.fight; const box = document.createElement('div'); box.innerHTML = html(o); o.into.replaceChildren(box.firstElementChild);
  const root = o.into.firstElementChild; const $ = (q) => root.querySelector(q);
  const stage = $('.rd-stage'), back = $('.rd-back'), front = $('.rd-front').getContext('2d'), layer = $('.rd-figs'); const shades = root.querySelectorAll('.rd-shade'), rings = root.querySelectorAll('.rd-ring'), flash = $('.rd-light');
  const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const rng = makeRng(hash(JSON.stringify(d.beats))); // picture only, and the same each time it is watched
  const rnd = (a = 1, b = 0) => b + rng() * (a - b); const any = (list) => list[Math.floor(rng() * list.length)];
  const lights = o.cast.map((f) => lightOf(f.op)); const own = ['#3de8d8', '#ff5f7f'];
  const F = o.cast.map(({ op, held }, n) => { const f = new RoofFighter(root.querySelectorAll('.rd-fig')[n], figure(op, { id: `tr${n}`, build: 'sd', style: 'cool', worn: wornOf(op, { kit: true, drone: false }) }), held, heldArt(held, op)); f.i = n > 2 ? 1 : 0; f.n = n; return f; });
  const other = (f) => f.foe; // NEW: whoever they are fighting now
  const line_ = d.mode === 'line', mates = (f) => F.filter((g) => g.i === f.i && g !== f), standing = (f) => !f.out && !f.waits;
  let live = true;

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
  const aim = (k) => {
    const who = F.filter((f) => f.busy && !f.out), set = who.length ? who : F.filter(standing); if (!set.length) return; // NEW: whoever is acting, else everyone still up
    const xs = set.map((f) => f.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, midY = set.reduce((n, f) => n + f.y, 0) / set.length, dist = Math.max(line_ ? 190 : 330, Math.max(...xs) - Math.min(...xs));
    const z = clamp(W / (dist + 330), Math.max(W / W0, H / H0), Math.max(H / 450, W / W0)) * (1 + cam.push), tx = cam.on ? lerp(mid, cam.on.x - cam.on.face * 40, 0.75) : mid;
    cam.z = lerp(cam.z, z, k); const hx = W / cam.z / 2, hy = H / cam.z / 2;
    cam.x = clamp(lerp(cam.x, tx, k), hx, Math.max(hx, W0 - hx)); cam.y = clamp(lerp(cam.y, midY - 0.2 * H / z, k), hy, Math.max(hy, H0 - hy));
  };
  const size = () => { const r = stage.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; [LO, HI] = W > H * 1.3 ? [390, 1210] : [470, 1130]; /* NEW: a tall phone sees less of the roof, so they keep closer together */ D = Math.min(1.5, devicePixelRatio || 1); front.canvas.width = Math.round(W * D); front.canvas.height = Math.round(H * D); aim(1); };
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
  const nm = (f) => o.cast[f.n].name;
  const line = ({ do: what, hit, with: w }, a, v) => say( // with the blow, never before it
    fill(any(T[what][hit ? 'hit' : 'miss']), { a: nm(a), b: nm(v), g: o.cast[w]?.name }));
  const shout = (t, f) => { const e = $('.rd-shout'); e.textContent = t; e.style.color = own[f.i]; e.classList.remove('is-on'); void e.offsetWidth; e.classList.add('is-on'); };
  const hear = (id, f) => { if (live) playSound(id, { pan: f ? clamp((f.x - 800) / 600, -0.6, 0.6) : 0, theirs: f?.i === 1, pace: 'watch' }); };
  const health = (f, left) => { const s = $(`[data-n="${f.n}"]`), w = `${(100 * left) / d.start[f.n]}%`; s.querySelector('i').style.width = w; s.querySelector('s').style.width = w; s.classList.toggle('is-low', left <= d.start[f.n] * 0.34); s.classList.toggle('is-out', left <= 0); f.limp = left <= d.start[f.n] * 0.34 ? 1 : 0; };
  const cheer = (f, k = 0.7) => crowd.forEach((c) => { if (c.side === f.i && rng() < 0.75) c.joy = Math.max(c.joy, k + rnd(0.3)); });

  // ---- moves
  const gap = (f) => Math.abs(f.x - f.foe.x); const farOff = () => (W > H ? 390 : 285), widest = () => (W > H ? 560 : 330); // a tall phone sees less of the roof
  const toward = (f) => (other(f).x >= f.x ? 1 : -1);
  const move = (f, x, dur, { z = f.z, run: r = 0, e = 'out' } = {}) => { const x0 = f.x, z0 = f.z, x1 = clamp(x, LO, HI), z1 = clamp(z, 0.12, 0.92); f.run = r; f.back = (x1 - x0) * f.face < 0; return tween(dur, (t) => { f.x = lerp(x0, x1, t); f.z = lerp(z0, z1, t); }, e).then(() => { f.run = 0; }); };
  /** Come to `g` from the other one, moving them along when there is no roof left on that side. */
  const near2 = (f, g, dur, opt = {}) => {
    const v = other(f); let dir = toward(f), x = v.x - dir * g, z = v.z + 0.03 * (f.i ? -1 : 1); // NEW: a teammate already on this side? Go round to the other
    const full = (dx) => mates(f).some((m) => standing(m) && Math.abs(m.x - dx) < 70 && Math.abs(m.z - v.z) < 0.22); let round = false;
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
  const calmDown = () => { F.forEach((f) => { if (f.out) return; chill(f, null); f.pose(null); f.el.style.opacity = ''; }); layer.querySelectorAll('.rd-ghost').forEach((g) => g.remove()); };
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
    if (b.do === 'answer') shout(T.answer_, by); else if (b.do === 'together') shout('Together', by); else if (b.do === 'step') shout('Steps in', v); else if (b.strong) shout(T.strong, by);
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
      if (Math.abs(a.z - v.z) > 0.08) go(tween(0.34, ((z0) => (t) => { a.z = lerp(z0, v.z, t); })(a.z), 'io')); // NEW: on the same line as whoever they shoot at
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
    // ---- NEW: what only happens with three a side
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
      const x = g.x + dir * 34, z = g.z + 0.02; v.whirl = 0; await move(v, x - dir * 90, 0.26, { z, run: 1, e: 'in' });
      v.act([[0, { rr: 24, armN: 92, armNe: 4, armF: 84, armFe: 4, gx: 30, legN: 56, legNk: 44, legF: -44 }, 1700]], 0.16); g.act([[0, { rr: -20, head: -14, legN: 34, legF: -40, legFk: 30 }, 1400]], 0.3); dust(g.x, g.y, 8);
      go(move(g, g.x - dir * 120, 0.36, { z: g.z > 0.5 ? g.z - 0.2 : g.z + 0.2 })); await move(v, x, 0.12, { z }); a.foe = v; v.foe = a; await wait(0.06);
      if (shot) { hear(SHOT[a.held], a); fire(a, true); await wait(0.04); a.pose(null); } else { go(near2(a, 104, 0.14, { run: 0 })); swing(a, 0, 0.2); await wait(0.14); }
      const ends = hurt(v, b, { push: 44 }); if (ends) return ends; await wait(0.7); return null;
    },
    /** One at a time: someone hurt goes back to the wall, and a teammate comes in. */
    async swap(b, a, v, g) {
      say(`${nm(a)} is hurt, so ${nm(g)} comes in.`); a.whirl = 0; const home = HOME(g); g.foe = v; a.turn = 1; go(move(a, home[0] + (a.i ? -150 : 150), 0.6, { run: 1, e: 'io' })); await move(g, home[0] + (a.i ? -90 : 90), 0.5, { z: 0.3, run: 1, e: 'io' });
      for (const f of [a, g]) f.act([[0, { armN: 150, armNe: 10, gx: 20, gy: -6, ga: -60 }, 1400]], 0.14); await wait(0.12); ring([(a.x + g.x) / 2, a.y - 150], 40, own[a.i], 0.3); hear('tick', a); shout('Swap', a); cheer(a, 0.9); await wait(0.1);
      g.waits = false; a.waits = true; a.turn = 0; $(`[data-n="${a.n}"]`).classList.remove('is-on'); $(`[data-n="${g.n}"]`).classList.add('is-on'); go(toWall(a, home, 0.7)); g.whirl = 760; await move(g, v.x + (a.i ? 1 : -1) * farOff(), 0.6, { z: 0.5, run: 1, e: 'io' }); await wait(0.2); return null;
    },
    /** One at a time: the next one comes in, and the third drags whoever is down to the wall. */
    async next(b, a, v, g) {
      const x = F[b.out]; say(`${nm(a)} is next for ${a.i ? o.tong : 'us'}.`); $(`[data-n="${a.n}"]`).classList.add('is-on'); a.foe = v; v.foe = a; a.waits = false; const dir = a.i ? 1 : -1;
      if (g) { const home = HOME(g); go((async () => { await move(g, x.x + dir * 40, 0.7, { z: x.z, run: 1, e: 'io' }); g.face = -dir; g.pose({ rr: 46, legN: 60, legNk: 60, legF: -30, legFk: 30, armN: 40, armNe: 10, armF: 40, armFe: 10, gx: 20, gy: 30, ga: 50 }, 500); await wait(0.2); g.back = true; const to = home[0] + dir * -40, x0 = x.x, g0 = g.x, z0 = x.z; g.run = 0.6; await tween(1.1, (t) => { x.x = lerp(x0, to, t); g.x = lerp(g0, to + dir * 40, t); x.z = g.z = lerp(z0, 0.02, t); }, 'io'); g.run = 0; g.back = false; g.pose(null); g.face = -dir; })()); }
      go(move(v, clamp(v.x + (v.i ? 1 : -1) * 60, LO + 90, HI - 90), 0.9, { z: 0.5, run: 0.5, e: 'io' })); a.whirl = 800; await hop(a, 40, 0.3); await move(a, clamp(v.x + dir * farOff(), LO, HI), 0.8, { z: 0.52, run: 1, e: 'io' }); await wait(g ? 0.5 : 0.25); return null;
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

  /** Out. NEW: the fight goes on unless they were the last of their side. */
  async function ko(v, dir) {
    const w = other(v), last = !F.some((f) => f.i === v.i && f !== v && !f.out); chill(v, null); if (last) calmDown(); v.clip = null; v.out = true; v.run = w.run = 0; v.whirl = w.whirl = 0; v.spin = w.spin = 0; w.pose(null); cam.push = last ? 0.3 : 0.16; cam.on = v; slow = calm ? 1 : last ? 0.24 : 0.5; if (last) stage.classList.add('is-barred');
    v.pose({ ...LYING, rr: -70, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 90); go(move(v, v.x + dir * (last ? 210 : 130), 0.8)); const z0 = v.air;
    await tween(0.52, (t) => { v.air = z0 * (1 - t) + 92 * 4 * t * (1 - t); }, 'lin'); v.air = 0; slow = 1; shake(12); hear(v.i ? 'kill' : 'down', v); dust(v.x, v.y, 14, 1.3);
    v.pose(LYING, 240); await hop(v, 14, 0.2); v.el.classList.add('is-shut'); say(fill(T.ko, { b: nm(v) })); cheer(w, last ? 3 : 1);
    for (let i = 0; i < (last ? 3 : 1); i++) { ring([v.x - v.face * 60, v.y - 14], 100, '#6ff0dd', 0.9, 0.34); await wait(0.3); }
    cam.push = 0; cam.on = null; if (!last) { await wait(0.45); return true; }
    for (const f of F) if (f.i === w.i && !f.out) { f.whirl = 0; f.pose(f.close ? { armN: 150, armNe: 20, armF: 70, armFe: 72, rr: -4, head: -8 } : { ga: -70, gx: 10, gy: 8, rr: -3, legN: 9, legNk: 4, legF: -9, legFk: 3, head: -6 }, 120); } await wait(1.5); stage.classList.remove('is-barred'); return true;
  }

  const HOME = (f) => { const k = (2 - (f.n % 3)) * 44; return [f.i ? HI - k : LO + k, 0.03]; }; // NEW: where a runner waits, in front of the wall
  const toWall = async (f, [x], dur) => { await move(f, x, dur, { z: 0.12, run: 1, e: 'io' }); f.z = 0.03; f.face = f.i ? -1 : 1; };
  function end() { const e = $('.tr-end'), up = F.filter((f) => f.i === (d.won ? 0 : 1) && !f.out).length; e.textContent = d.won ? T.ours : T.theirs; e.append(Object.assign(document.createElement('small'), { textContent: `${up} still standing` })); e.className = `tr-end ${d.won ? '' : 'is-theirs'}`; e.hidden = false; o.done?.(); }
  async function play() {
    say(T.start); d.start.forEach((v, n) => health(F[n], v));
    F.forEach((f, n) => {
      const s = f.i, k = n % 3; f.reset(s ? 1040 + (k === 1 ? -50 : k * 20) : 560 + (k === 1 ? 50 : -k * 20), [0.16, 0.5, 0.86][k], s ? -1 : 1); f.foe = F[s ? n - 3 : n + 3]; f.job = Promise.resolve(); f.waits = false; f.whirl = 700;
      if (line_) { const on = n === (s ? 3 : d.call); f.foe = F[s ? d.call : 3]; if (on) { f.z = 0.5; $(`[data-n="${n}"]`).classList.add('is-on'); } else { f.waits = true; [f.x, f.z] = HOME(f); f.whirl = 0; } }
    });
    aim(1); await wait(1.1); let busy = new Set();
    for (let n = 0; n < d.beats.length; n++) { // NEW: two things may happen at once, unless one of them needs the eye to itself
      let b = d.beats[n], miss = null; if (d.beats[n + 1]?.do === 'answer') { miss = b; n += 1; b = d.beats[n]; }
      const a = F[b.by], v = F[b.on], g = b.with == null ? null : F[b.with], who = [a, v, g].filter(Boolean);
      if (b.solo) await Promise.all(busy); else { while (busy.size > 1) await Promise.race(busy); await Promise.all(who.map((f) => f.job)); }
      a.foe = v; if (!v.waits) v.foe = a; if (b.do === 'together') g.foe = v; if (a.ice === 'cold') chill(a, null);
      who.forEach((f) => { f.busy = (f.busy ?? 0) + 1; }); const job = BEAT[b.do](b, a, v, miss ?? g).then(() => { busy.delete(job); who.forEach((f) => { f.busy -= 1; }); }); go(job); busy.add(job); who.forEach((f) => { f.job = job; });
      await (b.solo ? job : wait(0.62));
    }
    await Promise.all(busy); end();
  }

  // ---- drawing
  const cast = (c) => { const z = cam.z * D; c.setTransform(z, 0, 0, z, (W / 2 + cam.sx) * D - cam.x * z, (H / 2 + cam.sy) * D - cam.y * z); };
  function drawBack(t) {
    const x0 = W / 2 + cam.sx, y0 = H / 2 + cam.sy, put = (el, x, y, k) => { el.style.transform = `translate(${(x0 + (x - cam.x) * cam.z).toFixed(1)}px,${(y0 + (y - cam.y) * cam.z).toFixed(1)}px) scale(${(cam.z * k).toFixed(4)})`; };
    put(far, (cam.x - 800) * 0.4 - 60, (cam.y - 560) * 0.3 - 30, 1.075); put(near, 0, 0, 1); put(wall, 0, 0, 1); put(layer, 0, 0, 1);
    for (const p of crowd) { const j = p.joy > 0, h = calm ? 0 : j ? Math.abs(Math.sin(t * 11 + p.p)) * 12 : Math.sin(t * 2 + p.p); p.el.style.transform = `translateY(${-h.toFixed(1)}px)`; p.el.classList.toggle('is-up', j); }
    flash.style.opacity = light > 0.02 ? light * 0.6 : 0; if (light > 0.02) { flash.style.color = glow; flash.style.transform = `translate(${lightAt[0]}px,${lightAt[1]}px)`; }
    F.forEach((f, i) => { const k = (1 - Math.min(0.6, f.air / 260)) * f.s, low = f.cur.d > 0.5; shades[i].style.transform = `translate(${f.x - (low ? f.face * 34 : 0)}px,${f.y + 2}px) scale(${k * (low ? 1.85 : 1)},${k})`; rings[i].style.transform = `translate(${f.x}px,${f.y + 2}px) scale(${f.s})`; rings[i].style.opacity = standing(f) ? '' : 0; });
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
    for (const f of F) { if (!f.out && !f.waits && !other(f).out && !f.spin && gap(f) > 20) f.face = f.turn ? (f.i ? 1 : -1) : toward(f); if (dt) f.update(dt * (f.rate ?? 1), now); if (f.ice === 'cold' && now > (f.puff ?? 0)) { f.puff = now + 0.34; bit({ kind: 'puff', x: f.x + f.face * 22, y: f.y - 142 * f.s, vx: f.face * 34, vy: -14, r: 8, life: 0.8, c: '#dff7ff' }); } f.place(); f.el.style.zIndex = Math.round(f.y - (f.out ? 30 : 0)); }
    for (const f of F) if (standing(f) && !f.busy) for (const m of F) if (m !== f && standing(m)) { const dx = f.x - m.x, dz = f.z - m.z; if (Math.abs(dx) < 62 && Math.abs(dz) < 0.16) { f.x = clamp(f.x + (Math.sign(dx) || 1) * 70 * dt, LO, HI); f.z = clamp(f.z + (Math.sign(dz) || 1) * 0.3 * dt, 0.12, 0.92); } } // NEW: nobody stands inside anybody
    for (const p of crowd) p.joy -= dt;
    light *= Math.exp(-dt * 16); cam.kick *= Math.exp(-real * 12); cam.sx = cam.kick * Math.sin(t / 9); cam.sy = cam.kick * 0.7 * Math.cos(t / 7); aim(1 - Math.exp(-real * 3));
    drawBack(now); drawFront(dt); requestAnimationFrame(frame);
  }

  const close = () => { live = false; cut(); window.removeEventListener('resize', size); root.remove(); };
  window.addEventListener('resize', size); size(); requestAnimationFrame(frame); go(play());
  return { close, slowTo: (v) => { user = v; }, get state() { return { F, now, over: !$('.tr-end').hidden }; } };
}
