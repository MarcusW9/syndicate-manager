// Kite: proposed and unbuilt. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const cyan = '#3de8d8', red = '#ff8a98', ice = '#8fd8ff';
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); u.pl = F.plateOn(u, 'g1', ice); }
  async function crack(u) { await F.shoot(u, 'V', 'g1'); await u.pl.crack('V'); F.callout(u, [P(u, 'g1')[0], P(u, 'g1')[1] - 22], 'PLATE CRACKED', ice, { hold: 450 }); }
  const above = (u, id, dy = -26) => [P(u, id)[0], P(u, id)[1] + dy];
  // A scan cone from the drone down onto a point, flickering.
  function scan(u, from, to, ms = 360) {
    const g = el('path', { fill: cyan, 'fill-opacity': 0.16, stroke: cyan, 'stroke-opacity': 0.5, 'stroke-width': 0.6 }, F.glow(u));
    g.setAttribute('d', `M${from[0]} ${from[1]}L${to[0] - 12} ${to[1] + 4}L${to[0] + 12} ${to[1] + 4}Z`);
    g.done = tween(ms, (t) => { g.style.opacity = 0.5 + 0.5 * Math.sin(t * 30); }).then(() => F.fadeOut(g, 160)); return g;
  }

  Kit.ability({
    id: 'kite', name: 'Kite', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['search'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "Hacking 10", word: "Mark",
      desc: "Once per round, when they hit an enemy, crack its armour or drop it, a small drone flies out and marks the next enemy in that group who is standing and not already marked. The drone does no damage. If there is no one to mark, it waits for their next hit that round. Marks do nothing alone, but Breacher and Rout use them.",
      offer: "{op} flies a little scout drone that marks the next enemy while they deal with this one.",
      feed: ["{who}’s drone lifts off and marks {target}.", "A drone from {who} settles over {target} and marks them."] },
    rules: 'Payload (Hacking 10): once per round, the first hit, armour-only crack or defeat with an eligible recipient sends an autonomous micro-drone to mark the first standing unmarked enemy in the same group, excluding the trigger. It deals no damage; if no recipient is eligible, the allowance is not spent.',
    decided: 'Search, then lock (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Spotter marks the target', note: 'Kite is not in the game yet. This is Spotter’s Eye: the target actually hit gets the mark. Kite instead sends its drone to another enemy in the same group.',
        async play(u) { setup(u); await crack(u); F.lockOn(u, 'g1', red, 'MARKED'); await wait(1000); } },
      { id: 'direct', tag: 'Proposal', name: 'Direct flight', note: 'The crack lands first. A drone lifts off Vex with a ring of air, swings over the cover on a curve with a cyan trail, stops above Guard B and bobs, a scan cone flickers down, and the brackets close: MARKED. The drone climbs away. One clean flight, about 1.3 s.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · KITE'); await crack(u);
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d);
          await F.droneTo(u, d, above(u, 'g2'), { ms: 640, bow: -0.3 }); await F.hover(d, 200);
          await scan(u, d.pos, P(u, 'g2')).done; F.lockOn(u, 'g2', red, 'MARKED');
          await F.droneTo(u, d, [d.pos[0] + 30, -20], { ms: 420, bow: 0.1, ease: ease.in }); d.g.remove(); await wait(600); bars(svg, false);
        } },
      { id: 'search', tag: 'Proposal', name: 'Search, then lock', note: 'The drone flies to the middle of the group and sweeps a beam across it: the guard just hit is ticked off (SOURCE, grey), and the beam settles on the first enemy who can take the mark. It shows why that one was chosen. About 1.8 s; a longer beat.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · KITE'); await crack(u);
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d);
          const mid = [278, 60]; await F.droneTo(u, d, mid, { ms: 560, bow: -0.25 });
          const beam = el('line', { x1: mid[0], y1: mid[1], stroke: cyan, 'stroke-width': 1.2, 'stroke-opacity': 0.8 }, F.glow(u));
          const pts = [P(u, 'g1'), P(u, 'g3'), P(u, 'g2')]; let k = 0;
          await tween(700, (t) => { const s = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), p = lerp(pts[i], pts[i + 1], s - i); beam.setAttribute('x2', p[0]); beam.setAttribute('y2', p[1]); if (k === 0 && t > 0.02) { k = 1; F.callout(u, [P(u, 'g1')[0], P(u, 'g1')[1] - 22], 'SOURCE', '#9aa1ad', { hold: 700, size: 7.5 }); } }, ease.io);
          F.fadeOut(beam, 200); F.lockOn(u, 'g2', red, 'MARKED');
          await F.droneTo(u, d, [mid[0] + 30, -20], { ms: 400, bow: 0.1, ease: ease.in }); d.g.remove(); await wait(600); bars(svg, false);
        } },
      { id: 'tether', tag: 'Proposal · new', name: 'Paint from the shoulder', note: 'The drone never leaves Vex: it rises off the shoulder and paints Guard B with a thin laser, a dot dancing on the target, until the brackets close. Quick (about 0.9 s) and it keeps the drone with the crew, but the laser line adds clutter across the map.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · KITE'); await crack(u);
          const d = F.drone(u, [P(u, 'V')[0] + 8, P(u, 'V')[1] - 8]); await F.launch(u, d); await F.droneTo(u, d, [P(u, 'V')[0] + 10, P(u, 'V')[1] - 22], { ms: 200, bow: 0 });
          const b = P(u, 'g2'); const l = F.link(u, d.pos, b, '#ff3d5f', 180, { w: 0.8 }); await l.done;
          const dot = el('circle', { r: 2, fill: '#ff3d5f' }, F.glow(u));
          await tween(380, (t) => { const j = [b[0] + F.rnd(-2, 2), b[1] + F.rnd(-2, 2)]; dot.setAttribute('cx', j[0]); dot.setAttribute('cy', j[1]); l.setAttribute('x2', j[0]); l.setAttribute('y2', j[1]); });
          F.lockOn(u, 'g2', red, 'MARKED'); dot.remove(); await wait(300); F.fadeOut(l, 260);
          await F.droneTo(u, d, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8], { ms: 260, bow: 0 }); F.fadeOut(d.g, 200); await wait(600); bars(svg, false);
        } },
    ],
  });
})();
