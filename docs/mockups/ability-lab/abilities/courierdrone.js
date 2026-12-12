// Courier Drone: proposed and unbuilt. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, bars, fade, bolt, label, groupBox, flyDrone } = Kit;
  const cyan = '#3de8d8', gold = '#ffd27a', red = '#ff8a98';

  function groups(u) {
    groupBox(u, ['g1', 'g2', 'g3'], 'GROUP 1');
    groupBox(u, ['g4'], 'GROUP 2');
  }
  async function primary(u, target, result = 'crack') {
    const p = P(u, target);
    await bolt(u, P(u, 'V'), p, gold, 220);
    if (result === 'crack') {
      ring(u, p, '#ffb347', 16, 300, 1.5);
      label(u, [p[0], p[1] - 16], 'PLATE CRACK', '#ffb347');
    } else {
      sparks(u, p, gold, 5, 8, 280);
      dmg(u, target, 8);
      float(u, p, '−8', red);
    }
    await wait(250);
  }
  async function droneStrike(u, target, result = 'hit') {
    const p = P(u, target), d = await flyDrone(u, 'V', target, 560);
    await wait(120);
    if (result === 'hit') {
      ring(u, p, cyan, 17, 320, 1.5);
      sparks(u, p, cyan, 5, 8, 250);
      dmg(u, target, 8);
      float(u, p, 'DRONE −8', cyan);
    } else {
      bolt(u, p, [p[0] + 13, p[1] - 10], cyan, 170);
      float(u, [p[0] + 14, p[1] - 13], 'DRONE MISS', '#a8b4c3');
    }
    await fade(d, 220);
    await wait(250);
  }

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
      { id: 'now', tag: 'Now · comparison', name: 'The ordinary attack', note: 'Courier Drone is not in the game yet. This baseline is the ordinary attack; it has one roll and no autonomous follow-up.',
        async play(u) { groups(u); await wait(350); await primary(u, 'g1', 'hit'); await wait(650); } },
      { id: 'follow', tag: 'Proposal', name: 'A second pass', note: 'The drone launches only after a hit or plate crack leaves its target standing, then makes its own Hacking roll. The sample hit is illustrative. The extra pass earns a short special beat and costs extra screen time.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · COURIER DRONE'); await wait(400);
          await primary(u, 'g1', 'crack');
          await droneStrike(u, 'g1', 'hit');
          label(u, [P(u, 'g1')[0], P(u, 'g1')[1] + 28], 'SEPARATE ROLL', cyan);
          await wait(650); bars(svg, false);
        } },
      { id: 'redirect', tag: 'Rule change · compare', name: 'Redirect after a drop', note: 'This is a different rule, not just another look: if the primary attack drops Guard A, the autonomous drone retargets the first standing enemy in the same group. It shows a useful payoff after a kill, but needs extra targeting rules.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · COURIER DRONE'); await wait(400);
          const a = P(u, 'g1');
          await bolt(u, P(u, 'V'), a, gold, 220);
          sparks(u, a, gold, 7, 10, 260); dmg(u, 'g1', 40);
          float(u, a, 'DOWN', red); u.tok.g1.g.style.opacity = 0.35;
          await wait(250);
          const d = await flyDrone(u, 'V', 'g2', 560);
          ring(u, P(u, 'g2'), cyan, 17, 320, 1.5); sparks(u, P(u, 'g2'), cyan, 5, 8, 250);
          dmg(u, 'g2', 8); float(u, P(u, 'g2'), 'DRONE −8', cyan);
          await fade(d, 220); await wait(650); bars(svg, false);
        } },
    ],
  });
})();
