// Ordinary fire, three ways (2026-12-25; owner: "make the attacks look more realistic right now they're lines which sometimes miss").
// `shot` draws a real shot of the round, `idle` the fire between moves, which never hits anyone. Drawn with the game's ui/fightrounds.js.
// In all three: they aim first, then fire from the gun and kick; every round ends on something (a body, the street) or goes off past them.
{
  const { streak, spray, crackle } = GameMap.rounds, angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), off = (p, r, t) => [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r];
  const isFoe = (id) => String(id).startsWith('e:'), rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  // rounds: [in a real shot, between moves]; beat: ms between rounds of a burst; how each round looks.
  const GUN = { assault: { n: [3, 3], beat: 75, tail: 20, wide: 1.1, kick: 0.6 }, smg: { n: [3, 3], beat: 65, tail: 14, wide: 0.95, kick: 0.5 }, pistol: { n: [1, 2], beat: 190, tail: 12, wide: 1.3, kick: 1 }, rifle: { n: [1, 1], beat: 0, tail: 60, wide: 1.7, kick: 1.8, smoke: true } };
  const SAME = { n: [1, 2], beat: 130, tail: 20, wide: 1.35, kick: 1 };
  const gunOf = (u) => (window.Acting.fire === 'guns' ? GUN[u?.w] ?? GUN.smg : window.Acting.fire === 'flash' ? { ...SAME, n: [2, 2], beat: 90 } : SAME);

  function smoke(T, p, n = 1, at = 1) { for (let i = 0; i < n; i++) { const c = T.node('circle', { class: 'sh-smoke', cx: p[0] + i * 1.6, cy: p[1] - i, r: 1.5 * at }); c.style.animationDelay = `${i * 60}ms`; T.gone(c, 760); } }
  function brass(T, p, face) { // the case tips out behind the gun and drops by their feet
    const r = T.node('rect', { class: 'sh-brass', x: -0.8, y: -0.35, width: 1.6, height: 0.7 }); T.fx.append(r); const t0 = performance.now(), vx = -face * (7 + rnd() * 7), floor = 11 + rnd() * 3;
    const f = (now) => { const t = (now - t0) / 1000, y = Math.min(floor, -26 * t + 120 * t * t); r.setAttribute('transform', `translate(${(p[0] - face * 5 + vx * Math.min(t, 0.45)).toFixed(1)} ${(p[1] + y).toFixed(1)}) rotate(${(Math.min(t, 0.45) * 900).toFixed(0)})`); if (t < 0.6 && r.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => r.remove(), 1500);
  }
  function street(T, p, dir) { // it strikes the pavement: chips, dust, a mark that stays a little
    T.gone(T.node('path', { class: 'sh-mark', d: `M${p[0] - 2} ${p[1]}l1.4 -.8 1.1 .4 1.7 -.5 -1 1.1 -1.4 .5Z` }), 2600);
    for (const dx of [-1.4, 1.2]) T.gone(T.node('circle', { class: 'sh-dust', cx: p[0] + dx, cy: p[1] - 1, r: 1.7 }), 620);
    spray(T, p, -Math.PI / 2 + Math.cos(dir) * 0.5, { count: 5, reach: 10, spread: 1.3, cls: 'is-stone' });
  }
  function body(T, p, dir, strong) { crackle(T, p, strong ? 7 : 4.5, dir); spray(T, p, dir + Math.PI, { count: strong ? 7 : 4, reach: strong ? 13 : 9, spread: 1.5 }); smoke(T, p, 1, 0.8); }

  /** One round from a gun's end to where it goes. `last`: what it does there. */
  function round(T, u, to, g, foe, ms, last) {
    const a = window.Acting.muzzle({ from: u.id }, to) ?? [u.at[0] + u.sx, u.at[1] + u.sy], dir = angle(a, to), k = globalThis.BodyKit;
    if (u.f && !k.out(u)) { const v = u.f.vel; v.gx -= 260 * g.kick; v.ga -= 330 * g.kick; v.rr -= 90 * g.kick; } else if (u.mach) u.kick = 1.3;
    if (window.Acting.fire === 'flash') { // too quick to see: the flash, the air it pushed aside, and the strike, all at once
      crackle(T, off(a, 1.5, dir), 5.5, dir); smoke(T, a, 2); brass(T, a, Math.cos(dir) < 0 ? -1 : 1);
      const d = Math.hypot(to[0] - a[0], to[1] - a[1]); for (let r = 14; r < d - 6; r += 13) { const q = off(a, r, dir); T.gone(T.node('ellipse', { class: 'sh-air', rx: 0.7, ry: 1.9, transform: `translate(${q[0]} ${q[1]}) rotate(${(dir * 180) / Math.PI})` }), 260); }
      setTimeout(last, 30); return;
    }
    crackle(T, off(a, 1, dir), g.smoke ? 6 : 3.6, dir); if (window.Acting.fire === 'guns') brass(T, a, Math.cos(dir) < 0 ? -1 : 1);
    if (g.smoke) { const l = T.node('line', { class: 'sh-trail', x1: a[0], y1: a[1], x2: to[0], y2: to[1] }); setTimeout(() => T.gone(l, 700), ms * 0.7); }
    streak(T, a, to, ms, { tail: g.tail, wide: g.wide, cls: foe ? 'is-foe' : '' }, last);
  }
  /** Where a round that misses goes: into the street by their feet, or past them and on. */
  function miss(T, a, b, wide) { const low = wide[1] > -0.1, p = [b[0] + (wide[0] || 0.2) * 16, b[1] + 9 + Math.abs(wide[1]) * 8]; if (low) return [p, true]; const q = [b[0], b[1] - 9 + wide[1] * 8]; return [off(q, 45, angle(a, q)), false]; }

  Object.assign(window.Acting, {
    fire: null,
    shot(a, b, s, T) {
      const k = globalThis.BodyKit, u = k?.all.get(s.from); if (!window.Acting.fire || !u || T.reduced || !(s.dur > 0) || s.slug || s.cone) return false;
      const g = gunOf(u), n = g.n[0], fly = Math.min(120, s.dur * 0.45), hit = s.hit || s.fell || s.absorbed || s.cracked, foe = isFoe(s.from), dir = angle(a, b);
      for (let i = 0; i < n; i++) setTimeout(() => { // the round that counts lands on the stage's own beat; the burst runs on after it
        const w = [s.wide[0] + (rnd() - 0.5) * 0.5, s.wide[1] + (rnd() - 0.5) * 0.3], on = hit ? [[b[0] + (i ? (rnd() - 0.5) * 4 : 0), b[1] + (i ? (rnd() - 0.5) * 6 : 0)], null] : miss(T, a, b, w);
        round(T, u, on[0], g, foe, fly, () => { if (hit) body(T, on[0], dir, s.strong || s.fell); else if (on[1]) street(T, on[0], dir); });
      }, s.dur - fly + i * g.beat);
      return true;
    },
    idle(x, T) { // between moves: a burst at someone's feet or past them, and they duck it
      const k = globalThis.BodyKit, u = k?.all.get(x.from), v = k?.all.get(x.to); if (!window.Acting.fire || !u || !v || k.out(u) || k.out(v) || u.f?.clip) return !!window.Acting.fire;
      const g = gunOf(u), a = [u.at[0] + u.sx, u.at[1] + u.sy], b = [v.at[0] + v.sx, v.at[1] + v.sy], dir = angle(a, b), w = [(x.end[0] - b[0]) / 18, (x.end[1] - b[1]) / 18];
      k.aim(u, b, 0.9);
      for (let i = 0; i < g.n[1]; i++) setTimeout(() => { const [p, low] = miss(T, a, b, [w[0] + (rnd() - 0.5) * 0.6, w[1] + (rnd() - 0.5) * 0.2]); round(T, u, p, g, x.foe, 110, () => { if (low) street(T, p, dir); if (!i && !k.out(v) && !v.f?.clip) k.duck(v, a); }); }, 260 + i * g.beat);
      return true;
    },
  });
}
