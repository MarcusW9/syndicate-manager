// Jump Start (2026-12-12; picked and built the same day). Picture only.
// The scene on every card: Guard D shoots Vex, and Vex goes down (tipped over, grey). Kade carries Jump Start: the moment a crewmate drops,
// one jolt brings them back to their feet with a little HP (draft: 10). Once a fight, no roll, free (it is not Kade's action). The "Now" card
// is what happens today: Vex stays down, and on committed risk would start to bleed.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, setHp, el, label, lerp, ease, bolt, fade, moveTo } = Kit;
  const ZAP = '#7fe9ff', HOT = '#eaffff', GREEN = '#8dff6a';

  // Guard D's shot drops Vex: the bolt, the number, the bar to nothing, the token tips over and goes grey.
  async function vexDown(u) {
    await bolt(u, P(u, 'g4'), P(u, 'V'), '#ff8a98', 220, 1.3); sparks(u, P(u, 'V'), '#ff8a98', 5, 7, 240); float(u, P(u, 'V'), '−12', '#ffb0b8'); setHp(u, 'V', 0);
    const o = u.tok.V; const [x, y] = o.pos; const c = o.g.querySelector('circle.b');
    await tween(320, (e) => { o.g.setAttribute('transform', `translate(${x} ${y + 3 * e}) rotate(${75 * e})`); o.g.style.opacity = 1 - 0.45 * e; }, ease.out);
    c.style.stroke = '#6b7280';
    const t = label(u, [x, y + 28], 'DOWN', '#ff8a98'); t.style.fontSize = '7px'; t.setAttribute('text-anchor', 'middle');
    return t;
  }
  // Vex back on their feet: the token rights itself, its colour back, the bar at a sliver, +10.
  async function vexUp(u, tag, ms = 300) {
    const o = u.tok.V; const [x, y] = o.pos; const c = o.g.querySelector('circle.b');
    if (tag) fade(tag, 150);
    c.style.stroke = '';
    await tween(ms, (e) => { o.g.setAttribute('transform', `translate(${x} ${y + 3 * (1 - e)}) rotate(${75 * (1 - e)})`); o.g.style.opacity = 0.55 + 0.45 * e; }, ease.out);
    o.g.setAttribute('transform', `translate(${x} ${y})`); o.g.style.opacity = 1;
    setHp(u, 'V', 0.25); float(u, P(u, 'V'), '+10', GREEN);
    const t = label(u, [x, y + 28], 'BACK UP', GREEN); t.style.fontSize = '7px'; t.setAttribute('text-anchor', 'middle');
  }
  // A jagged lightning path from a to b, redrawn a few times (it flickers), gone after `ms`.
  function arc(u, a, b, ms = 360, w = 1.6) {
    const pl = el('polyline', { fill: 'none', stroke: ZAP, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, u.fx);
    const core = el('polyline', { fill: 'none', stroke: HOT, 'stroke-width': w * 0.45 }, u.fx);
    const draw = () => { const n = 7; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; const pts = [];
      for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n); const j = i === 0 || i === n ? 0 : (Math.random() - 0.5) * 9; pts.push(`${(p[0] + nx * j).toFixed(1)},${(p[1] + ny * j).toFixed(1)}`); }
      pl.setAttribute('points', pts.join(' ')); core.setAttribute('points', pts.join(' ')); };
    draw(); const iv = setInterval(draw, 60);
    return wait(ms).then(() => { clearInterval(iv); pl.remove(); core.remove(); });
  }
  // A body jolted: a cyan ring, sparks, a shudder.
  function jolt(u, id) { ring(u, P(u, id), ZAP, 18, 320, 2); sparks(u, P(u, id), HOT, 8, 9, 280); return shake(u, id, 260); }
  const word = (u, at, text, c = ZAP) => { const t = label(u, at, text, c); t.style.fontSize = '8px'; t.setAttribute('text-anchor', 'middle'); return t; };

  Kit.ability({
    id: 'jumpstart', name: 'Jump Start',
    added: '2026-12-12', inGame: true, chosen: ['arc'],
    decided: 'Arc across the floor (owner, 2026-12-12: "arc across the floor, build it"). Built the same day: ui/fightstage.js step jumpStart, the move in data/builds.js MOVES.jumpStart (tech 8 and medical 8).',
    rules: 'Built (2026-12-12; the owner\'s pick from the next abilities): a shock move. Once a fight, the moment a crewmate goes down, the runner who carries it (standing, in the fight, not making for the van) jolts them back to their feet with a little HP (draft: 10). No roll, and it is not the runner\'s action: they still act that round. Not on themselves. It protects the crew: a down that would bleed on committed risk is undone once, so committed is a little safer without being free. Gate a draft (tech 8, suits a tech; a medic reads medical). Numbers are drafts until a sim.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Today: Vex stays down', note: 'For comparison: Guard D\'s shot drops Vex, and Vex stays down for the rest of the fight unless a medic stabilises or carries them. On committed risk a downed runner may start to bleed after two rounds.',
        async play(u) { await wait(500); await vexDown(u); await wait(2200); } },
      { id: 'paddles', tag: 'Proposal', name: 'Defib paddles', note: 'Hands on: Kade dashes to Vex, two paddles come down on the chest, CLEAR, a white-blue jolt arches the body, a heartbeat spike runs over them, and Vex rises; Kade steps back to where they stood. About 1.8 s: a showcase beat for a once-a-fight save, and it reads plainly as medicine.',
        async play(u) {
          const tag = await vexDown(u); await wait(250);
          const k = u.tok.K; const home = k.pos; const beside = [P(u, 'V')[0] - 16, P(u, 'V')[1] + 6];
          await moveTo(k, beside, 300);
          const v = P(u, 'V'); const pads = [el('rect', { x: v[0] - 9, y: v[1] - 14, width: 6, height: 4, rx: 1, fill: '#d8dde6' }, u.fx), el('rect', { x: v[0] + 3, y: v[1] - 14, width: 6, height: 4, rx: 1, fill: '#d8dde6' }, u.fx)];
          await tween(160, (e) => pads.forEach((p) => p.setAttribute('transform', `translate(0 ${8 * e})`)), ease.in);
          const c = word(u, [v[0], v[1] - 20], 'CLEAR', HOT); await wait(180);
          jolt(u, 'V'); await arc(u, [v[0] - 6, v[1] - 4], [v[0] + 6, v[1] - 4], 220, 2);
          const ecg = el('polyline', { fill: 'none', stroke: GREEN, 'stroke-width': 1.3, points: '' }, u.fx);
          const pts = [[-22, 0], [-8, 0], [-5, -8], [-2, 8], [1, -3], [4, 0], [22, 0]].map(([x, y]) => [v[0] + x, v[1] - 22 + y]);
          await tween(320, (e) => { const n = Math.max(2, Math.ceil(pts.length * e)); ecg.setAttribute('points', pts.slice(0, n).map((p) => p.join(',')).join(' ')); });
          pads.forEach((p) => p.remove()); fade(c, 200); fade(ecg, 500);
          await vexUp(u, tag);
          await moveTo(k, home, 320); await wait(1500);
        } },
      { id: 'arc', tag: 'Proposal', name: 'Arc across the floor', note: 'Quick and electric: Kade does not move. A crackling arc leaps from Kade\'s hand to Vex where they fell, Vex convulses in a cyan ring of sparks and snaps upright. About 0.9 s, close to an ordinary shot: it never stalls the round, and the arc tells you who saved whom.',
        async play(u) {
          const tag = await vexDown(u); await wait(200);
          ring(u, P(u, 'K'), ZAP, 12, 220, 1.4);
          await arc(u, P(u, 'K'), P(u, 'V'), 340, 1.8);
          await jolt(u, 'V');
          await vexUp(u, tag, 220);
          word(u, [P(u, 'V')[0], P(u, 'V')[1] - 20], 'JUMP START'); await wait(1800);
        } },
      { id: 'tether', tag: 'Proposal', name: 'Flatline, then a pulse', note: 'Tells the story of the save: as Vex goes down, a flat green heart line appears over them. Kade taps a wrist rig, a pulse of light races along a thin cable that whips out to Vex, the flat line kicks into a beat, BEEP, and Vex rises. About 1.5 s; the flatline makes "they would have stayed down" plain before the save.',
        async play(u) {
          const tag = await vexDown(u);
          const v = P(u, 'V'); const line = el('polyline', { fill: 'none', stroke: GREEN, 'stroke-width': 1.2, points: `${v[0] - 16},${v[1] - 22} ${v[0] + 16},${v[1] - 22}`, opacity: 0.8 }, u.fx);
          await wait(350);
          const k = P(u, 'K'); ring(u, [k[0] + 8, k[1]], ZAP, 8, 200, 1.2);
          const cable = el('path', { fill: 'none', stroke: '#9aa3b2', 'stroke-width': 0.8 }, u.fx);
          const mid = [(k[0] + v[0]) / 2, Math.max(k[1], v[1]) + 18];
          await tween(260, (e) => { const end = lerp(k, v, e); cable.setAttribute('d', `M${k[0]} ${k[1]} Q${mid[0]} ${mid[1]} ${end[0]} ${end[1]}`); }, ease.out);
          const dot = el('circle', { r: 2.4, fill: HOT }, u.fx);
          await tween(300, (e) => { const q = (1 - e) * (1 - e), w = 2 * (1 - e) * e, z = e * e; dot.setAttribute('cx', q * k[0] + w * mid[0] + z * v[0]); dot.setAttribute('cy', q * k[1] + w * mid[1] + z * v[1]); });
          dot.remove(); jolt(u, 'V');
          line.setAttribute('points', [[-16, 0], [-6, 0], [-3, -9], [0, 8], [3, -4], [6, 0], [16, 0]].map(([x, y]) => `${v[0] + x},${v[1] - 22 + y}`).join(' '));
          const b = word(u, [v[0] + 22, v[1] - 30], 'BEEP', GREEN);
          await vexUp(u, tag);
          fade(cable, 400); fade(line, 700); fade(b, 700); await wait(1600);
        } },
    ],
  });
})();
