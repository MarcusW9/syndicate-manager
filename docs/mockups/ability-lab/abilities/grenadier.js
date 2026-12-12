// Grenadier: the double burst (2026-12-11; a born passive trait some recruits have; picked and built the same day). Picture only.
// The scene on every card, as the Frost Grenade's: Guards A, B and C stand together (one group, a dashed ring round them); Guard D is another
// group. Mara is the Grenadier. Her Frost Grenade goes off twice: the first burst chills A, B and C (their shots held), the second chills
// them again, and a second chill freezes (the shot lost outright, the next action lost, brittle). D, outside the group, shoots as usual.
// The last card is the payoff for any look: the crew's hits on the brittle group land double and shatter.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, setHp, fade, bolt, ease, el, label, lerp, threat, arcPt, cloud } = Kit;
  const ICE = '#8fdcff', FROST = '#e4f7ff';
  const GROUP = ['g1', 'g2', 'g3'];
  const AIMS = [['g1', 'K', 60], ['g2', 'M', 55], ['g3', 'J', 75], ['g4', 'V', 50]];
  const MID = [278, 90];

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
  // Frost on a token (Ice Rounds' look in the game). Stays until removed.
  function frost(u, id, ms = 350) {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    const rim = el('circle', { r: 11.5, fill: 'rgba(143,220,255,.18)', stroke: ICE, 'stroke-width': 1.4 }, g);
    const spikes = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6 + 0.3; spikes.push([el('line', { stroke: FROST, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g), a]); }
    tween(ms, (e) => { for (const [l, a] of spikes) { l.setAttribute('x1', Math.cos(a) * 11); l.setAttribute('y1', Math.sin(a) * 11); l.setAttribute('x2', Math.cos(a) * (11 + 5 * e)); l.setAttribute('y2', Math.sin(a) * (11 + 5 * e)); } rim.style.opacity = e; }, ease.out);
    return g;
  }
  // The aim going cold (held): pale and still.
  function hold(u, th, id, tag) {
    const o = th[id]; const l = o.line.querySelector('line'); const c = o.line.querySelector('circle');
    l.setAttribute('stroke', ICE); c.setAttribute('stroke', ICE); l.setAttribute('stroke-dasharray', '1.5 4'); o.n.style.fill = ICE;
    if (tag) { const t = label(u, [P(u, id)[0], P(u, id)[1] + 26], tag, ICE); t.style.fontSize = '7px'; t.setAttribute('text-anchor', 'middle'); return t; }
    return null;
  }
  // The ice block closing round a token (the frozen look in the game), its cracks after.
  async function block(u, id, ms = 300) {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    const hex = el('path', { d: 'M0 -15L13 -7.5L13 7.5L0 15L-13 7.5L-13 -7.5Z', fill: 'rgba(143,220,255,.3)', stroke: FROST, 'stroke-width': 1.5 }, g);
    await tween(ms, (e) => { g.setAttribute('transform', `translate(${x} ${y}) scale(${0.4 + 0.6 * e})`); hex.style.opacity = e; }, ease.out);
    el('path', { d: 'M-3 -13L1 -5L-4 2L2 9M1 -5L8 -2M-4 2L-10 5', fill: 'none', stroke: '#fff', 'stroke-width': 0.9 }, g);
    return g;
  }
  // Freeze one guard: its frost gives way to the block, its held aim snaps (FROZEN where it broke).
  async function freeze(u, th, id, f, tag) { if (f) fade(f, 150); if (tag) fade(tag, 150); const b = await block(u, id); th[id].line.cancel(null, ICE); return b; }
  async function lob(u, from, to, ms = 520, bow = 0.35) {
    const a = P(u, from); const c = el('rect', { x: -2.5, y: -1.6, width: 5, height: 3.2, rx: 1, fill: FROST, stroke: ICE, 'stroke-width': 0.6 }, u.fx);
    await tween(ms, (e) => { const p = arcPt(a, to, bow, e); c.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${e * 540})`); }, ease.io);
    return c;
  }
  async function dShoots(u) { await bolt(u, P(u, 'g4'), P(u, 'V'), '#ff8a98', 200, 1.2); sparks(u, P(u, 'V'), '#ff8a98', 4, 6, 220); float(u, P(u, 'V'), '−6', '#ffb0b8'); dmg(u, 'V', 6); shake(u, 'V', 200); }
  // Who the cloud has reached (y squashed as the cloud is), nearest first.
  const reachOf = (u, at) => GROUP.map((id) => [id, Math.hypot(P(u, id)[0] - at[0], (P(u, id)[1] - at[1]) / 0.72)]).sort((x, y) => x[1] - y[1]);
  // The first burst, as the Frost Grenade plays today: the cloud rolls out, each guard frosts and its shot is held. Returns the frosts and tags.
  async function firstBurst(u, th, at = MID, tagText = 'SHOT HELD') {
    const fr = {}, tags = {};
    const c = cloud(u, at, { R: 56, roll: 1000, linger: 2600, onEdge: (edge) => { for (const [id, d] of reachOf(u, at)) if (!fr[id] && d <= edge) { fr[id] = frost(u, id); tags[id] = hold(u, th, id, tagText); } } });
    await c.rolled;
    return { fr, tags, c };
  }
  // A hard white pop: a flash and a ring snapping out.
  function pop(u, at, r = 40) {
    const f = el('circle', { cx: at[0], cy: at[1], r: 4, fill: '#fff' }, u.fx);
    tween(240, (e) => { f.setAttribute('r', 4 + 12 * e); f.style.opacity = 1 - e; }).then(() => f.remove());
    ring(u, at, '#fff', r, 320, 2.4); sparks(u, at, FROST, 8, 12, 320);
  }
  function brittle(u) { const t = label(u, [MID[0], 30], 'FROZEN · BRITTLE', FROST); t.style.fontSize = '8px'; t.setAttribute('text-anchor', 'middle'); return t; }

  Kit.ability({
    id: 'grenadier', name: 'Grenadier: the double burst',
    added: '2026-12-11', inGame: true, chosen: ['repop'],
    decided: 'Second pop in the cloud (owner, 2026-12-11: "second pop in the cloud, build it"). Built the same day as a born trait (data/traits.js grenadier, save v122): ui/fightstage.js frostCloud with pop (secondBurst, rollCloud), the second burst in core/fight.js playRound\'s throw case.',
    rules: 'A born passive trait (owner, 2026-12-11: "a passive on them … you would need to look for recruits with this effect"), like Lone Wolf: some recruits have it, and the player finds them by scouting. It does something only for a runner who carries the Frost Grenade. Their grenade goes off twice: the first burst chills the group (each shot held), the second chills them again, and a second chill freezes (bosses chill but never freeze). The frozen lose this round\'s shot outright and their next action, and are brittle: the next hit on each ignores armour, lands double and shatters it, and a shatter that kills throws a shard into the next of the group.',
    variants: [
      { id: 'now', tag: 'Now', name: 'The Frost Grenade today (one burst)', note: 'For comparison: the grenade as built. One burst, the cloud rolls over A, B and C, each frosts and its shot is held (SHOT HELD); it comes next round instead. D shoots as usual.',
        async play(u) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', MID); can.remove(); ring(u, MID, FROST, 10, 260, 1.4);
          await firstBurst(u, th);
          await wait(400); await dShoots(u); await wait(1600);
        } },
      { id: 'repop', tag: 'Proposal', name: 'Second pop in the cloud', note: 'The first burst plays as today. While the cloud still hangs over the group, a beat later the canister pops again inside it: a hard white flash and ring, and the cloud surges a second time, denser and churning harder. As the surge reaches each guard its frost hardens into the ice block, its held aim snaps, and FROZEN · BRITTLE over the group. One canister, plainly going off twice. Cost: about 3.3 s, a showcase beat; nothing new on the stage beyond the second cloud.',
        async play(u) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', MID); ring(u, MID, FROST, 10, 260, 1.4);
          const one = await firstBurst(u, th);
          await wait(320);
          can.remove(); pop(u, MID, 46);
          const done = new Set();
          const c2 = cloud(u, MID, { R: 60, roll: 700, linger: 1500, strength: 1.5, peak: 1.1, onEdge: (edge) => { for (const [id, d] of reachOf(u, MID)) if (!done.has(id) && d <= edge) { done.add(id); freeze(u, th, id, one.fr[id], one.tags[id]); } } });
          await c2.rolled; await wait(250);
          brittle(u);
          await wait(300); await dShoots(u); await wait(1500);
        } },
      { id: 'split', tag: 'Proposal', name: 'It splits in the air', note: 'Mid-throw the canister breaks in two: two halves spin down to either side of the group and burst one after the other, two clouds rolling in from both sides. The first cloud to reach a guard frosts it; where the second meets it, it freezes. Reads as two grenades for the price of one (the Grenadier\'s trick), and the overlap shows why the whole group freezes. Cost: about 3 s; two clouds on the stage at once.',
        async play(u) {
          const th = setup(u); await wait(600);
          const a = P(u, 'M'); const top = arcPt(a, MID, 0.35, 0.62);
          const can = await lob(u, 'M', top, 330, 0.35); can.remove(); pop(u, top, 14);
          const L = [252, 96], Rt = [300, 84];
          const halves = [L, Rt].map((to) => { const c = el('rect', { x: -2, y: -1.3, width: 4, height: 2.6, rx: 0.8, fill: FROST, stroke: ICE, 'stroke-width': 0.6 }, u.fx); return [c, tween(260, (e) => { const p = lerp(top, to, e); c.setAttribute('transform', `translate(${p[0]} ${p[1] - Math.sin(e * Math.PI) * 6}) rotate(${e * 400})`); }, ease.out)]; });
          await Promise.all(halves.map((h) => h[1])); halves.forEach((h) => h[0].remove());
          const fr = {}, tags = {}, frozen = new Set();
          const near = (at, id) => Math.hypot(P(u, id)[0] - at[0], (P(u, id)[1] - at[1]) / 0.72);
          const touch = (id) => { if (!fr[id]) { fr[id] = frost(u, id); tags[id] = hold(u, th, id, 'SHOT HELD'); } else if (!frozen.has(id)) { frozen.add(id); freeze(u, th, id, fr[id], tags[id]); } };
          const seen = [new Set(), new Set()];
          ring(u, L, FROST, 10, 260, 1.4);
          const c1 = cloud(u, L, { R: 46, roll: 900, linger: 2200, onEdge: (edge) => { for (const id of GROUP) if (!seen[0].has(id) && near(L, id) <= edge) { seen[0].add(id); touch(id); } } });
          await wait(360); ring(u, Rt, FROST, 10, 260, 1.4);
          const c2 = cloud(u, Rt, { R: 46, roll: 900, linger: 2000, onEdge: (edge) => { for (const id of GROUP) if (!seen[1].has(id) && near(Rt, id) <= edge) { seen[1].add(id); touch(id); } } });
          await Promise.all([c1.rolled, c2.rolled]); await wait(200);
          brittle(u);
          await wait(300); await dShoots(u); await wait(1500);
        } },
      { id: 'timer', tag: 'Proposal', name: 'A second charge, next round', note: 'A different rhythm: the first burst plays as today, but the canister stays on the ground in the middle of the group with a light blinking on it. The round ends with the shots held (D shoots). At the start of the next round, before anyone acts, it goes off again: the flash, a second cloud, and each frosted guard freezes, its late shot snapping (FROZEN). The rule would differ slightly: the late shots are lost instead of this round\'s, and the freeze lasts into the round after. Gives the player a round to see it coming. Cost: a small marker that stays a round; about 2.5 s now and 1.5 s next round.',
        async play(u) {
          const th = setup(u); await wait(600);
          const can = await lob(u, 'M', MID); ring(u, MID, FROST, 10, 260, 1.4);
          can.setAttribute('transform', `translate(${MID[0]} ${MID[1]})`);
          const led = el('circle', { cx: MID[0] + 3, cy: MID[1] - 2.5, r: 1.2, fill: '#ff3d5f' }, u.fx);
          let blinking = true; (async () => { while (blinking) { led.style.opacity = 1; await wait(220); led.style.opacity = 0.15; await wait(220); } })();
          const one = await firstBurst(u, th);
          await wait(300); await dShoots(u); await wait(700);
          const r2 = label(u, [180, 222], 'ROUND 2', '#f2d541'); r2.style.fontSize = '9px'; r2.setAttribute('text-anchor', 'middle');
          for (const id of GROUP) { one.tags[id].textContent = 'LATE'; }
          await wait(700);
          blinking = false; led.remove(); can.remove(); pop(u, MID, 46);
          const done = new Set();
          const c2 = cloud(u, MID, { R: 58, roll: 650, linger: 1400, strength: 1.4, onEdge: (edge) => { for (const [id, d] of reachOf(u, MID)) if (!done.has(id) && d <= edge) { done.add(id); freeze(u, th, id, one.fr[id], one.tags[id]); } } });
          await c2.rolled; await wait(250);
          brittle(u); await wait(1500);
        } },
      { id: 'payoff', tag: 'Proposal', name: 'Then the crew hits the brittle group (for any look above)', note: 'Whichever look is picked, this is what the frozen group means. A, B and C sit in ice. Kade, Vex and Joss each take one: every hit ignores armour and lands double (−36 ×2), the block bursts into shards, and a shatter that kills throws a shard into the next of the group. Three guards gone in one round of the crew\'s fire.',
        async play(u) {
          const th = setup(u); const blocks = {};
          for (const id of GROUP) { th[id].line.style.opacity = 0.15; blocks[id] = await block(u, id, 1); }
          brittle(u); await wait(700);
          for (const [from, id] of [['K', 'g3'], ['V', 'g1'], ['J', 'g2']]) {
            const [x, y] = P(u, id);
            await bolt(u, P(u, from), [x, y], '#3de8d8', 200, 2); shake(u, id, 200);
            float(u, [x, y], '−36 ×2', '#ffffff'); blocks[id].remove(); setHp(u, id, 0); u.tok[id].g.style.opacity = 0.3;
            ring(u, [x, y], FROST, 24, 450, 2);
            for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, d = 12 + Math.random() * 14; const s = el('path', { d: 'M0 -2.5L2 2L-2 1.5Z', fill: i % 2 ? FROST : ICE }, u.fx); tween(700, (e) => { s.setAttribute('transform', `translate(${x + Math.cos(a) * d * e} ${y + Math.sin(a) * d * e + 9 * e * e}) rotate(${400 * e})`); s.style.opacity = 1 - e; }, ease.out).then(() => s.remove()); }
            await wait(380);
          }
          await wait(400); await dShoots(u); await wait(1200);
        } },
    ],
  });
})();
