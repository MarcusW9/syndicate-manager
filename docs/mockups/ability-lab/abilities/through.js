// Through and Through (2026-12-07). Picture only. A special move (once a fight), so it may earn a beat. Kade's arrow drops Guard C and
// carries on into Guard B, the next of the group, nearly on the same line.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, bars, glow, el, fade, ease, bow, fly, lint, ang, place, lerp, setHp, label } = Kit;
  const S = 'K', A = 'g3', B = 'g2', COL = '#3de8d8';
  const drop = (u, id) => { setHp(u, id, 0); const g = u.tok[id].g; g.style.transition = 'opacity .35s'; g.style.opacity = 0.3; sparks(u, P(u, id), '#ffb0b8', 7, 10); };
  const draw = async (u, ms = 300) => { const bw = bow(u, S, P(u, A), COL); await tween(ms, (t) => bw.draw(t), ease.out); bw.draw(0); setTimeout(() => fade(bw, 300), 500 * Kit.st.S); };
  /** Past the body: where the arrow comes out (a few px beyond A on the way to B). */
  const exit = (u) => lerp(P(u, A), P(u, B), 0.28);
  Kit.ability({
    id: 'through', name: 'Through and Through',
    added: '2026-12-07', inGame: true, chosen: ['pierce'],
    rules: "Once a fight, with a bow: an arrow that drops its target carries on into the next enemy of the same group, as a second attack (core/fight.js fall, strike mode 'through').",
    decided: 'Straight through (owner, 2026-12-07). Built: ui/fightstage.js throughShot (the shards at the exit, the slowed arrow, the lit line archer to both bodies, lint); data/fightLooks.js SPECIAL_MOVES.through no longer drawn as the ricochet.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Ricochet’s comet (borrowed)', note: 'What ships today: a plain shot, then the Ricochet’s letterbox, title and yellow comet from the fallen body to the next. Reads as a bounce, not an arrow going through.',
        async play(u, svg) { const a = P(u, S), b = P(u, A), c = P(u, B); await Kit.bolt(u, a, b, '#fff3b0', 240, 1.6); drop(u, A); bars(svg, true, 'KADE LOOKS FOR THE ONE BEHIND'); await wait(500);
          const hd = el('circle', { r: 2.8, fill: '#fff', style: 'filter:drop-shadow(0 0 4px #ffe680) drop-shadow(0 0 8px #ffb040)' }, u.fx); const tl = el('line', { x1: b[0], y1: b[1], x2: b[0], y2: b[1], stroke: '#ffd860', 'stroke-width': 2.2 }, u.fx);
          await tween(620, (e) => { const h = lerp(b, c, e); hd.setAttribute('cx', h[0]); hd.setAttribute('cy', h[1]); tl.setAttribute('x2', h[0]); tl.setAttribute('y2', h[1]); }, ease.in); hd.remove(); sparks(u, c, '#fff3b0', 8, 12); ring(u, c, '#ffd860', 20, 420); dmg(u, B, 9); float(u, c, '−9'); shake(u, B, 260); await wait(800); fade(tl, 400); bars(svg, false); await wait(400); } },
      { id: 'pierce', tag: 'Proposal', name: 'Straight through', note: 'The arrow punches through Guard C: the letterbox drops on the kill and time slows as it comes out the back in a spray of shards, then it runs on along the same line into Guard B and stands there. A lit line joins all three for a beat, then both bodies shed lint. About 2 s: the move’s one showcase.',
        async play(u, svg) { const a = P(u, S), b = P(u, A), c = P(u, B); await draw(u); const g = await fly(u, a, b, 260, { col: COL, streak: COL, e: ease.in }); drop(u, A); bars(svg, true, 'KADE · THROUGH AND THROUGH'); glow(u, S, COL, 700);
          const x = exit(u); await fly(u, b, x, 420, { g, col: COL, e: ease.out }); sparks(u, x, '#e9ecf1', 9, 9, 500); ring(u, b, COL, 18, 600, 1.4); await wait(220);
          await fly(u, x, c, 300, { g, col: COL, streak: COL, e: ease.in }); place(g, [c[0] - 4, c[1] + 1], ang(b, c)); ring(u, c, '#fff', 14, 300, 1.4); dmg(u, B, 9); float(u, c, '−9'); shake(u, B, 260);
          const line = el('polyline', { points: `${a} ${b} ${c}`, fill: 'none', stroke: COL, 'stroke-width': 1.2, opacity: 0.8, style: `filter:drop-shadow(0 0 3px ${COL})` }, u.fx); await wait(700); fade(line, 400); fade(g, 300); lint(u, b, 8); lint(u, c, 10); await wait(500); bars(svg, false); await wait(500); } },
      { id: 'xray', tag: 'Proposal', name: 'Freeze, line up, release', note: 'On the kill the frame freezes: a dashed sight line runs from Guard C through to Guard B and a reticle closes on B (“the one behind”). Then it lets go and the arrow finishes the line. Clearest about what the move does; longest (about 2.6 s).',
        async play(u, svg) { const a = P(u, S), b = P(u, A), c = P(u, B); await draw(u); const g = await fly(u, a, b, 260, { col: COL, e: ease.in }); drop(u, A); bars(svg, true, 'KADE · THROUGH AND THROUGH'); Kit.dim(u, true);
          const d = await Kit.grow(u, b, c, 420, { stroke: COL, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.8 }); const r = el('g', { transform: `translate(${c[0]} ${c[1]})` }, u.fx); el('circle', { r: 14, fill: 'none', stroke: COL, 'stroke-width': 1.2, 'stroke-dasharray': '5 3' }, r); el('path', { d: 'M-18 0H-11M11 0H18M0 -18V-11M0 11V18', stroke: COL, 'stroke-width': 1.2 }, r);
          await tween(380, (e) => r.setAttribute('transform', `translate(${c[0]} ${c[1]}) rotate(${(1 - e) * 90}) scale(${1.8 - 0.8 * e})`), ease.out); label(u, [c[0], c[1] - 22], 'THE ONE BEHIND', COL); await wait(500);
          await fly(u, b, c, 280, { g, col: COL, streak: COL, e: ease.in }); fade(d, 200); fade(r, 300); sparks(u, c, '#e9ecf1', 7, 9); dmg(u, B, 9); float(u, c, '−9'); shake(u, B, 260); Kit.dim(u, false); await wait(600); fade(g, 300); lint(u, c); await wait(400); bars(svg, false); await wait(500); } },
      { id: 'beam', tag: 'Proposal', name: 'One shot, one line', note: 'No letterbox. The kill plays as an ordinary bow shot; then a single bright line flashes from Guard C to Guard B as the arrow carries on, with THROUGH over B. Under a second; the move reads as a bonus hit rather than a showcase.',
        async play(u) { const a = P(u, S), b = P(u, A), c = P(u, B); await draw(u, 240); const g = await fly(u, a, b, 240, { col: COL, e: ease.in }); drop(u, A); fade(g, 150); const l = el('line', { x1: b[0], y1: b[1], x2: c[0], y2: c[1], stroke: '#fff', 'stroke-width': 2, style: `filter:drop-shadow(0 0 4px ${COL})` }, u.fx);
          ring(u, c, COL, 16, 320, 1.4); dmg(u, B, 9); float(u, c, '−9'); shake(u, B, 240); const t = label(u, [c[0], c[1] - 20], 'THROUGH', COL); await tween(360, (e) => { l.setAttribute('stroke-width', 2 - 1.5 * e); l.style.opacity = 1 - e; }); l.remove(); lint(u, c, 8); await wait(700); t.remove(); } },
    ],
  });
})();
