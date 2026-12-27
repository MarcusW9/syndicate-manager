// Draws Lantern Bay three ways on a canvas. One city plan (seeded, the same every time), three painters.
// WORLD: the area painted, in map units (wider than the city, so a wide frame has sea and mainland at its sides).
const WORLD = { x: -220, y: -20, w: 800, h: 450 };
const NAVY = '#0d1224';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
const rngOf = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const edgeDist = (p, P) => { let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m; };
const hull = (pts) => { pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (L) => { const h = []; for (const p of L) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; }; return [...half(pts), ...half([...pts].reverse())]; };

// What each district is built of. cell: a block's size; lot: how finely it is cut; h: heights; roofs, win(dows), ground.
const LOOK = {
  oldTown: { ang: -0.16, cell: [21, 15], gap: 3.2, cut: [3, 2], h: [5, 11], roofs: ['#7a6040', '#8a7046', '#5f5a48', '#8a5a44', '#5c6650'], win: ['#f2c14e', '#ffd98a', '#5fc9b8'], ground: '#2f2a22', road: '#17161a' },
  nightMarket: { ang: 0.1, cell: [24, 15], gap: 3.4, cut: [3, 2], h: [4, 9], roofs: ['#54427a', '#64468a', '#3f467a', '#7a4478', '#4a3a66'], win: ['#ff7ab0', '#b48cff', '#f2c14e', '#5fe0d0'], ground: '#2c2438', road: '#17131f' },
  heights: { ang: 0.05, cell: [11.5, 10.5], gap: 3.6, cut: [1, 1], h: [9, 24], roofs: ['#2c6a74', '#23575f', '#38808a', '#2a5f70'], win: ['#7ff0e4', '#c8fff8', '#4fb8c8'], ground: '#1a3238', road: '#0f1c22' },
  basin: { ang: -0.08, cell: [8.5, 7.5], gap: 2.2, cut: [1, 1], h: [6, 13], roofs: ['#7a5a42', '#6a4c3e', '#8a6a48', '#5c4a44'], win: ['#ffb45e', '#ffe0a0', '#5fc9b8'], ground: '#33291f', road: '#1b1614' },
  docks: { ang: 0, cell: [27, 15], gap: 3.4, cut: [4, 5], h: [2.4, 5.5], roofs: ['#b5473f', '#2f7796', '#c98e34', '#4e8262', '#8d929d', '#7d3b52'], win: ['#ffb45e'], ground: '#34333a', road: '#1a1b20' },
  amberReach: { ang: 0.1, cell: [13, 11], gap: 2.6, cut: [1, 1], h: [5, 10], roofs: ['#8a6a3a', '#7a5c3a', '#96784a'], win: ['#ffcf7a'], ground: '#332c20', road: '#1a1712' },
  silt: { ang: 0.22, cell: [16, 13], gap: 5, cut: [2, 2], h: [2, 4], roofs: ['#6a6048', '#5a6054', '#76644a', '#4c5a5c'], win: ['#ffcf7a'], ground: '#2b2c26', road: '#1b2022' },
  ironPeak: { ang: -0.1, cell: [14, 10], gap: 8, cut: [1, 1], h: [4, 6], roofs: ['#8a8474', '#767a74', '#94886e'], win: ['#ffe0a0'], ground: '#24382e', road: '#17241e' },
  main: { ang: 0, cell: [23, 16], gap: 4, cut: [2, 2], h: [3, 7], roofs: ['#2a3040', '#262b3a', '#303648'], win: ['#4a5468'], ground: '#161b28', road: '#10141f' },
};
const EDGE_LAND = [[[-220,322],[-1,320],[-1,430],[-220,430]], [[363,326],[580,318],[580,430],[363,430]], [[-1,408],[363,408],[363,430],[-1,430]]];
const TRACK = { x: 170, y: 113, rx: 40, ry: 20 };
const ROTUNDA = { x: 190, y: 267, r: 9 };
const lockTone = (c) => mix(c, '#262d3c', 0.62);

