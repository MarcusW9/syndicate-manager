// The long rifle: the sniper on the perch, fighting every round (2026-12-09; drafts/PROPOSAL-weapon-types.md section 3). Picture only.
// Every card plays the same three rounds: round 1 a shot at Guard C (the first shot makes the fight loud: heat once), round 2 a strong
// hit on Guard A (the headshot), round 3 Guard B has spotted the perch and aims at it, and the sniper either moves or is hit. The sniper
// is a token on the map's top edge with their own HP bar, so they read as one of the crew, far away.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, bolt, grow, fade, el, label, ease, lerp, bars, threat, setHp } = Kit;
  const PERCH = [180, 12], PERCH2 = [70, 12], Y = '#f2d541', CY = '#3de8d8', RED = '#ff3d5f';

  // The sniper's token: a crew token on the top edge with a small rifle glyph under it and an HP bar (they can be hurt now).
  function perch(u, at = PERCH) {
    const g = el('g', { class: 'tok crew', transform: `translate(${at[0]} ${at[1]})` }, u.fx);
    el('circle', { class: 'b', r: 9 }, g); el('text', { style: 'font-size:9px' }, g).textContent = 'S';
    el('path', { d: 'M-12 15H12M6 15V18', stroke: '#8b93a3', 'stroke-width': 1.4 }, g); // the rifle across the ledge
    el('rect', { x: -9, y: -16, width: 18, height: 2.5, fill: '#222' }, g);
    const hp = el('rect', { x: -9, y: -16, width: 18, height: 2.5, fill: CY }, g);
    const o = { g, pos: at, hp, v: 1 };
    o.hurt = (n) => { o.v = Math.max(0, o.v - n / 40); hp.setAttribute('width', 18 * o.v); };
    o.move = (to, ms) => { const from = o.pos; o.pos = to; return tween(ms, (t) => { const p = lerp(from, to, t); g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }, ease.io); };
    return o;
  }
  const saved = async (u, t, from, to, who) => { const m = lerp(P(u, from), P(u, to), 0.5); const l = label(u, [m[0], m[1] - 10], 'SAVED ' + who, CY); l.style.fontSize = '9px'; l.setAttribute('text-anchor', 'middle'); await t.cancel('', CY); setTimeout(() => fade(l, 300), 500); };
  const roundTag = (u, n) => { const t = label(u, [26, 228], 'ROUND ' + n, '#8b93a3'); t.style.fontSize = '8px'; return t; };
  const loud = (u) => { const t = label(u, [300, 228], 'LOUD · HEAT +1', '#ff9a5a'); t.style.fontSize = '8px'; tween(1400, (e) => (t.style.opacity = e < 0.8 ? 1 : 1 - (e - 0.8) / 0.2)).then(() => t.remove()); };
  const glint = async (u, at) => { const gl = el('g', {}, u.fx); el('path', { d: 'M0 -7V7M-7 0H7', stroke: '#fff', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, gl); await tween(420, (t) => gl.setAttribute('transform', `translate(${at[0] + 8} ${at[1] - 4}) scale(${Math.sin(t * Math.PI)}) rotate(${t * 90})`)); gl.remove(); };
  const hit = (u, id, n, strong = false) => { const b = P(u, id); sparks(u, b, '#fff3b0', strong ? 12 : 8, strong ? 16 : 12); ring(u, b, '#ffd860', strong ? 28 : 20, 420, 2); dmg(u, id, n); float(u, b, '−' + n, '#ffb0b8'); shake(u, id, strong ? 420 : 260); };
  const drop = (u, id) => { const g = u.tok[id].g; tween(500, (t) => { g.style.opacity = 1 - t * 0.75; }); };
  const headshot = (u, at) => { const t = label(u, [at[0], at[1] - 22], 'HEADSHOT', Y); t.style.fontSize = '11px'; t.setAttribute('text-anchor', 'middle'); tween(900, (e) => { t.setAttribute('y', at[1] - 22 - e * 6); t.style.opacity = e < 0.75 ? 1 : 1 - (e - 0.75) / 0.25; }).then(() => t.remove()); };
  // Guard B's aim swinging up to the perch: a red dashed line that draws from B to the perch and holds.
  const aimAt = (u, from, to) => grow(u, from, to, 380, { stroke: RED, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.9 });
  const dust = (u, at) => { for (let i = 0; i < 6; i++) { const c = el('circle', { cx: at[0], cy: at[1] + 6, r: 2, fill: '#8b93a3' }, u.fx); const dx = (Math.random() - 0.5) * 18; tween(500, (t) => { c.setAttribute('cx', at[0] + dx * t); c.setAttribute('cy', at[1] + 6 - 6 * t); c.setAttribute('r', 2 + 3 * t); c.style.opacity = 0.7 * (1 - t); }).then(() => c.remove()); } };

  Kit.ability({
    id: 'sniper', name: 'Long rifle: the sniper, every round',
    added: '2026-12-09', inGame: true, chosen: ['scope'],
    // How the game words it today (2026-12-12), quoted from data/gear.js rifle, data/fightText.js (order.*, view.scope, view.sniper*, overwatch*, sniper*, stage.headshot, stage.moving).
    text: {
      live: true,
      title: "Long rifle",
      slot: "Weapon",
      needs: "Marksmanship",
      word: ["Headshot", "Moving"],
      desc: "The sniper's gun. On overwatch it uses Marksmanship, covers open ground but can't see inside, and fires every round it has a target. Its first shot in a fight adds 1 heat. After two shots the perch can be spotted, and enemies may fire at the sniper. Carried inside, it is a heavy gun that uses Marksmanship, with −3 to hit at close range (in a room, or in among a group).",
      rows: [["Orders (the \"· perch\" chip)", ["Pick off (Whoever threatens most, or one enemy you pick)", "Cover a runner", "Hold fire", "Relocate"]], ["Round screen", ["{who} has the scope on {enemy}.", "{who} has the scope on {enemy}. This shot will give the perch away. From next round, enemies may fire at it.", "{who} holds fire this round. They take no shot and make no noise, so the perch stays hidden.", "{who} moves along the ledge this round. They lose their shot, and the perch is hidden again.", "{who} will slip off the perch this round. They lose their shot, and the enemy's shot at the perch is wasted.", "{who} stays on the perch, so the shot at it could hit them."]]],
      feed: ["{who} takes a covering shot and catches {enemy}.", "{who} takes a covering shot and misses {enemy}.", "{who} takes a covering shot and puts {enemy} out of the fight.", "{who} slips off the perch before {enemy} can fire, and loses the shot this round.", "{who} moves to a new spot on the ledge and loses the shot this round."],
    },
    decided: 'Scope marks the next target; headshot gets a beat (owner, 2026-12-09). Built the same day with the sniper every round (changelog 2026-12-09: the scope settles on the target before a quick shot; a strong hit is HEADSHOT with the letterbox bars).',
    rules: 'Built 2026-12-09 (drafts/PROPOSAL-weapon-types.md 3): the sniper on the perch fires once a round at a target in the open, before the crew; the first shot makes the fight loud (heat once); a strong hit is the headshot. After their second shot the perch can be spotted and shot at; Relocate skips a shot and wastes that threat (on cautious and steady they move by themselves once hurt).',
    variants: [
      { id: 'now', tag: 'Now', name: 'Glint, laser, crack (2 shots a job)', note: 'Today’s built overwatch look on the perch marker: glint, a red laser, a fast tracer. Two shots for the whole job, so round 3 has nothing; the sniper has no HP and can’t be touched.',
        async play(u) {
          const pk = el('path', { d: `M${PERCH[0] - 8} ${PERCH[1] + 6}L${PERCH[0]} ${PERCH[1] - 6}L${PERCH[0] + 8} ${PERCH[1] + 6}Z`, fill: '#242a35', stroke: '#8b93a3' }, u.fx);
          for (const [r, id] of [[1, 'g3'], [2, 'g1']]) { const rt = roundTag(u, r); await glint(u, PERCH); const las = await grow(u, PERCH, P(u, id), 380, { stroke: RED, 'stroke-width': 0.8, opacity: 0.8 }); await wait(380); await bolt(u, PERCH, P(u, id), '#fff3b0', 110, 2); fade(las, 150); hit(u, id, 13); await wait(700); rt.remove(); }
          const rt = roundTag(u, 3); const t = label(u, [PERCH[0] + 14, PERCH[1] + 4], 'NO SHOTS LEFT', '#8b93a3'); t.style.fontSize = '8px'; await wait(1300); rt.remove(); fade(t, 300); fade(pk, 300); await wait(300);
        } },
      { id: 'laser', tag: 'Proposal', name: 'Laser every round; the glint gives them away', note: 'The built look, kept, every round, on a sniper token with HP. Round 2’s strong hit adds HEADSHOT. Round 3: the glint flashes red (SPOTTED), Guard B’s aim swings up, and the sniper relocates along the ledge in a puff of dust; B’s shot cracks the empty perch. About 1.1 s a shot, the same as today. Staging needs a second perch spot on each map.',
        async play(u) {
          const s = perch(u);
          for (const [r, id, strong] of [[1, 'g3', false], [2, 'g1', true]]) {
            const rt = roundTag(u, r); await glint(u, s.pos); const las = await grow(u, s.pos, P(u, id), 340, { stroke: RED, 'stroke-width': 0.8, opacity: 0.8 }); await wait(300);
            await bolt(u, s.pos, P(u, id), '#fff3b0', 100, 2); fade(las, 150); if (r === 1) loud(u); hit(u, id, strong ? 26 : 13, strong); if (strong) { headshot(u, P(u, id)); drop(u, id); } await wait(800); rt.remove();
          }
          const rt = roundTag(u, 3); const sp = label(u, [s.pos[0] + 14, s.pos[1] + 4], 'SPOTTED', RED); sp.style.fontSize = '8px'; ring(u, s.pos, RED, 18, 500, 1.6);
          const aim = await aimAt(u, P(u, 'g2'), s.pos); await wait(400);
          const old = [...s.pos]; dust(u, old); fade(sp, 200); const mv = label(u, [PERCH2[0] + 14, PERCH2[1] + 4], 'RELOCATE', CY); mv.style.fontSize = '8px'; await s.move(PERCH2, 520); fade(aim, 150);
          await bolt(u, P(u, 'g2'), old, '#ff8a98', 160, 1.4); sparks(u, old, '#cfd6e0', 6, 8); await wait(900); rt.remove(); fade(mv, 300); await wait(300);
        } },
      { id: 'tracer', tag: 'Proposal', name: 'Tracer and late crack; the shot is the tell', note: 'No laser: the shot is instant, a long tracer from the ledge across the map, and the crack ring lands a beat later (sound lags light). Quicker, about 0.6 s a shot, so a sniper every round doesn’t slow the fight. Round 2’s tracer lingers red back to the ledge (that is how they’re found); round 3 Guard B fires up and the sniper takes it (−9), then moves by themselves (steady: hurt, so they relocate).',
        async play(u) {
          const s = perch(u);
          for (const [r, id, strong] of [[1, 'g3', false], [2, 'g1', true]]) {
            const rt = roundTag(u, r); await wait(250); await bolt(u, s.pos, P(u, id), '#fff', 70, 1.8); const fl = el('circle', { cx: P(u, id)[0], cy: P(u, id)[1], r: 3, fill: '#fff' }, u.fx); fade(fl, 160);
            if (r === 2) { const trail = el('line', { x1: s.pos[0], y1: s.pos[1], x2: P(u, id)[0], y2: P(u, id)[1], stroke: RED, 'stroke-width': 1, opacity: 0.7 }, u.fx); fade(trail, 1400); }
            await wait(260); if (r === 1) loud(u); hit(u, id, strong ? 26 : 13, strong); ring(u, P(u, id), '#fff', 34, 600, 1.2); if (strong) { headshot(u, P(u, id)); drop(u, id); } await wait(700); rt.remove();
          }
          const rt = roundTag(u, 3); const aim = await aimAt(u, P(u, 'g2'), s.pos); await wait(300); fade(aim, 120);
          await bolt(u, P(u, 'g2'), s.pos, '#ff8a98', 160, 1.4); sparks(u, s.pos, '#ffb0b8', 6, 8); s.hurt(9); float(u, s.pos, '−9', '#ffb0b8'); await wait(500);
          const mv = label(u, [s.pos[0] + 14, s.pos[1] + 4], 'HURT · MOVING', '#ff9a5a'); mv.style.fontSize = '8px'; dust(u, s.pos); await s.move(PERCH2, 560); await wait(900); rt.remove(); fade(mv, 300); await wait(300);
        } },
      { id: 'scope', tag: 'Proposal', name: 'Scope marks the next target; headshot gets a beat', note: 'Each round opens with the sniper’s scope already on their target (the round’s shown plan, so the player sees who’s about to drop), then a quick shot. Only a headshot earns the special-move frame (bars, a short slow beat), like the ricochet. Being spotted mirrors it: a red scope settles on the sniper, who blinks out and reappears down the ledge. The scope is a mark that stays a while, so it costs screen space with many enemies.',
        async play(u) {
          const s = perch(u);
          const scope = async (at, col) => { const g = el('g', { transform: `translate(${at[0]} ${at[1]})` }, u.fx); const c = el('circle', { r: 24, fill: 'none', stroke: col, 'stroke-width': 1.3 }, g); const tk = el('path', { d: 'M-30 0H-13M13 0H30M0 -30V-13M0 13V30', stroke: col, 'stroke-width': 1.3 }, g); await tween(520, (t) => { c.setAttribute('r', 24 - 10 * t); tk.setAttribute('transform', `scale(${1 - 0.35 * t})`); }, ease.out); return g; };
          for (const [r, id, strong] of [[1, 'g3', false], [2, 'g1', true]]) {
            const rt = roundTag(u, r); const sc = await scope(P(u, id), Y); await wait(250);
            if (strong) { bars(u.svg, true, 'HEADSHOT'); await wait(350); await bolt(u, s.pos, P(u, id), '#fff', 420, 2.2); } else await bolt(u, s.pos, P(u, id), '#fff3b0', 90, 1.8);
            fade(sc, 200); if (r === 1) loud(u); hit(u, id, strong ? 26 : 13, strong); if (strong) { drop(u, id); await wait(700); bars(u.svg, false); } await wait(600); rt.remove();
          }
          const rt = roundTag(u, 3); const sc = await scope(s.pos, RED); await wait(300);
          const old = [...s.pos]; await tween(160, (t) => (s.g.style.opacity = 1 - t)); s.g.setAttribute('transform', `translate(${PERCH2[0]} ${PERCH2[1]})`); s.pos = PERCH2;
          const path = el('line', { x1: old[0], y1: old[1] + 18, x2: PERCH2[0], y2: PERCH2[1] + 18, stroke: CY, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, u.fx); await tween(200, (t) => (s.g.style.opacity = t)); fade(path, 800);
          await bolt(u, P(u, 'g2'), old, '#ff8a98', 160, 1.4); fade(sc, 200); sparks(u, old, '#cfd6e0', 6, 8); await wait(1000); rt.remove(); await wait(200);
        } },
      { id: 'save', tag: 'Proposal', name: 'The save, the headshot, the dodge', note: 'Built around the sniper’s payoffs (owner: a pick should enhance something or pay off on screen). Each round opens with a guard’s aim on one of the crew; the sniper’s quick tracer and late crack drop that guard and the aim line snaps: SAVED MARA. Round 2 is a headshot, the only shot with the bars. Round 3 Guard B has spotted the perch: the sniper slips down the ledge and B’s shot cracks the empty spot (MISSED). The rules already aim overwatch at whoever threatens a runner in the open worst; a save is shown only when the shot puts that guard down. About 1.4 s a round.',
        async play(u) {
          const s = perch(u); setHp(u, 'g3', 0.3);
          // Round 1: Guard C has Mara; the shot drops C and the aim snaps.
          let rt = roundTag(u, 1); let t = threat(u, 'g3', 'M'); await wait(600);
          await bolt(u, s.pos, P(u, 'g3'), '#fff', 70, 1.8); await wait(220); loud(u); hit(u, 'g3', 13); ring(u, P(u, 'g3'), '#fff', 30, 520, 1.2); drop(u, 'g3');
          await saved(u, t, 'g3', 'M', 'MARA'); await wait(700); t.remove(); rt.remove();
          // Round 2: Guard A has Kade; the headshot, with the bars.
          rt = roundTag(u, 2); t = threat(u, 'g1', 'K'); await wait(500); bars(u.svg, true, 'HEADSHOT'); await wait(300);
          await bolt(u, s.pos, P(u, 'g1'), '#fff', 380, 2.2); hit(u, 'g1', 26, true); headshot(u, P(u, 'g1')); drop(u, 'g1'); await saved(u, t, 'g1', 'K', 'KADE'); await wait(500); bars(u.svg, false); t.remove(); rt.remove();
          // Round 3: spotted; the sniper slips away and B wastes the shot.
          rt = roundTag(u, 3); const sp = label(u, [s.pos[0] + 14, s.pos[1] + 4], 'SPOTTED', RED); sp.style.fontSize = '8px'; const aim = await aimAt(u, P(u, 'g2'), s.pos); await wait(350);
          const old = [...s.pos]; dust(u, old); fade(sp, 150); await s.move(PERCH2, 460); fade(aim, 120);
          await bolt(u, P(u, 'g2'), old, '#ff8a98', 160, 1.4); sparks(u, old, '#cfd6e0', 6, 8); const ms = label(u, [old[0], old[1] + 30], 'MISSED', '#8b93a3'); ms.style.fontSize = '9px'; ms.setAttribute('text-anchor', 'middle');
          await wait(1100); fade(ms, 300); rt.remove(); await wait(300);
        } },
    ],
  });
})();
