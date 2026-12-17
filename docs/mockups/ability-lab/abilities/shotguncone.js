// The shotgun's cone on a real fight map (2026-12-16; HANDOFF "The shotgun as a cone", design log 2026-12-13 "The shotgun fires a real cone").
// Picture only. The map and everyone's spot are the game's own (abilities/shotguncone-map.js, baked from core/fightmap.js layoutFight by
// docs/mockups/2026-12-16-shotgun-cone/cone.mjs): the Night Market's inside zone, round 2, with the positions the live view draws.
// The cone is worked out on those positions in front of you, the way the rules would: whoever's token is inside is caught, and the share
// of a full hit each takes is printed by them. The cards compare the draft numbers with two ways of closing in.
(function () {
  const { wait, tween, el, label, bolt, sparks, fade, dmg, ease, lerp } = Kit;
  const M = window.SHOTGUN_MAP || { h: 240, rects: [], crew: {}, foes: {}, beside: [0, 0], front: [0, 0], middle: [0, 0], draft: { deg: 25, reach: 160 }, frontDeg: 30 };
  const ORANGE = '#ffb347';
  const FULL = 60; // full damage this close (the draft)
  const EDGE = 0.25; // the share left at the cone's far edge (the draft)
  const share = (d, reach) => (d <= FULL ? 1 : Math.max(EDGE, 1 - ((1 - EDGE) * (d - FULL)) / (reach - FULL)));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const inCone = (from, aim, p, deg, reach) => {
    let da = Math.abs(Math.atan2(p[1] - from[1], p[0] - from[0]) - Math.atan2(aim[1] - from[1], aim[0] - from[0]));
    if (da > Math.PI) da = 2 * Math.PI - da;
    return dist(from, p) <= reach && da <= (deg * Math.PI) / 180;
  };
  const GROUP1 = ['A', 'B', 'C', 'D'];

  // The site as the fight map draws it, flat planes: the road, the stalls and crates (cover), the building and its room.
  const FILL = { road: '#12141a', bridge: '#1c2029', stall: '#3a2d22', crowd: '#2a2f3b', cover: '#2f3442', building: '#171a22', room: '#20242e', desk: '#2f3442' };
  const back = (g) => {
    el('rect', { x: 0, y: 0, width: 360, height: M.h, fill: '#0d0f14' }, g);
    for (const [cls, x, y, w, h] of M.rects) el('rect', { x, y, width: w, height: h, fill: FILL[cls] || '#1c2029' }, g);
    const t = el('text', { x: 6, y: M.h - 6, fill: '#5d6575', 'font-size': 8 }, g); t.textContent = 'NIGHT MARKET · INSIDE · ROUND 2 (the game’s own spots)';
  };
  const crew = { K: [...M.crew.K || [0, 0], 'Kade'], M: [...M.crew.M || [0, 0], 'Mara'], J: [...M.crew.J || [0, 0], 'Joss'], V: [...M.crew.V || [0, 0], 'Vex'] };
  const foes = Object.fromEntries(Object.entries(M.foes).map(([k, p]) => [k, [...p, k]]));

  // The cone as the round screen would show it before Go (shown equals used): the wedge to its reach, every enemy inside ringed with the
  // share of a full hit they would take, everyone else left plain. Returns who is caught, nearest first.
  function show(u, from, aim, deg, reach) {
    const base = Math.atan2(aim[1] - from[1], aim[0] - from[0]), h = (deg * Math.PI) / 180;
    const at = (a, r) => [from[0] + Math.cos(a) * r, from[1] + Math.sin(a) * r];
    const [p1, p2] = [at(base - h, reach), at(base + h, reach)];
    const [f1, f2] = [at(base - h, FULL), at(base + h, FULL)];
    const g = el('g', { opacity: 0 }, u.fx0);
    el('path', { d: `M${from[0]} ${from[1]}L${p1[0]} ${p1[1]}A${reach} ${reach} 0 0 1 ${p2[0]} ${p2[1]}Z`, fill: ORANGE, opacity: 0.1, stroke: ORANGE, 'stroke-width': 0.8, 'stroke-dasharray': '3 3' }, g);
    el('path', { d: `M${from[0]} ${from[1]}L${f1[0]} ${f1[1]}A${FULL} ${FULL} 0 0 1 ${f2[0]} ${f2[1]}Z`, fill: ORANGE, opacity: 0.16 }, g);
    tween(300, (t) => g.setAttribute('opacity', t));
    const caught = Object.keys(M.foes).map((k) => ({ k, p: M.foes[k], d: dist(from, M.foes[k]) })).filter((x) => inCone(from, aim, x.p, deg, reach)).sort((a, b) => a.d - b.d);
    for (const x of caught) {
      el('circle', { cx: x.p[0], cy: x.p[1], r: 13, fill: 'none', stroke: ORANGE, 'stroke-width': 1.2 }, g);
      const t = el('text', { x: x.p[0] + 14, y: x.p[1] - 8, fill: ORANGE, 'font-size': 8, 'font-weight': 700 }, g); t.textContent = Math.round(share(x.d, reach) * 100) + '%';
    }
    return { caught, g };
  }
  // The blast: a flash at the barrel, a pellet line to everyone caught, bars down by their share of a full hit (a full hit is half a bar here).
  async function blast(u, from, caught, reach) {
    sparks(u, from, ORANGE, 8, 10, 240);
    const fl = el('circle', { cx: from[0], cy: from[1], r: 4, fill: '#fff3b0' }, u.fx); tween(220, (t) => { fl.setAttribute('r', 4 + 14 * t); fl.style.opacity = 1 - t; }).then(() => fl.remove());
    for (const x of caught) bolt(u, from, x.p, '#ffe0a8', 160, 0.5 + share(x.d, reach));
    await wait(170);
    for (const x of caught) dmg(u, x.k, 20 * share(x.d, reach)); // the shares are already printed by each token
  }
  const move = async (u, to) => { const v = u.tok.V, from = v.pos; v.g.parentNode.append(v.g); /* drawn over anyone it stops beside */ await tween(650, (t) => { const p = lerp(from, to, ease.io(t)); v.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }); v.pos = to; };
  const sum = (u, text) => { const t = label(u, [6, 12], text, '#e9ecf2'); t.style.fontSize = '9px'; t.style.textAnchor = 'start'; return t; };
  const tally = (caught) => { const g1 = caught.filter((x) => GROUP1.includes(x.k)).length; return `${caught.length} CAUGHT: ${g1} OF A–D, ${caught.length - g1} OF E–H`; };

  Kit.ability({
    id: 'shotguncone', name: 'The shotgun’s cone on a real map',
    added: '2026-12-16', inGame: true, chosen: ['draft'], // built 2026-12-16 (core/fightmap.js shotgunCone)
    decided: 'From cover, the draft cone (owner, 2026-12-16): 25° either side, reach 160, full damage within 60, a quarter at the edge. Stepping out to close in is the runner’s own call, not the default (owner: “It should be up to the character whether they step out and expose or take it from cover, i guess it would also depend on his health”). The rule for that call (owner, “Use this rule”): never on cautious; on steady above half their HP with three or more of one group up; on committed above a quarter of their HP; the player can overrule it on the round screen. Stepping out uses the stop-short stand (about 50 short of the group’s middle, aimed at it, 30° either side), in the open. The damage is still to settle. Built 2026-12-16; stepping out and firing in the same round (owner, 2026-12-17: “Move and fire”, after the sim).',
    scene: { h: M.h, back, crew, foes },
    rules: 'Owner, 2026-12-13: the shot is a cone worked out on the fight map, every enemy inside is hit, and one close by takes the full damage, less with distance. Draft numbers (Claude, not confirmed): 25° either side of the line to the target, reach 160 map units, full damage within 60, a quarter at the edge; Close in as an order. Read on the game’s own maps (cone.mjs, 800 fights over five districts, the positions the player sees): from cover the draft cone catches 4.4 of 8 enemies (both groups), the nearest at a median 73 units, so past full damage; closed in the way close fighters stand (in among the group) it catches only 1.5 of the group’s 4, because the group stands round you. Stopping 50 short of the group and aiming at its middle, 30° either side, catches 2.5 of 4 at a median 62. The cards show one fight near those averages. Group A–D is the target’s; E–H the other.',
    variants: [
      { id: 'draft', tag: 'Draft', name: 'From cover, the draft cone', note: 'Vex fires from their own spot at the nearest of group A–D, 25° either side, reach 160 (the brighter wedge is the full-damage 60). On this map the cone reaches across most of the enemy side and into the second group: many caught, each for well under a full hit, because nobody is within 60. Typical over the 800 fights: 4.4 caught of 8. The open question for the owner is whether that is too generous from range: a narrower cone (15°) catches about 3.',
        async play(u) {
          const v = M.crew.V, t = [...GROUP1].sort((a, b) => dist(v, M.foes[a]) - dist(v, M.foes[b]))[0];
          const s = sum(u, 'ROUND 2 · FROM COVER'); await wait(300);
          const { caught, g } = show(u, v, M.foes[t], M.draft.deg, M.draft.reach); await wait(1400);
          await blast(u, v, caught, M.draft.reach); s.textContent = tally(caught); await wait(2200); fade(g, 300); fade(s, 300); await wait(300);
        } },
      { id: 'beside', tag: 'Problem', name: 'Closed in, standing among them', note: 'Close in the way the close fighters do: a round moving up, and the map stands Vex 26 short of the group’s middle (core/fightmap.js CLOSE_STAND), the nearest guard almost touching. Point-blank, so full damage, but the group stands round Vex, not in front: the draft cone at the nearest guard catches only one or two of the four. Over the 800 fights: 1.5 of 4, fewer than from cover. This is the owner’s “close is devastating” turned upside down, so the shotgun cannot reuse the close fighters’ stand as it is.',
        async play(u) {
          let s = sum(u, 'ROUND 1 · CLOSING IN'); await wait(300); await move(u, M.beside); await wait(400); s.textContent = 'ROUND 2 · POINT-BLANK';
          const t = [...GROUP1].sort((a, b) => dist(M.beside, M.foes[a]) - dist(M.beside, M.foes[b]))[0];
          const { caught, g } = show(u, M.beside, M.foes[t], M.draft.deg, M.draft.reach); await wait(1400);
          await blast(u, M.beside, caught, M.draft.reach); s.textContent = tally(caught); await wait(2200); fade(g, 300); fade(s, 300); await wait(300);
        } },
      { id: 'front', tag: 'Proposal', name: 'Closed in, stopping short, aimed at the group', note: 'Claude’s proposal for the shotgun’s Close in: the round moving up stops 50 short of the group’s middle on the side Vex came from (not in among them), and the cone points at the group’s middle, 30° either side. The group is now in front of the barrel and near the full-damage line: here 3 of the 4, most at or near a full hit. Over the 800 fights: 2.5 of 4 at a median 62 units, so close does what the owner said and range spreads thin. Costs: a new stand on the map for the shotgun (a few lines in layoutFight beside the close fighters’ one), and the stand can land on cover, so it would take the nearest free spot.',
        async play(u) {
          let s = sum(u, 'ROUND 1 · CLOSING IN'); await wait(300); await move(u, M.front); await wait(400); s.textContent = 'ROUND 2 · POINT-BLANK';
          const { caught, g } = show(u, M.front, M.middle, M.frontDeg, M.draft.reach); await wait(1400);
          await blast(u, M.front, caught, M.draft.reach); s.textContent = tally(caught); await wait(2200); fade(g, 300); fade(s, 300); await wait(300);
        } },
    ],
  });
})();
