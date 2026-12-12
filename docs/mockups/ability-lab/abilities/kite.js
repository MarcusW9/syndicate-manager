// Kite: proposed and unbuilt. Picture only.
(function () {
  const { wait, tween, lerp, P, ring, sparks, bars, fade, bolt, label, groupBox, flyDrone, el } = Kit;
  const cyan = '#3de8d8', red = '#ff8a98', gold = '#ffd27a';

  function groups(u) {
    groupBox(u, ['g1', 'g2', 'g3'], 'GROUP 1');
    groupBox(u, ['g4'], 'GROUP 2');
  }
  function reticle(u, target) {
    const p = P(u, target), g = el('g', { transform: `translate(${p[0]} ${p[1]})` }, u.fx);
    el('path', { d: 'M0 -15V-10 M0 10V15 M-15 0H-10 M10 0H15 M0 -22L4 -18L0 -14L-4 -18Z', fill: 'none', stroke: red, 'stroke-width': 1.5 }, g);
    ring(u, p, red, 19, 320, 1.3);
    label(u, [p[0], p[1] - 27], 'MARKED', red);
    return g;
  }
  async function hit(u) {
    const p = P(u, 'g1');
    await bolt(u, P(u, 'V'), p, gold, 220);
    ring(u, p, '#ffb347', 16, 300, 1.5);
    label(u, [p[0], p[1] - 15], 'PLATE CRACK', '#ffb347');
    await wait(300);
  }

  Kit.ability({
    id: 'kite', name: 'Kite', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "Hacking 10", word: "Kite",
      desc: "Once per round, when they hit an enemy, crack its armour or drop it, a small drone flies out and marks another enemy in the same group. The drone does no damage. Marks do nothing alone, but Breacher and Rout use them.",
      offer: "{op} flies a spotter drone that tags the next enemy while they deal with this one.",
      feed: ["{who}’s drone lifts off and tags {target}.", "A drone from {who} settles over {target} and marks them."] },
    rules: 'Payload (Hacking 10): once per round, the first hit, armour-only crack or defeat with an eligible recipient sends an autonomous micro-drone to mark the first standing unmarked enemy in the same group, excluding the trigger. It deals no damage; if no recipient is eligible, the allowance is not spent.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Spotter marks the target', note: 'Kite is not in the game yet. This is Spotter’s Eye: the target actually hit gets a mark. Kite instead sends its drone to another enemy in the same group.',
        async play(u) {
          groups(u);
          await bolt(u, P(u, 'V'), P(u, 'g1'), gold, 220);
          reticle(u, 'g1');
          await wait(650);
        } },
      { id: 'direct', tag: 'Proposal', name: 'Direct flight', note: 'The attack resolves first; once per round, a drone launches from the runner and marks the first eligible enemy in that group. It triggers on a damaging hit that leaves its target standing, a plate-only crack, or a defeat. No damage is implied. One direct flight keeps the ordinary hit quick and adds a short beat.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · KITE'); await wait(400);
          await hit(u);
          const d = await flyDrone(u, 'V', 'g2', 520);
          reticle(u, 'g2');
          await fade(d, 180);
          label(u, [P(u, 'g2')[0], P(u, 'g2')[1] + 28], 'BREACHER CAN READ THIS', cyan);
          await wait(650); bars(svg, false);
        } },
      { id: 'search', tag: 'Proposal', name: 'Search, then lock', note: 'The drone briefly scans the triggering enemy’s group before locking onto the same first eligible recipient. The first qualifying trigger with a recipient uses this round’s allowance; follow-ups resolve in engine order. The extra scan costs a longer beat.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · KITE'); await wait(400);
          await hit(u);
          const a = P(u, 'g1'), c = P(u, 'g3');
          const scan = el('path', { d: `M${a[0]} ${a[1]} Q${(a[0] + c[0]) / 2 + 20} ${(a[1] + c[1]) / 2} ${c[0]} ${c[1]}`, fill: 'none', stroke: cyan, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, u.fx);
          const d = await flyDrone(u, 'V', 'g3', 360);
          ring(u, c, cyan, 18, 320, 1.2);
          const to = P(u, 'g2');
          await tween(240, (t) => { const p = lerp(c, to, t); d.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
          scan.remove();
          reticle(u, 'g2'); await fade(d, 180);
          label(u, [P(u, 'g2')[0], P(u, 'g2')[1] + 28], 'FIRST ELIGIBLE · G2', cyan);
          await wait(650); bars(svg, false);
        } },
    ],
  });
})();
