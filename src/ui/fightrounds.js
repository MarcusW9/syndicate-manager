// Rounds in the air, for the small people of the new fight look (2026-12-25; ui/fightstage.js draws with it). They stand close together, so a line
// left between them is all there is to see: here the round is a streak that takes its tail with it, and the hit does the work. Picture only.
// `T`: { fx, node, gone, rnd } of the stage (rnd: 0..1, the same every replay). Points are the map's own.
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const off = (p, r, t) => [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r];

/** The outline of a round at `k` (0..1) of the way from a to b: `wide` at its head, thinning to nothing `long` behind, never from before a. Pure. */
export function streakPath(a, b, k, wide, long) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, h = d * Math.min(1, Math.max(0, k)), q = Math.max(0, h - long), at = (l, s) => `${(a[0] + ux * l - uy * s).toFixed(2)} ${(a[1] + uy * l + ux * s).toFixed(2)}`;
  return `M${at(h, wide)}L${at(h + Math.min(wide, d - h), 0)}L${at(h, -wide)}L${at(q, 0)}Z`;
}

/** Runs `draw(k)` each frame for `ms`, then `done`; stops with the page's element. */
function run(el, ms, draw, done) {
  const t0 = performance.now();
  const step = (now) => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)); draw(k); if (k < 1) requestAnimationFrame(step); else done?.(); };
  requestAnimationFrame(step);
}

/** The round flies from a to b and is gone. */
export function streak(T, a, b, ms, { tail = 26, wide = 1.9, cls = '' } = {}, done) {
  const g = T.node('g', { class: `fs-streak ${cls}` }), glow = T.node('path', { class: 'fs-streak__glow' }), core = T.node('path', { class: 'fs-streak__core' });
  g.append(glow, core); T.fx.append(g);
  run(g, ms, (k) => { glow.setAttribute('d', streakPath(a, b, k, wide, tail)); core.setAttribute('d', streakPath(a, b, k, wide * 0.45, tail * 0.6)); }, () => { g.remove(); done?.(); });
}

/** Sparks thrown one way (`dir`, radians), falling as they go. */
export function spray(T, p, dir, { count = 11, reach = 22, spread = 0.9, cls = '' } = {}) {
  for (let i = 0; i < count; i++) {
    const t = dir + ((i + 0.5) / count - 0.5) * spread, v = reach * (0.55 + ((i * 37) % 10) / 18), l = T.node('line', { class: `fs-spit ${cls}` });
    const pt = (k) => { const q = off(p, v * (1 - (1 - k) ** 2), t); return [q[0], q[1] + 9 * k * k]; };
    T.fx.append(l);
    run(l, 260 + (i % 4) * 60, (k) => { const h = pt(k), q = pt(Math.max(0, k - 0.22)); l.setAttribute('x1', q[0]); l.setAttribute('y1', q[1]); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); l.style.opacity = 1 - k * k; }, () => l.remove());
  }
}

/** The crack of a hit, or a muzzle's flash: a hard star, longest the way the round goes on. */
export function crackle(T, p, r, dir) {
  const g = T.node('g', { transform: `translate(${p[0]} ${p[1]}) rotate(${(dir * 180) / Math.PI})` });
  g.append(T.node('path', { class: 'fs-crackle', d: `M${r * 1.5} 0L${r * 0.22} ${r * 0.2}L0 ${r}L${-r * 0.2} ${r * 0.2}L${-r * 0.7} 0L${-r * 0.2} ${-r * 0.2}L0 ${-r}L${r * 0.22} ${-r * 0.2}Z` }));
  T.gone(g, 200);
}

/**
 * Ricochet, "Hot round" (owner's pick, 2026-12-25; docs/mockups/2026-12-25-moves-on-bodies): one fast, bright round. Each hit cracks and throws its
 * sparks toward the next enemy; after the last, the round goes off into the night. `next`: where the next one stands, or null.
 */
export function hotRound(T, a, end, { dur, first = false, next = null, still = false }) {
  const came = angle(a, end), way = Math.cos(came) < 0 ? -1 : 1, on = next ? angle(end, next) : -Math.PI / 2 + way * 0.7;
  if (still || !(dur > 0)) { crackle(T, end, 10, came); return; }
  if (first) crackle(T, a, 7, came);
  streak(T, a, end, dur, {}, () => {
    crackle(T, end, 10, on); spray(T, end, on); spray(T, end, came + Math.PI, { count: 4, reach: 10, spread: 1.4 });
    if (!next) streak(T, end, off(end, 90, on), dur * 0.8, { wide: 1.3 });
  });
}

