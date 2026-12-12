// Cryo: chilled and frozen (2026-12-10; drafts/PROPOSAL-elements.md 4.4). Picture only; the picked looks were built 2026-12-11 with Ice Rounds.
// The scene on every card: Guard A aims at Kade (60%), Guard C, the big threat, aims at Joss (75%). Today the guards' shots
// land before the crew acts. Mara fires a cryo shot at C: C is chilled, so its shot now comes after the crew's. Kade and Vex
// drop C first, and the threat that was shown never fires. Card C plays the second step: C already chilled, a second chill
// freezes it (its action gone, brittle), and Kade's heavy hit shatters it.
(function () {
  const { wait, tween, P, ring, sparks, float, shake, dmg, setHp, fade, bolt, ease, el, label, lerp, threat } = Kit;
  const ICE = '#8fdcff', FROST = '#e4f7ff';

  // The threats as the round screen shows them, with the chance over each shooter.
  function aims(u) {
    const out = {};
    for (const [g, t, c] of [['g1', 'K', 60], ['g3', 'J', 75]]) {
      const line = threat(u, g, t); const at = P(u, g);
      const n = label(u, [at[0], at[1] - 16], c + '%', '#ff8a98'); n.style.fontSize = '9px'; n.setAttribute('text-anchor', 'middle');
      out[g] = { line, n };
    }
    return out;
  }
  // A cryo shot: a pale bolt with a trail of mist puffs hanging in the air behind it.
  async function iceShot(u, from, to, ms = 300) {
    const a = P(u, from), b = P(u, to);
    for (let i = 1; i < 7; i++) setTimeout(() => {
      const p = lerp(a, b, i / 7); const c = el('circle', { cx: p[0], cy: p[1], r: 1.5, fill: FROST, opacity: 0.7 }, u.fx);
      tween(700, (e) => { c.setAttribute('r', 1.5 + 4 * e); c.style.opacity = 0.6 * (1 - e); }).then(() => c.remove());
    }, (ms * i / 7) * Kit.st.S);
    await bolt(u, a, b, ICE, ms, 2);
    sparks(u, b, FROST, 8, 10, 420); ring(u, b, ICE, 20, 500, 2);
  }
  // Frost on a token: a pale rim with six short crystals growing outward. Stays until removed.
  function frost(u, id) {
    const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
    const rim = el('circle', { r: 11.5, fill: 'rgba(143,220,255,.18)', stroke: ICE, 'stroke-width': 1.4 }, g);
    const spikes = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6 + 0.3; spikes.push([el('line', { stroke: FROST, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g), a]); }
    tween(500, (e) => { for (const [l, a] of spikes) { l.setAttribute('x1', Math.cos(a) * 11); l.setAttribute('y1', Math.sin(a) * 11); l.setAttribute('x2', Math.cos(a) * (11 + 5 * e)); l.setAttribute('y2', Math.sin(a) * (11 + 5 * e)); } rim.style.opacity = e; }, ease.out);
    return g;
  }
  // An aim line going cold: it turns pale blue and its dashes stop.
  const coldLine = (o) => { const l = o.line.querySelector('line'); const c = o.line.querySelector('circle'); l.setAttribute('stroke', ICE); c.setAttribute('stroke', ICE); l.setAttribute('stroke-dasharray', '1.5 4'); o.n.style.fill = ICE; };
  // A body going down: its bar empties and the token dims.
  const drop = (u, id) => { setHp(u, id, 0); u.tok[id].g.style.transition = 'opacity .3s'; u.tok[id].g.style.opacity = 0.3; };
  // An ordinary crew shot.
  async function shoot(u, from, to, n, col = '#3de8d8') { await bolt(u, P(u, from), P(u, to), col, 200, 1.3); sparks(u, P(u, to), col, 4, 6, 220); float(u, P(u, to), '−' + n, '#ffb0b8'); dmg(u, to, n); shake(u, to, 200); }
  // Guard A's shot at Kade: a graze (the same on every card, so the cards compare).
  async function aShoots(u) { await bolt(u, P(u, 'g1'), P(u, 'K'), '#ff8a98', 200, 1.2); sparks(u, P(u, 'K'), '#ff8a98', 4, 6, 220); float(u, P(u, 'K'), '−6', '#ffb0b8'); dmg(u, 'K', 6); shake(u, 'K', 200); }
  // Shards flying off a point: small pale triangles thrown outward and falling.
  function shards(u, at, n = 12, ms = 800, toward = null) {
    for (let i = 0; i < n; i++) {
      const a = toward && i < 4 ? Math.atan2(toward[1] - at[1], toward[0] - at[0]) + (Math.random() - 0.5) * 0.3 : Math.random() * Math.PI * 2;
      const d = toward && i < 4 ? Math.hypot(toward[0] - at[0], toward[1] - at[1]) : 14 + Math.random() * 16;
      const s = el('path', { d: 'M0 -2.5L2 2L-2 1.5Z', fill: i % 2 ? FROST : ICE }, u.fx); const spin = Math.random() * 360;
      tween(ms, (e) => { const r = d * e; s.setAttribute('transform', `translate(${at[0] + Math.cos(a) * r} ${at[1] + Math.sin(a) * r + (toward && i < 4 ? 0 : 10 * e * e)}) rotate(${spin + 400 * e})`); s.style.opacity = 1 - Math.max(0, (e - 0.6) / 0.4); }, ease.out).then(() => s.remove());
    }
  }

  // The order strip for card A: chips across the top, in the order the round resolves.
  function strip(u, order) {
    const g = el('g', {}, u.fx); const chips = {};
    const xOf = (i) => 64 + i * 38;
    el('text', { x: 6, y: 19, 'text-anchor': 'start', style: 'font-size:7px;fill:#8b93a3;letter-spacing:.05em' }, g).textContent = 'ROUND';
    order.forEach((id, i) => {
      const crew = Kit.CREW[id]; const c = el('g', { transform: `translate(${xOf(i)} 8)` }, g);
      const box = el('rect', { x: 0, y: 0, width: 32, height: 16, fill: '#11161f', stroke: crew ? '#3de8d8' : '#ff3d5f', 'stroke-width': 1 }, c);
      const t = el('text', { x: 16, y: 11.5, 'text-anchor': 'middle', style: `font-size:8px;fill:${crew ? '#3de8d8' : '#ff8a98'}` }, c); t.textContent = Kit.NAME[id].replace('Guard ', '');
      chips[id] = { c, box, t, i };
    });
    const at = (id) => chips[id].i;
    // Move a chip to a new slot, shifting the others along.
    const move = async (id, to) => {
      const from = chips[id].i; for (const k in chips) { const o = chips[k]; if (k === id) continue; if (from < to && o.i > from && o.i <= to) o.i -= 1; if (from > to && o.i >= to && o.i < from) o.i += 1; }
      chips[id].i = to; const start = {}; for (const k in chips) start[k] = Number(chips[k].c.getAttribute('transform').match(/translate\(([-\d.]+)/)[1]);
      await tween(650, (e) => { for (const k in chips) { const x = start[k] + (xOf(chips[k].i) - start[k]) * e; const y = k === id ? 8 + Math.sin(e * Math.PI) * 14 : 8; chips[k].c.setAttribute('transform', `translate(${x} ${y})`); } }, ease.io);
    };
    const now = (id) => { for (const k in chips) chips[k].box.setAttribute('stroke-width', k === id ? 2.5 : 1); };
    return { chips, move, now, at };
  }

  Kit.ability({
    id: 'chill', name: 'Cryo: chilled and frozen',
    added: '2026-12-10', inGame: true, chosen: ['frost', 'freeze'],
    decided: 'Frost on the body for chilled, then Second chill: frozen, then shattered (owner, 2026-12-10). Built 2026-12-11 with Ice Rounds (ui/fightstage.js STATUS_LOOK chilled and frozen, steps cryo, shatter and shard). Chilled became "its shot comes a round late" (the crew already acts first), so the stage says SHOT HELD, not ACTS LAST.',
    rules: "Proposal (drafts/PROPOSAL-elements.md 4.4): a chilled enemy's shown threat resolves after the crew's attacks instead of before, so the crew can drop it before it fires. A second chill freezes it: it loses its action and is brittle (the next heavy hit is doubled and shatters). Bosses chill but never freeze.",
    variants: [
      { id: 'now', tag: 'Now', name: 'Not drawn yet (a plain status ring)', note: 'Nothing like it is built. This is what a new status would get from the generic status looks: a cold ring and a CHILLED tag. Cheap, but it says nothing about the one thing chill does, which is change when C shoots: the player sees C die and its threat vanish, but not why it never fired.',
        async play(u) {
          const th = aims(u); await wait(600);
          await iceShot(u, 'M', 'g3');
          const r = el('circle', { cx: P(u, 'g3')[0], cy: P(u, 'g3')[1], r: 13, fill: 'none', stroke: ICE, 'stroke-width': 1.5 }, u.fx);
          const t = label(u, [P(u, 'g3')[0] - 18, P(u, 'g3')[1] + 28], 'CHILLED', ICE); t.style.fontSize = '8px';
          await wait(600);
          await aShoots(u); await wait(250);
          await shoot(u, 'K', 'g3', 18); await wait(200); await shoot(u, 'V', 'g3', 22); drop(u, 'g3');
          await th.g3.line.cancel(); fade(r, 300); await wait(900);
        } },
      { id: 'order', tag: 'Proposal', name: 'Pushed down the order', note: 'The round\'s order sits as a strip of chips across the top (C first, then A, then the crew). The cryo shot lands and C\'s chip lifts out and slides to the back, behind Kade and Vex, with LATE under it. Then the strip lights each turn in order: A grazes Kade, Kade and Vex drop C, and C\'s chip greys out with NEVER FIRED as its aim line breaks. Reads exactly what the rule does, and teaches the player the order exists. Cost: a new strip on the stage (about 20 px of height on a phone), which every round would then show; about 3 s for the whole card, the slide itself 0.65 s.',
        async play(u) {
          const th = aims(u); const s = strip(u, ['g3', 'g1', 'K', 'V']); await wait(800);
          await iceShot(u, 'M', 'g3'); coldLine(th.g3);
          await s.move('g3', 3);
          const late = el('text', { class: 'tag-svg', x: 64 + 3 * 38 + 16, y: 34, 'text-anchor': 'middle', style: `font-size:7px;fill:${ICE}` }, u.fx); late.textContent = 'LATE';
          s.chips.g3.box.setAttribute('stroke', ICE); s.chips.g3.t.style.fill = ICE;
          await wait(600);
          s.now('g1'); await aShoots(u); await wait(300);
          s.now('K'); await shoot(u, 'K', 'g3', 18); await wait(300);
          s.now('V'); await shoot(u, 'V', 'g3', 22); drop(u, 'g3'); await wait(300);
          s.now('g3'); s.chips.g3.c.style.opacity = 0.35; late.textContent = 'OUT'; late.style.fill = '#8b93a3';
          await th.g3.line.cancel('NEVER FIRED', ICE); await wait(1000);
        } },
      { id: 'frost', tag: 'Proposal', name: 'Frost on the body', note: 'No new UI: the cold is on C itself. Frost crystals grow round the token and stay; its aim line turns pale and its dashes stop moving, with ACTS LAST under C. A guards\' shot goes first as usual; C sits there, frosted, while the crew fire. When C falls, its frozen aim line shatters into shards before it can be used. Cost: nothing new on the stage, about 2.5 s; but "acts last" is said by a tag, not shown by an order, so the player must already know that guards usually shoot first.',
        async play(u) {
          const th = aims(u); await wait(600);
          await iceShot(u, 'M', 'g3');
          const f = frost(u, 'g3'); coldLine(th.g3);
          const t = label(u, [P(u, 'g3')[0] - 20, P(u, 'g3')[1] + 28], 'ACTS LAST', ICE); t.style.fontSize = '8px';
          await wait(700);
          await aShoots(u); await wait(250);
          await shoot(u, 'K', 'g3', 18); await wait(200); await shoot(u, 'V', 'g3', 22); drop(u, 'g3');
          const mid = lerp(P(u, 'g3'), P(u, 'J'), 0.5); shards(u, mid, 10, 700);
          th.g3.line.style.transition = 'opacity .25s'; th.g3.line.style.opacity = 0; fade(f, 400); fade(t, 400);
          const nf = label(u, [mid[0] - 22, mid[1] - 8], 'NEVER FIRED', ICE); nf.style.fontSize = '8px';
          await wait(1100);
        } },
      { id: 'freeze', tag: 'Proposal', name: 'Second chill: frozen, then shattered', note: 'The second step, for either look above. C starts the round frosted (chilled last round). The second cryo shot closes an ice block round it: its aim line snaps (FROZEN), crack lines appear (BRITTLE). Kade\'s heavy hit lands ×2, the block bursts into shards, C drops, and four shards carry on into Guard A (−5, the shrapnel on a kill). Cost: about 3 s; a special moment, so it earns the beat. A boss would stop at the frost: CHILLED, never the block.',
        async play(u) {
          const th = aims(u); const f = frost(u, 'g3'); coldLine(th.g3); await wait(700);
          await iceShot(u, 'M', 'g3');
          const [x, y] = P(u, 'g3'); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx);
          const hex = el('path', { d: 'M0 -16L14 -8L14 8L0 16L-14 8L-14 -8Z', fill: 'rgba(143,220,255,.28)', stroke: FROST, 'stroke-width': 1.5 }, g);
          await tween(350, (e) => { g.setAttribute('transform', `translate(${x} ${y}) scale(${0.4 + 0.6 * e})`); hex.style.opacity = e; }, ease.out);
          fade(f, 200);
          await th.g3.line.cancel('FROZEN', ICE);
          const cracks = el('path', { d: 'M-3 -14L1 -5L-4 2L2 9M1 -5L8 -2M-4 2L-11 5', fill: 'none', stroke: '#fff', 'stroke-width': 0.9, opacity: 0 }, g);
          await tween(300, (e) => { cracks.style.opacity = e; });
          const bt = label(u, [x - 18, y + 30], 'BRITTLE', FROST); bt.style.fontSize = '8px';
          await wait(600);
          await aShoots(u); await wait(300);
          await bolt(u, P(u, 'K'), [x, y], '#3de8d8', 220, 2.2); shake(u, 'g3', 250);
          float(u, [x, y], '−36 ×2', '#ffffff');
          g.remove(); fade(bt, 300); drop(u, 'g3');
          shards(u, [x, y], 16, 850, P(u, 'g1')); ring(u, [x, y], FROST, 26, 500, 2);
          await wait(450);
          sparks(u, P(u, 'g1'), FROST, 5, 6, 260); float(u, P(u, 'g1'), '−5', FROST); dmg(u, 'g1', 5); shake(u, 'g1', 200);
          await wait(1000);
        } },
    ],
  });
})();
