// Three against three on a rooftop (mockup, 2026-12-22): every roll settled first, as a list of events; the page only plays them.
// The abilities follow the game's own triggers (src/data/builds.js: when, how many it needs, once a fight). Hit chances and damage are
// close to the game's but made up here, and "group" is whoever stands close together. No DOM, so node can run it (check.mjs).
(function (root) {
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // The roof in map units (300 x 250). Things that stand on it: [x, y, w, h], all half cover.
  const MAP = { w: 300, h: 250, in: [40, 42, 260, 210], solid: [
    { k: 'ac', b: [84, 62, 28, 17] }, { k: 'crate', b: [82, 160, 20, 18] }, { k: 'crate', b: [62, 114, 13, 14] }, { k: 'sky', b: [130, 108, 40, 27] },
    { k: 'ac', b: [190, 60, 28, 17] }, { k: 'crate', b: [200, 162, 20, 18] }, { k: 'crate', b: [226, 114, 13, 14] }, { k: 'pipes', b: [134, 188, 32, 11] }, { k: 'tank', b: [133, 40, 34, 22] }] };
  const SPOTS = { a: { back: [[76, 74], [53, 121], [73, 172]], front: [[121, 121], [104, 88], [98, 151], [125, 194]] }, b: { back: [[226, 72], [248, 121], [229, 172]], front: [[179, 121], [198, 87], [204, 153], [175, 194]] } };
  const CREW = () => [
    { id: 'incense', side: 'a', weapon: 'nunchaku', moves: ['counter'], speed: 5 }, { id: 'bluebird', side: 'a', weapon: 'shotgun', moves: ['bothBarrels', 'knockedBack', 'jumpStart'], speed: 3.4 }, { id: 'cherry', side: 'a', weapon: 'rifle', moves: ['ricochet', 'fragGrenade'], speed: 4 },
    { id: 'e:1', side: 'b', weapon: 'nunchaku', moves: ['counter'], speed: 4.6 }, { id: 'e:2', side: 'b', weapon: 'shotgun', moves: ['bothBarrels', 'knockedBack'], speed: 3.4 }, { id: 'e:3', side: 'b', weapon: 'rifle', moves: ['frostGrenade', 'jumpStart'], speed: 4 }];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), HP = 40;
  const clear = (p, m = 7.5) => p[0] >= MAP.in[0] && p[0] <= MAP.in[2] && p[1] >= MAP.in[1] && p[1] <= MAP.in[3] && !MAP.solid.some(({ b }) => p[0] > b[0] - m && p[0] < b[0] + b[2] + m && p[1] > b[1] - m && p[1] < b[1] + b[3] + m);
  const crosses = (a, b, m = 6) => { const n = Math.ceil(dist(a, b) / 3); for (let i = 1; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; if (MAP.solid.some(({ b: q }) => p[0] > q[0] - m && p[0] < q[0] + q[2] + m && p[1] > q[1] - m && p[1] < q[1] + q[3] + m)) return true; } return false; };
  const CORNERS = MAP.solid.flatMap(({ b }) => [[b[0] - 9, b[1] - 9], [b[0] + b[2] + 9, b[1] - 9], [b[0] - 9, b[1] + b[3] + 9], [b[0] + b[2] + 9, b[1] + b[3] + 9]]).filter((p) => clear(p));
  /** The way from a to b round what stands on the roof (at most two corners). */
  function route(a, b) {
    if (!crosses(a, b)) return [b];
    let best = null, d = 1e9;
    for (const p of CORNERS) { const ap = !crosses(a, p); if (ap && !crosses(p, b)) { const x = dist(a, p) + dist(p, b); if (x < d) { d = x; best = [p, b]; } } if (ap) for (const q of CORNERS) if (q !== p) { const x = dist(a, p) + dist(p, q) + dist(q, b); if (x < d && !crosses(p, q) && !crosses(q, b)) { d = x; best = [p, q, b]; } } }
    return best ?? [b];
  }
  function plan(seed) {
    const r = rngOf(seed), U = Object.fromEntries(CREW().map((u) => [u.id, { ...u, hp: HP, up: true, used: {}, at: null, chilled: false, knocked: 0, dealt: 0 }]));
    for (const s of ['a', 'b']) Object.values(U).filter((u) => u.side === s).forEach((u, i) => { u.at = SPOTS[s].back[[1, 0, 2][i]]; });
    const start = Object.fromEntries(Object.values(U).map((u) => [u.id, u.at])), ev = [];
    const foes = (u) => Object.values(U).filter((x) => x.side !== u.side && x.up), mates = (u) => Object.values(U).filter((x) => x.side === u.side && x.up && x !== u);
    const free = (p, u) => clear(p) && !Object.values(U).some((x) => x !== u && Math.hypot(x.at[0] - p[0], (x.at[1] - p[1]) * 0.75) < (x.up ? 16 : 11));
    const near = (p, u) => { if (free(p, u)) return p; for (let k = 5; k < 60; k += 5) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.3, q = [p[0] + Math.cos(a) * k, p[1] + Math.sin(a) * k]; if (free(q, u)) return q; } return u.at; };
    const can = (u, m) => u.moves.includes(m) && !u.used[m], covered = (u) => !u.knocked && !clear(u.at, 11), roll = (a, b) => Math.round(a + r() * (b - a)), over = () => !foes(U.incense).length || !foes(U['e:1']).length;
    let round = 0;
    const push = (e) => { ev.push({ round, ...e }); return e; };
    const hurt = (by, v, d, h) => { v.hp = Math.max(0, v.hp - d); by.dealt += d; Object.assign(h, { hit: true, amount: d, left: v.hp, fell: v.hp <= 0 }); if (h.fell) v.up = false; };
    const strike = (by, v, p, lo, hi) => { const h = { id: v.id, hit: false }; if (v.up && r() < p) { const crit = r() < 0.14; h.crit = crit; hurt(by, v, Math.round(roll(lo, hi) * (crit ? 1.5 : 1)), h); } return h; };
    const revive = (h) => { if (!h.fell) return; const v = U[h.id], by = mates(v).find((m) => can(m, 'jumpStart')); if (!by) return; by.used.jumpStart = true; v.hp = 10; v.up = true; push({ do: 'revive', who: by.id, target: v.id, hp: 10 }); };
    const counter = (h, u) => { const v = U[h.id]; if (h.hit || !v.up || !u.up || !can(v, 'counter')) return; v.used.counter = true; const c = strike(v, u, 0.85, 12, 16); push({ do: 'counter', who: v.id, target: u.id, hits: [c] }); revive(c); };
    const choose = (u) => foes(u).map((f) => [f, dist(u.at, f.at) + f.hp * 1.2 + r() * 45]).sort((x, y) => x[1] - y[1])[0][0];
    const packed = (fs) => { const c = [fs.reduce((n, f) => n + f.at[0], 0) / fs.length, fs.reduce((n, f) => n + f.at[1], 0) / fs.length]; return Math.max(...fs.map((f) => dist(f.at, c))); };
    const cluster = (u) => { const f = foes(u); if (f.length < 2) return null; if (packed(f) < 36) return f; if (f.length === 3) for (let i = 0; i < 3; i++) { const two = f.filter((_, k) => k !== i); if (packed(two) < 27) return two; } return null; };
    const go = (u, to) => { const p = near(to, u); if (dist(p, u.at) < 3) return null; const w = route(u.at, p); u.at = p; return w; };
    const fling = (by, v, k) => { const d = dist(by, v.at) || 1; for (const s of [k, k * 0.6]) for (const t of [0, 0.5, -0.5]) { const a = Math.atan2(v.at[1] - by[1], v.at[0] - by[0]) + t, p = [v.at[0] + Math.cos(a) * s, v.at[1] + Math.sin(a) * s]; if (d && free(p, v)) { v.at = p; return p; } } return null; };
    function turn(u) {
      if (!u.up || over()) return;
      if (u.chilled) { u.chilled = false; push({ do: 'held', who: u.id }); return; }
      const t = choose(u); let path = null;
      if (u.weapon === 'rifle') {
        const own = SPOTS[u.side], pool = round < 2 ? own.back : [...own.front, ...own.back]; const s = pool.filter((p) => free(p, u) && dist(p, u.at) > 12); if (s.length && (round > 0) && r() < 0.8) path = go(u, s[Math.floor(r() * s.length)]);
        const c = round > 0 ? cluster(u) : null;
        if (c && can(u, 'fragGrenade') && !(c.length === foes(u).length && c.every((f) => f.hp <= 9))) { u.used.fragGrenade = true; const at = [c.reduce((n, f) => n + f.at[0], 0) / c.length, c.reduce((n, f) => n + f.at[1], 0) / c.length]; const hits = c.map((v) => { const h = { id: v.id }; hurt(u, v, roll(7, 9), h); if (v.up) h.to = fling(at, v, 13); return h; }); push({ do: 'frag', who: u.id, path, hits, at }); hits.forEach(revive); return; }
        if (c && can(u, 'frostGrenade')) { u.used.frostGrenade = true; c.forEach((v) => { v.chilled = true; }); push({ do: 'frost', who: u.id, path, hits: c.map((v) => ({ id: v.id })) }); return; }
        if (round > 1 && can(u, 'ricochet') && foes(u).length >= 2) { u.used.ricochet = true; const list = foes(u).sort((x, y) => dist(u.at, x.at) - dist(u.at, y.at)).slice(0, 3); const hits = list.map((v) => strike(u, v, 0.72, 8, 11)); push({ do: 'ricochet', who: u.id, path, hits }); hits.forEach(revive); return; }
        const h = strike(u, t, covered(t) ? 0.56 : 0.72, 8, 12); push({ do: 'shot', who: u.id, path, hits: [h] }); revive(h); counter(h, u); return;
      }
      if (u.weapon === 'shotgun') {
        if (round === 0) { path = go(u, SPOTS[u.side].front[1 + Math.floor(r() * 2)]); } else { const d = dist(u.at, t.at); const s = 44; path = d > 60 || d < 26 || crosses(u.at, t.at, 2) ? go(u, [t.at[0] + (u.at[0] - t.at[0]) / d * s, t.at[1] + (u.at[1] - t.at[1]) / d * s]) : null; }
        const both = can(u, 'bothBarrels') && foes(u).length >= 3 && round > 0; if (both) u.used.bothBarrels = true;
        for (let k = 0; k < (both ? 2 : 1) && u.up && !over(); k++) {
          const aim = [...t.at], a0 = Math.atan2(aim[1] - u.at[1], aim[0] - u.at[0]), hits = [];
          for (const v of foes(u)) { const d = dist(u.at, v.at); let da = Math.abs(Math.atan2(v.at[1] - u.at[1], v.at[0] - u.at[0]) - a0); da = Math.min(da, 6.283 - da); if (d > 160 || da > 25 * Math.PI / 180) continue; const close = d < 62; const h = strike(u, v, close ? 0.74 : 0.58, close ? 10 : 5, close ? 15 : 8); h.d = d; if (h.hit && !h.fell && close) { h.knock = covered(v); if (h.knock) v.knocked = 2; h.to = fling(u.at, v, 20); } hits.push(h); }
          hits.sort((x, y) => x.d - y.d); push({ do: 'cone', who: u.id, path: k ? null : path, aim, hits, both: both && !k, second: both && !!k }); hits.forEach(revive); if (hits.length === 1) counter(hits[0], u);
        } return;
      }
      if (round === 0) { path = go(u, SPOTS[u.side].front[0]); if (path) push({ do: 'move', who: u.id, path }); return; }
      // stands beside, never above or below: seen as small bodies, two in one column hide each other
      const beside = Math.abs(u.at[1] - t.at[1]) < 6 && Math.abs(u.at[0] - t.at[0]) < 24, sd = u.at[0] <= t.at[0] ? -1 : 1, spot = [[sd * 20, 1], [-sd * 20, 1], [sd * 20, 8], [-sd * 20, 8], [sd * 20, -8], [-sd * 20, -8]].map(([x, y]) => [t.at[0] + x, t.at[1] + y]).find((p) => free(p, u));
      if (!beside) path = go(u, spot ?? [t.at[0] + sd * 20, t.at[1]]);
      const h = strike(u, t, 0.76, 10, 15); if (h.hit && !h.fell && r() < 0.5) h.to = fling(u.at, t, 12); push({ do: 'close', who: u.id, path, hits: [h] }); revive(h);
    }
    for (; round < 14 && !over(); round++) {
      const order = Object.values(U).filter((u) => u.up).map((u) => [u, u.speed + r() * 2.4]).sort((x, y) => y[1] - x[1]).map((x) => x[0]);
      for (const u of order) turn(u);
      for (const u of Object.values(U)) if (u.knocked) u.knocked--;
    }
    const last = [...ev].reverse().find((e) => e.hits?.some((h) => h.fell)); const fin = last && ev.indexOf(last) === ev.length - 1 && ['shot', 'cone', 'close', 'counter', 'ricochet'].includes(last.do);
    if (fin) last.finish = [...last.hits].reverse().find((h) => h.fell).id;
    const win = foes(U['e:1']).length ? 'a' : 'b';
    return { seed, start, ev, win, ok: !!fin && over(), hp: Object.fromEntries(Object.values(U).map((u) => [u.id, u.hp])), dealt: Object.fromEntries(Object.values(U).map((u) => [u.id, u.dealt])), rounds: round, used: Object.fromEntries(Object.values(U).map((u) => [u.id, Object.keys(u.used)])) };
  }
  /** The first seed from here whose fight ends on a weapon's blow. */
  const fight = (seed) => { for (let s = seed; ; s++) { const p = plan(s); if (p.ok) return p; } };
  root.Rooftop3 = { plan, fight, MAP, SPOTS, CREW, HP, route, clear, dist };
})(typeof window === 'undefined' ? globalThis : window);
