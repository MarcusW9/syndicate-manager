// The rooftop fight, played (mockup, 2026-12-22). plan.js settles every roll first; this turns each beat into movement, both runners at
// once, on one scene clock (pause, half speed, slow motion and the stop on a hit all bend that clock and nothing else).
{
  const $ = (id) => document.getElementById(id), stage = $('stage'), back = $('back').getContext('2d'), front = $('front').getContext('2d'), layer = $('figs');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = { out: (t) => 1 - (1 - t) ** 3, io: (t) => t * t * (3 - 2 * t), lin: (t) => t, in: (t) => t * t };
  const load = (src) => { const i = new Image(); i.src = src; return i; };
  const img = { city: load('city.webp'), roof: load('roof.webp') };
  const svgImg = (s) => load(URL.createObjectURL(new Blob([s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')], { type: 'image/svg+xml' })));
  const face = { nun: svgImg(CAST.nun.face), gun: svgImg(CAST.gun.face) };

  // the watching tongs: the same figures in two poses, drawn once as pictures
  const crowd = CAST.crowd.map((svg, i) => {
    const box = document.createElement('div'); box.innerHTML = svg; const el = box.firstElementChild;
    el.querySelectorAll('.rb,.sf,.pf-blanket,.pf-face-shut').forEach((n) => n.remove());
    const pose = (o) => { el.querySelectorAll('[data-j]').forEach((g) => { const at = g.dataset.at ?? '0,0'; g.setAttribute('transform', `translate(${at}) rotate(${o[g.dataset.j] ?? 0})`); }); el.setAttribute('width', 360); el.setAttribute('height', 660); el.setAttribute('viewBox', '-90 -230 180 330'.replace('330', '250')); return svgImg(el.outerHTML); };
    const folded = i % 3 === 1;
    const left = i < 4, x = left ? [452, 524, 588, 668][i] : [948, 1024, 1092, 1160][i - 4];
    return { stand: pose(folded ? { armN: -34, armNe: -112, armF: -30, armFe: -116, legN: -7, legF: 7 } : { armN: 6, armNe: -18, armF: -8, armFe: -24, legN: -6, legF: 6, head: -3 }), up: pose({ armN: -158, armNe: -24, armF: -140, armFe: -30, legN: -8, legF: 8, head: -8 }), x, y: 596 + (i % 2) * 9, dir: left ? 1 : -1, side: left ? 0 : 1, joy: 0, p: rnd(6) };
  });

  const F = {}; for (const k of ['nun', 'gun']) { const el = document.createElement('div'); el.className = 'pf'; layer.append(el); F[k] = new Fighter(k, el, CAST[k].svg, CAST.shotgun); }
  const N = F.nun, G = F.gun, other = (f) => (f === N ? G : N);

  // ---- the scene clock
  let now = 0, user = 1, slow = 1, stop = 0, paused = false, run = 0, waits = [], tweens = [];
  const GONE = Symbol('gone'), KO = Symbol('ko');
  const wait = (s) => { const id = run; return new Promise((ok, no) => waits.push({ at: now + s, ok, no, id })); };
  const tween = (dur, fn, e = 'out') => { const id = run; return new Promise((ok, no) => tweens.push({ t0: now, dur, fn, e: ease[e], ok, no, id })); };
  const cut = () => { run++; waits.forEach((w) => w.no(GONE)); tweens.forEach((w) => w.no(GONE)); waits = []; tweens = []; };
  const go = (p) => { p.catch((e) => { if (e !== GONE && e !== KO) console.error(e); }); return p; };

  // ---- the camera
  const cam = { x: 800, y: 560, z: 0.6, sx: 0, sy: 0, kick: 0, push: 0 }; let W = 0, H = 0, D = 1;
  const size = () => { const r = stage.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); for (const c of [back.canvas, front.canvas]) { c.width = Math.round(W * D); c.height = Math.round(H * D); } aim(1); };
  const aim = (k) => {
    const mid = (N.x + G.x) / 2, dist = Math.abs(N.x - G.x), lo = Math.max(W / 1600, H / 900), z = clamp(W / (dist + 330 + 130 * Math.max(N.cur.d, G.cur.d, 0)), lo, Math.min(H / 450, 1.35)) * (1 + cam.push);
    const cx = clamp(cam.on ? lerp(mid, cam.on.x - cam.on.face * 40, 0.75) : mid, W / z / 2, 1600 - W / z / 2), y = (N.y + G.y) / 2, cy = clamp(y - 0.2 * H / z, H / z / 2, 900 - H / z / 2);
    cam.x = lerp(cam.x, cx, k); cam.y = lerp(cam.y, cy, k); cam.z = lerp(cam.z, z, k);
    cam.x = clamp(cam.x, W / cam.z / 2, 1600 - W / cam.z / 2); cam.y = clamp(cam.y, H / cam.z / 2, 900 - H / cam.z / 2);
  };
  const shake = (n) => { if (!calm) cam.kick = Math.max(cam.kick, n); };

  // ---- sparks, dust, light
  let bits = [], marks = [], nums = [], light = 0, lightAt = [0, 0], glow = '#ffcf80';
  const bit = (o) => { if (bits.length < 260) bits.push({ t: 0, life: 0.4, vx: 0, vy: 0, g: 0, r: 3, ...o }); };
  const dust = (x, y, n = 6, k = 1) => { for (let i = 0; i < n; i++) bit({ kind: 'puff', x: x + rnd(12, -12), y: y + rnd(3, -3), vx: rnd(90, -90) * k, vy: rnd(-10, -46) * k, r: rnd(11, 5) * k, life: rnd(0.55, 0.3), c: '#b9b6d8' }); };
  const sparks = (p, dir, n, c, v = 420) => { for (let i = 0; i < n; i++) { const a = (dir > 0 ? 0 : Math.PI) + rnd(1.1, -1.1); bit({ kind: 'line', x: p[0], y: p[1], vx: Math.cos(a) * rnd(v, v * 0.3), vy: Math.sin(a) * rnd(v, v * 0.3) - 60, g: 900, life: rnd(0.36, 0.16), r: rnd(3.4, 1.6), c }); } };
  const burst = (p, r, c) => bit({ kind: 'star', x: p[0], y: p[1], r, c, life: 0.16, a: rnd(6) });
  const ring = (p, r, c, life = 0.4, flat = 0) => bit({ kind: 'ring', x: p[0], y: p[1], r, c, life, flat });
  const num = (f, text, big, c) => nums.push({ x: f.x + rnd(18, -18), y: f.y - (170 + f.air) * f.s, t: 0, text, big, c, lane: nums.length % 3 });

  // ---- words
  const say = (t) => { $('line').textContent = t; };
  const shout = (t, f) => { const e = $('shout'); e.textContent = t; e.style.color = CAST[f.kind].light; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
  const A = CAST.nun.handle, B = CAST.gun.handle, any = (...a) => a[Math.floor(Math.random() * a.length)];

  // ---- the state of the fight
  const hp = { nun: 100, gun: 100 }; let mine = 'nun', call = 'read', fight = null, over = true, tokens = false;
  const bars = () => { for (const k of ['nun', 'gun']) { const p = document.querySelector(`[data-hud=${k}]`); p.querySelector('i').style.width = p.querySelector('s').style.width = `${hp[k]}%`; p.querySelector('em').textContent = hp[k]; p.classList.toggle('low', hp[k] <= 30); } };
  const cheer = (f, k = 0.7) => { const side = f.kind === mine ? 0 : 1; crowd.forEach((c) => { if (c.side === side && Math.random() < 0.75) c.joy = Math.max(c.joy, k + rnd(0.3)); }); if (k > 0.6) Snd.play('cheer'); };

  // ---- moves
  const toward = (f) => (other(f).x >= f.x ? 1 : -1);
  const move = (f, x, dur, { z = f.z, run: r = 0, e = 'out' } = {}) => { const x0 = f.x, z0 = f.z, x1 = clamp(x, 450, 1150), z1 = clamp(z, 0.12, 0.92); f.run = r; f.back = (x1 - x0) * f.face < 0; return tween(dur, (t) => { f.x = lerp(x0, x1, t); f.z = lerp(z0, z1, t); }, e).then(() => { f.run = 0; }); };
  const close = (f, gap, dur, o = {}) => { const v = other(f); let x = v.x - toward(f) * gap; if (x < 450 || x > 1150) { x = clamp(x, 450, 1150); if (Math.abs(x - v.x) < gap) go(move(v, x + toward(f) * gap, dur, { z: v.z })); } return move(f, x, dur, { z: v.z + 0.03 * (f === N ? 1 : -1), run: 1, e: 'io', ...o }); };
  const hop = (f, h, dur) => tween(dur, (t) => { f.air = h * 4 * t * (1 - t); }, 'lin').then(() => { f.air = 0; Snd.play('step'); dust(f.x, f.y, 4, 0.6); });
  const flip = (f, dir, dur) => tween(dur, (t) => { f.spin = 360 * dir * t; }, 'io').then(() => { f.spin = 0; });
  const TUCK = { legN: 98, legNk: 128, legF: 86, legFk: 120, rr: 26, armN: 60, armNe: 100, armF: 60, armFe: 100, gx: 10, gy: 22, ga: 40, head: 14 };
  const roll = (f, x, dur) => { f.act([[0, TUCK, 900], [dur * 0.82, {}, 400]], 0); f.whirl = 0; dust(f.x, f.y, 5); return Promise.all([move(f, x, dur, { e: 'io' }), flip(f, (x - f.x) * f.face > 0 ? 1 : -1, dur)]).then(() => dust(f.x, f.y, 4, 0.7)); };
  const SW = [
    [[0, { armN: 168, armNe: 42, rr: -8, legN: 34, legNk: 40, armF: 40, armFe: 60 }, 900], [0.11, { armN: 72, armNe: 6, rr: 17, legN: 52, legNk: 46, legF: -38, legFk: 8, armF: -30, armFe: 50 }, 1500]],
    [[0, { armN: -24, armNe: 30, rr: 16, legN: 46, legNk: 50 }, 900], [0.11, { armN: 112, armNe: 12, rr: 0, legN: 50, legNk: 34, legF: -34, legFk: 10, armF: -20, armFe: 70 }, 1500]],
    [[0, { armN: 104, armNe: 128, rr: 12, armF: 70, armFe: 90 }, 900], [0.1, { armN: 90, armNe: 0, rr: 13, legN: 56, legNk: 54, legF: -40, legFk: 6, armF: -40, armFe: 40 }, 1600]],
  ];
  const KICK = [[0, { legN: 78, legNk: 118, rr: -8, legF: -4, legFk: 16 }, 1100], [0.12, { legN: 96, legNk: 2, ftN: -72, rr: -28, legF: -6, legFk: 14, armN: -30, armNe: 60, armF: 40, armFe: 70, head: 16 }, 1700]];
  const swing = (f, i, hold = 0.12) => { f.whirl = 0; f.nv += i === 1 ? 900 : -900; f.act(SW[i], hold); Snd.play('swing'); };
  const body = (f, h = 92) => [f.x - f.face * 4, f.y - (h + f.air) * f.s];

  function hurt(v, d, { push = 24, heavy = false, high = false } = {}) {
    const by = other(v), dir = by.x < v.x ? 1 : -1, last = hp[v.kind] - d <= 0;
    hp[v.kind] = Math.max(0, hp[v.kind] - d); bars(); v.limp = hp[v.kind] < 30 ? 1 : 0;
    const p = body(v, high ? 130 : 88); p[0] -= dir * 16;
    num(v, `-${d}`, heavy, heavy ? '#ffd23f' : '#fff'); burst(p, heavy ? 58 : 34, heavy ? '#ffd23f' : '#fff'); sparks(p, dir, heavy ? 16 : 7, heavy ? '#ffb03a' : '#fff3d0'); if (heavy) ring(p, 90, '#fff', 0.28);
    Snd.play(heavy ? 'heavy' : any('hit', 'crack')); if (heavy || Math.random() < 0.4) Snd.play('hurt');
    stop = Math.max(stop, heavy ? 0.1 : 0.045); shake(heavy ? 13 : 5); cheer(by, heavy ? 0.9 : 0.4); v.whirl = 0;
    if (last) { go(ko(v, dir)); throw KO; }
    v.act([[0, { rr: -19 - (heavy ? 12 : 0), head: -26, armN: 20, armNe: 40, armF: -30, armFe: 40, legN: 30, legNk: 14, legF: -34, legFk: 34, gx: 5, gy: 18, ga: 30 }, 1500], [heavy ? 0.24 : 0.12, { rr: 13, head: 9 }, 300]], 0.1);
    if (push) { go(move(v, v.x + dir * push, heavy ? 0.42 : 0.2)); if (heavy) for (let i = 1; i < 5; i++) go(wait(i * 0.06).then(() => dust(v.x, v.y, 2, 0.8))); }
  }
  const block = (v, push = 14) => { const dir = other(v).x < v.x ? 1 : -1, p = [v.x - dir * 34, v.y - 92 * v.s]; v.act(v === G ? [[0, { ga: -72, gx: 24, gy: 12, rr: -6, legF: -34 }, 1700]] : [[0, { armN: 100, armNe: 66, armF: 96, armFe: 60, rr: -8 }, 1700]], 0.16); sparks(p, -dir, 9, '#ffe08a', 500); burst(p, 22, '#ffe9b8'); Snd.play('block'); stop = Math.max(stop, 0.03); shake(3); go(move(v, v.x + dir * push, 0.16)); num(v, 'blocked', false, '#aab4d4'); };
  function boom(up = 0) {
    const p = G.at(G.muz), dir = G.face, a0 = (G.cur.ga + G.cur.rr) * Math.PI / 180;
    light = 1; lightAt = [p[0], G.y]; glow = '#ffc46b'; bit({ kind: 'cone', x: p[0], y: p[1], dir, a: a0, life: 0.13, r: clamp(gap() - 70, 46, 150) }); burst(p, 46, '#fff2b0');
    for (let i = 0; i < 9; i++) { const a = a0 + (i - 4) * 0.045 + rnd(0.02, -0.02), v = rnd(2700, 2200); bit({ kind: 'line', x: p[0], y: p[1], vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v, life: 0.17, r: 2.6, c: '#ffe08a', long: 1 }); }
    for (let i = 0; i < 6; i++) bit({ kind: 'puff', x: p[0] + dir * i * 9, y: p[1], vx: dir * rnd(150, 30), vy: rnd(-20, -60), r: rnd(16, 8), life: rnd(0.8, 0.45), c: '#cfcbe6' });
    G.vel.gx -= 420; G.vel.ga -= 900 + up; G.vel.rr -= 260; shake(9); Snd.play('shot'); go(move(G, G.x - dir * 14, 0.16)); if (!calm) stage.classList.add('flash'), setTimeout(() => stage.classList.remove('flash'), 60);
  }
  const pump = async () => { await wait(0.14); G.act([[0, { pump: 1, ga: -14, gy: 10 }, 1200], [0.13, { pump: 0, ga: -4 }, 1200]], 0.06); Snd.play('pump'); await wait(0.07); const p = G.at(G.port); bit({ kind: 'shell', x: p[0], y: p[1], vx: -G.face * rnd(150, 70), vy: -330, g: 1100, life: 1.5, r: 4, c: '#e8483f', floor: G.y + 4, sp: rnd(20, -20) }); };
  const AIM = { gx: 15, gy: 6, ga: 0, rr: 9, legN: 42, legNk: 36, legF: -36, legFk: 10, head: 3 };

  const dodge = async (gapTo, dur = 0.46) => { const x = G.x - toward(N) * gapTo; const k = Math.floor(rnd(3)); N.whirl = 0; num(N, 'missed', false, '#aab4d4');
    if (k === 0) return roll(N, x, dur);
    if (k === 1) { N.act([[0, { ...TUCK, rr: 10 }, 900], [dur * 0.8, {}, 400]], 0); return Promise.all([move(N, x, dur, { e: 'io' }), hop(N, 118, dur), flip(N, 1, dur)]); }
    N.act([[0, { rr: 58, head: -34, legN: 74, legNk: 96, legF: -44, legFk: 24, armN: -40, armF: -60, armNe: 10, armFe: 10 }, 1100]], dur * 0.75); for (let i = 0; i < 5; i++) go(wait(i * 0.05).then(() => bit({ kind: 'streak', x: N.x, y: N.y - rnd(110, 30), r: rnd(110, 60), dir: N.face, life: 0.2, c: CAST.nun.light }))); return move(N, x, dur * 0.8, { e: 'out' }); };
  const gap = () => Math.abs(N.x - G.x);

  const BEAT = {
    async circle() { say(any(`${A} waves ${B} in. Nobody on the wall is quiet any more.`, `They circle. ${B} thumbs the safety off, on, off.`)); N.whirl = 780; const s = G.z > 0.5 ? -1 : 1; N.act([[0, { armF: 92, armFe: 50 }, 300], [0.3, { armF: 92, armFe: 96 }, 600], [0.5, { armF: 92, armFe: 50 }, 600], [0.7, { armF: 92, armFe: 96 }, 600]], 0.2); go(move(N, N.x + N.face * 40, 1, { z: G.z + 0.3 * s, e: 'io' })); await move(G, G.x + G.face * -20, 1, { z: G.z - 0.12 * s, e: 'io' }); },
    async shot(b) {
      if (gap() < 260) go(move(G, G.x - G.face * 110, 0.34, { run: 0.8 }));
      say(b.d[0] ? any(`${B} catches ${A} coming in.`, `${A} runs straight into it.`) : any(`${A} goes under the blast and keeps coming.`, `${B} fires where ${A} was.`));
      N.whirl = 900; Snd.play('whirl'); G.pose(AIM, 420); go(move(N, G.x - toward(N) * Math.max(250, gap() - 90), 0.42, { run: 1, e: 'in', z: lerp(N.z, G.z, 0.7) })); await wait(0.36);
      if (b.d[0]) { boom(); await wait(0.03); G.pose(null); hurt(N, b.d[0], { push: 96, heavy: true }); await pump(); await wait(0.3); } else { const p = dodge(134); go(p); await wait(0.1); boom(); G.pose(null); go(pump()); await p; }
    },
    async both(b) {
      say(`${B} plants both feet. Both barrels.`); shout('Both Barrels', G); G.pose({ ...AIM, rr: 14, legF: -46 }, 300); N.whirl = 0; if (gap() < 300) await move(G, G.x - G.face * (300 - gap()), 0.3, { run: 1 }); cam.push = 0.12; await wait(0.34);
      for (let i = 0; i < 2; i++) { if (b.d[i]) { boom(); await wait(0.03); hurt(N, b.d[i], { push: 70, heavy: true }); await wait(0.34); } else { const p = roll(N, N.x + (i ? 1 : -1) * 90 * N.face * (i ? 1 : 0.6), 0.36); go(p); num(N, 'missed', false, '#aab4d4'); await wait(0.08); boom(); await p; } }
      G.pose(null); cam.push = 0; go(pump()); if (!b.far) await close(N, 134, 0.4); else await wait(0.2);
    },
    async rush(b) {
      say(any(`${A} does not wait to be asked.`, `${A} closes the roof in four steps.`)); N.whirl = 1000; Snd.play('whirl'); await close(N, 190, clamp(gap() / 900, 0.2, 0.42));
      N.whirl = 0; N.act([[0, { legN: 60, legNk: 110, legF: 20, legFk: 90, rr: -6, armN: 130 }, 900], [0.16, { legN: 98, legNk: 2, ftN: -76, legF: 30, legFk: 116, rr: -34, armN: -20, armNe: 50, armF: 60, head: 20 }, 1500]], 0.12); go(hop(N, 64, 0.4)); const p = close(N, 100, 0.32, { run: 0 }); go(p); await wait(0.26);
      if (b.d[0]) hurt(G, b.d[0], { push: 60, heavy: true }); else block(G, 40); await p; await wait(0.16); if (gap() > 160 || gap() < 120) await close(N, 134, 0.2);
    },
    async reload(b) {
      say(`${B} is dry. Shells go in one at a time.`); for (let i = 0; i < 2; i++) { G.act([[0, { ga: -30, gx: 12, gy: 18, gate: 1, head: 12 }, 700], [0.12, { ga: -30, gx: 12, gy: 18, gate: 0.35, head: 12 }, 700]], 0.08); Snd.play('shell'); if (!i) { N.whirl = 1000; go(close(N, 250, 0.4)); } await wait(0.22); } await BEAT.rush(b); say(b.d[0] ? `${A} does not let ${B} finish.` : `${B} gets the gun up just in time.`);
    },
    async flurry(b) {
      const n = b.d.filter(Boolean).length; say(n > 1 ? any(`${A} finds the gaps: ${n} land.`, `Wood on bone, ${n === 2 ? 'twice' : 'three times'}.`) : any(`${B} turns the gun side on and takes it on the steel.`, `${A} is fast. ${B} is reading it.`));
      if (gap() > 140) await close(N, 126, 0.2); const o = [0, 1, 2].sort(() => Math.random() - 0.5);
      for (let i = 0; i < b.d.length; i++) { swing(N, o[i]); go(move(N, G.x - toward(N) * 122, 0.12)); await wait(0.15); if (b.d[i]) hurt(G, b.d[i], { push: 16, high: o[i] === 0 }); else block(G); await wait(0.13); }
      if (b.kick >= 0) { await wait(0.05); N.act(KICK, 0.14); go(move(N, G.x - toward(N) * 98, 0.14)); await wait(0.16); if (b.kick) hurt(G, b.kick, { push: 190, heavy: true }); else block(G, 40); await wait(0.3); } else await wait(0.12);
    },
    async leap(b) {
      say(b.d[0] ? `${A} goes up, and comes down hard.` : `${A} splits the concrete. ${B} has already gone.`); N.whirl = 1300; Snd.play('whirl'); if (gap() < 160) await move(N, N.x - N.face * 60, 0.16); N.act([[0, { legN: 76, legNk: 116, legF: 46, legFk: 100, rr: 20 }, 900]], 0.02); await wait(0.1); dust(N.x, N.y, 7);
      N.act([[0, { armN: 186, armNe: 30, armF: 160, armFe: 20, rr: -20, legN: 40, legNk: 100, legF: -20, legFk: 90, head: 8 }, 700], [0.33, { armN: 52, armNe: 0, armF: 40, armFe: 10, rr: 34, legN: 62, legNk: 70, legF: -40, legFk: 20 }, 1800]], 0.2);
      const j = hop(N, 128, 0.44); go(j); go(move(N, G.x - toward(N) * 112, 0.42, { e: 'lin', z: G.z })); await wait(0.26); N.whirl = 0; N.nv = -1600;
      if (!b.d[0]) go(roll(G, G.x - G.face * 210, 0.42)); await wait(0.14);
      if (b.d[0]) hurt(G, b.d[0], { push: 44, heavy: true, high: true }); else { shake(10); Snd.play('crack'); marks.push({ x: N.x + N.face * 92, y: N.y, a: rnd(6) }); dust(N.x + N.face * 92, N.y, 10, 1.3); sparks([N.x + N.face * 92, N.y], N.face, 8, '#d9d6f2', 300); } await j; await wait(0.2);
    },
    async butt(b) {
      say(b.d[0] ? `${B} puts the stock through the guard.` : b.counter ? `${A} was waiting for the stock.` : `${B} swings the stock. ${A} lets it pass.`); G.act([[0, { ga: -64, gx: -2, gy: 6, rr: -12 }, 800], [0.17, { ga: -84, gx: 36, gy: 4, rr: 24, legN: 56, legNk: 44, legF: -44, legFk: 4 }, 1700]], 0.12); go(move(G, N.x - toward(G) * 126, 0.24, { e: 'io' })); await wait(0.13);
      if (b.d[0]) { await wait(0.09); hurt(N, b.d[0], { push: 210, heavy: true }); await wait(0.36); return; }
      N.whirl = 0; N.act([[0, { legN: 84, legNk: 112, legF: -30, legFk: 74, rr: 34, head: -20, armN: 10, armNe: 70 }, 1400]], 0.12); await wait(0.24);
      if (b.counter) { shout('Counter', N); go(flip(N, -1, 0.28)); swing(N, 1, 0.2); go(hop(N, 40, 0.28)); await wait(0.17); hurt(G, b.counter, { push: 60, heavy: true, high: true }); await wait(0.28); } else await wait(0.14);
    },
    async blast(b) {
      if (gap() > 150) await close(G, 132, 0.18); G.pose({ ...AIM, gx: 4, gy: 16, rr: 2 }, 700);
      if (b.d[0]) { say(`${B} fires from the hip, at arm's length.`); await wait(0.2); shout('Knocked Back', G); boom(); await wait(0.02); G.pose(null); await thrown(N, b.d[0]); }
      else { say(`${A} knocks the barrel at the sky.`); await wait(0.1); swing(N, 1); await wait(0.1); G.pose({ ga: -68, gx: 12, gy: 2, rr: -12 }, 1700); Snd.play('block'); sparks(G.at(G.muz), 1, 6, '#ffe08a'); await wait(0.06); boom(500); G.pose(null); await wait(0.16); swing(N, any(0, 2)); await wait(0.14); if (b.after) hurt(G, b.after, { push: 30 }); else block(G); go(pump()); await wait(0.24); }
    },
  };
  /** Thrown off their feet by a blast: up, down on the back, a slide, and up again. */
  async function thrown(v, d) {
    const dir = other(v).x < v.x ? 1 : -1; hurt(v, d, { push: 0, heavy: true }); v.clip = null; v.pose({ d: 1, rr: -78, legN: 46, legNk: 30, legF: 20, legFk: 40, armN: 120, armNe: 10, armF: 100, armFe: 20, head: 10, gx: 16, gy: 20, ga: 0 }, 120);
    go(move(v, v.x + dir * 250, 0.72)); await hop(v, 74, 0.42); shake(6); Snd.play('fall'); dust(v.x, v.y, 9); v.pose({ d: 1, rr: -90, legN: 14, legNk: 16, legF: 4, legFk: 8, armN: 100, armF: 90, gx: 14, gy: 20 }, 200); await wait(0.42);
    v.pose({ d: 0.35, rr: 20, legN: 92, legNk: 120, legF: -10, legFk: 92, armN: 30, armNe: 20, head: 6 }, 150); await wait(0.26); v.pose(null); await wait(0.18);
  }
  /** Out: the dose takes them before the body is in danger. */
  async function ko(v, dir) {
    const w = other(v); cut(); over = true; v.clip = null; v.out = true; v.run = w.run = 0; v.whirl = 0; w.pose(null); G.pose(null); cam.push = 0.3; cam.on = v; slow = calm ? 1 : 0.24; stage.classList.add('bars');
    v.pose({ d: 1, rr: -70, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 90); go(move(v, v.x + dir * 210, 0.8)); v.spin = 0; const z0 = v.air;
    await tween(0.52, (t) => { v.air = z0 * (1 - t) + 92 * 4 * t * (1 - t); }, 'lin'); v.air = 0; slow = 1; shake(12); Snd.play('fall'); dust(v.x, v.y, 14, 1.3);
    v.pose({ d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 }, 240); await hop(v, 14, 0.2); v.el.classList.add('is-shut');
    say(`The dose takes ${CAST[v.kind].handle}. Out cold, breathing easy.`); for (let i = 0; i < 3; i++) { ring([v.x - v.face * 60, v.y - 14], 100, '#6ff0dd', 0.9, 0.34); await wait(0.3); }
    cam.push = 0; cam.on = null; w.whirl = 0; if (w === N) N.pose({ armN: 72, armNe: 74, armF: 70, armFe: 72, rr: 15, legN: 6, legNk: 4, legF: -5, legFk: 3, head: 10 }, 120); else G.pose({ ga: -76, gx: 8, gy: 6, rr: -3, legN: 9, legNk: 4, legF: -9, legFk: 3, head: -6 }, 120);
    cheer(w, 3); Snd.play('win'); await wait(1.3); stage.classList.remove('bars'); result(w);
  }

  // ---- a fight
  function ready() { cut(); over = true; hp.nun = hp.gun = 100; bars(); const l = F[mine], r = other(l); l.reset(600, 0.55, 1); r.reset(1000, 0.5, -1); N.pose(null); G.pose(null); N.whirl = 700; cam.on = null; cam.push = 0; slow = 1; stop = 0; marks = []; bits = []; nums = []; stage.classList.remove('bars'); $('shout').classList.remove('on'); $('end').hidden = true; for (const k of ['nun', 'gun']) document.querySelector(`[data-hud=${k}]`).classList.toggle('theirs', k !== mine); }
  async function start() {
    Snd.arm(); ready(); $('open').hidden = true; if (paused) pause(); over = false; fight = Rooftop.plan({ seed: Math.floor(Math.random() * 1e9), mine, call }); say('Dulled rounds, blunt wood, one dose each. Go.'); $('again').textContent = 'Start over';
    await wait(0.5); for (const b of fight.beats) { await BEAT[b.do](b); }
  }
  function result(w) {
    const won = w.kind === mine, m = F[mine], f = fight; $('again').textContent = 'Fight again'; $('endh').textContent = won ? 'Your rooftop' : 'Their rooftop';
    $('endp').textContent = won ? `${CAST[w.kind].handle} is still standing. Late Rain Society buys dinner.` : `${CAST[m.kind].handle} wakes up in ten minutes with a headache. Dinner is on us.`;
    $('endt').innerHTML = [['Damage', f.dealt], ['Landed', f.landed]].map(([n, o]) => `<tr><td>${o[mine]}</td><th>${n}</th><td>${o[mine === 'nun' ? 'gun' : 'nun']}</td></tr>`).join(''); $('end').hidden = false;
  }
  const pause = () => { paused = !paused; $('pause').textContent = paused ? 'Play' : 'Pause'; };

  // ---- drawing
  const cast = (c) => { const z = cam.z * D; c.setTransform(z, 0, 0, z, (W / 2 + cam.sx) * D - cam.x * z, (H / 2 + cam.sy) * D - cam.y * z); };
  function drawBack(t) {
    const c = back; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c1233'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); cast(c);
    if (img.city.complete && img.city.naturalWidth) c.drawImage(img.city, (cam.x - 800) * 0.4 - 60, (cam.y - 560) * 0.3 - 30, 1720, 967);
    if (img.roof.complete && img.roof.naturalWidth) c.drawImage(img.roof, 0, 0, 1600, 900);
    for (const p of crowd) { const j = p.joy > 0, h = j ? Math.abs(Math.sin(t * 11 + p.p)) * 12 : Math.sin(t * 2 + p.p) * 1; const im = j ? p.up : p.stand; if (!im.complete || !im.naturalWidth) continue; c.fillStyle = 'rgba(10,12,40,.4)'; c.beginPath(); c.ellipse(p.x, p.y, 24, 5, 0, 0, 7); c.fill(); c.save(); c.translate(p.x, p.y - h); c.scale(p.dir * 0.74, 0.74); c.drawImage(im, -90, -230, 180, 250); c.restore(); }
    c.fillStyle = 'rgba(16,18,56,.16)'; c.fillRect(0, 440, 1600, 172);
    c.strokeStyle = '#15183a'; c.lineWidth = 3; for (const m of marks) { c.beginPath(); for (let i = 0; i < 7; i++) { const a = m.a + i * 0.9, l = 26 + (i * 17) % 30; c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(a) * l * 0.5, m.y + Math.sin(a) * l * 0.2); c.lineTo(m.x + Math.cos(a + 0.2) * l, m.y + Math.sin(a + 0.2) * l * 0.36); } c.stroke(); }
    if (light > 0.02) { const g = c.createRadialGradient(lightAt[0], lightAt[1], 10, lightAt[0], lightAt[1], 330); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,160,80,0)'); c.globalAlpha = light * 0.6; c.save(); c.translate(0, lightAt[1] * 0.65); c.scale(1, 0.35); c.fillStyle = g; c.fillRect(lightAt[0] - 340, lightAt[1] - 340, 680, 680); c.restore(); c.globalAlpha = 1; }
    for (const f of [N, G]) { const k = 1 - Math.min(0.6, f.air / 260), wide = f.cur.d > 0.5 ? 74 : 40; c.fillStyle = `rgba(8,10,34,${0.5 * k})`; c.beginPath(); c.ellipse(f.x - (f.cur.d > 0.5 ? f.face * 34 : 0), f.y + 2, wide * f.s * k, 9 * f.s * k, 0, 0, 7); c.fill(); const own = f.kind === mine; c.strokeStyle = own ? '#3de8d8' : '#ff5f7f'; c.globalAlpha = 0.75; c.lineWidth = 2.5; c.beginPath(); c.ellipse(f.x, f.y + 2, 50 * f.s, 13 * f.s, 0, 0.25, 2.9); c.stroke(); c.globalAlpha = 1; }
  }
  const trail = [];
  function drawFront(t, dt) {
    const c = front; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); cast(c); c.lineCap = 'round'; c.lineJoin = 'round';
    if (dt > 0) { trail.push({ a: N.at(N.tipL), b: N.at(N.midL), v: Math.abs(N.nv) }); if (trail.length > 9) trail.shift(); }
    if (!tokens) for (let i = 1; i < trail.length; i++) { const p = trail[i - 1], q = trail[i]; if (q.v < 420) continue; c.globalAlpha = (i / trail.length) ** 2 * Math.min(0.75, q.v / 1700); c.fillStyle = q.v > 900 ? '#ffe9a8' : CAST.nun.light; c.beginPath(); c.moveTo(...p.a); c.lineTo(...q.a); c.lineTo(...q.b); c.lineTo(...p.b); c.fill(); } c.globalAlpha = 1;
    if (tokens) for (const f of [N, G]) { const own = f.kind === mine, y = f.y - 30 - f.air * 0.3; c.fillStyle = '#10131c'; c.beginPath(); c.arc(f.x, y, 34, 0, 7); c.fill(); c.save(); c.clip(); if (face[f.kind].naturalWidth) c.drawImage(face[f.kind], f.x - 34, y - 34, 68, 68); if (f.out) { c.fillStyle = 'rgba(10,12,20,.65)'; c.fillRect(f.x - 40, y - 40, 80, 80); } c.restore(); c.strokeStyle = own ? '#3de8d8' : '#ff5f7f'; c.lineWidth = 4; c.beginPath(); c.arc(f.x, y, 34, 0, 7); c.stroke(); c.fillStyle = '#10131c'; c.fillRect(f.x - 34, y + 40, 68, 7); c.fillStyle = '#5fe39a'; c.fillRect(f.x - 34, y + 40, 68 * hp[f.kind] / 100, 7); }
    bits = bits.filter((b) => (b.t += dt) < b.life);
    for (const b of bits) {
      const k = b.t / b.life, q = 1 - k; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, q * 1.6); c.fillStyle = c.strokeStyle = b.c ?? '#fff';
      if (b.kind === 'puff') { b.vx *= 1 - 3 * dt; c.globalAlpha = q * 0.4; c.beginPath(); c.arc(b.x, b.y, b.r * (1 + k * 1.3), 0, 7); c.fill(); }
      else if (b.kind === 'line') { const l = b.long ? 0.034 : 0.03; c.lineWidth = b.r * q + 0.6; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * l, b.y - b.vy * l); c.stroke(); }
      else if (b.kind === 'star') { c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const a = b.a + i * Math.PI / 8, r = b.r * (0.5 + k * 0.8) * (i % 2 ? 0.34 : 1) * (i % 4 ? 0.8 : 1.15) * (k > 0.6 ? 1.6 - k : 1); c.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } c.fill(); }
      else if (b.kind === 'ring') { c.lineWidth = 7 * q + 1; c.beginPath(); c.ellipse(b.x, b.y, b.r * ease.out(k), b.r * ease.out(k) * (b.flat || 1), 0, 0, 7); c.stroke(); }
      else if (b.kind === 'cone') { c.save(); c.translate(b.x, b.y); c.scale(b.dir, 1); c.rotate(b.a); for (const [r, a, col] of [[1, 0.36, '#ff8a3a'], [0.72, 0.26, '#ffd25a'], [0.42, 0.18, '#fffbe0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(b.r * r * Math.cos(a), -b.r * r * Math.sin(a)); c.quadraticCurveTo(b.r * r * 1.15, 0, b.r * r * Math.cos(a), b.r * r * Math.sin(a)); c.fill(); } c.restore(); }
      else if (b.kind === 'streak') { c.globalAlpha = q * 0.6; c.lineWidth = 4; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.dir * b.r, b.y); c.stroke(); }
      else if (b.kind === 'shell') { if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.4; b.vx *= 0.5; b.sp *= 0.5; } c.save(); c.translate(b.x, b.y); c.rotate(b.t * b.sp); c.fillRect(-7, -3, 11, 6); c.fillStyle = '#f2c24a'; c.fillRect(3, -3, 4, 6); c.restore(); }
    }
    c.globalAlpha = 1; nums = nums.filter((n) => (n.t += dt) < 0.9);
    for (const n of nums) { const k = n.t / 0.9, word = n.text[0] !== '-', px = (n.big ? 60 : word ? 27 : 42) * (k < 0.12 ? 1.5 - k * 4 : 1); c.globalAlpha = Math.min(1, (1 - k) * 2.4); c.font = `700 ${px}px Rajdhani, sans-serif`; c.textAlign = 'center'; c.lineWidth = 9; c.strokeStyle = '#0a0c18'; const top = cam.y - (H / 2 - 96) / cam.z, y = Math.max(top + (n.lane ?? 0) * 34, n.y - 44 * ease.out(k)); c.strokeText(n.text, n.x, y); c.fillStyle = n.c; c.fillText(n.text, n.x, y); }
    c.globalAlpha = 1; if (!calm) { c.setTransform(D, 0, 0, D, 0, 0); c.strokeStyle = 'rgba(190,205,255,.24)'; c.lineWidth = 1; c.beginPath(); const n = Math.round(W / 11); for (let i = 0; i < n; i++) { const sp = 620 + (i * 37) % 300, y = ((t * sp + i * 131) % (H + 60)) - 40, x = ((i * 97.3) % (W + 60)) - y * 0.1; c.moveTo(x, y); c.lineTo(x - 2.4, y + 20); } c.stroke(); }
  }

  let last = performance.now(), gait = [0, 0];
  function step(real) {
    let dt = paused ? 0 : real * user * slow; if (stop > 0 && !paused) { stop -= real; dt = 0; } now += dt;
    for (const w of tweens.slice()) { const k = clamp((now - w.t0) / w.dur, 0, 1); w.fn(w.e(k)); if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.ok(); } }
    for (const w of waits.slice()) if (now >= w.at) { waits.splice(waits.indexOf(w), 1); w.ok(); }
    [N, G].forEach((f, i) => { if (!f.out && !other(f).out && !f.spin && !f.air && Math.abs(other(f).x - f.x) > 8) f.face = toward(f); if (dt) f.update(dt, now); f.place(); f.el.style.zIndex = Math.round(f.y); if (f.run) { const q = Math.floor(f.phase / Math.PI); if (q !== gait[i]) { gait[i] = q; Snd.play('step'); dust(f.x, f.y, 1, 0.6); } } });
    crowd.forEach((c) => { c.joy = Math.max(0, c.joy - dt); }); light *= Math.exp(-dt * 16);
    cam.kick *= Math.exp(-real * 13); cam.sx = cam.kick * Math.sin(now * 91 + performance.now() / 9); cam.sy = cam.kick * 0.7 * Math.cos(performance.now() / 7);
    if (!paused) aim(1 - Math.exp(-real * (N.cur.d + G.cur.d > 0.2 ? 8 : 4.6)));
    layer.style.transform = `translate(${W / 2 + cam.sx - cam.x * cam.z}px,${H / 2 + cam.sy - cam.y * cam.z}px) scale(${cam.z})`; drawBack(now); drawFront(now, dt);
  }
  const frame = (t) => { const r = Math.min(0.05, (t - last) / 1000); last = t; step(r); requestAnimationFrame(frame); };

  // ---- the controls
  const radios = (name, fn) => document.querySelectorAll(`input[name=${name}]`).forEach((i) => i.addEventListener('change', () => { if (i.checked) fn(i.value); }));
  document.querySelectorAll('[data-face]').forEach((e) => { e.innerHTML = CAST[e.dataset.face].face; }); document.querySelectorAll('[data-name]').forEach((e) => { e.textContent = CAST[e.dataset.name].handle; });
  const reopen = () => { ready(); $('open').hidden = false; $('openp').textContent = `${CAST[mine].handle} against ${CAST[mine === 'nun' ? 'gun' : 'nun'].handle}. Loser buys dinner.`; say('Both sides have taken the dose.'); $('again').textContent = 'Start'; };
  radios('mine', (v) => { mine = v; reopen(); }); radios('call', (v) => { call = v; reopen(); });
  const begin = () => { go(start()); }; $('go').onclick = begin; $('again').onclick = () => { begin(); stage.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }; $('rematch').onclick = begin; $('pause').onclick = pause;
  $('speed').onclick = () => { user = user === 1 ? 0.5 : user === 0.5 ? 2 : 1; $('speed').textContent = user === 1 ? 'Normal speed' : user === 0.5 ? 'Half speed' : 'Double speed'; };
  $('sound').onclick = () => { Snd.on = !Snd.on; $('sound').textContent = Snd.on ? 'Sound on' : 'Sound off'; }; $('look').onclick = () => { tokens = !tokens; stage.classList.toggle('tokens', tokens); $('look').textContent = tokens ? 'Show bodies' : 'Show portraits'; $('look').setAttribute('aria-pressed', tokens); };
  mine = document.querySelector('input[name=mine]:checked').value; call = document.querySelector('input[name=call]:checked').value;
  new ResizeObserver(size).observe(stage); reopen(); size(); requestAnimationFrame(frame);
  window.RT = { step, F, cam, BEAT, hp, beat: (b) => go(BEAT[b.do](b)), ready, begin, get over() { return over; }, get fight() { return fight; } };
}
