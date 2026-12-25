// A journey's own screen (2026-12-25; owner: "Can you see your guys running across a background depending on where they are"; mockup
// docs/mockups/2026-12-25-journey-screen/). The runners cross the district they are in, side on, while the day stands; under them the days,
// how each runner is, what they carry, the big fight's choice when it has come, and the log.
//
// A small fight plays on the street: `fight.replay` (core/expeditions.js replayOf) says who shot whom and who went down, in order, and this
// draws it. Nothing here decides anything, and nothing is made up but where people stand. Today's small fight plays once by itself, with the
// log's last line held back until it is over; any small fight behind them can be seen again from its day.
//
// The bodies are the rooftop duel's (ui/roofrig.js), our weapons their own, the other side in the fights' uniforms (ui/fightwear.js). The
// streets are pictures (scripts/bake-journey-art.mjs) moved, never repainted. The page's markup is a string as every screen's is;
// mountJourney keeps one running scene across redraws, and stops it when the page goes.

import { GOALS } from '../data/expeditions.js';
import { expeditionById, nextFight } from '../core/expeditions.js';
import { weaponItemOf } from '../core/battle.js';
import { markDays } from '../core/advlog.js';
import { hash } from '../core/rng.js';
import { money } from '../core/money.js';
import { figure } from './figure.js';
import { lightOf, gearArt } from './art.js';
import { RoofFighter, HOLDS } from './roofrig.js';
import { streetOf } from './journeyStreet.js';
import { heldArt } from './roofduel.js';
import { WEAR, MACHINE, bareMachine } from './fightwear.js';
import { foeFace } from './fightsides.js';
import { playSound } from './sound.js';
import { esc, districtName, face } from './shared.js';
import { state, backLabel } from './view.js';

