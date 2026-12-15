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
  const RED = '#4aa3ff';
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
  // shroud: a soft crimson cloud that lifts off a body, billowing up and widening as it thins. `n` plumes (one a status), `h` the height it reaches.
  const shroud = async (u, a, n, h, ms = 1400) => {
    const puffs = []; const base = [a[0], a[1] + 6];
    for (let q = 0; q < n * 7; q++) { const plume = q % n, side = (plume - (n - 1) / 2) * 9; puffs.push({ d: q / (n * 7), side, r: 5 + Math.random() * 4, ph: Math.random() * 6, el: el('circle', { r: 5, fill: q % 3 ? '#2f7bea' : '#12306e', opacity: 0, style: 'filter:blur(3.5px)' }, u.fx) }); }
    const motes = Array.from({ length: n * 3 }, (_, i) => el('circle', { r: 1.4, fill: '#a9d6ff', opacity: 0 }, u.fx));
    await tween(ms, (t) => {
      for (const pf of puffs) { const q = Math.min(1, Math.max(0, (t - pf.d * 0.45) / 0.55)); const x = base[0] + pf.side + Math.sin(q * 5 + pf.ph) * (4 + q * 6), y = base[1] - q * h; pf.el.setAttribute('cx', x); pf.el.setAttribute('cy', y); pf.el.setAttribute('r', pf.r * (0.7 + q * 1.5)); pf.el.style.opacity = q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * q) * 0.5; }
      motes.forEach((m, i) => { const q = Math.min(1, Math.max(0, t * 1.1 - i * 0.04)); m.setAttribute('cx', base[0] + (i - motes.length / 2) * 4 + Math.sin(q * 6 + i) * 5); m.setAttribute('cy', base[1] - q * (h + 12)); m.style.opacity = q <= 0 ? 0 : (1 - q) * 0.8; });
    }, ease.out);
    [...puffs.map((x) => x.el), ...motes].forEach((e) => e.remove());
  };
  const crimson = async (u, id, ms = 450) => { const p = P(u, id); const k = el('circle', { cx: p[0], cy: p[1], r: 10, fill: RED, opacity: 0.5 }, u.fx); await tween(ms, (e) => { k.setAttribute('r', 10 + 9 * e); k.style.opacity = 0.5 * (1 - e); }); k.remove(); };
  const light = async (u, id, c, ms = 500) => { const p = P(u, id); const k = el('circle', { cx: p[0], cy: p[1], r: 10, fill: c, opacity: 0.45 }, u.fx); await tween(ms, (e) => { k.setAttribute('r', 10 + 8 * e); k.style.opacity = 0.45 * (1 - e); }); k.remove(); };
  const drainDim = (u, id, ms = 600) => tween(ms, (e) => { const o = u.tok[id].g; o.style.opacity = 1 - 0.45 * e; });
  const restore = (u, ids) => ids.forEach((id) => { u.tok[id].g.style.opacity = 1; });
  Kit.ability({
    id: 'cashin', name: 'Spike (was Cash In)',
    added: '2026-12-13', inGame: true, chosen: ['shroud'], decided: 'Shroud rising, blue, nothing flowing to the carrier (owner, 2026-12-13). Built in fightstage.js (the shroud step).',
    rules: 'Three times a fight, when anyone on the crew puts a status on an enemy, the carrier takes a free shot at it, hitting 10 HP harder for each status it carries (up to 30).',
    variants: [
      { id: 'now', tag: 'Now', name: 'A plain extra shot', note: 'Not drawn yet: an ordinary bolt a beat after the status lands. Free, but nothing says why it happened or what it is worth.',
        async play(u) { const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, COL.burn, 200); ring(u, t, COL.burn, 16, 400); dmg(u, 'g2', 4); await wait(350); await bolt(u, P(u, 'K'), t, '#ffd84a', 200); sparks(u, t, '#fff', 4, 6); dmg(u, 'g2', 12); float(u, t, '−12'); await wait(600); } },
      { id: 'shroud', tag: 'Proposal', name: 'Shroud rising', note: 'The shot lands and a soft blue shroud lifts off the afflicted body, billowing up and widening as it thins into the air. It is a cloud, not a streak: layered translucent puffs, darker at the heart, with a few motes. One more plume for each status on the body, so a loaded body smokes more. Nothing travels to Kade. The body dims as it is drained, then the damage lands. About 2s.',
        async play(u) { const t = P(u, 'g2');
          await bolt(u, P(u, 'V'), t, COL.burn, 180); const ds = [tag(u, 'g2', COL.burn, 0), tag(u, 'g2', COL.mark, 1), tag(u, 'g2', COL.inf, 2)]; ring(u, t, COL.burn, 16, 380); float(u, t, 'BURNING', COL.burn); await wait(500);
          await bolt(u, P(u, 'K'), t, '#ffd84a', 170, 2); sparks(u, t, '#fff', 6, 10); shake(u, 'g2', 220); ds.forEach((d) => d.remove());
          drainDim(u, 'g2', 1100); const run = shroud(u, t, 3, 46, 1500); await wait(500); float(u, [t[0] + 16, t[1] - 10], '+30', RED); await run;
          dmg(u, 'g2', 20); float(u, [t[0], t[1] + 16], '−20', RED); restore(u, ['g2']); await wait(700); } },
      { id: 'shroudall', tag: 'Proposal', name: 'Shroud, every afflicted body', note: 'Three enemies already carry a status; a fourth is hit. A blue shroud lifts off every afflicted body at once, thicker where more statuses are stacked, so the whole enemy line smokes blue. Then Kade\'s shot goes out and lands heavy on the new target. The shrouds are the "many are afflicted" read; Kade does not draw from them. About 3s.',
        async play(u) { const k = P(u, 'K'); const t = P(u, 'g2'); const src = [['g1', COL.mark, 1], ['g3', COL.inf, 1], ['g4', COL.burn, 2]];
          const ds = src.map(([id, c]) => tag(u, id, c)); await wait(500);
          await bolt(u, P(u, 'V'), t, COL.exp, 180); ds.push(tag(u, 'g2', COL.exp)); ring(u, t, COL.exp, 16, 380); float(u, t, 'EXPOSED', COL.exp); await wait(450);
          const all = [...src, ['g2', COL.exp, 1]]; all.forEach(([id]) => { u.tok[id].g.style.opacity = 0.65; });
          await Promise.all(all.map(async ([id, c, m], i) => { await wait(i * 180); await shroud(u, P(u, id), m, 40 + m * 6, 1300); }));
          await bolt(u, k, t, RED, 200, 4); sparks(u, t, RED, 12, 16); ring(u, t, RED, 28, 500, 3); shake(u, 'g2', 300); dmg(u, 'g2', 24); float(u, t, '−24', RED); ds.forEach((d) => d.remove()); restore(u, ['g1', 'g2', 'g3', 'g4']); await wait(800); } },
    ],
  });
})();
