// Frost Grenade (2026-12-11; drafts/PROPOSAL-elements.md 4.4, the cryo grenade). Picture only; the picked look (Canister and cloud) is built.
// The scene on every card: Guards A, B and C stand together (one group, a dashed ring round them); Guard D is another group.
// Each guard aims at a runner with its chance shown. Mara throws the grenade at A, B and C instead of shooting: all three are
// chilled, so their shots this round are held (SHOT HELD) and come a round late. D is not in the group and shoots as usual.
// The last card is the payoff for any look: next round, Kade's Ice Rounds hit on a chilled guard freezes it, and Vex shatters it.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, setHp, fade, bolt, ease, el, label, lerp, threat, arcPt } = Kit;
  const ICE = '#8fdcff', FROST = '#e4f7ff';
  const GROUP = ['g1', 'g2', 'g3'];
  const AIMS = [['g1', 'K', 60], ['g2', 'M', 55], ['g3', 'J', 75], ['g4', 'V', 50]];

  // The threats as the round screen shows them, the chance over each shooter, and the group's dashed ring.
  function setup(u) {
    el('ellipse', { cx: 280, cy: 88, rx: 54, ry: 44, fill: 'none', stroke: '#5b6372', 'stroke-width': 1, 'stroke-dasharray': '3 4' }, u.fx0);
    const g = label(u, [228, 40], 'ONE GROUP', '#8b93a3'); g.style.fontSize = '7px';
    const out = {};
    for (const [id, t, c] of AIMS) {
      const line = threat(u, id, t); const at = P(u, id);
      const n = label(u, [at[0], at[1] - 16], c + '%', '#ff8a98'); n.style.fontSize = '9px'; n.setAttribute('text-anchor', 'middle');
      out[id] = { line, n };
    }
    return out;
  }
  // Frost on a token (as Ice Rounds draws it in the game): a pale rim with six short crystals growing outward. Stays.
  function frost(u, id, ms = 450) {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    const rim = el('circle', { r: 11.5, fill: 'rgba(143,220,255,.18)', stroke: ICE, 'stroke-width': 1.4 }, g);
    const spikes = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6 + 0.3; spikes.push([el('line', { stroke: FROST, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g), a]); }
    tween(ms, (e) => { for (const [l, a] of spikes) { l.setAttribute('x1', Math.cos(a) * 11); l.setAttribute('y1', Math.sin(a) * 11); l.setAttribute('x2', Math.cos(a) * (11 + 5 * e)); l.setAttribute('y2', Math.sin(a) * (11 + 5 * e)); } rim.style.opacity = e; }, ease.out);
    return g;
  }
  // A guard's aim going cold: pale, its dashes still, its chance greyed; SHOT HELD under the token.
  function hold(u, th, id, tag = true) {
    const o = th[id]; const l = o.line.querySelector('line'); const c = o.line.querySelector('circle');
    l.setAttribute('stroke', ICE); c.setAttribute('stroke', ICE); l.setAttribute('stroke-dasharray', '1.5 4'); o.n.style.fill = ICE;
    if (tag) { const t = label(u, [P(u, id)[0], P(u, id)[1] + 26], 'SHOT HELD', ICE); t.style.fontSize = '7px'; t.setAttribute('text-anchor', 'middle'); }
  }
  // The canister: a small pale capsule along an arc from the thrower.
  async function lob(u, from, to, ms = 520, bow = 0.35) {
    const a = P(u, from); const c = el('rect', { x: -2.5, y: -1.6, width: 5, height: 3.2, rx: 1, fill: FROST, stroke: ICE, 'stroke-width': 0.6 }, u.fx);
    await tween(ms, (e) => { const p = arcPt(a, to, bow, e); c.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${e * 540})`); }, ease.io);
    return c;
  }
  // Guard D (another group) fires as usual: its shot at Vex grazes.
  async function dShoots(u) { await bolt(u, P(u, 'g4'), P(u, 'V'), '#ff8a98', 200, 1.2); sparks(u, P(u, 'V'), '#ff8a98', 4, 6, 220); float(u, P(u, 'V'), '−6', '#ffb0b8'); dmg(u, 'V', 6); shake(u, 'V', 200); }
  const MID = [278, 90]; // where the canister lands: the middle of the group

  Kit.ability({
    id: 'frostgrenade', name: 'Frost Grenade',
    added: '2026-12-11', inGame: true, chosen: ['cloud'],
    decided: 'Canister and cloud, billowing (owner, 2026-12-11: "more cloud like", then "yes build it"). Built the same day: ui/fightstage.js frostCloud (step frostCloud), the move in data/builds.js MOVES.frostGrenade.',
    rules: 'Proposal (drafts/PROPOSAL-elements.md 4.4, the cryo grenade): a move, once a fight, used instead of an attack. It chills every enemy in one group and does no damage: each one\'s shot this round is held and comes a round late (as Ice Rounds\' chill). Carried with Ice Rounds, the next Ice Rounds hit on any of them freezes it (a second chill), which today\'s fights almost never give.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Not drawn yet (Ice Rounds\' frost on each)', note: 'Nothing like it is built. The least the stage could do with what exists: a plain throw line to the group, then Ice Rounds\' frost on A, B and C at once and SHOT HELD under each, D shooting as usual. Cheap (no new drawing), but nothing shows it was one throw that reached three bodies: it reads as three chills from nowhere.',
        async play(u) {
          const th = setup(u); await wait(600);
          await bolt(u, P(u, 'M'), MID, FROST, 300, 1.4);
          for (const id of GROUP) { frost(u, id); hold(u, th, id); }
          await wait(800); await dShoots(u); await wait(1000);
        } },
      { id: 'cloud', tag: 'Proposal', name: 'Canister and cloud (billowing, second draft)', note: 'The owner\'s pick, redrawn as a real cloud (owner, 2026-12-11: "more cloud like"). Mara lobs a canister into the middle of the group; it lands, spins and hisses a jet of vapour, then a soft white cloud billows out low along the ground: rounded puffs roll outward and swell, their edges ragged and churning, pale blue at the rim and white at the heart. Each guard frosts as the rolling edge reaches it (nearest first), its aim pale and still, SHOT HELD. The cloud then drifts a little and thins away over about two seconds while D, outside it, shoots as usual. Cost: about 2.8 s (a once-a-fight move earns the beat); the cloud covers the tokens for about a second on a phone, then thins so they show through.',
        async play(u, svg) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', MID); ring(u, MID, FROST, 10, 260, 1.4);
          // The cloud: soft circles inside one group, blurred and churned by an animated turbulence filter, so the edges billow.
          const fid = 'fgc' + Math.floor(Math.random() * 1e9);
          const defs = el('defs', {}, u.fx0);
          const f = el('filter', { id: fid, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
          const turb = el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.045 0.07', numOctaves: 3, seed: 4, result: 'n' }, f);
          const disp = el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, f);
          el('feGaussianBlur', { in: 'd', stdDeviation: 2.2 }, f);
          const cloud = el('g', { filter: `url(#${fid})` }, u.fx);
          const rim = el('g', {}, cloud), core = el('g', {}, cloud);
          const puffs = [];
          const N = 26;
          for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
            const reach = i < 6 ? 6 + Math.random() * 10 : 26 + Math.random() * 30; // a dense heart, then the rolling edge
            const r1 = i < 6 ? 14 + Math.random() * 5 : 9 + Math.random() * 8;
            const born = i < 6 ? i * 40 : 140 + Math.random() * 520;
            const outer = reach > 30;
            const c = el('circle', { cx: MID[0], cy: MID[1], r: 1, fill: outer ? '#cdeeff' : '#f4fbff', opacity: 0 }, outer ? rim : core);
            puffs.push({ c, a, reach, r1, born, peak: outer ? 0.55 : 0.75, drift: 4 + Math.random() * 6 });
          }
          // The hiss: a short jet of fast small puffs off the canister before the cloud.
          for (let i = 0; i < 6; i++) setTimeout(() => {
            const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.4; const j = el('circle', { cx: MID[0], cy: MID[1], r: 1.2, fill: FROST, opacity: 0.8 }, u.fx);
            tween(380, (e) => { j.setAttribute('cx', MID[0] + Math.cos(a) * 16 * e); j.setAttribute('cy', MID[1] + Math.sin(a) * 16 * e); j.setAttribute('r', 1.2 + 3 * e); j.style.opacity = 0.8 * (1 - e); }).then(() => j.remove());
          }, i * 45 * Kit.st.S);
          await wait(220);
          const reachOf = GROUP.map((id) => [id, Math.hypot(P(u, id)[0] - MID[0], (P(u, id)[1] - MID[1]) / 0.72)]).sort((x, y) => x[1] - y[1]);
          const done = new Set();
          const T = 2800, ROLL = 1100; // the cloud rolls out for ROLL ms, then drifts and thins to T
          await tween(T, (e) => {
            const ms = e * T;
            disp.setAttribute('scale', (6 + 6 * Math.min(1, ms / ROLL)).toFixed(1));
            turb.setAttribute('baseFrequency', `${(0.045 + 0.01 * Math.sin(ms / 260)).toFixed(4)} ${(0.07 + 0.012 * Math.cos(ms / 310)).toFixed(4)}`);
            let edge = 0;
            for (const p of puffs) {
              const t = Math.max(0, Math.min(1, (ms - p.born) / (ROLL - p.born * 0.4)));
              const k = ease.out(t);
              const wind = Math.max(0, ms - ROLL) / (T - ROLL); // after the roll, a slow drift to the right and up
              const x = MID[0] + Math.cos(p.a) * p.reach * k + wind * p.drift;
              const y = MID[1] + Math.sin(p.a) * p.reach * k * 0.72 - wind * 3;
              const r = 1 + (p.r1 - 1) * k + wind * 4;
              p.c.setAttribute('cx', x.toFixed(1)); p.c.setAttribute('cy', y.toFixed(1)); p.c.setAttribute('r', r.toFixed(1));
              p.c.style.opacity = (p.peak * Math.min(1, t * 2.5) * (1 - wind)).toFixed(3);
              edge = Math.max(edge, p.reach * k + r * 0.6);
            }
            for (const [id, d] of reachOf) if (!done.has(id) && ms < ROLL * 1.2 && d <= edge) { done.add(id); frost(u, id, 350); hold(u, th, id); }
            if (ms > ROLL && can.parentNode) can.remove();
            if (ms > ROLL * 1.2) for (const [id] of reachOf) if (!done.has(id)) { done.add(id); frost(u, id, 350); hold(u, th, id); }
            if (ms > ROLL + 300 && !u._dShot) { u._dShot = true; dShoots(u); }
          }, ease.lin);
          cloud.remove(); defs.remove();
          await wait(700);
        } },
      { id: 'sheet', tag: 'Proposal', name: 'Frost runs along the ground', note: 'The canister skids in low and bursts on the floor; frost races out from it along the ground as branching crystal lines, one to each guard of the group. Each guard\'s feet ice over as its branch arrives (nearest first), a small crack and SHOT HELD. The frost lines stay on the floor, faint, for the round. Shows the group as joined by the cold, one throw reaching each body in turn; nothing covers the tokens. Cost: about 2 s and a drawing on the floor under the tokens.',
        async play(u) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', MID, 480, 0.12); can.remove();
          ring(u, MID, ICE, 14, 300, 1.6); sparks(u, MID, FROST, 6, 8, 300);
          const reach = GROUP.map((id) => [id, Math.hypot(P(u, id)[0] - MID[0], P(u, id)[1] - MID[1])]).sort((a, b) => a[1] - b[1]);
          const lines = [];
          await Promise.all(reach.map(async ([id, d], k) => {
            await wait(k * 90);
            const b = P(u, id); const feet = [b[0], b[1] + 9];
            const mid = lerp(MID, feet, 0.5); const kink = [mid[0] + (k - 1) * 5, mid[1] + (k % 2 ? 4 : -4)];
            const path = el('path', { d: `M${MID[0]} ${MID[1]}L${kink[0]} ${kink[1]}L${feet[0]} ${feet[1]}`, fill: 'none', stroke: FROST, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, u.fx0);
            const len = path.getTotalLength(); path.style.strokeDasharray = `${len}`; path.style.strokeDashoffset = `${len}`;
            const twigs = [0.35, 0.65].map((t) => { const p = path.getPointAtLength(len * t); return el('path', { d: `M${p.x} ${p.y}l${3 + k} -4M${p.x} ${p.y}l-4 ${2 + k}`, stroke: ICE, 'stroke-width': 0.8, opacity: 0 }, u.fx0); });
            lines.push(path, ...twigs);
            await tween(380 + d * 4, (e) => { path.style.strokeDashoffset = `${len * (1 - e)}`; twigs.forEach((t, i) => { if (e > [0.35, 0.65][i]) t.setAttribute('opacity', 0.9); }); }, ease.out);
            sparks(u, feet, FROST, 4, 5, 220); frost(u, id, 300); hold(u, th, id); shake(u, id, 180);
          }));
          for (const l of lines) tween(1600, (e) => { l.style.opacity = 1 - 0.7 * e; });
          await wait(400); await dShoots(u); await wait(900);
        } },
      { id: 'flash', tag: 'Proposal', name: 'Flash freeze', note: 'One beat, as quick as a shot: the canister pops in the air over the group, a single hard white ring snaps out to the group\'s edge, and A, B and C frost at the same instant, GROUP CHILLED over them and their three aim lines pale and still at once. D shoots as usual. The cheapest and the clearest about "all of them, now"; it says less about how the cold got there. Cost: about 1 s.',
        async play(u) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', [MID[0], MID[1] - 10], 380, 0.3); can.remove();
          const flash = el('circle', { cx: MID[0], cy: MID[1] - 10, r: 4, fill: '#fff' }, u.fx);
          tween(260, (e) => { flash.setAttribute('r', 4 + 10 * e); flash.style.opacity = 1 - e; }).then(() => flash.remove());
          ring(u, MID, '#fff', 58, 320, 2.4);
          await wait(160);
          for (const id of GROUP) { frost(u, id, 200); hold(u, th, id, false); }
          const t = label(u, [MID[0], 28], 'GROUP CHILLED · SHOTS HELD', ICE); t.style.fontSize = '8px'; t.setAttribute('text-anchor', 'middle');
          await wait(700); await dShoots(u); await wait(900);
        } },
      { id: 'payoff', tag: 'Proposal', name: 'Then Ice Rounds freezes one (for any look above)', note: 'The next round, for whichever look is picked. A, B and C start frosted, their held shots now coming late (pale lines). Kade\'s Ice Rounds hit on C is a second chill: the ice block closes, FROZEN, BRITTLE, and C\'s late shot is lost. A and B\'s late shots land (Kade and Mara grazed). Vex\'s hit on C lands double and shatters it, and a shard carries into A. This is the combo the grenade exists for: today a guard dies before a second Ice Rounds hit can freeze it.',
        async play(u) {
          const th = setup(u);
          for (const id of GROUP) { frost(u, id, 1); hold(u, th, id, false); }
          for (const id of GROUP) { const t = label(u, [P(u, id)[0], P(u, id)[1] + 26], 'LATE', ICE); t.style.fontSize = '7px'; t.setAttribute('text-anchor', 'middle'); }
          await wait(800);
          await bolt(u, P(u, 'K'), P(u, 'g3'), ICE, 280, 2); sparks(u, P(u, 'g3'), FROST, 6, 8, 280); float(u, P(u, 'g3'), '−12', FROST); dmg(u, 'g3', 12);
          const [x, y] = P(u, 'g3'); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
          const hex = el('path', { d: 'M0 -15L13 -7.5L13 7.5L0 15L-13 7.5L-13 -7.5Z', fill: 'rgba(143,220,255,.28)', stroke: FROST, 'stroke-width': 1.5 }, g);
          await tween(320, (e) => { g.setAttribute('transform', `translate(${x} ${y}) scale(${0.4 + 0.6 * e})`); hex.style.opacity = e; }, ease.out);
          const cracks = el('path', { d: 'M-3 -13L1 -5L-4 2L2 9M1 -5L8 -2M-4 2L-10 5', fill: 'none', stroke: '#fff', 'stroke-width': 0.9 }, g);
          await th.g3.line.cancel('FROZEN', ICE);
          const bt = label(u, [x, y - 20], 'BRITTLE', FROST); bt.style.fontSize = '8px'; bt.setAttribute('text-anchor', 'middle');
          await wait(500);
          for (const [id, t] of [['g1', 'K'], ['g2', 'M']]) { bolt(u, P(u, id), P(u, t), ICE, 260, 1.2).then(() => { sparks(u, P(u, t), '#ff8a98', 4, 6, 220); float(u, P(u, t), '−6', '#ffb0b8'); dmg(u, t, 6); shake(u, t, 200); }); }
          await wait(700);
          await bolt(u, P(u, 'V'), [x, y], '#3de8d8', 220, 2.2); shake(u, 'g3', 250);
          float(u, [x, y], '−36 ×2', '#ffffff'); g.remove(); fade(bt, 300); setHp(u, 'g3', 0); u.tok.g3.g.style.opacity = 0.3;
          for (let i = 0; i < 14; i++) {
            const aimed = i < 4; const to = P(u, 'g1');
            const a = aimed ? Math.atan2(to[1] - y, to[0] - x) + (Math.random() - 0.5) * 0.3 : Math.random() * Math.PI * 2;
            const d = aimed ? Math.hypot(to[0] - x, to[1] - y) : 12 + Math.random() * 14;
            const s = el('path', { d: 'M0 -2.5L2 2L-2 1.5Z', fill: i % 2 ? FROST : ICE }, u.fx); const spin = Math.random() * 360;
            tween(aimed ? 520 : 800, (e) => { s.setAttribute('transform', `translate(${x + Math.cos(a) * d * e} ${y + Math.sin(a) * d * e + (aimed ? 0 : 9 * e * e)}) rotate(${spin + 400 * e})`); s.style.opacity = 1 - Math.max(0, (e - 0.6) / 0.4); }, ease.out).then(() => s.remove());
          }
          ring(u, [x, y], FROST, 26, 500, 2);
          await wait(520);
          sparks(u, P(u, 'g1'), FROST, 5, 6, 260); float(u, P(u, 'g1'), '−10', FROST); dmg(u, 'g1', 10); shake(u, 'g1', 200);
          await wait(1000);
        } },
    ],
  });
})();
