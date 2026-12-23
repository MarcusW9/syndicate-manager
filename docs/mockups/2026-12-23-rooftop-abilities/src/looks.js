// Four abilities on the roof, three looks each. A look is one short scene on the real fight's own stage (build.mjs hands it the parts):
// F[0] is ours (teal, on the left), F[1] theirs. Picture only: the numbers are made up and nothing here is a rule yet.
const beat = (by, what, hit, hp, more = {}) => ({ by, do: what, far: true, hit, strong: false, dose: false, hp, ...more });

// ---- small drawings, in the roof's own units
const crystal = (c, x, y, h, lean) => { c.beginPath(); c.moveTo(x - h * 0.22, y); c.lineTo(x + lean - h * 0.1, y - h * 0.75); c.lineTo(x + lean, y - h); c.lineTo(x + lean + h * 0.14, y - h * 0.7); c.lineTo(x + h * 0.22, y); c.closePath(); c.fill(); c.stroke(); };
const frostOn = (a, f, get) => a.draw((c) => { // crystals on shoulders, arms and boots
  const k = get(); if (k <= 0) return; c.fillStyle = '#d9f6ffdd'; c.strokeStyle = '#5fc7f0'; c.lineWidth = 1.5; c.globalAlpha = Math.min(1, k);
  for (const [dx, up, h, lean] of [[-20, 96, 24, -9], [16, 100, 20, 8], [-26, 62, 17, -10], [24, 58, 18, 11], [-16, 10, 20, -8], [20, 8, 22, 9]]) crystal(c, f.x + dx * f.s, f.y - (up + f.air) * f.s, h * k * f.s, lean * k);
});
const arrowAt = (c, x, y, wob, col) => { c.translate(x, y); c.rotate(0.42 + wob); c.strokeStyle = '#ffe9b8'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -74); c.stroke(); c.fillStyle = col; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -78); c.lineTo(s * 11, -86); c.lineTo(s * 11, -66); c.lineTo(0, -56); c.fill(); } };
const tint = (f, css) => { f.el.firstElementChild.style.filter = css; };
const ICE = '#8fe3ff', TEAL = '#3de8d8';

/** Theirs shoots and misses, played up to the shot: the lead-in to every Counter. */
async function theirShot(a) {
  const [us, th] = a.F; await a.wait(0.35); th.pose({ ...a.STEADY, gx: th.hold.aim[0], gy: th.hold.aim[1], ga: th.hold.aim[2] }, 420); await a.wait(0.45); return [us, th];
}
/** Ours aims and lets go; what the hit does is the look's own. */
async function ourShot(a, wait = 0.42) {
  const [us] = a.F, [gx, gy, ga] = us.hold.aim; us.pose({ ...a.STEADY, gx, gy, ga }, 420); if (us.bow) us.act([[0, { pull: 1 }, 260]], 0.5);
  await a.wait(us.bow ? 0.55 : wait); if (us.bow) us.clip = null; a.fire(us, false); await a.wait(0.05); us.pose(null);
}
const strikeBack = (a, us, th, hp) => { a.hurt(th, beat('us', 'counter', 15, hp, { strong: true }), { push: 90, high: true }); a.shout('Counter', us); a.say(`${a.names[1]} misses, and ${a.names[0]} is already there.`); };

