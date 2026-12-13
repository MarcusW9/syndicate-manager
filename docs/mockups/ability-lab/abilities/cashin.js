// Cash In. Picture only. The crew puts a status on g2 (Vex's shot sets it burning); Kade, who carries Cash In, takes the free shot.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, bars, grow, fade, glow, bolt, el, ease } = Kit;
  const setup = async (u) => { const t = P(u, 'g2'); await bolt(u, P(u, 'V'), t, '#ff9a3c', 200); ring(u, t, '#ff9a3c', 16, 420); float(u, t, 'BURNING', '#ff9a3c'); dmg(u, 'g2', 4); await wait(350); return t; };
  Kit.ability({
    id: 'cashin', name: 'Cash In',
    rules: 'Twice a fight, when anyone on the crew puts a status on an enemy, the carrier takes a free shot at it, hitting 10 HP harder for each status it carries (up to 30).',
    variants: [
      { id: 'now', tag: 'Now', name: 'A plain extra shot', note: 'Not drawn yet: the carrier fires an ordinary bolt a beat after the status lands, with a normal damage number. Free, but nothing says why it happened.',
        async play(u) { const t = await setup(u); await bolt(u, P(u, 'K'), t, '#ffd84a', 200); sparks(u, t, '#fff', 4, 6); dmg(u, 'g2', 12); float(u, t, '−12'); await wait(600); } },
      { id: 'cash', tag: 'Proposal', name: 'Pay-out', note: 'The carrier flashes with a gold ring the instant the status lands (the "trigger"), the shot goes out as a gold bolt, and each status on the body pays a coin that pops off it with "+10". Damage is the sum. Costs about a second and a half; the coins make the stacking readable.',
        async play(u) { const t = await setup(u); glow(u, 'K', '#ffd84a', 500); ring(u, P(u, 'K'), '#ffd84a', 20, 380); await wait(300); await bolt(u, P(u, 'K'), t, '#ffd84a', 180, 2); sparks(u, t, '#ffd84a', 8, 12); shake(u, 'g2', 240);
          for (let i = 0; i < 2; i++) { const c = el('circle', { cx: t[0], cy: t[1], r: 4, fill: '#ffd84a', stroke: '#8a6a00' }, u.fx); tween(600, (e) => { c.setAttribute('cx', t[0] + (i ? 14 : -14) * e); c.setAttribute('cy', t[1] - 8 - 22 * e); c.style.opacity = 1 - e * 0.6; }, ease.out).then(() => c.remove()); float(u, [t[0] + (i ? 20 : -20), t[1] - 18 - i * 12], '+10', '#ffd84a'); await wait(180); }
          dmg(u, 'g2', 18); await wait(250); float(u, [t[0], t[1] + 16], '−18'); await wait(700); } },
      { id: 'link', tag: 'Proposal', name: 'Tether snap', note: 'A thin gold line springs between the carrier and the afflicted body the moment the status lands, holds taut for a beat, then snaps into the shot. Shows the "waiting" part: the carrier is tethered to every status on the map. Cheapest on screen (about a second) but needs the stage to draw a tether to each afflicted body.',
        async play(u) { const t = await setup(u); const l = await grow(u, P(u, 'K'), t, 260, { stroke: '#ffd84a', 'stroke-width': 1, opacity: 0.7, 'stroke-dasharray': '3 3' }, ease.out); await wait(300); l.setAttribute('stroke-width', 3); l.setAttribute('stroke-dasharray', ''); l.style.opacity = 1; await wait(120); sparks(u, t, '#fff', 8, 12); ring(u, t, '#ffd84a', 22, 400); shake(u, 'g2', 240); dmg(u, 'g2', 18); float(u, t, '−18'); fade(l, 400); await wait(700); } },
    ],
  });
})();
