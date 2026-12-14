// Nunchaku (2026-12-02; drafts/HANDOFF-parallel-2026-12-02.md task 2). Picture only. Helpers: see kit.js.
// The same three beats on every card, Kade already in close beside the guards (a stealth start): a Standard pair strikes Guard C; a Verified
// pair (light down both rods) strikes Guard D; then a swing at Guard C that misses. Units: crew K Kade, M Mara, J Joss, V Vex; foes g1..g4.
(function () {
  const { wait, tween, lerp, arcPt, P, ring, sparks, float, shake, dmg, ease, el, fade, label, moveTo } = Kit;
  const STAND = [214, 138]; // where the game stands a close fighter, beside the guards' group (core/fightmap.js layoutFight)
  const STD = '#c9d3e0'; // a Standard pair: bare steel
  const VER = '#4fd67e'; // a Verified pair: the tier's green (--tier-green), light running down the rods
  const caption = (u, text) => { u.cap?.remove(); const t = label(u, [180, 222], text, '#9fb3c8'); t.style.fontSize = '8px'; u.cap = t; };
  const hit = (u, id, n, color = '#ff8a98') => { dmg(u, id, n); float(u, P(u, id), '−' + n, color); };
  const inClose = async (u) => { await moveTo(u.tok.K, STAND, 1); const t = label(u, [STAND[0], STAND[1] + 24], 'IN CLOSE', '#3de8d8'); t.style.fontSize = '6px'; await wait(400); };
  // Today's knuckle burst (fightstage.js knuckles): four short square strokes and a hard ring.
  const knuckles = (u, at, color = '#fff') => {
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 4 + (Math.PI / 2) * i + 0.2;
      const l = el('line', { stroke: color, 'stroke-width': 2.4, 'stroke-linecap': 'square' }, u.fx);
      tween(260, (e) => { const r0 = 6 + e * 3, r1 = 6 + 9 * (0.4 + e * 0.6); l.setAttribute('x1', at[0] + Math.cos(a) * r0); l.setAttribute('y1', at[1] + Math.sin(a) * r0); l.setAttribute('x2', at[0] + Math.cos(a) * r1); l.setAttribute('y2', at[1] + Math.sin(a) * r1); l.style.opacity = 1 - e * e; }, ease.out).then(() => l.remove());
    }
    ring(u, at, color, 16, 300, 2);
  };
  // A rod's crack: one hard diagonal flash and a tight ring, smaller than a knuckle burst (a rod hits a point, a fist a patch).
  const crack = (u, at, color = '#fff', tilt = 0) => {
    const a = Math.PI / 4 + tilt;
    const l = el('line', { x1: at[0] - Math.cos(a) * 10, y1: at[1] - Math.sin(a) * 10, x2: at[0] + Math.cos(a) * 10, y2: at[1] + Math.sin(a) * 10, stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'square' }, u.fx);
    fade(l, 220); ring(u, at, color, 11, 240, 1.6);
  };
  // One rod: a short bar from a pivot at an angle. With `lit` (a Verified pair) it glows, and each frame leaves a fading streak (the light trail).
  const rod = (u, color, lit) => {
    const halo = lit ? el('line', { stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.35 }, u.fx) : null;
    const bar = el('line', { stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, u.fx);
    let last = null;
    return {
      at(p, ang, len = 11) {
        const q = [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
        for (const x of [bar, halo]) if (x) { x.setAttribute('x1', p[0]); x.setAttribute('y1', p[1]); x.setAttribute('x2', q[0]); x.setAttribute('y2', q[1]); }
        const trail = lit ? 0.55 : 0.18; // a Verified pair's trail is bright and lasts; a Standard pair's is a faint blur
        if (last) { const s = el('line', { x1: last[0], y1: last[1], x2: q[0], y2: q[1], stroke: color, 'stroke-width': lit ? 3 : 1.6, 'stroke-linecap': 'round', opacity: trail }, u.fx0); fade(s, lit ? 520 : 200); }
        last = q;
      },
      gone() { bar.remove(); halo?.remove(); },
    };
  };
  // The whirl: a rod spins round the runner (`turns` turns in `ms`), its trail drawing the circle.
  const whirl = async (u, at, color, lit, ms = 220, turns = 1.25) => {
    const r = rod(u, color, lit); const a0 = -Math.PI / 2;
    await tween(ms, (t) => r.at(at, a0 + t * Math.PI * 2 * turns, 12), ease.io);
    r.gone();
  };
  // The lunge in and back, today's close blow (fightstage.js lunge); `land` runs on contact.
  const lungeAt = async (u, id, land, inMs = 90, backMs = 160) => {
    const k = u.tok.K, home = P(u, 'K');
    await moveTo(k, lerp(home, P(u, id), 0.6), inMs, ease.in); land(); await moveTo(k, home, backMs);
  };

  Kit.ability({
    id: 'nunchaku', name: 'Nunchaku',
    added: '2026-12-02', inGame: true, chosen: ['flurry'],
    decided: 'Spin and flurry (owner, 2026-12-02). Built: data/fightLooks.js CLOSE_WEAPON_LOOKS, core/fightmap.js blowLook (r.blow), ui/fightstage.js flurry() and crack(); a lit pair takes its tier colour.',
    rules: 'A close weapon (¥700, Close combat +1, damage 3): rolls Close combat, ignores cover, Strength adds HP to the hit; a round spent closing in, then the runner stands beside the group and strikes. A Verified pair has light running down both rods. Today it borrows bare hands\' look.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Bare hands\' blow', note: 'What the stage draws today: the close blow (a lunge in and back, a knuckle burst). A nunchaku looks like a fist, a Verified pair like a Standard one, a miss is a lunge with nothing on contact.',
        async play(u) {
          await inClose(u);
          caption(u, 'Standard pair · Kade strikes Guard C'); await lungeAt(u, 'g3', () => { knuckles(u, P(u, 'g3')); hit(u, 'g3', 13); shake(u, 'g3', 240); }); await wait(700);
          caption(u, 'Verified pair · Kade strikes Guard D'); await lungeAt(u, 'g4', () => { knuckles(u, P(u, 'g4')); hit(u, 'g4', 16); shake(u, 'g4', 240); }); await wait(700);
          caption(u, 'Kade swings at Guard C and misses'); await lungeAt(u, 'g3', () => {}); await wait(800);
        } },
      { id: 'flurry', tag: 'Proposal', name: 'Spin and flurry', note: 'The weapon announces itself: the rods whirl once round Kade (their trail draws the circle), then the lunge lands two quick cracks, one number. A Verified pair\'s whirl and strikes leave a green light trail that hangs a moment; a Standard pair\'s is a faint steel blur. A miss whirls, lunges and the rods whip past the guard, no crack. About 0.55s a blow (today\'s is 0.25s): a beat longer than a shot on every close blow. Costs: a new stage function beside lunge(); the trail colour from the item\'s tier, which the runner must carry into the fight (picture only).',
        async play(u) {
          await inClose(u);
          const blow = async (id, color, lit, n, lands = true) => {
            await whirl(u, P(u, 'K'), color, lit);
            const k = u.tok.K, home = P(u, 'K'), tgt = P(u, id), near = lerp(home, tgt, 0.6);
            await moveTo(k, near, 80, ease.in);
            const r = rod(u, color, lit); const base = Math.atan2(tgt[1] - near[1], tgt[0] - near[0]);
            if (lands) {
              await tween(70, (t) => r.at(near, base - 1.1 + t * 1.1, 14)); crack(u, lerp(tgt, near, 0.25), '#fff', -0.5);
              await tween(70, (t) => r.at(near, base + 1.1 - t * 1.1, 14)); crack(u, lerp(tgt, near, 0.25), lit ? color : '#fff', 0.5);
              hit(u, id, n); shake(u, id, 240);
            } else {
              await tween(150, (t) => r.at(near, base - 1.4 + t * 2.8, 16)); // whips past
            }
            r.gone(); await moveTo(k, home, 160);
          };
          caption(u, 'Standard pair · Kade strikes Guard C'); await blow('g3', STD, false, 13); await wait(700);
          caption(u, 'Verified pair · Kade strikes Guard D'); await blow('g4', VER, true, 16); await wait(700);
          caption(u, 'Kade swings at Guard C and misses'); await blow('g3', STD, false, 0, false); await wait(800);
        } },
      { id: 'snap', tag: 'Proposal', name: 'The rod snaps out', note: 'Reach instead of a lunge: Kade stays where they stand and one rod lashes out on a curve to the guard and snaps back, a single crack where it lands (a point, not a fist\'s patch). A Verified pair leaves its curve hanging in green light for half a second, so a lit pair reads at a glance across the map; a Standard pair\'s curve is a thin steel line gone at once. A miss: the curve cracks in the air beside the guard. About 0.3s a blow, as quick as today\'s. Costs: a new stage function; the tier colour as in the other proposal; the token no longer lunges, so close blows look less like bare hands (that is the point).',
        async play(u) {
          await inClose(u);
          const lash = async (id, color, lit, n, lands = true) => {
            const a = P(u, 'K'), t0 = P(u, id), tgt = lands ? t0 : [t0[0] - 10, t0[1] - 14];
            const r = rod(u, color, lit);
            await tween(150, (t) => { const p = arcPt(a, tgt, 0.35, t); const q = arcPt(a, tgt, 0.35, Math.max(0, t - 0.08)); r.at(p, Math.atan2(p[1] - q[1], p[0] - q[0]) + Math.PI, 9); }, ease.in);
            crack(u, tgt, lands ? (lit ? color : '#fff') : '#9fb3c8');
            if (lands) { if (lit) sparks(u, tgt, color, 5, 7, 300); hit(u, id, n); shake(u, id, 240); }
            await tween(120, (t) => { const p = arcPt(a, tgt, 0.35, 1 - t); r.at(p, Math.atan2(a[1] - p[1], a[0] - p[0]) + Math.PI, 9); }, ease.out);
            r.gone();
          };
          caption(u, 'Standard pair · Kade strikes Guard C'); await lash('g3', STD, false, 13); await wait(700);
          caption(u, 'Verified pair · Kade strikes Guard D'); await lash('g4', VER, true, 16); await wait(700);
          caption(u, 'Kade swings at Guard C and misses'); await lash('g3', STD, false, 0, false); await wait(800);
        } },
    ],
  });
})();