let PICS = {};
try { PICS = import.meta.glob('./art/journey/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
const pic = (name) => PICS[`./art/journey/${name}.webp`];

const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const watched = new Set(); // small fights seen this session ('trip|fight day'): today's plays by itself once
let again = null; // the day of a small fight asked for again: { id, day }

const crewOf = (e) => e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
/** The small fight to play now: one asked for again, else today's if it has not been seen. */
function playing(e) {
  const asked = again?.id === e.id ? e.fights.find((f) => f.day === again.day && f.replay) : null;
  if (asked) return asked;
  const today = state.day - e.startDay;
  const f = e.fights.find((x) => x.replay && x.day === today);
  return f && !watched.has(`${e.id}|${f.day}`) && !calm() ? f : null;
}
export const journeyFightToSee = (e) => !!playing(e);
export const seeAgain = (id, day) => { again = { id, day: Number(day) }; };
export const leaveJourney = () => { again = null; };

const CONDITION = { healthy: 'Fit', light: 'Light wound', serious: 'Badly hurt', critical: 'Badly hurt' };

/** The page. `call`: the big fight's card (ui/messages.js journeyCall), or ''. */
export function renderJourney(e, call = '') {
  const day = Math.min(e.days, Math.max(0, state.day - e.startDay));
  const show = playing(e);
  const carry = [e.haul.cash ? money(e.haul.cash) : '', e.haul.items.length ? `${e.haul.items.length} ${e.haul.items.length === 1 ? 'piece' : 'pieces'} of gear` : ''].filter(Boolean).join(' and ');
  const days = markDays(e.log, 'trip');
  const lateFrom = show && show.day === day && !(again?.id === e.id) ? e.log.findLastIndex((l) => l.fight) : Infinity;
  const strip = Array.from({ length: e.days }, (_, i) => {
    const d = i + 1; const f = e.fights.find((x) => x.day === d);
    const cls = `${f ? `is-fight ${f.last ? 'is-last' : ''}` : ''} ${d < day ? 'is-done' : ''} ${d === day ? 'is-today' : ''}`;
    const n = f ? f.waves.reduce((k, w) => k + w.length, 0) : '';
    return f?.replay ? `<li class="${cls}"><button data-action="journey-again" data-id="${esc(e.id)}|${d}" aria-label="Day ${d}: see the fight">${n}</button></li>` : `<li class="${cls}">${n}</li>`;
  }).join('');
  return `
    <section class="jny ${show ? 'is-playing' : ''} ${e.waiting ? 'is-calling' : ''}" data-journey="${esc(e.id)}">
      <button class="btn btn--ghost jny__back" data-action="back">← ${esc(backLabel())}</button>
      <div class="jny__head"><h1>Journey: ${esc(GOALS[e.goal].name.toLowerCase())}</h1><span>${esc(districtName(e.district))}</span></div>
      <div class="jny__stage" role="img" aria-label="${esc(`${crewOf(e).map((o) => o.handle).join(', ')} on the road in ${districtName(e.district)}`)}"></div>
      <div class="jny__side">
        <ol class="road jny__days" style="--days:${e.days}" aria-label="Day ${day} of ${e.days}">${strip}</ol>
        <p class="jny__facts"><span>${day ? `Day ${day} of ${e.days}` : 'Leaving today'}</span><span class="jny__late">${carry ? `Carrying ${esc(carry)}` : 'Carrying nothing yet'}</span></p>
        <div class="jny__crew">${crewOf(e).map((o) => `<button class="${o.condition.injury === 'healthy' ? '' : 'is-hurt'}" data-action="op-link" data-id="${esc(o.id)}">${face(o, 'sm')}<span>${esc(o.handle)}<small class="jny__late">${CONDITION[o.condition.injury] ?? ''}</small></span></button>`).join('')}</div>
      </div>
      <div class="jny__log">
        ${call}
        ${days.map((l, i) => `<p class="is-${l.mark} ${i >= lateFrom ? 'jny__later' : ''}"><b>Day ${l.day}${l.word ? ` · ${esc(l.word)}` : ''}</b> ${esc(l.text)}</p>`).reverse().join('') || '<p class="muted">They set out today. The first line comes in tomorrow.</p>'}
        ${e.waiting ? '' : `<button class="linkbtn" data-action="exp-pull" data-id="${esc(e.id)}">Bring them home with what they are carrying</button>`}
      </div>
    </section>`;
}

// ---- the scene -----------------------------------------------------------------------------------------

let scene = null; // the one on the page
/** After every draw: put the running scene back in its page, start a new one, or stop it. A no-op where there is no page to stand on. */
export function mountJourney(root) {
  const page = root?.querySelector?.('.jny'); const e = page && expeditionById(state, page.dataset.journey);
  if (!e || typeof requestAnimationFrame !== 'function') { scene?.stop(); scene = null; return; }
  const show = playing(e);
  const key = JSON.stringify([e.id, state.day, e.waiting, show?.day ?? 0, crewOf(e).map((o) => [o.id, o.condition.injury])]);
  const box = page.querySelector('.jny__stage');
  if (scene?.key !== key) { const run = scene?.id === e.id ? scene.run() : 0; scene?.stop(); scene = play(e, show, key, run); }
  scene.page = page;
  box.replaceWith(scene.box); scene.box.setAttribute('aria-label', box.getAttribute('aria-label'));
}

class Walker extends RoofFighter { get y() { return this.z * 46; } get s() { return 0.94 + this.z * 0.1; } }
const LYING = { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 };
const PUNCH = [[0, { armN: 20, armNe: 120, rr: -4 }, 1100], [0.09, { armN: 88, armNe: 2, rr: 16, legN: 54, legNk: 50, legF: -38, legFk: 6, armF: 50, armFe: 100 }, 1900]];
const CASUAL = { armN: 8, armNe: 14, armF: -4, armFe: 12, legN: 4, legNk: 4, legF: -6, legFk: 4, rr: 0 };
const SOUND = { shotgun: 'sniper', rifle: 'sniper', assault: 'assault', liner: 'beam', bow: 'bowLoose' };
// The Silver Fan's collectors (WORLD.md: charcoal suits): the suit of the fights' uniforms, darker.
const wearOf = (kind) => (kind === 'collector' ? { ...WEAR.corp, light: '#c9d3e6', clothes: { ...WEAR.corp.clothes, jacket: '#2b2f39', pants: '#1f222a' } } : WEAR[kind] ?? WEAR.hired);
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
const person = (id, name, wear) => ({ id, name, age: 30, traits: [], stats: {}, gear: {}, role: 'combat', ...(wear ? { wear } : {}) });
let uid = 0;

function play(e, show, key, run0) {
  const street = streetOf(state.seed, e.id, e.district);
  const box = document.createElement('div'); box.className = `jny__stage is-${street.light}`; box.setAttribute('role', 'img');
  box.innerHTML = `<div class="jny__lay is-far"></div><div class="jny__lay is-mid"></div><div class="jny__haze"></div><div class="jny__air"></div><div class="jny__lay is-floor"></div><div class="jny__dim"></div><div class="jny__figs"></div><svg class="jny__fx" aria-hidden="true"></svg><div class="jny__lay is-front"></div>${street.light === 'rain' ? '<div class="jny__rain"></div>' : ''}<div class="jny__say" aria-hidden="true"></div>${show ? '<button class="btn jny__skip" data-journey-skip>Skip</button>' : ''}`;
  const $ = (q) => box.querySelector(q); const figs = $('.jny__figs'), fx = $('.jny__fx'), word = $('.jny__say');
  // Each layer's pictures, how fast it goes by, and one picture's width by its height. A layer of several has them in a row twice over, so it comes round unseen.
  const layers = [['far', 0.1, 2, [`far-${e.district}`]], ['mid', 0.62, 2, street.sections], ['floor', 1, 5, [`floor-${e.district}`]], ['front', 1.7, 2.75, street.close]].map(([n, rate, wide, names]) => {
    const el = $(`.is-${n}`), src = names.map(pic).filter(Boolean);
    if (names.length > 1) el.innerHTML = [...src, ...src].map((s) => `<img src="${s}" alt="" draggable="false">`).join('');
    else if (src[0]) el.style.backgroundImage = `url("${src[0]}")`;
    return { el, rate, wide: wide * names.length, h: 0 };
  });
  const still = calm(); const home = e.fights.length > 0 && !nextFight(e) && !show; // the big fight is won: the other way, with the prize
  const last = e.waiting ? nextFight(e) : null;
  let K = 0.57, W = 680, BASE = 420;
  const fit = () => {
    const h = box.clientHeight, w = box.clientWidth; if (!h || !w) return;
    const big = h > 260; K = big ? 0.57 : 0.5; W = w / K; BASE = (h - (big ? 54 : 46)) / K; figs.style.transform = `scale(${K}) translate(0,${BASE}px)`;
    for (const l of layers) l.h = l.el.clientHeight;
  };
  const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; watch?.observe(box);

  // ---- who is there
  const stand = () => { const sh = document.createElement('i'), el = document.createElement('div'); sh.className = 'jny__shade'; el.className = 'rd-fig'; figs.append(sh, el); return { sh, el }; };
  const body = (op, held, art, z, x, dir) => { const b = stand(); const f = new Walker(b.el, figure(op, { id: `jny${++uid}`, build: 'sd', style: 'cool', kit: op.wear?.armour ? 'armour' : 'street' }), held, art); f.reset(x, z, dir); f.phase = uid * 1.9; return Object.assign(f, b); };
  const ops = e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const hurt = (o) => ({ healthy: 0, light: 0.45 }[o.condition.injury] ?? 1);
  // In a fight, those who stood in it; on the road everyone, the worst hurt at the back.
  const fighters = show ? show.replay.crew.map((id) => ops.find((o) => o.id === id) ?? null) : null;
  const walking = [...ops].sort((a, b) => hurt(a) - hurt(b));
  const AHEAD = [238, 158, 78], BACK = [330, 410, 490]; const slots = home ? BACK : AHEAD; // whoever leads runs in front, either way
  const crew = walking.map((o, i) => {
    const item = weaponItemOf(o); const held = HOLDS[item?.type] || item?.type === 'nunchaku' ? item.type : 'pistol';
    const f = body(o, held, heldArt(held, o, item), [0.5, 0.05, 0.95][i % 3], slots[i], home ? -1 : 1);
    return Object.assign(f, { op: o, i, slot: slots[i], tired: hurt(o), limp: show ? 0 : hurt(o) });
  });
  const ours = fighters?.map((o) => (o ? crew.find((f) => f.op === o) : null));
  let foes = [];
  function addFoe(kind, n) {
    const free = [0, 1, 2, 3, 4, 5, 6].find((k) => !foes.some((f) => !f.out && f.place0 === k)) ?? 0;
    const z = [0.15, 0.85, 0.5][free % 3], x = W + 90 + (n % 3) * 30, slot = W - 62 - free * 62, seed = hash(`${e.id}|${n}`) % 997, mach = MACHINE[kind];
    let f;
    if (mach) {
      const size = mach.size * 3.6, b = stand(), high = mach.hover ? 60 : 0; b.el.className = 'rd-fig is-machine';
      b.el.innerHTML = kind === 'swarmDrone' ? foeFace(seed, { n, kind: 'drone' }, size) : bareMachine(mach.art(`jny${++uid}`)).replace('<svg ', `<svg width="${size}" height="${size}" `);
      const flip = (mach.side ?? 1) > 0 ? -1 : 1;
      f = { machine: true, x, z, sink: 0, run: 0, y: z * 46, act() {}, pose() {}, update() {},
        place() { this.el.style.transform = `translate(${this.x.toFixed(1)}px,${(this.y - high * (1 - this.sink) + (this.out ? 0 : Math.sin(clock * 3 + n) * (high ? 5 : 1))).toFixed(1)}px) rotate(${(this.sink * 18).toFixed(1)}deg) scale(${flip},1)`; }, size, high, ...b };
      Object.assign(f.el.firstElementChild.style, { left: `${-size / 2}px`, top: `${-size * 0.93}px`, width: `${size}px`, height: `${size}px` });
    } else {
      const held = kind === 'enforcer' ? 'shotgun' : kind === 'secforce' || kind === 'drone' ? 'assault' : 'pistol';
      const who = person(`foe-${seed}-${n}`, `${kind} ${n}`, wearOf(kind));
      f = body(who, held, inner(gearArt({ type: held, tier: 'standard' }, { carrier: who, bare: true, detail: false }) ?? '<svg></svg>'), z, x, -1);
      if (kind === 'redPole' || kind === 'whiteFan') Object.defineProperty(f, 's', { get() { return (0.94 + this.z * 0.1) * 1.2; } });
    }
    foes.push(Object.assign(f, { foe: true, kind, slot, place0: free })); aim(f);
    return f;
  }

  // ---- the clock and what happens on it
  let clock = 0, was = 0, runTo = home ? -1 : 1, run = still ? 0 : run0 || runTo, travel = hash(e.id) % 900, live = true, waits = [], shots = [], npc = null;
  const after = (s, fn) => waits.push({ at: clock + s, fn });
  const say = (t, c) => { word.textContent = t; word.style.color = c; word.classList.remove('is-on'); void word.offsetWidth; word.classList.add('is-on'); };
  const aim = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 5, legN: 34, legNk: 30, legF: -30, legFk: 12, head: 2 }, 300); };
  const chest = (f) => [f.x, f.y - (f.machine ? f.high + f.size * 0.45 : 78)];
  const muzzle = (f) => (f.machine ? [f.x - f.size * 0.3, chest(f)[1]] : f.at(f.muz));
  const hear = (id, f, theirs) => playSound(id, { pan: Math.max(-0.6, Math.min(0.6, (f.x / W - 0.5) * 1.2)), theirs });
  function drop(f) { f.out = true; f.clip = null; if (!f.machine) { f.pose(LYING, 120); f.el.classList.add('is-shut'); } }
  function attack(a, b, how, theirs) { // how: 0 missed, 1 hit, 2 down
    if (!a || !b) return;
    const land = () => { if (how === 2) { drop(b); hear(theirs ? 'down' : 'crit', b, theirs); } else if (how) { b.act([[0, { rr: -14, head: -12 }, 1200]], 0.12); hear(theirs ? 'hitUs' : 'hitThem', b, theirs); } };
    if (!a.machine && a.close) { a.dash = b.x - a.face * 74; after(0.16, () => { a.act(PUNCH, 0.14); land(); }); after(0.34, () => { a.dash = null; }); return; }
    const q = chest(b); shots.push({ p: muzzle(a), q: how ? q : [q[0] + (theirs ? -60 : 60), q[1] - 46], t: clock });
    a.act(a.hold ? [[0, { gx: a.hold.aim[0] - 8, ga: a.hold.aim[2] - 12, rr: 0 }, 1400]] : [], 0.08); hear(SOUND[a.held] ?? 'pistol', a, theirs); land();
  }

  function fight(f) {
    const { foes: them, rounds } = f.replay; const all = rounds.reduce((n, r) => n + r.length, 0); const gap = Math.max(0.17, Math.min(0.42, 8 / Math.max(1, all)));
    const at = new Map(); const come = (r) => them.forEach(([kind, round], n) => { if (round === r && !at.has(n)) at.set(n, addFoe(kind, n)); });
    // Whoever is too badly hurt to stand in it keeps back.
    for (const c of crew) { if (ours.includes(c)) aim(c); else c.slot = 20; }
    runTo = 0; come(1);
    let t = 1.3;
    rounds.forEach((acts, r) => {
      if (r) { after(t, () => come(r + 1)); if (them.some(([, n]) => n === r + 1)) t += 0.7; }
      for (const [w, a, b, how] of acts) {
        after(t, () => {
          if (w === 'c') attack(ours[a], at.get(b), how, false);
          else if (w === 'e') attack(at.get(a), ours[b], how, true);
          else if (w === 'o' && at.get(a)) drop(at.get(a));
          else if (w === 'f' && at.get(a)) { const x = at.get(a); x.fled = true; x.face = 1; x.base = null; }
          else if (w === 'd' && ours[a]) drop(ours[a]);
          else if (w === 'u' && ours[a]) { ours[a].out = false; ours[a].el.classList.remove('is-shut'); aim(ours[a]); }
        });
        t += gap;
      }
      t += 0.25;
    });
    after(t + 0.4, () => finish(f));
  }
  /** The fight is over: up they get, the log says so, and on they run. */
  function finish(f) {
    waits = []; $('.jny__skip')?.remove(); watched.add(`${e.id}|${f.day}`); if (again?.id === e.id) again = null;
    for (const x of foes) if (!x.out) { if (f.through) x.stay = true; else { x.fled = true; x.face = 1; x.base = null; } }
    const [c1, c2] = [crew.filter((c) => !c.out), crew.filter((c) => c.out)];
    for (const c of [...c1, ...c2]) { c.out = false; c.dash = null; c.base = null; c.clip = null; c.limp = c.tired; c.slot = slots[c.i]; c.el.classList.remove('is-shut'); }
    say(f.through ? 'Got through' : 'Fight won', f.through ? '#f2d541' : '#3de8d8'); hear(f.through ? 'lose' : 'win', crew[0] ?? { x: 0 }, false);
    scene?.page?.classList.remove('is-playing');
    after(1.1, () => { runTo = !nextFight(e) ? -1 : 1; if (runTo < 0) for (const c of crew) { c.face = -1; c.slot = BACK[c.i]; } });
  }
  if (show && !still) { fight(show); $('.jny__skip').addEventListener('click', () => { for (const x of foes) if (!x.out) x.stay = false; finish(show); }); }
  else if (show) finish(show); // motion off: only how it came out
  else if (last) { // the big fight has come: they stand and wait for the word
    runTo = 0; last.waves[0].slice(0, 4).forEach((kind, n) => addFoe(kind, n)); for (const c of crew) aim(c);
    if (still) for (const f of foes) f.x = f.slot;
  } else if (!home && !still) {
    const l = e.log.findLast((x) => x.day === state.day - e.startDay && !x.fight);
    const [m] = l ? markDays([l], 'trip') : [];
    if (m && l.day > 1 && !l.quiet) { // a day that brought something: they stop for it
      if (m.mark === 'lead') { npc = body(person(`npc-${e.id}-${l.day}`, 'npc'), 'fists', '', -0.25, W + 60, -1); npc.pose(CASUAL); }
      after(npc ? (W + 60 - 330) / 290 : 0.8, () => { runTo = 0; say(m.word.replace(/ \d+$/, ''), m.mark === 'lead' ? '#3de8d8' : '#e9ecf1'); after(2.4, () => { runTo = 1; }); });
    }
  }

  // ---- a frame
  function step(dt) {
    clock += dt; for (const w of waits.filter((x) => x.at <= clock)) { if (!waits.includes(w)) continue; waits.splice(waits.indexOf(w), 1); w.fn(); }
    run += (runTo - run) * Math.min(1, dt * 5); if (Math.abs(run - runTo) < 0.01) run = runTo; if (still) run = 0;
    const slow = 1 - 0.3 * Math.max(0, ...crew.map((f) => f.limp)), v = 290 * run * slow; travel += v * dt;
    for (const l of layers) { const tile = l.wide * l.h; if (tile) l.el.style.transform = `translate3d(${(-(((travel * K * l.rate) % tile) + tile) % tile).toFixed(1)}px,0,0)`; }
    for (const f of crew) {
      const to = f.dash ?? f.slot + Math.sin(clock * 0.7 + f.i * 2) * 7 * Math.abs(run); f.x += (to - f.x) * Math.min(1, dt * (f.dash != null || f.close ? 14 : 2.2));
      f.run = still || f.out ? 0 : Math.min(1, Math.abs(run)) * 0.62 * slow;
    }
    for (const f of foes) {
      if (f.out || f.stay) { f.x -= v * dt; if (f.machine && f.out) f.sink = Math.min(1, f.sink + dt * 3); f.run = 0; }
      else if (f.fled) { f.x += (330 - v) * dt; f.run = 0.62; }
      else { const d = f.slot - f.x; f.x += Math.sign(d) * Math.min(Math.abs(d), 260 * dt); f.run = Math.abs(d) > 3 ? 0.55 : 0; }
    }
    foes = foes.filter((f) => { if (f.x > -160 && f.x < W + 260) return true; f.el.remove(); f.sh.remove(); return false; });
    if (npc) { npc.x -= v * dt; if (npc.x < -120) { npc.el.remove(); npc.sh.remove(); npc = null; } }
    for (const f of [...crew, ...foes, npc]) {
      if (!f) continue;
      f.update(Math.max(dt, 0.001), clock); f.place(); const k = f.machine ? f.size / 90 : 1;
      f.sh.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scale(${(k * (f.out && !f.machine ? 1.5 : 1)).toFixed(2)})`; f.el.style.zIndex = f.out ? 1 : 2 + Math.round((f.z + 0.3) * 10);
    }
    const had = shots.length; shots = shots.filter((b) => clock - b.t < 0.13); const P = ([x, y]) => [(x * K).toFixed(1), ((y + BASE) * K).toFixed(1)];
    if (had || shots.length) fx.innerHTML = shots.map((b) => { const p = P(b.p), q = P(b.q); return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffcf5a"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff"/>`; }).join('');
  }
  const frame = (ms) => {
    if (!live) return;
    if (!box.isConnected) { live = false; watch?.disconnect(); if (scene?.box === box) scene = null; return; } // the page went without a redraw
    const dt = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; step(dt); requestAnimationFrame(frame);
  };
  requestAnimationFrame((ms) => { was = ms; fit(); frame(ms); });
  return { key, id: e.id, box, page: null, run: () => run, stop() { live = false; watch?.disconnect(); } };
}
