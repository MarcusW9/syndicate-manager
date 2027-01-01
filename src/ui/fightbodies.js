// The small people of a fight (2026-12-22, slice 2 of drafts/PLAN-fight-look.md; the job fight mockup's bodies.js): on a map drawn from a
// slight tilt (ui/siteplan.js, `siteplan--tilt`) everyone is a side-on figure (ui/fightrig.js) in their own clothes or their side's uniform
// (ui/fightwear.js), or the machine they are. Picture only: nothing here is read back by the stage or the rules.
//
// The game's own tokens stay where they always were and keep the health bar, the numbers and the statuses, above everything. Each body
// follows its token: it reads where the token is drawn this frame, runs when it travels, falls when it goes down, and takes its blows from
// the steps the stage plays (ui/fightstage.js calls cue, step, marks, panes). Bodies stand among the map's things (`.tm-stand`, ui/tilt.js),
// nearest last. Only bodies and loose barriers ever change place there, so nothing that is moving is taken out of the page and put back.
import { figure } from './figure.js';
import { gearArt } from './art.js';
import { Fighter } from './fightrig.js';
import { WEAR, SMG, GUNS, SHIELD, MACHINE, bareMachine } from './fightwear.js';
import { kitOf, lookOf, slungArt, DECK_HELD, KIT_HELD, DRONE, STREET_PIECE } from './fightkit.js';
import { createActs, KNEE, DUCK } from './fightacts.js';
import { FEET, TILT } from './tilt.js';
import { paint } from './tiltdraw.js';

const NS = 'http://www.w3.org/2000/svg';
/** A body's size against the figure's own drawing, and the machines' share of theirs (the mockup's 0.74; the owner is asked again once it can be played). */
export const SIZE = 0.74;
const S = 0.178 * SIZE;
/** A runner's own gun is drawn this much larger than life, so which one it is can be seen (2026-12-29). */
const GRIP = 1.32;
/** How far apart two people walking in file are, in map units. */
export const FILE_GAP = 13;
/** How fast people go when nobody is fighting, in map units a second: one steady jog, however far it is (owner, 2026-12-29: "run around really quick and slow down occasionally"). CATCH_UP: whoever is out of line comes back into it a little quicker. */
export const WALK = 80;
export const CATCH_UP = 105;
const ASIDE = 60; // how fast a body steps aside for another in a fight, and off the line they walked in on: a step, not a hop
/** One step of `most` at the furthest from a to b. */
export const stepTo = (a, b, most) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return d <= most ? [...b] : [a[0] + ((b[0] - a[0]) * most) / d, a[1] + ((b[1] - a[1]) * most) / d]; };
const DEG = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
const el = (tag, cls, html = '') => { const g = document.createElementNS(NS, tag); if (cls) g.setAttribute('class', cls); if (html) g.innerHTML = html; return g; };

/**
 * Where n people walking in file stand, the first at the end of the trail and the rest back along it. trail: the points walked, oldest first.
 * Where the trail is too short (they have just stepped out of the lift) the rest stand side by side at its start.
 */
export function fileSpots(trail, n, gap = FILE_GAP) {
  const out = [], first = trail[0], ahead = trail.find((p) => Math.hypot(p[0] - first[0], p[1] - first[1]) > 1) ?? [first[0], first[1] + 1];
  const L = Math.hypot(ahead[0] - first[0], ahead[1] - first[1]), side = [-(ahead[1] - first[1]) / L, (ahead[0] - first[0]) / L];
  let i = trail.length - 1, at = trail[i], left = 0, spare = 0;
  for (let k = 0; k < n; k++) {
    left = k ? gap : 0;
    while (left > 0 && i > 0) {
      const b = trail[i - 1], d = Math.hypot(b[0] - at[0], b[1] - at[1]);
      if (d > left) { at = [at[0] + ((b[0] - at[0]) * left) / d, at[1] + ((b[1] - at[1]) * left) / d]; left = 0; } else { at = b; left -= d; i--; }
    }
    if (left > 0) { spare++; const s = (spare % 2 ? 1 : -1) * Math.ceil(spare / 2) * gap; out.push([at[0] + side[0] * s, at[1] + side[1] * s]); } else out.push([...at]);
  }
  return out;
}

/** Does this thing cover enough of someone standing at (x, feet) to have to fade? A thing they stand in front of never does, nor one that hangs clear over their head (`low`). `soon`: how little of them it takes, for a thing they could be lost behind (9 of their 24, unless it says). */
export const hides = (q, x, feet) => feet < q.base && (q.low == null || feet - 22 < q.low) && feet - (q.soon ?? 9) > q.top && x + 5 > q.x && x - 5 < q.x + q.w;

/**
 * Bind the bodies to a tilted map. things: ui/tilt.js tiltSite's, in the order they are drawn in `.tm-stand`. op(id): a runner, or null.
 * team(): the ids walking with the crew. perch: the id of whoever is at the next tower's window, or null. walked(): the points walked so far.
 * pace(): the watch's speed (1 normal, lower faster), for the walk.
 * pits: [{ x, y, w, h }] nobody is thrown into (the drop between two roofs). reduced(): hold every pose.
 */
