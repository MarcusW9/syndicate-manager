// Pinned (Pinning Shot; 2026-12-07). Picture only. Guard A has a shot lined up at Vex (the red aim line); Kade's arrow lands past
// the plate and pins A, so the shot is lost this round. Each proposal shows the hit, the cancelled shot, and the status as it then stays.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, fade, ease, bow, fly, lint, ang, place, label, threat } = Kit;
  const S = 'K', T = 'g1', ICE = '#6ec8ff', COL = '#3de8d8';
  const shoot = async (u) => { const a = P(u, S), b = P(u, T); const bw = bow(u, S, b, COL); await tween(280, (t) => bw.draw(t), ease.out); bw.draw(0); const g = await fly(u, a, b, 260, { col: COL, streak: COL, e: ease.in }); dmg(u, T, 7); float(u, b, '−7'); shake(u, T, 220); setTimeout(() => fade(bw, 300), 300 * Kit.st.S); return g; };
  Kit.ability({
    id: 'pinned', name: 'Pinned (Pinning Shot)',
    added: '2026-12-07', inGame: true, chosen: ['stake'],
    rules: "A bow hit past the plate pins the target: its shot this round is cancelled, or, if it has none left, next round's card is spent (core/fight.js put, telegraph). The same status as Short Circuit's.",
    decided: 'Pinned to the spot (owner, 2026-12-07). Built: ui/fightstage.js STATUS_LOOK.pinned (the arrow standing at the feet, tether, halo) and pinOn (the ring, the aim that snaps, PINNED). The stage has no aim lines, so the snap is a short red line off the body. Its resting look was then picked as Straining at the line (pinrest.js), which replaced the halo.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Ice bracket', note: 'What ships today: four ice-blue corner brackets round the body and a small arrow at its feet, drawn from the round’s snapshot. The cancelled shot simply never fires; nothing says why.',
        async play(u) { const t = threat(u, T, 'V'); await wait(500); const g = await shoot(u); fade(g, 200); lint(u, P(u, T), 6); const p = P(u, T); const br = el('g', { transform: `translate(${p[0]} ${p[1]})`, fill: 'none', stroke: ICE, 'stroke-width': 1.6 }, u.fx); el('path', { d: 'M-15 -11V-15H-11M15 -11V-15H11M-15 11V15H-11M15 11V15H11' }, br); el('path', { d: 'M9 16L16 4M16 4l-3 .5M16 4l-.3 3', stroke: '#dff4ff', 'stroke-width': 1.2 }, br); await wait(700); t.remove(); await wait(900); } },
      { id: 'stake', tag: 'Proposal', name: 'Pinned to the spot', note: 'The arrow drives in at the guard’s feet and stays standing there, glowing ice blue, with a short tether to the body. Their aim line snaps and PINNED shows where it broke. The standing arrow is the status: it fades when the pin is spent. Uses the bow’s own picture, so it reads even with no words.',
        async play(u) { const t = threat(u, T, 'V'); await wait(500); const g = await shoot(u); const p = P(u, T); const foot = [p[0] - 6, p[1] + 13];
          await fly(u, p, foot, 160, { g, col: ICE, e: ease.in }); place(g, foot, 70); sparks(u, foot, ICE, 6, 7, 300); ring(u, foot, ICE, 10, 300, 1.2);
          const teth = el('line', { x1: foot[0], y1: foot[1] - 6, x2: p[0], y2: p[1] + 4, stroke: ICE, 'stroke-width': 1, 'stroke-dasharray': '2 2', opacity: 0.8 }, u.fx); await t.cancel('PINNED');
          const halo = el('circle', { cx: foot[0], cy: foot[1], r: 4, fill: 'none', stroke: ICE, 'stroke-width': 1 }, u.fx); await tween(1200, (e) => { halo.setAttribute('r', 4 + 3 * Math.sin(e * Math.PI * 2) ** 2); }); fade(teth, 300); await wait(300); } },
      { id: 'lock', tag: 'Proposal', name: 'Locked frame', note: 'An ice-blue hex frame snaps shut round the guard and they stop moving; their aim line greys out with LOSES ITS TURN. The frame stays, dim, until the pin is spent. Reads as a hard stun; less about the bow, more readable at a glance in a crowded fight.',
        async play(u) { const t = threat(u, T, 'V'); await wait(500); const g = await shoot(u); fade(g, 200); lint(u, P(u, T), 6); const p = P(u, T); const hx = el('g', { transform: `translate(${p[0]} ${p[1]})` }, u.fx);
          const hex = (r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
          const poly = el('polygon', { points: hex(30), fill: 'rgba(110,200,255,.12)', stroke: ICE, 'stroke-width': 1.6, style: `filter:drop-shadow(0 0 3px ${ICE})` }, hx); await tween(260, (e) => poly.setAttribute('points', hex(30 - 14 * e)), ease.out); ring(u, p, ICE, 22, 300, 1.4);
          u.tok[T].g.querySelector('circle').style.stroke = ICE; await t.cancel('LOSES ITS TURN'); await wait(400); poly.style.opacity = 0.55; await wait(900); } },
      { id: 'skip', tag: 'Proposal', name: 'Turn crossed off', note: 'A small turn chip pops over the guard (their next action), and Kade’s hit strikes it through; the aim line breaks. The chip stays struck through until the pin is spent. The most game-like and the smallest on the map; it says exactly what the rule does, but not how.',
        async play(u) { const t = threat(u, T, 'V'); const p = P(u, T); const chip = el('g', { transform: `translate(${p[0]} ${p[1] - 24})` }, u.fx); el('rect', { x: -15, y: -7, width: 30, height: 13, fill: '#1b2029', stroke: '#ff3d5f', 'stroke-width': 1 }, chip); const tx = el('text', { class: 'tag-svg', x: 0, y: 2.5, style: 'font-size:8px' }, chip); tx.textContent = 'AIM';
          await wait(500); const g = await shoot(u); fade(g, 200); lint(u, p, 6); const strike = el('line', { x1: -17, y1: 4, x2: -17, y2: 4, stroke: ICE, 'stroke-width': 2 }, chip); await tween(220, (e) => { strike.setAttribute('x2', -17 + 34 * e); strike.setAttribute('y2', 4 - 8 * e); });
          chip.querySelector('rect').setAttribute('stroke', ICE); tx.style.fill = '#8b93a3'; await t.cancel(''); await wait(1300); } },
    ],
  });
})();
