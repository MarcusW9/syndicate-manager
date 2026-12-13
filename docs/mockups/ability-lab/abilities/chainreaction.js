// Chain Reaction. Picture only. g2 is burning and goes down; g1 and g3 are in its group. Half the hit goes to each; armour takes its share (g3 is plated).
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, fade, bolt, el, ease, glow } = Kit;
  const FIRE = '#ff9a3c';
  const flame = (u, id) => { const p = P(u, id); const d = el('circle', { cx: p[0] - 9, cy: p[1] - 15, r: 2.6, fill: FIRE }, u.fx); return d; };
  const down = (u, id) => { dmg(u, id, 40); tween(400, (e) => { u.tok[id].g.style.opacity = 1 - 0.7 * e; }); };
  const setup = async (u) => { const t = P(u, 'g2'); const d = flame(u, 'g2'); await bolt(u, P(u, 'K'), t, '#fff', 170, 2); sparks(u, t, '#fff', 8, 12); shake(u, 'g2', 220); down(u, 'g2'); float(u, t, 'DOWN', '#fff'); await wait(300); return { t, d }; };
  const hit = (u, id, v, plated) => { const p = P(u, id); dmg(u, id, v); shake(u, id, 240); float(u, p, plated ? `−${v} (plate)` : `−${v}`, FIRE); sparks(u, p, FIRE, 6, 9); };
  Kit.ability({
    id: 'chainreaction', name: 'Chain Reaction',
    rules: 'Once per fight, when a burning or infected enemy they dropped or put a status on goes down, it bursts: half their hit on every other enemy in its group. Armour takes its share.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Two numbers', note: 'Not drawn: the log gives the splash as a line and the numbers just drop. Nothing tells the player the burst came from the body that fell.',
        async play(u) { const { d } = await setup(u); d.remove(); await wait(250); hit(u, 'g1', 6); hit(u, 'g3', 3, true); await wait(700); } },
      { id: 'blast', tag: 'Proposal', name: 'Shockwave', note: 'The fallen body pops into a bright flash and a ring sweeps out from it to the others in its group, each getting a small impact as the ring reaches them (a plated one gets a clang and a shorter number). One beat, about 1.5s; the ring makes "the group" visible as a circle.',
        async play(u) { const { t, d } = await setup(u); d.remove(); sparks(u, t, FIRE, 14, 18); await tween(260, () => {}); const r = el('circle', { cx: t[0], cy: t[1], r: 4, fill: 'rgba(255,154,60,.18)', stroke: FIRE, 'stroke-width': 2 }, u.fx);
          const reach = { g1: P(u, 'g1'), g3: P(u, 'g3') }; const done = {};
          await tween(520, (e) => { r.setAttribute('r', 4 + 90 * e); r.style.opacity = 1 - e * 0.7; for (const id in reach) { const dx = reach[id][0] - t[0], dy = reach[id][1] - t[1]; if (!done[id] && Math.hypot(dx, dy) <= 4 + 90 * e) { done[id] = 1; hit(u, id, id === 'g3' ? 3 : 6, id === 'g3'); } } }, ease.out); r.remove(); await wait(700); } },
      { id: 'embers', tag: 'Proposal', name: 'Spreading embers', note: 'The body breaks into burning embers that arc across to each other enemy in its group (like Contagion\'s spores, but orange and fast), and each lights up as one lands. The link to Contagion\'s look is deliberate, and it shows which enemies were reached; a little busier at about 2s.',
        async play(u) { const { t, d } = await setup(u); d.remove();
          const go = async (id, v, plated) => { const b = P(u, id); for (let k = 0; k < 5; k++) { const e = el('circle', { cx: t[0], cy: t[1], r: 1.6 + (k % 2), fill: k % 2 ? '#ffd84a' : FIRE, style: 'filter:drop-shadow(0 0 3px #ff6a2a)' }, u.fx); const side = (k - 2) * 7; tween(480 + k * 40, (f) => { const mx = (t[0] + b[0]) / 2 + side * Math.sin(Math.PI * f), my = (t[1] + b[1]) / 2 - 18 * Math.sin(Math.PI * f); e.setAttribute('cx', t[0] + (b[0] - t[0]) * f + side * Math.sin(Math.PI * f) * 0.4); e.setAttribute('cy', t[1] + (b[1] - t[1]) * f - 18 * Math.sin(Math.PI * f)); }, ease.io).then(() => e.remove()); } await wait(560); hit(u, id, v, plated); };
          await Promise.all([go('g1', 6, false), go('g3', 3, true)]); await wait(600); } },
    ],
  });
})();
