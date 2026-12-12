// Relay Mark: proposed and unbuilt. Picture only.
(function () {
  const { wait, tween, P, ring, float, dmg, bars, grow, fade, bolt, label, groupBox, lerp, el } = Kit;
  const red = '#ff8a98', cyan = '#3de8d8';

  function groups(u) {
    groupBox(u, ['g1', 'g2', 'g3'], 'GROUP 1');
    groupBox(u, ['g4'], 'GROUP 2');
  }
  function mark(u, id) {
    const p = P(u, id), g = el('g', { transform: `translate(${p[0]} ${p[1]})` }, u.fx);
    el('path', { d: 'M0 -16V-11 M0 11V16 M-16 0H-11 M11 0H16 M0 -22L4 -18L0 -14L-4 -18Z', fill: 'none', stroke: red, 'stroke-width': 1.5 }, g);
    return g;
  }
  async function setup(u) {
    groups(u); await wait(350);
    await bolt(u, P(u, 'V'), P(u, 'g1'), '#ffd27a', 220);
    dmg(u, 'g1', 8); float(u, P(u, 'g1'), '−8', '#ffb0b8');
    const m = mark(u, 'g1'); await wait(550);
    await bolt(u, P(u, 'K'), P(u, 'g1'), '#ffd27a', 220);
    dmg(u, 'g1', 32); float(u, P(u, 'g1'), 'DOWN', '#ffb0b8');
    u.tok.g1.g.style.opacity = 0.35;
    await wait(250); return m;
  }
  async function handoff(u, moving) {
    const from = P(u, 'g1'), to = P(u, 'g2');
    await fade(moving, 180);
    const path = await grow(u, from, to, 360, { stroke: cyan, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' });
    const next = mark(u, 'g2');
    ring(u, to, red, 18, 360, 1.5);
    label(u, [to[0], to[1] - 29], 'MARKED', red);
    await wait(700);
    return { path, next };
  }

  Kit.ability({
    id: 'relaymark', name: 'Relay Mark', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "Nerve 10", word: "Relay",
      desc: "Hits and armour cracks mark the target for the crew. When an enemy marked this way goes down, the mark passes to the next enemy in its group who is still standing and not already marked. Marks do nothing alone, but Breacher and Rout use them. A mark from Spotter’s Eye does not pass on.",
      offer: "{op} could keep a mark alive: when one marked enemy drops, the next one in the group carries it.",
      feed: ["As {fallen} goes down, {who}’s mark passes to {target}.", "{who}’s mark jumps from {fallen} to {target}."] },
    rules: 'Payload (Nerve 10): a hit or armour crack marks a surviving target. When an enemy carrying a Relay-sourced mark is defeated, after its other defeat effects resolve, the mark passes to the first standing, unmarked enemy in its group (enemy-number order). Only Relay-sourced marks pass; an existing mark is not replaced. The recipient can pass it on when defeated. A pass deals no damage and triggers no hit effects. Running away or temporary takeover is not a defeat. A mark alone does nothing, but Breacher and Rout can use it.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The current mark stays put', note: 'Relay Mark does not exist yet. This baseline shows Spotter’s Eye’s existing reticle on a target; when that enemy is defeated, the mark does not pass. Marks alone do nothing; Breacher and Rout read them.',
        async play(u) { const m = await setup(u); await fade(m, 250); await wait(650); } },
      { id: 'line', tag: 'Proposal', name: 'A line passes the mark', note: 'After the marked enemy is defeated, a fine line ends at one unmarked survivor in the same group and the reticle locks there. It is not a shot and causes no damage. A brief beat shows the actual recipient; with no eligible survivor, no line appears.',
        async play(u) { const m = await setup(u); const { path, next } = await handoff(u, m); await fade(path, 280); await wait(450); } },
      { id: 'tag', tag: 'Proposal', name: 'The tag changes hands', note: 'The marked diamond lifts from the defeated enemy, travels to one eligible survivor in its group, then reforms as the reticle. No damage is implied; the mark is not copied to the whole group. Costs a slightly longer, more explicit beat.',
        async play(u) {
          const m = await setup(u), from = P(u, 'g1'), to = P(u, 'g2');
          await fade(m, 180);
          const token = el('path', { d: 'M0 -5L5 0L0 5L-5 0Z', fill: red }, u.fx);
          await tween(520, (t) => { const p = lerp([from[0], from[1] - 18], [to[0], to[1] - 18], t); token.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
          token.remove(); const next = mark(u, 'g2');
          ring(u, to, red, 18, 360, 1.5); label(u, [to[0], to[1] - 29], 'MARKED', red);
          await wait(850); fade(next, 300);
        } },
    ],
  });
})();
