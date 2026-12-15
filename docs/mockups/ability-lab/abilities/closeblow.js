// Close blow (the stat line's slice 2, 2026-12-01). Picture only. Helpers: see kit.js.
// The same three beats on every card: R1 Kade (bare hands) closes in on the guards; R2 Kade strikes Guard C; then Guard B fires at Kade,
// misses, and Kade's Counter strikes Guard B. Units: crew K Kade, M Mara, J Joss, V Vex; foes g1..g4.
(function () {
  const { wait, tween, lerp, P, ring, sparks, float, shake, dmg, bars, ease, el, fade, glow, bolt, label, moveTo, focus } = Kit;
  const STAND = [214, 138]; // where a close fighter would stand, beside the guards' group (proposal A's staging)
  const caption = (u, text) => { u.cap?.remove(); const t = label(u, [180, 222], text, '#9fb3c8'); t.style.fontSize = '8px'; u.cap = t; }; // one line at a time, replaced by the next
  const hit = (u, id, n, color = '#ff8a98') => { dmg(u, id, n); float(u, P(u, id), '−' + n, color); };
  // A miss from a guard: a red tracer that ends beside its target.
  const miss = async (u, from, to) => { const p = P(u, to); const off = [p[0] - 14, p[1] - 12]; await bolt(u, P(u, from), off, '#ff6b7f', 240); const c = el('circle', { cx: off[0], cy: off[1], r: 3, fill: '#ffb3bd' }, u.fx); fade(c, 260); };
  // A knuckle burst: four thick short strokes and a hard ring, the blow's mark instead of a muzzle flash.
  const knuckles = (u, at, color = '#fff', big = false) => {
    const L = big ? 13 : 9;
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 4 + (Math.PI / 2) * i + 0.2;
      const l = el('line', { stroke: color, 'stroke-width': big ? 3.2 : 2.4, 'stroke-linecap': 'square' }, u.fx);
      tween(260, (e) => { const r0 = 6 + e * 3, r1 = 6 + L * (0.4 + e * 0.6); l.setAttribute('x1', at[0] + Math.cos(a) * r0); l.setAttribute('y1', at[1] + Math.sin(a) * r0); l.setAttribute('x2', at[0] + Math.cos(a) * r1); l.setAttribute('y2', at[1] + Math.sin(a) * r1); l.style.opacity = 1 - e * e; }, ease.out).then(() => l.remove());
    }
    ring(u, at, color, big ? 22 : 16, 300, big ? 2.6 : 2);
  };
  // Proposal B: the "in close" link, a dashed line from the runner's cover to the group it is in among, kept on the map.
  const tether = (u, from, to) => el('line', { x1: from[0], y1: from[1], x2: to[0], y2: to[1], stroke: '#3de8d8', 'stroke-width': 1, 'stroke-dasharray': '2 4', opacity: 0.55 }, u.fx0);
  const ghost = async (u, a, b, ms) => { const g = el('circle', { r: 9, fill: 'rgba(61,232,216,.22)', stroke: '#3de8d8', 'stroke-width': 1.2 }, u.fx); await tween(ms, (t) => { const p = lerp(a, b, t); g.setAttribute('cx', p[0]); g.setAttribute('cy', p[1]); }, ease.in); fade(g, 200); };

  Kit.ability({
    id: 'closeblow', name: 'Close blow',
    added: '2026-12-01', inGame: true, chosen: ['step'],
    decided: 'Step in and swing (owner, 2026-12-01). Built: core/fightmap.js layoutFight stands a runner in close beside their group; fightstage.js lunge() and counterBlow() (sidestep, dash, the hit-stop, COUNTER), knuckles() for the burst.',
    rules: 'A bare-handed runner (Close combat above Shooting) spends a round closing in on an enemy group (no roll), then strikes anyone of that group on Close combat, ignoring cover, Strength adding HP. The Counter (Agility): when a shot misses its carrier, they close on the shooter and strike, once a fight.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Drawn as a shot', note: 'Closing in is not drawn (a log line only). The blow is the gunshot tracer from cover. The Counter borrows the slash special: letterbox bars, ghost dash, a small cut.',
        async play(u, svg) {
          caption(u, 'R1 · Kade closes in (nothing drawn)'); await wait(900);
          caption(u, 'R2 · Kade strikes Guard C'); await bolt(u, P(u, 'K'), P(u, 'g3'), '#3de8d8', 240); ring(u, P(u, 'g3'), '#fff', 12, 260); hit(u, 'g3', 13); shake(u, 'g3', 240); await wait(800);
          caption(u, 'Guard B fires and misses: Counter'); await miss(u, 'g2', 'K'); await wait(200);
          bars(svg, true, 'KADE · STRIKE'); await wait(700);
          const a = P(u, 'K'), b = P(u, 'g2');
          for (let k = 1; k <= 3; k++) { const at = lerp(a, b, k / 3.4); const g = el('circle', { cx: at[0], cy: at[1], r: 6.5, fill: 'rgba(61,232,216,.18)', stroke: '#3de8d8' }, u.fx); fade(g, 380); await wait(60); }
          await wait(120); sparks(u, b, '#fff', 4, 6); hit(u, 'g2', 16); await wait(700); bars(svg, false); await wait(300);
        } },
      { id: 'step', tag: 'Proposal', name: 'Step in and swing', note: 'The token really moves: closing in walks Kade out of cover to a spot beside the guards, where they stay. Each blow is a quick lunge and back with a knuckle burst (about 0.4s, as quick as a shot). The Counter sidesteps the miss, dashes to the shooter, freezes a beat on the hit. Costs: the layout needs a stand-off spot by each enemy group (core/fightmap.js), and the token is drawn out of the cover the rules still give it.',
        async play(u, svg) {
          const k = u.tok.K;
          caption(u, 'R1 · Kade closes in'); for (let i = 0; i < 4; i++) { const at = lerp(P(u, 'K'), STAND, i / 4); const d = el('circle', { cx: at[0], cy: at[1] + 8, r: 2, fill: '#9fb3c8' }, u.fx0); fade(d, 700); }
          await moveTo(k, STAND, 600); const tag = label(u, [STAND[0], STAND[1] + 24], 'IN CLOSE', '#3de8d8'); tag.style.fontSize = '6px'; await wait(500);
          caption(u, 'R2 · Kade strikes Guard C'); const home = P(u, 'K'); await moveTo(k, lerp(home, P(u, 'g3'), 0.6), 90, ease.in); knuckles(u, P(u, 'g3')); hit(u, 'g3', 13); shake(u, 'g3', 240); await moveTo(k, home, 160); await wait(700);
          caption(u, 'Guard B fires and misses: Counter'); const side = [home[0] + 6, home[1] + 8]; const shot = miss(u, 'g2', 'K'); await wait(120); await moveTo(k, side, 90); await shot;
          await moveTo(k, lerp(side, P(u, 'g2'), 0.75), 160, ease.in);
          focus(u, ['K', 'g2']); const flash = el('rect', { x: 0, y: 0, width: 360, height: 230, fill: '#fff', opacity: 0.25 }, u.fx); await wait(130); flash.remove();
          knuckles(u, P(u, 'g2'), '#f2d541', true); hit(u, 'g2', 16, '#f2d541'); float(u, [P(u, 'g2')[0], P(u, 'g2')[1] - 10], 'COUNTER', '#f2d541'); shake(u, 'g2', 300); await wait(450);
          focus(u, null); await moveTo(k, home, 260); await wait(500); tag.remove();
        } },
      { id: 'tether', tag: 'Proposal', name: 'Stay in cover, the blow travels', note: 'Tokens stay where the rules put them (in cover), as the slash does. Closing in draws a chevron run that settles into a dashed link to the guards, kept while Kade is in close. A blow is one ghost along the link and a knuckle burst: no tracer, so it reads as a punch, not a shot (about 0.35s). The Counter gets a beat: the map dims, a COUNTER tag, the ghost, a bigger amber burst. Costs: nothing new in the staging (r.close names the group); the link is one more line on a busy map.',
        async play(u, svg) {
          caption(u, 'R1 · Kade closes in'); const a = P(u, 'K'), grp = lerp(P(u, 'g3'), P(u, 'g4'), 0.5);
          for (let i = 0; i < 5; i++) { const at = lerp(a, grp, 0.15 + i * 0.16); const c = label(u, [at[0], at[1] + 3], '›', '#3de8d8'); c.style.fontSize = '11px'; fade(c, 600); await wait(80); }
          const link = tether(u, a, grp); glow(u, 'K', '#3de8d8', 500); await wait(700);
          caption(u, 'R2 · Kade strikes Guard C'); await ghost(u, a, P(u, 'g3'), 150); knuckles(u, P(u, 'g3')); hit(u, 'g3', 13); shake(u, 'g3', 240); await wait(800);
          caption(u, 'Guard B fires and misses: Counter'); await miss(u, 'g2', 'K');
          focus(u, ['K', 'g2']); const t = label(u, [a[0], a[1] - 18], 'COUNTER', '#f2d541'); t.style.fontSize = '8px'; glow(u, 'K', '#f2d541', 500); await wait(450);
          await ghost(u, a, P(u, 'g2'), 170); knuckles(u, P(u, 'g2'), '#f2d541', true); hit(u, 'g2', 16, '#f2d541'); shake(u, 'g2', 300); await wait(500);
          focus(u, null); t.remove(); link.setAttribute('x2', P(u, 'g2')[0]); link.setAttribute('y2', P(u, 'g2')[1]); await wait(600); link.remove();
        } },
    ],
  });
})();
