// The shotgun into a paper drone swarm (2026-12-09; drafts/PROPOSAL-weapon-types.md sections 5 and 6). Picture only.
// The scene's four guards are swapped for a paper swarm: ten small drones in two loose groups, 10 HP each, no plate, down in one hit.
// Vex carries the shotgun and fires twice. Today the stage would draw a gun's single tracer, one body at a time; the proposals show a
// spread that drops several of one group in one beat, each in its own idea.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, bolt, el, label, ease, lerp, fade, dmg } = Kit;
  const S = 'V', ORANGE = '#ffb347', BODY = '#ff8a98';
  // Two loose groups: the near one (the shotgun's first blast) and the far one.
  const NEAR = [[214, 118], [228, 136], [206, 146], [240, 112], [232, 158]];
  const FAR = [[282, 62], [300, 84], [270, 92], [318, 60], [296, 112]];

  function swarm(u) {
    for (const id of ['g1', 'g2', 'g3', 'g4']) u.tok[id].g.style.display = 'none';
    return [...NEAR, ...FAR].map((at, i) => {
      const g = el('g', { transform: `translate(${at[0]} ${at[1]})` }, u.fx0);
      el('circle', { r: 4, fill: '#2a1418', stroke: BODY, 'stroke-width': 1.2 }, g);
      const rot = el('path', { d: 'M-7 0H7M0 -7V7', stroke: BODY, 'stroke-width': 0.8, opacity: 0.7 }, g);
      const o = { g, rot, pos: at, home: at, up: true, i, spin: 0 };
      const loop = () => { if (!g.isConnected) return; o.spin += 37; rot.setAttribute('transform', `rotate(${o.spin})`); if (o.up) { const dy = Math.sin((performance.now() / 300) + i) * 1.5; g.setAttribute('transform', `translate(${o.pos[0]} ${o.pos[1] + dy}) rotate(${o.tilt || 0})`); } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
      return o;
    });
  }
  // A drone going down: it stops, tips, drops a little with a few rotor bits and fades to a dark mark.
  const pop = (u, d, push = [0, 0]) => {
    d.up = false; sparks(u, d.pos, '#fff3b0', 5, 7, 260);
    const from = d.pos, to = [from[0] + push[0], from[1] + push[1] + 8];
    for (let k = 0; k < 3; k++) { const b = el('line', { stroke: BODY, 'stroke-width': 1, 'stroke-linecap': 'round' }, u.fx); const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 8; tween(520, (t) => { const p = [from[0] + Math.cos(a) * r * t, from[1] + Math.sin(a) * r * t + 10 * t * t]; b.setAttribute('x1', p[0] - 2); b.setAttribute('y1', p[1]); b.setAttribute('x2', p[0] + 2); b.setAttribute('y2', p[1]); b.style.opacity = 1 - t; }).then(() => b.remove()); }
    return tween(420, (t) => { const p = lerp(from, to, ease.out(t)); d.pos = p; d.g.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${70 * t})`); d.g.style.opacity = 1 - 0.7 * t; });
  };
  // A drone caught at the edge of the spread: a few sparks, a small knock, a wobble, and a bar under it showing what is left (it stays up).
  const graze = (u, d, n, left, from) => {
    sparks(u, d.pos, '#cfd6e0', 3, 5, 200); float(u, d.pos, '−' + n, '#ffb0b8'); knock(d, away(from, d.pos, 5));
    let bar = d.bar; if (!bar) { el('rect', { x: -6, y: 7, width: 12, height: 1.8, fill: '#222' }, d.g); bar = d.bar = el('rect', { x: -6, y: 7, width: 12, height: 1.8, fill: BODY }, d.g); }
    tween(300, (t) => bar.setAttribute('width', 12 * (1 - (1 - left) * t)));
    tween(700, (t) => d.rot.setAttribute('opacity', 0.7 * (0.35 + 0.65 * Math.abs(Math.cos(t * 18)))));
    return tween(600, (t) => { d.tilt = 22 * Math.sin(t * 20) * (1 - t); });
  };
  const inCone = (a, c, p) => { let d = Math.atan2(p[1] - a[1], p[0] - a[0]) - c.base; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) <= c.h; };
  // The pump card's brass shell, kicked out behind the shooter and left by their feet.
  const shell = (u, a) => { const sh = el('rect', { width: 4, height: 2, fill: '#d9b350', rx: 0.5 }, u.fx); const s0 = [a[0] - 4, a[1] - 6]; return tween(520, (t) => { const x = s0[0] - 16 * t, y = s0[1] - 14 * Math.sin(t * Math.PI) + 18 * t; sh.setAttribute('x', x); sh.setAttribute('y', y); sh.setAttribute('transform', `rotate(${t * 400} ${x + 2} ${y + 1})`); }); };
  const knock = (d, v) => { const from = d.pos, to = [from[0] + v[0], from[1] + v[1]]; return tween(260, (t) => { d.pos = lerp(from, to, ease.out(t)); }); };
  const away = (a, b, n) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [(dx / l) * n, (dy / l) * n]; };
  const tally = (u, at, text) => { const t = label(u, at, text, ORANGE); t.style.fontSize = '10px'; t.setAttribute('text-anchor', 'middle'); tween(1000, (e) => { t.setAttribute('y', at[1] - e * 8); t.style.opacity = e < 0.7 ? 1 : 1 - (e - 0.7) / 0.3; }).then(() => t.remove()); };
  const recoil = (u) => { const o = u.tok[S], [x, y] = o.pos; return tween(240, (t) => o.g.setAttribute('transform', `translate(${x - 5 * Math.sin(t * Math.PI)} ${y + 2 * Math.sin(t * Math.PI)})`)); };
  // The cone from a toward the middle of a group: a wedge of light (half-angle deg, length len).
  const cone = (u, a, toward, deg = 18, len = 150) => { const base = Math.atan2(toward[1] - a[1], toward[0] - a[0]), h = (deg * Math.PI) / 180; const p1 = [a[0] + Math.cos(base - h) * len, a[1] + Math.sin(base - h) * len], p2 = [a[0] + Math.cos(base + h) * len, a[1] + Math.sin(base + h) * len]; const w = el('path', { d: `M${a[0]} ${a[1]}L${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}Z`, fill: ORANGE, opacity: 0 }, u.fx); tween(260, (t) => (w.style.opacity = 0.35 * (1 - t))).then(() => w.remove()); return { base, h, len }; };
  const mid = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

  Kit.ability({
    id: 'shotgun', name: 'Shotgun into a paper drone swarm',
    added: '2026-12-09', inGame: true, chosen: ['close', 'far'], // built 2026-12-16 (ui/fightstage.js coneBlast)
    // How the game would word it (draft, 2026-12-12): the shop card, the word over the token, the round screen, the fight feed. Not built: the stat it rolls on and the numbers wait for /add-weapon and the sims.
    text: {
      title: "Shotgun",
      slot: "Weapon",
      needs: "Shooting",
      word: ["Point-blank", "Spread"],
      desc: "A gun with a wide spread, fired on Shooting. Point-blank (in a room, or in among a group) it hits its target hard and the spread hits up to two more in that group. From range the spread reaches the whole group but does less to each: the nearest may drop, and the rest usually stay up. Armour plates stop most of it. If the group is out of reach, they spend a round moving in first.",
      rows: [["Round screen", ["{who} runs in among {enemies} this round and fires next round.", "{who} fires point-blank into {enemies}.", "{who} fires at {enemies} from range: the spread reaches them all, but thinly."]]],
      feed: ["{who} fires point-blank into {enemies}.", "{who}’s spread peppers {enemies} from range; {enemy} goes down and the rest stay up.", "{who}’s spread peppers {enemies} from range, and they all stay up.", "The pellets crack {enemy}’s plate."],
    },
    decided: 'Run in, point-blank and From range: spread thin, with the pump card’s recoil and brass shell on every blast (owner, 2026-12-09). Damage falls off with distance; everyone in the cone is hit. Not built yet: waits for the shotgun item (/add-weapon) and the paper swarms.',
    rules: 'Owner, 2026-12-13: the shot is a real cone, worked out on the fight map: every enemy inside it is hit, and one close by takes the full damage, less with distance (draft numbers to come; this replaces the group count below). Earlier proposal (drafts/PROPOSAL-weapon-types.md 5, 6): a spread; one shot hits 2-3 bodies of the same group, each hit smaller; plates stop most of it. The paper swarm: many small drones of 10 HP, no plate, a poor aim, down in one hit. Vex fires twice: the near group, then the far one (fewer reach at range).',
    variants: [
      { id: 'now', tag: 'Now', name: 'A gun’s tracer, one at a time', note: 'What the stage draws for any gun today: one tracer, one body down. Against ten bodies that is ten rounds of the same picture: the reason a paper swarm needs a weapon that hits a group.',
        async play(u) { const ds = swarm(u); await wait(400); for (const d of [ds[0], ds[5]]) { const a = P(u, S); sparks(u, a, '#fff3b0', 5, 6, 200); await bolt(u, a, d.pos, '#fff3b0', 240, 1.6); pop(u, d); float(u, d.pos, '−10', '#ffb0b8'); await wait(700); } await wait(500); } },
      { id: 'cone', tag: 'Proposal', name: 'Cone blast', note: 'A wedge of orange light from the barrel, a fan of short pellet streaks inside it, the bodies in the cone drop together and the ones at its edge are shoved back. One beat for the whole shot (about 500 ms), "×3" over the group. At range the cone is longer and thinner and only two fall. Staging needs the group’s bodies close enough to share a cone (the map already groups enemies).',
        async play(u) {
          const ds = swarm(u); await wait(400);
          for (const [grp, kills, edge, deg] of [[ds.slice(0, 5), [0, 1, 3], [2, 4], 20], [ds.slice(5), [5, 7], [6, 9], 11]]) {
            const a = P(u, S), m = mid(grp.map((d) => d.pos)); const c = cone(u, a, m, deg, 220);
            recoil(u); sparks(u, a, ORANGE, 7, 9, 220);
            for (let k = 0; k < 7; k++) { const an = c.base + (Math.random() * 2 - 1) * c.h, l = 120 + Math.random() * 70; bolt(u, a, [a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l], '#ffe0a8', 160, 1); }
            await wait(150); for (const i of kills) pop(u, ds[i], away(a, ds[i].pos, 8)); for (const i of edge) knock(ds[i], away(a, ds[i].pos, 7));
            tally(u, [m[0], m[1] - 20], '×' + kills.length); await wait(1000);
          }
          await wait(400);
        } },
      { id: 'pump', tag: 'Proposal', name: 'Pump, boom, shell', note: 'The weapon’s rhythm is the look: a short pump (Vex rocks back), a heavy muzzle burst, the hits land a hair apart left to right like a spray, and a brass shell kicks out and bounces by Vex’s feet. About 700 ms a shot, a little longer, but the pump reads as "shotgun" even at a glance on a busy map. Shells pile up as a record of how much Vex fired.',
        async play(u) {
          const ds = swarm(u); await wait(400);
          for (const [kills] of [[[0, 1, 3]], [[5, 7]]]) {
            const a = P(u, S); await recoil(u); await wait(80);
            const fl = el('circle', { cx: a[0] + 12, cy: a[1] - 4, r: 2, fill: '#fff3b0' }, u.fx); tween(180, (t) => { fl.setAttribute('r', 2 + 9 * t); fl.style.opacity = 1 - t; }).then(() => fl.remove());
            for (const [j, i] of kills.entries()) { await wait(45); bolt(u, a, ds[i].pos, '#ffe0a8', 140, 1.1); setTimeout(() => { pop(u, ds[i], away(a, ds[i].pos, 6)); float(u, ds[i].pos, '−10', '#ffb0b8'); }, 140); }
            const sh = el('rect', { width: 4, height: 2, fill: '#d9b350', rx: 0.5 }, u.fx); const s0 = [a[0] - 4, a[1] - 6]; await tween(520, (t) => { const x = s0[0] - 16 * t, y = s0[1] - 14 * Math.sin(t * Math.PI) + 18 * t; sh.setAttribute('x', x); sh.setAttribute('y', y); sh.setAttribute('transform', `rotate(${t * 400} ${x + 2} ${y + 1})`); });
            await wait(600);
          }
          await wait(500);
        } },
      { id: 'shock', tag: 'Proposal', name: 'Shock front', note: 'The blast as a wall: a bright arc of force rolls out from the barrel across the group and everything it touches is flung back and tumbles out, spinning. Reads as raw close-range power more than pellets, and the fall-off at range is clear (the arc weakens, only two tumble). About 600 ms. The arc covers bodies near each other that the rules might not count as one group, so the picture has to follow the rules’ group exactly.',
        async play(u) {
          const ds = swarm(u); await wait(400);
          for (const [grp, kills, str] of [[ds.slice(0, 5), [0, 1, 3], 1], [ds.slice(5), [5, 7], 0.5]]) {
            const a = P(u, S), m = mid(grp.map((d) => d.pos)), base = Math.atan2(m[1] - a[1], m[0] - a[0]); recoil(u);
            const arc = el('path', { fill: 'none', stroke: ORANGE, 'stroke-width': 3 * str + 1, 'stroke-linecap': 'round' }, u.fx);
            const reach = Math.hypot(m[0] - a[0], m[1] - a[1]) + 20;
            await tween(320, (t) => { const r = 14 + reach * t, h = 0.42; const p1 = [a[0] + Math.cos(base - h) * r, a[1] + Math.sin(base - h) * r], p2 = [a[0] + Math.cos(base + h) * r, a[1] + Math.sin(base + h) * r]; arc.setAttribute('d', `M${p1[0]} ${p1[1]}A${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`); arc.style.opacity = 1 - 0.6 * t; }, ease.out);
            fade(arc, 160); for (const i of kills) pop(u, ds[i], away(a, ds[i].pos, 16 * str + 6)); for (const d of grp) if (d.up) knock(d, away(a, d.pos, 5));
            tally(u, [m[0], m[1] - 20], '×' + kills.length); await wait(1000);
          }
          await wait(400);
        } },
      { id: 'close', tag: 'Proposal', name: 'Run in, point-blank', note: 'The owner’s rule: close is devastating. Round 1 Vex spends the round closing in (the close fighters’ rule, shown in the preview) and stands at the near group, as the map already stands anyone in among a group. Round 2 the point-blank blast: a short, wide flash, three thrown back hard, and the last two of that group break and scatter (per-group flee). The same blast carries on: drones of the far group that sit inside the cone take a few stray pellets (−3), wobble and stay up with a bar showing what is left (owner: far away, still caught, not all dead). About 1.2 s for the blast; the run in plays as an ordinary move.',
        async play(u) {
          const ds = swarm(u); const rt = (n, w) => { const t = label(u, [62, 228], `ROUND ${n} · ${w}`, '#8b93a3'); t.style.fontSize = '8px'; return t; };
          const v = u.tok[S], from = v.pos, near = ds.slice(0, 5), m = mid(near.map((d) => d.pos)), stand = lerp(m, from, 34 / Math.hypot(m[0] - from[0], m[1] - from[1]));
          let r = rt(1, 'CLOSING IN'); await wait(300); await tween(650, (t) => { const p = lerp(from, stand, ease.io(t)); v.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }); v.pos = stand; await wait(500); r.remove();
          r = rt(2, 'POINT-BLANK'); await wait(250); const a = v.pos;
          await recoil(u); const c = cone(u, a, m, 34, 70); shell(u, a); sparks(u, a, ORANGE, 10, 12, 240); const fl = el('circle', { cx: a[0], cy: a[1], r: 4, fill: '#fff3b0' }, u.fx); tween(220, (t) => { fl.setAttribute('r', 4 + 18 * t); fl.style.opacity = 1 - t; }).then(() => fl.remove());
          for (let k = 0; k < 9; k++) { const an = c.base + (Math.random() * 2 - 1) * c.h, l = 50 + Math.random() * 30; bolt(u, a, [a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l], '#ffe0a8', 110, 1.3); }
          await wait(110); for (const i of [0, 1, 3]) { pop(u, ds[i], away(a, ds[i].pos, 26)); float(u, ds[i].pos, '−18', '#ffb0b8'); }
          tally(u, [m[0], m[1] - 22], '×3');
          // The same blast carries on into the far group behind: whoever is in the cone takes a few stray pellets and stays up.
          await wait(160); for (const d of ds.slice(5)) if (inCone(a, { base: c.base, h: c.h * 1.15 }, d.pos)) { bolt(u, a, d.pos, '#c9a878', 140, 0.6); graze(u, d, 3, 0.7, a); }
          await wait(600);
          const brk = label(u, [m[0] + 30, m[1] + 30], 'BREAKS', '#8b93a3'); brk.style.fontSize = '9px';
          for (const i of [2, 4]) { const d = ds[i], f = d.pos, to = [f[0] + 90, f[1] + (i === 2 ? -40 : 30)]; tween(700, (t) => { d.pos = lerp(f, to, ease.in(t)); d.g.style.opacity = 1 - t; }); }
          await wait(1200); fade(brk, 300); r.remove(); await wait(300);
        } },
      { id: 'far', tag: 'Proposal', name: 'From range: spread thin', note: 'The other half of the rule, after the owner’s note that far away should still be caught in the blast, just not killed. Only the far group is up. The cone is wide and faint, but it reaches: every drone inside it takes pellets by how close it is. The nearest takes enough (−10) and drops; the others take −3 to −5, jolt, wobble and stay up with a bar showing what is left; a few pellets puff short. One shot touches the whole group and kills one, where point-blank kills three. About 500 ms, like an ordinary shot.',
        async play(u) {
          const ds = swarm(u); ds.slice(0, 5).forEach((d) => d.g.remove()); await wait(400); const a = P(u, S), far = ds.slice(5), m = mid(far.map((d) => d.pos));
          await recoil(u); const c = cone(u, a, m, 20, 230); shell(u, a); sparks(u, a, ORANGE, 5, 6, 200);
          for (let k = 0; k < 7; k++) { const an = c.base + (Math.random() * 2 - 1) * c.h, l = 120 + Math.random() * 60, end = [a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l]; bolt(u, a, end, '#c9a878', 180, 0.7); setTimeout(() => { const p = el('circle', { cx: end[0], cy: end[1], r: 1.5, fill: '#8b93a3' }, u.fx); tween(400, (t) => { p.setAttribute('r', 1.5 + 3 * t); p.style.opacity = 0.7 * (1 - t); }).then(() => p.remove()); }, 180); }
          // Damage by distance: sort the caught drones nearest first.
          const caught = far.filter((d) => inCone(a, c, d.pos)).sort((p, q) => Math.hypot(p.pos[0] - a[0], p.pos[1] - a[1]) - Math.hypot(q.pos[0] - a[0], q.pos[1] - a[1]));
          for (const d of caught) bolt(u, a, d.pos, '#e8c890', 200, 0.8);
          await wait(220); let hits = 0;
          caught.forEach((d, k) => { setTimeout(() => { if (k === 0) { pop(u, d, away(a, d.pos, 10)); float(u, d.pos, '−10', '#ffb0b8'); } else graze(u, d, [5, 4, 3, 3][k - 1] || 3, [0.5, 0.6, 0.7, 0.7][k - 1] || 0.7, a); }, k * 60); hits++; });
          await wait(300); tally(u, [m[0] - 10, m[1] - 30], `${hits} HIT · 1 DOWN`);
          const t = label(u, [m[0] - 24, m[1] + 46], 'LONG RANGE · SPREAD THIN', '#8b93a3'); t.style.fontSize = '9px'; t.setAttribute('text-anchor', 'middle'); await wait(1400); fade(t, 300); await wait(300);
        } },
    ],
  });
})();