/** A district's buildings: [{ q: four corners, h, roof, k }], back to front. */
function plan(key, poly, seed) {
  const L = LOOK[key], r = rngOf(seed), out = [];
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.75;
  const c = Math.cos(L.ang), s = Math.sin(L.ang), T = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  const free = (q) => q.every((p) => inside(p, poly) && edgeDist(p, poly) > 1.8) && q.every(([x, y]) =>
    !(key === 'basin' && ((x - TRACK.x) / (TRACK.rx + 5)) ** 2 + ((y - TRACK.y) / (TRACK.ry + 5)) ** 2 < 1)
    && !(key === 'basin' && x > 146 && x < 196 && y > 130 && y < 148)
    && !(key === 'amberReach' && Math.hypot(x - ROTUNDA.x, y - ROTUNDA.y) < ROTUNDA.r + 2)
    && !(key === 'oldTown' && Math.abs(x - 70) < 9 && Math.abs(y - 203) < 8)
    && !(key === 'nightMarket' && Math.abs(y - (197 + (x - 240) * 0.1)) < 7 && x > 184 && x < 296)
    && !(key === 'docks' && y < 326));
  for (let v = -R; v < R; v += L.cell[1] + L.gap) for (let u = -R; u < R; u += L.cell[0] + L.gap) {
    const [n, m] = L.cut, w = L.cell[0] / n, d = L.cell[1] / m, g = key === 'docks' ? 0.35 : n * m > 1 ? 0.6 : 0;
    const store = key === 'docks' && r() < 0.24;             // a warehouse in place of a container stack
    if (key === 'docks' && !store && r() < 0.1) continue;
    const cols = store ? 1 : n, rows = store ? 1 : m;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const W = store ? L.cell[0] : w, D = store ? L.cell[1] : d;
      if (key === 'silt' && r() < 0.35) continue;
      if (key === 'docks' && !store && r() < 0.14) continue;
      const jx = key === 'silt' ? r() * 2 : 0, x0 = u + i * W + g + jx, y0 = v + j * D + g + jx, x1 = u + (i + 1) * W - g, y1 = v + (j + 1) * D - g;
      const q = [T(x0, y0), T(x1, y0), T(x1, y1), T(x0, y1)];
      if (!free(q)) continue;
      const k = r();
      out.push({ q, h: store ? 6 : L.h[0] + r() * (L.h[1] - L.h[0]), roof: store ? '#5c5f6c' : L.roofs[Math.floor(r() * L.roofs.length)], win: L.win[Math.floor(r() * L.win.length)], k, store });
    }
  }
  return out.sort((a, b) => Math.max(...a.q.map((p) => p[1])) - Math.max(...b.q.map((p) => p[1])));
}
const PLANS = Object.fromEntries(KEYS.map((k, i) => [k, plan(k, CITY[k].pts, 41 + i * 97)]));
const MAIN = EDGE_LAND.slice(0, 2).map((p, i) => plan('main', p, 900 + i));

