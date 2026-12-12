// Group Sweep: proposed and unbuilt. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, bars, grow, fade, bolt, label, groupBox } = Kit;
  const targets = ['g1', 'g2', 'g3'];
  const cyan = '#3de8d8', shot = '#ffd27a';

  function groups(u) {
    groupBox(u, ['g1', 'g2', 'g3'], 'GROUP 1');
    groupBox(u, ['g4'], 'GROUP 2');
  }
  async function attack(u, target, result) {
    const p = P(u, target);
    await bolt(u, P(u, 'V'), result === 'miss' ? [p[0] + 14, p[1] - 12] : p, shot, 220, 1.5);
    if (result === 'hit') { sparks(u, p, shot, 5, 8, 280); dmg(u, target, 8); float(u, p, '−8', '#ffb0b8'); }
    else if (result === 'miss') float(u, [p[0] + 14, p[1] - 12], 'MISS', '#a8b4c3');
    else { ring(u, p, '#ffb347', 16, 300, 1.5); label(u, [p[0], p[1] - 15], 'PLATE CRACK', '#ffb347'); }
    await wait(300);
  }

  Kit.ability({
    id: 'groupsweep', name: 'Group Sweep', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "Shooting 10", word: "Sweep",
      desc: "Once per fight, their attack becomes a sweep: they attack their target and then up to two more enemies standing in the same group, one after another. Each attack is rolled as normal, so some of them can miss. It needs at least two enemies standing in that group; if there is only one, they make a normal attack and keep the move.",
      offer: "{op} could work along a whole group in one go, not just the one in front of them.",
      feed: ["{who} sweeps along {enemies}, one after another.", "{who} turns from {target} straight onto the next one in the group."] },
    rules: 'Move (Shooting 10): once per fight, when the runner’s attack resolves, if its actual target and at least one other enemy are standing in that target’s group, attack the target and up to two other standing enemies there in normal target order. Each attack is rolled normally; the use is spent on the first attempt, no enemy is targeted twice, and the sweep never crosses groups. If fewer than two are standing, make a normal attack and save the move. Additional targets are automatic; it works with close or ranged weapons.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'One ordinary attack', note: 'Group Sweep is not in the game yet. This baseline is the ordinary single-target hit; no multi-target effect is implied.',
        async play(u) { groups(u); await wait(350); await attack(u, 'g1', 'hit'); await wait(650); } },
      { id: 'sequence', tag: 'Proposal', name: 'One target at a time', note: 'A number appears on each target as its separate attack resolves; this sample shows a hit, miss, then armour crack. Results are illustrative, not guaranteed. The whole sequence costs about 2.5 seconds and keeps each outcome legible. This scene uses a gun; a close weapon would use its own quick strike look.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · GROUP SWEEP'); await wait(450);
          for (let i = 0; i < targets.length; i++) {
            const p = P(u, targets[i]), n = label(u, [p[0] + 17, p[1] - 13], String(i + 1), cyan);
            ring(u, p, cyan, 17, 350, 1.5);
            await attack(u, targets[i], ['hit', 'miss', 'crack'][i]);
            fade(n, 280);
          }
          await wait(600); bars(svg, false);
        } },
      { id: 'route', tag: 'Proposal', name: 'Trace the group', note: 'A brief route links only the actual targets in the group, with a numbered marker lighting as each separate roll resolves. The sample outcomes are illustrative, not guaranteed. The route costs a little more screen time but makes the group boundary and order easy to read.',
        async play(u, svg) {
          groups(u); bars(svg, true, 'VEX · GROUP SWEEP'); await wait(450);
          const paths = [];
          for (let i = 0; i < targets.length; i++) {
            const p = P(u, targets[i]), n = label(u, [p[0] + 17, p[1] - 13], String(i + 1), cyan);
            if (i) paths.push(await grow(u, P(u, targets[i - 1]), p, 180, { stroke: cyan, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0.8 }));
            ring(u, p, cyan, 20, 350, 1.4);
            await attack(u, targets[i], ['hit', 'miss', 'crack'][i]);
            fade(n, 280);
          }
          await wait(600); paths.forEach((p) => fade(p, 350)); bars(svg, false);
        } },
    ],
  });
})();
