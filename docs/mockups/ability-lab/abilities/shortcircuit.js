// Short Circuit (2026-12-07). Picture only. Guard D is a drone this time (a square token); its shot at Mara is lined up. Kade's
// shock-headed arrow cracks the drone's plate and shorts it out (the pinned status, as Pinning Shot); then the same arrow on Guard C,
// a person, does nothing extra and says nothing. Pick a look; whichever Pinned look is picked stays the status's resting look.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, fade, ease, bow, fly, lint, label, threat, plate } = Kit;
  const S = 'K', D = 'g4', H = 'g3', ICE = '#6ec8ff', COL = '#3de8d8', VOLT = '#d8f3ff';
  const droneLook = (u) => { const g = u.tok[D].g; const c = g.querySelector('circle'); c.style.opacity = 0; const sq = el('rect', { x: -9, y: -9, width: 18, height: 18, fill: '#3a1420', stroke: '#ff3d5f', 'stroke-width': 1.6 }, g); g.insertBefore(sq, g.firstChild.nextSibling); return sq; };
  const shoot = async (u, id, head = ICE) => { const a = P(u, S), b = P(u, id); const bw = bow(u, S, b, COL); await tween(260, (t) => bw.draw(t), ease.out); bw.draw(0); const g = await fly(u, a, b, 250, { col: head, streak: head, e: ease.in }); setTimeout(() => fade(bw, 300), 300 * Kit.st.S); return g; };
  /** A jagged spark arc between two points. */
  const zap = (u, a, b, ms = 140) => { const n = 5; const pts = [a]; for (let i = 1; i < n; i++) { const m = Kit.lerp(a, b, i / n); pts.push([m[0] + (Math.random() - 0.5) * 8, m[1] + (Math.random() - 0.5) * 8]); } pts.push(b); const l = el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: VOLT, 'stroke-width': 1.2, style: `filter:drop-shadow(0 0 3px ${ICE})` }, u.fx); setTimeout(() => l.remove(), ms * Kit.st.S); };
  const person = async (u) => { await wait(500); const g = await shoot(u, H); const p = P(u, H); dmg(u, H, 7); float(u, p, '−7'); shake(u, H, 200); fade(g, 200); lint(u, p, 6); await wait(700); };
  Kit.ability({
    id: 'shortcircuit', name: 'Short Circuit',
    rules: 'A shock-headed arrow: a hit, or one that only cracks a plate, pins a machine (the same pinned status as Pinning Shot); people are untouched and nothing is said.',
    decided: 'Spark crawl and blackout (owner, 2026-12-07). Built: core/runfight.js statusesOf draws a Short Circuit pin as `shorted`; ui/fightstage.js STATUS_LOOK.shorted (slow sparks; the token\'s ring dimmed in styles.css) and pinOn (the zaps, SHORTED).',
    variants: [
      { id: 'now', tag: 'Now', name: 'Ice bracket, as Pinned', note: 'What ships today: an ordinary shot, the plate cracks, and the drone gets Pinned’s ice brackets. Nothing shows it was a shock.',
        async play(u) { droneLook(u); const t = threat(u, D, 'M'); const pl = plate(u, D, '#3de8d8'); await wait(500); const g = await shoot(u, D, COL); fade(g, 200); fade(pl, 200); float(u, P(u, D), 'CRACK', '#3de8d8'); const p = P(u, D); const br = el('path', { d: `M${p[0] - 15} ${p[1] - 11}V${p[1] - 15}H${p[0] - 11}M${p[0] + 15} ${p[1] - 11}V${p[1] - 15}H${p[0] + 11}M${p[0] - 15} ${p[1] + 11}V${p[1] + 15}H${p[0] - 11}M${p[0] + 15} ${p[1] + 11}V${p[1] + 15}H${p[0] + 11}`, fill: 'none', stroke: ICE, 'stroke-width': 1.6 }, u.fx); await wait(500); t.remove(); await person(u); br.remove(); } },
      { id: 'short', tag: 'Proposal', name: 'Spark crawl and blackout', note: 'The shock head bursts on the plate: sparks crawl over the drone, its red rim flickers and goes dark, and its aim line breaks into static with SHORTED. It stays dark (rim off, a slow spark now and then) until the pin is spent. On the person: just the hit.',
        async play(u) { const sq = droneLook(u); const t = threat(u, D, 'M'); const pl = plate(u, D, '#3de8d8'); await wait(500); const g = await shoot(u, D); fade(g, 150); fade(pl, 200); const p = P(u, D); ring(u, p, VOLT, 20, 300, 1.6);
          for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2, b2 = a + 1.4; zap(u, [p[0] + Math.cos(a) * 11, p[1] + Math.sin(a) * 11], [p[0] + Math.cos(b2) * 11, p[1] + Math.sin(b2) * 11]); sq.style.stroke = i % 2 ? '#ff3d5f' : '#20262f'; await wait(80); }
          sq.style.stroke = '#20262f'; sq.style.fill = '#1a1d24'; await t.cancel('SHORTED', VOLT); await wait(300); zap(u, [p[0] - 8, p[1] - 6], [p[0] + 6, p[1] + 2]); await person(u); } },
      { id: 'surge', tag: 'Proposal', name: 'Surge up the arrow', note: 'The arrow sticks in the drone and a surge visibly runs down it: a bright pulse travels from the fletching into the body, the drone’s rotor ring spins down, and a lightning badge sits over it. Shows the cause (the arrow) as well as the effect; a little busier.',
        async play(u) { const sq = droneLook(u); const t = threat(u, D, 'M'); const pl = plate(u, D, '#3de8d8'); const p = P(u, D); const rot = el('circle', { cx: p[0], cy: p[1], r: 15, fill: 'none', stroke: '#ff8a98', 'stroke-width': 1, 'stroke-dasharray': '3 4' }, u.fx); let spin = true; (async () => { let r = 0; while (spin) { r += 12; rot.setAttribute('transform', `rotate(${r} ${p[0]} ${p[1]})`); await wait(30); } })();
          await wait(500); const g = await shoot(u, D); fade(pl, 200); const tail = [p[0] - 12, p[1] + 4]; const pulse = el('circle', { r: 2.6, fill: VOLT, style: `filter:drop-shadow(0 0 4px ${ICE})` }, u.fx); await tween(280, (e) => { const q = Kit.lerp(tail, p, e); pulse.setAttribute('cx', q[0]); pulse.setAttribute('cy', q[1]); }); pulse.remove(); ring(u, p, VOLT, 18, 300, 1.4); sparks(u, p, VOLT, 6, 8);
          spin = false; rot.style.stroke = '#5b6372'; sq.style.stroke = '#5b6372'; const badge = el('path', { d: `M${p[0] + 2} ${p[1] - 30}l-5 8h4l-3 7 7-9h-4l3-6z`, fill: VOLT, style: `filter:drop-shadow(0 0 3px ${ICE})` }, u.fx); await t.cancel('', VOLT); await wait(400); fade(g, 300); lint(u, p, 6); await person(u); badge.remove(); } },
    ],
  });
})();