const trace = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const fill = (g, P, c) => { trace(g, P); g.fillStyle = c; g.fill(); };
const line = (g, P, c, w) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const oval = (g, x, y, rx, ry, c, w) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (w) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } else { g.fillStyle = c; g.fill(); } };
const glow = (g, x, y, r, c, a) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, rgba(c, a)); G.addColorStop(1, rgba(c, 0)); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** One building. mode 'top': from straight above, its shadow thrown left. mode 'tilt': its south walls showing, windows lit. */
function building(g, key, b, mode, dark) {
  const { q, k } = b, h = b.h, tone = dark ? lockTone : (c) => c;
  const roof = tone(b.roof), lite = mix(roof, '#ffe2a8', dark ? 0.12 : 0.42), shade = mix(roof, '#1b2340', 0.5);
  const up = mode === 'tilt' ? h * (key === 'heights' ? 1.25 : 1.1) : 0, top = q.map(([x, y]) => [x, y - up]);
  if (mode === 'top') { const s = h * 0.55; fill(g, hull([...q, ...q.map(([x, y]) => [x - s, y + s * 0.45])]), rgba('#080b18', 0.72)); }
  else {
    fill(g, hull([...q, ...q.map(([x, y]) => [x - h * 0.5, y + 0.8])]), rgba('#080b18', 0.6));
    for (let i = 0; i < 4; i++) {
      const a = q[i], c = q[(i + 1) % 4], nx = c[1] - a[1], ny = a[0] - c[0], l = Math.hypot(nx, ny);
      if (ny / l < 0.02) continue; // faces away from us
      fill(g, [a, c, [c[0], c[1] - up], [a[0], a[1] - up]], mix(roof, '#121830', nx > 0 ? 0.42 : 0.6));
      if (key === 'docks' && !b.store) { for (let t = 0.2; t < 1; t += 0.2) { const p = lerp(a, c, t); line(g, [p, [p[0], p[1] - up]], rgba('#080b18', 0.3), 0.3); } continue; }
      if (dark || l < 2.5) continue;
      const step = key === 'heights' ? 2.1 : 2.5, n = Math.max(1, Math.floor(l / 1.9));
      for (let y = 1.7, f = 0; y < up - 0.9; y += step, f++) for (let w = 0; w < n; w++) {
        const on = Math.sin(k * 997 + f * 12.9 + w * 78.2 + i) * 0.5 + 0.5;
        if (on < 0.42) continue;
        const p = lerp(a, c, (w + 0.5) / n); box(g, p[0] - 0.45, p[1] - y - 0.55, 0.95, key === 'heights' ? 1.35 : 1.1, on > 0.68 ? b.win : rgba(b.win, 0.45));
      }
    }
  }
  fill(g, top, roof);
  const [A, B, C, D] = top, wd = Math.hypot(B[0] - A[0], B[1] - A[1]), dp = Math.hypot(D[0] - A[0], D[1] - A[1]);
  if (key === 'docks' && !b.store) { // a container: ribs along it
    for (let t = 0.2; t < 1; t += 0.2) line(g, [lerp(A, B, t), lerp(D, C, t)], rgba('#080b18', 0.28), 0.3);
    line(g, [B, C], lite, 0.45); return;
  }
  fill(g, [A, lerp(A, B, 0.4), lerp(D, C, 0.4), D], mix(roof, shade, 0.55));
  line(g, [A, B, C], lite, 0.55);
  const at = (u, v) => lerp(lerp(A, B, u), lerp(D, C, u), v);
  if (b.store) { for (const t of [0.3, 0.55, 0.8]) line(g, [at(t, 0.15), at(t, 0.85)], dark ? shade : rgba('#ffcf7a', 0.75), 1); return; }
  if (key === 'silt') { line(g, [at(0.5, 0), at(0.5, 1)], shade, 0.5); return; }
  if (key === 'ironPeak') { const p = at(0.62, 0.5); if (wd > 11) { box(g, p[0] - 2.5, p[1] - 1.8, 6, 3.6, dark ? '#33505c' : '#3f9fb0'); } line(g, [at(0.45, 0), at(0.45, 1)], shade, 0.5); return; }
  if (key === 'nightMarket' && k < 0.42) { // awnings
    const cs = [['#e0a83a', '#f4e6bd'], ['#7c5cd6', '#e2d6ff'], ['#d8475f', '#f6d5d0'], ['#2f9a8c', '#d2f4ea']][Math.floor(k * 9.5)];
    const n = Math.max(3, Math.round(wd / 1.5)); for (let i = 0; i < n; i++) fill(g, [at(i / n, 0), at((i + 1) / n, 0), at((i + 1) / n, 1), at(i / n, 1)], cs[i % 2]);
    line(g, [D, C], rgba('#ffcf7a', 0.9), 0.5); return;
  }
  if (Math.min(wd, dp) < 4) return;
  if (key === 'heights' && k > 0.35 && k <= 0.6 && !dark) { box(g, at(0.3, 0.3)[0], at(0.3, 0.3)[1], wd * 0.42, dp * 0.4, '#4c9a72'); return; } // a roof garden
  if (key === 'heights') { // glass towers: a lit crown, some with a pad
    line(g, [at(0.16, 0.16), at(0.84, 0.16), at(0.84, 0.84), at(0.16, 0.84), at(0.16, 0.16)], rgba('#7ff0e4', 0.75), 0.45);
    const p = at(0.5, 0.5); if (k > 0.6) { oval(g, p[0], p[1], 3.1, mode === 'tilt' ? 2.5 : 3.1, '#d8fffa', 0.5); box(g, p[0] - 1, p[1] - 1, 0.5, 2, '#d8fffa'); box(g, p[0] + 0.6, p[1] - 1, 0.5, 2, '#d8fffa'); box(g, p[0] - 0.6, p[1] - 0.2, 1.3, 0.45, '#d8fffa'); }
    else { box(g, p[0] - 2.4, p[1] - 1.7, 4.8, 3.4, shade); box(g, p[0] + 1.5, p[1] - 1.7, 0.9, 3.4, lite); }
    return;
  }
  const p = at(0.3 + k * 0.35, 0.35); // rooftop clutter: tanks, huts, a garden, a red shack
  if (k < 0.3) { oval(g, p[0], p[1], 1.2, 1.1, shade); oval(g, p[0] + 0.2, p[1] - 0.2, 0.9, 0.8, lite); }
  else if (k < 0.6) { box(g, p[0] - 1.2, p[1] - 0.9, 2.6, 1.9, shade); box(g, p[0] + 0.9, p[1] - 0.9, 0.5, 1.9, lite); }
  else if (k < 0.72 && !dark) box(g, p[0] - 1.4, p[1] - 1, 2.8, 2, '#4c8a5c');
  else if (k > 0.9 && !dark) box(g, p[0] - 1.4, p[1] - 0.6, 3, 1.2, b.win);
}

