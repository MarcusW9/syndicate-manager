// Pinned: what stays (2026-12-07). Picture only. The arrival is the picked "Pinned to the spot" (pinned.js): Guard A aims at Vex, Kade's
// arrow drives in at A's feet and the aim snaps. Each variant then holds the resting look through the next round, and ends when the pin
// is spent (A's shot is lost) and the look clears. Only the resting look and its clearing differ between cards.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, fade, ease, bow, fly, lint, place, label, threat } = Kit;
  const S = 'K', T = 'g1', ICE = '#6ec8ff', COL = '#3de8d8';
  const shoot = async (u) => { const a = P(u, S), b = P(u, T); const bw = bow(u, S, b, COL); await tween(280, (t) => bw.draw(t), ease.out); bw.draw(0); const g = await fly(u, a, b, 260, { col: COL, streak: COL, e: ease.in }); dmg(u, T, 7); float(u, b, '−7'); shake(u, T, 220); setTimeout(() => fade(bw, 300), 300 * Kit.st.S); return g; };
  // The picked arrival, kept short so the cards are about what stays. `at` moves where the arrow drives in (default: the feet).
  const arrive = async (u, at, deg = 70) => { const t = threat(u, T, 'V'); await wait(400); const g = await shoot(u); const p = P(u, T); const foot = at ? at(p) : [p[0] - 6, p[1] + 13];
    await fly(u, p, foot, 160, { g, col: ICE, e: ease.in }); place(g, foot, deg); sparks(u, foot, ICE, 6, 7, 300); ring(u, foot, ICE, 10, 300, 1.2);
    await t.cancel('PINNED'); fade(t, 400); const tag = [...u.fx.querySelectorAll('text')].find((x) => x.textContent === 'PINNED'); if (tag) setTimeout(() => fade(tag, 400), 500 * Kit.st.S); return { g, p, foot }; };
  // A round passing, so the look is seen resting; then the spend: A's next shot is lost.
  const beat = (u, text) => { const tx = el('text', { class: 'tag-svg', x: 180, y: 224, style: 'font-size:9px;fill:#8b93a3' }, u.fx); tx.textContent = text; setTimeout(() => fade(tx, 400), 900 * Kit.st.S); };
  const spent = (u, p) => float(u, [p[0], p[1] - 16], 'SHOT LOST', '#8b93a3');
  const unravel = (u, g, at) => { lint(u, at, 10, 1000); fade(g, 450); };
  // Moves a token off its spot (for the variants where the body pulls against the pin); 0,0 puts it back.
  const nudge = (u, id, dx, dy, rot = 0) => { const [x, y] = u.tok[id].pos; u.tok[id].g.setAttribute('transform', `translate(${x + dx} ${y + dy}) rotate(${rot})`); };
  const crack = (at, n, len, seed) => { let x = at[0], y = at[1]; const pts = [[x, y]]; const a0 = (Math.PI * 2 * n) / 5 + seed; for (let i = 1; i <= 4; i++) { const a = a0 + Math.sin(i * 2.3 + seed) * 0.5; x += (Math.cos(a) * len) / 4; y += (Math.sin(a) * len * 0.55) / 4; pts.push([x, y]); } return pts; };

  Kit.ability({
    id: 'pinrest', name: 'Pinned: what stays',
    added: '2026-12-07', inGame: true, chosen: ['strain'],
    decided: 'Straining at the line (owner, 2026-12-07). Built: ui/fightstage.js STATUS_LOOK.pinned (solid tether, dust) with the lunge in styles.css (fs-pin-strain, on the token’s face, tint and ring; a 1.8 lunge along the tether, which stretches from its foot), and pinSpent (the line breaks in two and the arrow falls to lint when the snapshot drops the pin).',
    rules: "After Pinned to the spot lands, the pin stays on the guard until it is spent: its shot this round is lost, or next round's card if it had none (core/fight.js put, telegraph). STATUS_LOOK.pinned draws the resting look from each round's snapshot.",
    variants: [
      { id: 'now', tag: 'Now', name: 'Arrow, tether, halo', note: 'What ships today: the arrow stands at the feet, a dashed ice tether runs to the body, and a small halo breathes round the arrow head. Quiet and clearly the bow’s; at phone size the tether is thin and the halo is the main thing you notice.',
        async play(u) { const { g, p, foot } = await arrive(u);
          const teth = el('line', { x1: foot[0], y1: foot[1] - 6, x2: p[0], y2: p[1] + 4, stroke: ICE, 'stroke-width': 1, 'stroke-dasharray': '2 2', opacity: 0.8 }, u.fx);
          const halo = el('circle', { cx: foot[0], cy: foot[1], r: 4, fill: 'none', stroke: ICE, 'stroke-width': 1 }, u.fx);
          beat(u, 'NEXT ROUND'); await tween(2400, (e) => halo.setAttribute('r', 4 + 3 * Math.sin(e * Math.PI * 3) ** 2));
          spent(u, p); unravel(u, g, foot); fade(teth, 400); fade(halo, 400); await wait(700); } },

      { id: 'frost', tag: 'Proposal', name: 'Frost in the ground', note: 'Ice cracks run out from the arrow across the floor and a pale frost patch sits under the guard, shimmering. Unmistakable from across the map and needs no tether; it is the biggest ground mark of the set, so it can fight with fire patches and cover, and it reads a little as a freeze rather than an arrow.',
        async play(u) { const { g, p, foot } = await arrive(u);
          const patch = el('ellipse', { cx: foot[0] + 2, cy: foot[1] - 4, rx: 0, ry: 0, fill: 'rgba(110,200,255,.13)', stroke: 'rgba(110,200,255,.35)', 'stroke-width': 0.8 }, u.fx0);
          const lines = [0, 1, 2, 3, 4].map((n) => { const pts = crack(foot, n, 26, 0.4); const pl = el('polyline', { points: '', fill: 'none', stroke: '#bfe6ff', 'stroke-width': 1, opacity: 0.9, style: `filter:drop-shadow(0 0 2px ${ICE})` }, u.fx0); return { pl, pts }; });
          await tween(380, (e) => { patch.setAttribute('rx', 18 * e); patch.setAttribute('ry', 9 * e); for (const { pl, pts } of lines) { const k = Math.max(1, Math.round(e * (pts.length - 1))); pl.setAttribute('points', pts.slice(0, k + 1).map((q) => q.join(',')).join(' ')); } }, ease.out);
          beat(u, 'NEXT ROUND'); await tween(2400, (e) => { lines.forEach(({ pl }, i) => (pl.style.opacity = 0.55 + 0.35 * Math.sin(e * 12 + i))); });
          spent(u, p); unravel(u, g, foot); for (const { pl } of lines) fade(pl, 500); fade(patch, 600); await wait(800); } },

      { id: 'sleeve', tag: 'Proposal', name: 'Caught by the coat', note: 'The arrow goes in at the guard’s side, through the coat, and holds it to the floor: a taut scrap of cloth runs from the body to the shaft and the guard leans off-balance toward it. When it is spent the cloth tears and they stand up. The most physical; it means moving a token for a status, which the stage does not do yet, and a lean can be misread as a knock-back.',
        async play(u) { const { g, p, foot } = await arrive(u, (q) => [q[0] + 20, q[1] + 12], 55);
          const cloth = el('path', { d: '', fill: 'rgba(255,138,152,.45)', stroke: '#ff8a98', 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, u.fx);
          const draw = (lean) => { nudge(u, T, 2 * lean, 1 * lean, 9 * lean); const a = [p[0] + 7 + 2 * lean, p[1] + 7 + lean], b = [p[0] + 10 + 2 * lean, p[1] + 1 + lean]; const tip = [foot[0] - 3, foot[1] - 4]; cloth.setAttribute('d', `M${a[0]} ${a[1]}Q${(a[0] + tip[0]) / 2} ${(a[1] + tip[1]) / 2 + 2} ${tip[0]} ${tip[1]}Q${(b[0] + tip[0]) / 2 + 1} ${(b[1] + tip[1]) / 2 - 1} ${b[0]} ${b[1]}Z`); };
          await tween(220, (e) => draw(e), ease.out);
          beat(u, 'NEXT ROUND'); await tween(2400, (e) => draw(1 - 0.35 * Math.max(0, Math.sin(e * Math.PI * 3)) ** 6));
          spent(u, p); cloth.remove(); sparks(u, [foot[0] - 5, foot[1] - 6], '#ff8a98', 5, 7, 320); await tween(220, (e) => nudge(u, T, 2 * (1 - e), 1 - e, 9 * (1 - e)), ease.out); unravel(u, g, foot); await wait(700); } },

      { id: 'strain', tag: 'Proposal', name: 'Straining at the line', note: 'The tether is drawn solid and the guard keeps lunging away from the arrow; each lunge snaps the line taut, flashes it and kicks up dust at the arrow. When it is spent the line breaks. Says “they want to shoot and can’t” better than any other; the motion pulls the eye every round, so four pinned guards at once would be busy.',
        async play(u) { const { g, p, foot } = await arrive(u);
          const teth = el('line', { x1: foot[0], y1: foot[1] - 6, x2: p[0], y2: p[1] + 4, stroke: ICE, 'stroke-width': 1.2, opacity: 0.7 }, u.fx);
          const d = Math.hypot(p[0] - foot[0], p[1] - foot[1]); const ux = (p[0] - foot[0]) / d, uy = (p[1] - foot[1]) / d;
          const pull = (k) => { nudge(u, T, ux * 7 * k, uy * 7 * k); teth.setAttribute('x2', p[0] + ux * 7 * k); teth.setAttribute('y2', p[1] + 4 + uy * 7 * k); teth.setAttribute('stroke-width', 1.2 + 0.8 * k); teth.style.opacity = 0.7 + 0.3 * k; };
          const dust = () => { for (let i = 0; i < 4; i++) { const c = el('circle', { cx: foot[0], cy: foot[1] + 1, r: 1.2, fill: '#9aa1ad' }, u.fx0); const dx = (i - 1.5) * 4; tween(500, (e) => { c.setAttribute('cx', foot[0] + dx * e); c.setAttribute('cy', foot[1] + 1 - 3 * e); c.setAttribute('r', 1.2 + 2 * e); c.style.opacity = 0.8 * (1 - e); }).then(() => c.remove()); } };
          beat(u, 'NEXT ROUND');
          for (let i = 0; i < 3; i++) { await tween(140, (e) => pull(e), ease.out); dust(); await wait(120); await tween(260, (e) => pull(1 - e), ease.in); await wait(300); }
          await tween(140, (e) => pull(e), ease.out); spent(u, p);
          const m = [(foot[0] + p[0]) / 2, (foot[1] + p[1]) / 2]; teth.remove();
          const h1 = el('line', { x1: foot[0], y1: foot[1] - 6, x2: m[0], y2: m[1], stroke: ICE, 'stroke-width': 1 }, u.fx), h2 = el('line', { x1: m[0], y1: m[1], x2: p[0], y2: p[1] + 4, stroke: ICE, 'stroke-width': 1 }, u.fx);
          sparks(u, m, ICE, 5, 6, 260); fade(h1, 300); fade(h2, 300); await tween(200, (e) => nudge(u, T, ux * 7 * (1 - e), uy * 7 * (1 - e))); unravel(u, g, foot); await wait(700); } },

      { id: 'shadow', tag: 'Proposal', name: 'Shadow nailed down', note: 'The arrow goes through the guard’s shadow, not the guard. The body sways a little as it tries to move, but the shadow stays nailed where the arrow is, stretched toward it with an ice rim. When it is spent the shadow slides back under them. Quiet and a little uncanny, the most street-legend of the set; the least obvious about what the pin does.',
        async play(u) { const { g, p, foot } = await arrive(u, (q) => [q[0] - 4, q[1] + 17], 80);
          const sh = el('ellipse', { cx: p[0], cy: p[1] + 12, rx: 11, ry: 4, fill: 'rgba(0,0,0,.55)', stroke: ICE, 'stroke-width': 0.8, 'stroke-opacity': 0.6 }, u.fx0);
          const set = (sway, k) => { nudge(u, T, sway, 0); const cx = p[0] + sway * (1 - k) + (foot[0] - p[0]) * 0.5 * k, cy = p[1] + 12 + (foot[1] - p[1] - 12) * k; sh.setAttribute('cx', cx); sh.setAttribute('cy', cy); sh.setAttribute('rx', 11 + 3 * k + Math.abs(sway) * k); };
          await tween(300, (e) => set(0, e), ease.out);
          beat(u, 'NEXT ROUND'); await tween(2400, (e) => set(3 * Math.sin(e * Math.PI * 4), 1));
          spent(u, p); unravel(u, g, foot); await tween(350, (e) => set(0, 1 - e), ease.out); fade(sh, 400); await wait(600); } },

      { id: 'pip', tag: 'Proposal', name: 'Arrow with a fuse', note: 'The same standing arrow as today, with no tether; instead a small ice ring round the arrow drains like a clock until the pin is spent, then closes and the arrow falls to lint. Tells you exactly how long it lasts, which none of the others do; a timer reads more like interface than street, and a pin that can last a round or two would need the ring to show which.',
        async play(u) { const { g, p, foot } = await arrive(u);
          const R = 6.5, C = 2 * Math.PI * R; el('circle', { cx: foot[0], cy: foot[1], r: R, fill: 'none', stroke: '#2a303b', 'stroke-width': 1.6 }, u.fx);
          const arc = el('circle', { cx: foot[0], cy: foot[1], r: R, fill: 'none', stroke: ICE, 'stroke-width': 1.6, 'stroke-dasharray': `${C} ${C}`, transform: `rotate(-90 ${foot[0]} ${foot[1]})`, style: `filter:drop-shadow(0 0 2px ${ICE})` }, u.fx);
          beat(u, 'NEXT ROUND'); await tween(2400, (e) => arc.setAttribute('stroke-dashoffset', C * e));
          spent(u, p); ring(u, foot, ICE, 4, 250, 1); unravel(u, g, foot); fade(arc.previousSibling, 400); fade(arc, 300); await wait(700); } },
    ],
  });
})();
