// Slip Screen: unbuilt proposal. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const blue = '#7fe9ff', red = '#ff8a98';
  // The sample: Guard A shoots at Vex and misses; then Guard D shoots Kade for 12 after armour, and the screen takes 8 of it.
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); u.a1 = F.aim(u, 'g1', 'V'); u.a2 = F.aim(u, 'g4', 'K'); }
  async function miss(u) { await F.shoot(u, 'g1', 'V', { miss: true, col: red }); u.a1.remove(); const p = P(u, 'V'); F.callout(u, [p[0], p[1] - 22], 'MISS', '#9aa1ad', { hold: 450 }); await wait(250); }

  Kit.ability({
    id: 'slipscreen', name: 'Slip Screen', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['panestitch'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "not set yet", word: "Screen",
      desc: "The first time in a fight a shot misses them, they put up a screen: the next shot this round at anyone else on the inside team does up to 8 HP less, after their armour takes its share. The screen is used up even if that shot misses. If no shot comes that round, they keep the move. It does not work while the crew is boarding or pulling out.",
      offer: "{op} could turn a near miss into protection for someone else.",
      feed: ["The shot misses {who}, who throws up a screen for the crew.", "{who}’s screen takes the sting out of the shot at {target}."] },
    rules: 'Move: once per fight, after a shot misses this runner, a screen protects the next eligible aimed shot at another standing inside-team runner that round, using the target after Protect redirection. It removes up to 8 HP of damage after armour and is spent even if that shot misses. Cancelled or invalid shots are skipped; if no eligible shot follows, the move remains available. It does not trigger during boarding or withdrawal.',
    decided: 'Projected pane and signal stitch, together (owner, 2026-12-13). The owner asked for the pane and the stitch together ("Projected pane and signal stitch together?"), so this card combines them. Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The shots resolve normally', note: 'Slip Screen is not in the game. A shot misses Vex, then Kade takes 12 HP after armour; nothing reduces it.',
        async play(u) { setup(u); await wait(300); await miss(u); await F.shoot(u, 'g4', 'K', { col: red }); u.a2.remove(); await F.impact(u, 'K', { from: 'g4', hp: 12 }); await wait(500); } },
      { id: 'pane', tag: 'Proposal', name: 'Projected pane', note: 'Vex shrugs off the miss and a cyan pulse leaves them; a hex pane unfolds cell by cell in front of Kade, facing the next shot. The shot slams into it, the pane ripples and shatters, and only a sliver gets through: −4, SCREEN −8. About 0.6 s more than the plain shot.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · SLIP SCREEN'); await wait(300); await miss(u);
          F.wave(u, P(u, 'V'), blue, 22, 380, 1.4); await F.packets(u, P(u, 'V'), P(u, 'K'), blue, 3, 360);
          const s = F.hexScreen(u, 'K', 'g4', blue); await s.open(); F.callout(u, [P(u, 'K')[0] + 4, P(u, 'K')[1] - 24], 'SCREEN UP', blue, { hold: 500, size: 7.5 });
          const hitAt = lerp(P(u, 'K'), P(u, 'g4'), 0.075);
          await F.shoot(u, 'g4', hitAt, { col: red }); u.a2.remove(); await s.hit(hitAt); await s.shatter();
          await F.impact(u, 'K', { from: 'g4', hp: 4 }); await F.callout(u, [P(u, 'K')[0], P(u, 'K')[1] + 32], 'SCREEN −8', blue, { hold: 600 }); bars(svg, false);
        } },
      { id: 'stitch', tag: 'Proposal', name: 'Signal stitch', note: 'A dashed link stitches Vex to Kade the moment the shot misses, packets running along it, and short arcs circle Kade like stitches. When the shot lands they flare and take most of it: −4, SCREEN −8. It shows where the protection comes from and never looks like something blocking the bullet.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · SLIP SCREEN'); await wait(300); await miss(u);
          const l = F.link(u, P(u, 'V'), P(u, 'K'), blue, 260, { w: 1, dash: '3 2' }); await l.done; const pk = F.packets(u, P(u, 'V'), P(u, 'K'), blue, 4, 560);
          const p = P(u, 'K'); const g = el('g', { transform: `translate(${p[0]} ${p[1]})` }, F.glow(u)); for (let i = 0; i < 6; i++) { const a = i * 60; el('path', { d: 'M15 -3A15 15 0 0 1 15 3', fill: 'none', stroke: blue, 'stroke-width': 1.6, transform: `rotate(${a})` }, g); }
          const spin = tween(700, (t) => g.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${t * 120})`)); await pk; await spin;
          await F.shoot(u, 'g4', 'K', { col: red }); u.a2.remove(); F.wave(u, p, blue, 20, 300, 2); F.fadeOut(g, 220); F.fadeOut(l, 300);
          await F.impact(u, 'K', { from: 'g4', hp: 4 }); await F.callout(u, [p[0], p[1] + 32], 'SCREEN −8', blue, { hold: 600 }); bars(svg, false);
        } },
      { id: 'panestitch', tag: 'Proposal', name: 'Projected pane and signal stitch, together', note: 'The owner’s combination (2026-12-13). The miss sends a dashed stitch from Vex to Kade with packets running down it, and where it lands a hex pane unfolds in front of Kade, facing the next shot. The shot slams into the pane, which ripples and shatters along with the stitch; a sliver gets through: −4, SCREEN −8. It says both where the protection comes from and what it does. About 0.8 s more than the plain shot.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · SLIP SCREEN'); await wait(300); await miss(u);
          F.wave(u, P(u, 'V'), blue, 18, 320, 1.2);
          const l = F.link(u, P(u, 'V'), P(u, 'K'), blue, 260, { w: 1, dash: '3 2' }); await l.done; await F.packets(u, P(u, 'V'), P(u, 'K'), blue, 3, 420);
          const sc = F.hexScreen(u, 'K', 'g4', blue); await sc.open(); F.callout(u, [P(u, 'K')[0] + 4, P(u, 'K')[1] - 24], 'SCREEN UP', blue, { hold: 500, size: 7.5 });
          const hitAt = lerp(P(u, 'K'), P(u, 'g4'), 0.075);
          await F.shoot(u, 'g4', hitAt, { col: red }); u.a2.remove(); await sc.hit(hitAt); F.fadeOut(l, 200); await sc.shatter();
          await F.impact(u, 'K', { from: 'g4', hp: 4 }); await F.callout(u, [P(u, 'K')[0], P(u, 'K')[1] + 32], 'SCREEN −8', blue, { hold: 600 }); bars(svg, false);
        } },
      { id: 'refract', tag: 'Proposal · new', name: 'Bent light', note: 'Kade’s outline starts to shimmer (a wobbling cyan halo). When Guard D fires, the tracer bends as it reaches the halo and most of it glances off to the side in a spray; a thin sliver gets through: −4, DEFLECTED −8. The coolest of the three; it reads as the shot being deflected, which the rule (damage removed after armour) does not quite say.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · SLIP SCREEN'); await wait(300); await miss(u);
          const p = P(u, 'K'); const halo = el('path', { fill: 'none', stroke: blue, 'stroke-width': 1.4 }, F.glow(u));
          let on = true; (async () => { let t = 0; while (on) { let d = ''; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 15 + Math.sin(a * 5 + t) * 1.6; d += (i ? 'L' : 'M') + (p[0] + Math.cos(a) * r).toFixed(1) + ' ' + (p[1] + Math.sin(a) * r).toFixed(1); } halo.setAttribute('d', d + 'Z'); t += 0.5; await wait(40); } })();
          F.callout(u, [p[0], p[1] - 24], 'SCREEN UP', blue, { hold: 500, size: 7.5 }); await wait(600);
          const edge = lerp(p, P(u, 'g4'), 0.075); await F.shoot(u, 'g4', edge, { col: red });
          const side = [edge[0] + 30, edge[1] + 34]; F.burst(u, edge, blue, 10, 14); F.tracer(u, edge, side, red, 160, 2); F.puff(u, side);
          await F.tracer(u, edge, p, red, 80, 0.8); u.a2.remove(); on = false; F.fadeOut(halo, 240);
          await F.impact(u, 'K', { from: 'g4', hp: 4 }); await F.callout(u, [p[0], p[1] + 32], 'DEFLECTED −8', blue, { hold: 600 }); bars(svg, false);
        } },
    ],
  });
})();
