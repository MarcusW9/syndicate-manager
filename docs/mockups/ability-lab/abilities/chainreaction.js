// Chain Reaction. Picture only. g2 is burning and goes down; g1 and g3 are in its group. Half the hit goes to each; armour takes its share (g3 is plated).
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, fade, bolt, el, ease, glow } = Kit;
  const FIRE = '#ff9a3c';
  const flame = (u, id) => { const p = P(u, id); const d = el('circle', { cx: p[0] - 9, cy: p[1] - 15, r: 2.6, fill: FIRE }, u.fx); return d; };
  const down = (u, id) => { dmg(u, id, 40); tween(400, (e) => { u.tok[id].g.style.opacity = 1 - 0.7 * e; }); };
  const setup = async (u) => { const t = P(u, 'g2'); const d = flame(u, 'g2'); await bolt(u, P(u, 'K'), t, '#fff', 170, 2); sparks(u, t, '#fff', 8, 12); shake(u, 'g2', 220); down(u, 'g2'); float(u, t, 'DOWN', '#fff'); await wait(300); return { t, d }; };
  const hit = (u, id, v, plated) => { const p = P(u, id); dmg(u, id, v); shake(u, id, 240); float(u, p, plated ? `−${v} (plate)` : `−${v}`, FIRE); sparks(u, p, FIRE, 6, 9); };
  Kit.ability({
    id: 'chainreaction', name: 'Chain Reaction', added: '2026-12-14', inGame: true, chosen: ['blast'], decided: 'Shockwave (revised) (owner, 2026-12-14). Built in fightstage.js (the shockwave and blastHit steps).',
    rules: 'Once per fight, when a burning or infected enemy they dropped or put a status on goes down, it bursts: half their hit on every other enemy in its group. Armour takes its share.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Two numbers', note: 'Not drawn: the log gives the splash as a line and the numbers just drop. Nothing tells the player the burst came from the body that fell.',
        async play(u) { const { d } = await setup(u); d.remove(); await wait(250); hit(u, 'g1', 6); hit(u, 'g3', 3, true); await wait(700); } },
      { id: 'blast', tag: 'Proposal', name: 'Shockwave (revised)', note: 'A concussive blast. The fallen body flashes white-hot, the whole map jolts, and a thick, fast ring tears outward with a second, fainter ring behind it and a band of heat shimmer between them. Grit and debris fly out with it. Each enemy in its group is knocked back a step as the ring hits (the plated one less, with a clang), then settles. About 1.6s; the jolt and the knockback are what sell it as a shock.',
        async play(u, svg) { const { t, d } = await setup(u); d.remove();
          const core = el('circle', { cx: t[0], cy: t[1], r: 4, fill: '#fff', style: 'filter:drop-shadow(0 0 10px #ffd28a)' }, u.fx); tween(240, (e) => { core.setAttribute('r', 4 + 16 * e); core.style.opacity = 1 - e; }).then(() => core.remove());
          tween(300, (e) => { svg.style.transform = `translate(${Math.sin(e * 50) * 4 * (1 - e)}px, ${Math.cos(e * 43) * 3 * (1 - e)}px)`; }).then(() => { svg.style.transform = ''; });
          for (let k = 0; k < 16; k++) { const a = (Math.PI * 2 * k) / 16 + k * 0.3, len = 30 + (k % 4) * 14; const g = el('rect', { x: t[0], y: t[1], width: 2 + (k % 3), height: 2 + (k % 2), fill: k % 3 ? '#8a6a4a' : '#d8c0a0' }, u.fx); tween(460, (e) => { g.setAttribute('x', t[0] + Math.cos(a) * len * e); g.setAttribute('y', t[1] + Math.sin(a) * len * e + 14 * e * e); g.style.opacity = 1 - e; }, ease.out).then(() => g.remove()); }
          const ring1 = el('circle', { cx: t[0], cy: t[1], r: 4, fill: 'none', stroke: '#fff3dc', 'stroke-width': 6 }, u.fx);
          const haze = el('circle', { cx: t[0], cy: t[1], r: 4, fill: 'none', stroke: 'rgba(255,200,140,.18)', 'stroke-width': 14 }, u.fx);
          const ring2 = el('circle', { cx: t[0], cy: t[1], r: 2, fill: 'none', stroke: FIRE, 'stroke-width': 2, opacity: 0.7 }, u.fx);
          const reach = { g1: P(u, 'g1'), g3: P(u, 'g3') }; const done = {};
          const knock = (id) => { const o = u.tok[id]; const [x, y] = o.pos; const dx = x - t[0], dy = y - t[1], n = Math.hypot(dx, dy) || 1; const k = id === 'g3' ? 4 : 9; tween(380, (e) => { const f = Math.sin(Math.PI * e) * k; o.g.setAttribute('transform', `translate(${x + (dx / n) * f} ${y + (dy / n) * f})`); }).then(() => o.g.setAttribute('transform', `translate(${x} ${y})`)); };
          await tween(460, (e) => { const R = 4 + 100 * e; ring1.setAttribute('r', R); ring1.setAttribute('stroke-width', 6 * (1 - e) + 0.5); ring1.style.opacity = 1 - e * 0.8; haze.setAttribute('r', Math.max(2, R - 9)); haze.style.opacity = 1 - e; ring2.setAttribute('r', Math.max(2, R - 18)); ring2.style.opacity = 0.7 * (1 - e);
            for (const id in reach) { const dx = reach[id][0] - t[0], dy = reach[id][1] - t[1]; if (!done[id] && Math.hypot(dx, dy) <= R) { done[id] = 1; knock(id); if (id === 'g3') { ring(u, reach[id], '#cfd8e8', 14, 260, 2.5); sparks(u, reach[id], '#cfd8e8', 6, 8); } hit(u, id, id === 'g3' ? 3 : 6, id === 'g3'); } } }, ease.out);
          ring1.remove(); haze.remove(); ring2.remove(); await wait(700); } },
      { id: 'arcs', tag: 'Proposal', name: 'Shock arcs', note: 'If "shock" should read as electric: the body goes down crackling, and jagged white-blue arcs jump from it to each enemy in its group at once, flickering two or three times before they let go. Each one jerks as it is struck. Brighter and more "tech" than the blast; it would tie Chain Reaction to the overload rig and Surge Rounds rather than to fire. About 1.4s.',
        async play(u) { const { t, d } = await setup(u); d.remove(); const BLU = '#9fd8ff';
          const zig = (a, b) => { const pts = [a]; const n = 7; for (let k = 1; k < n; k++) { const m = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny) || 1; const j = (Math.random() - 0.5) * 14; pts.push([m[0] + nx / L * j, m[1] + ny / L * j]); } pts.push(b); return 'M' + pts.map((p) => p.join(' ')).join('L'); };
          const zap = async (id, v, plated) => { const b = P(u, id); for (let f = 0; f < 3; f++) { const p1 = el('path', { d: zig(t, b), fill: 'none', stroke: BLU, 'stroke-width': 3.2, opacity: 0.45, style: 'filter:drop-shadow(0 0 5px #4aa3ff)' }, u.fx); const p2 = el('path', { d: zig(t, b), fill: 'none', stroke: '#fff', 'stroke-width': 1.2 }, u.fx); await wait(90); p1.remove(); p2.remove(); await wait(40); } sparks(u, b, BLU, 8, 10); shake(u, id, 260); hit(u, id, v, plated); };
          sparks(u, t, BLU, 10, 12); await Promise.all([zap('g1', 6, false), zap('g3', 3, true)]); await wait(700); } },
      { id: 'embers', tag: 'Proposal', name: 'Spreading embers', note: 'The body breaks into burning embers that arc across to each other enemy in its group (like Contagion\'s spores, but orange and fast), and each lights up as one lands. The link to Contagion\'s look is deliberate, and it shows which enemies were reached; a little busier at about 2s.',
        async play(u) { const { t, d } = await setup(u); d.remove();
          const go = async (id, v, plated) => { const b = P(u, id); for (let k = 0; k < 5; k++) { const e = el('circle', { cx: t[0], cy: t[1], r: 1.6 + (k % 2), fill: k % 2 ? '#ffd84a' : FIRE, style: 'filter:drop-shadow(0 0 3px #ff6a2a)' }, u.fx); const side = (k - 2) * 7; tween(480 + k * 40, (f) => { const mx = (t[0] + b[0]) / 2 + side * Math.sin(Math.PI * f), my = (t[1] + b[1]) / 2 - 18 * Math.sin(Math.PI * f); e.setAttribute('cx', t[0] + (b[0] - t[0]) * f + side * Math.sin(Math.PI * f) * 0.4); e.setAttribute('cy', t[1] + (b[1] - t[1]) * f - 18 * Math.sin(Math.PI * f)); }, ease.io).then(() => e.remove()); } await wait(560); hit(u, id, v, plated); };
          await Promise.all([go('g1', 6, false), go('g3', 3, true)]); await wait(600); } },
    ],
  });
})();
