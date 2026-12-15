// Second Wind. Picture only. Kade (K) carries Surge, a special move he has already used this fight; he drops g2, which carries a status, and gets the move back.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, fade, glow, bolt, el, ease, label } = Kit;
  const BLUE = '#4aa3ff', GOLD = '#ffd84a';
  const drop = (u, id) => { dmg(u, id, 40); const o = u.tok[id].g; tween(400, (e) => { o.style.opacity = 1 - 0.7 * e; }); };
  const kill = async (u) => { const t = P(u, 'g2'); const d = el('circle', { cx: P(u, 'V')[0], cy: P(u, 'V')[1], r: 0 }, u.fx); d.remove(); await bolt(u, P(u, 'K'), t, '#fff', 170, 2); sparks(u, t, '#fff', 8, 12); shake(u, 'g2', 220); drop(u, 'g2'); float(u, t, 'DOWN', '#fff'); await wait(300); return t; };
  const chip = (u, at, spent) => { const g = el('g', { transform: `translate(${at[0] + 16} ${at[1] - 18})` }, u.fx); const c = el('circle', { r: 7, fill: '#10141c', stroke: spent ? '#5b6270' : GOLD, 'stroke-width': 1.6 }, g); el('path', { d: 'M-2.5 -4L2.5 -1L-1 1L3 5', fill: 'none', stroke: spent ? '#5b6270' : GOLD, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g); return { g, c }; };
  Kit.ability({
    id: 'secondwind', name: 'Adrenaline Rush (was Second Wind)', added: '2026-12-14', inGame: true, chosen: ['pulse'], decided: 'Adrenaline pulse (owner, 2026-12-14). Built in fightstage.js (the rush step).',
    rules: 'Once per fight, dropping an enemy that carries a status gives the runner their spent special move back.',
    variants: [
      { id: 'now', tag: 'Now', name: 'A line of text', note: 'Not drawn: the move icon is simply ready again, and the log says so. The player has to notice.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); await kill(u); ch.c.setAttribute('stroke', GOLD); await wait(700); ch.g.remove(); } },
      { id: 'kick', tag: 'Proposal', name: 'Rebound flash', note: 'The kill lands and a bright ring snaps back to Kade from the body, his greyed move icon flares gold and refills with a clockwise sweep, and "READY" floats up. Quick (about 1.5s) and clear. Cheap to stage: one ring, one icon sweep.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); const t = await kill(u); ring(u, t, GOLD, 16, 300); await bolt(u, t, k, GOLD, 240, 2); glow(u, 'K', GOLD, 700); ring(u, k, GOLD, 24, 420, 2.5);
          const arc = el('circle', { cx: 0, cy: 0, r: 7, fill: 'none', stroke: GOLD, 'stroke-width': 2.4, pathLength: 1, 'stroke-dasharray': '0 1', transform: 'rotate(-90)' }, ch.g); await tween(450, (e) => arc.setAttribute('stroke-dasharray', `${e} 1`), ease.out); ch.c.setAttribute('stroke', GOLD); float(u, [k[0], k[1] - 14], 'READY', GOLD); sparks(u, [k[0] + 16, k[1] - 18], GOLD, 6, 8); await wait(700); ch.g.remove(); } },
      { id: 'breath', tag: 'Proposal', name: 'Drawn breath', note: 'No flash. As the body drops, Kade\'s token takes a slow breath: a pale ring pulls in toward him instead of pushing out, the move icon warms from grey to gold, and a small second "ghost" of the icon lifts off and settles back. Quieter and more in keeping with a trained runner steadying himself, but easier to miss. About 2s.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); await kill(u); await wait(150);
          const r = el('circle', { cx: k[0], cy: k[1], r: 30, fill: 'none', stroke: '#cfe6ff', 'stroke-width': 1.6, opacity: 0.8 }, u.fx); await tween(700, (e) => { r.setAttribute('r', 30 - 22 * e); r.style.opacity = 0.8 * (1 - e * 0.4); }, ease.out); r.remove();
          await tween(500, (e) => { ch.c.setAttribute('stroke', e > 0.5 ? GOLD : '#8a93a3'); ch.g.setAttribute('transform', `translate(${k[0] + 16} ${k[1] - 18 - Math.sin(e * Math.PI) * 4})`); }); float(u, [k[0], k[1] - 14], 'READY', '#cfe6ff'); await wait(700); ch.g.remove(); } },
      { id: 'pulse', tag: 'Proposal', name: 'Adrenaline pulse', note: 'As the enemy drops, Kade\'s token beats twice like a heart, a warm red-gold ring thumping out on each beat, and the move icon refills in two steps, one per beat. Reads as the runner getting a rush, not a power. About 1.6s.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); await kill(u);
          const arc = el('circle', { cx: 0, cy: 0, r: 7, fill: 'none', stroke: GOLD, 'stroke-width': 2.4, pathLength: 1, 'stroke-dasharray': '0 1', transform: 'rotate(-90)' }, ch.g);
          for (let b = 0; b < 2; b++) { const o = u.tok.K.g; tween(220, (e) => o.setAttribute('transform', `translate(${k[0]} ${k[1]}) scale(${1 + 0.22 * Math.sin(Math.PI * e)})`)).then(() => o.setAttribute('transform', `translate(${k[0]} ${k[1]})`)); ring(u, k, b ? GOLD : '#ff7a5a', 22 + b * 4, 380, 2.4); await tween(260, (e) => arc.setAttribute('stroke-dasharray', `${(b + e) / 2} 1`)); await wait(160); }
          ch.c.setAttribute('stroke', GOLD); float(u, [k[0], k[1] - 14], 'READY', GOLD); await wait(700); ch.g.remove(); } },
      { id: 'spark', tag: 'Proposal', name: 'Charge from the drop', note: 'A small bright spark leaps off the fallen body and arcs to Kade\'s move icon like a battery being topped up; the icon crackles, fills and lights. Shows cause and effect most directly (this drop gave the move back). About 1.4s.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); const t = await kill(u); const ic = [k[0] + 16, k[1] - 18];
          await Kit.orb(u, t, ic, 520, { fill: GOLD, r: 3, style: 'filter:drop-shadow(0 0 5px #ffd84a)' }, 0.35); sparks(u, ic, GOLD, 8, 9); ring(u, ic, GOLD, 12, 300, 2); ch.c.setAttribute('stroke', GOLD); ch.c.setAttribute('fill', '#2a2410'); float(u, [k[0], k[1] - 14], 'READY', GOLD); await wait(700); ch.g.remove(); } },
      { id: 'echo', tag: 'Proposal', name: 'Echo of the move', note: 'A faint ghost of Kade\'s own move plays over him for a moment (here, a quick double ring of his Surge colour), as if he is already rehearsing it, then it snaps into the icon and the icon lights. Says "you can do that again" in the move\'s own language; needs each move\'s colour on the stage. About 1.8s.',
        async play(u) { const k = P(u, 'K'); const ch = chip(u, k, true); await wait(400); await kill(u); const SURGE = '#3de8d8';
          for (let r = 0; r < 2; r++) { const c = el('circle', { cx: k[0], cy: k[1], r: 12, fill: 'none', stroke: SURGE, 'stroke-width': 1.4, 'stroke-dasharray': '3 3', opacity: 0.5 }, u.fx); tween(500, (e) => { c.setAttribute('r', 12 + 14 * e); c.style.opacity = 0.5 * (1 - e); }).then(() => c.remove()); await wait(180); }
          await wait(250); await Kit.orb(u, k, [k[0] + 16, k[1] - 18], 260, { fill: SURGE, r: 2.4 }, 0.2); ch.c.setAttribute('stroke', GOLD); ring(u, [k[0] + 16, k[1] - 18], GOLD, 11, 300, 2); float(u, [k[0], k[1] - 14], 'READY', GOLD); await wait(700); ch.g.remove(); } },
    ],
  });
})();
