// Clock Spike: unbuilt proposal. Picture only.
(function () {
  const { wait, P, ring, sparks, float, dmg, bolt, label, el, tween, lerp } = Kit;
  const orange = '#ff9a4a', cyan = '#3de8d8', red = '#ff8a98';
  function setup(u) {
    const p = P(u, 'g3');
    dmg(u, 'g3', 22);
    const burn = el('circle', { cx: p[0], cy: p[1], r: 13, fill: 'none', stroke: orange, 'stroke-dasharray': '3 2' }, u.fx);
    const due = label(u, [p[0], p[1] - 26], 'BURN · DUE 10', orange);
    const aim = el('line', { x1: p[0], y1: p[1], x2: P(u, 'K')[0], y2: P(u, 'K')[1], stroke: red, 'stroke-dasharray': '4 3', opacity: .6 }, u.fx0);
    return { burn, due, aim };
  }
  async function hit(u) {
    await bolt(u, P(u, 'V'), P(u, 'g3'), '#ffd27a', 180);
    dmg(u, 'g3', 8); float(u, P(u, 'g3'), '−8', red); await wait(250);
  }
  async function tick(u, parts, early) {
    const p = P(u, 'g3'); ring(u, p, orange, 20, 320); sparks(u, p, orange, 6, 8, 260);
    dmg(u, 'g3', 10); float(u, p, 'BURN −10', orange);
    u.tok.g3.g.style.opacity = .35;
    if (early) { parts.aim.remove(); label(u, [p[0], p[1] + 31], 'SHOT CANCELLED', cyan); }
    parts.due.textContent = early ? 'TICK SPENT' : 'ROUND-END TICK';
    await wait(700);
  }
  Kit.ability({
    id: 'clockspike', name: 'Clock Spike', proposed: true,
    added: '2026-12-12', inGame: false,
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "not set yet", word: "Spike",
      desc: "Once per fight, when they hit a burning or infected enemy, or crack its armour, and it is still standing, the damage it would take at the end of the round lands at once. That end-of-round damage is then spent, so it does not land twice. If the enemy is both burning and infected, the infection goes first.",
      offer: "{op} could make a burn or an infection bite now, before the enemy gets its shot off.",
      feed: ["{who}’s hit makes {target}’s burns flare at once.", "{who} spikes {target}, and the infection takes hold right away."] },
    rules: 'Move: once per fight, a hit or armour-only crack on a surviving enemy immediately triggers one infection or burning tick already due this round. Infection goes first if both are due. The triggered tick will not repeat at round end.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Tick at round end', note: 'Without Clock Spike the pending shot resolves before the already-due burn tick. The hit and burn numbers are the same in all three scenes.',
        async play(u) { const parts = setup(u); await hit(u); await bolt(u, P(u, 'g3'), P(u, 'K'), red, 180); dmg(u, 'K', 8); float(u, P(u, 'K'), '−8', red); await wait(300); await tick(u, parts, false); } },
      { id: 'clock', tag: 'Proposal', name: 'Pull the tick forward', note: 'A clock marker moves from round-end to the target, then the existing burn tick drops it before its shot. This special beat needs due-tick identity and costs about half a second.',
        async play(u) {
          const parts = setup(u); await hit(u); const p = P(u, 'g3'), start = [180, 34];
          const marker = label(u, start, 'DUE NOW', cyan);
          await tween(420, (t) => { const q = lerp(start, [p[0], p[1] - 38], t); marker.setAttribute('x', q[0]); marker.setAttribute('y', q[1]); });
          marker.remove(); await tick(u, parts, true);
        } },
      { id: 'compress', tag: 'Proposal', name: 'Compress the pulse', note: 'The existing burn ring contracts on impact and its due tick happens immediately. A TICK SPENT label prevents it reading as a second weapon hit. Faster than the moving clock, but needs the same tick identity.',
        async play(u) {
          const parts = setup(u); await hit(u);
          await tween(320, (t) => parts.burn.setAttribute('r', 13 - t * 7)); await tick(u, parts, true);
        } },
    ],
  });
})();
