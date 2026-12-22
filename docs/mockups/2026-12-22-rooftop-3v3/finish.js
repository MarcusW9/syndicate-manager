// The side-on finish: the last blow of a fight, about three seconds. One picture per weapon (nunchaku, shotgun, rifle), never per ability.
(function () {
  const box = document.getElementById('cut'), C = (id) => document.getElementById(id).getContext('2d'), back = C('cutback'), front = C('cutfront'), layer = document.getElementById('cutfigs');
  const load = (s) => { const i = new Image(); i.src = s; return i; }, city = load('side-city.webp'), roof = load('side-roof.webp');
  const wide = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b = 0) => b + Math.random() * (a - b), out = (t) => 1 - (1 - t) ** 3;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let live = 0;
  const TIME = { nunchaku: 0.62, shotgun: 0.5, rifle: 0.62 };
  /** Plays it; resolves when the picture may leave. opts: { win, lose, weapon, loseWeapon, left (the winner stands on the left), speed(), paused(), sound(id), amount } */
  window.playFinish = (o) => new Promise((done) => {
    const me = ++live, R = window.CAST3.runners, kind = (w) => (w === 'nunchaku' ? 'nun' : 'gun');
    layer.replaceChildren(); const mk = (id, w) => { const el = document.createElement('div'); el.className = 'pf'; layer.append(el); return new Fighter(kind(w), el, R[id].fig, window.CAST3.guns[w] ?? ''); };
    const A = mk(o.win, o.weapon), B = mk(o.lose, o.loseWeapon), dir = o.left ? 1 : -1, gap = { nunchaku: 260, shotgun: 250, rifle: 350 }[o.weapon];
    A.reset(800 - dir * gap / 2, 0.52, dir); B.reset(800 + dir * gap / 2, 0.5, -dir);
    let W = 0, H = 0, D = 1; const r = box.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); for (const c of [back.canvas, front.canvas]) { c.width = W * D; c.height = H * D; }
    const cam = { x: 800, y: 600, z: 1, k: 0 }; let t = 0, slow = 1, bits = [], light = 0, texts = [], fall = null, flip = 0, last = performance.now(); const trail = [];
    const at = []; const when = (s, f) => at.push({ s, f }); const body = (f, h = 92) => [f.x, f.y - (h + f.air) * f.s];
    const bit = (b) => bits.push({ t: 0, life: 0.4, vx: 0, vy: 0, g: 0, ...b }), dust = (x, y, n) => { for (let i = 0; i < n; i++) bit({ k: 'puff', x: x + rnd(16, -16), y, vx: rnd(120, -120), vy: rnd(-10, -60), r: rnd(16, 6), life: rnd(0.8, 0.4), c: '#c3c0e2' }); };
    const boom = () => { const p = A.at(A.muz); light = 1; cam.k = 10; bit({ k: 'cone', x: p[0], y: p[1], d: dir, r: o.weapon === 'rifle' ? 90 : 170, w: o.weapon === 'rifle' ? 0.2 : 0.36, life: 0.13 }); for (let i = 0; i < (o.weapon === 'rifle' ? 1 : 9); i++) { const a = (i - 4) * 0.045 * (o.weapon !== 'rifle'); bit({ k: 'line', x: p[0], y: p[1], vx: dir * 2600 * Math.cos(a), vy: 2600 * Math.sin(a), life: 0.14, r: 3, c: '#ffe08a' }); } for (let i = 0; i < 5; i++) bit({ k: 'puff', x: p[0] + dir * i * 9, y: p[1], vx: dir * rnd(140, 30), vy: rnd(-20, -60), r: rnd(15, 7), life: 0.6, c: '#d5d1ea' }); A.vel.gx -= 420; A.vel.ga -= o.weapon === 'rifle' ? 320 : 900; o.sound('assault'); };
    const flinch = () => { B.act([[0, { rr: -20, head: -22, gx: 5, gy: 18, ga: 30, armN: 20, armF: -20 }, 1500]], 0.06); const p = body(B); bit({ k: 'star', x: p[0] - dir * 12, y: p[1], r: 34, c: '#fff', life: 0.14, a: rnd(6) }); o.sound('hitThem'); B.x += dir * 7; };
    const ko = () => {
      const p = body(B); p[0] -= dir * 14; bit({ k: 'star', x: p[0], y: p[1], r: 86, c: '#ffd23f', life: 0.2, a: 0.3 }); bit({ k: 'ring', x: p[0], y: p[1], r: 150, c: '#fff', life: 0.4 }); for (let i = 0; i < 22; i++) { const a = rnd(1.2, -1.2), v = rnd(620, 180); bit({ k: 'line', x: p[0], y: p[1], vx: dir * Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 900, life: rnd(0.5, 0.2), r: rnd(4, 2), c: '#ffb03a' }); }
      if (o.amount) texts.push({ t: 0, x: B.x, y: B.y - 190, s: `-${o.amount}` }); cam.k = 18; o.sound('crit'); B.whirl = 0; B.clip = null; slow = calm ? 1 : 0.3; fall = { t: 0, x: B.x, z0: B.air };
      B.pose({ d: 1, rr: -72, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 110);
    };
    const hit = TIME[o.weapon];
    if (o.weapon === 'nunchaku') {
      A.whirl = 1200; A.run = 1; when(0.24, () => { A.run = 0; A.whirl = 0; A.nv = -1300; A.act([[0, { armN: 186, armNe: 30, armF: 150, armFe: 20, rr: -20, legN: 60, legNk: 110, legF: -20, legFk: 90 }, 900], [0.27, { armN: 60, armNe: 0, armF: 30, armFe: 20, rr: 30, legN: 62, legNk: 66, legF: -42, legFk: 14 }, 1800]], 0.5); o.sound('flurry'); });
      when(0.1, () => { flip = 1; });
    } else { A.pose({ gx: 15, gy: 6, ga: 0, rr: 9, legN: 42, legNk: 36, legF: -36, legFk: 10, head: 3 }, 420); if (o.weapon === 'rifle') for (const s of [0.36, 0.48]) when(s, () => { boom(); flinch(); }); when(hit - 0.02, boom); }
    when(hit, ko);
    const step = (now) => {
      if (me !== live) return done();
      const real = Math.min(0.05, (now - last) / 1000); last = now; const dt = o.paused() ? 0 : real * slow / o.speed(); t += dt;
      for (const w of at.slice().sort((a, b) => a.s - b.s)) if (t >= w.s) { at.splice(at.indexOf(w), 1); w.f(); }
      if (o.weapon === 'nunchaku' && t < hit) { A.x = 800 - dir * lerp(gap / 2, -gap / 2 + 104, wide(t / hit, 0, 1)); if (flip) { const k = wide((t - 0.22) / 0.4, 0, 1); A.air = 96 * 4 * k * (1 - k); } } else A.air = 0;
      if (fall) { fall.t += dt; const k = wide(fall.t / 0.46, 0, 1); B.x = fall.x + dir * 200 * out(wide(fall.t / 0.7, 0, 1)); B.air = 100 * 4 * k * (1 - k); if (k >= 1 && !fall.down) { fall.down = t; slow = 1; cam.k = 13; dust(B.x, B.y, 14); o.sound('kill'); B.out = true; B.pose({ d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 }, 240); B.el.classList.add('is-shut'); o.landed?.(); for (const s of [0.1, 0.4]) when(t + s, () => bit({ k: 'ring', x: B.x - B.face * 60, y: B.y - 12, r: 110, c: '#6ff0dd', life: 0.8, f: 0.34 })); when(t + 0.15, () => { if (A.kind === 'nun') A.pose({ armN: 72, armNe: 74, armF: 70, armFe: 72, rr: 15, legN: 6, legNk: 4, legF: -5, legFk: 3, head: 10 }, 120); else A.pose({ ga: -76, gx: 8, gy: 6, rr: -3, legN: 9, legNk: 4, legF: -9, legFk: 3, head: -6 }, 120); }); when(t + 1.15, done); } }
      for (const f of [A, B]) { if (dt) f.update(dt, t); f.place(); f.el.style.zIndex = f === A ? 2 : 1; }
      const lie = fall ? 110 * wide(fall.t / 0.5, 0, 1) : 0, mid = (A.x + B.x + dir * lie) / 2, dist = Math.abs(A.x - B.x) + lie, z1 = Math.min(W / (dist + 220), H / 430, 1.9), q = t === dt ? 1 : 1 - Math.exp(-real * 5); cam.x = lerp(cam.x, mid, q); cam.z = lerp(cam.z, Math.max(z1, W / 1600, H / 900), q); cam.y = lerp(cam.y, 700 - 0.22 * H / cam.z, q);
      cam.k *= Math.exp(-real * 12); const sx = calm ? 0 : cam.k * Math.sin(now / 9), sy = calm ? 0 : cam.k * 0.7 * Math.cos(now / 7), hx = W / cam.z / 2, hy = H / cam.z / 2, cx = wide(cam.x, hx, 1600 - hx), cy = wide(cam.y, hy, 900 - hy);
      layer.style.transform = `translate(${W / 2 + sx - cx * cam.z}px,${H / 2 + sy - cy * cam.z}px) scale(${cam.z})`;
      const set = (c) => c.setTransform(cam.z * D, 0, 0, cam.z * D, (W / 2 + sx - cx * cam.z) * D, (H / 2 + sy - cy * cam.z) * D);
      let c = back; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c1233'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); set(c); if (city.naturalWidth) c.drawImage(city, (cx - 800) * 0.4 - 60, (cy - 560) * 0.3 - 30, 1720, 967); if (roof.naturalWidth) c.drawImage(roof, 0, 0, 1600, 900);
      if (light > 0.02) { c.globalAlpha = light * 0.5; c.fillStyle = '#ffc46b'; c.beginPath(); c.ellipse(A.x + dir * 80, A.y, 240, 60, 0, 0, 7); c.fill(); c.globalAlpha = 1; light *= Math.exp(-dt * 16); }
      for (const f of [A, B]) { c.fillStyle = 'rgba(8,10,34,.5)'; c.beginPath(); c.ellipse(f.x - (f.cur.d > 0.5 ? f.face * 34 : 0), f.y + 2, f.cur.d > 0.5 ? 74 : 40, 9, 0, 0, 7); c.fill(); }
      c = front; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); set(c); c.lineCap = 'round';
      if (A.kind === 'nun') { if (dt) { trail.push([A.at(A.tipL), A.at(A.midL), Math.abs(A.nv)]); if (trail.length > 9) trail.shift(); } for (let i = 1; i < trail.length; i++) { const [p, q2] = [trail[i - 1], trail[i]]; if (q2[2] < 420) continue; c.globalAlpha = (i / trail.length) ** 2 * 0.7; c.fillStyle = '#ffe9a8'; c.beginPath(); c.moveTo(...p[0]); c.lineTo(...q2[0]); c.lineTo(...q2[1]); c.lineTo(...p[1]); c.fill(); } c.globalAlpha = 1; }
      bits = bits.filter((b) => (b.t += dt) < b.life);
      for (const b of bits) { const k = b.t / b.life, u = 1 - k; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.fillStyle = c.strokeStyle = b.c ?? '#fff'; c.globalAlpha = Math.min(1, u * 1.6);
        if (b.k === 'puff') { c.globalAlpha = u * 0.4; c.beginPath(); c.arc(b.x, b.y, b.r * (1 + k), 0, 7); c.fill(); } else if (b.k === 'line') { c.lineWidth = b.r * u + 0.6; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.034, b.y - b.vy * 0.034); c.stroke(); }
        else if (b.k === 'star') { c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const a = b.a + i * Math.PI / 8, rr = b.r * (0.5 + k * 0.8) * (i % 2 ? 0.34 : 1) * (i % 4 ? 0.8 : 1.15); c.lineTo(b.x + Math.cos(a) * rr, b.y + Math.sin(a) * rr); } c.fill(); } else if (b.k === 'ring') { c.lineWidth = 7 * u + 1; c.beginPath(); c.ellipse(b.x, b.y, b.r * out(k), b.r * out(k) * (b.f ?? 1), 0, 0, 7); c.stroke(); }
        else if (b.k === 'cone') { c.save(); c.translate(b.x, b.y); c.scale(b.d, 1); for (const [m, a, col] of [[1, b.w, '#ff8a3a'], [0.7, b.w * 0.72, '#ffd25a'], [0.4, b.w * 0.5, '#fffbe0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(b.r * m * Math.cos(a), -b.r * m * Math.sin(a)); c.quadraticCurveTo(b.r * m * 1.15, 0, b.r * m * Math.cos(a), b.r * m * Math.sin(a)); c.fill(); } c.restore(); } }
      c.globalAlpha = 1; texts = texts.filter((x) => (x.t += dt) < 1.1); for (const x of texts) { c.globalAlpha = Math.min(1, (1.1 - x.t) * 3); c.font = '700 64px Rajdhani, sans-serif'; c.textAlign = 'center'; c.lineWidth = 10; c.lineJoin = 'round'; c.strokeStyle = '#0a0c18'; c.strokeText(x.s, x.x, x.y - 50 * out(x.t / 1.1)); c.fillStyle = '#ffd23f'; c.fillText(x.s, x.x, x.y - 50 * out(x.t / 1.1)); }
      c.globalAlpha = 1; requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  window.stopFinish = () => { live++; };
})();
