// Capacitor Rounds: unbuilt proposal. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp } = Kit;
  const blue = '#7fe9ff', gold = '#ffd27a';
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); }
  async function kadeHit(u) { await F.shoot(u, 'K', 'g2'); await F.impact(u, 'g2', { from: 'K', hp: 10 }); }
  async function maraHit(u) { await F.shoot(u, 'M', 'g2'); await F.impact(u, 'g2', { from: 'M', hp: 10 }); }
  async function discharge(u, o = {}) { const p = P(u, 'g2'); F.flash(u, '#b6f4ff', 0.25); F.wave(u, p, blue, 30, 420, 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; F.zap(u, p, [p[0] + Math.cos(a) * 24, p[1] + Math.sin(a) * 24], blue, 240, 1.2); } await F.impact(u, 'g2', { from: 'M', hp: 6, col: blue, numCol: '#b6f4ff', text: '−6 THROUGH ARMOUR', big: o.big }); }
  // Two round pips under a spark: how long it lasts.
  function pips(u, id, n = 2) { const p = P(u, id); const g = el('g', {}, F.glow(u)); for (let i = 0; i < n; i++) el('rect', { x: p[0] - 7 + i * 8, y: p[1] + 20, width: 6, height: 3, fill: blue }, g); return g; }

  Kit.ability({
    id: 'capacitor', name: 'Capacitor Rounds', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['coil'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Payload", needs: "not set yet", word: "Spark",
      desc: "Once per round, their hits and armour cracks leave a spark in the target. The next time another runner hits it or cracks its armour, the spark goes off for 6 HP, straight through its armour; a shot from overwatch sets it off too. A spark lasts until the end of the next round. Hitting a sparked enemy again does not add to the spark or make it last longer.",
      offer: "{op} could leave a spark in a target for the rest of the crew to set off.",
      feed: ["{who}’s hit leaves a spark in {target}.", "{who}’s hit sets off the spark in {target}."] },
    rules: 'Payload: once per round per carrier, a hit or armour-only crack on an unsparked survivor sparks them (owner, 2026-12-13: “spark”, not “charge”, which is the Sapper’s breaching charge). Another runner’s next hit or armour-only crack sets it off for 6 HP through armour. The spark expires at the end of the next round; it does not stack or refresh. Overwatch can set it off.',
    decided: 'Wind-up coil (owner, 2026-12-13). The word is “spark”, not “charge” (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Two ordinary attacks', note: 'Without this unbuilt payload, Kade hits Guard B and Mara’s later hit deals its ordinary damage. No spark, no extra damage.',
        async play(u) { setup(u); await kadeHit(u); await wait(400); await maraHit(u); await wait(500); } },
      { id: 'bracket', tag: 'Proposal', name: 'Captured spark', note: 'Kade’s hit leaves a crackling ring on Guard B, sparks running round it, with two pips for the rounds it lasts. Mara’s hit collapses the ring inward, then it bursts outward in arcs with a blue flash: −6 THROUGH ARMOUR. The second number is the spark, not a shot. About 0.5 s on the discharge.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · CAPACITOR ROUNDS'); await kadeHit(u);
          const p = P(u, 'g2'); const g = el('g', { transform: `translate(${p[0]} ${p[1]})` }, F.glow(u)); const rng = el('circle', { r: 16, fill: 'none', stroke: blue, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }, g);
          const pp = pips(u, 'g2'); F.callout(u, [p[0], p[1] - 24], 'SPARKED', blue, { hold: 700 });
          let on = true; (async () => { while (on) { const a = F.rnd(0, Math.PI * 2); F.zap(u, [p[0] + Math.cos(a) * 16, p[1] + Math.sin(a) * 16], [p[0] + Math.cos(a + 0.7) * 16, p[1] + Math.sin(a + 0.7) * 16], blue, 120, 1); await wait(110); } })();
          await tween(900, (t) => rng.setAttribute('transform', `rotate(${t * 180})`));
          bars(svg, true, 'MARA'); await F.shoot(u, 'M', 'g2'); await F.impact(u, 'g2', { from: 'M', hp: 10 });
          on = false; await tween(160, (t) => rng.setAttribute('r', 16 - 12 * t), ease.in); g.remove(); pp.remove(); await discharge(u);
          await wait(600); bars(svg, false);
        } },
      { id: 'handoff', tag: 'Proposal', name: 'Signal handoff', note: 'The spark shows whose it is: an orb hangs over Guard B on a dashed line back to Kade. When Mara hits, packets race down Kade’s line, the orb drops into B and goes off. It explains why another runner’s hit matters; the extra line costs a little clutter until it fires.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · CAPACITOR ROUNDS'); await kadeHit(u);
          const p = P(u, 'g2'), o = [p[0], p[1] - 22]; const orb = el('circle', { cx: o[0], cy: o[1], r: 4, fill: '#e8fdff', stroke: blue, 'stroke-width': 1.5 }, F.glow(u));
          const pulse = tween(1300, (t) => orb.setAttribute('r', 4 + Math.sin(t * 20) * 0.8));
          const l = F.link(u, P(u, 'K'), o, blue, 320, { w: 0.9, dash: '3 3' }); await l.done; F.callout(u, [lerp(P(u, 'K'), o, 0.5)[0], lerp(P(u, 'K'), o, 0.5)[1] - 6], "KADE'S SPARK", blue, { hold: 700, size: 7.5 });
          await pulse; bars(svg, true, 'MARA'); await maraHit(u);
          await F.packets(u, P(u, 'K'), o, blue, 3, 360); F.fadeOut(l, 200);
          await tween(140, (t) => orb.setAttribute('cy', o[1] + 22 * t), ease.in); orb.remove(); await discharge(u);
          await wait(600); bars(svg, false);
        } },
      { id: 'coil', tag: 'Proposal · new', name: 'Wind-up coil', note: 'Kade’s hit winds a glowing coil round Guard B, tightening; it hums (a slow pulse) while it waits. Mara’s hit lets it go: the coil unwinds in arcs, a shockwave and a jolt of the map, −6 THROUGH ARMOUR. The biggest payoff of the three (about 0.7 s), for a payload that is a team move.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · CAPACITOR ROUNDS'); await kadeHit(u);
          const p = P(u, 'g2'); let d = ''; for (let s = 0; s <= 1; s += 0.01) { const a = s * Math.PI * 8, r = 20 - 8 * s; d += (s ? 'L' : 'M') + (p[0] + Math.cos(a) * r).toFixed(1) + ' ' + (p[1] + Math.sin(a) * r * 0.6).toFixed(1); }
          const coil = el('path', { d, fill: 'none', stroke: blue, 'stroke-width': 1.2, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, F.glow(u));
          await tween(520, (t) => coil.setAttribute('stroke-dashoffset', 1 - t), ease.out); F.callout(u, [p[0], p[1] - 26], 'SPARKED', blue, { hold: 600 });
          await tween(700, (t) => coil.style.opacity = 0.6 + 0.4 * Math.sin(t * 14));
          bars(svg, true, 'MARA'); await maraHit(u);
          await tween(200, (t) => coil.setAttribute('stroke-dashoffset', -t), ease.in); coil.remove();
          F.quake(u, 3, 300); await discharge(u, { big: true }); await wait(600); bars(svg, false);
        } },
    ],
  });
})();
