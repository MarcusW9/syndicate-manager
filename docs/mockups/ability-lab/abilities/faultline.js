// Faultline: proposed and unbuilt. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, bars, grow, fade, bolt, label, groupBox, el } = Kit;
  const gold = '#ffd27a', cyan = '#3de8d8', violet = '#bc88ff', red = '#ff8a98';

  function groups(u) {
    groupBox(u, ['g1', 'g2', 'g3'], 'GROUP 1');
    groupBox(u, ['g4'], 'GROUP 2');
  }
  function plate(u, target) {
    const p = P(u, target);
    el('path', { d: `M${p[0] - 12} ${p[1] - 4}A12.5 12.5 0 0 1 ${p[0] + 12} ${p[1] - 4} M${p[0] - 12} ${p[1] + 4}A12.5 12.5 0 0 0 ${p[0] + 12} ${p[1] + 4}`, fill: 'none', stroke: cyan, 'stroke-width': 1.6 }, u.fx);
  }
  async function crack(u) {
    plate(u, 'g1'); plate(u, 'g2');
    await bolt(u, P(u, 'V'), P(u, 'g1'), gold, 220);
    ring(u, P(u, 'g1'), '#ffb347', 16, 300, 1.5);
    label(u, [P(u, 'g1')[0], P(u, 'g1')[1] - 17], 'PLATE CRACK', '#ffb347');
    await wait(250);
  }
  async function hitExposed(u, target = 'g2') {
    const p = P(u, target);
    await bolt(u, P(u, 'K'), p, gold, 190);
    sparks(u, p, gold, 5, 8, 230);
    dmg(u, target, 18);
    float(u, p, '−18 · +10', gold);
    await wait(300);
  }
  async function defeatAndShake(u) {
    const p = P(u, 'g2');
    await bolt(u, P(u, 'M'), p, gold, 180);
    dmg(u, 'g2', 40); float(u, p, 'DOWN', red); u.tok.g2.g.style.opacity = 0.35;
    await wait(220);
    const next = P(u, 'g3');
    ring(u, next, violet, 22, 400, 1.8);
    await Kit.shake(u, 'g3', 360);
    label(u, [next[0], next[1] - 24], 'SHAKEN · FLEE CHECK', violet);
  }

  async function fractureRoute(u, svg) {
    await crack(u);
    const a = P(u, 'g1'), b = P(u, 'g2');
    const line = await grow(u, a, b, 300, { stroke: cyan, 'stroke-width': 2, 'stroke-dasharray': '4 3' });
    ring(u, b, gold, 18, 320, 1.6);
    label(u, [b[0], b[1] - 18], 'EXPOSED · +10', gold);
    await hitExposed(u);
    fade(line, 240);
    await defeatAndShake(u);
    await wait(650); bars(svg, false);
  }
  async function gridPulse(u, svg) {
    await crack(u);
    const a = P(u, 'g1'), b = P(u, 'g2'), c = P(u, 'g3');
    const grid = el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`, fill: 'none', stroke: cyan, 'stroke-width': 1.1, 'stroke-dasharray': '2 3', opacity: 0.8 }, u.fx);
    ring(u, b, cyan, 22, 520, 1.4);
    await wait(250);
    ring(u, b, gold, 18, 320, 1.6);
    label(u, [b[0], b[1] - 18], 'EXPOSED · +10', gold);
    await hitExposed(u);
    await defeatAndShake(u);
    fade(grid, 220);
    await wait(650); bars(svg, false);
  }

  Kit.ability({
    id: 'faultline', name: 'Faultline', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "Demolitions 10", word: "Fault",
      desc: "When they break an enemy’s armour plate, a crack runs through the floor and exposes another armoured enemy in the same group: the next hit on it ignores its plate and deals 10 HP extra. When they drop an enemy, the shock shakes another enemy in that group, and a shaken enemy counts as already gone when its side decides whether to fall back. Each of these happens at most once a round, and neither does damage by itself. Corp guards, enforcers and drones are not shaken.",
      offer: "{op} knows where a building is weakest. Break one plate and the floor carries the damage on.",
      feed: ["A crack runs from {fallen}’s broken plate to {target}, whose plate splits.", "The floor shudders as {fallen} drops, and {target} flinches back."] },
    rules: 'Payload (Demolitions 10): once per round each, removing a plate exposes another enemy with a plate in the same group; a defeat shakes another enemy in that group who can flee. Recipients are automatic. Neither effect deals damage. Each branch resets at the end of the round.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The crack stays on its target', note: 'Faultline is not in the game yet. Today, a plain plate crack does not expose a different enemy or shake the group.',
        async play(u) {
          groups(u); plate(u, 'g1');
          await bolt(u, P(u, 'V'), P(u, 'g1'), gold, 220);
          ring(u, P(u, 'g1'), '#ffb347', 16, 300, 1.5);
          label(u, [P(u, 'g1')[0], P(u, 'g1')[1] - 17], 'PLATE CRACK', '#ffb347');
          await wait(850);
        } },
      { id: 'fracture', tag: 'Proposal', name: 'A fracture runs along the floor', note: 'After an attack removes a plate, with or without damaging the body, a narrow structural fracture reaches the next plated enemy and leaves Exposed. A later hit bypasses that plate and adds 10 HP. A defeat also shakes one eligible fleeing enemy; each branch can apply once per round. The floor route costs a short beat.',
        async play(u, svg) { groups(u); bars(svg, true, 'FAULTLINE · LOCAL RESONANCE'); await wait(350); await fractureRoute(u, svg); } },
      { id: 'grid', tag: 'Proposal', name: 'The structure rings', note: 'A brief local pulse exposes the next plated enemy after a plate is removed, then a later defeat sends the same vibration to one flee-capable target. The two effects each apply once per round and do not damage recipients. It costs more screen time, but makes the physical source visible without implying a supernatural earthquake.',
        async play(u, svg) { groups(u); bars(svg, true, 'FAULTLINE · LOCAL RESONANCE'); await wait(350); await gridPulse(u, svg); } },
    ],
  });
})();
