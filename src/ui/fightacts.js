// What the small people do during a move (2026-12-25, the owner: "Take all proposed"; docs/mockups/2026-12-25-moves-on-bodies). The stage's rings,
// tags, numbers and timings stay as they are; this is the acting on top of them. Picture only, and only in the new fight look.
//   step    hears each step as the stage plays it (ui/fightbodies.js step); true: the body's own reaction is replaced
//   HOLDS   how someone stands while a status lasts, over the pose they would have had (pure: `stance`)
//   frame   every frame: throws and shoves, judders, and what hangs on a body (flames, ice)
// Only a hit moves anyone: a miss is ducked, as everywhere else (ui/fightbodies.js).
const NS = 'http://www.w3.org/2000/svg', wave = Math.sin, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const node = (html, cls = '') => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); g.innerHTML = html; return g; };

/** Down on a knee; flat behind cover. Angles are ui/fightrig.js's channels: `fn` and `ff` take the near and far arm off the gun. */
export const KNEE = { legN: 86, legNk: 90, legF: -8, legFk: 98 }, DUCK = { legN: 104, legNk: 132, legF: -2, legFk: 116 };
const LOW = { gy: 26, ga: 50 }, WRIST = { fn: 0, gx: 4, gy: 30, ga: 62, ff: 1, armF: 58, armFe: 78, head: 16, rr: 8 };
const PALM = { gx: 0, gy: 30, ga: 70, ff: 1, armF: 92, armFe: 4, head: 0, rr: 14, legN: 48, legNk: 40, legF: -36, legFk: 10 };
const WIND = { rr: -26, ff: 1, armF: 168, armFe: 46, legN: 44, legF: -36, head: -8, gy: 26, ga: 44 }, THROW = { rr: 30, ff: 1, armF: 58, armFe: 0, legN: 58, legNk: 46, legF: -50, gy: 28, ga: 40 };

/** How someone stands while it lasts, the first of these they have: status -> (T, the time) => a pose. */
export const HOLDS = {
  brace: (T) => ({ legN: 62, legNk: 58, legF: -54, legFk: 16, rr: 24 + wave(T * 9), ff: 1, armF: 86, armFe: 10 + 2 * wave(T * 9), head: -10, gx: 8, gy: 22, ga: 30 }), // behind the plate they hold for someone
  ducked: (T) => ({ legN: 112, legNk: 138, legF: 6, legFk: 122, rr: 58 + wave(T * 15), ff: 1, armF: 150, armFe: 96, head: 26, gx: 6, gy: 26, ga: 40 }), // suppressed: flat, an arm over the head
  burning: (T) => { const s = wave(T * 13), l = 14 * wave(T * 8); return { legN: 40 + l, legNk: 46, legF: -20 - l, legFk: 40, rr: 12 + 14 * wave(T * 4.2), ff: 1, armF: 104 + 44 * s, armFe: 84 - 34 * s, head: 12 * wave(T * 6), gy: 26, ga: 44 }; },
  pinned: (T) => { const c = T % 1.7, pull = c < 0.55 ? wave((c / 0.55) * Math.PI) : 0; return { legN: 58 + 10 * pull, legNk: 40, legF: -34 - 14 * pull, legFk: 2, rr: 22 + 22 * pull, ff: 1, armF: -20 - 26 * pull, armFe: 14, head: 18 - 26 * pull, gx: 8, gy: 27, ga: 46 }; }, // hauling at the leg, then a rest
  chilled: (T) => { const z = 1.6 * wave(T * 34); return { legN: 34 + z, legNk: 48, legF: -8 - z, legFk: 40, rr: 22 + z, fn: 1, ff: 1, armN: 40 + z, armNe: 118, armF: 46 - z, armFe: 112, head: 24 + z, gx: 5, gy: 24, ga: 66 }; },
  infected: (T) => { const b = wave(T * 1.6); return { legN: 40, legNk: 50 + 3 * b, legF: -14, legFk: 36, rr: 30 + 4 * b, ff: 1, armF: 36, armFe: 116, head: 14 + 6 * wave(T * 0.9), gx: 8, gy: 28, ga: 54 }; },
  shaken: (T) => { const z = 1.8 * wave(T * 27); return { legN: 26 + z, legNk: 58, legF: -30, legFk: 52, rr: -14 + z, ff: 1, armF: 100 + z * 2, armFe: 70, head: T % 2.2 < 0.7 ? -38 : -8, gx: 5, gy: 22 + z, ga: 34 + z * 2 }; }, // a look over the shoulder now and then
  exposed: (T) => { const s = Math.abs(wave(T * 5)); return { rr: 26, head: 34, ff: 1, armF: 30 + 22 * s, armFe: 112 - 18 * s, legN: 36, legNk: 40, legF: -24, legFk: 30, gx: 6, gy: 27, ga: 50 }; }, // pawing at the charge
  knocked: (T) => ({ legN: 90, legNk: 104 + 2 * wave(T * 2), legF: -4, legFk: 104, rr: 18 + 6 * wave(T * 1.7), ff: 1, armF: 34, armFe: 6, head: 6 * wave(T * 2.3), gx: 8, gy: 25, ga: 40 }),
  marked: (T) => ({ ...KNEE, rr: 34 + wave(T * 3), head: 24 * wave(T * 1.9), gx: 10, gy: 20, ga: 16 }),
};
const FIRST = Object.keys(HOLDS), BUSY = ['ducked', 'burning', 'pinned', 'chilled', 'frozen', 'shaken', 'knocked', 'shorted'];
/** The pose for someone with these (a Set), at time T, or null. */
export const stance = (sts, T) => { const q = FIRST.find((k) => sts.has(k)); return q ? HOLDS[q](T) : null; };
/** The names in HOLDS (and `frozen`, `shorted`) for the classes a token and its status looks carry (ui/fightstage.js STATUS_LOOK). */
export function statusesOf(token) {
  const s = new Set();
  for (const c of token.children) { const q = /fs-st--(\w+)/.exec(c.getAttribute('class') ?? ''); if (q) s.add(q[1]); else if (c.classList.contains('fs-infect')) s.add('infected'); }
  if (token.classList.contains('is-ducked')) s.add('ducked');
  return s;
}