export function createBodies(svg, { things, op, team, perch = null, pits = [], walked, reduced, pace = () => 1 }) {
  const tokens = svg.querySelector('.sp-tokens'), stand = svg.querySelector('.tm-stand'), windowed = svg.querySelector('.tm-perch');
  const nodes = [...stand.children], tall = things.map((q, i) => ({ q, g: nodes[i], hid: false })).filter((x) => x.q.fades);
  const all = new Map(), fallen = [], later = [];
  let slow = false, turnNo = 0; // see frame()
  let time = 0, uid = 0, seed = 0, trail = [...walked()], was = null, walls = [], plans = [];
  const after = (ms, f) => later.push({ t: time + ms / 1000, f });
  // Where a token is drawn now: read off the page while it is on its way, and kept while it stands.
  const seen = new WeakMap(), rest = (t) => { const m = /^translate\(([-\d.e]+)px, ([-\d.e]+)px\)$/.exec(t); return m ? [Number(m[1]), Number(m[2])] : null; };
  const where = (g) => {
    const t = g.style.transform, k = seen.get(g), end = rest(t);
    if (k && k.t === t && k.still) return k.at;
    const m = new DOMMatrixReadOnly(getComputedStyle(g).transform), at = [m.e, m.f];
    seen.set(g, { t, at, still: !!end && Math.abs(at[0] - end[0]) < 0.01 && Math.abs(at[1] - end[1]) < 0.01 && k?.t === t });
    return at;
  };
  const fighting = () => svg.classList.contains('is-fight');

  // ---- making a body
  function add(id, g) {
    const who = op(id), cls = g.getAttribute('class'), kind = who ? null : g.dataset.kind ? g.dataset.kind : cls.includes('sp-npc') ? 'passer' : cls.includes('fs-knot') ? 'swarmDrone' : (/fs-foe--(?!heavy)(\w+)/.exec(cls) ?? [])[1] ?? 'hired';
    if (!who && !g.dataset.unit && !g.dataset.met) return;
    const n = ++uid, m = el('g', 'fb'), ring = el('ellipse', `fb__ring${who ? '' : ' is-foe'}`), body = el('g', 'fb__body');
    const u = { id, n, g, m, ring, el: body, kind, ours: !!who, v: 0, off: (n * 2.37) % 9, shove: 0, fall: 0, down: false, dx: 0, at: where(g), sx: 0, sy: 0, kx: 0, ky: 0, kz: 0, jx: 0, ex: {}, face: who ? 1 : -1, cls: '' };
    ring.setAttribute('cy', FEET); ring.setAttribute('rx', 7.4); ring.setAttribute('ry', 3.1);
    m.append(ring, body);
    const mach = MACHINE[kind], art = `foe-${seed}-${id.slice(2)}`;
    if (mach) {
      Object.assign(u, { mach, tilt: 0, kick: 0, hop: 0, sink: 0 }); const s = mach.size;
      if (mach.bodies) { // a swarm: one enemy, several small drones, each on its own bob
        const k = mach.bodies[0] + (n % (mach.bodies[1] - mach.bodies[0] + 1));
        body.innerHTML = Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2 + n, r = i ? 6.5 + (i % 2) * 3 : 0; return `<g data-bx="${(Math.cos(a) * r).toFixed(1)}" data-by="${(Math.sin(a) * r * 0.5).toFixed(1)}"><ellipse rx="3" ry="1.1" fill="#04060a" opacity=".5"/><g class="hull">${mach.art()}</g></g>`; }).join('');
        u.bits = [...body.children].map((b) => ({ g: b, hull: b.lastChild, x: +b.dataset.bx, y: +b.dataset.by }));
      } else {
        body.innerHTML = `<ellipse rx="${s * 0.36}" ry="${s * 0.12}" fill="#04060a" opacity=".5"/><g class="hull">${paint(bareMachine(mach.art(art))).replace('<svg ', `<svg x="${-s / 2}" y="${-s * 0.93}" width="${s}" height="${s}" overflow="visible" `)}</g>`;
        u.hull = body.querySelector('.hull');
      }
    } else {
      const wear = WEAR[kind], kit = who ? kitOf(who) : null, w = kit?.weapon, piece = !!who && !w, person = who ?? { id: art, name: `${kind} ${id.slice(2)}`, age: 30, traits: [], stats: {}, gear: {}, role: 'combat', ...(kind === 'passer' ? {} : { wear: wear ?? WEAR.hired }) };
      const own = who ? w && gearArt(w, { carrier: who, bare: true, detail: false }) : kind === 'drone' ? gearArt({ type: 'assault' }, { bare: true, detail: false }) : null;
      const hold = w?.type === 'bow' || w?.type === 'pistol' ? w.type : 'long', fig = figure(person, { id: `fb${n}-${Math.round(time * 1000)}`, build: 'sd', style: 'cool', kit: wear?.armour ? 'armour' : 'street' }).replace('<svg ', '<svg x="-60" y="-200" width="120" height="210" ');
      const f = u.f = new Fighter(w?.type === 'nunchaku' ? 'nun' : 'gun', body, paint(fig), own ? paint(inner(own)) : piece ? STREET_PIECE : GUNS[kind] ?? SMG, own ? hold : piece ? 'pistol' : 'long');
      u.w = w?.type ?? (piece ? 'pistol' : 'smg'); if (kit) dress(u, kit, own, who); f.face = u.face; f.phase = n; f.idle = (o, t) => idle(u, o, t);
      u.bare = kind === 'passer'; if (u.bare) f.w.gun.style.display = 'none'; // staff, a passer-by: nothing in their hands
      if (wear?.shield) f.j.root.g.append(el('g', '', SHIELD));
    }
    u.perch = id === perch && !!windowed;
    if (u.perch) { ring.remove(); windowed.append(m); } else stand.append(m);
    // Already on the ground as the map is drawn: lying there, with no fall to watch.
    if (u.f && g.classList.contains('is-down')) { u.down = true; u.f.pose(LYING, 240); u.f.update(0, 0, true); body.classList.add('is-shut'); u.dx = u.face * 9; }
    all.set(id, u);
  }

  // ---- what a runner carries (ui/fightkit.js): their tool in their hands until there is a fight, their weapon then; the other one is on their
  // back or hip meanwhile. Whoever has no weapon walks with empty hands and pulls a small gun, or puts their fists up, when it comes to it.
  function dress(u, kit, own, who) {
    const f = u.f, root = f.j.root.g, put = (html, before) => { if (!html) return null; const g = el('g', 'fk', html); root.insertBefore(g, before); return g; }, k = u.kit = { fists: kit.fists, tool: f.kind === 'nun' && kit.tool === 'deck' ? (kit.medkit ? 'medkit' : null) : kit.tool, medkit: kit.medkit, piece: !kit.weapon, hold: f.hold, mode: 'gun' };
    const first = root.firstChild; put(kit.back, first);
    k.deckBack = put(kit.deck, first); k.kitHip = put(kit.kit, f.j.armN.g); put(kit.front, f.j.armN.g);
    if (own && k.tool && !['pistol', 'nunchaku'].includes(kit.weapon.type)) k.slung = put(slungArt(paint(inner(own))), first);
    if (f.w.gun) { k.arms = el('g', 'fk-gun'); if (f.hold !== 'bow') k.arms.setAttribute('transform', `scale(${GRIP})`); k.arms.append(...f.w.gun.childNodes); f.w.gun.append(k.arms); if (k.tool === 'deck') { k.deck = el('g', 'fk', DECK_HELD); f.w.gun.append(k.deck); } }
    if (kit.medkit) { k.bag = el('g', 'fk', KIT_HELD); f.j.armNe.g.append(k.bag); }
    if (kit.drone) { k.drone = el('g', 'fk fk-drone', DRONE); u.el.append(k.drone); }
    const look = lookOf(who), on = (host, html) => { if (!html) return null; const g = el('g', 'fk', html); host.append(g); return g; }, face = f.j.head.g.querySelector('.pf-face').parentNode;
    on(face, look.face); k.up = on(face, look.up); k.down = on(face, look.down); on(f.j.armNe.g, look.wrist); on(f.j.armN.g, look.upper); put(look.spine, f.j.armN.g);
    if (k.bag) f.j.armNe.g.append(k.bag);
    wield(u, 'gun', true); goggles(u, false);
  }
  /** A tech's goggles: over the eyes while they work, up on the forehead otherwise. */
  function goggles(u, down) { const k = u.kit; if (!k.up || k.eyes === down) return; k.eyes = down; k.up.style.display = down ? 'none' : ''; k.down.style.display = down ? '' : 'none'; }
  /** mode: 'gun' (their weapon, or fists), 'deck', 'medkit', or 'free' (nothing in their hands). */
  function wield(u, mode, first = false) {
    const k = u.kit; if (k.mode === mode && !first) return; k.mode = mode;
    const show = (g, on) => { if (g) g.style.display = on ? '' : 'none'; }, away = mode === 'deck' || mode === 'medkit', f = u.f;
    show(k.arms, mode === 'gun' && !k.fists); show(k.deck, mode === 'deck'); show(k.deckBack, mode !== 'deck'); show(k.bag, mode === 'medkit'); show(k.kitHip, mode !== 'medkit'); show(k.slung, away);
    const hold = mode === 'deck' ? 'tool' : k.hold; if (f.hold !== hold) { f.hold = hold; if (f.w.gun) { f.w.gun.setAttribute('transform', ''); f.was?.delete(f.w.gun); } }
  }
  /** What is in their hands now. */
  function hands(u, lying) {
    const k = u.kit; if (!k) return;
    const act = actOf(u), drawn = fighting() || u.perch || u.armed > time || !!played.get(u.id)?.foe;
    wield(u, lying ? 'free' : drawn ? 'gun' : k.tool === 'deck' && act === 'work' ? 'deck' : k.medkit ? 'medkit' : k.piece ? 'free' : 'gun');
    goggles(u, act === 'work' && !lying);
    if (k.drone) { const t = still() ? 0 : time + u.off; k.drone.style.display = lying ? 'none' : ''; k.drone.setAttribute('transform', `translate(${(-44 + 3 * Math.sin(t * 1.3)).toFixed(1)} ${(-158 + 5 * Math.sin(t * 2.4)).toFixed(1)}) rotate(${(u.f.run * 10).toFixed(1)})`); }
  }
  /** The arms that go with it, over whatever the legs do; null where their weapon has them. */
  function carrying(u) {
    const k = u.kit, act = actOf(u), f = u.f; if (!k || k.mode === 'gun' || f.kind === 'nun') return null;
    const b = Math.sin((time + u.off) * 5.2), s = f.run ? Math.sin(f.phase) : 0;
    if (k.mode === 'deck') return { gx: 9 + (f.run ? 0 : b * 0.4), gy: 27 + b * 0.5, ga: -6, head: 12 };
    if (act && act !== 'hide') return null;
    const free = act === 'hide' ? { armN: 44, armNe: 74, armF: 36, armFe: 80 } : f.run ? { armN: 8 - 42 * s, armNe: 72, armF: 8 + 42 * s, armFe: 72 } : { armN: 6 + 2 * b, armNe: 14, armF: -4, armFe: 16 };
    return { ...FREE, ...free, ...(k.mode === 'medkit' ? { armN: f.run ? 6 - 14 * s : 5, armNe: f.run ? 10 : 6 } : {}) };
  }

  // ---- what a body does. Where the rules say someone has cover, they use it: down on a knee behind it, coming up now and then to aim at
  // whoever is nearest; told to hunker, or suppressed, they stay down. In the open they stand and aim.
  // A run's moment acted out (ui/runscenes.js): where each of them goes (`way`), what they do there (`act`), whom they look at or aim at. An
  // officer waiting on a post has theirs on the token (data-act).
  const played = new Map(), part = (id) => { if (!played.has(id)) played.set(id, {}); return played.get(id); };
  const actOf = (u) => played.get(u.id)?.act ?? u.g?.dataset.act ?? null, FREE = { fn: 1, ff: 1 }, EMPTY = new Set(['work', 'torch', 'talk', 'hands']);
  const armsOf = (act, t) => { const s = Math.sin(t * 13), b = Math.sin(t * 2.6); return act === 'work' ? { armN: 66 + 7 * s, armNe: 36, armF: 58 - 7 * s, armFe: 40 } : act === 'torch' ? { armN: 58, armNe: 40, armF: 8, armFe: 18 } : act === 'hands' ? { armN: 118, armNe: 62, armF: 112, armFe: 66 } : { armN: 26 + 18 * Math.max(0, b), armNe: 62 + 14 * b, armF: 10, armFe: 22 }; };
  function acted(u, o, t) {
    const act = actOf(u); if (!act || u.mach) return false;
    if (act === 'hide') { Object.assign(o, DUCK, { rr: 26 + Math.sin(t * 2.3), head: -16 + 5 * Math.sin(t * 0.9 + u.off) }, u.f.kind === 'nun' ? { armN: 58, armNe: 92, armF: 46, armFe: 96 } : { gx: 9, gy: 19, ga: -46 }); return true; }
    Object.assign(o, FREE, armsOf(act, t), act === 'work' ? { ...KNEE, rr: 15, head: 7 + 3 * Math.sin(t * 2.3) } : { legN: 20, legNk: 18, legF: -14, legFk: 12, rr: 2, head: 4 * Math.sin(t * 1.3 + u.off) });
    return true;
  }
  const along = (way, k) => { let left = k * way.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - way[i][0], p[1] - way[i][1]), 0); for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (left <= d && d > 0) return [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; left -= d; } return way.at(-1); };
  function playParts() {
    for (const [id, c] of played) {
      const u = all.get(id); if (!u || u.by || u.down) continue;
      if (c.way) { c.t ??= time; const q = along(c.way, still() ? 1 : clamp((time - c.t) / c.secs, 0, 1)); u.sx = q[0] - u.at[0]; u.sy = q[1] - u.at[1]; }
      u.foe = c.foe ? all.get(c.foe) ?? null : null;
      if (c.eye && u.v < 8) turn(u, c.eye[0] - u.at[0] - u.sx);
    }
  }
  const LYING = { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 };
  const SLUNG = { d: 1, rr: -96, legN: 62, legNk: 30, legF: 48, legFk: 34, armN: 150, armNe: 8, armF: 138, armFe: 10, head: -26, gx: 12, gy: 26, ga: 12 };
  const inPlan = (u) => plans.find((p) => p[u.id])?.[u.id] ?? null;
  const covered = (u) => plans.some((p) => { const q = p[u.id]; return q?.at && Math.hypot(q.at[0] - u.at[0], q.at[1] - u.at[1]) < 3 && !!q.cover && q.cover !== 'open'; });
  const floored = (u) => u.g.classList.contains('is-down') || u.g.classList.contains('is-dead');
  const out = (u) => u.down || floored(u); // whoever is on the ground stays there, whatever the shot in flight says
  function ready(u, o, t) {
    const foe = u.foe, f = u.f, low = u.g.classList.contains('fs-hunker') || u.g.classList.contains('is-ducked'), cov = low || covered(u);
    u.low = cov;
    if (!foe) return false;
    const x = foe.at[0] + foe.sx - u.at[0] - u.sx, dy = foe.at[1] - u.at[1], a = clamp(Math.atan2(dy, Math.max(6, Math.abs(x))) * DEG, u.perch ? -70 : -38, u.perch ? 70 : 38);
    const c = reduced() ? 4 : (t + u.off * 1.7) % 6.2, b = Math.sin(t * 2.3), near = Math.hypot(x, dy) < 26;
    if (f.kind === 'nun') {
      if (!cov) return false;
      f.whirl = 0; const up = !low && c > 4;
      Object.assign(o, up ? KNEE : DUCK, { rr: up ? 14 : 24, head: up ? -8 + 7 * Math.sin(t * 1.4) : -14, armN: 58 + 3 * b, armNe: 92, armF: 46, armFe: 96 });
      return true;
    }
    const bow = f.hold === 'bow' ? 13 : 0, gx = f.hold === 'pistol' ? 25 : 14, up = u.perch || (!low && (near || c > 2.4));
    if (cov) Object.assign(o, up ? KNEE : DUCK, up ? { rr: 7 + a * 0.1, gx, gy: 6 + b * 0.6, ga: a + b * 1.1, head: a * 0.2, pump: bow } : { rr: 24 + b, gx: 9, gy: 19 + b * 0.6, ga: bow ? 34 : -46, head: -15 + 5 * Math.sin(t * 0.9 + u.off) });
    else if (u.perch || c > 1.5) Object.assign(o, { legN: 40, legNk: 34 + 2 * b, legF: -32, legFk: 16, rr: 6 + a * 0.1, gx, gy: 7 + b * 0.8, ga: a + b * 1.4, head: a * 0.2, pump: bow });
    else Object.assign(o, { legN: 34, legNk: 32 + 2 * b, legF: -28, legFk: 20, rr: 7, gx: 11, gy: 16 + b, ga: 30, head: 5 * Math.sin(t * 1.7) });
    return true;
  }
  // With nobody to aim at: weight goes from foot to foot, the head looks about, and the nunchaku is swung in slow turns and caught again.
  function idle(u, o, t) {
    if (u.down || acted(u, o, t)) return;
    const held = ready(u, o, t); if (acts.hold(u, o, t) || held) return;
    const w = Math.sin(t * 1.5), b = Math.sin(t * 3.1);
    o.legN += 7 * w; o.legNk += 9 * Math.max(0, w) + 3 * b; o.legF += 6 * w; o.legFk += 9 * Math.max(0, -w); o.rr += 3 * w; o.head += 9 * Math.sin(t * 0.63 + u.off) * Math.max(0, Math.sin(t * 0.31));
    if (u.f.kind !== 'nun') { if (u.f.hold === 'pistol') { o.gx += 6; o.ga += 14; } o.gy += 2.4 * b; o.ga += 5 * Math.sin(t * 0.8 + 1); return; }
    const c = t % 5.4, spin = c < 3.3 && !reduced(), k = c * 3.4;
    if (!u.swinging) u.f.whirl = spin ? 560 + 160 * w : 0;
    if (spin) Object.assign(o, { armN: 66 + 16 * Math.sin(k), armNe: 48 + 16 * Math.cos(k), armF: 34 + 6 * w, armFe: 62 });
    else Object.assign(o, { armN: 40 + 5 * b, armNe: 96, armF: 52, armFe: 88 });
  }
  const turn = (u, dx) => { if (Math.abs(dx) > 1.5) { u.face = Math.sign(dx); if (u.f) u.f.face = u.face; } };
  const look = (u, q) => { const dx = q[0] - u.at[0]; turn(u, dx); return clamp(Math.atan2(q[1] - u.at[1], Math.abs(dx)) * DEG, u.perch ? -70 : -52, u.perch ? 70 : 52); };
  const still = () => reduced();
  function aim(u, q, hold = 1.1) {
    if (out(u)) return;
    const a = look(u, q), f = u.f;
    if (u.mach) { u.kick = 1; return; }
    if (f.kind !== 'gun') return;
    u.aimed = time + hold;
    if (f.hold === 'bow') after(170, () => { f.vel.pump = 0; if (f.base) f.base.pump = 0; });
    f.pose({ pump: f.hold === 'bow' ? 17 : 0, gx: f.hold === 'pistol' ? 26 : 14, gy: 8, ga: a, rr: a * 0.12 + 5, ...(u.low ? KNEE : { legN: 38, legNk: 34, legF: -34, legFk: 12 }), head: a * 0.2 }, 900);
  }
  const kick = (u, big) => { if (out(u) || still()) return; if (u.mach) { u.kick = 1.4; return; } if (u.f.hold === 'bow') return; const v = u.f.vel; v.gx -= big ? 460 : 260; v.ga -= big ? 760 : 360; v.rr -= big ? 260 : 90; };
  const flinch = (u, from, hard) => {
    if (out(u) || still()) return;
    if (from) look(u, from);
    u.m.classList.add('is-hot'); after(70, () => u.m.classList.remove('is-hot')); u.shove = 0.35;
    if (u.mach) u.tilt = hard ? 20 : 12;
    else u.f.act([[0, { rr: hard ? -34 : -22, head: -24, gx: 4, gy: 20, ga: 34, armN: 24, armF: -24, ...(u.low ? DUCK : { legN: 48, legF: -10 }) }, 1500]], hard ? 0.22 : 0.12);
  };
  const duck = (u, from) => { if (out(u) || still()) return; if (from) look(u, from); if (u.mach) u.hop = 0.4; else u.f.act([[0, { rr: 34, legN: 66, legNk: 104, legF: -24, legFk: 78, head: 10, gy: 18 }, 1300]], 0.22); };
  /** Turned right round by a round that carries on, and shoved a little the way it goes. */
  const spin = (u, from, ms) => after(ms, () => { if (out(u) || still()) return; const way = Math.sign(u.at[0] - from[0]) || 1; turn(u, way * 5); u.sx += way * 3; });
  function swing(u, ms) {
    if (out(u) || !u.f || still()) return;
    u.armed = time + 1.6;
    if (u.f.kind !== 'nun') { u.f.act([[0, { gx: 2, ga: -50, rr: -14 }, 1400], [0.12, { gx: 20, ga: 30, rr: 24, legN: 58, legNk: 50, legF: -42 }, 2200]], 0.2); return; }
    u.swinging = true; u.f.whirl = 1500;
    after(ms * 0.35, () => { u.f.whirl = 0; u.f.nv = -1300; u.f.act([[0, { armN: 160, armNe: 30, rr: -14 }, 1500], [0.09, { armN: 40, armNe: 0, armF: 20, rr: 24, legN: 58, legNk: 50, legF: -42 }, 2200], [0.24, { armN: 118, armNe: 10, rr: 12, legN: 58, legNk: 50, legF: -42 }, 1800]], 0.14); });
    after(ms + 500, () => { u.swinging = false; });
  }
  const toss = (u, q) => { if (out(u) || still()) return; look(u, q); u.f?.act([[0, { rr: -24, gy: 2, ga: -46, legN: 40, legF: -26, head: -8 }, 700], [0.2, { rr: 26, gy: 16, ga: 24, legN: 54, legNk: 44, legF: -44 }, 1500]], 0.2); };
  const kneel = (u, q, ms) => { if (out(u) || !u.f || still()) return; if (q) look(u, q); u.f.act([[0, { rr: 34, legN: 62, legNk: 84, legF: -30, legFk: 60, gy: 22, ga: 30 }, 700]], ms / 1000); };
  const middle = (ids = []) => { const at = ids.map((id) => all.get(id)?.at).filter(Boolean); return at.length ? [0, 1].map((i) => at.reduce((t, q) => t + q[i], 0) / at.length) : null; };

  const acts = createActs({ all, after, aim, kick, duck, turn, look, kneel, out, still, middle, solid: [...things.filter((q) => (!q.through || q.kind === 'glass') && !q.flat && q.z > 4 && q.low == null), ...pits] });
  /** One step of the stage's round (ui/fightstage.js run), as it plays. A hit on a token that flashes (`is-struck`) is met in tick. */
  function step(s) {
    const get = (id) => all.get(id === 'perch' ? perch : id), A = get(s.from ?? s.id), B = get(s.to), pa = A && [...A.at], pb = B && [...B.at];
    if (s.do === 'domeEnd') acts.rest();
    if (!(s.dur > 0) || acts.step(s, A, B, pa, pb)) return; // what they do for each move: ui/fightacts.js
    switch (s.do) {
      case 'fire': {
        if (!A || !B) break;
        const land = s.hitAt ?? s.dur * (s.close ? 0.8 : 0.9);
        // A round that goes on from a body it hit (a bounce, a bank, an arrow through): that enemy was shot, they don't shoot. The bounce spins them.
        if (s.thin || (s.star && s.from !== s.star && s.look !== 'slash')) {
          B.from = pa; B.hard = !!s.strong || s.look === 'ricochet';
          if (!s.hit && !s.fell) after(land, () => duck(B, pa)); else if (s.look === 'ricochet') spin(B, pa, s.dur + 70);
          break;
        }
        aim(A, pb);
        if (s.look === 'ricochet') { kick(A, true); B.from = pa; B.hard = true; if (s.hit || s.fell) spin(B, pa, s.dur + 70); else after(land, () => duck(B, pa)); break; }
        if (s.close || s.counter) { look(B, pa); swing(A, s.hitAt ?? s.dur); } else if (s.leaves == null) kick(A, A.w === 'shotgun'); // else the gun jumps as each round leaves it (recoil)
        B.from = pa; B.hard = !!s.strong;
        if (!s.hit && !s.fell) after(land, () => duck(B, pa));
        break;
      }
      case 'coneBlast': if (A && s.aim) { aim(A, s.aim); kick(A, true); } break;
      case 'rake': { const q = middle(s.targets); if (A && q) aim(A, q, s.dur / 1000 + 6); break; } // and keeps firing until the round is over
      case 'fragBlast': case 'frostCloud': { const q = middle(s.targets); if (A && q) toss(A, q); break; }
      case 'chainHit': case 'shard': case 'shock': case 'tick': if (B && !s.fell) after(s.dur * 0.45, () => flinch(B, null, false)); break;
      case 'special': { const t = all.get(s.targets?.[0]); if (A && t) aim(A, t.at); break; }
      case 'jumpStart': case 'aura': if (A && B) kneel(A, A === B ? null : pb, s.dur); break;
      case 'patch': if (A) kneel(A, middle(s.targets), s.dur); break;
      case 'perchShot': if (A && B === undefined) { const w = get('perch'); if (!w) break; aim(A, w.at); kick(A, false); after(s.dur * 0.5, () => { if (s.down) w.lost = true; else if (s.hit) flinch(w, pa, true); else duck(w, pa); }); } break;
      default: break;
    }
  }

  // ---- drawing them
  function person(u, dt, dx) {
    const f = u.f, down = floored(u) || !!u.lost, hold = u.by; u.shove = Math.max(0, u.shove - dt);
    u.hurt ||= down; f.limp = u.hurt && !down ? 0.8 : 0;
    const lying = down || !!hold;
    if (lying && !u.down) { if (still() || hold) { u.fall = 0; f.pose(LYING, 240); f.el.classList.add('is-shut'); } else { u.fall = 0.0001; f.clip = null; f.whirl = 0; f.pose({ d: 1, rr: -72, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 160); } }
    if (!lying && u.down) { f.base = null; f.el.classList.remove('is-shut'); u.fall = 0; }
    u.down = lying;
    if (f.w?.gun && !u.bare) f.w.gun.style.display = u.dropped || (lying && !u.fall) || (EMPTY.has(actOf(u)) && u.kit?.mode !== 'deck') ? 'none' : ''; // whoever fell has dropped it
    let air = 0;
    if (lying) {
      f.run = 0;
      if (hold) { f.pose(SLUNG, 240); f.el.classList.add('is-shut'); u.fall = 0; }
      if (u.fall) { u.fall += dt; const k = clamp(u.fall / 0.42, 0, 1); air = 70 * 4 * k * (1 - k); if (k >= 1) { u.fall = 0; f.pose(LYING, 240); f.el.classList.add('is-shut'); } }
      u.dx += ((hold ? 0 : f.face * 9) - u.dx) * (still() ? 1 : Math.min(1, dt * 7));
    } else {
      u.dx *= Math.exp(-dt * 12);
      const go = u.v > 12 && !u.shove && !still();
      if (go) { if (Math.abs(dx) / dt > 7 && !f.clip) turn(u, dx); u.aimed = 0; }
      f.run = go ? clamp(u.v / 90, 0.55, 1) : 0;
      if (go || !(u.aimed > time)) f.base = null;
      if (go && EMPTY.has(actOf(u))) f.pose({ ...FREE, ...armsOf(actOf(u) === 'work' ? 'talk' : actOf(u), time) }, 400);
    }
    hands(u, lying);
    const held = lying || f.clip || u.aimed > time ? null : carrying(u); if (held) f.pose({ ...f.base, ...held, ...(u.kit.mode === 'deck' ? { fn: 0, ff: 0 } : {}) }, 420);
    if (!u.iced || lying) f.update(dt, still() ? 0 : time + u.off, still());
    f.el.classList.toggle('is-left', f.face < 0);
    // Over a shoulder: they ride at the carrier's back, feet first.
    const lift = hold ? -13 : 0;
    u.el.setAttribute('transform', `translate(${u.dx.toFixed(2)} ${(FEET + (u.perch ? 5 : 0) - air * S + lift).toFixed(2)}) scale(${(f.face * S).toFixed(4)} ${S.toFixed(4)})`);
  }
  function machine(u, dt) {
    const m = u.mach, down = floored(u), t = still() ? 0 : time; u.down = down;
    u.tilt *= Math.exp(-dt * 7); u.kick *= Math.exp(-dt * 9); u.hop = Math.max(0, u.hop - dt); u.sink += ((down ? 1 : 0) - u.sink) * (still() ? 1 : Math.min(1, dt * 6));
    u.el.setAttribute('transform', `translate(0 ${FEET}) scale(${SIZE})`);
    if (u.bits) {
      u.bits.forEach((b, i) => {
        const q = still() ? 0 : Math.sin(t * 1.7 + i * 2.1) * 1.6, y = -(m.hover + (i % 3) * 3 + Math.sin(t * 3.1 + i * 1.7) * 1.3) * (1 - u.sink);
        b.g.setAttribute('transform', `translate(${(b.x + q * (1 - u.sink)).toFixed(2)} ${b.y})`); b.hull.setAttribute('transform', `translate(0 ${y.toFixed(2)}) rotate(${(u.tilt * (i % 2 ? 1 : -1) + u.sink * (i % 2 ? 24 : -31)).toFixed(1)})`);
      });
      return;
    }
    const walk = u.v > 8 && !m.hover && !still() ? Math.abs(Math.sin(t * 11)) * 1.6 : 0, fly = m.hover * (1 - u.sink) + (m.hover && !down ? Math.sin(t * 2.6 + u.off) * 1.1 : 0), breathe = down || m.hover ? 0 : Math.sin(t * 2.2 + u.off) * 0.35;
    u.hull.setAttribute('transform', `translate(${(-u.face * u.kick * 1.8).toFixed(2)} ${(-fly - walk - breathe + (u.hop ? 2 : 0) + u.sink * (m.hover ? 1 : 3)).toFixed(2)}) rotate(${(u.tilt * -u.face + u.sink * 13).toFixed(1)}) scale(${m.side ? m.side * u.face : 1} ${(1 - u.sink * 0.22).toFixed(3)})`);
  }

  // The loose barriers the rules put down for cover (ui/fightstage.js marks) stand up, and take their turn in depth: one in front of someone
  // hides their legs.
  function marks() {
    for (const w of walls) w.m.remove();
    walls = [...svg.querySelectorAll('.fs-barrier')].map((r) => {
      const [, x, y, a] = /translate\(([-\d.e]+) ([-\d.e]+)\) rotate\(([-\d.e]+)/.exec(r.getAttribute('transform')).map(Number), full = r.classList.contains('fs-barrier--full');
      const c = Math.abs(Math.cos(a / DEG)), s = Math.abs(Math.sin(a / DEG)), l = full ? 16 : 13, w = l * c + 4 * s, deep = l * s * 0.34 + 2.4 * c, h = full ? 15 : 10.5, b = y + 2.6 + deep / 2, x0 = x - w / 2;
      const m = el('g', 'fb-barrier', `<ellipse cx="${x}" cy="${b}" rx="${w * 0.62}" ry="2.4" fill="#04060a" opacity=".5"/><rect x="${x0}" y="${b - h}" width="${w}" height="${h}" fill="#343c4b"/><rect x="${x0}" y="${b - h - deep}" width="${w}" height="${deep}" fill="#5a657a"/><path d="M${x0} ${b - h}h${w}" stroke="#8995aa" stroke-width=".6"/><path d="M${x0} ${b - h * 0.42}h${w}" stroke="#b08f34" stroke-width="1.2" stroke-dasharray="2.4 1.8"/>`);
      stand.append(m);
      return { m, at: [x, b - 6.5], base: b };
    });
  }

  // Two fighters in reach of each other stand almost on one spot; side by side their bodies would hide one another. The picture (never the
  // rules' spot) steps aside, enough to see both. With nothing else to do, everyone faces the nearest person against them.
  function apart(dt, ease) {
    const up = [...all.values()].filter((u) => !u.down && !u.hidden && !u.perch);
    for (const u of all.values()) { u.want = 0; u.high = 0; u.foe = null; }
    for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) {
      const a = up[i], b = up[j], need = ((a.mach?.size > 25 || b.mach?.size > 25) ? 24 : 17) * SIZE, dy = Math.abs(a.at[1] - b.at[1]);
      if (dy > 15) continue;
      const dx = b.at[0] - a.at[0], side = Math.abs(dx) < 0.6 ? (a.ours ? -1 : 1) : Math.sign(dx), gap = need * (1 - (dy / 15) ** 2 * 0.5) - Math.abs(dx);
      if (gap > 0) { a.want -= (side * gap) / 2; b.want += (side * gap) / 2; }
    }
    // The fallen stay where they lie: whoever a run's moment left on the floor too, as a fight starts over them.
    for (const u of all.values()) { u.want = clamp(u.want, -13, 13); if (u.down && !u.by) { u.want = u.sx; u.high = u.sy; } if (u.joins) u.joins = !fallIn(u, dt); else shift(u, ease, still() ? 1e3 : (ASIDE / Math.max(0.05, pace())) * dt); }
    const target = middle([...all.values()].filter((u) => !u.ours && !u.down && !u.hidden).map((u) => u.id));
    for (const u of all.values()) {
      if (u.down || u.hidden) continue;
      if (u.perch) { if (target) u.foe = { at: target, sx: 0 }; } else {
        const w = u.low && walls.find((q) => Math.hypot(q.at[0] - u.at[0], q.at[1] - u.at[1]) < 14 && Math.abs(q.at[0] - u.at[0]) > 2.5), s = w ? Math.sign(w.at[0] - u.at[0]) : 0; // never with their back to their own barrier
        let d = 1e9;
        for (const o of up) if (o.ours !== u.ours) { const e = Math.hypot(o.at[0] - u.at[0], o.at[1] - u.at[1]) + (s && Math.sign(o.at[0] - u.at[0]) !== s ? 500 : 0); if (e < d) { d = e; u.foe = o; } }
      }
      if (u.foe && u.v < 6 && !(u.aimed > time) && !u.f?.clip) { const x = u.foe.at[0] + u.foe.sx - u.at[0] - u.sx; if (Math.abs(x) > 5) turn(u, x); }
    }
  }
  function follow(u) { // the bar and the badges go with the body
    if (u.by) return;
    const x = u.sx + u.kx, y = u.sy + u.ky, v = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
    if (v !== u.moved) { u.moved = v; u.g.style.translate = v; }
  }
  function shift(u, ease, most) {
    u.sx += clamp(((u.want ?? 0) - u.sx) * ease, -most, most); u.sy += clamp(((u.high ?? 0) - u.sy) * ease, -most, most);
    follow(u);
  }
  /** Back into line at a jog from wherever they are, never in a dash; put somewhere else altogether (a new map, a long way off), they are simply there. */
  function fallIn(u, dt) {
    const to = [u.at[0] + u.want, u.at[1] + u.high], from = u.stood ?? to, far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const q = still() || far > 170 ? to : stepTo(from, to, (CATCH_UP / Math.max(0.05, pace())) * dt);
    u.sx = q[0] - u.at[0]; u.sy = q[1] - u.at[1]; follow(u);
    return Math.hypot(to[0] - q[0], to[1] - q[1]) < 0.5; // there
  }
  // Out of a fight the game walks the crew as a tight knot, which bodies would turn into a heap: they go in file instead, back along the way the
  // first of them came. Whoever went down in the fight is carried.
  function file(dt, ease) {
    const ids = team(), crew = ids.map((id) => all.get(id)).filter((u) => u && !u.hidden && !u.perch);
    if (!crew.length) return;
    const lead = [crew[0].at[0] + 5, crew[0].at[1] + 5], end = trail.at(-1); // siteplan.js slot: the first of the knot stands 5 up and left of its middle
    if (!end || Math.hypot(lead[0] - end[0], lead[1] - end[1]) > 60) trail = [lead]; // put somewhere else, not walked there
    else if (Math.hypot(lead[0] - end[0], lead[1] - end[1]) > 1) trail.push(lead);
    if (trail.length > 400) trail.splice(0, 100);
    const lame = crew.filter((u) => u.carry || u.g.classList.contains('is-down')), able = crew.filter((u) => !lame.includes(u));
    fileSpots(trail, able.length || crew.length).forEach((q, i) => { const u = (able.length ? able : crew)[i]; u.want = q[0] - u.at[0]; u.high = q[1] - u.at[1]; });
    lame.forEach((u, i) => { u.by = able.length ? able[i % able.length] : null; });
    for (const u of crew) if (!u.by) { u.foe = null; if (!played.get(u.id)?.way) fallIn(u, dt); }
  }
  /** Whoever the crew meets on a street, out of a fight (siteplan.js spawn): they turn to the nearest of them; a guard close by has their gun up. */
  function meet() {
    for (const u of all.values()) if (!u.ours && !u.down && !u.hidden) {
      let d = 1e9, o = null; for (const c of all.values()) if (c.ours && !c.perch) { const e = Math.hypot(c.at[0] - u.at[0], c.at[1] - u.at[1]); if (e < d) { d = e; o = c; } }
      u.foe = d < 44 && !u.bare && !u.g.classList.contains('sp-enemy--post') ? o : null; 
      if (u.g.dataset.act) { if (o && d < 90) turn(u, u.at[0] - o.at[0] - o.sx); else if (!still()) turn(u, Math.sin(time * 0.45 + u.off) > 0 ? 5 : -5); } // on a post with a torch: looking about, and the other way as the crew comes past
      else if (o && u.v < 6 && d < 90) turn(u, o.at[0] + o.sx - u.at[0]);
    }
  }
  /** Whoever is carried goes at their carrier's shoulder. */
  function shoulder(u) { const c = u.by, dx = c.at[0] + c.sx - c.face * 3 - u.at[0], dy = c.at[1] + c.sy + 0.4 - u.at[1]; u.sx = dx; u.sy = dy; u.face = u.f.face = c.face; const v = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`; if (v !== u.moved) { u.moved = v; u.g.style.translate = v; } }

  // Whoever stands lower on the map is nearer and drawn later, people and things alike; the fallen lie a little under anyone beside them.
  function sort() {
    const order = [...[...all.values(), ...fallen].filter((u) => !u.perch).map((u) => ({ m: u.m, n: u.n, base: u.at[1] + u.sy + FEET + (u.by ? 0.5 : u.down ? -1 : 0) })), ...walls.map((w, i) => ({ m: w.m, n: -i, base: w.base }))].sort((a, b) => a.base - b.base || a.n - b.n);
    let next = null, slot = things.length; // from the nearest back: `next` is what the body goes in front of in the page
    for (const o of order.reverse()) {
      let i = slot; while (i > 0 && things[i - 1].base > o.base) i--;
      if (i !== slot) { slot = i; next = nodes[i]; }
      if (o.m.nextSibling !== next) stand.insertBefore(o.m, next);
      next = o.m;
    }
  }
  function fade() {
    const people = [...all.values()].filter((u) => !u.hidden && !u.perch);
    for (const x of tall) { const hid = people.some((u) => hides(x.q, u.at[0] + u.sx, u.at[1] + u.sy + FEET)); if (hid !== x.hid) { x.hid = hid; x.g.classList.toggle('is-through', hid); } }
  }

  function tick(dt) {
    time += dt; turnNo++;
    for (const x of later.filter((l) => l.t <= time)) { later.splice(later.indexOf(x), 1); x.f(); }
    const live = new Map([...tokens.children].map((g) => [g.dataset.op ?? g.dataset.unit ?? g.dataset.met, g]).filter(([id]) => id));
    for (const [id, u] of all) if (live.get(id) !== u.g) { all.delete(id); if (u.down && !live.has(id) && !u.by) { u.m.setAttribute('class', 'fb is-litter'); u.g = null; acts.nothingOn(u); fallen.push(u); } else u.m.remove(); } // whoever fell stays lying there once the fight is over
    for (const [id, g] of live) if (!all.has(id)) add(id, g);
    const fight = fighting(), ease = still() ? 1 : Math.min(1, dt * 7);
    if (fight !== was) { // the end of a fight: whoever is down is carried from here; the file forms behind the first of them again
      if (was) { acts.rest(); for (const u of all.values()) { u.carry = u.ours && u.down; u.aimed = 0; } trail = [...walked()]; plans = []; marks(); }
      for (const u of all.values()) if (fight) { u.carry = false; u.by = null; u.joins = u.ours && !u.down && !u.perch; } // from where they stood in the file, at a run: never that and their token's own run on top of each other
      was = fight;
    }
    for (const u of all.values()) { const q = where(u.g); u.px = q[0] - u.at[0]; u.py = q[1] - u.at[1]; u.at = q; const on = u.g.classList; u.hidden = on.contains('fs-hidden') || on.contains('is-gone') || (fight && on.contains('sp-enemy--post')); }
    if (fight) for (const u of all.values()) { const c = inPlan(u)?.carried, by = c && all.get(c); u.by = by && !by.down && u.g.classList.contains('is-down') && Math.hypot(by.at[0] - u.at[0], by.at[1] - u.at[1]) < 22 ? by : null; }
    const old = new Map([...all.values()].map((u) => [u, [u.sx, u.sy]]));
    if (fight) apart(dt, ease); else { file(dt, ease); meet(); playParts(); }
    for (const u of all.values()) if (u.by) shoulder(u);
    for (const u of all.values()) {
      u.stood = [u.at[0] + u.sx, u.at[1] + u.sy];
      const own = !fight || u.joins || (!u.down && Math.abs(u.want - u.sx) > 2.5); // in a fight a step aside moves their feet too, the last little of it apart
      const slide = own ? u.sx - old.get(u)[0] : 0, rise = own ? u.sy - old.get(u)[1] : 0, dx = u.px + slide, v = dt ? Math.min(200, Math.hypot(dx, u.py + rise) / dt) : 0;
      u.way = Math.hypot(dx, rise) > 0.05 ? Math.atan2(rise, dx) : null;
      u.v += (v - u.v) * Math.min(1, dt * 18);
      const struck = u.g.classList.contains('is-struck');
      if (struck && !u.struck) { flinch(u, u.from ?? null, !!u.hard); u.from = null; u.hard = false; }
      u.struck = struck;
      acts.frame(u, dt, time); follow(u); u.iced = u.sts.has('frozen');
      const cls = `fb${u.hidden ? ' is-hidden' : ''}${u.down ? ' is-down' : ''}${u.by ? ' is-carried' : ''}${u.ours ? '' : ' is-foe'}${u.iced ? ' is-iced' : ''}${u.g.classList.contains('is-lit') ? ' is-lit' : ''}${u.g.classList.contains('fs-hunker') ? ' is-low' : ''}${u.m.classList.contains('is-hot') ? ' is-hot' : ''}`;
      if (cls !== u.cls) { u.cls = cls; u.m.setAttribute('class', cls); }
      if (u.hidden) continue;
      u.m.setAttribute('transform', u.perch ? 'translate(0 0)' : `translate(${(u.at[0] + u.sx + u.kx + u.jx).toFixed(2)} ${(u.at[1] + u.sy + u.ky - u.kz).toFixed(2)})`);
      const calm = !u.busy && u.v < 6 && !u.fall && !u.shove && !u.f?.clip && !u.f?.whirl && !(u.aimed > time) && !(u.kick > 0.05) && !(u.hop > 0) && !(Math.abs(u.tilt) > 0.5);
      u.owed = (u.owed ?? 0) + dt;
      if (slow && calm && u.drawn && (turnNo + u.n) % 3) continue; // on a phone that can't keep up, whoever only stands there takes turns
      const d = Math.min(0.15, u.owed); u.owed = 0; u.drawn = true;
      if (u.mach) machine(u, d); else person(u, d, fight && !u.joins ? u.px : dx); // stepping aside, they keep facing whoever they fight
    }
    acts.fly(dt); sort(); fade();
  }

  let last = 0, on = true;
  // People standing about are drawn some 25 times a second, a fight in motion as often as the screen allows, up to about 40: the rest of the
  // time belongs to the round. A phone that can't keep up gets every other frame free (measured at 4x slowdown, 2026-12-22).
  const busy = () => [...all.values()].some((u) => u.v > 6 || u.busy || u.fall || u.shove || u.f?.clip || u.f?.whirl || u.kick > 0.05);
  let wait = 0, seenAt = 0, gap = 16;
  const frame = (now) => {
    if (!on || !svg.isConnected) { on = false; return; }
    requestAnimationFrame(frame);
    if (seenAt) gap += (Math.min(100, now - seenAt) - gap) * 0.05;
    seenAt = now; slow = gap > 23;
    if (last && now - last < wait - 2) return;
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016; last = now; tick(dt); wait = still() ? 100 : slow || !busy() ? 40 : 24;
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);

  // A pane of glass someone stands at is lit; shot out, it is cut from the glass standing there and its frame is left jagged.
  const lights = svg.querySelector('.fs-glassup'), cuts = svg.appendChild(el('defs')), panes = things.map((q, i) => ({ q, g: nodes[i] })).filter((x) => x.q.kind === 'glass'), Z = TILT.glass;
  /** list: [{ on: [x, y] on the glass, u: [x, y] along it, broken, held }]; half: half a pane's length. */
  function glass(list, half) {
    lights.replaceChildren(...list.filter((p) => p.held && !p.broken).map(({ on: [x, y], u }) => {
      const g = el('path', 'fs-glassup__lit'); g.setAttribute('d', Math.abs(u[0]) > 0.5 ? `M${x - half} ${y}h${half * 2}v${-Z}h${-half * 2}Z` : `M${x} ${y - half - Z}V${y + half}`); return g;
    }));
    cuts.replaceChildren();
    panes.forEach(({ q, g }, i) => {
      const flat = q.w > q.h, holes = list.filter((p) => p.broken && (flat ? Math.abs(p.on[1] - q.base) < 3 && p.on[0] > q.x - 1 && p.on[0] < q.x + q.w + 1 : Math.abs(p.on[0] - q.x - q.w / 2) < 3 && p.on[1] > q.y - 1 && p.on[1] < q.base + 1));
      if (!holes.length) { g.removeAttribute('clip-path'); return; }
      const cut = holes.map(({ on: [x, y] }) => { const a = x - half, w = half * 2, b = q.base; return flat ? `M${a} ${b - Z - 1}h${w}l-1 ${Z - 8}l2 6L${a + w * 0.7} ${b - 1.6}l${w * -0.2} -2.4L${a + w * 0.3} ${b - 1.4}L${a - 1} ${b - 4}l2 -7Z` : `M${x - 3} ${y - half - Z}h6v${w}h-6Z`; }).join('');
      const c = el('clipPath', '', `<path clip-rule="evenodd" d="M-300 -300H900V900H-300Z${cut}"/>`); c.id = `fb-cut-${i}`; cuts.append(c); g.setAttribute('clip-path', `url(#fb-cut-${i})`);
    });
  }

  return {
    /** The round's stage, and the one before it: where the rules have everyone, and who has cover. */
    cue: (stage) => { seed = stage?.seed ?? seed; plans = [stage?.units, plans[0]].filter(Boolean); },
    step, marks, glass, tick,
    /** The end of this one's gun, toward `to`: where their shot leaves from. Null where there is no gun to see (a machine, bare hands, the window). */
    muzzle: (id, to) => {
      const u = all.get(id); if (!u?.f || u.perch || u.bare || u.kit?.fists || u.f.kind !== 'gun' || out(u)) return null;
      const x = u.at[0] + u.sx, y = u.at[1] + u.sy, d = Math.hypot(to[0] - x, to[1] - y) || 1, r = (u.f.hold === 'long' ? 11 : 9) * (u.kit ? 1.2 : 1);
      return [x + ((to[0] - x) / d) * r, y + ((to[1] - y) / d) * r * 0.8 + (u.low ? 3 : -1)];
    },
    /** What they fire: a key of ui/fightrounds.js GUNS, or null for whoever shoots nothing (nunchaku, bare hands). */
    gun: (id) => { const u = all.get(id); return !u || u.bare || u.kit?.fists || u.f?.kind === 'nun' ? null : u.w ?? 'smg'; },
    /** Free to fire between moves: up, in the fight, and not keeping down, on the move, frozen or busy with something else. */
    idle: (id) => { const u = all.get(id); return !!u && !u.hidden && !u.perch && !out(u) && acts.free(u) && u.v < 12 && !u.f?.clip && !u.g.classList.contains('fs-hunker') && !u.g.classList.contains('is-ducked'); },
    aim: (id, at) => { const u = all.get(id); if (u) aim(u, at, 0.9); },
    /** The gun jumps in their hands; k: against a pistol's. */
    recoil: (id, k) => { const u = all.get(id); if (!u || out(u) || still()) return; if (u.mach) { u.kick = 1.3; return; } const v = u.f.vel; v.gx -= 260 * k; v.ga -= 330 * k; v.rr -= 90 * k; },
    dodge: (id, from) => { const u = all.get(id); if (u && !u.f?.clip && !u.iced) duck(u, from); },
    /** The point of their cover a round from `from` strikes: the barrier they keep behind, else just in front of them. Null in the open. */
    shelter: (id, from) => {
      const u = all.get(id); if (!u || u.perch || !covered(u)) return null;
      const x = u.at[0] + u.sx, y = u.at[1] + u.sy, w = walls.find((q) => Math.hypot(q.at[0] - u.at[0], q.at[1] - u.at[1]) < 14 && (q.at[0] - x) * (from[0] - x) >= 0), d = Math.hypot(from[0] - x, from[1] - y) || 1;
      return w ? [w.at[0], w.at[1] + 2] : [x + ((from[0] - x) / d) * 9, y + ((from[1] - y) / d) * 9 + 2];
    },
    /** How far this one's body stands aside of their spot, or null. */
    aside: (id) => { const u = all.get(id); return u && !u.perch && (u.sx || u.sy || u.kx || u.ky) ? [u.sx + u.kx, u.sy + u.ky] : null; },
    // ---- a moment of the run acted out (ui/runscenes.js)
    /** Where this one's body stands, the way it faces and, on the move, the angle it goes. Null for whoever can't be in a scene (hidden, carried, at the window). */
    spot: (id) => { const u = all.get(id); return !u || u.hidden || u.by || u.perch ? null : { at: [u.at[0] + u.sx, u.at[1] + u.sy], face: u.face, way: u.way ?? null }; },
    walk: (id, way, secs) => { Object.assign(part(id), { way, secs, t: null }); },
    /** act: work, hide, torch, talk, hands, or null to stand ready; eye: what they look at; foe: whom they aim at. */
    act: (id, act, eye = null, foe = null) => { Object.assign(part(id), { act, eye, foe }); },
    swing: (id, at) => { const u = all.get(id), v = all.get(at); if (!u || !v) return; played.get(id) && (played.get(id).act = null); look(u, [v.at[0] + v.sx, v.at[1] + v.sy]); swing(u, 160); },
    hit: (id, from) => { const u = all.get(id); if (u) flinch(u, from, true); },
    /** The scene is over: the crew falls in behind the first of them again. */
    scatter: (list) => { for (const id of list) played.delete(id); },
    forget: (id) => { played.delete(id); },
    get all() { return all; },
  };
}
