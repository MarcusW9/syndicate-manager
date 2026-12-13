// Suppress (2026-12-10; docs/BATTLES.md "Suppress"). Picture only.
// The scene on every card: Vex has the assault rifle. Guards A, B and C are one group, each aiming at someone (the red dashed lines,
// with the shown chance); Guard D is another group and aims at Vex. Vex suppresses A-B-C: the roll lands, their shots are at half,
// and Vex is in the open this round, so D's shot at Vex is easier. Then the round's shots play: A and B miss, C grazes Joss, D hits Vex.
// A miss (nothing changes) is described in each note rather than played, to keep the cards short.
(function () {
  const { wait, tween, P, sparks, float, shake, dmg, fade, bolt, ease, el, label, lerp, threat } = Kit;
  const S = 'V', TRACER = '#ffd27a', PIN = '#6ec8ff';
  const GROUP = [['g1', 'K', 60], ['g2', 'M', 56], ['g3', 'J', 52]];
  const OPEN_ON_D = [72, 84]; // Guard D's shot at Vex: in cover, then in the open

  // The threats as the round screen shows them: a dashed line to the target and the chance over the shooter.
  function aims(u) {
    const out = {};
    for (const [g, t, c] of [...GROUP, ['g4', S, OPEN_ON_D[0]]]) {
      const line = threat(u, g, t); const at = P(u, g);
      const n = label(u, [at[0] - 4, at[1] - 16], c + '%', '#ff8a98'); n.style.fontSize = '9px'; n.setAttribute('text-anchor', 'middle');
      out[g] = { line, n, c };
    }
    return out;
  }
  // A chance changing on screen: the old number struck, the new one under it.
  const halve = (o, to, col = PIN) => { o.n.textContent = `${o.c}→${to}%`; o.n.style.fill = col; o.line.style.opacity = 0.45; };
  // Vex steps out from behind cover: a short move toward the guards and a dashed "open" ring that stays the round.
  async function stepOut(u, tag = true) {
    const o = u.tok[S], from = o.pos, to = [from[0] + 14, from[1] - 6];
    await tween(260, (t) => { const p = lerp(from, to, ease.out(t)); o.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }); o.pos = to;
    const r = el('circle', { cx: to[0], cy: to[1], r: 15, fill: 'none', stroke: '#ffb347', 'stroke-width': 1, 'stroke-dasharray': '2 3', opacity: 0.8 }, u.fx0);
    if (tag) { const t = label(u, [to[0] - 18, to[1] + 28], 'IN THE OPEN', '#ffb347'); t.style.fontSize = '7px'; }
    return r;
  }
  // A guard ducking: the token sinks and squashes a little and stays low for the round.
  const duck = (u, id, by = 0.9) => { const o = u.tok[id], [x, y] = o.pos; return tween(220, (t) => o.g.setAttribute('transform', `translate(${x} ${y + 3 * t}) scale(${1 - (1 - by) * 0.5 * t} ${1 - (1 - by) * t})`), ease.out); };
  // Dust off the cover edge near a guard: tracers chewing the wall, not the body.
  const chips = (u, at) => { for (let i = 0; i < 4; i++) { const p = [at[0] - 8 + Math.random() * 6, at[1] - 6 + Math.random() * 12]; const c = el('circle', { cx: p[0], cy: p[1], r: 1, fill: '#c9c2b0' }, u.fx); tween(380, (t) => { c.setAttribute('r', 1 + 3 * t); c.setAttribute('cx', p[0] - 6 * t); c.style.opacity = 0.8 * (1 - t); }).then(() => c.remove()); } };
  // The round's shots after the suppression: A and B wide, C grazes Joss, D (not suppressed) hits Vex in the open.
  async function shots(u, pinned = true) {
    await wait(250);
    for (const [g, t, hit, n] of [['g1', 'K', false], ['g2', 'M', false], ['g3', 'J', true, 6], ['g4', S, true, 12]]) {
      const a = P(u, g), b = P(u, t), wide = [b[0] + (g === 'g1' ? -14 : 12), b[1] - 12];
      await bolt(u, a, hit ? b : wide, '#ff8a98', 200, 1.2);
      if (hit) { sparks(u, b, '#ff8a98', 4, 6, 220); float(u, b, '−' + n, '#ffb0b8'); dmg(u, t, n); shake(u, t, 200); } else float(u, wide, pinned ? 'wide' : 'miss', '#8b93a3');
      await wait(180);
    }
    await wait(700);
  }

  Kit.ability({
    id: 'suppress', name: 'Suppress',
    added: '2026-12-10', inGame: true, chosen: ['rake', 'sustain'],
    decided: 'Rake the line (owner, 2026-12-10). Built in ui/fightstage.js rake: the step out and the dashed ring for the round, the sweep in the rules\' order, dust on the cover, each shooter ducking until the round ends, then PINNED DOWN / shots at half (MISSED over the runner on a miss). The chances on the map are the round screen\'s, not the stage\'s. Then Rake the line, and keep firing (owner, 2026-12-13: "yes build the keep firing suppress into the game"): built the same day, ui/fightstage.js keepFiring.',
    rules: "The assault rifle's order (2026-12-10): lay fire on the group that threatens most; on a landed roll that group's aimed shots this round are at half chance, on a miss nothing. Two magazines a fight; the suppressor is in the open that round. A player order only.",
    variants: [
      { id: 'now', tag: 'Now', name: 'Tracers, then PINNED DOWN', note: 'What the stage draws today (built 2026-12-10, a first look): a quick tracer at each shooter, then a PINNED tag over each one. A miss is MISSED over Vex. Fast (about 600 ms), but the tracers look like ordinary missed shots, the tag hides what pinned means (half chance), and nothing shows Vex leaving cover.',
        async play(u) {
          aims(u); await wait(500);
          const a = P(u, S);
          for (const [g] of GROUP) { bolt(u, a, [P(u, g)[0] - 10, P(u, g)[1] + 6], TRACER, 220, 1.2); await wait(70); }
          await wait(250);
          const tags = GROUP.map(([g]) => { const t = label(u, [P(u, g)[0] - 16, P(u, g)[1] - 24], 'PINNED', '#3de8d8'); t.style.fontSize = '8px'; return t; });
          await wait(900); tags.forEach((t) => fade(t, 300));
          await shots(u);
        } },
      { id: 'rake', tag: 'Proposal', name: 'Rake the line', note: 'Vex steps out (IN THE OPEN, a dashed ring that stays the round), then one long burst sweeps left to right along the group: a dozen short tracers chewing the cover beside each guard (dust, not hits), each guard ducks as the sweep reaches them. Their chances drop on the map (60→30%) and their aim lines fade. Guard D\'s chance on Vex rises (72→84%). About 1 s: a special order, so it earns a beat. A miss: the sweep runs high and wide and nobody ducks.',
        async play(u) {
          const th = aims(u); await wait(500);
          await stepOut(u);
          halve(th.g4, OPEN_ON_D[1], '#ffb347');
          const a = P(u, S);
          for (const [i, [g, , c]] of GROUP.entries()) {
            const p = P(u, g);
            for (let k = 0; k < 4; k++) { const end = [p[0] - 12 + Math.random() * 5, p[1] - 10 + Math.random() * 20]; bolt(u, a, end, TRACER, 160, 1); setTimeout(() => chips(u, end), 140); await wait(55); }
            duck(u, g); halve(th[g], c / 2);
            if (i < GROUP.length - 1) await wait(40);
          }
          await wait(900);
          await shots(u);
        } },
      { id: 'sustain', tag: 'Proposal · new', name: 'Rake the line, and keep firing', note: 'The owner, 2026-12-13: "Doesnt supress need to keep going in animation to make it clear theyre being supressed as in the bullets keep firing the dureation". The same opening rake as the built look, then Vex keeps up short bursts into the group’s cover for the rest of the round (a muzzle flash and two or three tracers every half second, dust off the cover), while the round’s other shots play. The guards stay ducked under it; the fire stops at ROUND END. Costs no time (it runs under the other steps), but adds a lot of motion to a busy round.',
        async play(u) {
          const F = Kit.fx; const th = aims(u); await wait(500);
          await stepOut(u);
          halve(th.g4, OPEN_ON_D[1], '#ffb347');
          const a = () => P(u, S);
          for (const [i, [g, , c]] of GROUP.entries()) {
            const p = P(u, g);
            for (let k = 0; k < 4; k++) { const end = [p[0] - 12 + Math.random() * 5, p[1] - 10 + Math.random() * 20]; bolt(u, a(), end, TRACER, 160, 1); setTimeout(() => chips(u, end), 140); await wait(55); }
            duck(u, g); halve(th[g], c / 2);
            if (i < GROUP.length - 1) await wait(40);
          }
          let firing = true;
          (async () => { let n = 0; while (firing && u.svg.isConnected) {
            const [g] = GROUP[n++ % GROUP.length], p = P(u, g);
            F.muzzle(u, a(), p, '#ffe7a3', 6);
            for (let k = 0; k < 3; k++) { const end = [p[0] - 12 + Math.random() * 6, p[1] - 10 + Math.random() * 20]; F.tracer(u, a(), end, TRACER, 120, 1.4); setTimeout(() => chips(u, end), 120); await wait(70); }
            await wait(300);
          } })();
          await wait(400); await shots(u);
          firing = false; await F.callout(u, [180, 220], 'ROUND END', '#9aa1ad', { hold: 500 });
        } },
      { id: 'zone', tag: 'Proposal', name: 'A zone of fire', note: 'Suppression as a place: Vex steps out and a striped orange band settles over the group and stays for the round, with tracers flicking through it now and then. Every aim line leaving the band thins (half chance), and the numbers drop. Reads as "that corner is under fire" and holds on a paused frame, which the others do not. Costs a lasting overlay on a busy map, and the band has to follow the rules\' group exactly, not whoever stands nearby.',
        async play(u) {
          const th = aims(u); await wait(500);
          await stepOut(u);
          halve(th.g4, OPEN_ON_D[1], '#ffb347');
          const pts = GROUP.map(([g]) => P(u, g)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
          const box = [Math.min(...xs) - 18, Math.min(...ys) - 18, Math.max(...xs) - Math.min(...xs) + 36, Math.max(...ys) - Math.min(...ys) + 36];
          const defs = el('defs', {}, u.fx0); const pat = el('pattern', { id: 'supStripe', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' }, defs);
          el('rect', { width: 3, height: 6, fill: '#ffb347', opacity: 0.35 }, pat);
          const band = el('rect', { x: box[0], y: box[1], width: box[2], height: box[3], fill: 'url(#supStripe)', stroke: '#ffb347', 'stroke-width': 1, 'stroke-dasharray': '5 3', opacity: 0 }, u.fx0);
          const a = P(u, S);
          for (let k = 0; k < 6; k++) { const end = [box[0] + Math.random() * box[2], box[1] + Math.random() * box[3]]; bolt(u, a, end, TRACER, 170, 1); await wait(60); }
          await tween(300, (t) => (band.style.opacity = t));
          for (const [g, , c] of GROUP) { halve(th[g], c / 2); th[g].line.querySelector('line').setAttribute('stroke-width', 0.6); }
          const lbl = label(u, [box[0] + box[2] / 2, box[1] + box[3] + 9], 'UNDER FIRE · SHOTS HALVED', '#ffb347'); lbl.style.fontSize = '7px';
          const flick = setInterval(() => { if (!band.isConnected) return clearInterval(flick); bolt(u, a, [box[0] + Math.random() * box[2], box[1] + Math.random() * box[3]], TRACER, 160, 0.8); }, 420 * Kit.st.S);
          await wait(800);
          await shots(u); clearInterval(flick);
        } },
      { id: 'scatter', tag: 'Proposal', name: 'Their aim shakes', note: 'The payoff drawn on the target end instead of on the guards: a short burst at the group (three tracers, about 300 ms), then each threatened crew member\'s target ring doubles in size and wobbles: the guards\' aim is now loose, half as likely to land. Vex\'s own ring tightens (in the open, easier to hit). Says what the rule does without words, and the rings are already on the map (the threat reticle). Shorter than Rake (about 700 ms), less spectacle. A miss: the rings flinch and settle back.',
        async play(u) {
          const th = aims(u); await wait(500);
          await stepOut(u, false);
          const a = P(u, S);
          for (const [g] of GROUP) { bolt(u, a, [P(u, g)[0] - 10, P(u, g)[1] + 4], TRACER, 200, 1.3); await wait(70); }
          await wait(150);
          for (const [g, t, c] of GROUP) {
            const ring = th[g].line.querySelector('circle'); const b = P(u, t);
            tween(500, (e) => { ring.setAttribute('r', 13 + 13 * ease.out(e)); ring.setAttribute('cx', b[0] + Math.sin(e * 30) * 2.5 * (1 - e)); ring.setAttribute('cy', b[1] + Math.cos(e * 26) * 2.5 * (1 - e)); });
            halve(th[g], c / 2); duck(u, g, 0.94);
          }
          const vr = th.g4.line.querySelector('circle'); tween(400, (e) => vr.setAttribute('r', 13 - 5 * e)); halve(th.g4, OPEN_ON_D[1], '#ffb347');
          const t = label(u, [196, 22], 'AIM SHAKEN · HALF', PIN); t.style.fontSize = '8px';
          await wait(1000); fade(t, 300);
          await shots(u);
        } },
    ],
  });
})();
