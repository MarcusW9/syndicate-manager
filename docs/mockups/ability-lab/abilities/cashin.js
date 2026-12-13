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
  const light = async (u, id, c, ms = 500) => { const p = P(u, id); const k = el('circle', { cx: p[0], cy: p[1], r: 10, fill: c, opacity: 0.45 }, u.fx); await tween(ms, (e) => { k.setAttribute('r', 10 + 8 * e); k.style.opacity = 0.45 * (1 - e); }); k.remove(); };
  const drainDim = (u, id, ms = 600) => tween(ms, (e) => { const o = u.tok[id].g; o.style.opacity = 1 - 0.45 * e; });
  const restore = (u, ids) => ids.forEach((id) => { u.tok[id].g.style.opacity = 1; });
  Kit.ability({
    id: 'cashin', name: 'Cash In',
    rules: 'Twice a fight, when anyone on the crew puts a status on an enemy, the carrier takes a free shot at it, hitting 10 HP harder for each status it carries (up to 30).',
    variants: [
      { id: 'now', tag: 'Now', name: 'A plain extra shot', note: 'Not drawn yet: an ordinary bolt a beat after the status lands. Free, but nothing says why it happened or what it is worth.',
        async play(u) { const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, COL.burn, 200); ring(u, t, COL.burn, 16, 400); dmg(u, 'g2', 4); await wait(350); await bolt(u, P(u, 'K'), t, '#ffd84a', 200); sparks(u, t, '#fff', 4, 6); dmg(u, 'g2', 12); float(u, t, '−12'); await wait(600); } },
      { id: 'siphon', tag: 'Proposal', name: 'Siphon', note: 'One enemy carries three statuses (three coloured dots above it). The shot lands, and a life-force mote streams out of the body for each status, in that status\'s colour, curving into Kade, who swells with light. The body dims as it is drained. Reads as "each status is worth something". About 2.5s; needs the stage to know each status colour (it already draws them).',
        async play(u) { const t = P(u, 'g2'); const k = P(u, 'K');
          await bolt(u, P(u, 'V'), t, COL.burn, 180); const ds = [tag(u, 'g2', COL.burn, 0), tag(u, 'g2', COL.mark, 1), tag(u, 'g2', COL.inf, 2)]; ring(u, t, COL.burn, 16, 380); float(u, t, 'BURNING', COL.burn); await wait(500);
          glow(u, 'K', '#ffd84a', 400); await wait(250); await bolt(u, k, t, '#ffd84a', 170, 2); sparks(u, t, '#fff', 6, 10); shake(u, 'g2', 220);
          const cs = [COL.burn, COL.mark, COL.inf]; const run = cs.map(async (c, i) => { await wait(i * 160); ds[i].remove(); await wisp(u, [t[0] - 9 + i * 6, t[1] - 15], k, c, 760, i % 2 ? 0.45 : -0.45); light(u, 'K', c, 400); float(u, [k[0] + 18, k[1] - 6 - i * 10], '+10', c); });
          drainDim(u, 'g2', 900); await Promise.all(run); dmg(u, 'g2', 20); float(u, [t[0], t[1] + 16], '−20'); ring(u, k, '#ffd84a', 22, 450); restore(u, ['g2']); await wait(700); } },
      { id: 'harvest', tag: 'Proposal', name: 'Harvest', note: 'Three enemies already carry a status (A marked, C infected, D burning). When one more lands on B, threads of life force are pulled out of every afflicted body at once and gather into a bright orb at Kade, which grows with each thread. Kade then fires it as one heavy bolt into the target, with a big number. Shows the whole battlefield feeding the shot, so more afflicted enemies reads as a bigger payoff. Longest (about 3.5s); the strongest "multiple statuses" picture.',
        async play(u) { const k = P(u, 'K'); const src = [['g1', COL.mark], ['g3', COL.inf], ['g4', COL.burn]]; const t = P(u, 'g2');
          const ds = src.map(([id, c]) => tag(u, id, c)); await wait(500);
          await bolt(u, P(u, 'V'), t, COL.exp, 180); ds.push(tag(u, 'g2', COL.exp)); ring(u, t, COL.exp, 16, 380); float(u, t, 'EXPOSED', COL.exp); await wait(450);
          glow(u, 'K', '#ffd84a', 1500); const orbEl = el('circle', { cx: k[0], cy: k[1], r: 3, fill: '#ffd84a', style: 'filter:drop-shadow(0 0 6px #ffd84a)' }, u.fx);
          const all = [...src, ['g2', COL.exp]]; let n = 0;
          await Promise.all(all.map(async ([id, c], i) => { await wait(i * 200); const p = P(u, id); const th = el('line', { x1: p[0], y1: p[1], x2: k[0], y2: k[1], stroke: c, 'stroke-width': 1, opacity: 0.45, 'stroke-dasharray': '2 3' }, u.fx); u.tok[id].g.style.opacity = 0.65; await wisp(u, p, k, c, 650, 0.3); n++; orbEl.setAttribute('r', 3 + n * 2.2); th.remove(); ring(u, k, c, 14, 300); }));
          await wait(200); await tween(420, (e) => { const q = lerp(k, t, e); orbEl.setAttribute('cx', q[0]); orbEl.setAttribute('cy', q[1]); orbEl.setAttribute('r', 12 - 4 * e); }, ease.in); orbEl.remove();
          sparks(u, t, '#ffd84a', 12, 16); ring(u, t, '#ffd84a', 28, 500, 3); shake(u, 'g2', 300); dmg(u, 'g2', 24); float(u, t, '−24', '#ffd84a'); ds.forEach((d) => d.remove()); restore(u, ['g1', 'g2', 'g3', 'g4']); await wait(800); } },
    ],
  });
})();
