// Group Sweep: proposed and unbuilt. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease } = Kit;
  const gold = '#ffd27a', ice = '#8fd8ff';
  // The sample: Vex sweeps group 1 in target order. A is hit, C is missed, B's plate cracks.
  const ORDER = [['g1', 'hit'], ['g3', 'miss'], ['g2', 'crack']];
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); u.plates = { g2: F.plateOn(u, 'g2', ice) }; }
  async function result(u, id, kind) {
    const p = P(u, id);
    if (kind === 'hit') return F.impact(u, id, { from: 'V', hp: 12 });
    if (kind === 'miss') { F.callout(u, [p[0], p[1] - 20], 'MISS', '#9aa1ad', { hold: 450 }); return; }
    await u.plates[id].crack('V'); F.callout(u, [p[0], p[1] - 20], 'PLATE CRACKED', ice, { hold: 450 });
  }
  // A numbered chip beside a target, popping in.
  function chip(u, id, n, col = gold) {
    const p = P(u, id), at = [p[0] + 15, p[1] - 11]; const g = el('g', {}, F.glow(u));
    el('rect', { x: -5, y: -5, width: 10, height: 10, fill: '#0e1218', stroke: col, 'stroke-width': 1 }, g);
    const t = el('text', { x: 0, y: 0.5, fill: col, 'font-size': 7.5, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Rajdhani,system-ui', 'font-weight': 700 }, g); t.textContent = n;
    tween(220, (e) => g.setAttribute('transform', `translate(${at[0]} ${at[1]}) scale(${(0.3 + 0.9 * e - 0.2 * e * e).toFixed(3)})`), ease.out);
    return g;
  }
  // A cone from Vex, its centre swung from angle a0 to a1 (degrees) over ms.
  function sweepCone(u, a0, a1, ms, r = 230, half = 5) {
    const p = P(u, 'V'); const path = el('path', { fill: gold, 'fill-opacity': 0.12, stroke: gold, 'stroke-opacity': 0.55, 'stroke-width': 0.8 }, F.glow(u));
    const set = (c) => { const q = (d) => [p[0] + Math.cos((d * Math.PI) / 180) * r, p[1] + Math.sin((d * Math.PI) / 180) * r]; const x = q(c - half), y = q(c + half); path.setAttribute('d', `M${p[0]} ${p[1]}L${x[0]} ${x[1]}A${r} ${r} 0 0 1 ${y[0]} ${y[1]}Z`); };
    set(a0); path.done = tween(ms, (t) => set(a0 + (a1 - a0) * t), ease.io); return path;
  }

  Kit.ability({
    id: 'groupsweep', name: 'Group Sweep', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['sequence'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "Shooting 10", word: "Sweep",
      desc: "Once per fight, their attack becomes a sweep: they attack their target and then up to two more enemies standing in the same group, one after another. Each attack is rolled as normal, so some of them can miss. It needs at least two enemies standing in that group; if there is only one, they make a normal attack and keep the move.",
      offer: "{op} could work along a whole group in one go, not just the one in front of them.",
      feed: ["{who} sweeps along {enemies}, one after another.", "{who} turns from {target} straight onto the next one in the group."] },
    rules: 'Move (Shooting 10): once per fight, when the runner’s attack resolves, if its actual target and at least one other enemy are standing in that target’s group, attack the target and up to two other standing enemies there in normal target order. Each attack is rolled normally; the use is spent on the first attempt, no enemy is targeted twice, and the sweep never crosses groups. If fewer than two are standing, make a normal attack and save the move. Additional targets are automatic; it works with close or ranged weapons.',
    decided: 'One target at a time (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'One ordinary attack', note: 'Group Sweep is not in the game yet. This baseline is the ordinary single-target hit; no multi-target effect is implied.',
        async play(u) { setup(u); await F.shoot(u, 'V', 'g1'); await F.impact(u, 'g1', { from: 'V', hp: 12 }); await wait(500); } },
      { id: 'sequence', tag: 'Proposal', name: 'One target at a time', note: 'The camera leans into the group, and Vex works along it: a laser sight swings onto each target, a numbered chip drops, the shot lands with its own hit-stop and result (hit, miss, plate cracked). About 2.6 s; every outcome reads on its own, in order. A close weapon would use its own quick strike look on the same rhythm.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · GROUP SWEEP'); await F.cam(u, [230, 120], 1.25, 420);
          let i = 1;
          for (const [id, kind] of ORDER) {
            const sight = F.link(u, P(u, 'V'), P(u, id), '#ff3d5f', 160, { w: 0.8, dash: '2 2' }); await sight.done;
            chip(u, id, i++); await wait(110);
            await F.shoot(u, 'V', id, { miss: kind === 'miss' }); await result(u, id, kind);
            F.fadeOut(sight, 120); await wait(170);
          }
          await wait(350); await F.cam(u, null, 1, 380); bars(svg, false);
        } },
      { id: 'route', tag: 'Proposal', name: 'Trace the group', note: 'First the plan: a lit route draws through the actual targets in order, each node numbered, only inside the group. Then Vex fires down the route, each node flaring as its shot resolves. The group boundary and the order read before anything happens; it costs about 0.6 s more than one target at a time.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · GROUP SWEEP');
          let prev = P(u, 'V'); const links = []; let i = 1;
          for (const [id] of ORDER) { const l = F.link(u, prev, P(u, id), gold, 200, { w: 1, dash: i === 1 ? '2 3' : null }); links.push(l); await l.done; F.wave(u, P(u, id), gold, 12, 260, 1); chip(u, id, i++); prev = P(u, id); }
          await wait(300);
          for (const [id, kind] of ORDER) { F.wave(u, P(u, id), '#fff', 16, 260, 1.4); await F.shoot(u, 'V', id, { miss: kind === 'miss', ms: 120 }); await result(u, id, kind); await wait(140); }
          await wait(300); links.forEach((l) => F.fadeOut(l, 260)); await wait(300); bars(svg, false);
        } },
      { id: 'fan', tag: 'Proposal · new', name: 'Fan the group', note: 'One motion: a cone of fire swings across the group and three shots go off in it, a beat apart, and the results land together after a short hit-stop. The fastest (about 1.6 s) and the most like a single big move; the order of the three is harder to follow, so the feed line carries it.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'SWEEP'); await F.cam(u, [210, 120], 1.15, 320);
          const cone = sweepCone(u, -38, -9, 520);
          await wait(80); F.shoot(u, 'V', 'g1', { ms: 110 }); await wait(140); F.shoot(u, 'V', 'g3', { miss: true, ms: 110 }); await wait(140); F.shoot(u, 'V', 'g2', { ms: 110 });
          await cone.done; await F.stop(140); F.fadeOut(cone, 200);
          await Promise.all(ORDER.map(([id, kind]) => result(u, id, kind)));
          await wait(600); await F.cam(u, null, 1, 320); bars(svg, false);
        } },
    ],
  });
})();
