// Cash In. Picture only. Revised 2026-12-13 (owner: "more of a visual effect, as if they are pulling the life force out of the affected, and show it when multiple have status").
// Crew: K Kade (the carrier), M, J, V. Foes g1..g4. Status colours: burning orange, marked yellow, infected green, exposed pink.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, bars, fade, glow, bolt, orb, el, ease, lerp } = Kit;
  const COL = { burn: '#ff9a3c', mark: '#f2d541', inf: '#7be36b', exp: '#ff6fa8' };
  const tag = (u, id, c, n = 0) => { const p = P(u, id); const d = el('circle', { cx: p[0] - 9 + n * 6, cy: p[1] - 15, r: 2.6, fill: c }, u.fx); return d; };
  // wisp: a soft life-force mote that curves from a body to a point, trailing a faint tail.
  const wisp = async (u, a, b, c, ms = 700, bow = 0.35, r = 3.2) => {
    const tail = el('circle', { r: r * 0.55, fill: c, opacity: 0.35 }, u.fx);
    const head = el('circle', { r, fill: c, style: `filter:drop-shadow(0 0 4px ${c})` }, u.fx);
    const at = (t) => { const m = lerp(a, b, t); const nx = -(b[1] - a[1]), ny = b[0] - a[0]; const k = Math.sin(Math.PI * t) * bow; return [m[0] + nx * k, m[1] + ny * k]; };
    await tween(ms, (t) => { const p = at(t), q = at(Math.max(0, t - 0.12)); head.setAttribute('cx', p[0]); head.setAttribute('cy', p[1]); tail.setAttribute('cx', q[0]); tail.setAttribute('cy', q[1]); head.setAttribute('r', r * (1 - t * 0.35)); }, ease.io);
    head.remove(); tail.remove();
  };
  const RED = '#e8283c';
  // ribbon: a crimson tendril that whips out of the body along a swirling curve into the carrier (a bright head, a fading tail). `sw` sets the swirl's side and size.
  const ribbon = async (u, a, b, sw, ms = 800) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const c1 = [mx + nx * sw * 0.45 + (b[0] - a[0]) * -0.15, my + ny * sw * 0.45 + (b[1] - a[1]) * -0.15], c2 = [mx + nx * -sw * 0.3 + (b[0] - a[0]) * 0.2, my + ny * -sw * 0.3 + (b[1] - a[1]) * 0.2];
    const d = `M${a[0]} ${a[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
    const mk = (w, col, extra = {}) => el('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0 2', ...extra }, u.fx);
    const outer = mk(5, '#7a0f1f', { opacity: 0.8, style: 'filter:drop-shadow(0 0 5px #e8283c)' }), mid = mk(3, RED), core = mk(1.2, '#ff9a8a');
    await tween(ms, (t) => { const head = Math.min(1, t * 1.6), tail = Math.max(0, t * 1.25 - 0.25); for (const x of [outer, mid, core]) { x.setAttribute('stroke-dasharray', `${Math.max(0, head - tail)} 2`); x.setAttribute('stroke-dashoffset', -tail); } }, ease.io);
    outer.remove(); mid.remove(); core.remove();
  };
  // rise: a tall curling red streak that whips up from a point and fades into the air, with a few drifting motes. `x` offsets it sideways, `h` is its height.
  const rise = async (u, a, x, h, ms = 900, soft = false) => {
    const sx = a[0] + x, sy = a[1] + 6, dir = x < 0 ? -1 : 1;
    const d = `M${sx} ${sy} C${sx + dir * 14} ${sy - h * 0.35} ${sx - dir * 16} ${sy - h * 0.65} ${sx + dir * 6} ${sy - h}`;
    const mk = (w, col, extra = {}) => el('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0 2', ...extra }, u.fx);
    const outer = mk(5, '#7a0f1f', { opacity: soft ? 0.6 : 0.85, style: 'filter:drop-shadow(0 0 5px #e8283c)' }), mid = mk(2.6, RED), core = mk(1, '#ff9a8a');
    const motes = Array.from({ length: 4 }, (_, i) => el('circle', { cx: sx + (i - 1.5) * 5, cy: sy - 4, r: 1.6, fill: RED, opacity: 0 }, u.fx));
    await tween(ms, (t) => { const head = Math.min(1, t * 1.7), tail = Math.max(0, t * 1.3 - 0.3); for (const e of [outer, mid, core]) { e.setAttribute('stroke-dasharray', `${Math.max(0, head - tail)} 2`); e.setAttribute('stroke-dashoffset', -tail); e.style.opacity = t > 0.8 ? (1 - t) * 5 : 1; }
      motes.forEach((m, i) => { const q = Math.min(1, t * (0.9 + i * 0.15)); m.setAttribute('cy', sy - 4 - q * (h + 8 + i * 4)); m.setAttribute('cx', sx + (i - 1.5) * 5 + Math.sin(q * 6 + i) * 4); m.style.opacity = q < 0.1 ? 0 : (1 - q) * 0.9; }); }, ease.out);
    [outer, mid, core, ...motes].forEach((e) => e.remove());
  };
  const crimson = async (u, id, ms = 450) => { const p = P(u, id); const k = el('circle', { cx: p[0], cy: p[1], r: 10, fill: RED, opacity: 0.5 }, u.fx); await tween(ms, (e) => { k.setAttribute('r', 10 + 9 * e); k.style.opacity = 0.5 * (1 - e); }); k.remove(); };
  const light = async (u, id, c, ms = 500) => { const p = P(u, id); const k = el('circle', { cx: p[0], cy: p[1], r: 10, fill: c, opacity: 0.45 }, u.fx); await tween(ms, (e) => { k.setAttribute('r', 10 + 8 * e); k.style.opacity = 0.45 * (1 - e); }); k.remove(); };
  const drainDim = (u, id, ms = 600) => tween(ms, (e) => { const o = u.tok[id].g; o.style.opacity = 1 - 0.45 * e; });
  const restore = (u, ids) => ids.forEach((id) => { u.tok[id].g.style.opacity = 1; });
  Kit.ability({
    id: 'cashin', name: 'Cash In',
    rules: 'Twice a fight, when anyone on the crew puts a status on an enemy, the carrier takes a free shot at it, hitting 10 HP harder for each status it carries (up to 30).',
    variants: [
      { id: 'now', tag: 'Now', name: 'A plain extra shot', note: 'Not drawn yet: an ordinary bolt a beat after the status lands. Free, but nothing says why it happened or what it is worth.',
        async play(u) { const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, COL.burn, 200); ring(u, t, COL.burn, 16, 400); dmg(u, 'g2', 4); await wait(350); await bolt(u, P(u, 'K'), t, '#ffd84a', 200); sparks(u, t, '#fff', 4, 6); dmg(u, 'g2', 12); float(u, t, '−12'); await wait(600); } },
      { id: 'ribbons', tag: 'Proposal', name: 'Blood ribbons (Vladimir Q)', note: 'After the shot lands, crimson ribbons whip out of the afflicted body in swirling curves and stream into Kade, who pulses red as they hit. One ribbon for each status on the body (three here), so a loaded body bleeds more. The target dims as it is drained, then the damage number lands. About 2s.',
        async play(u) { const t = P(u, 'g2'); const k = P(u, 'K');
          await bolt(u, P(u, 'V'), t, COL.burn, 180); const ds = [tag(u, 'g2', COL.burn, 0), tag(u, 'g2', COL.mark, 1), tag(u, 'g2', COL.inf, 2)]; ring(u, t, COL.burn, 16, 380); float(u, t, 'BURNING', COL.burn); await wait(500);
          await bolt(u, k, t, '#ffd84a', 170, 2); sparks(u, t, '#fff', 6, 10); shake(u, 'g2', 220); ds.forEach((d) => d.remove());
          drainDim(u, 'g2', 900); const run = [0, 1, 2].map(async (i) => { await wait(i * 140); await ribbon(u, t, k, (i - 1) * 1.1, 800); crimson(u, 'K'); float(u, [k[0] + 18, k[1] - 6 - i * 10], '+10', RED); });
          await Promise.all(run); ring(u, k, RED, 24, 450, 3); dmg(u, 'g2', 20); float(u, [t[0], t[1] + 16], '−20', RED); restore(u, ['g2']); await wait(700); } },
      { id: 'rise', tag: 'Proposal', name: 'Rising from the afflicted', note: 'The shot lands and red erupts out of the afflicted body upward: one tall curling streak for each status, whipping up and fading into the air, with drifting red motes behind them. The body dims as it is drained, then the damage lands. Everything stays on the target (nothing crosses the map), so it is the cheapest to stage and reads even when the carrier is off screen. About 2s.',
        async play(u) { const t = P(u, 'g2');
          await bolt(u, P(u, 'V'), t, COL.burn, 180); const ds = [tag(u, 'g2', COL.burn, 0), tag(u, 'g2', COL.mark, 1), tag(u, 'g2', COL.inf, 2)]; ring(u, t, COL.burn, 16, 380); float(u, t, 'BURNING', COL.burn); await wait(500);
          await bolt(u, P(u, 'K'), t, '#ffd84a', 170, 2); sparks(u, t, '#fff', 6, 10); shake(u, 'g2', 220); ds.forEach((d) => d.remove());
          drainDim(u, 'g2', 900); await Promise.all([0, 1, 2].map(async (i) => { await wait(i * 150); float(u, [t[0] + 16, t[1] - 4 - i * 10], '+10', RED); await rise(u, t, (i - 1) * 9, 38 + i * 8, 900); }));
          dmg(u, 'g2', 20); float(u, [t[0], t[1] + 16], '−20', RED); restore(u, ['g2']); await wait(700); } },
      { id: 'riseall', tag: 'Proposal', name: 'Rising, then it all pours into Kade', note: 'Red erupts upward out of every afflicted body at once (more bodies, more red). The streaks hang in the air, then sweep across to Kade and pour down into him in a crimson surge that climbs up around him, and his shot goes out heavy. The most dramatic and the most readable for "many are afflicted". About 3s.',
        async play(u) { const k = P(u, 'K'); const t = P(u, 'g2'); const src = [['g1', COL.mark, 1], ['g3', COL.inf, 1], ['g4', COL.burn, 2]];
          const ds = src.map(([id, c]) => tag(u, id, c)); await wait(500);
          await bolt(u, P(u, 'V'), t, COL.exp, 180); ds.push(tag(u, 'g2', COL.exp)); ring(u, t, COL.exp, 16, 380); float(u, t, 'EXPOSED', COL.exp); await wait(450);
          const all = [...src, ['g2', COL.exp, 1]]; all.forEach(([id]) => { u.tok[id].g.style.opacity = 0.6; });
          await Promise.all(all.map(async ([id, c, m], i) => { await wait(i * 150); await Promise.all(Array.from({ length: m }, (_, q) => rise(u, P(u, id), (q ? 1 : -1) * 7, 44, 800))); }));
          await Promise.all(all.map(async ([id, c, m], i) => { await wait(i * 120); await ribbon(u, [P(u, id)[0], P(u, id)[1] - 40], [k[0], k[1] - 30], 0.5 + i * 0.1, 650); crimson(u, 'K'); }));
          await rise(u, k, -8, 40, 500, true); rise(u, k, 8, 46, 500, true); ring(u, k, RED, 26, 450, 3); await wait(150);
          await bolt(u, k, t, RED, 200, 4); sparks(u, t, RED, 12, 16); ring(u, t, RED, 28, 500, 3); shake(u, 'g2', 300); dmg(u, 'g2', 24); float(u, t, '−24', RED); ds.forEach((d) => d.remove()); restore(u, ['g1', 'g2', 'g3', 'g4']); await wait(800); } },
    ],
  });
})();
