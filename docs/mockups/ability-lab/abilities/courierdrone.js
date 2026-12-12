// Courier Drone: proposed and unbuilt. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const cyan = '#3de8d8', gold = '#ffd27a';
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); }
  // The payload riding on a hit: a small glyph that sticks to the target for a moment.
  function payload(u, id) { const p = P(u, id); F.callout(u, [p[0] + 2, p[1] + 30], 'PAYLOAD', cyan, { hold: 600, size: 7.5 }); F.wave(u, p, cyan, 14, 300, 1); }
  async function primary(u, to = 'g1', o = {}) { await F.shoot(u, 'V', to); await F.impact(u, to, { from: 'V', hp: o.hp ?? 12, big: o.big }); if (o.drop) await F.down(u, to); else payload(u, to); }

  Kit.ability({
    id: 'courierdrone', name: 'Courier Drone', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "Hacking 8, Piloting 8", word: "Drone",
      desc: "Once per fight, after they hit an enemy or crack its armour and it is still standing, a small drone flies in and attacks it as well. The drone rolls on their Hacking and carries their payload, so it can mark, burn or expose the target as their own hits do.",
      offer: "{op} keeps a microdrone in a jacket pocket. After a hit, it goes in for a second one.",
      feed: ["A microdrone peels off {who}’s shoulder and dives at {target}.", "{who}’s drone follows the shot in and hits {target}.", "{who}’s drone buzzes past {target} and misses."] },
    rules: 'Move (Hacking 8, Piloting 8): once per fight, after an ordinary attack hits or cracks armour and leaves its target standing, a microdrone makes a separate Hacking attack on that target carrying the runner’s Payload. The primary hit’s payload resolves first; the drone is spent when it launches.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The ordinary attack', note: 'Courier Drone is not in the game yet. This baseline is the ordinary attack: one roll, no follow-up.',
        async play(u) { setup(u); await primary(u); await wait(600); } },
      { id: 'follow', tag: 'Proposal', name: 'A second pass', note: 'The hit lands, then a microdrone pops off Vex’s shoulder with a ring of air, swings wide on a curve with a cyan trail, dives, and strikes with a crackle; the payload lands again, and the drone peels off and is gone (SPENT over Vex). A clear second attack with its own roll. About 1.4 s after the hit.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · COURIER DRONE'); await primary(u);
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d);
          await F.droneTo(u, d, [P(u, 'g1')[0] - 34, P(u, 'g1')[1] + 26], { ms: 520, bow: -0.3 });
          await F.droneTo(u, d, [P(u, 'g1')[0] - 14, P(u, 'g1')[1] + 10], { ms: 160, bow: 0, ease: ease.in });
          await F.zap(u, d.pos, P(u, 'g1'), cyan, 200); await F.impact(u, 'g1', { from: d.pos, hp: 6, col: cyan, numCol: '#b6fbf4' }); payload(u, 'g1');
          await F.droneTo(u, d, [P(u, 'g1')[0] - 70, -20], { ms: 420, bow: 0.2, ease: ease.in }); d.g.remove();
          await F.callout(u, [P(u, 'V')[0], P(u, 'V')[1] - 22], 'DRONE SPENT', '#9aa1ad', { hold: 400, size: 7.5 }); bars(svg, false);
        } },
      { id: 'redirect', tag: 'Rule change · compare', name: 'Redirect after a drop', note: 'A different rule, not just a look: the drone is already in the air when Vex’s shot drops Guard A, so it banks hard (a sharp turn in its trail) onto the first standing enemy in the group. It shows a payoff after a kill, but needs extra targeting rules.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · COURIER DRONE'); Kit.setHp(u, 'g1', 0.3);
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d);
          const fly = F.droneTo(u, d, [P(u, 'g1')[0] - 40, P(u, 'g1')[1] + 20], { ms: 620, bow: -0.25 });
          await wait(120); await primary(u, 'g1', { hp: 14, big: true, drop: true }); await fly;
          F.callout(u, [d.pos[0], d.pos[1] - 12], 'RETARGET', gold, { hold: 400, size: 7.5 });
          await F.droneTo(u, d, [P(u, 'g3')[0] - 16, P(u, 'g3')[1] + 6], { ms: 300, bow: 0.5, ease: ease.out });
          await F.zap(u, d.pos, P(u, 'g3'), cyan, 200); await F.impact(u, 'g3', { from: d.pos, hp: 6, col: cyan, numCol: '#b6fbf4' }); payload(u, 'g3');
          await F.droneTo(u, d, [P(u, 'g3')[0] - 60, -20], { ms: 380, bow: 0.2, ease: ease.in }); d.g.remove(); await wait(400); bars(svg, false);
        } },
      { id: 'dart', tag: 'Proposal · new', name: 'One-shot dart', note: 'The drone is a dart: it locks on (cyan brackets close on the target), streaks in straight and fast, and bursts on impact with a small blast and a jolt. Spent by its nature, so it needs no SPENT tag. About 0.9 s; punchy, but reads more like a grenade than a drone.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · COURIER DRONE'); await primary(u);
          const lk = F.lockOn(u, 'g1', cyan, null, { ms: 260 });
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d); await lk.done;
          await F.droneTo(u, d, P(u, 'g1'), { ms: 300, bow: -0.08, ease: ease.in }); d.g.remove(); F.fadeOut(lk, 100);
          F.wave(u, P(u, 'g1'), cyan, 26, 380, 2); F.flash(u, '#b6fbf4', 0.15); await F.impact(u, 'g1', { from: 'V', hp: 6, col: cyan, numCol: '#b6fbf4', big: true }); payload(u, 'g1');
          await wait(800); bars(svg, false);
        } },
    ],
  });
})();
