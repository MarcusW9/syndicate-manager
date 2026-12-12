// Short Circuit (candidate payload, 2026-12-06). Picture only. Helpers: see kit.js (tween, ring, sparks, bolt, grow, orb, glow, float, bars, focus ...).
// Units: crew K Kade, M Mara, J Joss, V Vex; foes g1..g4. Guard C (g3) is drawn as a gun platform here: the payload only bites on machines.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, fade, bolt, plate } = Kit;
  const ARC = '#7fd8ff';
  // Guard C as a gun platform (a heavier drone kind proposed 2026-12-06; today's drone is a 10 HP scout): a square hull, four rotors, a barrel toward the crew.
  const droneOn = (u, id) => { const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx); el('rect', { x: -14, y: -14, width: 28, height: 28, fill: 'none', stroke: '#ff8a98', 'stroke-width': 1.4 }, g); el('line', { x1: -14, y1: 4, x2: -24, y2: 8, stroke: '#ff8a98', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g); el('path', { d: 'M-14 -14L-19 -19M14 -14L19 -19M-14 14L-19 19M14 14L19 19', stroke: '#ff8a98', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); for (const [cx, cy] of [[-19, -19], [19, -19], [-19, 19], [19, 19]]) el('circle', { cx, cy, r: 4, fill: 'none', stroke: '#ff8a98', 'stroke-width': 1 }, g); return g; };
  // A jagged arc between two points, redrawn a few times so it crackles, then gone.
  const zap = (u, a, b, ms = 260, w = 1.5) => { const p = el('polyline', { fill: 'none', stroke: ARC, 'stroke-width': w, 'stroke-linejoin': 'round' }, u.fx); const n = 6; return tween(ms, (e) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; const j = i === 0 || i === n ? 0 : (Math.random() - 0.5) * 9; pts.push(`${a[0] + (b[0] - a[0]) * t + j},${a[1] + (b[1] - a[1]) * t + j}`); } p.setAttribute('points', pts.join(' ')); p.style.opacity = 1 - e * 0.6; }).then(() => p.remove()); };
  // Little arcs crawling over a token for a moment.
  const crawl = (u, at, n = 4, ms = 320) => Promise.all(Array.from({ length: n }, (_, i) => { const a0 = Math.random() * Math.PI * 2, a1 = a0 + 1.2 + Math.random(); const r = 11; return wait(i * 50).then(() => zap(u, [at[0] + Math.cos(a0) * r, at[1] + Math.sin(a0) * r], [at[0] + Math.cos(a1) * r, at[1] + Math.sin(a1) * r], ms - i * 40, 1.2)); }));
  const flicker = (u, id, ms = 360) => { const g = u.tok[id].g; return tween(ms, (e, t) => { g.style.opacity = t < 1 ? (Math.random() < 0.5 ? 0.35 : 1) : 1; }).then(() => { g.style.opacity = 1; }); };

  Kit.ability({
    id: 'shortcircuit', name: 'Surge Rounds (was Short Circuit)',
    added: '2026-12-06', inGame: true, chosen: ['spark'],
    rules: 'Payload (candidate): a hit on a drone (synthetic) shocks it for extra damage that the plate doesn’t stop. Not in the game. Drawn on a heavier gun platform (proposed 2026-12-06): today’s drone is a 10 HP scout that any landed hit drops, so the shock would rarely matter on it.',
    decided: "Crackle and flicker (owner, 2026-12-06). Built in fightstage.js (the blue round, the shock step) with the payload, the same day.",
    variants: [
      { id: 'now', tag: 'Now', name: 'A plain hit on a drone', note: 'Not drawn yet: what any payload-less shot at a drone looks like today. The tracer lands, the plate takes the hit, a small number floats.',
        async play(u) { const t = P(u, 'g3'); droneOn(u, 'g3'); await wait(250); const pl = plate(u, 'g3', '#ff8a98'); await bolt(u, P(u, 'V'), t, '#ffffff', 240); ring(u, t, '#ff8a98', 16, 320); float(u, t, '−5'); dmg(u, 'g3', 5); shake(u, 'g3', 200); await wait(600); fade(pl, 300); await wait(300); } },
      { id: 'spark', tag: 'Proposal', name: 'Crackle and flicker', note: 'Quick, for an ordinary hit: the tracer turns electric blue as it lands, arcs crawl over the drone and it flickers, then a second blue number floats under the first. Adds about 0.4 s to the shot. Needs only a payload id on the line, no new staging.',
        async play(u) { const t = P(u, 'g3'); droneOn(u, 'g3'); await wait(250); const pl = plate(u, 'g3', '#ff8a98'); await bolt(u, P(u, 'V'), t, ARC, 240); ring(u, t, '#ff8a98', 16, 300); float(u, t, '−5'); dmg(u, 'g3', 5);
          sparks(u, t, ARC, 8, 12, 300); crawl(u, t, 4, 320); await flicker(u, 'g3', 360); float(u, [t[0] + 10, t[1] + 12], '⚡ −10', ARC); dmg(u, 'g3', 10); await wait(700); fade(pl, 300); await wait(300); } },
      { id: 'stall', tag: 'Proposal', name: 'Rotors stall', note: 'Reads as a machine failing: the hit lands, the rotors stop dead and the drone sags a few pixels, sputters sparks, then the shock number. The plate glows blue and does nothing, so you see why it got through. About 0.9 s: worth it only if drones stay rare.',
        async play(u) { const t = P(u, 'g3'); const rot = droneOn(u, 'g3'); await wait(250); const pl = plate(u, 'g3', '#ff8a98'); await bolt(u, P(u, 'V'), t, '#ffffff', 240); ring(u, t, '#ff8a98', 16, 300); float(u, t, '−5'); dmg(u, 'g3', 5);
          await zap(u, [t[0], t[1] - 14], t, 180, 2); pl.top.setAttribute('stroke', ARC); pl.bot.setAttribute('stroke', ARC);
          const o = u.tok.g3, [x, y] = t; rot.querySelector('path').setAttribute('stroke', '#555'); rot.querySelectorAll('circle').forEach((c) => c.setAttribute('stroke', '#555'));
          await tween(380, (e) => { const dy = 4 * e; o.g.setAttribute('transform', `translate(${x} ${y + dy})`); rot.setAttribute('transform', `translate(${x} ${y + dy})`); pl.setAttribute('transform', `translate(${x} ${y + dy})`); });
          sparks(u, [x, y + 4], '#ffd26a', 5, 8, 260); await wait(160); sparks(u, [x + 3, y + 4], ARC, 6, 10, 280); float(u, [x + 10, y + 16], '⚡ −10', ARC); dmg(u, 'g3', 10);
          await wait(700); fade(pl, 300); await wait(300); } },
    ],
  });
})();