/** What only this district has: the course, the cranes, the lantern street... */
function landmarkUnder(g, key, mode, dark) {
  const tone = dark ? lockTone : (c) => c, up = mode === 'tilt';
  if (key === 'basin') {
    const { x, y, rx, ry } = TRACK;
    glow(g, x, y, 58, '#ffd98a', 0.3);
    oval(g, x, y, rx + 1.5, ry + 1.5, '#f4ead2'); oval(g, x, y, rx + 0.7, ry + 0.7, '#9a6a42'); oval(g, x, y, rx - 5, ry - 5, '#f4ead2'); oval(g, x, y, rx - 5.8, ry - 5.8, '#3f8a5c');
    g.save(); g.beginPath(); g.ellipse(x, y, rx - 5.8, ry - 5.8, 0, 0, 7); g.clip(); for (let i = -40; i < 40; i += 12) fill(g, [[x + i, y - 20], [x + i + 6, y - 20], [x + i - 2, y + 20], [x + i - 8, y + 20]], '#4a9a68'); g.restore();
    for (const [a, b] of [[-39, -21], [39, -21], [-41, 20], [41, 20]]) { const hgt = up ? 9 : 0; if (up) line(g, [[x + a, y + b], [x + a, y + b - hgt]], '#a08c78', 0.8); box(g, x + a - 2.6, y + b - hgt - 1.2, 5.2, 2.4, '#fff3cf'); glow(g, x + a, y + b - hgt, 11, '#fff0c0', 0.5); }
  }
  if (key === 'nightMarket') { // the lantern street
    const Y = (x) => 197 + (x - 240) * 0.1; g.save();
    line(g, [[182, Y(182)], [298, Y(298)]], '#4a2a4c', 9); for (const x of [195, 225, 255, 285]) glow(g, x, Y(x), 17, '#ff5a8a', 0.4);
    for (let i = 0; i < 17; i++) { const x = 187 + i * 6.6, c = ['#d8475f', '#e0a83a', '#2f9a8c', '#7c5cd6'][i % 4]; for (const s of [-1, 1]) { const yy = Y(x) + s * 3.4 - 1.4; if (up) box(g, x - 2, yy + 1, 4.2, 2.6, '#2a1c34'); box(g, x - 2.4, yy, 5, 2.6, c); for (let t = 0; t < 2; t++) box(g, x - 1.4 + t * 2, yy, 1, 2.6, '#f6e6d6'); } }
    for (let i = 0; i < 25; i++) { const x = 185 + i * 4.6; oval(g, x, Y(x) + Math.sin(i * 1.3) * 0.7 - (up ? 1 : 0), 0.95, 1.05, i % 3 ? '#ff6a6a' : '#ffcf5a'); } g.restore();
  }
  if (key === 'ironPeak') {
    g.save(); trace(g, CITY.ironPeak.pts); g.clip();
    for (const [s, c] of [[0.8, '#2b4438'], [0.56, '#33503f'], [0.32, '#3c5c47']]) fill(g, CITY.ironPeak.pts.map(([x, y]) => [182 + (x - 182) * s, 46 + (y - 46) * s]), tone(c)); g.restore();
    line(g, [[228, 72], [204, 60], [190, 40]], tone('#c98a4a'), 1.1);
    const r = rngOf(7); for (let i = 0; i < 150; i++) { const p = [118 + r() * 124, 16 + r() * 66]; if (!inside(p, CITY.ironPeak.pts) || edgeDist(p, CITY.ironPeak.pts) < 2.5) continue; oval(g, p[0] - 0.5, p[1] + 0.5, 1.8, 1.4, rgba('#0a1018', 0.5)); oval(g, p[0], p[1], 1.6, 1.5, tone(r() < 0.5 ? '#3f7350' : '#4f8a5c')); }
  }
  if (key === 'silt') { // mud, tide pools, the timber bridge
    const r = rngOf(12); for (let i = 0; i < 15; i++) { const p = [220 + r() * 134, 332 + r() * 68]; if (inside(p, CITY.silt.pts) && edgeDist(p, CITY.silt.pts) > 8) oval(g, p[0], p[1], 4 + r() * 6, 2 + r() * 2.4, '#1c2a36'); }
    line(g, [[224, 352], [262, 346], [300, 356], [350, 342]], tone('#8a7048'), 1.6); line(g, [[262, 346], [270, 398]], tone('#8a7048'), 1.2); line(g, [[300, 356], [326, 398]], tone('#8a7048'), 1.2);
  }
  if (key === 'docks') { for (const x of [43, 102, 159]) { line(g, [[x - 5, 306], [x - 5, 325]], rgba('#f2d541', 0.6), 0.5); line(g, [[x + 5, 306], [x + 5, 325]], rgba('#f2d541', 0.6), 0.5); } line(g, [[8, 324], [200, 326]], '#f2d541', 0.5); }
}
function landmarkOver(g, key, mode, dark) {
  const up = mode === 'tilt', tone = dark ? lockTone : (c) => c;
  if (key === 'basin') building(g, 'basin', { q: [[149, 135], [192, 135], [192, 143], [149, 143]], h: 8, roof: '#3f7a6a', win: '#ffd98a', k: 0.8 }, mode);
  if (key === 'oldTown') { // the Red Incense Shrine
    const y = up ? 197 : 201; glow(g, 70, 204, 20, '#ff5a4a', 0.55); if (up) { box(g, 63.5, 201, 13, 7, '#8a2c2c'); for (const x of [65, 69, 73]) box(g, x, 202.5, 2, 4.5, '#ffcf7a'); }
    fill(g, [[60, y + 5], [63, y - 3], [77, y - 3], [80, y + 5]], '#c23b36'); fill(g, [[60, y + 5], [63, y - 3], [69, y - 3], [68, y + 5]], '#8a2434'); line(g, [[63, y - 3], [77, y - 3]], '#ffcf7a', 0.9); line(g, [[60, y + 5], [80, y + 5]], '#ffb45e', 0.7);
  }
  if (key === 'heights') { // Veridian-Apex Central Tower and the Glass-Bridge
    const b = { q: [[272, 82], [288, 82], [288, 97], [272, 97]], h: 34, roof: '#3f98a2', win: '#c8fff8', k: 0.7 }; glow(g, 280, up ? 60 : 90, 30, '#3de8d8', 0.35); building(g, 'heights', b, mode);
    if (up) { line(g, [[280, 47], [280, 31]], '#c8fff8', 0.8); oval(g, 280, 31, 1.1, 1.1, '#ff4a4a'); }
  }
  if (key === 'docks') for (const x of [43, 102, 159]) { // gantry cranes over the piers
    const lift = up ? 11 : 0; if (up) for (const s of [-5, 5]) line(g, [[x + s, 319], [x + s, 319 - lift]], '#b5702c', 1.3); else fill(g, [[x - 11, 311], [x - 7, 311], [x - 7, 329], [x - 11, 329]], rgba('#080b18', 0.55));
    box(g, x - 7, 316 - lift, 14, 2.4, '#e08c34'); box(g, x - 7, 316 - lift, 14, 0.7, '#ffcf7a'); box(g, x - 1.5, 296 - lift, 3, 34, '#e08c34'); box(g, x + 0.8, 296 - lift, 0.7, 34, '#ffcf7a'); box(g, x - 2.4, 306 - lift, 4.8, 3.6, '#2f3340'); glow(g, x, 316, 16, '#ffb45e', 0.32);
  }
  if (key === 'amberReach') { const { x, y, r } = ROTUNDA, l = up ? 6 : 0; if (up) { box(g, x - r, y - l, r * 2, l, tone('#5a4428')); oval(g, x, y, r, r * 0.8, tone('#5a4428')); } oval(g, x, y - l, r, up ? r * 0.8 : r, tone('#a87c40')); oval(g, x, y - l, r * 0.62, up ? r * 0.5 : r * 0.62, tone('#6a4c28')); oval(g, x, y - l, r * 0.3, up ? r * 0.24 : r * 0.3, tone('#e0b060')); }
  if (key === 'ironPeak') { const y = 30; if (up) { box(g, 158, y - 11, 3.4, 12, tone('#8a5a44')); box(g, 160.4, y - 11, 1, 12, tone('#c98a6a')); } oval(g, 159.7, up ? y - 11 : y, 1.7, up ? 1 : 1.7, tone('#d09a78')); }
}

