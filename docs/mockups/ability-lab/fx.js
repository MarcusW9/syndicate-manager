// Ability Lab polish kit (2026-12-12): the effects that give a mockup weight. Loaded after kit.js; adds Kit.fx. Picture only.
// Owner, of the first skill proposals: "These dont look very good just some very basic animations". So: glow (bloom), a camera that
// pushes in, muzzle flashes and tracers with a hot core, impacts with a hit-stop, a flash and a knock-back, plate shards, a drone with
// spinning rotors and a trail, lock-on brackets that close in, floor fractures that race, lightning, energy packets, a hex screen,
// a clock and a round timeline. Every helper draws into the card's own scene (u); most return a promise that ends with the beat.
(function () {
  const { el, tween, wait, lerp, ease, P, setHp, label } = Kit;
  const W = 360, H = 230;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let GID = 0;

  // A glowing layer on top of the map: anything drawn in it gets a soft bloom.
  function glow(u) {
    if (u.glowL && u.glowL.isConnected) return u.glowL;
    const id = 'fxb' + (++GID);
    const d = el('defs', {}, u.world);
    const f = el('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
    el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 2.2, result: 'b' }, f);
    const m = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
    u.glowL = el('g', { filter: `url(#${id})` }, u.world);
    return u.glowL;
  }
  const fadeOut = (e, ms = 200) => tween(ms, (t) => { e.style.opacity = 1 - t; }).then(() => e.remove());

  // The camera: cam(u, [x, y], zoom, ms) pushes in on a point; cam(u) goes back to the whole map.
  function cam(u, at, k = 1.35, ms = 420) {
    const from = u.camv || [W / 2, H / 2, 1], to = at ? [at[0], at[1], k] : [W / 2, H / 2, 1]; u.camv = to;
    return tween(ms, (t) => {
      const s = from[2] + (to[2] - from[2]) * t, x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t;
      const tx = Math.min(0, Math.max(W - W * s, W / 2 - x * s)), ty = Math.min(0, Math.max(H - H * s, H / 2 - y * s));
      u.world.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(3)})`); u.view = { tx, ty, s };
    }, ease.io);
  }
  // A jolt of the whole card (a heavy hit, a blast).
  function quake(u, amp = 3, ms = 260) {
    return tween(ms, (t) => { const k = amp * (1 - t); u.svg.style.transform = `translate(${(Math.sin(t * 55) * k).toFixed(2)}px, ${(Math.cos(t * 47) * k * 0.6).toFixed(2)}px)`; })
      .then(() => { u.svg.style.transform = ''; });
  }
  // The whole card flashes a colour for a moment (outside the camera).
  function flash(u, col = '#fff', peak = 0.35, ms = 220) {
    const r = el('rect', { x: 0, y: 0, width: W, height: H, fill: col, 'pointer-events': 'none' }, u.svg);
    return tween(ms, (t) => { r.style.opacity = peak * (1 - t); }).then(() => r.remove());
  }
  // Keep a text of width w centred at x inside what the camera shows (map units).
  function fit(u, x, w) { const v = u.view || { tx: 0, s: 1 }; const x0 = -v.tx / v.s + 4, x1 = (W - v.tx) / v.s - 4; return Math.max(x0 + w / 2, Math.min(x1 - w / 2, x)); }
  // A short pause on the impact frame (a hit-stop).
  const stop = (ms = 80) => wait(ms);

  // A muzzle flash at `at` pointing toward `to`.
  function muzzle(u, at, to, col = '#ffe7a3', size = 9) {
    const a = Math.atan2(to[1] - at[1], to[0] - at[0]) * 180 / Math.PI;
    const g = el('g', { transform: `translate(${at[0]} ${at[1]}) rotate(${a})` }, glow(u));
    el('path', { d: `M4 0L${size + 6} -${size * 0.45}L${size + 2} 0L${size + 6} ${size * 0.45}Z`, fill: col }, g);
    el('circle', { cx: 6, cy: 0, r: size * 0.45, fill: '#fff' }, g);
    return tween(110, (t) => { g.style.opacity = 1 - t; g.setAttribute('transform', `translate(${at[0]} ${at[1]}) rotate(${a}) scale(${1 + t * 0.4})`); }).then(() => g.remove());
  }
  // A tracer: a hot white core in a coloured glow, its tail chasing the head; fades on arrival.
  function tracer(u, a, b, col = '#ffd27a', ms = 150, w = 2.2, tail = 0.4) {
    const g = glow(u);
    const outer = el('line', { stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    const core = el('line', { stroke: '#fff', 'stroke-width': w * 0.4, 'stroke-linecap': 'round' }, g);
    const set = (p, q) => { for (const l of [outer, core]) { l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', q[0]); l.setAttribute('y2', q[1]); } };
    set(a, a);
    return tween(ms, (t) => set(lerp(a, b, Math.max(0, t - tail)), lerp(a, b, t))).then(() => {
      tween(130, (t) => { set(lerp(a, b, tail + (1 - tail) * t), b); outer.style.opacity = core.style.opacity = 1 - t; }).then(() => { outer.remove(); core.remove(); });
    });
  }
  // A shot from one unit at another: muzzle flash and tracer. o.miss: the tracer goes wide, past the target.
  async function shoot(u, from, to, o = {}) {
    const a = P(u, from), b0 = typeof to === 'string' ? P(u, to) : to;
    let b = b0;
    if (o.miss) { const d = [b0[0] - a[0], b0[1] - a[1]]; const n = Math.hypot(...d); b = [b0[0] + d[0] / n * 40 - d[1] / n * 14, b0[1] + d[1] / n * 40 + d[0] / n * 14]; }
    muzzle(u, a, b, o.flash || '#ffe7a3');
    await tracer(u, a, b, o.col || '#ffd27a', o.ms || 140, o.w || 2.2);
    if (o.miss) puff(u, b, '#8a93a3');
  }
  // A little cloud of dust where a shot lands on nothing.
  function puff(u, at, col = '#8a93a3', n = 7) {
    for (let i = 0; i < n; i++) {
      const c = el('circle', { cx: at[0], cy: at[1], r: 1.5, fill: col }, u.fx);
      const a = rnd(0, Math.PI * 2), d = rnd(4, 11);
      tween(rnd(380, 600), (t) => { c.setAttribute('cx', at[0] + Math.cos(a) * d * t); c.setAttribute('cy', at[1] + Math.sin(a) * d * t - 4 * t); c.setAttribute('r', 1.5 + 2.5 * t); c.style.opacity = 0.7 * (1 - t); }, ease.out).then(() => c.remove());
    }
  }
  // Sparks that fly out and fall a little.
  function burst(u, at, col = '#ffd27a', n = 10, reach = 16, ms = 420) {
    const g = glow(u);
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(reach * 0.5, reach), l = el('line', { stroke: i % 3 ? col : '#fff', 'stroke-width': rnd(0.8, 1.6), 'stroke-linecap': 'round' }, g);
      tween(ms * rnd(0.7, 1.1), (t) => {
        const r1 = d * t, r0 = Math.max(0, r1 - 5 * (1 - t)), fall = 6 * t * t;
        l.setAttribute('x1', at[0] + Math.cos(a) * r0); l.setAttribute('y1', at[1] + Math.sin(a) * r0 + fall);
        l.setAttribute('x2', at[0] + Math.cos(a) * r1); l.setAttribute('y2', at[1] + Math.sin(a) * r1 + fall);
        l.style.opacity = 1 - t;
      }, ease.out).then(() => l.remove());
    }
  }
  // A ring that blasts out (two at different speeds read as a shockwave).
  function wave(u, at, col, r = 26, ms = 480, w = 2) {
    const g = glow(u);
    const mk = (rr, mm, ww) => { const c = el('circle', { cx: at[0], cy: at[1], r: 2, fill: 'none', stroke: col, 'stroke-width': ww }, g); return tween(mm, (t) => { c.setAttribute('r', 2 + rr * t); c.style.opacity = 1 - t; c.setAttribute('stroke-width', ww * (1 - t * 0.7)); }, ease.out).then(() => c.remove()); };
    mk(r * 0.6, ms * 0.7, w * 1.4); return mk(r, ms, w);
  }
  // A token flashes white, is knocked back from `from` and settles.
  function knock(u, id, from, dist = 5, ms = 260) {
    const o = u.tok[id]; const [x, y] = o.pos; const f = typeof from === 'string' ? P(u, from) : from || [x - 1, y + 1];
    const d = [x - f[0], y - f[1]], n = Math.hypot(...d) || 1, k = [d[0] / n * dist, d[1] / n * dist];
    const fl = el('circle', { r: 11, fill: '#fff' }, o.g);
    tween(160, (t) => { fl.style.opacity = 0.9 * (1 - t); }).then(() => fl.remove());
    return tween(ms, (t) => { const e = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75; o.g.setAttribute('transform', `translate(${x + k[0] * e} ${y + k[1] * e})`); }, ease.lin)
      .then(() => o.g.setAttribute('transform', `translate(${x} ${y})`));
  }
  // A number that pops in big, overshoots, rises and fades.
  function pop(u, at, text, col = '#ffb0b8', size = 13) {
    const t = el('text', { class: 'float', x: at[0], y: at[1] - 16, fill: col }, u.fx); t.textContent = text; t.style.fontSize = size + 'px'; at = [fit(u, at[0], t.getComputedTextLength() * 1.15), at[1]]; t.setAttribute('x', at[0]);
    return tween(950, (e) => {
      const s = e < 0.15 ? 0.4 + 1.1 * (e / 0.15) : 1.5 - 0.5 * Math.min(1, (e - 0.15) / 0.2);
      t.setAttribute('transform', `translate(${at[0]} ${at[1] - 16 - e * 12}) scale(${s.toFixed(3)}) translate(${-at[0]} ${-(at[1] - 16)})`);
      t.style.opacity = e > 0.7 ? 1 - (e - 0.7) / 0.3 : 1;
    }).then(() => t.remove());
  }
  // A callout word that slams in with an overshoot, holds, and fades. Returns when it has gone (or at once, with o.keep).
  function callout(u, at, text, col = '#f2d541', o = {}) {
    const g = el('g', {}, u.fx);
    const t = el('text', { class: 'tag-svg', x: 0, y: 0 }, g); t.textContent = text; t.style.fill = col; t.style.fontSize = (o.size || 9) + 'px'; at = [fit(u, at[0], t.getComputedTextLength() * 1.1), at[1]];
    const hold = o.hold ?? 700;
    const p = tween(260, (e) => { const s = e < 0.6 ? 1.6 - e : 1 + 0.1 * Math.sin((e - 0.6) * 8); g.setAttribute('transform', `translate(${at[0]} ${at[1] - 4 * e}) scale(${s.toFixed(3)})`); g.style.opacity = Math.min(1, e * 3); }, ease.out)
      .then(() => (o.keep ? null : wait(hold).then(() => fadeOut(g, 220))));
    g.done = p; return o.keep ? g : p;
  }
  // A hit on a unit: hit-stop, flash and knock-back, sparks, a ring, the number, the bar drops. o.from: who fired; o.hp: HP lost.
  async function impact(u, id, o = {}) {
    const p = P(u, id), col = o.col || '#ffd27a';
    burst(u, p, col, o.big ? 14 : 9, o.big ? 22 : 15); wave(u, p, col, o.big ? 26 : 18, 380, 1.6);
    if (o.big) { quake(u, 2.5); flash(u, '#fff', 0.18); }
    if (o.hp) { Kit.dmg(u, id, o.hp); pop(u, p, o.text || `−${o.hp}`, o.numCol || '#ffb0b8', o.big ? 15 : 13); }
    else if (o.text) pop(u, p, o.text, o.numCol || col, 11);
    await Promise.all([knock(u, id, o.from, o.big ? 7 : 4), stop(o.big ? 120 : 70)]);
  }
  // A unit goes down: it tips over and greys, with a dust puff.
  async function down(u, id, from) {
    const o = u.tok[id]; const [x, y] = o.pos; const c = o.g.querySelector('circle.b');
    setHp(u, id, 0); puff(u, [x, y + 6], '#8a93a3', 9);
    await tween(340, (e) => { o.g.setAttribute('transform', `translate(${x} ${y + 3 * e}) rotate(${80 * e})`); o.g.style.opacity = 1 - 0.55 * e; }, ease.out);
    c.style.stroke = '#6b7280'; o.down = true;
  }

  // An armour plate (two arcs) that can crack: plateOn(u, id) returns { g, crack(from) }; crack throws shards and removes it.
  function plateOn(u, id, col = '#8fd8ff') {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    el('path', { d: 'M-13 -4A13.5 13.5 0 0 1 13 -4', fill: 'none', stroke: col, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-13 4A13.5 13.5 0 0 0 13 4', fill: 'none', stroke: col, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    return {
      g,
      async crack(from) { shards(u, [x, y], col, from); wave(u, [x, y], col, 20, 320, 1.4); await fadeOut(g, 120); },
      weak() { g.style.strokeDasharray = '3 3'; return tween(600, (t) => { g.style.opacity = 0.55 + 0.45 * Math.abs(Math.sin(t * 12)); }); },
    };
  }
  // Shards of a plate flying off, spinning, falling (away from `from` if given).
  function shards(u, at, col = '#8fd8ff', from, n = 8) {
    const away = from ? Math.atan2(at[1] - (typeof from === 'string' ? P(u, from) : from)[1], at[0] - (typeof from === 'string' ? P(u, from) : from)[0]) : null;
    for (let i = 0; i < n; i++) {
      const a = away != null ? away + rnd(-1, 1) : rnd(0, Math.PI * 2), d = rnd(10, 22), spin = rnd(-400, 400);
      const s = el('path', { d: 'M0 -2.5L2.2 1.8L-2 1.4Z', fill: col }, u.fx);
      tween(rnd(450, 650), (t) => { s.setAttribute('transform', `translate(${at[0] + Math.cos(a) * d * t} ${at[1] + Math.sin(a) * d * t + 10 * t * t}) rotate(${spin * t})`); s.style.opacity = 1 - t * t; }, ease.out).then(() => s.remove());
    }
  }

  // A drone: a body with four rotors that blur, and a pilot light. drone(u, at, col) returns { g, pos }; droneTo flies it.
  function drone(u, at, col = '#3de8d8') {
    const g = el('g', { transform: `translate(${at[0]} ${at[1]})` }, u.fx);
    const body = el('g', {}, g);
    for (const [x, y] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
      el('line', { x1: 0, y1: 0, x2: x, y2: y, stroke: col, 'stroke-width': 1.2 }, body);
      const r = el('ellipse', { cx: x, cy: y, rx: 3.6, ry: 1.1, fill: '#cfeef0', opacity: 0.7 }, body);
      const an = el('animate', { attributeName: 'rx', values: '3.6;0.8;3.6', dur: '0.11s', repeatCount: 'indefinite' }, r);
      an.beginElement?.();
    }
    el('rect', { x: -3.2, y: -3.2, width: 6.4, height: 6.4, transform: 'rotate(45)', fill: '#0e1218', stroke: col, 'stroke-width': 1.3 }, body);
    const eye = el('circle', { r: 1.3, fill: '#ff3d5f' }, body);
    el('animate', { attributeName: 'opacity', values: '1;0.3;1', dur: '0.6s', repeatCount: 'indefinite' }, eye);
    return { g, body, pos: at.slice(), col };
  }
  // Fly a drone to `to` along a curve (o.bow), banking into the turn, leaving a fading trail. o.ms, o.trail colour.
  function droneTo(u, d, to, o = {}) {
    const a = d.pos.slice(), b = typeof to === 'string' ? P(u, to) : to, bowk = o.bow ?? 0.25, col = o.trail || d.col;
    let last = a, n = 0;
    return tween(o.ms || 520, (t) => {
      const p = Kit.arcPt(a, b, bowk, t), vx = p[0] - last[0];
      d.g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${Math.max(-25, Math.min(25, vx * 6)).toFixed(1)})`);
      if (n++ % 2 === 0) { const c = el('circle', { cx: p[0], cy: p[1], r: 1.6, fill: col }, glow(u)); tween(360, (e) => { c.setAttribute('r', 1.6 * (1 - e)); c.style.opacity = 0.8 * (1 - e); }).then(() => c.remove()); }
      last = p;
    }, o.ease || ease.io).then(() => { d.pos = b.slice(); d.g.setAttribute('transform', `translate(${b[0]} ${b[1]})`); });
  }
  // A drone hovers in place (a small bob) for ms.
  const hover = (d, ms = 400) => { const [x, y] = d.pos; return tween(ms, (t) => d.g.setAttribute('transform', `translate(${x} ${y + Math.sin(t * Math.PI * 4) * 1.6})`)).then(() => d.g.setAttribute('transform', `translate(${x} ${y})`)); };
  // The drone launches: a ring at its feet and a short rise.
  async function launch(u, d) { wave(u, d.pos, d.col, 14, 320, 1.2); const [x, y] = d.pos; await tween(200, (t) => d.g.setAttribute('transform', `translate(${x} ${y - 8 * t}) scale(${0.4 + 0.6 * t})`), ease.out); d.pos = [x, y - 8]; }

  // Lock-on: four brackets close in from wide and turn square, a diamond drops above, a ring pings. Stays; returns its group.
  function lockOn(u, id, col = '#ff8a98', text, o = {}) {
    const p = typeof id === 'string' ? P(u, id) : id; const g = el('g', { transform: `translate(${p[0]} ${p[1]})` }, glow(u));
    const br = [];
    for (let i = 0; i < 4; i++) br.push(el('path', { d: 'M-4 -1V-4H-1', fill: 'none', stroke: col, 'stroke-width': 1.6, transform: `rotate(${i * 90})` }, el('g', {}, g)));
    const tag = el('path', { d: 'M0 -4L3.5 0L0 4L-3.5 0Z', fill: col }, g);
    const done = tween(o.ms || 340, (t) => {
      const r = 30 - 16 * t, rot = 45 * (1 - t);
      br.forEach((b, i) => b.parentNode.setAttribute('transform', `rotate(${i * 90 + rot}) translate(${-r * 0.7} ${-r * 0.7})`));
      tag.setAttribute('transform', `translate(0 ${-34 + 14 * t})`); tag.style.opacity = t;
    }, ease.out).then(() => { wave(u, p, col, 22, 360, 1.3); if (text) callout(u, [p[0], p[1] - 26], text, col, { hold: o.hold ?? 900 }); });
    g.done = done; return g;
  }

  // A fracture racing along the floor from a to b: a jagged glowing line drawn as it goes, with branches and debris. Stays; returns its group.
  function fracture(u, a, b, col = '#ffb347', ms = 520, o = {}) {
    const g = el('g', {}, glow(u)); const n = 9, pts = [a];
    for (let i = 1; i < n; i++) { const p = lerp(a, b, i / n); const d = [b[1] - a[1], a[0] - b[0]], m = Math.hypot(...d) || 1; const j = rnd(-1, 1) * (o.jag ?? 5); pts.push([p[0] + d[0] / m * j, p[1] + d[1] / m * j]); }
    pts.push(b);
    const dpath = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
    const line = el('path', { d: dpath, fill: 'none', stroke: col, 'stroke-width': o.w || 1.8, 'stroke-linejoin': 'bevel', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g);
    const branches = [];
    for (let i = 2; i < n; i += 3) { const p = pts[i], a2 = rnd(0, Math.PI * 2), l = rnd(5, 9); branches.push(el('path', { d: `M${p[0]} ${p[1]}L${p[0] + Math.cos(a2) * l} ${p[1] + Math.sin(a2) * l}`, fill: 'none', stroke: col, 'stroke-width': 1, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g)); }
    let k = 0;
    g.done = tween(ms, (t) => {
      line.setAttribute('stroke-dashoffset', 1 - t);
      branches.forEach((br, i) => { const s = (i + 1) / (branches.length + 1); br.setAttribute('stroke-dashoffset', Math.max(0, 1 - Math.max(0, (t - s) * 4))); });
      if (k++ % 3 === 0) { const p = lerp(a, b, t); puff(u, p, '#6f7682', 2); }
    }, o.ease || ease.in);
    return g;
  }
  // Lightning from a to b: a jagged path redrawn a few times (it flickers), gone after ms.
  function zap(u, a, b, col = '#7fe9ff', ms = 300, w = 1.6) {
    const pl = el('polyline', { fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, glow(u));
    const core = el('polyline', { fill: 'none', stroke: '#fff', 'stroke-width': w * 0.4, 'stroke-linejoin': 'round' }, glow(u));
    const draw = () => { const n = 7, pts = []; for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n); const j = i === 0 || i === n ? 0 : rnd(-5, 5); pts.push(`${(p[0] + j).toFixed(1)},${(p[1] - j * 0.6).toFixed(1)}`); } pl.setAttribute('points', pts.join(' ')); core.setAttribute('points', pts.join(' ')); };
    let f = 0;
    return tween(ms, (t) => { if (f++ % 3 === 0) draw(); pl.style.opacity = core.style.opacity = t > 0.7 ? (1 - t) / 0.3 : 1; }).then(() => { pl.remove(); core.remove(); });
  }
  // Packets of light running along a link from a to b (n of them, staggered).
  function packets(u, a, b, col = '#3de8d8', n = 4, ms = 520) {
    const ps = [];
    for (let i = 0; i < n; i++) ps.push(wait(i * (ms / (n * 2))).then(() => { const c = el('circle', { r: 1.8, fill: '#fff', stroke: col, 'stroke-width': 1 }, glow(u)); return tween(ms / 2, (t) => { const p = lerp(a, b, t); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); }, ease.io).then(() => c.remove()); }));
    return Promise.all(ps);
  }
  // A link line that draws from a to b and stays (dashed if o.dash). Returns the element.
  function link(u, a, b, col = '#3de8d8', ms = 260, o = {}) {
    const l = el('line', { x1: a[0], y1: a[1], x2: a[0], y2: a[1], stroke: col, 'stroke-width': o.w || 1.2, 'stroke-linecap': 'round', ...(o.dash ? { 'stroke-dasharray': o.dash } : {}) }, glow(u));
    l.done = tween(ms, (t) => { const h = lerp(a, b, t); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); }, ease.out); return l;
  }
  // A hex screen in front of a unit, facing `toward`: it unfolds, ripples on a hit (.hit), and shatters (.shatter).
  function hexScreen(u, id, toward, col = '#7fe9ff') {
    const p = P(u, id), q = typeof toward === 'string' ? P(u, toward) : toward;
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
    const g = el('g', { transform: `translate(${p[0]} ${p[1]}) rotate(${a}) translate(15 0)` }, glow(u));
    const cells = [];
    for (const [y, x] of [[-9, 0], [0, 0], [9, 0], [-4.5, 3], [4.5, 3]]) cells.push(el('path', { d: 'M0 -4.5L3.9 -2.25V2.25L0 4.5L-3.9 2.25V-2.25Z', transform: `translate(${x} ${y}) rotate(90)`, fill: col, 'fill-opacity': 0.18, stroke: col, 'stroke-width': 0.9 }, g));
    const s = {
      g,
      open: () => tween(300, (t) => cells.forEach((c, i) => { const k = Math.max(0, Math.min(1, t * 2 - i * 0.18)); c.style.opacity = k; c.setAttribute('transform', c.getAttribute('transform').replace(/ scale\([^)]*\)/, '') + ` scale(${k})`); }), ease.out),
      async hit(at) { cells.forEach((c) => c.setAttribute('fill-opacity', 0.6)); wave(u, at || p, col, 14, 260, 1.2); await tween(260, (t) => cells.forEach((c) => c.setAttribute('fill-opacity', 0.6 - 0.42 * t))); },
      async shatter() { shards(u, lerp(p, q, 0.15), col, p, 10); await fadeOut(g, 160); },
    };
    return s;
  }
  // A clock face at `at`; .set(t) moves the hand (0 to 1 is one turn); .ring() pings it.
  function clock(u, at, col = '#ffd27a', r = 9) {
    const g = el('g', { transform: `translate(${at[0]} ${at[1]})` }, glow(u));
    el('circle', { r, fill: '#0e1218', stroke: col, 'stroke-width': 1.3 }, g);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el('line', { x1: Math.cos(a) * (r - 2), y1: Math.sin(a) * (r - 2), x2: Math.cos(a) * (r - (i % 3 ? 1 : 3.5)), y2: Math.sin(a) * (r - (i % 3 ? 1 : 3.5)), stroke: col, 'stroke-width': 0.7 }, g); }
    const hand = el('line', { x1: 0, y1: 0, x2: 0, y2: -(r - 2), stroke: '#fff', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);
    return { g, set: (t) => hand.setAttribute('transform', `rotate(${t * 360})`), ring: () => wave(u, at, col, r + 10, 300, 1.2) };
  }
  // The round as a strip across the top: slots for each step and a playhead. timeline(u, steps) returns { g, at(i) [x, y], head(i, ms) }.
  function timeline(u, steps, o = {}) {
    const g = el('g', {}, u.svg); const x0 = 18, x1 = 342, y = o.y ?? 12, n = steps.length;
    el('rect', { x: x0 - 6, y: y - 9, width: x1 - x0 + 12, height: 18, fill: '#0b0e13', stroke: '#2a303b' }, g);
    el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: '#2a303b', 'stroke-width': 2 }, g);
    const at = (i) => [x0 + (x1 - x0) * (i + 0.5) / n, y];
    steps.forEach((s, i) => { const p = at(i); el('circle', { cx: p[0], cy: p[1], r: 2.5, fill: s.col || '#8b93a3' }, g); const t = el('text', { x: p[0], y: p[1] + 7.5, fill: s.col || '#8b93a3', 'font-size': 6.5, 'text-anchor': 'middle', 'font-family': 'Rajdhani,system-ui', 'font-weight': 700 }, g); t.textContent = s.label; });
    const ph = el('path', { d: 'M0 -7L3 -11H-3Z', fill: '#fff' }, g); let cur = -1;
    const head = (i, ms = 220) => { const from = cur < 0 ? at(0) : at(cur), to = at(i); cur = i; return tween(ms, (t) => { const p = lerp(from, to, t); ph.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }, ease.io); };
    head(0, 1);
    return { g, at, head };
  }
  // Embers rising off a burning unit, until stop() is called.
  function embers(u, id, col = '#ff9a3d') {
    let on = true; const p = P(u, id);
    (async () => { while (on && u.svg.isConnected) { const c = el('circle', { cx: p[0] + rnd(-7, 7), cy: p[1] + 4, r: rnd(0.8, 1.6), fill: col }, glow(u)); tween(rnd(500, 800), (t) => { c.setAttribute('cy', p[1] + 4 - 18 * t); c.style.opacity = 1 - t; }).then(() => c.remove()); await wait(70); } })();
    return () => { on = false; };
  }
  // An aim line from an enemy at a crew member, drawn red; .cancel() breaks it (no shot this round).
  function aim(u, from, to, col = '#ff3d5f') {
    const a = P(u, from), b = P(u, to); const l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0 }, u.fx0);
    tween(200, (t) => { l.style.opacity = 0.85 * t; });
    l.cancel = async (text = 'NO SHOT') => { const m = lerp(a, b, 0.5); callout(u, m, text, '#9aa1ad', { hold: 500 }); await tween(320, (t) => { l.setAttribute('stroke', '#5b6372'); l.style.opacity = 0.85 * (1 - t); }); l.remove(); };
    return l;
  }
  // An enemy group outlined, the outline drawn on (cleaner than the plain box).
  function group(u, ids, name, col = '#697787') {
    const pts = ids.map((id) => P(u, id)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x = Math.min(...xs) - 18, y = Math.min(...ys) - 18, w = Math.max(...xs) - Math.min(...xs) + 36, h = Math.max(...ys) - Math.min(...ys) + 36;
    const r = el('path', { d: `M${x + 8} ${y}H${x + w}V${y + h}H${x}V${y + 8}Z`, fill: col, 'fill-opacity': 0.04, stroke: col, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, u.fx0);
    label(u, [x + w / 2, y - 5], name, '#a8b4c3');
    return r;
  }

  // Chilled (2026-12-13): the one look for every chill, from Ice Rounds, the Frost Grenade or a Grenadier's burst, as the game's
  // STATUS_LOOK.chilled ("Frost on the body", the owner's pick of 2026-12-11): a pale rim and six short crystals growing out. Owner:
  // "The chill effect needs to look the same for any chill effect". chill.js, frostgrenade.js and grenadier.js all draw it from here.
  function chill(u, id, ms = 450) {
    const ICE = '#8fdcff', FROST = '#e4f7ff';
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    const rim = el('circle', { r: 11.5, fill: 'rgba(143,220,255,.18)', stroke: ICE, 'stroke-width': 1.4 }, g);
    const spikes = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6 + 0.3; spikes.push([el('line', { stroke: FROST, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g), a]); }
    tween(ms, (e) => { for (const [l, a] of spikes) { l.setAttribute('x1', Math.cos(a) * 11); l.setAttribute('y1', Math.sin(a) * 11); l.setAttribute('x2', Math.cos(a) * (11 + 5 * e)); l.setAttribute('y2', Math.sin(a) * (11 + 5 * e)); } rim.style.opacity = e; }, ease.out);
    return g;
  }

  // The shotgun's blast as the game draws it (ui/fightstage.js coneBlast, 2026-12-16): an orange wedge from the barrel toward `aim`
  // (o.deg either side, o.reach long), a muzzle flash, a pellet streak to each body caught (thicker the bigger its share), a spent shell
  // kicked out behind. hits: [[id, share, hp?], ...] (hp: what that body really loses, e.g. 0 behind a plate). o.hp: HP a full hit takes (each body loses its share). Resolves after the pellets land.
  async function cone(u, from, aim, hits = [], o = {}) {
    const a = typeof from === 'string' ? P(u, from) : from, b = typeof aim === 'string' ? P(u, aim) : aim;
    const deg = o.deg ?? 25, reach = o.reach ?? 190, col = o.col || '#ffb347';
    const base = Math.atan2(b[1] - a[1], b[0] - a[0]), h = (deg * Math.PI) / 180;
    const at = (ang, r) => [a[0] + Math.cos(ang) * r, a[1] + Math.sin(ang) * r];
    const [p1, p2] = [at(base - h, reach), at(base + h, reach)];
    const w = el('path', { d: `M${a[0]} ${a[1]}L${p1[0]} ${p1[1]}A${reach} ${reach} 0 0 1 ${p2[0]} ${p2[1]}Z`, fill: col, opacity: 0 }, u.fx0);
    tween(o.ms || 420, (t) => w.setAttribute('opacity', (t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8) * 0.28)).then(() => w.remove());
    muzzle(u, a, b, '#fff3b0', 12);
    const s = el('rect', { x: -2.4, y: -1.2, width: 4.8, height: 2.4, fill: '#d2442e', stroke: '#f0c060', 'stroke-width': 0.5 }, u.fx);
    const back = [-Math.cos(base) * 16, -Math.sin(base) * 16];
    tween(520, (t) => s.setAttribute('transform', `translate(${a[0] + back[0] * t} ${a[1] + back[1] * t - 18 * t * (1 - t) * 4 + 8 * t}) rotate(${t * 540})`)).then(() => fadeOut(s, 200));
    await Promise.all(hits.map(([id, sh]) => tracer(u, a, P(u, id), '#ffe0a8', 130, 0.8 + 1.6 * sh, 0.5)));
    for (const [id, sh, own] of hits) { const hp = own ?? (o.hp ? Math.max(1, Math.round(o.hp * sh)) : 0); if (o.hp || own != null) { Kit.dmg(u, id, hp); pop(u, P(u, id), hp ? `−${hp}` : '0', hp ? '#ffb0b8' : '#8fd8ff', sh >= 1 ? 14 : 11); } knock(u, id, a, 2 + 4 * sh); }
    await stop(70);
  }
  Kit.fx = { cone, chill, fit, glow, cam, quake, flash, stop, muzzle, tracer, shoot, puff, burst, wave, knock, pop, callout, impact, down, plateOn, shards, drone, droneTo, hover, launch, lockOn, fracture, zap, packets, link, hexScreen, clock, timeline, embers, aim, group, fadeOut, rnd };
})();
