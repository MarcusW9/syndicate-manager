// Rounds in the air, for the small people of the new fight look (2026-12-25; ui/fightstage.js draws with it). They stand close together, so a line
// left between them is all there is to see: here the round is a streak that takes its tail with it, and the hit does the work. Picture only.
// `T`: { fx, node, gone } of the stage. Points are the map's own.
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
