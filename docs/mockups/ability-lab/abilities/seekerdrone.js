// Seeker Drone (2026-12-13; split from Courier Drone's "Redirect after a drop" card, the owner: "A second pass Redirect after a drop could be both different abilities"). Proposed and unbuilt. Picture only.
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const cyan = '#3de8d8', gold = '#ffd27a';
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); }
  // The payload riding on a hit: a small glyph that sticks to the target for a moment.
  function payload(u, id) { const p = P(u, id); F.callout(u, [p[0] + 2, p[1] + 30], 'PAYLOAD', cyan, { hold: 600, size: 7.5 }); F.wave(u, p, cyan, 14, 300, 1); }
  async function primary(u, to = 'g1', o = {}) { await F.shoot(u, 'V', to); await F.impact(u, to, { from: 'V', hp: o.hp ?? 12, big: o.big }); if (o.drop) await F.down(u, to); else payload(u, to); }

  Kit.ability({
    id: 'seekerdrone', name: 'Seeker Drone', proposed: true,
    added: '2026-12-13', inGame: false, chosen: ['redirect'],
    // How the game would word it (draft, 2026-12-13): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "Hacking 8, Piloting 8", word: "Seeker",
      desc: "The first time in a fight their attack drops an enemy, a small drone that went in with the shot turns onto the next enemy standing in the same group and attacks it. The drone rolls on their Hacking and carries their payload. It is used up even if it misses.",
      offer: "{op} sends a seeker drone in behind every shot. If the target drops, it finds the next one.",
      feed: ["{target} drops, and {who}’s drone banks hard onto the next in the group.", "{who}’s drone swings off the fallen guard and hits {target}.", "{who}’s drone turns onto {target} and misses."] },
    rules: 'Move (draft; Hacking 8, Piloting 8): once per fight, when the runner’s attack drops its target, a microdrone launched with the attack retargets the first standing enemy in the same group and makes a separate Hacking attack on it, carrying the runner’s Payload. Spent when it retargets, hit or miss. Split from Courier Drone (whose drone follows a hit that leaves the target standing); the two are separate moves.',
    decided: 'Redirect after a drop (owner, 2026-12-13, as an ability of its own). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The drop, and nothing more', note: 'Seeker Drone is not in the game. Vex’s shot drops Guard A, and that is the end of Vex’s attack.',
        async play(u) { setup(u); Kit.setHp(u, 'g1', 0.3); await primary(u, 'g1', { hp: 14, big: true, drop: true }); await wait(600); } },
      { id: 'redirect', tag: 'Proposal', name: 'Redirect after a drop', note: 'The drone is already in the air when Vex’s shot drops Guard A, so it banks hard (a sharp turn in its trail) onto the first standing enemy in the group and strikes there. Moved here from Courier Drone (2026-12-13): the owner picked it as its own ability.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'VEX · SEEKER DRONE'); Kit.setHp(u, 'g1', 0.3);
          const d = F.drone(u, [P(u, 'V')[0] + 6, P(u, 'V')[1] - 8]); await F.launch(u, d);
          const fly = F.droneTo(u, d, [P(u, 'g1')[0] - 40, P(u, 'g1')[1] + 20], { ms: 620, bow: -0.25 });
          await wait(120); await primary(u, 'g1', { hp: 14, big: true, drop: true }); await fly;
          F.callout(u, [d.pos[0], d.pos[1] - 12], 'RETARGET', gold, { hold: 400, size: 7.5 });
          await F.droneTo(u, d, [P(u, 'g3')[0] - 16, P(u, 'g3')[1] + 6], { ms: 300, bow: 0.5, ease: ease.out });
          await F.zap(u, d.pos, P(u, 'g3'), cyan, 200); await F.impact(u, 'g3', { from: d.pos, hp: 6, col: cyan, numCol: '#b6fbf4' }); payload(u, 'g3');
          await F.droneTo(u, d, [P(u, 'g3')[0] - 60, -20], { ms: 380, bow: 0.2, ease: ease.in }); d.g.remove(); await wait(400); bars(svg, false);
        } },
    ],
  });
})();
