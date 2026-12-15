// Help arrives in a raid (2026-12-15; the owner: "a moment like in lord of the rings when the king stands alone and rohan comes, the
// scene where you are getting backup and youre being saved"). Picture only: nothing here touches the game.
// The scene on every card: a big raid on the hall. Only Kade and Vex were home; Vex is down and Kade, hurt, holds alone against four
// raiders. Two runners sent for from another hall, Rook and Tam, come in through the back door (left edge) and the nearest raiders
// falter for a round. The engine already brings help in at a set round (buildFight's `reinforce`, the hit posts' fight); raids would
// use it once the player sends for help mid-fight.
(function () {
  const { wait, tween, P, el, label, fade, moveTo, spawn, setHp, lerp, ease } = Kit;
  const FX = () => Kit.fx;
  const CREW = '#3de8d8', GOLD = '#f2d541', DAWN = '#ffe2a8';
  const DOOR = [4, 186]; // the back door, on the left edge
  const IN = { R: [72, 150], T: [86, 206] }; // where Rook and Tam stand once in

  // The set-up every card shares: Mara and Joss are not home (hidden), Vex is down, Kade is low, and the raiders have pushed in.
  function stage(u) {
    for (const id of ['M', 'J']) u.tok[id].g.style.display = 'none';
    const v = u.tok.V; const [x, y] = v.pos; v.g.setAttribute('transform', `translate(${x} ${y + 3}) rotate(80)`); v.g.style.opacity = 0.45;
    v.g.querySelector('circle.b').style.stroke = '#6b7280'; setHp(u, 'V', 0); setHp(u, 'K', 0.22);
    const door = el('rect', { x: 0, y: DOOR[1] - 16, width: 6, height: 32, fill: '#2b3340', stroke: '#566173', 'stroke-width': 0.8 }, u.fx0);
    const t = label(u, [26, DOOR[1] + 26], 'BACK DOOR', '#566173'); t.style.fontSize = '6px';
    return door;
  }
  // The raiders take their shots at Kade: a beat of the last stand.
  async function pressed(u, n = 2) {
    for (const g of ['g3', 'g4'].slice(0, n)) { await FX().shoot(u, g, 'K', { col: '#ff8a98', miss: g === 'g3' }); if (g === 'g4') await FX().impact(u, 'K', { from: g, hp: 3, col: '#ff8a98' }); }
  }
  // A runner comes in: added to the scene at the door, and runs to their place.
  function arrive(u, id, name, ms = 420) {
    const o = spawn(u, name[0], DOOR, 'crew'); u.tok[id] = o;
    return moveTo(o, IN[id], ms, ease.out).then(() => o);
  }
  // The nearest raiders falter: a shudder, a step back, SHAKEN over the group.
  async function falter(u) {
    const g = FX().group(u, ['g3', 'g4'], 'SHAKEN', '#ff8a98');
    await Promise.all([FX().knock(u, 'g3', 'R', 6, 320), FX().knock(u, 'g4', 'T', 6, 320)]);
    await wait(900); fade(g, 400);
  }

  Kit.ability({
    id: 'helparrives', name: 'Help arrives (a raid)',
    added: '2026-12-15', inGame: true, chosen: ['door'],
    rules: 'Built (2026-12-15, the owner\'s ask): in a big raid the player can send for help once, between rounds. Up to two people who are free and not in the hall come in at a set round (2 rounds from the same district, 3 across town, 4 from or to Glass Heights; the hit posts\' timings). As they come in, anyone down is dragged clear (stable: no death roll), and the biggest group of raiders who are people falters: their turn that round is lost (a boss and machines shrug it off). Hands-off, a crew sends for help itself as soon as anyone is hit; any later and it comes too late (docs/sims/raid-help-2026-12-15.md).',
    decided: "The door bursts open, with no word over the helpers (owner, 2026-12-15). Built in ui/fightstage.js (the helpDoor step): letterbox bars, a flash and a shaft of warm light from behind the crew's side, the helpers run in through it, and the raiders who falter shudder.",
    text: {
      feed: [
        'With {target} hit, the crew sends for help.',
        'Help is on the way: {who} will be here in 3 rounds.',
        '{who} comes through the back door and joins the fight.',
        '{who} drags {target} clear. They are stable and out of danger.',
        'Help coming through the door throws off {enemies}. They lose their turn this round.',
      ],
      names: { who: 'Rook', target: 'Vex', enemies: 'The raiders by the stairs' },
    },
    variants: [
      { id: 'now', tag: 'Now', name: 'Today: they run in', note: 'What a hit post\'s help looks like today, the standby\'s run-in: each runner slides in from the edge to their place and the feed says they joined. Quick (about 0.5 s each), so it never stalls a round, but it reads like any other move, not a rescue.',
        async play(u) {
          stage(u); await pressed(u);
          await arrive(u, 'R', 'Rook'); await arrive(u, 'T', 'Tam');
          await wait(1800);
        } },
      { id: 'door', tag: 'Proposal', name: 'The door bursts open', note: 'A cinematic beat: letterbox bars, the camera pushes onto the back door, it bangs open and a shaft of warm light spills across the floor. Two silhouettes stand in it, then charge in, firing as they come; the raiders nearest them falter. About 2.5 s, once a fight: the big moment, and the light says plainly "this is the turn".',
        async play(u) {
          const door = stage(u); await pressed(u);
          const bars = [el('rect', { x: 0, y: 0, width: 360, height: 0, fill: '#000' }, u.svg), el('rect', { x: 0, y: 230, width: 360, height: 0, fill: '#000' }, u.svg)];
          tween(300, (e) => { bars[0].setAttribute('height', 22 * e); bars[1].setAttribute('y', 230 - 22 * e); bars[1].setAttribute('height', 22 * e); }, ease.out);
          await FX().cam(u, [60, 180], 1.6, 450);
          await wait(250);
          FX().quake(u, 3, 260);
          await tween(160, (e) => door.setAttribute('width', 6 - 4 * e));
          const shaft = el('path', { d: `M0 ${DOOR[1] - 16} L130 ${DOOR[1] - 44} L150 ${DOOR[1] + 40} L0 ${DOOR[1] + 16} Z`, fill: DAWN }, u.fx0); shaft.style.opacity = 0;
          FX().flash(u, DAWN, 0.4, 260); await tween(300, (e) => { shaft.style.opacity = 0.28 * e; });
          const sil = [spawn(u, '', [10, DOOR[1] - 8], 'crew'), spawn(u, '', [12, DOOR[1] + 10], 'crew')];
          sil.forEach((s) => { s.g.querySelector('circle').style.fill = '#11151c'; s.g.querySelector('circle').style.stroke = DAWN; });
          await wait(500); sil.forEach((s) => s.g.remove());
          await FX().cam(u, null, 1, 380);
          await Promise.all([arrive(u, 'R', 'Rook', 380), arrive(u, 'T', 'Tam', 460)]);
          await FX().shoot(u, 'R', 'g3'); FX().impact(u, 'g3', { from: 'R', hp: 6 });
          await falter(u);
          tween(600, (e) => { shaft.style.opacity = 0.28 * (1 - e); }).then(() => shaft.remove()); tween(300, (e) => { bars[0].setAttribute('height', 22 * (1 - e)); bars[1].setAttribute('y', 230 - 22 * (1 - e)); bars[1].setAttribute('height', 22 * (1 - e)); }).then(() => bars.forEach((b) => b.remove()));
          await wait(1000);
        } },
      { id: 'onway', tag: 'Proposal', name: 'You see them coming', note: 'Builds the hope over rounds instead of one beat: from the call, a chip at the back door counts down ("ROOK, TAM · 2 ROUNDS"), and a marker for them slides along the map\'s edge toward the hall each round. On their round the marker reaches the door and they come straight in firing. Cheap per round (a chip and a marker, about 1 s on arrival); the waiting is the drama, and the player always knows how long to hold.',
        async play(u) {
          const door = stage(u);
          const chip = el('g', { transform: `translate(14 ${DOOR[1] - 40})` }, u.fx);
          el('rect', { x: 0, y: -9, width: 96, height: 13, fill: '#0f141b', stroke: CREW, 'stroke-width': 0.8 }, chip);
          const txt = el('text', { x: 5, y: 0, fill: CREW, 'font-size': 7, 'font-family': 'Rajdhani, sans-serif', 'font-weight': 700 }, chip);
          const mark = el('g', {}, u.fx); el('path', { d: 'M0 -5 L7 0 L0 5 Z', fill: CREW }, mark);
          const path = [[4, 20], [4, 80], [4, 140], [4, DOOR[1]]];
          for (const [i, left] of [[0, '2 ROUNDS'], [1, '1 ROUND']]) {
            txt.textContent = `ROOK, TAM · ${left}`;
            await tween(500, (e) => { const p = lerp(path[i], path[i + 1], e); mark.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
            const lr = label(u, [300, 18], `ROUND ${6 + i}`, '#8b95a6'); lr.style.fontSize = '7px';
            await pressed(u, 1); await wait(300); lr.remove();
          }
          txt.textContent = 'ROOK, TAM · NOW';
          await tween(360, (e) => { const p = lerp(path[2], path[3], e); mark.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
          mark.remove(); FX().wave(u, DOOR, CREW, 24, 420, 1.6); fade(chip, 300);
          await Promise.all([arrive(u, 'R', 'Rook', 340), arrive(u, 'T', 'Tam', 400)]);
          await FX().shoot(u, 'T', 'g4'); FX().impact(u, 'g4', { from: 'T', hp: 6 });
          FX().callout(u, [80, 120], 'HELP\'S HERE', GOLD, { size: 10 });
          await falter(u); await wait(800);
        } },
      { id: 'stand', tag: 'Proposal', name: 'Alone, then the horn', note: 'The Rohan beat itself: as the raiders close in, the map drains of colour and a single light picks out Kade standing over Vex, quiet for a moment. Then a ring of sound rolls in from the back door across the floor (the call answered), colour floods back, Rook and Tam sprint in, and every raider the ring touches flinches. About 3 s; the most moving and the slowest, so only once a fight and only when someone is already down.',
        async play(u) {
          stage(u); await pressed(u, 1);
          const world = u.world; world.style.transition = 'filter .5s'; world.style.filter = 'saturate(0.1) brightness(0.6)';
          const spot = el('circle', { cx: P(u, 'K')[0], cy: P(u, 'K')[1], r: 30, fill: DAWN }, u.fx0); spot.style.opacity = 0;
          await tween(500, (e) => { spot.style.opacity = 0.2 * e; });
          const lone = label(u, [P(u, 'K')[0], P(u, 'K')[1] + 30], 'HOLDING', '#c9d2dc'); lone.style.fontSize = '7px'; lone.setAttribute('text-anchor', 'middle');
          await wait(700);
          const ring = el('circle', { cx: DOOR[0], cy: DOOR[1], r: 4, fill: 'none', stroke: GOLD, 'stroke-width': 3 }, FX().glow(u));
          world.style.filter = '';
          const hit = new Set();
          await tween(800, (e) => {
            const r = 4 + 380 * e; ring.setAttribute('r', r); ring.style.opacity = 1 - e * 0.8;
            for (const id of ['g1', 'g2', 'g3', 'g4']) if (!hit.has(id) && Math.hypot(P(u, id)[0] - DOOR[0], P(u, id)[1] - DOOR[1]) < r) { hit.add(id); FX().knock(u, id, DOOR, 5, 300); }
          }, ease.out);
          ring.remove(); tween(300, (e) => { spot.style.opacity = 0.2 * (1 - e); }).then(() => spot.remove()); fade(lone, 300);
          await Promise.all([arrive(u, 'R', 'Rook', 360), arrive(u, 'T', 'Tam', 420)]);
          FX().callout(u, [80, 120], 'HELP\'S HERE', GOLD, { size: 11 });
          await FX().shoot(u, 'R', 'g3'); FX().impact(u, 'g3', { from: 'R', hp: 6 });
          await falter(u); await wait(800);
        } },
    ],
  });
})();
