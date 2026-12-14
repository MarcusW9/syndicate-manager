// Gun drone and hound (2026-12-06): enemy looks for the two new drone kinds. Picture only. Helpers: see kit.js.
// Units: crew K Kade, M Mara, J Joss, V Vex; foes g1..g4. Here B (g2) is the gun drone and D (g4) the hound. Every card plays the same
// beat: the gun drone's heavy shot at Vex, then the hound runs round the cover and goes for Mara's flank.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, fade, bolt, ease, lerp } = Kit;
  const RED = '#ff8a98';
  const hideTok = (u, id) => { u.tok[id].g.style.opacity = 0; };
  // A unit's stand-in: a group at the token's place that moves with it.
  const stand = (u, id, draw) => { const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx); draw(g); return { g, pos: [x, y] }; };
  const go = (o, to, ms, e = ease.io) => { const from = o.pos; o.pos = to; return tween(ms, (t) => { const p = lerp(from, to, t); o.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }, e); };
  // The hound's path: out past the low wall's end, round, and in at Mara's side.
  const ROUTE = [[262, 196], [180, 226], [124, 214]];
  const heavyShot = async (u, from, thick) => {
    const a = from, t = P(u, 'V');
    ring(u, a, '#ffd26a', 10, 240, 2); // muzzle flash
    await bolt(u, a, t, thick ? '#ff5a6e' : '#ffffff', thick ? 380 : 240, thick ? 3 : 1.4);
    ring(u, t, RED, 20, 420, thick ? 3 : 2); sparks(u, t, '#ffd26a', 8, 12); dmg(u, 'V', 20); float(u, t, '−20'); shake(u, 'V', 320);
  };
  const bite = async (u, at) => { const t = P(u, 'M'); await bolt(u, at, t, RED, 140, 2.4); ring(u, t, RED, 16, 360); dmg(u, 'M', 20); float(u, t, '−20'); shake(u, 'M', 260); };

  Kit.ability({
    id: 'dronelooks', name: 'Gun drone and hound',
    added: '2026-12-06', inGame: false,
    rules: 'Enemy looks (2026-12-06): the gun drone (20 HP behind two plates, a 20 HP shot, never runs) and the hound (30 HP behind one plate, goes for the crew\'s flank). In the game today both are portrait tokens like any guard (data/fights.js ENEMIES).',
    variants: [
      { id: 'now', tag: 'Now', name: 'Portrait tokens', note: 'What the game draws today: a round portrait token, the same as a guard. You only know which is the gun drone from the feed or by tapping it.',
        async play(u) { await heavyShot(u, P(u, 'g2'), false); await wait(250);
          const h = u.tok.g4; for (const p of ROUTE) await Kit.moveTo(h, p, 260); await bite(u, h.pos); await wait(500); } },
      { id: 'hull', tag: 'Proposal', name: 'Hard shapes', note: 'The machines stop being people. The gun drone is a square hull with a barrel and four rotors, two plate bars on its face; its shot is slow and thick with a muzzle flash and a recoil shove. The hound is a low wedge on four legs with one red eye, leaving an afterimage trail as it runs. New art for two kinds; reads at phone size because the outline is different, not the colour.',
        async play(u) {
          hideTok(u, 'g2'); hideTok(u, 'g4');
          const gun = stand(u, 'g2', (g) => { el('rect', { x: -12, y: -12, width: 24, height: 24, fill: '#1a1012', stroke: RED, 'stroke-width': 1.6 }, g); el('line', { x1: -12, y1: 4, x2: -24, y2: 8, stroke: RED, 'stroke-width': 3, 'stroke-linecap': 'round' }, g); for (const [cx, cy] of [[-16, -16], [16, -16], [-16, 16], [16, 16]]) el('circle', { cx, cy, r: 4, fill: 'none', stroke: RED, 'stroke-width': 1 }, g); for (const y of [-6, -1]) el('line', { x1: -7, y1: y, x2: 7, y2: y, stroke: '#3de8d8', 'stroke-width': 1.6 }, g); });
          const hound = stand(u, 'g4', (g) => { el('path', { d: 'M14 4L-10 -6L-14 2L-10 8z', fill: '#1a1012', stroke: RED, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g); for (const x of [9, 3, -3, -8]) el('line', { x1: x, y1: 6, x2: x + 3, y2: 12, stroke: RED, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g); el('circle', { cx: -9, cy: -1, r: 1.8, fill: '#ff3d5f' }, g); el('line', { x1: 6, y1: -2, x2: -4, y2: -6, stroke: '#3de8d8', 'stroke-width': 1.4 }, g); });
          await wait(300);
          const back = [gun.pos[0] + 4, gun.pos[1] - 2]; const muzzle = [gun.pos[0] - 24, gun.pos[1] + 8];
          await heavyShot(u, muzzle, true); go(gun, back, 120).then(() => go(gun, P(u, 'g2'), 300)); await wait(300);
          const trail = setInterval(() => { const ghost = hound.g.cloneNode(true); ghost.style.opacity = 0.35; u.fx.append(ghost); fade(ghost, 300); }, 60 * Kit.st.S);
          for (const p of ROUTE) await go(hound, p, 220, ease.lin);
          clearInterval(trail); await bite(u, hound.pos); await wait(600); } },
      { id: 'glyph', tag: 'Proposal', name: 'Round token, machine glyph', note: 'Keeps the game\'s round tokens (one shape for every enemy, so the map stays calm) but swaps the face for a glyph and a rotor ring: a crosshair for the gun drone, inside a double ring for its two plates; chevrons for the hound. The heavy shot gets a held red aim line first, so you see it coming; the hound\'s dash leaves dashed tracks. Cheapest: no new silhouettes, and the swarm\'s knot stays the odd one out.',
        async play(u) {
          hideTok(u, 'g2'); hideTok(u, 'g4');
          const gun = stand(u, 'g2', (g) => { el('circle', { r: 10, fill: '#1a1012', stroke: RED, 'stroke-width': 1.6 }, g); el('circle', { r: 13, fill: 'none', stroke: RED, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, g); el('circle', { r: 4.5, fill: 'none', stroke: RED, 'stroke-width': 1.4 }, g); el('path', { d: 'M0 -8V-3M0 3V8M-8 0H-3M3 0H8', stroke: RED, 'stroke-width': 1.4 }, g); });
          const hound = stand(u, 'g4', (g) => { el('circle', { r: 10, fill: '#1a1012', stroke: RED, 'stroke-width': 1.6 }, g); el('path', { d: 'M5 -5L0 0L5 5M-1 -5L-6 0L-1 5', fill: 'none', stroke: RED, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); });
          await wait(300);
          const aim = el('line', { x1: gun.pos[0], y1: gun.pos[1], x2: P(u, 'V')[0], y2: P(u, 'V')[1], stroke: '#ff3d5f', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.8 }, u.fx);
          await wait(500); aim.remove(); await heavyShot(u, gun.pos, true); await wait(300);
          let last = hound.pos;
          for (const p of ROUTE) { el('line', { x1: last[0], y1: last[1], x2: p[0], y2: p[1], stroke: RED, 'stroke-width': 1, 'stroke-dasharray': '2 4', opacity: 0.6 }, u.fx); await go(hound, p, 240); last = p; }
          await bite(u, hound.pos); await wait(600); } },
    ],
  });
})();
