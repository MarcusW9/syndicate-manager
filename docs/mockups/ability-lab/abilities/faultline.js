// Faultline: proposed and unbuilt. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const amber = '#ffb347', ice = '#8fd8ff', violet = '#c08bff';
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); F.group(u, ['g4'], 'GROUP 2'); u.pA = F.plateOn(u, 'g1', ice); u.pB = F.plateOn(u, 'g2', ice); }
  async function crackA(u) { await F.shoot(u, 'K', 'g1', { w: 2.6 }); await u.pA.crack('K'); F.quake(u, 1.5, 200); F.callout(u, [P(u, 'g1')[0], P(u, 'g1')[1] - 22], 'PLATE OFF', ice, { hold: 400 }); }
  async function exposedB(u) { u.pB.weak(); const p = P(u, 'g2'); F.wave(u, p, amber, 20, 360, 1.4); F.callout(u, [p[0], p[1] + 32], 'NEXT HIT +10', amber, { hold: 800, size: 7.5 }); await F.callout(u, [p[0], p[1] - 24], 'EXPOSED', amber, { hold: 800 }); }
  // A token trembles (shaken) for ms.
  function tremble(u, id, ms = 700) { const o = u.tok[id]; const [x, y] = o.pos; return tween(ms, (t) => o.g.setAttribute('transform', `translate(${x + Math.sin(t * 90) * 1.6 * (1 - t * 0.5)} ${y})`)).then(() => o.g.setAttribute('transform', `translate(${x} ${y})`)); }
  async function shaken(u, id) { const p = P(u, id); F.wave(u, p, violet, 18, 360, 1.4); F.callout(u, [p[0], p[1] - 24], 'SHAKEN', violet, { hold: 700 }); await tremble(u, id); }
  async function dropC(u) { await F.shoot(u, 'M', 'g3', { w: 2.4 }); await F.impact(u, 'g3', { from: 'M', hp: 30, big: true }); await F.down(u, 'g3'); }

  Kit.ability({
    id: 'faultline', name: 'Faultline', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['fracture'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { names: { enemy: "Guard A", to: "Guard B" }, slot: "Payload", needs: "Demolitions 10", word: ["Exposed", "Shaken"],
      desc: "When they break an enemy’s armour plate, a crack runs through the floor to another armoured enemy in that group and exposes it: the next hit on it ignores its plate and deals 10 HP extra. When they drop an enemy, another enemy in that group is shaken, so it counts as already gone when its group decides whether to run. Each happens at most once a round and does no damage. Corp guards, enforcers and drones are never shaken.",
      offer: "{op} knows where a building is weakest. Break one plate and the floor cracks the way open to the next.",
      feed: ["A crack runs through the floor from {enemy}’s broken plate to {to} and exposes it.", "One of the group goes down, and {enemy} flinches back."] },
    rules: 'Payload (Demolitions 10): once per round each, removing a plate exposes another enemy with a plate in the same group; a defeat shakes another enemy in that group who can flee. Recipients are automatic. Neither effect deals damage. Each branch resets at the end of the round.',
    decided: 'A fracture runs along the floor (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'The crack stays on its target', note: 'Faultline is not in the game yet. Today a plate taken off one enemy does nothing to the next, and a defeat shakes no one else.',
        async play(u) { setup(u); await crackA(u); await wait(900); } },
      { id: 'fracture', tag: 'Proposal', name: 'A fracture runs along the floor', note: 'Kade’s shot blows Guard A’s plate off; the camera dips, and a glowing crack races across the floor to Guard B, kicking up dust, and B’s plate starts to flicker: EXPOSED. Then Mara drops Guard C and a violet shock ripples out through the same floor: Guard A trembles, SHAKEN. Physical and readable; about 2.6 s for both halves.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · FAULTLINE'); await crackA(u);
          await F.cam(u, [292, 80], 1.3, 300); const fr = F.fracture(u, P(u, 'g1'), P(u, 'g2'), amber, 480); await fr.done; F.quake(u, 1.5, 180); await exposedB(u);
          await F.cam(u, null, 1, 300); await dropC(u);
          F.wave(u, P(u, 'g3'), violet, 40, 600, 1.6); const fr2 = F.fracture(u, P(u, 'g3'), P(u, 'g1'), violet, 360, { jag: 4, w: 1.2 }); await fr2.done; await shaken(u, 'g1');
          F.fadeOut(fr, 400); F.fadeOut(fr2, 400); await wait(400); bars(svg, false);
        } },
      { id: 'grid', tag: 'Proposal', name: 'The structure rings', note: 'A faint grid of the building’s frame shows under the group. When the plate comes off, the grid lights in rings spreading from Guard A, and B’s plate rattles loose: EXPOSED. A defeat pulses the grid violet and shakes Guard A. It shows the building carrying it, not magic; it costs a busier frame.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · FAULTLINE');
          const g = el('g', { opacity: 0.25 }, u.fx0), lines = [];
          for (let x = 226; x <= 338; x += 14) lines.push([el('line', { x1: x, y1: 30, x2: x, y2: 134, stroke: '#8b93a3', 'stroke-width': 0.6 }, g), x, 82]);
          for (let y = 30; y <= 134; y += 13) lines.push([el('line', { x1: 226, y1: y, x2: 338, y2: y, stroke: '#8b93a3', 'stroke-width': 0.6 }, g), 282, y]);
          const ringOut = (from, col, ms = 600) => tween(ms, (t) => { const r = 130 * t; for (const [l, x, y] of lines) { const d = Math.abs(Math.hypot(x - from[0], y - from[1]) - r); const on = Math.max(0, 1 - d / 16); l.setAttribute('stroke', on > 0.2 ? col : '#8b93a3'); l.setAttribute('stroke-width', 0.6 + on * 1.4); } g.setAttribute('opacity', 0.25 + 0.6 * Math.sin(t * Math.PI)); }).then(() => { for (const [l] of lines) { l.setAttribute('stroke', '#8b93a3'); l.setAttribute('stroke-width', 0.6); } g.setAttribute('opacity', 0.25); });
          await crackA(u); const r1 = ringOut(P(u, 'g1'), amber); await wait(250);
          const o = u.pB.g, b = P(u, 'g2'); await tween(320, (t) => o.setAttribute('transform', `translate(${b[0]} ${b[1]}) rotate(${Math.sin(t * 60) * 8 * (1 - t)})`)); await r1; await exposedB(u);
          await dropC(u); await ringOut(P(u, 'g3'), violet, 520); await shaken(u, 'g1'); bars(svg, false);
        } },
      { id: 'rebar', tag: 'Proposal · new', name: 'Steel sings', note: 'A single wave of light travels along the steel between Guard A and Guard B, a fast sine that grows as it goes. When it arrives B’s plate buzzes and one half pops loose with a few shards: EXPOSED. A defeat sends a deeper, slower violet wave. Focused on the two enemies involved and quick (about 1.9 s), but less about the floor.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · FAULTLINE'); await crackA(u);
          const sine = (a, b, col, ms, amp, freq) => { const path = el('path', { fill: 'none', stroke: col, 'stroke-width': 1.4 }, F.glow(u)); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
            return tween(ms, (t) => { let d = ''; const end = L * t; for (let s = 0; s <= end; s += 2) { const w = Math.sin(s / freq - t * 20) * amp * (s / L + 0.3); d += (s ? 'L' : 'M') + (a[0] + ux * s - uy * w).toFixed(1) + ' ' + (a[1] + uy * s + ux * w).toFixed(1); } path.setAttribute('d', d); }).then(() => F.fadeOut(path, 220)); };
          await sine(P(u, 'g1'), P(u, 'g2'), amber, 520, 5, 3);
          const b = P(u, 'g2'); await tween(260, (t) => u.pB.g.setAttribute('transform', `translate(${b[0] + Math.sin(t * 80) * 1.5} ${b[1]})`)); F.shards(u, [b[0], b[1] - 10], ice, P(u, 'g1'), 5); await exposedB(u);
          await dropC(u); await sine(P(u, 'g3'), P(u, 'g1'), violet, 460, 7, 6); await shaken(u, 'g1'); bars(svg, false);
        } },
    ],
  });
})();