/** The ground a district stands on, its buildings and landmarks. */
function district(g, key, mode, turf) {
  const D = CITY[key], L = LOOK[key], dark = !!D.locked, tone = dark ? lockTone : (c) => c;
  fill(g, D.pts, tone(L.road));
  g.save(); trace(g, D.pts); g.clip();
  if (!dark) { const [x, y] = D.plate; glow(g, x, y, 75, turf, 0.28); }
  fill(g, D.pts, rgba(tone(L.ground), 0.6)); g.restore();
  landmarkUnder(g, key, mode, dark);
  const tower = key === 'heights' ? 97 : key === 'basin' ? 143 : key === 'oldTown' ? 208 : 900; let done = key !== 'heights' && key !== 'basin' && key !== 'oldTown';
  for (const b of PLANS[key]) {
    const y = Math.max(...b.q.map((p) => p[1]));
    if (key === 'heights' && b.q.some(([x, yy]) => x > 266 && x < 293 && yy > 77 && yy < 101)) continue;
    if (!done && y > tower) { landmarkOver(g, key, mode, dark); done = true; }
    building(g, key, b, mode, dark);
  }
  if (!done || !['heights', 'basin', 'oldTown'].includes(key)) landmarkOver(g, key, mode, dark);
}

function sea(g, mode) {
  const neon = mode === 'grid'; box(g, WORLD.x, WORLD.y, WORLD.w, WORLD.h, neon ? '#070a10' : '#0c1626');
  const lands = [...KEYS.map((k) => CITY[k].pts), ...EDGE_LAND]; g.lineJoin = 'round';
  const rings = neon ? [[26, '#0a1119'], [16, '#0c161f'], [7, '#10202a']] : [[30, '#0f1c2f'], [18, '#13253a'], [8, '#1a3448']];
  for (const [w, c] of rings) for (const P of lands) { trace(g, P); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  if (neon) return;
  const r = rngOf(5); for (let i = 0; i < 420; i++) { const x = WORLD.x + r() * WORLD.w, y = WORLD.y + r() * WORLD.h; line(g, [[x, y], [x + 3 + r() * 7, y]], rgba(r() < 0.2 ? '#ffb45e' : '#4a8aa8', 0.1 + r() * 0.16), 0.5); }
}
function boats(g) {
  const ship = (x, y, w, h, c, cargo) => { fill(g, [[x - 3, y + 3], [x + w - 2, y + 3], [x + w - 5, y + h + 2], [x - 3, y + h + 2]], rgba('#050812', 0.6)); fill(g, [[x, y], [x + w - 5, y], [x + w, y + h / 2], [x + w - 5, y + h], [x, y + h]], c); box(g, x, y, w - 5, 0.6, '#8fb0c0'); if (cargo) for (let i = 0; i < (w - 14) / 5; i++) for (let j = 0; j < 2; j++) box(g, x + 7 + i * 5, y + 1.2 + j * (h - 2.4) / 2, 4.5, (h - 3) / 2, LOOK.docks.roofs[(i * 3 + j * 2) % 6]); box(g, x + 1.5, y + 1.2, 4, h - 2.4, '#d8dce4'); };
  ship(54, 299, 36, 10, '#3a4456', true); ship(114, 303, 34, 9, '#5a3440', true); ship(-90, 268, 60, 14, '#3a4456', true); ship(410, 280, 54, 13, '#5a3440', true);
  for (const [x, y] of [[118, 256], [285, 262], [320, 292], [30, 262], [-140, 180], [430, 170], [40, 60], [470, 90]]) { line(g, [[x - 14, y + 1.5], [x, y + 1.5]], rgba('#9fd0e0', 0.3), 1.4); fill(g, [[x, y], [x + 7, y], [x + 9.5, y + 1.6], [x + 7, y + 3.2], [x, y + 3.2]], '#c9a45e'); box(g, x + 1.5, y + 0.7, 3.6, 1.8, '#fff0c0'); }
}
const RAIL = [[268, 206], [214, 262], [186, 285], [150, 330]];
function rail(g, mode) {
  if (mode === 'top') line(g, RAIL.map(([x, y]) => [x - 4, y + 3]), rgba('#050812', 0.55), 3);
  const P = mode === 'tilt' ? RAIL.map(([x, y]) => [x, y - 7]) : RAIL;
  if (mode === 'tilt') { line(g, RAIL, rgba('#050812', 0.5), 2.4); for (let i = 0; i < 3; i++) for (const t of [0, 0.33, 0.66]) { const p = lerp(RAIL[i], RAIL[i + 1], t); box(g, p[0] - 0.7, p[1] - 7, 1.4, 7, '#4a5268'); } }
  line(g, P, '#5a6480', 3); line(g, P, '#c9b4ff', 0.8); const a = lerp(P[0], P[1], 0.35), b = lerp(P[0], P[1], 0.62); line(g, [a, b], '#f4f0ff', 2.2); line(g, [a, b], '#ff5a8a', 0.6);
}

/** Street lights only: every street a lit line in the holder's colour, every block dark. */
function gridDistrict(g, key, hot) {
  const D = CITY[key], c = D.locked ? '#4a5468' : D.turf, dim = D.locked ? 0.28 : hot ? 0.95 : 0.62;
  fill(g, D.pts, mix('#0a0d14', c, dim * 0.62));
  g.save(); trace(g, D.pts); g.clip(); if (!D.locked) { for (const [dx, dy] of [[-26, -8], [22, 6], [0, 20]]) glow(g, D.plate[0] + dx, D.plate[1] + dy, 46, mix(c, '#ffffff', 0.35), hot ? 0.55 : 0.26); }
  g.restore();
  // blocks: the lots of the same plan, drawn dark a little larger so only the streets between blocks stay lit
  for (const b of PLANS[key]) { if (key === 'heights' && b.q.some(([x, y]) => x > 266 && x < 293 && y > 77 && y < 101)) continue; fill(g, b.q, '#0b0e16'); trace(g, b.q); g.strokeStyle = '#0b0e16'; g.lineWidth = key === 'docks' || LOOK[key].cut[0] > 1 ? 1.5 : 0.8; g.stroke(); }
  if (!D.locked) for (const b of PLANS[key]) { const m = lerp(b.q[0], b.q[2], 0.5); if (b.k > 0.55) box(g, m[0] - 0.5, m[1] - 0.5, 1, 1, rgba(b.k > 0.85 ? '#ffffff' : b.win, hot ? 0.95 : 0.6)); if (b.k < 0.12) box(g, m[0] - 1.8, m[1] + 0.8, 3.4, 0.8, b.win); if (hot) { trace(g, b.q); g.strokeStyle = rgba(c, 0.5); g.lineWidth = 0.35; g.stroke(); } }
  const w = mix(c, '#ffffff', 0.55);
  if (key === 'basin') { const T = TRACK; oval(g, T.x, T.y, T.rx + 1, T.ry + 1, '#0b0e16'); glow(g, T.x, T.y, 50, c, 0.45); oval(g, T.x, T.y, T.rx, T.ry, w, 1.4); oval(g, T.x, T.y, T.rx - 6, T.ry - 6, c, 0.8); }
  if (key === 'nightMarket') { for (const x of [200, 240, 280]) glow(g, x, 197 + (x - 240) * 0.1, 20, '#ff7ab0', 0.6); line(g, [[180, 191], [302, 203]], '#ffc4dc', 2.2); }
  if (key === 'heights') { glow(g, 280, 90, 26, c, 0.6); for (const r of [10, 7, 3]) line(g, [[280, 90 - r], [280 + r, 90], [280, 90 + r], [280 - r, 90], [280, 90 - r]], w, 0.8); }
  if (key === 'oldTown') { glow(g, 70, 204, 18, '#ff5a4a', 0.7); line(g, [[62, 207], [70, 198], [78, 207], [62, 207]], '#ffb0a0', 1); }
  if (key === 'docks') { for (const x of [43, 102, 159]) { glow(g, x, 312, 16, c, 0.5); line(g, [[x, 296], [x, 326]], w, 1.2); line(g, [[x - 6, 316], [x + 6, 316]], w, 1.2); } }
  if (key === 'amberReach') { oval(g, ROTUNDA.x, ROTUNDA.y, 9, 9, '#8a93a6', 0.9); oval(g, ROTUNDA.x, ROTUNDA.y, 4, 4, '#8a93a6', 0.7); }
  if (key === 'ironPeak') for (const s of [0.75, 0.5, 0.25]) { trace(g, D.pts.map(([x, y]) => [182 + (x - 182) * s, 46 + (y - 46) * s])); g.strokeStyle = rgba('#8a93a6', 0.35); g.lineWidth = 0.5; g.stroke(); }
  trace(g, D.pts); g.strokeStyle = D.locked ? '#39414f' : c; g.lineWidth = hot ? 1.8 : 1; g.stroke();
}

/** Paint the whole city, or (only) one district by itself, on a canvas covering WORLD at `scale` px a unit. */
function paint(canvas, mode, only, scale = 4) {
  canvas.width = WORLD.w * scale; canvas.height = WORLD.h * scale;
  const g = canvas.getContext('2d'); g.setTransform(scale, 0, 0, scale, -WORLD.x * scale, -WORLD.y * scale); g.lineJoin = 'round';
  if (only) {
    const D = CITY[only];
    if (mode === 'grid') return gridDistrict(g, only, true);
    if (mode === 'tilt') { fill(g, D.pts.map(([x, y]) => [x, y + 8]), '#05070d'); for (let i = 0; i < D.pts.length; i++) { const a = D.pts[i], b = D.pts[(i + 1) % D.pts.length]; if (a[0] > b[0]) fill(g, [a, b, [b[0], b[1] + 8], [a[0], a[1] + 8]], mix(D.turf, '#121830', 0.55)); } }
    district(g, only, mode, D.turf); if (mode === 'tilt') return; trace(g, D.pts); g.strokeStyle = D.turf; g.lineWidth = 1.4; g.stroke(); return;
  }
  sea(g, mode);
  for (const [i, P] of EDGE_LAND.entries()) { fill(g, P, mode === 'grid' ? '#0c1018' : LOOK.main.ground); if (mode !== 'grid') for (const b of MAIN[i] ?? []) building(g, 'main', b, mode, true); else for (const b of MAIN[i] ?? []) { trace(g, b.q); g.strokeStyle = '#1a212d'; g.lineWidth = 0.5; g.stroke(); } }
  if (mode === 'grid') { for (const k of KEYS) gridDistrict(g, k, false); line(g, RAIL, rgba('#c9b4ff', 0.9), 1); line(g, RAIL, rgba('#c9b4ff', 0.18), 5); return; }
  // the sea wall, then the districts north to south so towers overlap what is behind them
  for (const k of KEYS) { const P = CITY[k].pts; if (mode === 'tilt') fill(g, P.map(([x, y]) => [x, y + 4]), '#262d3c'); trace(g, P); g.strokeStyle = '#3a4456'; g.lineWidth = 2.6; g.stroke(); }
  boats(g);
  for (const k of KEYS) district(g, k, mode, CITY[k].turf);
  for (const k of KEYS) { trace(g, CITY[k].pts); g.strokeStyle = CITY[k].locked ? rgba('#8a93a6', 0.35) : rgba(CITY[k].turf, mode === 'tilt' ? 0.55 : 0.75); g.lineWidth = 0.9; if (mode === 'tilt' && !CITY[k].locked) g.globalAlpha = 0.8; g.stroke(); g.globalAlpha = 1; }
  rail(g, mode);
}
