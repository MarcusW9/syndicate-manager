// Relay Mark: proposed and unbuilt. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp, arcPt } = Kit;
  const red = '#ff8a98', gold = '#ffd27a';
  // The sample: Guard A carries a Relay mark; Kade's shot drops A; the mark passes to the first standing, unmarked enemy in the group (B).
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); return F.lockOn(u, 'g1', red, null, { ms: 1 }); }
  async function kill(u) { await F.shoot(u, 'K', 'g1', { w: 2.6 }); await F.impact(u, 'g1', { from: 'K', hp: 24, big: true }); await F.down(u, 'g1'); }
  // The mark folds into its diamond (the brackets close to a point), ready to travel.
  async function fold(u, m) { await tween(220, (t) => m.setAttribute('transform', `translate(${P(u, 'g1')[0]} ${P(u, 'g1')[1]}) scale(${1 - 0.8 * t})`), ease.in); m.remove(); }

  Kit.ability({
    id: 'relaymark', name: 'Relay Mark', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['queue'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { names: { enemy: "Guard A", to: "Guard B" }, slot: "Payload", needs: "Nerve 10", word: "Marked",
      desc: "Hits and armour cracks mark the target for the crew. When an enemy marked this way goes down, the mark passes to the next enemy in its group who is still standing and not already marked, and it passes on again when that one goes down. Marks do nothing alone, but Breacher and Rout use them. A mark from Spotter’s Eye does not pass on.",
      offer: "{op} could keep a mark alive: when one marked enemy drops, the next one in the group carries it.",
      feed: ["As {enemy} goes down, {who}’s mark passes to {to}.", "{who}’s mark jumps from {enemy} to {to}."] },
    rules: 'Payload (Nerve 10): a hit or armour crack marks a surviving target. When an enemy carrying a Relay-sourced mark is defeated, after its other defeat effects resolve, the mark passes to the first standing, unmarked enemy in its group (enemy-number order). Only Relay-sourced marks pass; an existing mark is not replaced. The recipient can pass it on when defeated. A pass deals no damage and triggers no hit effects. Running away or temporary takeover is not a defeat. A mark alone does nothing, but Breacher and Rout can use it.',
    decided: 'Show where it goes next (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The current mark stays put', note: 'Relay Mark does not exist yet. This baseline is Spotter’s Eye’s reticle on Guard A: when A is defeated, the mark goes with them. Marks alone do nothing; Breacher and Rout read them.',
        async play(u) { const m = setup(u); await wait(400); await kill(u); await F.fadeOut(m, 300); const p = P(u, 'g1'); await F.callout(u, [p[0], p[1] - 24], 'MARK LOST', '#9aa1ad'); } },
      { id: 'line', tag: 'Proposal', name: 'A line passes the mark', note: 'As Guard A drops, the reticle folds to a point and a fine line of light runs from the body to the one survivor who takes it, packets racing down it; the brackets close on Guard B. It is plainly not a shot: no tracer, no number. About 0.9 s after the kill.',
        async play(u, svg) {
          const m = setup(u); bars(svg, true, 'KADE · RELAY MARK'); await wait(350); await kill(u); await fold(u, m);
          const l = F.link(u, P(u, 'g1'), P(u, 'g2'), red, 280, { w: 1 }); await l.done; await F.packets(u, P(u, 'g1'), P(u, 'g2'), red, 4, 480);
          F.lockOn(u, 'g2', red, 'MARK PASSED'); await wait(300); F.fadeOut(l, 300); await wait(900); bars(svg, false);
        } },
      { id: 'tag', tag: 'Proposal', name: 'The tag changes hands', note: 'The mark’s diamond lifts off the falling body, glows, spins across in an arc with a trail, and the brackets slam shut round Guard B. One object visibly moves, so nobody reads it as copied to the whole group. About 1.1 s; the most physical of the three.',
        async play(u, svg) {
          const m = setup(u); bars(svg, true, 'KADE · RELAY MARK'); await wait(350); await kill(u); await fold(u, m);
          const a = [P(u, 'g1')[0], P(u, 'g1')[1] - 14], b = [P(u, 'g2')[0], P(u, 'g2')[1] - 14];
          const d = el('path', { d: 'M0 -5L4.5 0L0 5L-4.5 0Z', fill: red }, F.glow(u)); let n = 0;
          await tween(220, (t) => d.setAttribute('transform', `translate(${a[0]} ${a[1] - 10 * t}) scale(${1 + 0.6 * t}) rotate(${180 * t})`), ease.out);
          const a2 = [a[0], a[1] - 10];
          await tween(520, (t) => { const p = arcPt(a2, b, -0.35, t); d.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(1.6) rotate(${180 + 540 * t})`); if (n++ % 2 === 0) { const c = el('circle', { cx: p[0], cy: p[1], r: 2, fill: red }, F.glow(u)); tween(300, (e) => { c.style.opacity = 1 - e; c.setAttribute('r', 2 * (1 - e)); }).then(() => c.remove()); } }, ease.io);
          d.remove(); F.burst(u, P(u, 'g2'), red, 8, 12); F.lockOn(u, 'g2', red, 'MARKED', { ms: 220 }); await wait(1100); bars(svg, false);
        } },
      { id: 'queue', tag: 'Proposal · new', name: 'Show where it goes next', note: 'The mark shows its queue all along: faint numbered ghost brackets sit on the next in line (B, then C) with a dotted chain. When A drops, the chain snaps forward one link and B’s ghost turns solid. The player can plan around who carries the mark next; it costs a little clutter on the group for the whole fight.',
        async play(u, svg) {
          const m = setup(u);
          const ghost = (id, n) => { const p = P(u, id); const g = el('g', { transform: `translate(${p[0]} ${p[1]})`, opacity: 0.45 }, F.glow(u)); el('rect', { x: -13, y: -13, width: 26, height: 26, fill: 'none', stroke: red, 'stroke-width': 0.9, 'stroke-dasharray': '3 3' }, g); const t = el('text', { x: 15, y: -13, fill: red, 'font-size': 7, 'font-family': 'Rajdhani,system-ui', 'font-weight': 700 }, g); t.textContent = n; return g; };
          const c1 = F.link(u, P(u, 'g1'), P(u, 'g2'), red, 200, { w: 0.8, dash: '1 3' }); await c1.done; const gB = ghost('g2', '2');
          const c2 = F.link(u, P(u, 'g2'), P(u, 'g3'), red, 200, { w: 0.8, dash: '1 3' }); await c2.done; const gC = ghost('g3', '3');
          bars(svg, true, 'KADE · RELAY MARK'); await wait(500); await kill(u); await fold(u, m);
          F.fadeOut(c1, 200); await F.packets(u, P(u, 'g1'), P(u, 'g2'), red, 2, 300);
          gB.remove(); F.lockOn(u, 'g2', red, 'MARKED', { ms: 220 }); gC.querySelector('text').textContent = '2'; F.wave(u, P(u, 'g3'), red, 14, 300, 0.8);
          await wait(1100); bars(svg, false);
        } },
    ],
  });
})();