// ---- ordinary fire: every shot of a round, and the fire between moves (owner's pick, 2026-12-25: "Each gun its own"; the same mockup).
// n: rounds in a real shot, and between moves. beat: ms between them. tail, wide: the round. kick: against a pistol's. smoke: it hangs along the way.
// clean: no flash and no brass case (light, an arrow).
export const GUNS = {
  assault: { n: [3, 3], beat: 75, tail: 20, wide: 1.1, kick: 0.6 },
  smg: { n: [3, 3], beat: 65, tail: 14, wide: 0.95, kick: 0.5 }, // theirs, whoever has nothing else
  pistol: { n: [1, 2], beat: 190, tail: 12, wide: 1.3, kick: 1 },
  rifle: { n: [1, 1], beat: 0, tail: 60, wide: 1.7, kick: 1.8, flash: 6, smoke: true },
  shotgun: { n: [1, 1], beat: 0, tail: 12, wide: 1.6, kick: 1.6, flash: 6 },
  liner: { n: [1, 1], beat: 0, tail: 46, wide: 0.7, kick: 0.2, clean: true, cls: 'is-light' },
  bow: { n: [1, 1], beat: 0, tail: 12, wide: 0.6, kick: 0, clean: true, cls: 'is-arrow' },
};
/** The shotgun's own two: one body of its spread (the blast has its flash and kick already), and the Slug. */
export const PELLET = { n: [1, 1], beat: 0, tail: 9, wide: 0.9, kick: 0, clean: true }, SLUG = { n: [1, 1], beat: 0, tail: 24, wide: 2.8, kick: 2, flash: 8, smoke: true };

/**
 * Where a round that misses goes, never into the body: { p, on: 'cover' | 'street' | null }. b: who it was meant for; wide: [-0.5..0.5, the same],
 * how the dice had it; cover: the point of their cover on this side, or null. Null: past them and gone. Pure.
 */
export function missAt(a, b, wide, cover = null) {
  if (cover && wide[0] < 0.25) return { p: [cover[0] + wide[0] * 3, cover[1] + wide[1] * 7], on: 'cover' };
  if (wide[1] > -0.1) return { p: [b[0] + (wide[0] || 0.2) * 16, b[1] + 9 + Math.abs(wide[1]) * 8], on: 'street' };
  const q = [b[0], b[1] - 9 + wide[1] * 8];
  return { p: off(q, 45, angle(a, q)), on: null };
}

const puff = (T, p, r, ms, cls = '') => T.gone(T.node('circle', { class: `fs-puff ${cls}`, cx: p[0], cy: p[1], r }), ms);
/** The empty case tips out behind the gun and drops by their feet. */
function brass(T, p, face) {
  const r = T.node('rect', { class: 'fs-brass', x: -0.8, y: -0.35, width: 1.6, height: 0.7 }), vx = -face * (7 + T.rnd() * 7), floor = 7 + T.rnd() * 3;
  T.gone(r, 1500);
  run(r, 600, (k) => { const t = k * 0.6, m = Math.min(t, 0.4); r.setAttribute('transform', `translate(${(p[0] - face * 5 + vx * m).toFixed(1)} ${(p[1] + Math.min(floor, 120 * t * t - 26 * t)).toFixed(1)}) rotate(${(m * 900).toFixed(0)})`); });
}
/** What a round does where it ends. */
function strike(T, p, dir, on, strong) {
  if (on === 'body') { crackle(T, p, strong ? 7 : 4.5, dir); spray(T, p, dir + Math.PI, { count: strong ? 7 : 4, reach: strong ? 13 : 9, spread: 1.5 }); return; }
  if (!on) return;
  if (on === 'street') T.gone(T.node('path', { class: 'fs-stonechip', d: `M${p[0] - 2} ${p[1]}l1.4 -.8 1.1 .4 1.7 -.5 -1 1.1 -1.4 .5Z` }), 2600); // the mark stays a little
  puff(T, [p[0] - 1, p[1] - 1], 1.7, 620);
  spray(T, p, on === 'cover' ? dir + Math.PI : -Math.PI / 2 + Math.cos(dir) * 0.5, { count: 5, reach: 10, spread: 1.3, cls: 'is-stone' });
  if (on === 'cover') spray(T, p, dir + Math.PI, { count: 3, reach: 9, spread: 1.8 });
}

/**
 * A gun fires `n` rounds, the first `wait` ms from now, each `fly` ms in the air. from(to): the gun's end as it stands then, or null if they can't
 * fire after all; to(i): { p, on } for round i; kick(k): the gun jumps; first(): the first round arrives.
 */
export function volley(T, gun, { n, wait, fly, from, to, kick, first, cls = '', strong = false }) {
  for (let i = 0; i < n; i++) setTimeout(() => {
    const { p, on } = to(i), a = from(p); if (!a) return;
    const dir = angle(a, p);
    if (gun.kick) kick?.(gun.kick);
    if (!gun.clean) { crackle(T, off(a, 1, dir), gun.flash ?? 3.6, dir); brass(T, a, Math.cos(dir) < 0 ? -1 : 1); }
    if (gun.smoke) setTimeout(() => T.gone(T.node('line', { class: 'fs-hang', x1: a[0], y1: a[1], x2: p[0], y2: p[1] }), 700), fly * 0.7);
    streak(T, a, p, fly, { tail: gun.tail, wide: gun.wide, cls: `${gun.cls ?? ''} ${cls}` }, () => { strike(T, p, dir, on, strong); if (!i) first?.(); });
  }, wait + i * gun.beat);
}
