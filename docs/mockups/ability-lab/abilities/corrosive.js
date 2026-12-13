// Corrosive. Picture only. Vex (V) hits g2, which is already burning; g2 is exposed, and g3, the next armoured one in its group, is exposed too.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, fade, bolt, el, ease, plate } = Kit;
  const ACID = '#c8e63a', DEEP = '#6f8a12';
  const FIRE = '#ff9a3c';
  const lit = (u, id) => { const p = P(u, id); el('circle', { cx: p[0] - 9, cy: p[1] - 15, r: 2.6, fill: FIRE }, u.fx); };
  const open = async (u) => { lit(u, 'g2'); await wait(300); const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, ACID, 170, 2); sparks(u, t, ACID, 6, 10); shake(u, 'g2', 200); dmg(u, 'g2', 8); float(u, t, '−8'); return t; };
  const tagExposed = (u, id) => { const p = P(u, id); const t = Kit.label(u, [p[0], p[1] - 22], 'EXPOSED', ACID); setTimeout(() => t.remove(), 1500); };
  Kit.ability({
    id: 'corrosive', name: 'Corrosive Rounds',
    rules: 'A hit on an enemy that already carries a status exposes it and the next armoured enemy in its group: the next hit each takes ignores its armour plate and deals 20 HP extra.',
    variants: [
      { id: 'now', tag: 'Now', name: 'The exposed marker', note: 'What the stage draws today for any exposed enemy: a status ring and a short tag. Says it is exposed but not why or how it opened.',
        async play(u) { const t = await open(u); ring(u, t, ACID, 16, 400); tagExposed(u, 'g2'); await wait(300); const t3 = P(u, 'g3'); ring(u, t3, ACID, 16, 400); tagExposed(u, 'g3'); await wait(900); } },
      { id: 'eat', tag: 'Proposal', name: 'Eaten plate', note: 'Acid-green bubbles fizz up over the target as the round lands, and its armour ring blisters and dissolves in flakes, leaving a thin broken outline. The same happens a beat later on the next armoured body. Reads as "the armour is gone"; about 1.6s; the broken outline stays until the exposed hit uses it up.',
        async play(u) { const t = await open(u);
          const fizz = (at) => { for (let i = 0; i < 9; i++) { const b = el('circle', { cx: at[0] + (i - 4) * 3, cy: at[1] + 4, r: 1.2 + (i % 3) * 0.7, fill: 'none', stroke: ACID, 'stroke-width': 1 }, u.fx); tween(700 + i * 40, (e) => { b.setAttribute('cy', at[1] + 4 - e * 20); b.style.opacity = 1 - e; }, ease.out).then(() => b.remove()); } };
          const eat = async (id) => { const at = P(u, id); fizz(at); const r = el('circle', { cx: at[0], cy: at[1], r: 11, fill: 'none', stroke: ACID, 'stroke-width': 2, 'stroke-dasharray': '4 0', style: 'filter:drop-shadow(0 0 3px #c8e63a)' }, u.fx); await tween(600, (e) => { r.setAttribute('stroke-dasharray', `${4 * (1 - e) + 0.01} ${e * 5}`); r.style.opacity = 1 - 0.4 * e; }); tagExposed(u, id); return r; };
          await eat('g2'); await wait(150); await eat('g3'); await wait(900); } },
      { id: 'drip', tag: 'Proposal', name: 'Acid runs to the next', note: 'The round leaves a glistening acid splash on the target; a thin acid thread then runs along the ground to the next armoured body in its group and splashes there too. Shows the second body being exposed as something that travelled, so players see why it was picked. About 2s; needs the stage to draw a short ground line between group members.',
        async play(u) { const t = await open(u); const splash = (at) => { sparks(u, at, ACID, 8, 11); ring(u, at, ACID, 14, 380); const s2 = el('ellipse', { cx: at[0], cy: at[1] + 8, rx: 9, ry: 3, fill: ACID, opacity: 0.55 }, u.fx); tween(1200, (e) => { s2.style.opacity = 0.55 * (1 - e); }).then(() => s2.remove()); };
          splash(t); tagExposed(u, 'g2'); await wait(250); const b = P(u, 'g3'); await Kit.grow(u, [t[0], t[1] + 8], [b[0], b[1] + 8], 520, { stroke: ACID, 'stroke-width': 2.4, 'stroke-dasharray': '3 3', opacity: 0.8 }, ease.out).then((l) => Kit.fade(l, 500)); splash(b); tagExposed(u, 'g3'); await wait(900); } },
    ],
  });
})();
