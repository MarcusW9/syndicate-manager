// The street a crew is watched on, side on: a journey's screen (ui/journey.js) and a long job's (ui/jobroad.js) both stand on it (2026-12-26;
// it was a journey's own from 2026-12-25). The pictures (`far-`, `floor-`, `street-` and `front-<district>-*` in ui/art/journey/) go by at
// their own speeds, moved and never repainted; the people are the rooftop duel's bodies (ui/roofrig.js). What happens on it is each screen's.
import { weaponItemOf } from '../core/battle.js';
import { ENEMIES } from '../data/fights.js';
import { figure } from './figure.js';
import { wornOf } from './fightkit.js';
import { gearArt } from './art.js';
import { WEAR, GUNS, MACHINE, bareMachine } from './fightwear.js';
import { foeFace } from './fightsides.js';
import { RoofFighter, HOLDS } from './roofrig.js';
import { heldArt } from './roofduel.js';
import { playSound } from './sound.js';
import { esc, face } from './shared.js';

let PICS = {};
try { PICS = import.meta.glob('./art/journey/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
const pic = (name) => PICS[`./art/journey/${name}.webp`];

export const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const CASUAL = { armN: 8, armNe: 14, armF: -4, armFe: 12, legN: 4, legNk: 4, legF: -6, legFk: 4, rr: 0 };
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
/** Someone who isn't on the books: enough of a person for ui/figure.js to draw. */
export const person = (id, name, wear) => ({ id, name, age: 30, traits: [], stats: {}, gear: {}, role: 'combat', ...(wear ? { wear } : {}) });
/** A runner's weapon in hand, as `body` takes it: [how it is held, its drawing]. */
export function armed(o) {
  const item = weaponItemOf(o); const held = HOLDS[item?.type] || item?.type === 'nunchaku' ? item.type : 'pistol';
  return [held, heldArt(held, o, item)];
}

const CONDITION = { healthy: 'Fit', light: 'Light wound', serious: 'Badly hurt', critical: 'Badly hurt' };
/** Under the street: each runner's face, name and how they are. */
export const crewStrip = (ops) => `<div class="jny__crew">${ops.map((o) => `<button class="${o.condition.injury === 'healthy' ? '' : 'is-hurt'}" data-action="op-link" data-id="${esc(o.id)}">${face(o, 'sm')}<span>${esc(o.handle)}<small class="jny__late">${CONDITION[o.condition.injury] ?? ''}</small></span></button>`).join('')}</div>`;

// The Silver Fan's collectors (WORLD.md: charcoal suits): the suit of the fights' uniforms, darker.
const wearOf = (kind) => (kind === 'collector' ? { ...WEAR.corp, light: '#c9d3e6', clothes: { ...WEAR.corp.clothes, jacket: '#2b2f39', pants: '#1f222a' } } : WEAR[kind] ?? WEAR.hired);

/** A boss on foot stands a head over the rest. */
export const bigFoe = (kind) => !!ENEMIES[kind]?.foeTags?.includes('boss') && !MACHINE[kind];
/** One of the other side on foot, as `body` takes them: { who, held, art }. */
export function foeParts(kind, seed, n) {
  const own = GUNS[kind]; // the wreckers' tools, held as a shotgun is
  const held = own || kind === 'enforcer' ? 'shotgun' : kind === 'secforce' || kind === 'drone' ? 'assault' : 'pistol';
  const who = person(`foe-${seed}-${n}`, `${kind} ${n}`, wearOf(kind));
  return { who, held, art: own ?? inner(gearArt({ type: held, tier: 'standard' }, { carrier: who, bare: true, detail: false }) ?? '<svg></svg>') };
}

class Walker extends RoofFighter { get y() { return this.z * 46; } get s() { return 0.94 + this.z * 0.1; } }
let uid = 0;
/** A runner's or an enemy's figure, side on, for a body to move (ui/roofrig.js): no two on a page share an id. */
export const rigged = (op) => figure(op, { id: `jny${++uid}`, build: 'sd', style: 'cool', kit: op.wear?.armour ? 'armour' : 'street', worn: op.gear?.bag ? wornOf(op, { kit: true }) : null });

/**
 * A street to stand on. sections, close: picture names; light: ui/journeyStreet.js LIGHTS; skip: an attribute for a Skip button, or nothing;
 * gone: called if the page goes without a redraw. K is the scale, W the street's width and BASE its ground, in the bodies' own units.
 */
export function streetStage({ district, sections, light, close, skip = null, gone = () => {} }) {
  const box = document.createElement('div'); box.className = `jny__stage is-${light}`; box.setAttribute('role', 'img');
  box.innerHTML = `<div class="jny__lay is-far"></div><div class="jny__lay is-mid"></div><div class="jny__haze"></div><div class="jny__air"></div><div class="jny__lay is-floor"></div><div class="jny__dim"></div><div class="jny__figs"></div><svg class="jny__fx" aria-hidden="true"></svg><div class="jny__lay is-front"></div>${light === 'rain' ? '<div class="jny__rain"></div>' : ''}<div class="jny__say" aria-hidden="true"></div>${skip ? `<button class="btn jny__skip" ${skip}>Skip</button>` : ''}`;
  const $ = (q) => box.querySelector(q); const figs = $('.jny__figs'), word = $('.jny__say');
  // Each layer's pictures, how fast it goes by, and one picture's width by its height. A layer of several has them in a row twice over, so it comes round unseen.
  const layers = [['far', 0.1, 2, [`far-${district}`]], ['mid', 0.62, 2, sections], ['floor', 1, 5, [`floor-${district}`]], ['front', 1.7, 2.75, close]].map(([n, rate, wide, names]) => {
    const el = $(`.is-${n}`), src = names.map(pic).filter(Boolean);
    if (names.length > 1) el.innerHTML = [...src, ...src].map((s) => `<img src="${s}" alt="" draggable="false">`).join('');
    else if (src[0]) el.style.backgroundImage = `url("${src[0]}")`;
    return { el, rate, wide: wide * names.length, h: 0 };
  });
  const S = { box, $, K: 0.57, W: 680, BASE: 420 };
  const fit = () => {
    const h = box.clientHeight, w = box.clientWidth; if (!h || !w) return;
    const big = h > 260; S.K = big ? 0.57 : 0.5; S.W = w / S.K; S.BASE = (h - (big ? 54 : 46)) / S.K; figs.style.transform = `scale(${S.K}) translate(0,${S.BASE}px)`;
    for (const l of layers) l.h = l.el.clientHeight;
  };
  const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; watch?.observe(box);
  let live = true, was = 0;

  /** A place on the ground: its shadow and what stands on it. */
  S.stand = () => { const sh = document.createElement('i'), el = document.createElement('div'); sh.className = 'jny__shade'; el.className = 'rd-fig'; figs.append(sh, el); return { sh, el }; };
  S.body = (op, held, art, z, x, dir) => { const b = S.stand(); const f = new Walker(b.el, rigged(op), held, art); f.reset(x, z, dir); f.phase = uid * 1.9; return Object.assign(f, b); };
  /** One of the other side, in the fights' uniforms or a machine: its kind, a number of its own, which one of them it is, and where it stands. */
  S.foe = (kind, seed, n, z, x) => {
    const mach = MACHINE[kind];
    if (mach) {
      const size = mach.size * 3.6, b = S.stand(), high = mach.hover ? 60 : 0; b.el.className = 'rd-fig is-machine';
      b.el.innerHTML = kind === 'swarmDrone' ? foeFace(seed, { n, kind: 'drone' }, size) : bareMachine(mach.art(`jny${++uid}`)).replace('<svg ', `<svg width="${size}" height="${size}" `);
      const flip = (mach.side ?? 1) > 0 ? -1 : 1;
      const f = { machine: true, x, z, sink: 0, run: 0, y: z * 46, t: 0, act() {}, pose() {}, update(dt, t) { this.t = t; },
        place() { this.el.style.transform = `translate(${this.x.toFixed(1)}px,${(this.y - high * (1 - this.sink) + (this.out ? 0 : Math.sin(this.t * 3 + n) * (high ? 5 : 1))).toFixed(1)}px) rotate(${(this.sink * 18).toFixed(1)}deg) scale(${flip},1)`; }, size, high, ...b };
      Object.assign(f.el.firstElementChild.style, { left: `${-size / 2}px`, top: `${-size * 0.93}px`, width: `${size}px`, height: `${size}px` });
      return f;
    }
    const { who, held, art } = foeParts(kind, seed, n);
    const f = S.body(who, held, art, z, x, -1);
    if (bigFoe(kind)) Object.defineProperty(f, 's', { get() { return (0.94 + this.z * 0.1) * 1.2; } });
    return f;
  };
  S.say = (t, c) => { word.textContent = t; word.style.color = c; word.classList.remove('is-on'); void word.offsetWidth; word.classList.add('is-on'); };
  S.hear = (id, f, theirs) => playSound(id, { pan: Math.max(-0.6, Math.min(0.6, (f.x / S.W - 0.5) * 1.2)), theirs });
  /** The street has gone by this far. */
  S.pass = (travel) => { for (const l of layers) { const tile = l.wide * l.h; if (tile) l.el.style.transform = `translate3d(${(-(((travel * S.K * l.rate) % tile) + tile) % tile).toFixed(1)}px,0,0)`; } };
  /** How far the street has to go by for the middle of section `i` to stand at `x` across the stage (0 to 1). */
  S.travelTo = (i, x) => (((i + 0.5) * 2 * layers[1].h - S.W * S.K * x) / (S.K * layers[1].rate));
  /** Everyone drawn where they are now. */
  S.put = (all, dt, clock) => {
    for (const f of all) {
      if (!f) continue;
      f.update(Math.max(dt, 0.001), clock); f.place(); const k = f.machine ? f.size / 90 : 1;
      f.sh.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scale(${(k * (f.out && !f.machine ? 1.5 : 1)).toFixed(2)})`; f.el.style.zIndex = f.out ? 1 : 2 + Math.round((f.z + 0.3) * 10);
    }
  };
  S.stop = () => { live = false; watch?.disconnect(); };
  /** Runs `step(dt)` every frame until it is stopped, or its page goes. */
  S.start = (step) => {
    const frame = (ms) => {
      if (!live) return;
      if (!box.isConnected) { S.stop(); gone(); return; } // the page went without a redraw
      const dt = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; step(dt); requestAnimationFrame(frame);
    };
    requestAnimationFrame((ms) => { was = ms; fit(); frame(ms); });
  };
  return S;
}
