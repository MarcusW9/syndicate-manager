// Slug: the shotgun's first piece (owner's pick 2026-12-16, /add-weapon stage 3). Picture only; nothing in src/ yet.
// Vex has the shotgun. Guard B stands far back behind an armour plate: the spread reaches them thinly and the plate eats it. The slug is
// the answer: one heavy shot instead of the spread, a full hit at any range, through the plate.
(function () {
  const { wait, tween, P, el, label, fade, dmg } = Kit;
  const FX = () => Kit.fx;
  const HOT = '#fff3b0', SLUG = '#ffd9a0';
  const setup = (u) => ({ plate: FX().plateOn(u, 'g2') });
  // The heavy round: a short muzzle bloom, one thick tracer, a hit-stop, the plate shattering and a full hit through it.
  async function slug(u, o = {}) {
    const a = P(u, 'V'), b = P(u, 'g2');
    FX().muzzle(u, a, b, HOT, 16); FX().quake(u, 1.6, 180);
    await FX().tracer(u, a, b, SLUG, o.ms || 170, 4.2, 0.25);
    o.plate.crack(a); FX().shards(u, b, '#8fd8ff', a, 10);
    await FX().impact(u, 'g2', { from: a, hp: 20, big: true, col: SLUG });
  }

  Kit.ability({
    id: 'slug', name: 'Slug',
    added: '2026-12-17', inGame: true, chosen: ['heavy'],
    decided: 'One heavy round (Claude’s pick on the owner’s “go with your picks”, 2026-12-17). Fires by itself on the first shotgun attack from cover at an enemy with a plate (from cover only: fired whatever the stance, it cost the stepped-out blasts in the sim); the plate cracks as the slug goes through. Built 2026-12-17 (core/fight.js strike mode slug, ui/fightstage.js tracer is-slug).',
    rules: 'The shotgun’s piece (owner’s pick, 2026-12-16): a move, once a fight. Instead of the spread, one heavy shot at one target: a full hit at any range (no falloff with distance), and it goes through an armour plate (the gun’s hit ignores the plate, as armour-piercing does). Nobody else in the cone is hit. The answer to a brute or a gun drone the spread only scratches. Shotgun only: nothing else fires a slug. Draft numbers, for the sims: a full shotgun hit, armour-piercing, still rolled like any shot. Open for the owner: (1) the pictures crack the plate as the slug goes through, which armour-piercing does not do today (it leaves the plate whole); (2) when it fires: draft, by itself (as Ricochet does) the first time they shoot at a plated enemy, with the player able to hold it back or call it on the round screen.',
    text: {
      names: { who: 'Vex', enemy: 'Guard B' },
      title: 'Slug', slot: 'Move', needs: 'Shooting, a shotgun', word: 'Slug',
      desc: 'Once per fight, the first time they fire from cover at an enemy with armour plate, they fire one slug at that enemy instead of the spread. If it lands, it hits as hard as up close at any range, and goes straight through the plate, cracking it. Needs a shotgun.',
      offer: '{op} keeps one slug back for whatever the spread won’t stop. We could make something of that.',
      rows: [['Round screen', ['{who} fires a slug at {enemy}. Range won’t weaken it, and armour plate won’t stop it.']]],
      feed: ['{who} fires a slug into {enemy}.', 'The slug cracks {enemy}’s plate and goes through.', '{who}’s slug drops {enemy}.'],
    },
    variants: [
      { id: 'now', tag: 'Now', name: 'The spread at a plated guard', note: 'What the game draws for a shotgun today: the cone. Guard B is far back, so the pellets reach them at a quarter share and the plate takes it all; Guard C, nearer, takes more. Against a plated target at range the shotgun has nothing.',
        async play(u) {
          const s = setup(u); await wait(400);
          await FX().cone(u, 'V', 'g2', [['g3', 0.55], ['g2', 0.25, 0]], { hp: 20 });
          FX().callout(u, [P(u, 'g2')[0], P(u, 'g2')[1] - 22], 'PLATE HOLDS', '#8fd8ff');
          await wait(1300);
        } },
      { id: 'heavy', tag: 'Proposal', name: 'One heavy round', note: 'No wedge at all: a bigger white muzzle bloom, one thick tracer, a short hit-stop, the plate shatters and the full number goes through. Reads at once as “not the spread”, and costs one beat (about 450 ms), like any special move. It looks like a heavy gun’s shot, so the shotgun’s own feel is only in the brass shell.',
        async play(u) {
          const s = setup(u); await wait(400);
          FX().callout(u, [P(u, 'V')[0], P(u, 'V')[1] - 24], 'SLUG', '#ffb347');
          await slug(u, s); await wait(1200);
        } },
      { id: 'line', tag: 'Proposal', name: 'The cone closes to a line', note: 'The cone’s wedge opens as usual, then squeezes shut to a single bright line aimed at Guard B, and the slug runs down it. Teaches the trade on sight: everything the spread would have caught is let go for one body. A longer beat (about 900 ms), and the wedge has to be drawn even though no pellets fly.',
        async play(u) {
          const s = setup(u); await wait(400);
          const a = P(u, 'V'), b = P(u, 'g2');
          const base = Math.atan2(b[1] - a[1], b[0] - a[0]), R = 200;
          const w = el('path', { fill: '#ffb347', opacity: 0.22, stroke: '#ffb347', 'stroke-width': 0.8 }, u.fx0);
          const wedge = (deg) => { const h = (deg * Math.PI) / 180, p1 = [a[0] + Math.cos(base - h) * R, a[1] + Math.sin(base - h) * R], p2 = [a[0] + Math.cos(base + h) * R, a[1] + Math.sin(base + h) * R]; w.setAttribute('d', `M${a[0]} ${a[1]}L${p1[0]} ${p1[1]}A${R} ${R} 0 0 1 ${p2[0]} ${p2[1]}Z`); };
          wedge(25); for (const id of ['g3', 'g1']) { const r = el('circle', { cx: P(u, id)[0], cy: P(u, id)[1], r: 13, fill: 'none', stroke: '#ffb347', 'stroke-width': 1 }, u.fx0); tween(500, (t) => (r.style.opacity = 1 - t)).then(() => r.remove()); }
          await wait(250);
          await tween(420, (t) => { wedge(25 * (1 - t) + 0.6 * t); w.setAttribute('opacity', 0.22 + 0.5 * t); }, Kit.ease.io);
          FX().callout(u, [P(u, 'V')[0], P(u, 'V')[1] - 24], 'SLUG', '#ffb347');
          await slug(u, { ...s, ms: 200 }); fade(w, 300); await wait(1200);
        } },
    ],
  });
})();
