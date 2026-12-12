// Capacitor Rounds: unbuilt proposal. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, bolt, grow, fade, label, el } = Kit;
  const blue = '#7fd8ff', gold = '#ffd27a';
  async function first(u) {
    const p = P(u, 'g3');
    await bolt(u, P(u, 'K'), p, gold, 180);
    ring(u, p, '#ffb347', 16, 250);
    const text = label(u, [p[0], p[1] - 25], 'PLATE CRACK', gold);
    await wait(300); text.remove();
  }
  async function second(u, charged) {
    const p = P(u, 'g3');
    await bolt(u, P(u, 'M'), p, gold, 180);
    dmg(u, 'g3', 8); float(u, p, '−8', '#ff8a98');
    if (charged) {
      await wait(220); sparks(u, p, blue, 6, 9, 300);
      dmg(u, 'g3', 6); float(u, [p[0] + 8, p[1] + 12], '−6 CHARGE', blue);
    }
    await wait(600);
  }
  Kit.ability({
    id: 'capacitor', name: 'Capacitor Rounds', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "not set yet", word: "Charge",
      desc: "Once per round, their hits and armour cracks leave a charge in the target. The next time another runner hits it or cracks its armour, the charge goes off for 6 HP, straight through its armour. A charge lasts until the end of the next round, and it does not build up or start again.",
      offer: "{op} could leave a charge in a target for the rest of the crew to set off.",
      feed: ["{who}’s round leaves {target} charged.", "{who}’s hit sets off the charge in {target}."] },
    rules: 'Payload: once per round per carrier, a hit or armour-only crack on an uncharged survivor charges them. Another runner’s next hit or armour-only crack discharges it for 6 HP through armour. The charge expires at the end of the next round; it does not stack or refresh. Overwatch can discharge it.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Two ordinary attacks', note: 'Without this unbuilt payload, Kade cracks the plate and Mara’s later hit deals its ordinary damage. No charge or extra attack exists.',
        async play(u) { await first(u); await second(u, false); } },
      { id: 'bracket', tag: 'Proposal', name: 'Captured spark', note: 'A labelled bracket stays on the charged survivor until another runner hits. The second number is the charge, not another shot. About 0.3 seconds extra; the stage needs the charge owner and expiry.',
        async play(u) {
          await first(u); const p = P(u, 'g3');
          const tag = el('path', { d: `M${p[0]-15} ${p[1]-7}v-7h7 M${p[0]+15} ${p[1]+7}v7h-7`, fill: 'none', stroke: blue, 'stroke-width': 2 }, u.fx);
          const text = label(u, [p[0], p[1]-25], 'KADE · CHARGED', blue);
          await wait(450); await second(u, true); await fade(tag, 150); text.remove();
        } },
      { id: 'handoff', tag: 'Proposal', name: 'Signal handoff', note: 'Kade’s signal links the charge to its owner; Mara’s hit releases the stored pulse. It costs a little extra screen time and needs charge ownership in the event.',
        async play(u) {
          await first(u); const p = P(u, 'g3');
          const line = await grow(u, P(u, 'K'), p, 260, { stroke: blue, 'stroke-dasharray': '3 3', opacity: .8 });
          const text = label(u, [p[0], p[1]-25], 'CHARGED · KADE', blue);
          ring(u, p, blue, 18, 320); await wait(350); await second(u, true);
          await fade(line, 180); text.remove();
        } },
    ],
  });
})();
