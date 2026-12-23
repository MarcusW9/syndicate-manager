// Knocked Back: the shotgun's second piece (owner's pick 2026-12-16, /add-weapon stage 3). Picture only; nothing in src/ yet.
// Vex has stepped out and fires point-blank at Guard C, who was behind a crate (half cover). The hit throws Guard C out of it: next round
// their cover is a step worse (half to open). Then Kade shoots Guard C, now in the open. Two questions: how it arrives, and how it rests.
(function () {
  const { wait, tween, P, el, label, fade, moveTo } = Kit;
  const FX = () => Kit.fx;
  const OR = '#ffb347', OPEN = '#ff8a98';
  const STAND = [212, 128];
  // The cover badge the round screen would show by a token: a small shield, solid for full, half-filled for half, hollow for open.
  // Guard C's crate (half cover), between them and Vex.
  const crate = (u) => el('rect', { class: 'cover', x: 232, y: 102, width: 8, height: 26 }, u.fx0);
  function badge(u, id, kind) {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x + 12} ${y + 9})` }, u.fx);
    el('path', { d: 'M0 -5L5 -3V1C5 4 2.5 5.5 0 6.5C-2.5 5.5 -5 4 -5 1V-3Z', fill: '#0e1218', stroke: '#8fd8ff', 'stroke-width': 1 }, g);
    const fill = el('path', { d: 'M0 -5L5 -3V1C5 4 2.5 5.5 0 6.5V-5Z', fill: '#8fd8ff' }, g);
    if (kind === 'open') fill.remove();
    return { g, fill };
  }
  async function stepAndFire(u) {
    await moveTo(u.tok.V, STAND, 520);
    await FX().cone(u, 'V', 'g3', [['g3', 1], ['g1', 0.6]], { hp: 12, reach: 150 });
  }
  // Kade's shot next round: rolled against open cover, so it lands.
  async function nextRound(u) {
    const t = label(u, [180, 222], 'NEXT ROUND', '#8b93a3'); t.style.fontSize = '8px';
    await wait(300); await FX().shoot(u, 'K', 'g3'); await FX().impact(u, 'g3', { from: P(u, 'K'), hp: 10 }); fade(t, 300);
  }

  Kit.ability({
    id: 'knockedback', name: 'Knocked Back',
    added: '2026-12-17', inGame: true, chosen: ['badge'],
    decided: 'The cover badge drops a step (Claude’s pick on the owner’s “go with your picks”, 2026-12-17). Every body an up-close blast (stepped out) hits and leaves standing, not only the aimed one (the sim had the aimed body alone knocked back in 4 of 100 up-close blasts: up close it is mostly dropped or missed); a second one restarts it; not a status to the rules (the status-reading pieces never count it). Built 2026-12-17 (core/fight.js coverOf, ui/fightstage.js STATUS_LOOK knocked).',
    rules: 'The shotgun’s piece (owner’s pick, 2026-12-16): a move that leaves a new status. When their shotgun lands a point-blank hit (a full share: within the cone’s full-damage reach), the target is Knocked Back: next round their cover counts one step worse (full to half, half to open), for everyone shooting at them. It wears off at that round’s end. Only the aimed body, not the rest of the cone. Questions for the owner: every point-blank hit, or once a fight? Draft: every one, since it needs the runner up close (in the open) to land. A second up-close hit while knocked back only restarts it (no second step). It fires by itself; nothing to order. Already in the open: no change, and the round screen says nothing.',
    text: {
      names: { who: 'Vex', enemy: 'Guard C' },
      title: 'Knocked Back', slot: 'Move', needs: 'Shooting, a shotgun', word: 'Knocked back',
      desc: 'When they fire their shotgun from up close, out of cover, everyone in cover the blast hurts and leaves standing is knocked back. For the next round their cover is a step worse (full to half, half to the open), so every shot at them lands more easily. Needs a shotgun.',
      offer: '{op} doesn’t just hit people up close: they move them. We could make something of that.',
      rows: [['Round screen', ['{enemy} was knocked back, so their cover is a step worse this round.']]],
      feed: ['{who}’s blast knocks {enemy} back from their cover.', '{enemy} settles back into their cover.'],
    },
    variants: [
      { id: 'now', tag: 'Now', name: 'A point-blank blast, nothing after', note: 'What the game draws today: Vex steps out and fires; Guard C takes the full share and stays where they were, behind the crate. Kade’s shot next round is rolled against half cover and glances off.',
        async play(u) {
          crate(u); const b = badge(u, 'g3', 'half'); await wait(400); await stepAndFire(u); await wait(600);
          const t = label(u, [180, 222], 'NEXT ROUND', '#8b93a3'); t.style.fontSize = '8px';
          await wait(300); await FX().shoot(u, 'K', 'g3', { miss: true }); FX().callout(u, [P(u, 'g3')[0], P(u, 'g3')[1] - 22], 'COVER', '#8fd8ff');
          await wait(1200); fade(t, 300); fade(b.g, 300);
        } },
      { id: 'thrown', tag: 'Proposal', name: 'Thrown clear of the crate', note: 'The hit shoves Guard C’s token back and sideways, past the end of the crate, and it stays there for the round; the shield badge cracks from half to empty and an orange KNOCKED BACK tag rests over them. The picture says exactly what happened. Costs: the token leaves its spot for a round, which the game’s map (core/fightmap.js) would have to allow; the spot snaps back at the round’s end.',
        async play(u) {
          crate(u); const b = badge(u, 'g3', 'half'); await wait(400); await stepAndFire(u);
          const o = u.tok.g3, home = o.pos; await moveTo(o, [home[0] + 26, home[1] - 30], 260, Kit.ease.out);
          b.g.setAttribute('transform', `translate(${o.pos[0] + 12} ${o.pos[1] + 9})`); FX().shards(u, o.pos, '#8fd8ff', P(u, 'V'), 6); b.fill.remove();
          const tag = FX().callout(u, [o.pos[0], o.pos[1] - 22], 'KNOCKED BACK', OR, { keep: true });
          await wait(700); await nextRound(u); await wait(500);
          fade(tag, 250); await moveTo(o, home, 400); b.g.setAttribute('transform', `translate(${home[0] + 12} ${home[1] + 9})`); await wait(600); fade(b.g, 300);
        } },
      { id: 'badge', tag: 'Proposal', name: 'The cover badge drops a step', note: 'Nobody moves: the shield badge by Guard C cracks and drains from half to empty with an orange flash, and a small open-chevron rests under the token until the round ends, when the badge fills back. Cheap and true to the map (positions stay the game’s spots), but it relies on the player reading the badge; the throw in the other card reads without it.',
        async play(u) {
          crate(u); const b = badge(u, 'g3', 'half'); await wait(400); await stepAndFire(u);
          FX().wave(u, P(u, 'g3'), OR, 20, 320, 1.4);
          await tween(320, (t) => { b.fill.style.opacity = 1 - t; b.g.setAttribute('transform', `translate(${P(u, 'g3')[0] + 12} ${P(u, 'g3')[1] + 9}) scale(${1 + 0.5 * Math.sin(t * Math.PI)})`); });
          const [x, y] = P(u, 'g3'); const ch = el('path', { d: `M${x - 7} ${y + 17}L${x} ${y + 21}L${x + 7} ${y + 17}`, fill: 'none', stroke: OPEN, 'stroke-width': 1.6 }, u.fx);
          const w = label(u, [x, y - 22], 'OPEN', OPEN); w.style.fontSize = '8px';
          await wait(700); await nextRound(u); await wait(500);
          fade(ch, 250); fade(w, 250); await tween(300, (t) => (b.fill.style.opacity = t)); await wait(600); fade(b.g, 300);
        } },
    ],
  });
})();
