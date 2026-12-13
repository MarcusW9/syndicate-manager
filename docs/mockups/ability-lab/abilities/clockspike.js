// Clock Spike: unbuilt proposal. Picture only. Looks redrawn 2026-12-12 with fx.js (camera, glow, impacts).
(function () {
  const F = Kit.fx; const { wait, tween, P, el, bars, ease, lerp, arcPt, setHp } = Kit;
  const fire = '#ff9a3d', gold = '#ffd27a';
  // The sample: Guard B is burning (10 HP due at the round's end) and aims at Vex. Kade hits B for 10; B has 20 left.
  function setup(u) { F.group(u, ['g1', 'g2', 'g3'], 'GROUP 1'); setHp(u, 'g2', 0.5); u.stopBurn = F.embers(u, 'g2'); const p = P(u, 'g2'); F.callout(u, [p[0], p[1] + 30], 'BURNING', fire, { hold: 900, size: 7.5 }); u.aim = F.aim(u, 'g2', 'V'); }
  async function kadeHit(u) { await F.shoot(u, 'K', 'g2'); await F.impact(u, 'g2', { from: 'K', hp: 10 }); }
  async function tick(u, o = {}) { const p = P(u, 'g2'); F.flash(u, fire, 0.14); F.burst(u, p, fire, 14, 20); F.wave(u, p, fire, 26, 420, 2); await F.impact(u, 'g2', { hp: 10, col: fire, numCol: '#ffc08a', text: o.text || '−10 BURN' }); }
  async function dropsBeforeShot(u) { u.stopBurn(); await F.down(u, 'g2'); await u.aim.cancel('NO SHOT'); }

  Kit.ability({
    id: 'clockspike', name: 'Clock Spike', proposed: true,
    added: '2026-12-12', inGame: false, chosen: ['compress'],
    // How the game would word it (draft, 2026-12-12): the skill card, the offer, the word over the token, the fight feed.
    text: { slot: "Move", needs: "not set yet", word: "Early",
      desc: "The first time in a fight they hit a burning or infected enemy (or crack its armour) and it stays standing, the damage it would take at the end of the round lands at once. It does no extra damage: the same damage lands sooner, which can drop an enemy before it fires. If it is both burning and infected, only the infection lands early; the burn still lands at the end of the round.",
      offer: "{op} could make a burn or an infection hurt at once, the moment they hit, instead of at the end of the round.",
      feed: ["{who}’s hit makes {target}’s burns flare at once.", "{who}’s hit makes {target}’s infection bite now instead of at the round’s end."] },
    rules: 'Move: once per fight, a hit or armour-only crack on a surviving enemy immediately triggers one infection or burning tick already due this round. Infection goes first if both are due. The triggered tick will not repeat at round end.',
    decided: 'Compress the pulse (owner, 2026-12-13). Not built yet.',
    variants: [
      { id: 'now', tag: 'Now · comparison', name: 'Tick at round end', note: 'Without Clock Spike, Guard B survives Kade’s hit, still fires at Vex, and only then does the burn tick at the round’s end. The numbers are the same in every card; only the order changes.',
        async play(u) {
          setup(u); await wait(300); await kadeHit(u); await wait(250);
          await F.shoot(u, 'g2', 'V', { col: '#ff8a98' }); u.aim.remove(); await F.impact(u, 'V', { from: 'g2', hp: 10 }); await wait(300);
          await F.callout(u, [180, 222], 'ROUND END', '#9aa1ad', { hold: 300 }); await tick(u); u.stopBurn(); await F.down(u, 'g2'); await wait(300);
        } },
      { id: 'clock', tag: 'Proposal', name: 'Pull the tick forward', note: 'A small clock sits in the corner marked ROUND END. Kade’s hit makes its hand spin forward; the clock flies across to Guard B, rings, and the burn goes off now: B drops and the aim on Vex breaks (NO SHOT). About 1 s on the special beat; the clock says “sooner”, not “more”.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · CLOCK SPIKE'); const home = [330, 206]; const c = F.clock(u, home); F.callout(u, [home[0] - 2, home[1] - 16], 'ROUND END', '#9aa1ad', { keep: true, size: 7 });
          await wait(300); await kadeHit(u);
          const p = P(u, 'g2'); let n = 0;
          await tween(560, (t) => { c.set(t * 3); const q = arcPt(home, p, 0.3, t); c.g.setAttribute('transform', `translate(${q[0]} ${q[1]}) scale(${1 + 0.4 * Math.sin(t * Math.PI)})`); if (n++ % 2 === 0) { const d = el('circle', { cx: q[0], cy: q[1], r: 2, fill: gold }, F.glow(u)); tween(300, (e) => { d.style.opacity = 1 - e; }).then(() => d.remove()); } }, ease.io);
          c.g.remove(); F.callout(u, [p[0], p[1] - 26], 'TICK NOW', gold, { hold: 600 }); await tick(u); await dropsBeforeShot(u); await wait(400); bars(svg, false);
        } },
      { id: 'compress', tag: 'Proposal', name: 'Compress the pulse', note: 'The burn already shows as a slow orange ring breathing round Guard B. Kade’s hit squeezes it: the ring snaps tight and flares, and the tick goes off at once, TICK SPENT. Faster than the clock (about 0.6 s) and uses only the burn’s own look.',
        async play(u, svg) {
          setup(u); bars(svg, true, 'KADE · CLOCK SPIKE'); const p = P(u, 'g2');
          const ringEl = el('circle', { cx: p[0], cy: p[1], r: 16, fill: 'none', stroke: fire, 'stroke-width': 1.4 }, F.glow(u));
          await tween(800, (t) => { ringEl.setAttribute('r', 16 + Math.sin(t * 8) * 2); ringEl.style.opacity = 0.6 + 0.3 * Math.sin(t * 8); });
          await kadeHit(u);
          await tween(200, (t) => { ringEl.setAttribute('r', 18 - 14 * t); ringEl.setAttribute('stroke-width', 1.4 + 2 * t); }, ease.in); ringEl.remove();
          F.callout(u, [p[0], p[1] - 26], 'TICK SPENT', gold, { hold: 600 }); await tick(u); await dropsBeforeShot(u); await wait(400); bars(svg, false);
        } },
      { id: 'rewind', tag: 'Proposal · new', name: 'Timeline snap', note: 'The round shows as a strip across the top: Kade, Guard B’s shot at Vex, then the burn at ROUND END. Kade’s hit grabs the burn and it slides back along the strip to right after Kade, with a whoosh; it goes off, B drops, and B’s slot is struck out. The clearest about when; it costs a strip of screen.',
        async play(u) {
          setup(u);
          const tl = F.timeline(u, [{ label: 'KADE', col: '#3de8d8' }, { label: 'B → VEX', col: '#ff8a98' }, { label: 'MARA', col: '#3de8d8' }, { label: 'ROUND END', col: fire }], { y: 12 });
          const burnIcon = el('g', {}, u.svg); el('circle', { r: 4.5, fill: fire }, burnIcon); el('path', { d: 'M0 -3C2 -1 2 1 0 3C-2 1 -2 -1 0 -3Z', fill: '#fff4dd' }, burnIcon);
          let at = tl.at(3); burnIcon.setAttribute('transform', `translate(${at[0]} ${at[1] + 21})`);
          await wait(300); await tl.head(0); await kadeHit(u);
          const to = [(tl.at(0)[0] + tl.at(1)[0]) / 2, tl.at(0)[1] + 21];
          await tween(420, (t) => { const q = lerp([at[0], at[1] + 21], to, t); burnIcon.setAttribute('transform', `translate(${q[0]} ${q[1]}) scale(${1 + 0.5 * Math.sin(t * Math.PI)})`); const tr = el('circle', { cx: q[0], cy: q[1], r: 2.5, fill: fire }, u.svg); tween(260, (e) => { tr.style.opacity = 1 - e; }).then(() => tr.remove()); }, ease.io);
           await tick(u); await dropsBeforeShot(u);
          const b = tl.at(1); const x = el('line', { x1: b[0] - 20, y1: b[1] + 5, x2: b[0] - 20, y2: b[1] + 5, stroke: '#ff3d5f', 'stroke-width': 1.4 }, u.svg); await tween(200, (t) => x.setAttribute('x2', b[0] - 20 + 40 * t));
          await wait(700);
        } },
    ],
  });
})();
