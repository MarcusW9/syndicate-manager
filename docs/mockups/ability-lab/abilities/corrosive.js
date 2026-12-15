// Corrosive. Picture only. Vex (V) hits g2, which is already burning; g2 is exposed, and g3, the next armoured one in its group, is exposed too.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, fade, bolt, el, ease, plate } = Kit;
  const ACID = '#c8e63a', DEEP = '#6f8a12';
  const FIRE = '#ff9a3c';
  const lit = (u, id) => { const p = P(u, id); el('circle', { cx: p[0] - 9, cy: p[1] - 15, r: 2.6, fill: FIRE }, u.fx); };
  const open = async (u) => { lit(u, 'g2'); await wait(300); const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, ACID, 170, 2); sparks(u, t, ACID, 6, 10); shake(u, 'g2', 200); dmg(u, 'g2', 8); float(u, t, '−8'); return t; };
  const ARM = '#9fb0c8';
  const plates = (u) => ({ g2: plate(u, 'g2', ARM), g3: plate(u, 'g3', ARM) });
  const tagExposed = (u, id) => { const p = P(u, id); const t = Kit.label(u, [p[0], p[1] - 22], 'EXPOSED', ACID); setTimeout(() => t.remove(), 1500); };
  Kit.ability({
    id: 'corrosive', name: 'Corrosive Rounds', added: '2026-12-14', inGame: true, chosen: ['melt'], decided: 'Melting plate (owner, 2026-12-14). Built in fightstage.js (the melt step).',
    rules: 'A hit on an enemy that already carries a status exposes it and the next armoured enemy in its group: the next hit each takes ignores its armour plate and deals 20 HP extra.',
    variants: [
      { id: 'now', tag: 'Now', name: 'The exposed marker', note: 'What the stage draws today for any exposed enemy: a status ring and a short tag. Says it is exposed but not why or how it opened.',
        async play(u) { plates(u); await wait(300); const t = await open(u); ring(u, t, ACID, 16, 400); tagExposed(u, 'g2'); await wait(300); const t3 = P(u, 'g3'); ring(u, t3, ACID, 16, 400); tagExposed(u, 'g3'); await wait(900); } },
      { id: 'eat', tag: 'Proposal', name: 'Eaten plate', note: 'The two enemies wear their armour plates (the grey arcs). Acid-green bubbles fizz up over the target as the round lands, and its plate blisters and dissolves into a thin broken outline. The same happens a beat later on the next armoured body. About 1.6s; the broken outline stays until the exposed hit uses it up.',
        async play(u) { const pl = plates(u); await wait(300); const t = await open(u);
          const fizz = (at) => { for (let i = 0; i < 9; i++) { const b = el('circle', { cx: at[0] + (i - 4) * 3, cy: at[1] + 4, r: 1.2 + (i % 3) * 0.7, fill: 'none', stroke: ACID, 'stroke-width': 1 }, u.fx); tween(700 + i * 40, (e) => { b.setAttribute('cy', at[1] + 4 - e * 20); b.style.opacity = 1 - e; }, ease.out).then(() => b.remove()); } };
          const eat = async (id) => { fizz(P(u, id)); const g = pl[id]; await tween(600, (e) => { for (const a of [g.top, g.bot]) { a.setAttribute('stroke', e < 0.3 ? ACID : ARM); a.setAttribute('stroke-dasharray', `${6 * (1 - e) + 0.5} ${e * 4}`); a.style.opacity = 1 - 0.5 * e; } }); tagExposed(u, id); };
          await eat('g2'); await wait(150); await eat('g3'); await wait(900); } },
      { id: 'melt', tag: 'Proposal', name: 'Melting plate', note: 'The plate turns acid-green where it is hit and runs: thick drops slide down off the bottom arc and fall, and the top arc sags and thins until only a stub is left. Slower and more physical than the fizz, reads clearly as "the armour is being eaten". About 2s.',
        async play(u) { const pl = plates(u); await wait(300); await open(u);
          const melt = async (id) => { const p = P(u, id), g = pl[id]; g.top.setAttribute('stroke', ACID); g.bot.setAttribute('stroke', ACID);
            for (let k = 0; k < 4; k++) { const x = p[0] - 8 + k * 5.3; const dr = el('ellipse', { cx: x, cy: p[1] + 9, rx: 1.3, ry: 2, fill: ACID }, u.fx); tween(700 + k * 90, (e) => { dr.setAttribute('cy', p[1] + 9 + e * 16); dr.setAttribute('ry', 2 + e * 1.6); dr.style.opacity = 1 - e * 0.8; }, (q) => q * q).then(() => dr.remove()); }
            await tween(800, (e) => { g.top.setAttribute('transform', `translate(0 ${e * 3}) scale(1 ${1 - 0.5 * e})`); g.top.style.opacity = 1 - 0.6 * e; g.bot.style.opacity = 1 - 0.85 * e; g.top.setAttribute('stroke', e > 0.6 ? DEEP : ACID); }); tagExposed(u, id); };
          await melt('g2'); await melt('g3'); await wait(800); } },
      { id: 'pit', tag: 'Proposal', name: 'Pitted shell', note: 'Dark pits pop open along the plate one after another, each with a puff of acid, until the plate cracks into pieces that drop away, leaving the enemy bare. Crunchier and more "armour breaking", and it lines up with the crack look armour already has. About 1.8s.',
        async play(u) { const pl = plates(u); await wait(300); await open(u);
          const pit = async (id) => { const p = P(u, id), g = pl[id]; const spots = [[-9, -6], [-3, -11], [5, -10], [10, -3], [8, 7], [-6, 9]];
            for (const [dx, dy] of spots) { el('circle', { cx: p[0] + dx, cy: p[1] + dy, r: 1.6, fill: '#1a1f0a', stroke: ACID, 'stroke-width': 0.8 }, u.fx); sparks(u, [p[0] + dx, p[1] + dy], ACID, 3, 4, 260); await wait(70); }
            const shards = [g.top, g.bot]; shards.forEach((a, i) => tween(520, (e) => { a.setAttribute('transform', `translate(${(i ? 4 : -4) * e} ${e * 14}) rotate(${(i ? 18 : -18) * e})`); a.style.opacity = 1 - e; })); await wait(520); tagExposed(u, id); };
          await pit('g2'); await wait(120); await pit('g3'); await wait(800); } },
      { id: 'smoke', tag: 'Proposal', name: 'Smoking holes', note: 'Quieter: the plate stays on but goes dull and blotchy green, and thin wisps of acrid smoke curl up from three holes in it and keep curling, so an exposed enemy is easy to spot for the rest of the round. The plate only drops when the next hit lands. Cheapest to stage; it doubles as the exposed resting look. About 1.5s, then it idles.',
        async play(u) { const pl = plates(u); await wait(300); await open(u);
          const smoke = (id) => { const p = P(u, id), g = pl[id]; for (const a of [g.top, g.bot]) { a.setAttribute('stroke', DEEP); a.setAttribute('stroke-dasharray', '5 1.5 2 1.5'); } tagExposed(u, id);
            for (let h = 0; h < 3; h++) for (let r = 0; r < 3; r++) setTimeout(() => { const x = p[0] - 7 + h * 7; const w = el('path', { d: `M${x} ${p[1] - 9}q3 -5 0 -9q-3 -4 0 -8`, fill: 'none', stroke: '#b8c88a', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.6 }, u.fx); tween(700, (e) => { w.setAttribute('transform', `translate(0 ${-e * 8})`); w.style.opacity = 0.6 * (1 - e); }).then(() => w.remove()); }, h * 120 + r * 420); };
          smoke('g2'); await wait(300); smoke('g3'); await wait(1600); } },
      { id: 'drip', tag: 'Proposal', name: 'Acid runs to the next', note: 'The round leaves a glistening acid splash on the target; a thin acid thread then runs along the ground to the next armoured body in its group and splashes there too. Shows the second body being exposed as something that travelled, so players see why it was picked. About 2s; needs the stage to draw a short ground line between group members.',
        async play(u) { plates(u); await wait(300); const t = await open(u); const splash = (at) => { sparks(u, at, ACID, 8, 11); ring(u, at, ACID, 14, 380); const s2 = el('ellipse', { cx: at[0], cy: at[1] + 8, rx: 9, ry: 3, fill: ACID, opacity: 0.55 }, u.fx); tween(1200, (e) => { s2.style.opacity = 0.55 * (1 - e); }).then(() => s2.remove()); };
          splash(t); tagExposed(u, 'g2'); await wait(250); const b = P(u, 'g3'); await Kit.grow(u, [t[0], t[1] + 8], [b[0], b[1] + 8], 520, { stroke: ACID, 'stroke-width': 2.4, 'stroke-dasharray': '3 3', opacity: 0.8 }, ease.out).then((l) => Kit.fade(l, 500)); splash(b); tagExposed(u, 'g3'); await wait(900); } },
    ],
  });
})();
