// Ricochet, three ways (2026-12-26; owner: it "looked ok on portraits just look like a drawn line now"). The small people stand close together, so
// the old round creeps a short way and the line it leaves is all there is to see. None of these leave a line. Called by the hook in build.mjs.
{
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dirOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), P = (r, t) => [Math.cos(t) * r, Math.sin(t) * r];
  const PACE = { hot: 0.42, skip: 1, ride: 1.7 }; // how long each leg flies against today's
  let n = 0, route = [];

  /** A point `k` (0..1) of the way along the corners, by length. */
  function along(pts, k) { const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = Math.max(0, k) * len.reduce((t, v) => t + v, 0); for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) return lerp(pts[i], pts[i + 1], len[i] ? Math.min(1, d / len[i]) : 1); d -= len[i]; } }
  const run = (el, ms, draw, done) => { const t0 = performance.now(), f = (now) => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)); draw(k); if (k < 1) requestAnimationFrame(f); else done?.(); }; requestAnimationFrame(f); };

  /** The round as a streak that thins out behind it; the tail is part of the round and goes with it. */
  function streak(T, pts, ms, tail, w, done) {
    const total = pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) || 1, g = T.node('g', { class: 'rc-streak' }), glow = T.node('path', { class: 'rc-glow' }), core = T.node('path', { class: 'rc-core' }); g.append(glow, core); T.fx.append(g);
    const shape = (k, wide, long) => { const q = [...Array(9)].map((_, i) => along(pts, k - (long / total) * (i / 8))), L = [], R = []; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(8, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, r = wide * (1 - i / 8), nx = -(a[1] - b[1]) / d, ny = (a[0] - b[0]) / d; L.push([p[0] + nx * r, p[1] + ny * r]); R.unshift([p[0] - nx * r, p[1] - ny * r]); }); return `M${[...L, ...R].map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L')}Z`; };
    run(g, ms, (k) => { glow.setAttribute('d', shape(k, w, tail)); core.setAttribute('d', shape(k, w * 0.45, tail * 0.6)); }, () => { g.remove(); done?.(); });
  }
  /** Sparks thrown one way, falling as they go. */
  function spray(T, at, dir, count, reach, spread, cls = '') {
    for (let i = 0; i < count; i++) { const t = dir + ((i + 0.5) / count - 0.5) * spread, v = reach * (0.55 + ((i * 37) % 10) / 18), l = T.node('line', { class: `rc-spark ${cls}` }); T.fx.append(l);
      const pt = (k) => { const [x, y] = P(v * (1 - (1 - k) * (1 - k)), t); return [at[0] + x, at[1] + y + 9 * k * k]; };
      run(l, 260 + (i % 4) * 60, (k) => { const h = pt(k), q = pt(Math.max(0, k - 0.22)); l.setAttribute('x1', q[0]); l.setAttribute('y1', q[1]); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); l.style.opacity = 1 - k * k; }, () => l.remove()); }
  }
  const star = (T, at, r, dir) => { const g = T.node('g', { transform: `translate(${at[0]} ${at[1]}) rotate(${(dir * 180) / Math.PI})` }); g.append(T.node('path', { class: 'rc-star', d: `M${r * 1.5} 0L${r * 0.22} ${r * 0.2}L0 ${r}L${-r * 0.2} ${r * 0.2}L${-r * 0.7} 0L${-r * 0.2} ${-r * 0.2}L0 ${-r}L${r * 0.22} ${-r * 0.2}Z` })); T.gone(g, 200); };
  const at = (id) => { const u = globalThis.BodyKit?.all.get(id); return u && [u.at[0] + u.sx, u.at[1] + u.sy]; };

  /** Off the street: where the round strikes the ground between two people. Clear pavement, well away from every body, on a short way round. */
  function corner(a, b) {
    const folk = [...(globalThis.BodyKit?.all.values() ?? [])].map((u) => [u.at[0] + u.sx, u.at[1] + u.sy]), m = lerp(a, b, 0.5); let best = null;
    for (let r = 16; r <= 40; r += 4) for (let k = 0; k < 24; k++) {
      const [x, y] = P(r, (Math.PI * k) / 12), p = [m[0] + x, m[1] + y * 0.8 + 8], clear = Math.min(...folk.map((f) => Math.max(Math.abs(p[0] - f[0]) - 9, p[1] > f[1] ? p[1] - f[1] - 7 : f[1] - 20 - p[1])));
      const cost = Math.max(0, 4 - clear) * 12 + Math.max(0, m[1] + 14 - p[1]) * 3 + /* in front of them, by their feet: further back reads as thin air */ Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.hypot(p[0] - b[0], p[1] - b[1]);
      if (!best || cost < best.cost) best = { p, cost };
    }
    return best.p;
  }
  function chip(T, p, out) { // it strikes the street: stone chips, dust, a mark that stays a while
    T.gone(T.node('path', { class: 'rc-mark', d: `M${p[0] - 3} ${p[1]}l2 -1 1.6 .5 2.4 -.7 -1.4 1.5 -2 .7Z` }), 2600);
    for (const dx of [-2.4, 0.4, 2.8]) T.gone(T.node('circle', { class: 'rc-dust', cx: p[0] + dx, cy: p[1] - 1, r: 2.2 }), 620);
    star(T, p, 4.5, out); spray(T, p, out, 8, 15, 1.1); spray(T, p, -Math.PI / 2, 4, 9, 1.6, 'is-stone');
  }
  function bullet(T, a, b, ms, done) { // the round itself, big enough to see turning, with the air opening behind it
    const deg = (dirOf(a, b) * 180) / Math.PI, g = T.node('g', { class: 'rc-bullet' }), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    g.innerHTML = '<path class="rc-heat" d="M-3 -1.5L-19 0L-3 1.5Z"/><path class="rc-case" d="M-4 -1.7H1.2C3.4 -1.6 5 -.8 6 0C5 .8 3.4 1.6 1.2 1.7H-4Z"/><path class="rc-band" d="M-2.6 -1.7H-1.6V1.7H-2.6Z"/><path class="rc-shine" d="M-4 -.9H1C2.8 -.9 4 -.5 4.8 -.1"/>';
    T.fx.append(g); let rung = 0; const size = Math.max(0.6, Math.min(1, len / 40)); const shine = g.querySelector('.rc-shine');
    run(g, ms, (k) => { const e = k < 0.16 ? k * 1.6 : k < 0.8 ? 0.256 + (k - 0.16) * 0.62 : 0.653 + (k - 0.8) * 1.735, p = lerp(a, b, e); g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${deg.toFixed(1)}) scale(${size})`); shine.setAttribute('transform', `translate(0 ${(((k * 9) % 1) * 1.8).toFixed(2)})`);
      if (e * len > rung * 7 + 4) { rung += 1; const o = T.node('g', { transform: `translate(${p[0]} ${p[1]}) rotate(${deg})` }); o.append(T.node('ellipse', { class: 'rc-air', cx: -3, rx: 1.3, ry: 3.6 })); T.gone(o, 520); } }, () => { g.remove(); done?.(); });
  }

  Object.assign(window.Acting, {
    look: 'hot',
    ricoPace: () => PACE[window.Acting.look] ?? 1,
    ricoClose: () => window.Acting.look === 'ride',
    ricoRoute: (targets) => { n = 0; route = targets ?? []; },
    ricochet(a, b, s, T) {
      const look = window.Acting.look, end = T.landing(b, s), i = n++, next = at(route[i + 1]), came = dirOf(a, end), way = Math.cos(came) < 0 ? -1 : 1;
      const legs = look === 'skip' && i > 0 ? [a, corner(a, end), end] : [a, end];
      const land = () => {
        const on = next ? (look === 'skip' ? dirOf(end, corner(end, next)) : dirOf(end, next)) : -Math.PI / 2 + way * 0.7;
        star(T, end, look === 'ride' ? 12 : 10, on); spray(T, end, on, 11, 22, 0.9); spray(T, end, came + Math.PI, 4, 10, 1.4);
        if (!next && !T.reduced) { const [x, y] = P(90, on); streak(T, [end, [end[0] + x, end[1] + y]], s.dur * (look === 'hot' ? 0.8 : 0.35), 26, 1.3); } // the last one: the round goes off into the night
      };
      if (T.reduced || !(s.dur > 0)) { star(T, end, 10, came); return true; }
      if (!i) { star(T, a, 7, came); }
      if (look === 'ride') bullet(T, a, end, s.dur, land);
      else if (legs.length > 2) { const d1 = Math.hypot(legs[1][0] - a[0], legs[1][1] - a[1]), all = d1 + Math.hypot(end[0] - legs[1][0], end[1] - legs[1][1]); setTimeout(() => chip(T, legs[1], dirOf(legs[1], end)), (s.dur * d1) / all); streak(T, legs, s.dur, 24, 1.7, land); }
      else if (look === 'skip') setTimeout(() => streak(T, legs, s.dur * 0.5, 26, 1.7, land), s.dur * 0.5);
      else streak(T, legs, s.dur, 26, 1.9, land);
      return true;
    },
  });
}