/**
 * Where a throw ends: `far` along dx, dy (the map is seen from a tilt, so less down the screen), short of anything solid, and not at all into what they stand right up against. at: their feet;
 * solid: [{ x, y, w, h }] footprints. Returns the way moved, [x, y]. Pure.
 */
export function throwTo(at, dx, dy, far, solid = []) {
  const d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = (dy / d) * 0.45, holds = (q, x, y) => x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 1 && y <= q.y + q.h + 2;
  const beside = solid.filter((q) => holds(q, ...at)), rest = solid.filter((q) => !beside.includes(q)), clear = (k) => !rest.some((q) => holds(q, at[0] + ux * k, at[1] + uy * k));
  if (beside.some((q) => ux * (q.x + q.w / 2 - at[0]) + uy * (q.y + q.h / 2 - at[1]) > 0)) return [0, 0];
  let k = 0;
  while (k < far && clear(Math.min(far, k + 1))) k = Math.min(far, k + 1);
  return [ux * k, uy * k];
}

// ---- things that hang on a body, in its own depth. Feet are at y 5.2; a person is about 22 tall, their chest about 13 up. w: how wide they are.
const flame = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="fb-flame" style="animation-delay:${d}s" d="M0 0C-3 -1.4 -2.8 -4.6 -.6 -6.6C-.8 -4.8 .6 -4.6 .4 -8.6C3.2 -6 3.8 -2 0 0Z"/><path class="fb-flame is-core" style="animation-delay:${d - 0.2}s" d="M0 0C-1.5 -.8 -1.4 -2.6 -.2 -3.8C0 -2.8 1.7 -2.2 0 0Z"/></g>`;
const EXTRAS = {
  burning: (w) => node([[-3.4, 2, 0.8], [3.2, 1, 0.72], [-3.8, -6, 0.86], [2.6, -9, 0.7], [-0.6, -14, 0.62]].map(([x, y, s], i) => flame(x * w, y, s, -i * 0.17)).join(''), 'fb-fire'),
  frozen: (w) => node(`<g class="fb-ice" style="transform-origin:0 6px"><path d="M${-8 * w} 7L${-9.4 * w} -6L${-6 * w} -19L${w} -22.5L${7.4 * w} -18L${9.6 * w} -4L${8 * w} 7Z"/><path class="is-side" d="M${7.4 * w} -18L${9.6 * w} -4L${8 * w} 7L${4.4 * w} 7L${5 * w} -14Z"/><path class="is-line" d="M${-6 * w} -19L${-2 * w} -15L${5 * w} -14L${7.4 * w} -18M${-5.6 * w} -8L${-5 * w} 3M${-2 * w} -15L${-3.4 * w} -11"/></g>`),
  chilled: () => node('<path class="fb-rime" d="M-6.4 6.4L-4 3.6L-2.4 5.6L.4 3.2L2 5.6L4.6 3.8L6.6 6.4Z"/><circle class="fb-breath" cx="4" cy="-15" r="1.5"/><circle class="fb-breath" style="animation-delay:-.7s" cx="4" cy="-15" r="1.1"/>'),
};
// The ice, with whoever is in it, cut in six.
const CUTS = [[[-9, -23], [1, -23], [-1, -13], [-9, -11]], [[1, -23], [10, -20], [9, -10], [-1, -13]], [[-9, -11], [-1, -13], [1, -4], [-9, -2]], [[-1, -13], [9, -10], [9, -3], [1, -4]], [[-9, -2], [1, -4], [0, 7], [-9, 7]], [[1, -4], [9, -3], [9, 7], [0, 7]]];
let cutNo = 0;

/** kit: what ui/fightbodies.js lends: { all, after, aim, kick, duck, turn, look, kneel, out, still, middle, solid }. */
export function createActs(k) {
  const { all, after, aim, duck, turn, look, kneel, out, middle } = k, get = (id) => all.get(id), bits = [];
  let blasted = null;

  const act = (u, clip, hold) => { if (u?.f && !out(u)) u.f.act(clip, hold); };
  /** Up and back off their feet, away from `from` (null: straight back), then up on a knee; whoever went down stays where they land. */
  function thrown(u, from, far, up) {
    if (!u || u.perch || u.by) return;
    const dx = from ? u.at[0] - from[0] : -u.face, dy = from ? u.at[1] - from[1] : 0;
    if (from) turn(u, -dx); // facing it
    shift(u, dx, dy, far, up, 0.42);
    if (u.mach) { u.tilt = 34; return; }
    act(u, [
      [0, { rr: -46, legN: 74, legNk: 40, legF: 38, legFk: 62, fn: 1, ff: 1, armN: 96, armNe: 24, armF: 118, armFe: 18, head: 22, gx: 6, gy: 30, ga: 60 }, 1500],
      [0.42, { rr: -30, legN: 104, legNk: 88, legF: 70, legFk: 112, fn: 0.3, ff: 1, armF: -34, armFe: 8, head: 16, gx: 8, gy: 26, ga: 40, sq: -0.1 }, 900],
      [0.95, { rr: 24, legN: 90, legNk: 96, legF: -12, legFk: 100, ff: 0.6, armF: 20, armFe: 30, head: 4, gx: 10, gy: 22, ga: 30 }, 420],
    ], 0.35);
  }
  /** Moved off their spot by `far` more, at most 16 across and 7 down in all. */
  function shift(u, dx, dy, far, up, T) {
    const m = throwTo([u.at[0] + u.sx + u.kx, u.at[1] + u.sy + u.ky + 5.2], dx, dy, far, k.solid);
    u.th = { t: 0, T, x0: u.kx, y0: u.ky, x: clamp(u.kx + m[0], -16, 16), y: clamp(u.ky + m[1], -7, 7), up };
  }
  const push = (u, from, far) => { if (u && !u.perch && !u.by) shift(u, u.at[0] - from[0], u.at[1] - from[1], far, 0, 0.14); };
  const nothingOn = (u) => { for (const q of Object.keys(u.ex)) { u.ex[q].remove(); delete u.ex[q]; } };

  /** f(t) draws a loose piece t seconds on; it goes after `life`. */
  const loose = (g, life, f) => { f(0); bits.push({ g, life, f, t: 0 }); };
  function shards(u) {
    const at = [u.at[0] + u.sx + u.kx, u.at[1] + u.sy + u.ky], w = u.mach ? 1.4 : 1;
    CUTS.forEach((pts, i) => {
      const id = `fb-piece-${++cutNo}`, d = `M${pts.map((q) => [q[0] * w, q[1]].join(' ')).join('L')}Z`, g = node(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"></g><path class="fb-piece" d="${d}"/>`);
      g.children[1].append(u.el.cloneNode(true)); u.m.parentNode.insertBefore(g, u.m.nextSibling);
      const mx = pts.reduce((t, q) => t + q[0], 0) / 4, my = pts.reduce((t, q) => t + q[1], 0) / 4, vx = mx * 4.4 + (i % 2 ? 9 : -9), vz = 46 - my * 1.8, spin = (i % 2 ? 1 : -1) * (120 + i * 40);
      const down = (vz + Math.sqrt(vz * vz + 600 * (5 - my))) / 300; // when it lands
      loose(g, 3.2, (t) => { const q = Math.min(t, down); g.setAttribute('transform', `translate(${(at[0] + vx * q).toFixed(1)} ${(at[1] - vz * q + 150 * q * q).toFixed(1)}) rotate(${(spin * q).toFixed(0)} ${mx.toFixed(1)} ${my.toFixed(1)})`); });
    });
    nothingOn(u); u.shat = true; u.el.style.visibility = 'hidden';
  }
  /** Bits of plate that drop off and lie there a while. */
  function chunks(u, n, cls = '') {
    for (let i = 0; i < n; i++) {
      const g = node(`<path class="fb-chunk ${cls}" d="M-2 -1.4L1.4 -2L2.2 .8L-1 1.8Z"/>`), dx = (i - (n - 1) / 2) * 5 + (i % 2 ? 2 : -2), y0 = -12 + (i % 3) * 3; u.m.append(g);
      loose(g, 2.6, (t) => { const q = clamp((t - i * 0.04) / 0.46, 0, 1); g.setAttribute('transform', `translate(${(dx * q).toFixed(1)} ${(y0 + (6 - y0) * q * q - 9 * q * (1 - q)).toFixed(1)}) rotate(${(q * 200 * (i % 2 ? 1 : -1)).toFixed(0)})`); });
    }
  }

  function fire(s, A, B, pa, pb) {
    if (!A || !B || s.look === 'ricochet') return false; // Ricochet has its own (ui/fightbodies.js)
    const land = s.hitAt ?? s.dur * 0.9, hit = s.hit || s.fell, on = hit || s.cracked, meet = (f) => { B.from = pa; B.hard = true; after(land, on ? f : () => duck(B, pa)); };
    if (s.thin || (s.star && s.from !== s.star && s.look !== 'slash')) { // it goes on from a body it hit
      meet(() => { push(B, pa, 4); after(70, () => { if (!out(B)) turn(B, pb[0] - pa[0]); }); });
      return true;
    }
    if (s.counter) { // under the shot, in low, and up through them
      const at = land / 1000;
      look(A, pb); act(A, [[0, { rr: 40, legN: 84, legNk: 118, legF: -40, legFk: 84, head: -16, armN: 20, armNe: 90 }, 1700], [at * 0.45, { rr: 50, legN: 70, legNk: 50, legF: -62, legFk: 20, armN: -30, armNe: 60 }, 1300], [Math.max(at * 0.5, at - 0.03), { rr: -8, legN: 34, legNk: 14, legF: -44, legFk: 8, armN: 168, armNe: 10, head: -6 }, 2600], [at + 0.3, { rr: 12, armN: 100, armNe: 70 }, 500]], 0.2);
      if (A.f?.kind === 'nun') after(land - 40, () => { A.f.nv = -1500; });
      meet(() => thrown(B, pa, 13, 9)); return true;
    }
    if (s.look === 'ping') { // a push of the palm for each bolt
      look(A, pb); act(A, [[0, { ...PALM, armFe: 70, armF: 60, rr: 2 }, 1800], [0.09, PALM, 2600]], 0.2);
      B.from = pa; if (hit && B.mach) after(land, () => { B.jud = 0.45; }); else if (!hit) after(land, () => duck(B, pa)); return true;
    }
    if (s.over) { aim(A, pb, 1.4); A.jud = 0.75; push(A, pb, 6); k.kick(A, true); meet(() => thrown(B, pa, 12, 7)); return true; }
    if (s.slug) {
      aim(A, pb); after(s.leaves ?? 0, () => { push(A, pb, 4); act(A, [[0, { rr: -20, legN: 20, legNk: 6, legF: -46, legFk: 6, gx: 6, ga: -24, gy: 6 }, 2400]], 0.16); });
      meet(() => { thrown(B, pa, 11, 8); if (s.cracked) chunks(B, 5); }); return true;
    }
    if (s.pierced) { aim(A, pb); if (s.leaves == null) k.kick(A, true); meet(() => { thrown(B, pa, 11, 9); chunks(B, 6); }); return true; } // the charge on them goes off
    if (s.arrow && A.f && !A.perch) { // drawn, held, and the arm follows through
      aim(A, pb, 0.9); const low = A.low ? KNEE : { legN: 42, legNk: 26, legF: -40, legFk: 10 };
      act(A, [[0, { ...low, rr: 0, pump: 6, head: 0 }, 300], [0.08, { ...low, rr: -4, pump: 21, head: 6 }, 420], [(land * 0.55) / 1000, { ...low, rr: 10, pump: 0, head: 2, fn: 1, armN: -46, armNe: 30 }, 2600]], 0.32);
      B.from = pa; B.hard = !!s.strong; after(land, () => { if (s.fell) thrown(B, pa, 10, 4); else if (!on) duck(B, pa); }); return true;
    }
    if (s.shield) after(land, () => push(B, pa, 3.4)); // the plate takes it, and they give a little
    else if (s.cone && on) after(land, () => push(B, pa, 4.5)); // the spread shoves each of them
    else if (s.close && s.hit && !s.fell && s.blow?.look === 'rods') after(land + 20, () => act(B, [[0, { rr: -20, head: -40, ff: 1, armF: 40, armFe: 60 }, 2600], [0.13, { rr: 6, head: 34, ff: 1, armF: 60, armFe: 90 }, 2600]], 0.2)); // one way, then the other
    else if (s.fell && !s.close && !B.ours) after(land, () => thrown(B, pa, 5, 3));
    return false; // the shot itself is the body's own: aim, kick, flinch
  }

  function step(s, A, B, pa, pb) {
    if (k.still()) return false;
    const sec = s.dur / 1000;
    switch (s.do) {
      case 'fire': return fire(s, A, B, pa, pb);
      case 'special': {
        if (!A?.f || out(A)) return true;
        const t = get(s.targets?.[0]); if (t) look(A, t.at);
        if (s.look === 'ping') act(A, [[0, WRIST, 500]], sec + 0.5);
        else if (s.look !== 'through') { aim(A, t?.at ?? pa, sec + 0.6); if (A.f.base) Object.assign(A.f.base, { legN: 56, legNk: 46, legF: -50, legFk: 14, rr: 13, gy: 4 }); }
        return true;
      }
      case 'coneBlast': if (A && s.aim) { aim(A, s.aim); k.kick(A, true); push(A, s.aim, 4); blasted = pa; } return true;
      case 'knock': thrown(B, blasted, 12, 6); return true;
      case 'shroud': act(B, [[0, { rr: 54, legN: 50, legNk: 70, legF: -20, legFk: 44, head: 26, ff: 1, armF: 30, armFe: 100, gy: 32, ga: 72 }, 260], [sec * 0.55, { rr: -30, legN: 20, legF: -20, head: -34, ff: 1, armF: 70, armFe: 10, ...LOW }, 700]], 0.3); return true;
      case 'fragBlast': case 'frostCloud': {
        const q = middle(s.targets), frag = s.do === 'fragBlast'; if (!q) return true;
        if (A && !s.again) { look(A, q); act(A, [[0, WIND, 700], [frag ? sec * 0.2 + 0.05 : 0.22, THROW, 2000]], 0.3); }
        if (!frag) return true;
        const from = s.again ? [q[0] + 5, q[1] + 3] : q;
        after(s.again ? 60 : s.dur * 0.7, () => { for (const id of s.targets) { const u = get(id), d = u && Math.hypot(u.at[0] - from[0], u.at[1] - from[1]); if (u) thrown(u, d < 2 ? null : from, clamp(15 - d * 0.12, 8, 15), clamp(14 - d * 0.15, 6, 14)); } });
        return true;
      }
      case 'chainHit': return true; // the wave has them already
      case 'shockwave': if (pa) for (const id of s.targets ?? []) { const u = get(id); if (u) after(Math.min(s.dur * 0.45, Math.hypot(u.at[0] - pa[0], u.at[1] - pa[1]) * 3), () => thrown(u, pa, 12, 9)); } return true;
      case 'shatter': if (B && s.fell) shards(B); return true;
      case 'tick':
        if (!B || s.fell) return true;
        if (B.mach) return false;
        if (s.burn) act(B, [[0, { rr: 34, ff: 1, armF: 100, armFe: 100, head: 20, legN: 60, legNk: 70 }, 1200], [0.14, { rr: -16, ff: 1, armF: 150, armFe: 60, head: -20 }, 1200], [0.3, { rr: 30, ff: 1, armF: 60, armFe: 110, head: 16 }, 1200]], 0.2);
        else { const c = { ff: 1, armF: 40, armFe: 126, legN: 44, legNk: 62, gy: 32, ga: 70 }; act(B, [[0, { rr: 20, ff: 1, armF: 50, armFe: 110, head: -8 }, 700], [0.16, { ...c, rr: 56, head: 30 }, 2200], [0.34, { ...c, rr: 34, head: 10 }, 900], [0.46, { ...c, rr: 58, head: 32 }, 2200]], 0.2); } // two coughs
        return true;
      case 'spread': act(B, [[0, { rr: -14, ff: 1, armF: 140, armFe: 20, head: -20 }, 900], [sec * 0.4, { rr: -8, ff: 1, armF: 80, armFe: 50, head: 10 }, 1600], [sec * 0.55, { rr: -16, ff: 1, armF: 150, armFe: 10, head: -16 }, 1600], [sec * 0.72, { rr: 52, ff: 1, armF: 34, armFe: 124, head: 28, legN: 50, legNk: 66, gy: 32, ga: 70 }, 900]], 0.5); return true;
      case 'melt': if (B) { chunks(B, 4, 'is-acid'); act(B, [0, 1, 2, 3, 4].map((i) => [i * 0.13, { rr: i % 2 ? -10 : 16, ff: 1, armF: i % 2 ? 110 : 40, armFe: i % 2 ? 8 : 40, head: 18, gy: 28, ga: 56 }, 1700]), 0.2); } return true;
      case 'shock': if (!B?.mach) return false; B.jud = 0.6; B.sag = 0.7; return true;
      case 'pin': if (s.short) { if (B) { B.jud = 0.5; B.sag = 0.7; } } else act(B, [[0, { rr: 48, legN: -26, legNk: 30, legF: 52, legFk: 40, ff: 1, armF: 100, armFe: 10, head: -20, gy: 26, ga: 40 }, 1500], [0.3, { rr: -18, legN: 40, legNk: 10, legF: -30, legFk: 20, ff: 1, armF: 60, armFe: 40 }, 700]], 0.3); return true;
      case 'cryo': if (s.key === 'chill' || s.key === 'chillCloud') act(B, [[0, { rr: -14, head: -16, ff: 1, armF: 70, armFe: 40 }, 1500]], 0.14); return true;
      case 'vent': act(A, [[0, { ...KNEE, rr: 22, gx: 12, gy: 18, ga: 34, head: 22 }, 500]], sec + 0.9); return true;
      case 'rush': { const breath = { rr: 32, head: 20, gy: 28, ga: 60, ff: 1, armF: 10, armFe: 30, legN: 46, legNk: 56, sq: -0.05 }; act(A, [[0, breath, 500], [0.18, { rr: 14, head: 0, gy: 26, ga: 60, ff: 1, armF: 10, armFe: 30, sq: 0.06 }, 700], [0.32, breath, 700], [0.52, { rr: -14, head: -24, legN: 26, legNk: 4, legF: -26, legFk: 4, ff: 1, armF: 74, armFe: 128, gx: 8, gy: 24, ga: 40, sq: 0.08 }, 1700]], 0.6); return true; }
      case 'rake': {
        const q = middle(s.targets); if (!A || !q) return true;
        aim(A, q, sec + 6);
        for (let i = 0; i < 26; i++) after(s.dur * 0.1 + i * 70, () => { if (A.mach || !A.f || out(A)) return; const v = A.f.vel; v.gx -= 120; v.ga -= i % 2 ? 150 : 70; v.rr -= 34; });
        return true;
      }
      case 'dome': if (A) A.brace = true; return true;
      case 'domeEnd': rest(); return true;
      case 'aura':
        if (!A) return true;
        kneel(A, A === B ? null : pb, s.dur); act(A, [0, 1, 2, 3, 4, 5].map((i) => [i * 0.18, { ...KNEE, rr: 30, head: 14, fn: 1, ff: 1, armN: i % 2 ? 78 : 62, armNe: 22, armF: i % 2 ? 60 : 80, armFe: 20 }, 800]), 0.2);
        if (B && A !== B) after(s.dur * 0.78, () => act(B, [[0, { rr: 26, head: 24, ff: 1, armF: 34, armFe: 110 }, 1300], [0.26, { rr: -10, head: -14, legN: 20, legNk: 2, legF: -20, legFk: 2, gy: 14, ga: 20, sq: 0.06 }, 500]], 0.4));
        return true;
      case 'patch':
        if (A) kneel(A, middle(s.targets), s.dur);
        (s.targets ?? []).forEach((id, i) => { const u = get(id); if (u && u !== A) after(s.dur * 0.35 + i * 160, () => act(u, [[0, { rr: 22, head: 20, ff: 1, armF: -20, armFe: 30 }, 900], [0.24, { rr: -14, head: -16, legN: 18, legNk: 2, legF: -18, legFk: 2, ff: 1, armF: -40, armFe: 60, gy: 18, ga: 26, sq: 0.07 }, 600]], 0.4)); });
        return true;
      case 'ping': // jam their radios
        act(A, [0, 1, 2, 3].map((i) => [i * 0.14, { ...WRIST, armFe: i % 2 ? 84 : 70, ...(!s.ok && i > 1 ? { rr: -8, head: -14, armF: 20 } : {}) }, 900]), 0.3);
        for (const id of s.targets ?? []) { const u = get(id); if (u) after(s.dur * 0.45, () => { if (u.mach) { u.jud = 0.5; return; } act(u, [[0, { rr: 16, head: 30, ff: 1, armF: 138, armFe: 128, ...LOW }, 1900], [0.42, { rr: -6, head: -22, ff: 1, armF: 96, armFe: 10, ...LOW }, 2200]], 0.25); }); }
        return true;
      case 'jumpStart':
        if (A && pb) { look(A, pb); act(A, [[0, { ...KNEE, rr: 20, ff: 1, armF: 150, armFe: 20, ...LOW }, 900], [0.16, { ...KNEE, rr: 62, head: -30, ff: 1, armF: 66, armFe: 0, ...LOW }, 2400]], sec * 0.5); }
        if (B?.f) { // the body arches off the ground twice, then up by a knee
          for (const t of [0.4, 0.5]) after(s.dur * t, () => { B.arch = 1; B.f.act([[0, { d: 0.9, rr: -84, legN: 34, legNk: 50, legF: 26, legFk: 50, armN: -10, armNe: 0, armF: -14, armFe: 0, fn: 1, ff: 1, head: -30, sq: 0.1 }, 2200]], 0.06); });
          after(s.dur * 0.62, () => B.f.act([[0, { rr: 40, legN: 96, legNk: 110, legF: -10, legFk: 104, ff: 1, armF: 40, armFe: 0, head: 10, gy: 30, ga: 60 }, 700], [0.45, { ...KNEE, rr: 24, ff: 1, armF: 50, armFe: 20, head: 0, gy: 24, ga: 40 }, 400]], 0.35));
        }
        return true;
      case 'leave': // whoever runs leaves the gun lying there
        if (A?.f && !A.ours && !A.bare) { A.dropped = true; const g = node('<rect x="-5" y="-1" width="10" height="2" fill="#59616f"/>'); A.m.parentNode.insertBefore(g, A.m); g.setAttribute('transform', `translate(${(A.at[0] + A.sx + 3).toFixed(1)} ${(A.at[1] + 6).toFixed(1)}) rotate(14)`); loose(g, 3.5, () => {}); }
        return false;
      default: return false;
    }
  }

  /** Every frame, before a body is drawn: u.kx, ky are how far it is off its spot, kz how high, jx a judder; u.busy: draw it every frame. */
  function frame(u, dt, time) {
    const s = u.sts = u.g ? statusesOf(u.g) : new Set();
    if (u.brace) s.add('brace');
    if (u.down) for (const q of ['burning', 'chilled', 'frozen']) s.delete(q);
    if (u.by || u.perch) { u.th = null; u.kx = u.ky = u.kz = 0; }
    if (u.th) {
      const h = u.th; h.t += dt; const p = clamp(h.t / h.T, 0, 1), e = 1 - (1 - p) ** 2;
      u.kx = h.x0 + (h.x - h.x0) * e; u.ky = h.y0 + (h.y - h.y0) * e; u.kz = 4 * h.up * p * (1 - p);
      if (p >= 1) { u.th = null; u.kz = 0; u.rest = h.up ? 0.75 : 0.12; }
    } else if ((u.kx || u.ky) && !u.down) { // up again, they walk back to their spot; the fallen stay where they landed
      u.rest = (u.rest ?? 0) - dt;
      if (u.rest < 0) { const f = k.still() ? 0 : Math.exp(-dt * 7); u.kx *= f; u.ky *= f; if (Math.abs(u.kx) + Math.abs(u.ky) < 0.3) u.kx = u.ky = 0; }
    }
    if (u.arch > 0) { u.arch = Math.max(0, u.arch - dt * 7); u.kz = 5 * wave(u.arch * Math.PI); if (!u.arch) u.kz = 0; }
    u.jud = Math.max(0, (u.jud ?? 0) - dt); u.jx = u.jud ? (Math.floor(time * 34) % 2 ? 0.45 : -0.45) : 0;
    if (u.mach) {
      const dark = s.has('shorted') && !u.down; u.sag = Math.max(0, (u.sag ?? 0) - dt);
      if ((dark || u.sag) && !k.still()) u.tilt = 15 + (dark && time % 1.6 < 0.12 ? 8 : 0); // hull down, and a twitch now and then
      if (dark !== !!u.dark) { u.dark = dark; u.el.classList.toggle('is-dark', dark); }
    }
    u.busy = !!(u.th || u.kx || u.ky || u.kz || u.jud || s.has('burning') || s.has('chilled') || s.has('shaken') || s.has('pinned')) && !k.still();
    if (u.kz !== u.rz) { u.rz = u.kz; u.ring.setAttribute('transform', `translate(0 ${u.kz.toFixed(2)})`); } // the ring stays on the ground
    for (const [q, make] of Object.entries(EXTRAS)) {
      const has = s.has(q); if (has && q === 'frozen') u.iceAt = time;
      const on = !u.shat && !u.perch && (has || (q === 'frozen' && time - (u.iceAt ?? -9) < 0.45)); // the block outlasts its status a moment, so the hit that kills breaks it and not a bare body
      if (on && !u.ex[q]) { const g = u.ex[q] = make(u.mach ? Math.max(1, u.mach.size / 20) : q === 'frozen' ? 1.12 : 1); if (q === 'frozen' && !u.mach) g.setAttribute('transform', `translate(${u.face * 3} 0)`); u.m.append(g); } else if (!on && u.ex[q]) { u.ex[q].remove(); delete u.ex[q]; }
    }
  }
  /** The loose pieces, once a frame. */
  function fly(dt) { for (const b of [...bits]) { b.t += dt; if (b.t > b.life || !b.g.isConnected) { b.g.remove(); bits.splice(bits.indexOf(b), 1); } else b.f(b.t); } }
  /** Nobody holds a plate for anyone any more. */
  const rest = () => { for (const u of all.values()) u.brace = false; };
  return { step, frame, fly, rest, nothingOn, hold: (u, o, T) => { const p = !u.perch && u.sts && stance(u.sts, T); if (p) Object.assign(o, p); return !!p; }, free: (u) => !u.busy && !u.brace && !BUSY.some((q) => u.sts?.has(q)), get loose() { return bits.length; } };
}
