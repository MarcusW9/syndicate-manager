// The bow's ordinary shot (2026-12-07). Picture only. An ordinary action, so it stays quick (owner, 2026-11-20): no bars, no title.
// Kade carries the bow (a cyan string); Guard C is the target. Lore: the string lights as it's drawn, nothing bangs, the arrow
// unravels to lint after the hit (WORLD.md, Weapons and drones).
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, bolt, el, fade, ease, bow, fly, lint, ang, place, arrow } = Kit;
  const S = 'K', T = 'g3', COL = '#3de8d8';
  const hit = (u, at, n = 7) => { dmg(u, T, n); float(u, at, '−' + n, '#ffb0b8'); shake(u, T, 220); };
  Kit.ability({
    id: 'bowshot', name: 'Bow shot',
    added: '2026-12-07', inGame: true, chosen: ['draw'],
    rules: "A folding bow's ordinary attack: rolled on Marksmanship, damage 4. Today the stage draws it as a gun's tracer.",
    decided: 'Draw, loose, lint (owner, 2026-12-07). Built: core/fightmap.js bowLook (r.arrow: the bow\'s glow), ui/fightstage.js arrowShot (bowAt, flyArrow, lint); MS.arrow, the hit at 0.84 of it; no flash on the hit. A Stringer\'s First arrow draws the same, with First arrow over them.',
    variants: [
      { id: 'now', tag: 'Now', name: 'A gun’s tracer', note: 'What the stage draws today for any shot: a short bright streak and a spark. Reads as a gun, with a muzzle flash it shouldn’t have.',
        async play(u) { const a = P(u, S), b = P(u, T); sparks(u, a, '#fff3b0', 5, 6, 200); await bolt(u, a, b, '#fff3b0', 240, 1.6); sparks(u, b, '#fff3b0', 6, 8); hit(u, b); await wait(600); } },
      { id: 'draw', tag: 'Proposal', name: 'Draw, loose, lint', note: 'The string lights as Kade draws (the tell a shot is coming), the arrow flies flat with a faint streak in the string’s colour, a quiet thunk with no flash, and the arrow stands in the target a moment before it unravels into lint. About 250 ms longer than a gun shot; the lint plays under the next action.',
        async play(u) { const a = P(u, S), b = P(u, T); const bw = bow(u, S, b, COL); await tween(320, (t) => bw.draw(t), ease.out); bw.draw(0); ring(u, a, COL, 12, 260, 1); const g = await fly(u, a, b, 260, { col: COL, streak: COL, e: ease.in }); place(g, [b[0] - 4, b[1] + 2], ang(a, b)); ring(u, b, '#fff', 12, 260, 1.2); hit(u, b); await wait(380); fade(g, 300); lint(u, b); await wait(300); fade(bw, 300); await wait(700); } },
      { id: 'arc', tag: 'Proposal', name: 'Long arc over cover', note: 'The arrow climbs over the cover and drops onto the target: the bow’s long range made visible. Slowest of the three (about 600 ms) and reads more like a lob than a precise shot; good for a long-range archer, odd up close.',
        async play(u) { const a = P(u, S), b = P(u, T); const bw = bow(u, S, [b[0], b[1] - 60], COL); await tween(260, (t) => bw.draw(t), ease.out); bw.draw(0); const g = await fly(u, a, b, 560, { col: COL, arc: 0.32, streak: '#9fe9e2', e: ease.io }); sparks(u, b, '#cfd6e0', 5, 6, 260); hit(u, b); await wait(260); fade(g, 250); lint(u, b, 9); await wait(300); fade(bw, 300); await wait(700); } },
      { id: 'needle', tag: 'Proposal', name: 'Silent needle', note: 'No draw shown: one fast pale needle of light in the string’s colour, a single thin ring at the hit and a puff of lint. As quick as a gun shot (about 240 ms), so a fight with several archers stays brisk; the draw-lit tell is lost.',
        async play(u) { const a = P(u, S), b = P(u, T); const l = el('line', { x1: a[0], y1: a[1], x2: a[0], y2: a[1], stroke: COL, 'stroke-width': 1.2, 'stroke-linecap': 'round', style: `filter:drop-shadow(0 0 3px ${COL})` }, u.fx); await tween(220, (e) => { const h = Kit.lerp(a, b, e), t = Kit.lerp(a, b, Math.max(0, e - 0.5)); l.setAttribute('x1', t[0]); l.setAttribute('y1', t[1]); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); }, ease.in); fade(l, 200); ring(u, b, COL, 11, 260, 1); hit(u, b); lint(u, b, 8, 900); await wait(900); } },
    ],
  });
})();
