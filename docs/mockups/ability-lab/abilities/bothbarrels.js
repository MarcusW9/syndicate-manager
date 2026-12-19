// Both Barrels: the shotgun's third piece (owner's pick 2026-12-16, /add-weapon stage 3). Picture only; nothing in src/ yet.
// The Two Doors frame's trick, for any shotgun: once a fight, fire twice in one round. Vex fires from cover.
(function () {
  const { wait, P, label, fade } = Kit;
  const FX = () => Kit.fx;
  const NEAR = [['g3', 0.55], ['g1', 0.4], ['g2', 0.3]];

  Kit.ability({
    id: 'bothbarrels', name: 'Both Barrels',
    added: '2026-12-17', inGame: true, chosen: ['double'],
    decided: 'Double tap, the same target (Claude’s pick on the owner’s “go with your picks”, 2026-12-17). Fires by itself the first time they fire at a group of three or more up; the name stays on every frame, as a figure of speech. Built 2026-12-17 (core/fight.js, two cones in one round).',
    rules: 'The shotgun’s piece (owner’s pick, 2026-12-16): a move, once a fight. The holder fires the shotgun twice in one round, each shot a full cone with its own shares. The Two Doors frame’s look made into a rule any frame can learn (the frames are looks only). Open question for the owner, shown by the two cards: the second shot at the same target (the same cone twice), or at a second target of their choosing (two cones). Draft: the same target, so the round screen shows one cone marked ×2. When it fires: draft, by itself the first round the spread can catch three or more, the player able to hold it back. The name on a pump or single-barrel look: draft, a figure of speech (the frames are looks only).',
    text: {
      names: { who: 'Vex', enemy: 'Guard C', enemies: 'Guards A, B and C' },
      title: 'Both Barrels', slot: 'Move', needs: 'Shooting, a shotgun', word: 'Both barrels',
      desc: 'Once per fight, the first time they fire at a group with three or more enemies still standing, they fire the shotgun twice that round at that group. Each blast can hit everyone in the spread, as a normal blast does. Needs a shotgun.',
      offer: '{op} never fires one barrel when two will do. We could make something of that.',
      rows: [['Round screen', ['{who} fires both barrels at {enemy}. The spread can hit {enemies}, twice.']]],
      feed: ['{who} fires both barrels into {enemies}.', '{who} fires the second barrel and {enemy} goes down.'],
    },
    variants: [
      { id: 'now', tag: 'Now', name: 'One blast a round', note: 'What the game draws today: one cone from cover, one shell.',
        async play(u) { await wait(400); await FX().cone(u, 'V', 'g3', NEAR, { hp: 20 }); await wait(1400); } },
      { id: 'double', tag: 'Proposal', name: 'Double tap, one beat', note: 'The same cone twice, the second blast 180 ms behind the first, two shells kicked out, a ×2 over Vex. One beat for the move (about 600 ms) and the rule stays simple: one aim, everyone in the cone hit twice. The look of a pump fired fast, though; nothing says “two barrels” except the count.',
        async play(u) {
          await wait(400); FX().callout(u, [P(u, 'V')[0], P(u, 'V')[1] - 24], 'BOTH BARRELS ×2', '#ffb347');
          const one = FX().cone(u, 'V', 'g3', NEAR, { hp: 20 }); await wait(180);
          await Promise.all([one, FX().cone(u, 'V', 'g3', NEAR, { hp: 20 })]); await wait(1300);
        } },
      { id: 'split', tag: 'Proposal', name: 'Two barrels, two cones', note: 'Both barrels go together, splayed: one cone at Guard C’s group, one at Guard D on the other side, fired in the same instant, a wider double wedge and two shells. Reads as two barrels, and lets the player split the shot across two groups. Costs a rules change: the round screen needs a second target pick and shows two cones.',
        async play(u) {
          await wait(400); FX().callout(u, [P(u, 'V')[0], P(u, 'V')[1] - 24], 'BOTH BARRELS', '#ffb347');
          FX().quake(u, 2, 220);
          await Promise.all([FX().cone(u, 'V', 'g1', [['g3', 0.55], ['g1', 0.45]], { hp: 20, deg: 20 }), FX().cone(u, 'V', 'g4', [['g4', 0.45]], { hp: 20, deg: 20 })]);
          await wait(1400);
        } },
    ],
  });
})();
