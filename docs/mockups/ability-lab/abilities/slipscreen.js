// Slip Screen: unbuilt proposal. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, grow, fade, bolt, label, el } = Kit;
  const cyan = '#3de8d8', red = '#ff8a98';
  async function miss(u) {
    const v = P(u, 'V');
    await bolt(u, P(u, 'g3'), [v[0] - 14, v[1] - 9], red, 190);
    float(u, v, 'MISS', '#a8b4c3'); await wait(300);
  }
  async function shot(u, screened) {
    const k = P(u, 'K');
    await bolt(u, P(u, 'g1'), k, red, 190);
    label(u, [k[0], k[1] - 26], 'ARMOUR −4', '#ffd27a');
    await wait(250);
    if (screened) { ring(u, k, cyan, 20, 320); sparks(u, k, cyan, 5, 8, 240); label(u, [k[0], k[1] + 30], 'SCREEN −8', cyan); }
    const loss = screened ? 4 : 12;
    dmg(u, 'K', loss); float(u, k, `−${loss} HP`, red); await wait(700);
  }
  Kit.ability({
    id: 'slipscreen', name: 'Slip Screen', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "not set yet", word: "Screen",
      desc: "Once per fight, when a shot misses them, they put up a screen for a teammate: the next shot at another runner this round does up to 8 HP less, after armour. The screen is used up even if that shot misses. If no shot comes that round, they keep the move.",
      offer: "{op} could turn a near miss into cover for someone else.",
      feed: ["The shot misses {who}, who throws a screen over {ally}.", "{who}’s screen takes the sting out of the shot at {ally}."] },
    rules: 'Move: once per fight, after a shot misses this runner, a screen protects the next eligible aimed shot at another standing inside-team runner that round, using the target after Protect redirection. It removes up to 8 HP of damage after armour and is spent even if that shot misses. Cancelled or invalid shots are skipped; if no eligible shot follows, the move remains available. It does not trigger during boarding or withdrawal.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The shots resolve normally', note: 'Slip Screen is not in the game. A shot misses Vex, then Kade takes 12 HP after armour; no screen reduces it.',
        async play(u) { await miss(u); await shot(u, false); } },
      { id: 'pane', tag: 'Proposal', name: 'Projected pane', note: 'A cut-corner pane appears on the actual teammate facing the next shot. Armour soaks first, then the screen saves 8 HP. About 0.4 seconds extra; it needs the resolved shot and actual recipient.',
        async play(u) {
          await miss(u); const p = P(u, 'K');
          const pane = el('path', { d: `M${p[0]-18} ${p[1]-16}h27l9 9v20h-36z`, fill: 'rgba(61,232,216,.12)', stroke: cyan, 'stroke-width': 1.5 }, u.fx);
          await wait(250); await shot(u, true); await fade(pane, 180);
        } },
      { id: 'stitch', tag: 'Proposal', name: 'Signal stitch', note: 'A brief dashed link identifies Vex as the screen’s source; segments flash over Kade when the shot resolves. It costs a little more time and needs the source and actual recipient, but never implies physical interception.',
        async play(u) {
          await miss(u); const p = P(u, 'K');
          const link = await grow(u, P(u, 'V'), p, 250, { stroke: cyan, 'stroke-dasharray': '3 3' });
          const tag = label(u, [p[0], p[1]-35], 'SCREEN · VEX', cyan);
          await shot(u, true); await fade(link, 180); tag.remove();
        } },
    ],
  });
})();
