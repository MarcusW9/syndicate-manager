// The proposal: what each person does during a move (2026-12-25). The stage's rings, tags, numbers and timings stay as they are; this only
// adds the acting. `step` hears each step as the stage plays it (true: the body's own reaction is replaced), `hold` is how someone stands
// while a status lasts, `frame` runs every frame, `muzzle` starts a shot at the gun and not in the middle of the runner.
{
  const NS = 'http://www.w3.org/2000/svg', wave = Math.sin, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const node = (html, cls = '') => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); g.innerHTML = html; return g; };
  const isFoe = (id) => String(id).startsWith('e:');
  let blast = null, seq = 0;

  // ---- moving a body off its spot: a throw goes up and over, and whoever is still standing walks back.
  function thrown(u, from, far, up, k) {
    if (!u) return;
    const at = u.at, dx = from ? at[0] - from[0] : -u.face, dy = from ? at[1] - from[1] : 0, d = Math.hypot(dx, dy) || 1;
    if (from) k.turn(u, from[0] - at[0]); // thrown back facing it
    Object.assign(u, { th: { t: 0, T: 0.42, x0: u.kx ?? 0, y0: u.ky ?? 0, x: clamp((u.kx ?? 0) + (dx / d) * far, -16, 16), y: clamp((u.ky ?? 0) + (dy / d) * far * 0.45, -7, 7), up }, busy: true });
    if (u.mach) { u.tilt = 34; return; }
    if (u.down || k.out(u)) return;
    u.f.act([
      [0, { rr: -46, legN: 74, legNk: 40, legF: 38, legFk: 62, fn: 1, ff: 1, armN: 96, armNe: 24, armF: 118, armFe: 18, head: 22, gx: 6, gy: 30, ga: 60 }, 1500],
      [0.42, { rr: -30, legN: 104, legNk: 88, legF: 70, legFk: 112, fn: 0.3, ff: 1, armF: -34, armFe: 8, head: 16, gx: 8, gy: 26, ga: 40, sq: -0.1 }, 900],
      [0.95, { rr: 24, legN: 90, legNk: 96, legF: -12, legFk: 100, ff: 0.6, armF: 20, armFe: 30, head: 4, gx: 10, gy: 22, ga: 30 }, 420],
    ], 0.35);
  }
  const push = (u, from, far) => { const at = u.at, d = Math.hypot(at[0] - from[0], at[1] - from[1]) || 1; u.th = { t: 0, T: 0.14, x0: u.kx ?? 0, y0: u.ky ?? 0, x: (u.kx ?? 0) + ((at[0] - from[0]) / d) * far, y: (u.ky ?? 0) + ((at[1] - from[1]) / d) * far * 0.45, up: 0 }; u.busy = true; };

  // ---- things that hang on a body, in its own depth. Feet are at y 5.2; a person is about 22 tall, their chest about 13 up.
  const flame = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="mv-flame" style="animation-delay:${d}s" d="M0 0C-3 -1.4 -2.8 -4.6 -.6 -6.6C-.8 -4.8 .6 -4.6 .4 -8.6C3.2 -6 3.8 -2 0 0Z"/><path class="mv-flame is-core" style="animation-delay:${d - 0.2}s" d="M0 0C-1.5 -.8 -1.4 -2.6 -.2 -3.8C0 -2.8 1.7 -2.2 0 0Z"/></g>`;
  const EXTRAS = {
    burning: (w) => node([[-3.4, 2, 0.8], [3.2, 1, 0.72], [-3.8, -6, 0.86], [2.6, -9, 0.7], [-0.6, -14, 0.62]].map(([x, y, s], i) => flame(x * w, y, s, -i * 0.17)).join(''), 'mv-fire'),
    frozen: (w) => node(`<g class="mv-ice" style="transform-origin:0 6px"><path d="M${-8 * w} 7L${-9.4 * w} -6L${-6 * w} -19L${1 * w} -22.5L${7.4 * w} -18L${9.6 * w} -4L${8 * w} 7Z"/><path class="is-side" d="M${7.4 * w} -18L${9.6 * w} -4L${8 * w} 7L${4.4 * w} 7L${5 * w} -14Z"/><path class="is-line" d="M${-6 * w} -19L${-2 * w} -15L${5 * w} -14L${7.4 * w} -18M${-5.6 * w} -8L${-5 * w} 3M${-2 * w} -15L${-3.4 * w} -11"/></g>`),
    chilled: () => node('<path class="mv-rime" d="M-6.4 6.4L-4 3.6L-2.4 5.6L.4 3.2L2 5.6L4.6 3.8L6.6 6.4Z"/><circle class="mv-breath" cx="4" cy="-15" r="1.5"/><circle class="mv-breath" style="animation-delay:-.7s" cx="4" cy="-15" r="1.1"/>'),
  };
  function shards(u, k) { // the block and whoever is in it, in pieces: each piece is a cut of the body, frosted
    const at = [u.at[0] + u.sx, u.at[1] + u.sy], home = u.m.parentNode, w = u.mach ? 1.4 : 1;
    const cut = [[[-9, -23], [1, -23], [-1, -13], [-9, -11]], [[1, -23], [10, -20], [9, -10], [-1, -13]], [[-9, -11], [-1, -13], [1, -4], [-9, -2]], [[-1, -13], [9, -10], [9, -3], [1, -4]], [[-9, -2], [1, -4], [0, 7], [-9, 7]], [[1, -4], [9, -3], [9, 7], [0, 7]]];
    cut.forEach((pts, i) => {
      const id = `mv-cut-${++seq}`, d = `M${pts.map((q) => [q[0] * w, q[1]].join(' ')).join('L')}Z`, g = node(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"></g><path class="mv-piece" d="${d}"/>`);
      const b = u.el.cloneNode(true); g.children[1].append(b); home.insertBefore(g, u.m.nextSibling);
      const mx = pts.reduce((t, q) => t + q[0], 0) / 4, my = pts.reduce((t, q) => t + q[1], 0) / 4, vx = mx * 4.4 + (i % 2 ? 9 : -9), vz = 46 - my * 1.8, spin = (i % 2 ? 1 : -1) * (120 + i * 40), t0 = performance.now(), floor = my - 5;
      const fall = (now) => { const t = Math.min(1.5, (now - t0) / 1000), y = Math.min(-floor * 1, -vz * t + 150 * t * t), land = y >= -floor && t > 0.2, r = land ? g._r ?? (g._r = spin * t) : spin * t, x = land ? g._x ?? (g._x = vx * t) : vx * t;
        g.setAttribute('transform', `translate(${(at[0] + x).toFixed(1)} ${(at[1] + y).toFixed(1)}) rotate(${r.toFixed(0)} ${mx.toFixed(1)} ${my.toFixed(1)})`); if (t < 1.5 && g.isConnected) requestAnimationFrame(fall); else g.classList.add('mv-gone'); };
      requestAnimationFrame(fall); setTimeout(() => g.remove(), 3200);
    });
    u.shat = true; u.el.style.visibility = 'hidden';
  }
  function chunks(u, n, cls) { // bits of plate that drop off and lie there
    for (let i = 0; i < n; i++) { const g = node(`<path class="mv-chunk ${cls}" d="M-2 -1.4L1.4 -2L2.2 .8L-1 1.8Z"/>`), dx = (i - (n - 1) / 2) * 5 + (i % 2 ? 2 : -2), t0 = performance.now() + i * 40, y0 = -12 + (i % 3) * 3; u.m.append(g);
      const go = (now) => { const t = clamp((now - t0) / 460, 0, 1); g.setAttribute('transform', `translate(${(dx * t).toFixed(1)} ${(y0 + (6 - y0) * t * t - 9 * t * (1 - t)).toFixed(1)}) rotate(${(t * 200 * (i % 2 ? 1 : -1)).toFixed(0)})`); if (t < 1 && g.isConnected) requestAnimationFrame(go); };
      requestAnimationFrame(go); setTimeout(() => g.remove(), 2600); }
  }

  const act = (u, k, clip, hold) => { if (u && u.f && !k.out(u)) { u.f.act(clip, hold); u.busyFor = 0.4; } };
  const WRIST = { fn: 0, gx: 4, gy: 30, ga: 62, ff: 1, armF: 58, armFe: 78, head: 16, rr: 8 };
  const PALM = { gx: 0, gy: 30, ga: 70, ff: 1, armF: 92, armFe: 4, head: 0, rr: 14, legN: 48, legNk: 40, legF: -36, legFk: 10 };

  window.Acting = {
    /** Where a shot leaves from: the end of the gun, toward whoever it is meant for. */
    muzzle(s, b) {
      const k = globalThis.BodyKit, u = k?.all.get(s.from);
      if (!u || !u.f || !b || s.close || s.counter || s.look === 'slash' || (isFoe(s.from) && s.look)) return null;
      const x = u.at[0] + u.sx, y = u.at[1] + u.sy, d = Math.hypot(b[0] - x, b[1] - y) || 1, r = s.look === 'ping' ? 8 : u.f.hold === 'long' ? 11 : 9;
      return [x + ((b[0] - x) / d) * r, y + ((b[1] - y) / d) * r * 0.8 + (u.low ? 3 : -1)];
    },

    step(s, k, A, B) {
      const pa = A && [...A.at], pb = B && [...B.at], { after } = k;
      switch (s.do) {
        case 'special': {
          if (!A?.f || k.out(A)) return true;
          const t = k.all.get(s.targets?.[0]); if (t) k.look(A, t.at);
          if (s.look === 'ping') act(A, k, [[0, WRIST, 500]], s.dur / 1000 + 0.5);
          else if (s.look !== 'through') { k.aim(A, t?.at ?? pa, s.dur / 1000 + 0.6); Object.assign(A.f.base, { legN: 56, legNk: 46, legF: -50, legFk: 14, rr: 13, gy: 4 }); }
          return true;
        }
        case 'fire': {
          if (window.Acting.fire && !s.close && !s.look) { if (A && B) { k.aim(A, pb); B.from = pa; if (!s.hit && !s.fell) after(s.dur, () => k.duck(B, pa)); } return true; } // shots.js fires it and kicks
          if (!A || !B) return false;
          const land = s.hitAt ?? s.dur * 0.9;
          if (s.counter) {
            B.from = pa; B.hard = true;
            act(A, k, [[0, { rr: 40, legN: 84, legNk: 118, legF: -40, legFk: 84, head: -16, armN: 20, armNe: 90 }, 1700], [0.2, { rr: 50, legN: 70, legNk: 50, legF: -62, legFk: 20, armN: -30, armNe: 60 }, 1300], [land / 1000 - 0.03, { rr: -8, legN: 34, legNk: 14, legF: -44, legFk: 8, armN: 168, armNe: 10, head: -6 }, 2600], [land / 1000 + 0.3, { rr: 12, armN: 100, armNe: 70 }, 500]], 0.2);
            if (A.f?.kind === 'nun') after(land - 40, () => { A.f.nv = -1500; });
            if (s.fell || s.hit) after(land, () => thrown(B, pa, 13, 9, k));
            return true;
          }
          if (s.look === 'ping') { k.look(A, pb); act(A, k, [[0, { ...PALM, armFe: 70, armF: 60, rr: 2 }, 1800], [0.09, PALM, 2600]], 0.2); B.from = pa; if (B.mach) B.jud = 0.45; return true; }
          if (isFoe(s.from) && s.look) { // a round bouncing on, or an arrow going through: they were hit, they don't fire it
            B.from = pa; B.hard = true; after(land, () => { if (!k.out(B) && B.f) { push(B, pa, 4); after(70, () => k.turn(B, pa[0] < pb[0] ? 1 : -1)); } });
            return true;
          }
          if (s.over) { k.aim(A, pb, 1.4); B.from = pa; B.hard = true; A.jud = 0.75; push(A, pb, 6); k.kick(A, true); after(land, () => thrown(B, pa, 12, 7, k)); return true; }
          if (s.slug) { k.aim(A, pb); k.kick(A, true); push(A, pb, 4); act(A, k, [[0, { rr: -20, legN: 20, legNk: 6, legF: -46, legFk: 6, gx: 6, ga: -24, gy: 6 }, 2400]], 0.16); after(land, () => { thrown(B, pa, 11, 8, k); chunks(B, 5, ''); }); return true; }
          if (s.pierced) { k.aim(A, pb); k.kick(A, true); after(land, () => { thrown(B, pa, 11, 9, k); chunks(B, 6, ''); }); return true; }
          if (s.arrow && A.f) {
            k.look(A, pb); k.aim(A, pb, 0.9); const low = A.low ? k.KNEE : { legN: 42, legNk: 26, legF: -40, legFk: 10 };
            const draw = land * 0.55 / 1000; A.f.act([[0, { ...low, rr: 0, pump: 6, head: 0 }, 300], [0.08, { ...low, rr: -4, pump: 21, head: 6 }, 420], [draw, { ...low, rr: 10, pump: 0, head: 2, fn: 1, armN: -46, armNe: 30 }, 2600]], 0.32);
            B.from = pa; B.hard = !!s.strong; if (s.fell) after(land, () => thrown(B, pa, 10, 4, k)); else if (!s.hit) after(land, () => k.duck(B, pa));
            return true;
          }
          if (s.cone) after(land, () => push(B, pa, 4.5)); // the spread shoves each of them
          if (s.shield) after(land, () => { const p = k.all.get(s.to); if (p) push(p, pa, 3.4); });
          if (s.close && s.hit && !s.fell && B.f) after(land + 20, () => act(B, k, [[0, { rr: -20, head: -40, ff: 1, armF: 40, armFe: 60 }, 2600], [0.13, { rr: 6, head: 34, ff: 1, armF: 60, armFe: 90 }, 2600]], 0.2));
          else if (s.fell && !s.close) after(land, () => thrown(B, pa, s.look === 'ricochet' ? 9 : 5, 3, k));
          return false; // the shot itself is the body's own: aim, kick, flinch
        }
        case 'coneBlast': if (A && s.aim) { k.aim(A, s.aim); k.kick(A, true); push(A, s.aim, 4); A.last = s.aim; } return true;
        case 'knock': { const by = [...k.all.values()].find((q) => q.last && !isFoe(q.id)); if (B) thrown(B, by?.at ?? null, 12, 6, k); return true; }
        case 'shroud': act(B, k, [[0, { rr: 54, legN: 50, legNk: 70, legF: -20, legFk: 44, head: 26, ff: 1, armF: 30, armFe: 100, gy: 32, ga: 72 }, 260], [s.dur * 0.55 / 1000, { rr: -30, legN: 20, legF: -20, head: -34, ff: 1, armF: 70, armFe: 10, gy: 26, ga: 50 }, 700]], 0.3); return true;
        case 'fragBlast': {
          const q = k.middle(s.targets); blast = q && (s.again ? [q[0] + 5, q[1] + 3] : q);
          if (A && q && !s.again) { k.look(A, q); act(A, k, [[0, { rr: -26, ff: 1, armF: 168, armFe: 46, legN: 44, legF: -36, head: -8, gy: 26, ga: 44 }, 700], [s.dur * 0.0002 + 0.05, { rr: 30, ff: 1, armF: 58, armFe: 0, legN: 58, legNk: 46, legF: -50, gy: 28, ga: 40 }, 2000]], 0.3); }
          after(s.again ? 60 : s.dur * 0.7, () => { for (const id of s.targets) { const u = k.all.get(id), d = u && Math.hypot(u.at[0] - blast[0], u.at[1] - blast[1]); if (u) thrown(u, d < 2 ? null : blast, clamp(15 - d * 0.12, 8, 15), clamp(14 - d * 0.15, 6, 14), k); } });
          return true;
        }
        case 'blastHit': return true;
        case 'frostCloud': { const q = k.middle(s.targets); if (A && q) { k.look(A, q); act(A, k, [[0, { rr: -26, ff: 1, armF: 168, armFe: 46, legN: 44, legF: -36, head: -8, gy: 26, ga: 44 }, 700], [0.22, { rr: 30, ff: 1, armF: 58, armFe: 0, legN: 58, legNk: 46, legF: -50, gy: 28, ga: 40 }, 2000]], 0.3); } return true; }
        case 'shockwave': for (const id of s.targets ?? []) { const u = k.all.get(id); if (u) after(Math.min(s.dur * 0.45, Math.hypot(u.at[0] - pa[0], u.at[1] - pa[1]) * 3), () => thrown(u, pa, 12, 9, k)); } return true;
        case 'chainHit': return true;
        case 'shatter': if (B && s.fell) shards(B, k); return true;
        case 'tick': if (!B || s.fell) return true;
          if (s.burn) act(B, k, [[0, { rr: 34, ff: 1, armF: 100, armFe: 100, head: 20, legN: 60, legNk: 70 }, 1200], [0.14, { rr: -16, ff: 1, armF: 150, armFe: 60, head: -20 }, 1200], [0.3, { rr: 30, ff: 1, armF: 60, armFe: 110, head: 16 }, 1200]], 0.2);
          else act(B, k, [[0, { rr: 20, ff: 1, armF: 50, armFe: 110, head: -8 }, 700], [0.16, { rr: 56, ff: 1, armF: 40, armFe: 126, head: 30, legN: 44, legNk: 62, gy: 32, ga: 70 }, 2200], [0.34, { rr: 34, ff: 1, armF: 40, armFe: 120, head: 10, gy: 30, ga: 66 }, 900], [0.46, { rr: 58, ff: 1, armF: 40, armFe: 126, head: 32, legN: 44, legNk: 62, gy: 32, ga: 70 }, 2200]], 0.2);
          return true;
        case 'spread': act(B, k, [[0, { rr: -14, ff: 1, armF: 140, armFe: 20, head: -20 }, 900], [s.dur * 0.4 / 1000, { rr: -8, ff: 1, armF: 80, armFe: 50, head: 10 }, 1600], [s.dur * 0.55 / 1000, { rr: -16, ff: 1, armF: 150, armFe: 10, head: -16 }, 1600], [s.dur * 0.72 / 1000, { rr: 52, ff: 1, armF: 34, armFe: 124, head: 28, legN: 50, legNk: 66, gy: 32, ga: 70 }, 900]], 0.5); return true;
        case 'melt': if (B) { chunks(B, 4, 'is-acid'); act(B, k, [0, 1, 2, 3, 4].map((i) => [i * 0.13, { rr: i % 2 ? -10 : 16, ff: 1, armF: i % 2 ? 110 : 40, armFe: i % 2 ? 8 : 40, head: 18, gy: 28, ga: 56 }, 1700]), 0.2); } return true;
        case 'shock': if (B) { B.jud = 0.6; B.sag = 0.7; } return true;
        case 'pin': if (!B) return true; if (s.short) { B.jud = 0.5; B.sag = 99; } else act(B, k, [[0, { rr: 48, legN: -26, legNk: 30, legF: 52, legFk: 40, ff: 1, armF: 100, armFe: 10, head: -20, gy: 26, ga: 40 }, 1500], [0.3, { rr: -18, legN: 40, legNk: 10, legF: -30, legFk: 20, ff: 1, armF: 60, armFe: 40 }, 700]], 0.3); return true;
        case 'cryo': if (B?.f && (s.key === 'chill' || s.key === 'chillCloud')) act(B, k, [[0, { rr: -14, head: -16, ff: 1, armF: 70, armFe: 40 }, 1500]], 0.14); return true;
        case 'vent': if (A) act(A, k, [[0, { ...k.KNEE, rr: 22, gx: 12, gy: 18, ga: 34, head: 22 }, 500]], s.dur / 1000 + 0.9); return true;
        case 'rush': act(A, k, [[0, { rr: 32, head: 20, gy: 28, ga: 60, ff: 1, armF: 10, armFe: 30, legN: 46, legNk: 56, sq: -0.05 }, 500], [0.18, { rr: 14, head: 0, gy: 26, ga: 60, ff: 1, armF: 10, armFe: 30, sq: 0.06 }, 700], [0.32, { rr: 32, head: 20, gy: 28, ga: 60, ff: 1, armF: 10, armFe: 30, legN: 46, legNk: 56, sq: -0.05 }, 700], [0.52, { rr: -14, head: -24, legN: 26, legNk: 4, legF: -26, legFk: 4, ff: 1, armF: 74, armFe: 128, gx: 8, gy: 24, ga: 40, sq: 0.08 }, 1700]], 0.6); return true;
        case 'rake': { const q = k.middle(s.targets); if (!A || !q) return true; k.aim(A, q, s.dur / 1000 + 6); const n = 26; for (let i = 0; i < n; i++) after(120 + i * 70, () => { if (!k.out(A) && A.f) { A.f.vel.gx -= 120; A.f.vel.ga -= (i % 2 ? 150 : 70); A.f.vel.rr -= 34; } }); A.rat = true; return true; }
        case 'dome': if (A) A.brace = true; return true;
        case 'domeEnd': for (const u of k.all.values()) u.brace = false; return true;
        case 'aura': if (!A) return true; k.kneel(A, A === B ? null : pb, s.dur); act(A, k, [0, 1, 2, 3, 4, 5].map((i) => [i * 0.18, { ...k.KNEE, rr: 30, head: 14, fn: 1, ff: 1, armN: i % 2 ? 78 : 62, armNe: 22, armF: i % 2 ? 60 : 80, armFe: 20 }, 800]), 0.2);
          if (B && A !== B) after(s.dur * 0.78, () => act(B, k, [[0, { rr: 26, head: 24, ff: 1, armF: 34, armFe: 110 }, 1300], [0.26, { rr: -10, head: -14, legN: 20, legNk: 2, legF: -20, legFk: 2, gy: 14, ga: 20, sq: 0.06 }, 500]], 0.4)); return true;
        case 'patch': if (A) k.kneel(A, k.middle(s.targets), s.dur); (s.targets ?? []).forEach((id, i) => { const u = k.all.get(id); if (u && u !== A) after(s.dur * 0.35 + i * 160, () => act(u, k, [[0, { rr: 22, head: 20, ff: 1, armF: -20, armFe: 30 }, 900], [0.24, { rr: -14, head: -16, legN: 18, legNk: 2, legF: -18, legFk: 2, ff: 1, armF: -40, armFe: 60, gy: 18, ga: 26, sq: 0.07 }, 600]], 0.4)); }); return true;
        case 'ping': if (A) act(A, k, [0, 1, 2, 3].map((i) => [i * 0.14, { ...WRIST, armFe: i % 2 ? 84 : 70, ...(s.ok ? {} : i > 1 ? { rr: -8, head: -14, armF: 20 } : {}) }, 900]), 0.3);
          for (const id of s.targets ?? []) { const u = k.all.get(id); if (u) after(s.dur * 0.45, () => { if (u.mach) { u.jud = 0.5; return; } act(u, k, [[0, { rr: 16, head: 30, ff: 1, armF: 138, armFe: 128, gy: 26, ga: 50 }, 1900], [0.42, { rr: -6, head: -22, ff: 1, armF: 96, armFe: 10, gy: 26, ga: 50 }, 2200]], 0.25); }); } return true;
        case 'jumpStart': if (A) { k.look(A, pb); act(A, k, [[0, { ...k.KNEE, rr: 20, ff: 1, armF: 150, armFe: 20, gy: 26, ga: 50 }, 900], [0.16, { ...k.KNEE, rr: 62, head: -30, ff: 1, armF: 66, armFe: 0, gy: 26, ga: 50 }, 2400]], s.dur * 0.5 / 1000); }
          if (B?.f) { for (const t of [0.4, 0.5]) after(s.dur * t, () => { B.hopz = 1; B.f.act([[0, { d: 0.9, rr: -84, legN: 34, legNk: 50, legF: 26, legFk: 50, armN: -10, armNe: 0, armF: -14, armFe: 0, fn: 1, ff: 1, head: -30, sq: 0.1 }, 2200]], 0.06); });
            after(s.dur * 0.62, () => { B.busyFor = 1; B.f.act([[0, { rr: 40, legN: 96, legNk: 110, legF: -10, legFk: 104, ff: 1, armF: 40, armFe: 0, head: 10, gy: 30, ga: 60 }, 700], [0.45, { ...k.KNEE, rr: 24, ff: 1, armF: 50, armFe: 20, head: 0, gy: 24, ga: 40 }, 400]], 0.35); }); } return true;
        case 'leave': if (A?.f && isFoe(s.id)) { A.f.w.gun.style.display = 'none'; const g = node('<rect x="-5" y="-1" width="10" height="2" fill="#59616f"/>', 'mv-dropped'); g.setAttribute('transform', `translate(${A.at[0] + A.sx + 3} ${A.at[1] + 6}) rotate(14)`); A.m.parentNode.insertBefore(g, A.m); setTimeout(() => g.remove(), 3500); } return true;
        case 'perchShot': return false;
        default: return false;
      }
    },

    /** How someone stands while it lasts, over the pose they would have had. */
    hold(u, o, t) {
      const q = u.sts; if (!q || !u.f) return false;
      const T = t + u.off, w = (f) => wave(T * f);
      if (u.brace) { Object.assign(o, { legN: 62, legNk: 58, legF: -54, legFk: 16, rr: 24 + w(9), ff: 1, armF: 86, armFe: 10 + 2 * w(9), head: -10, gx: 8, gy: 22, ga: 30 }); return true; }
      if (q.has('is-ducked')) { Object.assign(o, { legN: 112, legNk: 138, legF: 6, legFk: 122, rr: 58 + w(15), ff: 1, armF: 150, armFe: 96, head: 26, gx: 6, gy: 26, ga: 40 }); return true; }
      if (q.has('burning')) { const s = w(13); Object.assign(o, { legN: 40 + 14 * w(8), legNk: 46, legF: -20 - 14 * w(8), legFk: 40, rr: 12 + 14 * w(4.2), ff: 1, armF: 104 + 44 * s, armFe: 84 - 34 * s, head: 12 * w(6), gy: 26, ga: 44 }); return true; }
      if (q.has('pinned')) { const c = T % 1.7, pull = c < 0.55 ? wave((c / 0.55) * Math.PI) : 0; Object.assign(o, { legN: 58 + 10 * pull, legNk: 40, legF: -34 - 14 * pull, legFk: 2, rr: 22 + 22 * pull, ff: 1, armF: -20 - 26 * pull, armFe: 14, head: -8 + 26 * (1 - pull), gx: 8, gy: 27, ga: 46 }); return true; }
      if (q.has('chilled')) { const z = 1.6 * w(34); Object.assign(o, { legN: 34 + z, legNk: 48, legF: -8 - z, legFk: 40, rr: 22 + z, fn: 1, ff: 1, armN: 40 + z, armNe: 118, armF: 46 - z, armFe: 112, head: 24 + z, gx: 5, gy: 24, ga: 66 }); return true; }
      if (q.has('fs-infect')) { Object.assign(o, { legN: 40, legNk: 50 + 3 * w(1.6), legF: -14, legFk: 36, rr: 30 + 4 * w(1.6), ff: 1, armF: 36, armFe: 116, head: 14 + 6 * w(0.9), gx: 8, gy: 28, ga: 54 }); return true; }
      if (q.has('shaken')) { const z = 1.8 * w(27), back = (T % 2.2) < 0.7; Object.assign(o, { legN: 26 + z, legNk: 58, legF: -30, legFk: 52, rr: -14 + z, ff: 1, armF: 100 + z * 2, armFe: 70, head: back ? -38 : -8, gx: 5, gy: 22 + z, ga: 34 + z * 2 }); return true; }
      if (q.has('exposed')) { const s = Math.abs(w(5)); Object.assign(o, { rr: 26, head: 34, ff: 1, armF: 30 + 22 * s, armFe: 112 - 18 * s, legN: 36, legNk: 40, legF: -24, legFk: 30, gx: 6, gy: 27, ga: 50 }); return true; }
      if (q.has('knocked')) { Object.assign(o, { legN: 90, legNk: 104 + 2 * w(2), legF: -4, legFk: 104, rr: 18 + 6 * w(1.7), ff: 1, armF: 34, armFe: 6, head: 6 * w(2.3), gx: 8, gy: 25, ga: 40 }); return true; }
      if (q.has('marked')) { Object.assign(o, { ...globalThis.BodyKit.KNEE, rr: 34 + w(3), head: 24 * wave(T * 1.9), gx: 10, gy: 20, ga: 16 }); return true; }
      return false;
    },

    frame(u, dt, time, k) {
      u.kx ??= 0; u.ky ??= 0; u.kz ??= 0;
      const list = [...u.g.children].flatMap((c) => [...c.classList].map((x) => x.replace('fs-st--', ''))); u.sts = new Set(list); if (u.g.classList.contains('is-ducked')) u.sts.add('is-ducked');
      if (u.down) for (const q of ['burning', 'chilled', 'frozen']) u.sts.delete(q);
      // thrown, pushed, and walking back
      if (u.th) { const h = u.th; h.t += dt; const p = clamp(h.t / h.T, 0, 1), e = 1 - (1 - p) ** 2; u.kx = h.x0 + (h.x - h.x0) * e; u.ky = h.y0 + (h.y - h.y0) * e; u.kz = 4 * h.up * p * (1 - p); if (p >= 1) { u.th = null; u.rest = u.down ? 1e9 : h.up ? 0.75 : 0.12; } }
      else if (u.kx || u.ky) { if (u.down) u.rest = 1e9; u.rest = (u.rest ?? 0) - dt; if (u.rest < 0) { const f = Math.exp(-dt * 7); u.kx *= f; u.ky *= f; if (Math.abs(u.kx) + Math.abs(u.ky) < 0.3) u.kx = u.ky = 0; } }
      if (u.hopz > 0) { u.hopz -= dt * 7; u.kz = 5 * wave(clamp(u.hopz, 0, 1) * Math.PI); if (u.hopz <= 0) u.kz = 0; }
      if (u.jud > 0) { u.jud -= dt; u.jx = (Math.floor(time * 34) % 2 ? 1 : -1) * 0.9; } else u.jx = 0;
      if (u.jx) u.kx = (u.kx ?? 0) + u.jx * 0.5;
      if (u.mach) { if (u.sag > 0) { u.sag -= dt; const tw = u.sts.has('shorted') && (time % 1.6) < 0.12 ? 8 : 0; u.tilt = 15 + tw; u.dark = u.sts.has('shorted'); if (u.sag < 90 && u.sag > 1 && !u.sts.has('shorted')) u.sag = 0; } else u.dark = false; u.el.classList.toggle('mv-dark', !!u.dark); }
      u.busy = !!(u.th || u.kx || u.ky || u.kz || u.jud > 0 || u.sts.size > 4 || ['burning', 'chilled', 'pinned', 'shaken'].some((q) => u.sts.has(q)));
      const z = u.kz || 0; if (z !== u.rz) { u.rz = z; u.ring.setAttribute('transform', `translate(0 ${z.toFixed(2)})`); } // the ring stays on the ground
      // what hangs on them
      u.ex ??= {};
      for (const [q, make] of Object.entries(EXTRAS)) { const has = u.sts.has(q); if (has && q === 'frozen') u.iceT = time; const on = (has || (q === 'frozen' && time - (u.iceT ?? -9) < 0.45)) && !u.shat; /* the block outlasts its status a moment, so the killing hit breaks it and not a bare body */ if (on && !u.ex[q]) { u.ex[q] = make(u.mach ? Math.max(1, u.mach.size / 20) : q === 'frozen' ? 1.12 : 1); if (q === 'frozen' && !u.mach) u.ex[q].setAttribute('transform', `translate(${u.face * 3} 0)`); u.m.append(u.ex[q]); } else if (!on && u.ex[q]) { u.ex[q].remove(); delete u.ex[q]; } }
    },
  };
}
