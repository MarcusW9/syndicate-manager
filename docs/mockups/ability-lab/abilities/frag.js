// Frag Grenade (2026-12-11; picked and built the same day). Picture only.
// The scene on every card, as the Frost Grenade's: Guards A, B and C stand together (one group, a dashed ring round them); Guard D is another
// group. Mara throws. The frag lands among A, B and C and goes off: each of them takes the blast (draft: 8 HP each, no roll). D, outside the
// group, shoots as usual. The last card is a Grenadier's: the same grenade going off twice.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, el, label, lerp, arcPt, cloud, ease, bolt, fade, threat } = Kit;
  const FIRE = '#ffb347', HOT = '#fff1c4', SMOKE = ['#5d626c', '#8a8f98'], DUST = ['#8c7a5e', '#b3a07c'];
  const GROUP = ['g1', 'g2', 'g3'];
  const MID = [278, 90];
  const AIMS = [['g1', 'K', 60], ['g2', 'M', 55], ['g3', 'J', 75], ['g4', 'V', 50]];
  const HIT = 8;

  function setup(u) {
    el('ellipse', { cx: 280, cy: 88, rx: 54, ry: 44, fill: 'none', stroke: '#5b6372', 'stroke-width': 1, 'stroke-dasharray': '3 4' }, u.fx0);
    const g = label(u, [228, 40], 'ONE GROUP', '#8b93a3'); g.style.fontSize = '7px';
    const out = {};
    for (const [id, t] of AIMS) out[id] = threat(u, id, t);
    return out;
  }
  async function lob(u, to, ms = 520, bow = 0.35) {
    const a = P(u, 'M'); const c = el('g', {}, u.fx);
    el('ellipse', { rx: 3, ry: 2.4, fill: '#56603f', stroke: '#c9d19a', 'stroke-width': 0.6 }, c); el('rect', { x: -1, y: -4, width: 2, height: 1.8, fill: '#c9d19a' }, c);
    await tween(ms, (e) => { const p = arcPt(a, to, bow, e); c.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${e * 400})`); }, ease.io);
    return c;
  }
  // Each guard of the group takes the blast: the number, a shake, the bar down. `d` is an optional knockback in px.
  function hit(u, id, from, d = 0) {
    float(u, P(u, id), `−${HIT}`, FIRE); dmg(u, id, HIT); shake(u, id, 260);
    if (d) { const o = u.tok[id]; const [x, y] = o.pos; const k = Math.hypot(x - from[0], y - from[1]) || 1; const dx = ((x - from[0]) / k) * d, dy = ((y - from[1]) / k) * d;
      tween(420, (e) => { const s = e < 0.3 ? e / 0.3 : 1 - (e - 0.3) / 0.7; o.g.setAttribute('transform', `translate(${x + dx * s} ${y + dy * s})`); }).then(() => o.g.setAttribute('transform', `translate(${x} ${y})`)); }
  }
  // A hard flash: white core, a hot ring, shrapnel streaks out to every guard of the group (and some at random).
  async function bang(u, at, ths, { shrapnel = true, r = 46 } = {}) {
    const f = el('circle', { cx: at[0], cy: at[1], r: 3, fill: HOT }, u.fx);
    tween(260, (e) => { f.setAttribute('r', 3 + 16 * e); f.style.opacity = 1 - e; }).then(() => f.remove());
    ring(u, at, FIRE, r, 360, 2.6); sparks(u, at, HOT, 10, 10, 260);
    if (shrapnel) {
      for (let i = 0; i < 10; i++) { const a = Math.random() * Math.PI * 2; bolt(u, at, [at[0] + Math.cos(a) * 60, at[1] + Math.sin(a) * 44], '#ffd9a0', 160, 0.8); }
      await Promise.all(GROUP.map((id) => bolt(u, at, P(u, id), '#ffd9a0', 140, 1)));
    } else await wait(120);
    for (const id of GROUP) { hit(u, id, at) }
  }
  async function dShoots(u) { await bolt(u, P(u, 'g4'), P(u, 'V'), '#ff8a98', 200, 1.2); sparks(u, P(u, 'V'), '#ff8a98', 4, 6, 220); float(u, P(u, 'V'), '−6', '#ffb0b8'); dmg(u, 'V', 6); shake(u, 'V', 200); }
  const tag = (u, text, at = [MID[0], 30], c = FIRE) => { const t = label(u, at, text, c); t.style.fontSize = '8px'; t.setAttribute('text-anchor', 'middle'); return t; };

  Kit.ability({
    id: 'frag', name: 'Frag Grenade',
    added: '2026-12-11', inGame: true, chosen: ['cookFast'],
    decided: 'Bounce, fireball, without the fuse wait (owner, 2026-12-11: "Can we have Bounce, fuse, fireball without the waiting time before", then "frags are the bonce fuse fire without the waiting time"). Built the same day: ui/fightstage.js fragBlast (steps fragBlast, blastHit), the move in data/builds.js MOVES.fragGrenade.',
    rules: 'Built (2026-12-11; the owner: "we can add a basic explosive/grenade ability?"): a move, learned at a level-up with a low bar (draft: combat 5), once a fight, in place of a shot, thrown at the chosen target\'s group when two or more of it are up. No roll: each of the group takes the blast (draft: 8 HP each, the plate taking its share as from a shot). Unlike the Frost Grenade it holds no shot: whoever it does not drop still shoots. It is the basic grenade: the Frost Grenade stays the cryo one. A Grenadier\'s goes off twice (a second blast, 8 more each), which gives a Grenadier recruit something before the Frost Grenade. Numbers are drafts until a sim.',
    variants: [
      { id: 'now', tag: 'Now', name: 'Not drawn yet: today Mara shoots one guard', note: 'For comparison: what Mara does in that slot today, one shot at A. B and C shoot back.',
        async play(u) {
          setup(u); await wait(500);
          await bolt(u, P(u, 'M'), P(u, 'g1'), '#3de8d8', 220, 1.4); sparks(u, P(u, 'g1'), '#3de8d8', 5, 7, 240); float(u, P(u, 'g1'), '−10', '#3de8d8'); dmg(u, 'g1', 10); shake(u, 'g1', 220);
          await wait(500); await dShoots(u); await wait(1400);
        } },
      { id: 'bang', tag: 'Proposal', name: 'Bang and shrapnel', note: 'Quick: the canister lands, and on the instant a white-hot flash, an orange ring and shrapnel streaks to every guard of the group; their numbers all at once, a little grey smoke left to drift. About 1 s, close to an ordinary shot: a strong move, but it reads as a gun going off, not a showcase.',
        async play(u) {
          const th = setup(u); await wait(500);
          const can = await lob(u, MID); await wait(120); can.remove();
          await bang(u, MID, th);
          cloud(u, MID, { R: 30, roll: 500, linger: 1400, N: 14, peak: 0.6, rim: SMOKE[0], core: SMOKE[1] });
          await wait(700); await dShoots(u); await wait(1500);
        } },
      { id: 'cook', tag: 'Proposal', name: 'Bounce, fuse, fireball', note: 'A beat of dread: the grenade lands short, bounces twice into the middle of the group, its fuse light blinks three times, then a fireball swells and dark smoke rolls out; each guard is thrown back a step and comes back hurt. About 2.2 s: a showcase, the right weight for a once-a-fight move.',
        async play(u) {
          const th = setup(u); await wait(500);
          const short = [MID[0] - 36, MID[1] + 22];
          const can = await lob(u, short, 460);
          const hops = [lerp(short, MID, 0.6), MID];
          let from = short;
          for (const [k, to] of hops.entries()) { const a = from; await tween(240 - k * 60, (e) => { const p = arcPt(a, to, 0.25, e); can.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${e * 180})`); }, ease.out); from = to; }
          const fuse = el('circle', { cx: MID[0], cy: MID[1] - 4, r: 1.6, fill: '#ff4d4d' }, u.fx);
          for (let i = 0; i < 3; i++) { fuse.style.opacity = 1; await wait(110); fuse.style.opacity = 0.15; await wait(90); }
          fuse.remove(); can.remove();
          const ball = el('circle', { cx: MID[0], cy: MID[1], r: 4, fill: FIRE, opacity: 0.9 }, u.fx);
          const core = el('circle', { cx: MID[0], cy: MID[1], r: 2, fill: HOT }, u.fx);
          tween(420, (e) => { ball.setAttribute('r', 4 + 30 * ease.out(e)); core.setAttribute('r', 2 + 16 * ease.out(e)); ball.style.opacity = 0.9 * (1 - e * 0.8); core.style.opacity = 1 - e; }).then(() => { ball.remove(); core.remove(); });
          ring(u, MID, FIRE, 52, 420, 2.4);
          cloud(u, MID, { R: 50, roll: 700, linger: 1800, N: 22, strength: 1.2, peak: 0.85, rim: SMOKE[0], core: SMOKE[1] });
          await wait(120);
          for (const id of GROUP) { hit(u, id, MID, 7); }
          await wait(900); await dShoots(u); await wait(1400);
        } },
      { id: 'cookFast', tag: 'Proposal', name: 'Bounce, fireball (no fuse wait)', note: 'Bounce, fuse, fireball without the wait (owner, 2026-12-11): the grenade lands short and skips twice into the middle of the group, quicker hops, and goes off the moment it stops; no fuse blinks. The same fireball, smoke and knockback. About 1.6 s.',
        async play(u) {
          setup(u); await wait(500);
          const short = [MID[0] - 36, MID[1] + 22];
          const can = await lob(u, short, 420);
          const hops = [lerp(short, MID, 0.6), MID];
          let from = short;
          for (const [k, to] of hops.entries()) { const a = from; await tween(170 - k * 40, (e) => { const p = arcPt(a, to, 0.25, e); can.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${e * 180})`); }, ease.out); from = to; }
          can.remove();
          const ball = el('circle', { cx: MID[0], cy: MID[1], r: 4, fill: FIRE, opacity: 0.9 }, u.fx);
          const core = el('circle', { cx: MID[0], cy: MID[1], r: 2, fill: HOT }, u.fx);
          tween(420, (e) => { ball.setAttribute('r', 4 + 30 * ease.out(e)); core.setAttribute('r', 2 + 16 * ease.out(e)); ball.style.opacity = 0.9 * (1 - e * 0.8); core.style.opacity = 1 - e; }).then(() => { ball.remove(); core.remove(); });
          ring(u, MID, FIRE, 52, 420, 2.4);
          cloud(u, MID, { R: 50, roll: 700, linger: 1800, N: 22, strength: 1.2, peak: 0.85, rim: SMOKE[0], core: SMOKE[1] });
          await wait(120);
          for (const id of GROUP) hit(u, id, MID, 7);
          await wait(900); await dShoots(u); await wait(1400);
        } },
      { id: 'dust', tag: 'Proposal', name: 'Thump and dust', note: 'Low and heavy, a sibling of the Frost Grenade\'s cloud: a dull thump (a flat ring on the ground), then a wall of dust and grit rolls out over the group, and each guard is hit as the dust reaches them, grit spraying off them. About 1.6 s; the two grenades read as one family (a cloud each), told apart by colour and by the hits.',
        async play(u) {
          const th = setup(u); await wait(500);
          const can = await lob(u, MID); can.remove();
          const g = el('ellipse', { cx: MID[0], cy: MID[1] + 4, rx: 4, ry: 2, fill: 'none', stroke: DUST[1], 'stroke-width': 2.4 }, u.fx);
          tween(380, (e) => { g.setAttribute('rx', 4 + 56 * e); g.setAttribute('ry', 2 + 22 * e); g.style.opacity = 1 - e; }).then(() => g.remove());
          const done = {};
          const reach = (id) => Math.hypot(P(u, id)[0] - MID[0], (P(u, id)[1] - MID[1]) / 0.72);
          const c = cloud(u, MID, { R: 58, roll: 800, linger: 1600, N: 24, strength: 1.3, peak: 0.9, rim: DUST[0], core: DUST[1],
            onEdge: (edge) => { for (const id of GROUP) if (!done[id] && reach(id) <= edge) { done[id] = true; hit(u, id, MID); sparks(u, P(u, id), DUST[1], 6, 8, 260); } } });
          await c.rolled; await wait(300); await dShoots(u); await wait(1500);
        } },
      { id: 'grenadier', tag: 'Grenadier', name: 'A Grenadier\'s: it goes off twice', note: 'Shown with Bang and shrapnel; the same second blast goes with whichever look is picked. The first blast as above, then a beat later a second one a little off-centre, with a second number on each guard (8 + 8). SECOND BLAST over the group.',
        async play(u) {
          const th = setup(u); await wait(500);
          const can = await lob(u, MID); await wait(120); can.remove();
          await bang(u, MID, th);
          await wait(360);
          const at = [MID[0] + 6, MID[1] + 4];
          await bang(u, at, {}, { r: 54 }); tag(u, 'SECOND BLAST');
          cloud(u, at, { R: 36, roll: 500, linger: 1500, N: 16, peak: 0.7, rim: SMOKE[0], core: SMOKE[1] });
          await wait(700); await dShoots(u); await wait(1500);
        } },
    ],
  });
})();