export const ABILITIES = [
  {
    id: 'counter', name: 'Counter', held: ['nunchaku', 'pistol'], start: [30, 30],
    rule: 'Once a fight, the first time the other runner misses, this runner closes in at once and lands a hard blow, even from across the roof.',
    roof: 'Today anyone can hit back after a miss up close, and the screen already calls that “Counter”. That one would become “Hits back”, so the word belongs to the ability.',
    looks: [
      { id: 'under', name: 'Under the shot', note: 'Time slows as the shot leaves. It passes over them in a bright line while they run in underneath. The slowest, at about two seconds, and the clearest: you see the miss and the answer together.',
        async play(a) {
          const [us, th] = await theirShot(a), from = th.at(th.muz); a.fire(th, false); a.time(0.2); a.cam.push = 0.22;
          let t0 = null; const off = a.draw((c, now) => { t0 ??= now; const k = Math.min(1, (now - t0) / 0.42), x = a.lerp(from[0], us.x - 260, k); c.globalAlpha = 0.9 * (1 - k * 0.5); c.lineCap = 'round'; c.strokeStyle = '#ffe08a'; c.lineWidth = 5; c.beginPath(); c.moveTo(Math.min(from[0], x + 190), from[1] - 8); c.lineTo(x, from[1] - 8); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); });
          us.whirl = 1200; us.act([[0, { rr: 62, head: -40, legN: 84, legNk: 104, legF: -46, legFk: 20 }, 1400]], 0.3); a.go(a.near2(us, 104, 0.4, { run: 0.9, e: 'lin' })); a.num(us, 'missed', false, '#aab4d4'); await a.wait(0.4);
          a.time(1); off(); a.cam.push = 0; us.whirl = 0; th.pose(null); a.swing(us, 1, 0.2); await a.wait(0.12); strikeBack(a, us, th, [30, 15]); await a.wait(1.2);
        } },
      { id: 'after', name: 'Gone, then there', note: 'The shot goes through a teal after-image where they stood, and they are already beside the shooter. Quick, about one second, and it looks like tech more than footwork.',
        async play(a) {
          const [us, th] = await theirShot(a); const x0 = us.x, ghost = us.el.cloneNode(true); ghost.style.zIndex = 1; ghost.firstElementChild.style.filter = 'brightness(0) invert(1) sepia(1) saturate(9) hue-rotate(118deg)'; ghost.style.transition = 'opacity .7s'; ghost.style.opacity = 0.75; us.el.after(ghost);
          us.el.style.opacity = 0; a.fire(th, false); requestAnimationFrame(() => requestAnimationFrame(() => { ghost.style.opacity = 0; })); a.num(us, 'missed', false, '#aab4d4');
          await a.wait(0.05); await a.move(us, th.x - 108, 0.14, { z: th.z + 0.03, e: 'lin' });
          for (let i = 0; i < 6; i++) a.bit({ kind: 'streak', x: us.x - i * 14, y: us.y - 24 - i * 17, r: Math.max(60, us.x - x0 - 40), dir: 1, life: 0.26, c: TEAL });
          us.el.style.opacity = 1; a.ring([us.x, us.y - 80], 80, TEAL, 0.3); a.swing(us, 1, 0.2); th.pose(null); await a.wait(0.14); strikeBack(a, us, th, [30, 15]); await a.wait(1.1); ghost.remove();
        } },
      { id: 'read', name: 'Reads it, spins in', note: 'No tricks: a teal ring as they read the shot, a spin past it and a jumping blow. It costs the least and uses only moves the fight already has, so it stands out least from an ordinary blow.',
        async play(a) {
          const [us, th] = await theirShot(a); a.ring([us.x, us.y - 88], 86, TEAL, 0.34); await a.wait(0.1); a.fire(th, false); a.num(us, 'missed', false, '#aab4d4');
          a.go(a.flip(us, 1, 0.36)); a.go(a.hop(us, 74, 0.36)); await a.near2(us, 118, 0.38, { run: 0.6 }); th.pose(null); a.swing(us, 1, 0.2); a.go(a.hop(us, 34, 0.24)); await a.wait(0.14); strikeBack(a, us, th, [30, 15]); await a.wait(1.1);
        } },
    ],
  },
  {
    id: 'pin', name: 'Pinning Shot', held: ['bow', 'shotgun'], start: [30, 30],
    rule: 'Once a fight, a hit pins the other runner, who loses their next turn.',
    roof: 'On jobs every hit can pin. One against one that would mean the other runner never gets a turn, so on the roof it works once. It works with any weapon.',
    looks: [
      { id: 'foot', name: 'Pinned by the boot', note: 'A bolt stands in the roof through the edge of their boot. They try to raise the gun, can’t turn, and pull free after the turn they lost. This is the closest to how a pin looks on jobs.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.35); await ourShot(a); a.hurt(th, beat('us', 'shot', 9, [30, 21]), { push: 20 }); await a.wait(0.24); const x = th.x + 16, y = th.y + 2; let wob = 0.5, on = true; const off = a.draw((c, now) => { if (on) arrowAt(c, x, y, wob * Math.sin(now * 38), TEAL); });
          a.shout('Pinned', us); a.ring([x, y], 70, TEAL, 0.5, 0.34); a.sparks([x, y - 4], 1, 8, '#ffe9b8', 260); a.go(a.tween(0.5, (t) => { wob = 0.5 * (1 - t); }));
          await a.wait(0.75); a.say(`${a.names[1]} is pinned, and loses a turn.`);
          for (let i = 0; i < 2; i++) { th.act([[0, { rr: -24, legN: 58, legNk: 20, legF: -20, gy: 16, ga: 34, head: 14 }, 700]], 0.24); a.go(a.tween(0.3, (t) => { wob = 0.16 * (1 - t); })); a.dust(x, y, 3, 0.6); await a.wait(0.48); }
          on = false; off(); a.sparks([x, y - 20], 1, 8, '#ffe9b8', 300); th.act([[0, { rr: -30, legN: 70, legNk: 60 }, 900]], 0.16); a.go(a.move(th, th.x + 34, 0.3)); a.dust(th.x, th.y, 6); await a.wait(0.9);
        } },
      { id: 'aim', name: 'The aim breaks', note: 'Their aim shows as a red line on our runner. The hit knocks the gun up and the line snaps, so you see exactly which shot was lost. It needs an aim line, which the rooftop fight doesn’t draw today.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.3); const [gx, gy, ga] = th.hold.aim; th.pose({ ...a.STEADY, gx, gy, ga }, 300); let k = 0, broke = 0; const off = a.draw((c) => { const p = th.at(th.muz), q = [us.x + 20, us.y - 96]; c.strokeStyle = '#ff5f7f'; c.lineWidth = 3; c.globalAlpha = k * (1 - broke); c.setLineDash([16, 9]); const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; c.beginPath(); c.moveTo(...p); c.lineTo(m[0] + 34 * broke, m[1] - 70 * broke); c.moveTo(m[0] - 34 * broke, m[1] + 60 * broke); c.lineTo(q[0], q[1] + 60 * broke); c.stroke(); });
          a.go(a.tween(0.3, (t) => { k = t; })); await a.wait(0.3); await ourShot(a); a.hurt(th, beat('us', 'shot', 9, [30, 21]), { push: 24 }); a.shout('Pinned', us); a.go(a.tween(0.4, (t) => { broke = t; })); a.sparks([(us.x + th.x) / 2, th.y - 100], 1, 12, '#ff5f7f', 300);
          th.pose({ ga: -78, gx: 8, gy: 2, rr: -14, legN: 26, legNk: 20, legF: -34, legFk: 20, head: -12 }, 500); await a.wait(0.9); a.say(`${a.names[1]} is pinned, and loses a turn.`); await a.wait(0.8); off(); th.pose(null); await a.wait(0.6);
        } },
      { id: 'knee', name: 'Down on one knee', note: 'The hit folds the leg and they stay on one knee, head down, for the turn they lose. It is all in the body, with nothing drawn on top, so it looks the same whatever weapon did it.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.35); await ourShot(a); a.hurt(th, beat('us', 'shot', 9, [30, 21]), { push: 18 }); await a.wait(0.16); th.clip = null; th.pose({ legN: 88, legNk: 92, legF: -8, legFk: 84, rr: 26, head: 24, gx: 16, gy: 34, ga: 58 }, 420); a.shout('Pinned', us); a.dust(th.x, th.y, 7);
          a.ring([th.x, th.y], 66, TEAL, 0.6, 0.32); await a.wait(0.8); a.say(`${a.names[1]} is pinned, and loses a turn.`); await a.wait(1); th.pose(null); a.dust(th.x, th.y, 3, 0.5); await a.wait(0.7);
        } },
    ],
  },
  {
    id: 'knock', name: 'Knocked Back', held: ['shotgun', 'nunchaku'], start: [30, 30], close: true,
    rule: 'Once a fight, a shotgun hit from up close throws the other runner across the roof, so a close fighter has to come in again.',
    roof: 'On jobs it takes a step off their cover. There is no cover on the roof, so here it buys distance: the next shot comes before they can reach you. It needs a shotgun.',
    looks: [
      { id: 'flight', name: 'Off their feet', note: 'The blast lifts them, time slows, and they land on their back and get up. This is the biggest moment. It is close to how a knockout looks, so the health bar has to say they are still in it.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.4); await ourShot(a, 0.3); a.hurt(th, beat('us', 'shot', 13, [30, 17], { strong: true }), { push: 10 }); a.shout('Knocked back', us); th.clip = null; a.time(0.35);
          th.pose({ ...a.LYING, d: 0.6, rr: -64, legN: 58, legNk: 30, legF: 26, legFk: 46 }, 160); a.go(a.move(th, th.x + 330, 0.62, { e: 'lin' })); await a.hop(th, 92, 0.62); a.time(1); a.shake(12); a.dust(th.x, th.y, 14, 1.3); th.pose(a.LYING, 260); a.go(a.move(th, th.x + 50, 0.3)); await a.wait(0.75); a.say(`${a.names[1]} lands on the far side, and has to come in again.`); th.pose(null, 200); a.dust(th.x, th.y, 4); await a.wait(1);
        } },
      { id: 'skid', name: 'Skids back, still standing', note: 'They keep their feet and slide the width of the ring in a long tail of dust, leaving two scuff marks. It can’t be mistaken for a knockout, and it is quick.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.4); await ourShot(a, 0.3); a.hurt(th, beat('us', 'shot', 13, [30, 17], { strong: true }), { push: 10 }); a.shout('Knocked back', us); const x0 = th.x, z0 = th.y; th.clip = null; th.pose({ rr: 30, legN: 74, legNk: 58, legF: -52, legFk: 10, armN: 100, armNe: 40, armF: -50, armFe: 20, head: -14 }, 900);
          let k = 1; const off = a.draw((c) => { c.strokeStyle = '#0a0c28'; c.lineWidth = 7; c.lineCap = 'round'; for (const d of [-7, 7]) { c.globalAlpha = 0.5 * k; c.beginPath(); c.moveTo(x0, z0 + d); c.lineTo(th.x + d * 3, th.y + d); c.stroke(); } });
          a.go(a.move(th, th.x + 340, 0.62)); for (let i = 0; i < 9; i++) { a.dust(th.x - 20, th.y, 4, 1); await a.wait(0.06); } await a.wait(0.3); a.say(`${a.names[1]} slides to the far side, and has to come in again.`); th.pose(null); a.go(a.tween(0.9, (t) => { k = 1 - t; })); await a.wait(1); off();
        } },
      { id: 'roll', name: 'Rolls with it', note: 'They go over backwards twice and come up on one knee, ready. It makes the other runner look good too, and it uses the roll the fight already has. It has less weight than the other two.',
        async play(a) {
          const [us, th] = a.F; await a.wait(0.4); await ourShot(a, 0.3); a.hurt(th, beat('us', 'shot', 13, [30, 17], { strong: true }), { push: 10 }); a.shout('Knocked back', us); th.clip = null; th.pose(a.TUCK, 900); a.go(a.move(th, th.x + 330, 0.72));
          for (let i = 0; i < 2; i++) { a.dust(th.x, th.y, 6); a.go(a.hop(th, 20, 0.34)); await a.flip(th, -1, 0.35); }
          th.pose({ legN: 88, legNk: 92, legF: -8, legFk: 84, rr: 12, head: 2, armN: 60, armNe: 40, armF: -30, armFe: 20 }, 500); a.dust(th.x, th.y, 9); await a.wait(0.6); a.say(`${a.names[1]} rolls to the far side, and has to come in again.`); th.pose(null); await a.wait(0.9);
        } },
    ],
  },
  {
    id: 'ice', name: 'Ice Rounds', held: ['pistol', 'pistol'], start: [30, 30],
    rule: 'The first hit chills the other runner, who then goes second in the next round. Another hit while they are chilled freezes them, and they lose a turn. They can be frozen once a fight.',
    roof: 'Each look shows both steps: the chill, then the freeze. On jobs they can freeze again and again. One against one that would never let the other runner up.',
    looks: [
      { id: 'body', name: 'Frost on the body', note: 'Crystals grow on their shoulders, arms and boots, then a block of ice closes round them and cracks open. This matches the look you picked for jobs, so the player already knows it.',
        async play(a) {
          const [us, th] = a.F; let k = 0, block = 0, crack = 0; const off = frostOn(a, th, () => k); const off2 = a.draw((c) => { if (!block) return; const s = th.s, x = th.x, y = th.y + 6, h = 176 * s * block; c.globalAlpha = 0.62; c.fillStyle = '#a5e6ff'; c.strokeStyle = '#effcff'; c.lineWidth = 3; const pts = [[-52, 0], [-58, -0.42], [-40, -0.86], [-8, -1], [34, -0.93], [55, -0.5], [50, 0]]; c.beginPath(); pts.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](x + px * s, y + py * h)); c.closePath(); c.fill(); c.globalAlpha = 1; c.stroke(); c.globalAlpha = 0.7; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 34 * s, y - h * 0.2); c.lineTo(x - 26 * s, y - h * 0.78); c.moveTo(x + 30 * s, y - h * 0.3); c.lineTo(x + 24 * s, y - h * 0.62); if (crack) { c.moveTo(x - 50 * s, y - h * 0.5); c.lineTo(x - 10, y - h * 0.58); c.lineTo(x + 6, y - h * 0.36); c.lineTo(x + 48 * s, y - h * 0.46); c.moveTo(x - 10, y - h * 0.58); c.lineTo(x - 4, y - h * 0.94); } c.stroke(); });
          await chillShot(a, 'Chilled', () => { a.go(a.tween(0.4, (t) => { k = t; })); tint(th, 'saturate(.55) brightness(1.15)'); th.rate = 0.55; });
          await chillShot(a, 'Frozen', () => { th.clip = null; th.rate = 0; a.go(a.tween(0.22, (t) => { block = t; })); }, 9); await a.wait(0.75); crack = 1; a.sparks(a.body(th), 1, 6, '#dff7ff', 200); await a.wait(0.35);
          block = 0; k = 0; thaw(a, th); await a.wait(0.8); off(); off2();
        } },
      { id: 'floor', name: 'Frozen to the roof', note: 'Frost spreads across the roof under their boots. The second hit sends it up to the waist: they are stuck, but the arms still fight it. It is lively, and it leaves the face and weapon clear to see.',
        async play(a) {
          const [us, th] = a.F; let k = 0, up = 0; const off = a.draw((c) => { if (!k) return; const s = th.s; c.globalAlpha = 0.6; c.fillStyle = '#bfefff'; c.beginPath(); for (let i = 0; i <= 26; i++) { const an = (i / 26) * 6.283, r = (74 + 20 * (i % 2)) * k; c.lineTo(th.x + Math.cos(an) * r, th.y + 3 + Math.sin(an) * r * 0.27); } c.fill(); if (!up) return; c.globalAlpha = 0.94; c.fillStyle = '#c9f1ff'; c.strokeStyle = '#5fc7f0'; c.lineWidth = 1.5; for (const [dx, h, l] of [[-36, 62, -8], [-20, 88, -3], [0, 74, 2], [18, 92, 4], [35, 60, 9]]) crystal(c, th.x + dx * s, th.y + 8, h * up * s, l); });
          await chillShot(a, 'Chilled', () => { a.go(a.tween(0.5, (t) => { k = t; })); th.rate = 0.7; });
          await chillShot(a, 'Frozen', () => { th.clip = null; a.go(a.tween(0.26, (t) => { up = t; })); }, 9);
          for (let i = 0; i < 2; i++) { th.act([[0, { rr: i ? -12 : 16, gx: 20, gy: i ? 0 : 24, ga: i ? -30 : 40, head: 10 }, 900]], 0.24); a.sparks([th.x, th.y - 40], i ? 1 : -1, 5, '#dff7ff', 180); await a.wait(0.5); }
          up = 0; k = 0; thaw(a, th); await a.wait(0.8); off();
        } },
      { id: 'still', name: 'Slow, then stopped', note: 'They turn pale blue and move at half speed with their breath showing. Then they stop dead in mid-move with a white edge, like a paused picture. It is the cheapest and the easiest to read at a glance, but it looks the least like ice.',
        async play(a) {
          const [us, th] = a.F; let cold = true; const puff = async () => { while (cold) { a.bit({ kind: 'puff', x: th.x + th.face * 22, y: th.y - 142 * th.s, vx: th.face * 34, vy: -14, r: 8, life: 0.8, c: '#dff7ff' }); await a.wait(0.34); } };
          await chillShot(a, 'Chilled', () => { tint(th, 'saturate(.4) brightness(1.2) sepia(.3) hue-rotate(160deg)'); th.rate = 0.45; a.go(puff()); });
          await chillShot(a, 'Frozen', () => { cold = false; th.act([[0, { rr: -22, armF: -50, gx: 20, gy: 2, ga: -34, legN: 48, head: -16 }, 1400]], 9); th.rate = 1; a.go(a.wait(0.12).then(() => { th.rate = 0; tint(th, 'grayscale(1) brightness(1.5) sepia(.35) hue-rotate(160deg) drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff)'); a.ring(a.body(th), 110, '#fff', 0.35); })); }, 9);
          await a.wait(1.15); thaw(a, th); await a.wait(0.8);
        } },
    ],
  },
];

/** One of our shots with ice in it. */
async function chillShot(a, word, what, hit = 7) {
  const [us, th] = a.F, hp = word === 'Chilled' ? [30, 30 - hit] : [30, 14]; await a.wait(0.3); await ourShot(a); a.hurt(th, beat('us', 'shot', hit, hp), { push: 14 }); a.shout(word, us); a.ring(a.body(th), 70, ICE, 0.4); a.sparks(a.body(th), 1, 12, '#dff7ff', 300); what();
  await a.wait(0.5); a.say(word === 'Chilled' ? `${a.names[1]} is chilled, and goes second next round.` : `${a.names[1]} is frozen, and loses a turn.`); await a.wait(word === 'Chilled' ? 0.75 : 0.35);
}
function thaw(a, th) { th.rate = 1; tint(th, ''); th.clip = null; th.pose(null); const p = a.body(th, 70); for (const d of [-1, 1]) a.sparks(p, d, 14, '#dff7ff', 420); a.burst(p, 60, '#e9fbff'); a.ring(p, 100, ICE, 0.35); a.shake(5); }
