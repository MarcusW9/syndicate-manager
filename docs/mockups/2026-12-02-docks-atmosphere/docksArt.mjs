// The Docks, atmosphere pass (mockup, 2026-12-02; the owner: 3am in harbour fog, Pier 12 Gantry Gate, 2:1 like the
// others). Built by the Basin's recipe (src/ui/basinArt.js): flat planes under a warm haze, warm against cold, depth in
// rows, one scale, the wet ground mirroring the lights only. Drawn on 720 x 360. Seeded, a pure string, no DOM.
//
// Left: the harbour, with the island across it in haze (Iron Peak on top, Glass Heights' cyan on the ridge, the Basin's
// floodlit glow in its bowl, Old Town and the Night Market's neon down at the water). Middle: the ship-to-shore cranes
// on the pier, booms out over the water, a box mid-lift over an unmarked lighter. Right: the container stacks (AHX 409
// in the front row) and Pier 12 Gantry Gate, AHL's sign on the beam and Red Lantern lanterns under it, a truck at the
// barrier. In front: the wet apron. One of yours by the stacks.
import { mix } from '../../../src/ui/art.js';

const W = 720; const H = 360;
const SHADOW = '#1b2340';
const RED = '#ff3d5f'; const SODIUM = '#f2b544'; const CYAN = '#3de8d8'; const VIOLET = '#b48cff'; const WHITE = '#e9f9ff';
const PINK = '#ff5fae'; const LIGHT = '#ff9a3d'; const FLOOD = '#ffd9a0'; const HAZE = '#6a3a2a'; const GREEN = '#5dff9b';
const FOG = '#b0704a';

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

// The geometry. The far shore meets the water at SHORE. We stand on the apron, whose edge is APRON; the pier runs back
// from the apron's corner (PX0, APRON) to the haze (PX1, PY1), the cranes along its edge, the water to its left.
const SHORE = 204; const APRON = 300; const PX0 = 332; const PX1 = 296; const PY1 = 214;
const pierX = (y) => PX0 + (PX1 - PX0) * (APRON - y) / (APRON - PY1); // the pier's edge at height y

const cache = {};
/** The Docks at 3am (720 x 360), the same every time. */
export function docksScene() {
  if (cache.svg) return cache.svg;
  const r = seeded(409);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.4, l = RED) => mix(c, l, t);
  const dk = (c, t = 0.42) => mix(c, SHADOW, t);
  const p = 'dka';
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06070a" /><stop offset="0.55" stop-color="#160f10" /><stop offset="1" stop-color="#0a0809" /></linearGradient>
    <radialGradient id="${p}-red" cx="1.02" cy="0.6" r="0.8"><stop offset="0" stop-color="${RED}" stop-opacity="0.3" /><stop offset="0.5" stop-color="${RED}" stop-opacity="0.07" /><stop offset="1" stop-color="${RED}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1210" /><stop offset="0.3" stop-color="#0c0a0b" /><stop offset="1" stop-color="#060708" /></linearGradient>
    <linearGradient id="${p}-deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1514" /><stop offset="1" stop-color="#121011" /></linearGradient>
    <linearGradient id="${p}-apron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1817" /><stop offset="1" stop-color="#0d0c0d" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.85" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-mw" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${SHORE}" width="${W}" height="${APRON - SHORE}" fill="url(#${p}-fade)" /></mask>
    <mask id="${p}-ma" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${APRON}" width="${W}" height="${H - APRON}" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FLOOD}" stop-opacity="0.3" /><stop offset="0.7" stop-color="${FLOOD}" stop-opacity="0.08" /><stop offset="1" stop-color="${FLOOD}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FLOOD}" stop-opacity="0.22" /><stop offset="1" stop-color="${FLOOD}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-head" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc" stop-opacity="0.32" /><stop offset="1" stop-color="#fff4dc" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.5" /><stop offset="0.5" stop-color="#000" stop-opacity="0.1" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    ${[['c', CYAN], ['r', RED], ['s', SODIUM], ['v', VIOLET], ['w', WHITE], ['a', LIGHT], ['f', FLOOD], ['p', PINK], ['g', GREEN]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.32" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.09" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="409" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.7" /></radialGradient>
  </defs>`;
  let extraDefs = '';
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`; const haze = `filter="url(#${p}-haze)"`; const soft = `filter="url(#${p}-soft)"`;
  const spill = (c) => `url(#${p}-sp${{ [CYAN]: 'c', [RED]: 'r', [SODIUM]: 's', [VIOLET]: 'v', [LIGHT]: 'a', [FLOOD]: 'f', [PINK]: 'p', [GREEN]: 'g' }[c] ?? 'w'})`;
  const neon = (x, y, text, c, size, extra = '') => `<text x="${f(x)}" y="${f(y)}" class="da-neon" fill="${mix(c, '#ffffff', 0.3)}" font-size="${size}" text-anchor="middle" ${glow} ${extra}>${text}</text>`;
  const stencil = (x, y, text, c, size, anchor = 'middle', extra = '') => `<text x="${f(x)}" y="${f(y)}" fill="${c}" text-anchor="${anchor}" font-size="${size}" letter-spacing="0.6" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${extra}>${text}</text>`;
  const fogBand = (y, h, op, x0 = 0, w = W) => `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="${FOG}" opacity="${op}" ${haze} />`;
  const mirror = []; // lights for the water and the apron to mirror: [x, y, colour, width, strength]

  // --- the sky: low cloud lit from below, amber over the yard, red from the right ---------------------
  s += rect(0, 0, W, H, `url(#${p}-sky)`);
  for (const [cx0, cy0, rx, ry] of [[120, 20, 230, 24], [420, 10, 260, 22], [650, 30, 200, 24], [300, 46, 170, 12]]) s += `<ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="#1a1112" opacity="0.9" ${haze} /><ellipse cx="${cx0 + 10}" cy="${cy0 + ry * 0.75}" rx="${rx * 0.8}" ry="${ry * 0.35}" fill="${LIGHT}" opacity="0.16" ${haze} />`;
  s += `<ellipse cx="470" cy="210" rx="380" ry="120" fill="${LIGHT}" opacity="0.26" ${haze} /><ellipse cx="660" cy="190" rx="200" ry="110" fill="${RED}" opacity="0.16" ${haze} />`;
  s += rect(0, 0, W, H, `url(#${p}-red)`);

  // --- the island across the harbour: Iron Peak, Glass Heights on the ridge, the Basin's glow, Old Town -------
  { const hill = mix('#0b0a0d', HAZE, 0.34);
    s += `<path d="M-10 ${SHORE}L-10 150C30 140 60 118 110 100C150 86 180 60 214 52C236 48 250 50 268 60C300 78 330 100 372 118C410 134 450 150 500 166L540 ${SHORE}Z" fill="${hill}" />`;
    s += `<path d="M214 52C236 48 250 50 268 60C300 78 330 100 372 118C410 134 450 150 500 166L540 ${SHORE}L470 ${SHORE}C430 160 380 130 330 104C300 86 270 66 244 56Z" fill="${mix(hill, LIGHT, 0.08)}" />`;
    // Iron Peak's summit: the boards' villas and a lit tower, a few warm lights down the flank
    s += rect(224, 36, 6, 18, hill) + rect(229, 36, 1, 18, mix(hill, CYAN, 0.4)) + `<circle cx="227" cy="35" r="0.9" fill="${RED}" ${bloom} />`;
    for (let i = 0; i < 14; i++) { const x = 170 + r() * 150; const y = 62 + Math.abs(x - 230) * 0.5 + r() * 16; s += rect(x, y, 1.2, 1, '#ffd9a0', `opacity="${(0.3 + r() * 0.4).toFixed(2)}"`); }
    s += fogBand(70, 40, 0.18, 0, 560);
    // Glass Heights on the ridge: cold cyan towers, Veridian-Apex's mark on the tallest
    { let o = ''; let x = 156; const col = mix('#0b1518', HAZE, 0.3);
      while (x < 336) { const w = 6 + r() * 11; const h = 26 + r() * 34 * (1 - Math.abs(x - 236) / 160); const y = 140 - h;
        o += rect(x, y, w, 150 - y, col) + rect(x + w - 0.8, y, 0.8, 150 - y, mix(col, CYAN, 0.4));
        if (r() < 0.3) o += poly([[x, y], [x + w, y], [x + w, y - w * 0.6]], col);
        let win = ''; for (let wy = y + 3; wy < 146; wy += 3) for (let wx = x + 1.4; wx < x + w - 1.4; wx += 2.4) if (r() < 0.12) win += `M${f(wx)} ${f(wy)}h1v1h-1Z`;
        o += `<path d="${win}" fill="${CYAN}" opacity="0.45" />`;
        x += w + r() * 2.5; }
      const vx = 228; o += rect(vx, 86, 16, 64, mix('#0a1317', HAZE, 0.22)) + poly([[vx, 86], [vx + 4, 81], [vx + 12, 81], [vx + 16, 86]], mix('#0a1317', HAZE, 0.22)) + `<path d="M${vx + 4} 92L${vx + 8} 97L${vx + 12} 92" stroke="${CYAN}" stroke-width="0.9" fill="none" ${glow} />`;
      s += o + `<ellipse cx="236" cy="110" rx="130" ry="40" fill="${CYAN}" opacity="0.07" ${haze} />`;
      mirror.push([236, SHORE, CYAN, 90, 0.08]); }
    s += fogBand(128, 36, 0.22, 0, 600);
    // the Basin's bowl below the ridge, its floodlights glowing up into the haze
    s += `<ellipse cx="112" cy="160" rx="58" ry="26" fill="${LIGHT}" opacity="0.3" ${haze} /><ellipse cx="112" cy="164" rx="30" ry="10" fill="${FLOOD}" opacity="0.3" ${haze} />`;
    for (const mx of [84, 104, 122, 140]) s += rect(mx - 0.3, 144, 0.6, 22, mix(hill, LIGHT, 0.3)) + rect(mx - 2.4, 143, 4.8, 1.4, FLOOD, `opacity="0.9" ${glow}`);
    mirror.push([112, SHORE, LIGHT, 50, 0.16]);
    // Old Town and the Night Market down to the water: low cramped blocks, warm windows, neon at the waterline
    let o = ''; let x = -6; const col = mix('#0b0a0c', HAZE, 0.3);
    while (x < 520) { const w = 8 + r() * 14; const h = 10 + r() * 22 + (x < 120 ? 8 : 0); const y = SHORE - h;
      o += rect(x, y, w, h, col) + rect(x + w - 0.8, y, 0.8, h, mix(col, LIGHT, 0.3));
      if (r() < 0.25) o += rect(x + w * 0.3, y - 3, 3, 3, col);
      let warm = ''; for (let wy = y + 2.5; wy < SHORE - 2; wy += 2.8) for (let wx = x + 1.2; wx < x + w - 1.2; wx += 2.2) if (r() < 0.14) warm += `M${f(wx)} ${f(wy)}h0.9v0.9h-0.9Z`;
      o += `<path d="${warm}" fill="#ffd9a0" opacity="0.5" />`;
      x += w + 0.3 + r() * 1.5; }
    s += o;
    // the neon: vertical signs and a horizontal one at the waterline, small with distance
    for (const [nx, ny, txt, c] of [[22, 168, '酒家', PINK], [70, 174, '押', RED], [104, 166, '夜市', CYAN], [150, 176, '麻雀', VIOLET], [262, 172, '藥房', GREEN], [318, 178, '金行', SODIUM], [446, 176, '茶', PINK]]) {
      const n = [...txt].length; const sh = n * 6 + 3;
      o = `<ellipse cx="${nx + 3}" cy="${f(ny + sh / 2)}" rx="9" ry="${f(sh * 0.8)}" fill="${spill(c)}" />` + rect(nx, ny, 6, sh, '#0c0a0c') + `<rect x="${nx + 0.4}" y="${ny + 0.4}" width="5.2" height="${sh - 0.8}" fill="none" stroke="${c}" stroke-width="0.5" ${glow} />`;
      [...txt].forEach((ch, i) => { o += `<text x="${nx + 3}" y="${f(ny + 6.4 + i * 6)}" class="da-neon" fill="${mix(c, '#ffffff', 0.3)}" font-size="5" text-anchor="middle">${ch}</text>`; });
      s += o; mirror.push([nx + 3, SHORE, c, 4, 0.5]);
    }
    s += `<ellipse cx="210" cy="194" rx="34" ry="8" fill="${spill(PINK)}" />` + rect(188, 186, 44, 9, '#0c0a0c') + `<rect x="188.4" y="186.4" width="43.2" height="8.2" fill="none" stroke="${PINK}" stroke-width="0.5" ${glow} />` + `<text x="210" y="193.4" class="da-neon" fill="${mix(PINK, '#fff', 0.3)}" font-size="6" text-anchor="middle">夜市 · 渡輪</text>`;
    mirror.push([210, SHORE, PINK, 30, 0.35]);
    // the ferry pier lights along the island's waterline
    let pl = ''; for (let lx = 4; lx < 540; lx += 9 + r() * 8) { pl += `M${f(lx)} ${SHORE - 1.4}h1.2v1h-1.2Z`; if (r() < 0.35) mirror.push([lx, SHORE, SODIUM, 2, 0.3]); }
    s += `<path d="${pl}" fill="#ffd9a0" opacity="0.8" ${glow} />`;
  }
  // the mainland behind the yard, right: old gantry cranes in a line into the fog, their red lights, a dark warehouse roof
  { let o = ''; for (const [gx, gh, k] of [[520, 74, 0.5], [578, 66, 0.44], [630, 58, 0.38], [672, 52, 0.34], [706, 48, 0.3]]) {
      const col = mix('#120d0e', HAZE, 0.4); const base = SHORE + 4; const top = base - gh;
      o += rect(gx, top, 2 * k + 1, gh, col) + rect(gx + 26 * k, top, 2 * k + 1, gh, col) + rect(gx - 70 * k, top - 4, 120 * k, 3 * k + 1, col) + `<path d="M${gx + 1} ${top - 4}L${f(gx + 12 * k)} ${f(top - 22 * k)}L${f(gx + 26 * k)} ${top - 4}" stroke="${col}" stroke-width="1" fill="none" />`;
      o += `<circle cx="${f(gx + 12 * k)}" cy="${f(top - 22 * k)}" r="0.9" fill="${RED}" ${bloom} /><circle cx="${f(gx - 70 * k)}" cy="${top - 3}" r="0.7" fill="${RED}" ${glow} />`; }
    s += o + rect(470, SHORE - 14, 260, 18, mix('#100c0d', HAZE, 0.3)) + rect(470, SHORE - 14, 260, 1, mix('#100c0d', RED, 0.3)); }
  s += fogBand(SHORE - 18, 30, 0.32) + `<rect x="0" y="${SHORE - 8}" width="${W}" height="14" fill="${LIGHT}" opacity="0.12" ${haze} />`;

  // --- the harbour: dark water, the far lights mirrored as long broken streaks ------------------------
  s += rect(0, SHORE, W, APRON - SHORE, `url(#${p}-water)`);
  const waterStart = s.length;

  // --- the cranes on the pier: legs, the boom out over the water, the apex, the cab, work lights, neon ------
  // Scale: a docker on the pier by the near crane is about 11 px; the near crane's legs stand about 190 px.
  const crane = ({ xs, xl, base, top, boom, tip, back, apex, k, neon: nc, haze: hz, cabAt, lift }) => {
    const steel = mix('#2a2426', FOG, hz); const sh = dk(steel, 0.3); const rim = lt(steel, 0.45);
    let o = '';
    // the far legs (the crane's other side), darker and nudged right
    for (const lx of [xs, xl]) o += rect(lx + 7 * k, top, 5 * k, base - top, dk(steel, 0.55));
    // the front legs, the portal beam, a mid girder, X bracing in the upper bay
    for (const lx of [xs, xl]) o += rect(lx, top, 7 * k, base - top, sh) + rect(lx + 5.4 * k, top, 1.6 * k, base - top, rim);
    for (const lx of [xs, xl]) o += rect(lx - 3 * k, base - 4 * k, 13 * k, 4 * k, dk(steel, 0.5)) + rect(lx - 3 * k, base - 4 * k, 13 * k, 0.8 * k, rim) + `<circle cx="${f(lx + 3.5 * k)}" cy="${f(base - 5 * k)}" r="${f(0.8 * k)}" fill="${SODIUM}" ${glow} />`;
    o += rect(xs - 2 * k, top - 2 * k, xl - xs + 9 * k, 8 * k, sh) + rect(xs - 2 * k, top - 2 * k, xl - xs + 9 * k, 1.2 * k, rim);
    const mid = top + (base - top) * 0.52;
    o += rect(xs, mid, xl - xs + 5 * k, 4 * k, sh) + rect(xs, mid, xl - xs + 5 * k, 0.9 * k, rim);
    o += `<path d="M${f(xs + 4 * k)} ${f(top + 6 * k)}L${f(xl)} ${f(mid)}M${f(xl)} ${f(top + 6 * k)}L${f(xs + 4 * k)} ${f(mid)}" stroke="${sh}" stroke-width="${f(1.8 * k)}" />`;
    // the boom: a truss girder from the tip over the water to the back reach, its top edge catching the light
    const bh = 8 * k;
    o += rect(tip, boom, back - tip, bh, sh) + rect(tip, boom, back - tip, 1.2 * k, rim);
    let truss = ''; for (let tx = tip; tx < back - 8 * k; tx += 8 * k) truss += `M${f(tx)} ${f(boom + bh)}L${f(tx + 4 * k)} ${f(boom + 1.4 * k)}L${f(tx + 8 * k)} ${f(boom + bh)}`;
    o += `<path d="${truss}" stroke="${dk(steel, 0.65)}" stroke-width="${f(0.9 * k)}" fill="none" />`;
    // the machinery house on the back reach, AHL's name on it
    o += rect(back - 46 * k, boom - 14 * k, 40 * k, 14 * k, sh) + rect(back - 46 * k, boom - 14 * k, 40 * k, 1 * k, rim) + rect(back - 9 * k, boom - 14 * k, 3 * k, 14 * k, rim);
    o += stencil(back - 26 * k, boom - 4.4 * k, 'AHL', mix(SODIUM, '#ffffff', 0.2), 7 * k, 'middle', `opacity="0.85" ${glow}`);
    // the A-frame apex and its stays: forestays to the tip and the middle of the boom, a backstay to the back
    o += `<path d="M${f(xs + 2 * k)} ${f(boom)}L${f(apex[0])} ${f(apex[1])}L${f(xl + 3 * k)} ${f(boom)}" stroke="${sh}" stroke-width="${f(3.4 * k)}" fill="none" stroke-linejoin="round" />`;
    o += `<path d="M${f(apex[0] + 1)} ${f(apex[1] + 1)}L${f(xl + 4 * k)} ${f(boom)}" stroke="${rim}" stroke-width="${f(0.9 * k)}" />`;
    o += `<path d="M${f(apex[0])} ${f(apex[1])}L${f(tip + 4)} ${f(boom)}M${f(apex[0])} ${f(apex[1])}L${f((tip + xs) / 2)} ${f(boom)}M${f(apex[0])} ${f(apex[1])}L${f(back - 4)} ${f(boom)}" stroke="${mix(steel, '#8a7a70', 0.3)}" stroke-width="${f(0.6 * k)}" />`;
    // warning lights: the apex and the tip
    o += `<circle cx="${f(apex[0])}" cy="${f(apex[1] - 2 * k)}" r="${f(1.6 * k)}" fill="${RED}" ${bloom} /><circle cx="${f(tip + 2)}" cy="${f(boom + 1)}" r="${f(1.3 * k)}" fill="${RED}" ${bloom} />`;
    // the neon strip under the boom and up the seaside leg (glow as a wide faint stroke: no filter on a straight line)
    o += `<path d="M${f(tip + 3)} ${f(boom + bh + 0.6)}H${f(back - 6)}M${f(xs + 0.6 * k)} ${f(boom + bh)}V${f(base - 4)}" stroke="${nc}" stroke-width="${f(3.4 * k)}" opacity="0.16" fill="none" /><path d="M${f(tip + 3)} ${f(boom + bh + 0.6)}H${f(back - 6)}M${f(xs + 0.6 * k)} ${f(boom + bh)}V${f(base - 4)}" stroke="${mix(nc, '#ffffff', 0.35)}" stroke-width="${f(0.8 * k)}" fill="none" />`;
    // work lights under the boom: cones down through the fog
    for (const wx of [tip + (xs - tip) * 0.2, tip + (xs - tip) * 0.55, xs + 10 * k]) {
      o += `<path d="M${f(wx - 2 * k)} ${f(boom + bh)}L${f(wx - 26 * k)} ${f(base + 10)}L${f(wx + 26 * k)} ${f(base + 10)}L${f(wx + 2 * k)} ${f(boom + bh)}Z" fill="url(#${p}-beam)" opacity="${f(0.9 - hz)}" />`;
      o += rect(wx - 2.4 * k, boom + bh, 4.8 * k, 1.6 * k, FLOOD, `${bloom}`);
      mirror.push([wx, 0, FLOOD, 6 * k, 0.25]);
    }
    // the trolley, the cab with its warm window, cables to the spreader and the box
    const cx = cabAt;
    o += rect(cx - 9 * k, boom + bh, 18 * k, 4 * k, sh) + rect(cx - 7 * k, boom + bh + 4 * k, 12 * k, 9 * k, steel) + rect(cx + 3 * k, boom + bh + 4 * k, 2 * k, 9 * k, rim);
    o += rect(cx - 6 * k, boom + bh + 9 * k, 9 * k, 3.6 * k, '#ffd9a0', `opacity="0.85" ${glow}`) + `<ellipse cx="${f(cx)}" cy="${f(boom + bh + 10 * k)}" rx="${f(16 * k)}" ry="${f(10 * k)}" fill="${spill(SODIUM)}" />`;
    if (lift) { const [ly, lw, lh, lc] = lift;
      o += `<path d="M${f(cx - 5 * k)} ${f(boom + bh + 13 * k)}L${f(cx - lw / 2 + 4)} ${f(ly - 3)}M${f(cx + 5 * k)} ${f(boom + bh + 13 * k)}L${f(cx + lw / 2 - 4)} ${f(ly - 3)}" stroke="#b8a08a" stroke-width="${f(0.7 * k)}" opacity="0.75" />`;
      o += rect(cx - lw / 2 - 1, ly - 3, lw + 2, 3, '#2a2426') + rect(cx - lw / 2 - 1, ly - 3, lw + 2, 0.7, rim) + `<circle cx="${f(cx + lw / 2)}" cy="${f(ly - 1.5)}" r="0.8" fill="${SODIUM}" ${glow} />`;
      o += box(cx - lw / 2, ly, lw, lh, lc); }
    return o;
  };

  // A container side-on: corrugated face (one path), the door end on the right catching the red, the top rail.
  function box(x, y, w, h, colour, label = '', hz = 0) {
    const c = mix(colour, '#2a1e1e', hz); const face = dk(c, 0.18);
    let o = rect(x, y, w, h, face);
    let ribs = ''; const step = Math.max(1.6, h * 0.14); for (let rx = x + step; rx < x + w - h * 0.25; rx += step) ribs += `M${f(rx)} ${f(y + h * 0.08)}V${f(y + h * 0.92)}`;
    o += `<path d="${ribs}" stroke="${dk(c, 0.42)}" stroke-width="${f(Math.max(0.4, h * 0.035))}" />`;
    o += rect(x, y, w, h * 0.06, mix(face, '#ffd9a0', 0.15)) + rect(x + w - h * 0.24, y, h * 0.24, h, lt(c, 0.45)) + rect(x, y + h - h * 0.06, w, h * 0.06, dk(c, 0.6));
    if (label) o += stencil(x + h * 0.3, y + h * 0.62, label, '#e9e2cf', h * 0.32, 'start', 'opacity="0.85"');
    return o;
  }

  s += fogBand(196, 30, 0.22, 0, 520);
  // the far crane
  s += fogBand(216, 36, 0.2, 0, 560);

  // --- the water's surface: the far lights as long broken streaks, ripples, a launch's wake ---------------
  { let o = '';
    for (const [mx, , c, mw, str] of mirror.filter((m) => m[1] === SHORE)) {
      const len = 30 + mw * 0.8 + r() * 30;
      for (let dy = 2; dy < len && SHORE + dy < APRON - 4; dy += 2 + r() * 3) { const w = mw * (0.5 + r() * 0.9) * (1 + dy / 80); o += rect(mx - w / 2 + (r() - 0.5) * 3, SHORE + dy, w, 0.7 + r() * 0.5, c, `opacity="${(str * 1.6 * (1 - dy / len)).toFixed(2)}"`); }
    }
    s += `<g mask="url(#${p}-mw)">${o}</g>`;
    let rip = ''; for (let i = 0; i < 70; i++) { const y = SHORE + 6 + r() * (APRON - SHORE - 8); const x = r() * W; rip += `M${f(x)} ${f(y)}h${f(6 + r() * 30 * (y - SHORE) / 60)}`; }
    s += `<path d="${rip}" stroke="#d8a070" stroke-width="0.5" opacity="0.12" />`;
  }
  // the Wet Sleeve's launch idling off the pier, its blue light turning, a wake behind it
  { const lx = 96; const ly = 256;
    s += `<path d="M${lx + 30} ${ly + 2}Q${lx + 70} ${ly + 5} ${lx + 120} ${ly + 3}" stroke="#d8c0a0" stroke-width="0.8" fill="none" opacity="0.18" />`;
    s += poly([[lx - 2, ly - 3], [lx + 30, ly - 3], [lx + 27, ly + 2], [lx + 3, ly + 2]], '#141214') + rect(lx + 10, ly - 9, 13, 6, '#1c1a1e') + rect(lx + 21, ly - 9, 2, 6, lt('#1c1a1e', 0.4)) + rect(lx + 12, ly - 8, 7, 2, '#8fd4ff', 'opacity="0.6"');
    s += stencil(lx + 6, ly + 0.6, 'POLICE 4', '#e9f2ff', 2.6, 'start', 'opacity="0.7"');
    s += `<ellipse cx="${lx + 16}" cy="${ly - 10}" rx="24" ry="12" fill="url(#${p}-spw)" /><circle cx="${lx + 16}" cy="${ly - 10.5}" r="1.3" fill="#5aa0ff" ${bloom} /><circle cx="${lx + 16}" cy="${ly - 10.5}" r="9" fill="#5aa0ff" opacity="0.12" />`;
    s += rect(lx + 13, ly + 3, 6, 18, '#5aa0ff', `opacity="0.16" ${soft}`) + rect(lx, ly + 3, 30, 1, '#ffd9a0', 'opacity="0.15"'); }

  // --- the pier: its deck running back into the fog, the edge lit, the near crane on it ------------------
  s += `<path d="M${PX0} ${APRON}L${pierX(PY1)} ${PY1}L${W} ${PY1}L${W} ${APRON}Z" fill="url(#${p}-deck)" />` + `<path d="M${PX0} ${APRON}L${pierX(PY1)} ${PY1}L${pierX(PY1) - 1} ${PY1 + 2}L${PX0 - 4} ${APRON + 6}Z" fill="#0e0b0c" />`;
  { let fen = ''; for (let t = 0.04; t < 0.95; t += 0.09) { const y = APRON - t * (APRON - PY1); const x = pierX(y); const k = 1 - t * 0.75; fen += rect(x - 3 * k, y + 0.5, 2 * k, 4 * k, '#060506'); } s += fen; }
  s += `<path d="M${PX0} ${APRON}L${pierX(PY1)} ${PY1}" stroke="${mix('#3a2a24', LIGHT, 0.55)}" stroke-width="1.2" />`;
  { let bol = ''; for (let t = 0.1; t < 1; t += 0.14) { const y = APRON - t * (APRON - PY1); const x = pierX(y); const k = 1 - t * 0.7; bol += rect(x + 2 * k, y - 4 * k, 3 * k, 4 * k, '#2a2224'); } s += bol; }
  s += fogBand(204, 40, 0.14, 300, 420);
  s += crane({ xs: 312, xl: 350, base: 240, top: 156, boom: 150, tip: 110, back: 396, apex: [330, 122], k: 0.6, neon: PINK, haze: 0.3, cabAt: 160 });

  // the lighter under the near crane, moored along the pier so we see it from astern: a low black hull sitting in the
  // water, boxes end-on on its deck (doors to us), one lamp on the stern rail, no name
  { const cx = 230; const wl = 286; // its middle, its waterline
    s += `<ellipse cx="${cx}" cy="${wl + 1}" rx="52" ry="3" fill="#000" opacity="0.6" />`;
    s += poly([[cx - 46, wl - 14], [cx + 46, wl - 14], [cx + 40, wl], [cx - 40, wl]], '#141113') + poly([[cx + 34, wl - 14], [cx + 46, wl - 14], [cx + 40, wl], [cx + 30, wl]], lt('#141113', 0.3));
    s += rect(cx - 46, wl - 15, 92, 1.4, lt('#2a2426', 0.5)) + rect(cx - 40, wl - 6, 80, 1, '#2a2426');
    const end = (x, y, c) => { const e = mix(c, '#2a1e1e', 0.1); return rect(x, y, 24, 18, dk(e, 0.15)) + `<path d="M${x + 6} ${y + 2}V${y + 16}M${x + 10} ${y + 2}V${y + 16}M${x + 14} ${y + 2}V${y + 16}M${x + 18} ${y + 2}V${y + 16}" stroke="${dk(e, 0.5)}" stroke-width="0.6" />` + rect(x + 21, y, 3, 18, lt(e, 0.4)) + rect(x, y, 24, 1, mix(e, '#ffd9a0', 0.15)); };
    s += end(cx - 38, wl - 33, '#2f5d5a') + end(cx - 12, wl - 33, '#6a2a33') + end(cx + 14, wl - 33, '#4a4f5a') + end(cx - 25, wl - 51, '#3a5a3a');
    s += rect(cx + 40, wl - 22, 1, 8, '#2a2426') + `<circle cx="${cx + 40.5}" cy="${wl - 23}" r="1" fill="#ffd9a0" ${bloom} />`;
    s += rect(cx + 38, wl + 2, 5, 14, '#ffd9a0', `opacity="0.2" ${soft}`) + rect(cx - 40, wl + 1, 80, 0.8, '#d8a070', 'opacity="0.18"'); }

  // the near crane: the biggest thing in the picture, its box mid-lift over the lighter
  s += crane({ xs: 340, xl: 428, base: 294, top: 80, boom: 68, tip: 26, back: 548, apex: [388, 16], k: 1, neon: CYAN, haze: 0, cabAt: 218, lift: [211, 24, 18, '#7a3b2a'] });
  const upEnd = s.length;

  // --- the stacks: three rows in depth, the far ones hazy; AHX 409 at the bottom of the front row ----------
  const COLS = ['#7a3b2a', '#2f5d5a', '#4a4f5a', '#8a5a2a', '#2a4a6a', '#6a2a33', '#3a5a3a'];
  const row = (base, h, len, x0, x1, hz, maxN, label409 = -1) => { let o = ''; let x = x0; let i = 0;
    while (x < x1) { const n = 1 + Math.floor(r() * maxN); let w = r() < 0.3 ? len / 2 : len; if (x + w > x1 + 2) { if (x + len / 2 > x1 + 2) break; w = len / 2; }
      for (let k2 = 0; k2 < n; k2++) o += box(x, base - (k2 + 1) * h, w, h, pick(COLS), i === label409 && k2 === 0 ? 'AHX 409' : '', hz);
      x += w + (r() < 0.25 ? len * 0.4 : 1); i++; }
    return o; };
  s += row(232, 8, 34, 362, 720, 0.5, 4);
  s += fogBand(206, 28, 0.2, 300, 420);
  s += row(254, 11, 48, 452, 720, 0.3, 4);
  // a floodlight mast over the yard: a ring of lamps, a wide cone down through the fog, the rain showing in it
  const MASTS = [[600, 40]];
  let cones = ''; let masts = '';
  for (const [mx, mt] of MASTS) { const k = mx > 500 ? 1 : 0.6;
    cones += `<path d="M${mx - 10 * k} ${mt + 4}L${mx - 120 * k} ${APRON + 10}L${mx + 120 * k} ${APRON + 10}L${mx + 10 * k} ${mt + 4}Z" fill="url(#${p}-cone)" />`;
    masts += rect(mx - 1.2 * k, mt, 2.4 * k, 270 - mt, '#221b1c') + rect(mx + 0.6 * k, mt, 0.6 * k, 270 - mt, lt('#221b1c', 0.5));
    masts += rect(mx - 14 * k, mt - 2, 28 * k, 5 * k, '#14100f'); for (let q = 0; q < 5; q++) masts += rect(mx - 12.6 * k + q * 5.2 * k, mt - 0.8 * k, 4.2 * k, 2.6 * k, FLOOD);
    masts += `<ellipse cx="${mx}" cy="${mt}" rx="${40 * k}" ry="${22 * k}" fill="${spill(FLOOD)}" /><ellipse cx="${mx}" cy="${mt + 1}" rx="${18 * k}" ry="${7 * k}" fill="${FLOOD}" opacity="0.35" ${haze} />` + rect(mx - 26 * k, mt + 0.4, 52 * k, 0.7, FLOOD, `opacity="0.6" ${bloom}`);
    mirror.push([mx, 0, FLOOD, 10 * k, 0.3]); }
  s += cones + masts;

  // the front row of stacks on the apron's edge, AHX 409 at the bottom of the first stack
  s += box(440, APRON - 18, 78, 18, '#8a5a2a', 'AHX 409') + box(440, APRON - 36, 78, 18, '#2a4a6a') + box(452, APRON - 54, 78, 18, '#4a4f5a') + box(520, APRON - 18, 14, 18, '#6a2a33');

  // --- Pier 12 Gantry Gate: the portal over the road out of the yard ---------------------------------
  // AHL's sign on the beam (AHL on paper), the Red Lanterns' lanterns strung under it and their man in the toll booth
  // (the Red Lanterns on the tarmac). Two lanes, lane signals, an OCR scanner arch, a truck at the barrier.
  const GB = 304; // the gate's road level, before the gate is scaled into place
  const GK = 1.36; const GTX = 536 - 588 * GK; const GTY = 310 - GB * GK; // drawn at 1, placed at GK: its left foot at (536, 310)
  const gateStart = s.length; const gateMirror = mirror.length;
  { const gx0 = 588; const gx1 = 712; const gt = 228; const beam = 14;
    // the portal: two lattice columns and the deep beam with the sign
    for (const cx0 of [gx0, gx1 - 6]) { s += rect(cx0, gt, 6, GB - gt, '#221b1c') + rect(cx0 + 4.6, gt, 1.4, GB - gt, lt('#221b1c', 0.5)); let lat = ''; for (let y = gt + beam; y < GB - 6; y += 6) lat += `M${cx0 + 0.5} ${y}L${cx0 + 5.5} ${y + 6}`; s += `<path d="${lat}" stroke="#110d0e" stroke-width="0.6" />`; }
    s += `<ellipse cx="${(gx0 + gx1) / 2}" cy="${gt + 6}" rx="80" ry="22" fill="${spill(SODIUM)}" />`;
    s += rect(gx0 - 4, gt, gx1 - gx0 + 8, beam, '#0d0a0b') + rect(gx0 - 4, gt, gx1 - gx0 + 8, 0.8, lt('#0d0a0b', 0.5));
    s += `<rect x="${gx0 - 3.4}" y="${gt + 0.6}" width="${gx1 - gx0 + 6.8}" height="${beam - 1.2}" fill="none" stroke="${SODIUM}" stroke-width="0.6" opacity="0.9" ${glow} />`;
    s += `<g ${glow}>${stencil(gx0 + 4, gt + 9.6, 'PIER 12', mix(SODIUM, '#ffffff', 0.35), 7, 'start')}${stencil(gx0 + 42, gt + 6.4, 'GANTRY GATE', mix(SODIUM, '#ffffff', 0.25), 3.4, 'start')}${stencil(gx0 + 42, gt + 10.6, 'AETHER-HARBOUR LOGISTICS', mix(SODIUM, '#ffffff', 0.15), 2.6, 'start')}</g>` + neon(gx1 - 16, gt + 10.2, '十二號', RED, 7);
    mirror.push([(gx0 + gx1) / 2, GB, SODIUM, 90, 0.18]);
    // lane signals over each lane: a green arrow and a red cross
    for (const [lx, c, t] of [[gx0 + 30, GREEN, '↓'], [gx0 + 82, RED, '×']]) s += rect(lx - 4, gt + beam, 8, 7, '#0a0809') + `<text x="${lx}" y="${gt + beam + 6}" fill="${mix(c, '#fff', 0.3)}" font-size="7" text-anchor="middle" font-weight="700" ${glow}>${t}</text>` + `<ellipse cx="${lx}" cy="${gt + beam + 4}" rx="10" ry="8" fill="${spill(c)}" />`;
    // the OCR scanner arch over the lanes: a cyan scan line sweeping down
    s += rect(gx0 + 8, gt + 26, 1.5, GB - gt - 26, '#2a2224') + rect(gx0 + 102, gt + 26, 1.5, GB - gt - 26, '#2a2224') + rect(gx0 + 8, gt + 26, 95.5, 2, '#2a2224');
    s += `<path d="M${gx0 + 10} ${GB - 22}H${gx0 + 101}" stroke="${CYAN}" stroke-width="3" opacity="0.15" /><path d="M${gx0 + 10} ${GB - 22}H${gx0 + 101}" stroke="${mix(CYAN, '#fff', 0.4)}" stroke-width="0.5" />` + rect(gx0 + 10, gt + 28, 91, GB - 22 - gt - 28, CYAN, 'opacity="0.05"');
    // red lanterns on a line under the beam: the Red Lanterns' toll
    const ly0 = gt + beam + 10; let lan = `<path d="M${gx0 - 4} ${ly0}Q${(gx0 + gx1) / 2} ${ly0 + 8} ${gx1 + 4} ${ly0}" stroke="#2a2224" stroke-width="0.6" fill="none" />`;
    for (let i = 1; i < 8; i++) { const t = i / 8; const x = gx0 - 4 + (gx1 - gx0 + 8) * t; const y = ly0 + 16 * t * (1 - t) * 1; lan += `<circle cx="${f(x)}" cy="${f(y + 5)}" r="7" fill="${spill(RED)}" />` + `<rect x="${f(x - 2.6)}" y="${f(y + 1.6)}" width="5.2" height="6.6" rx="2.3" fill="#d42a48" ${glow} /><rect x="${f(x + 0.4)}" y="${f(y + 1.6)}" width="2" height="6.6" rx="1" fill="${mix(RED, '#ffd0d8', 0.4)}" />` + rect(x - 1.4, y + 1, 2.8, 0.8, '#1a1416') + rect(x - 0.2, y + 8.2, 0.4, 2, SODIUM); mirror.push([x, GB, RED, 4, 0.4]); }
    s += lan;
    // the toll booth on the island between the lanes, lit red inside, a Red Lantern man at the window
    const bx = gx0 + 50; s += rect(bx, GB - 22, 14, 22, '#1e1819') + rect(bx + 12, GB - 22, 2, 22, lt('#1e1819', 0.5)) + rect(bx - 1, GB - 24, 16, 2.4, '#2a2224') + rect(bx + 2, GB - 18, 10, 7, RED, 'opacity="0.55"') + `<ellipse cx="${bx + 7}" cy="${GB - 14}" rx="14" ry="10" fill="${spill(RED)}" />`;
    s += `<circle cx="${bx + 6}" cy="${GB - 15.4}" r="1.3" fill="#140d0e" />` + rect(bx + 4.6, GB - 14.2, 2.8, 3.2, '#140d0e');
    // the barrier arms, striped, the left one down in front of the truck
    s += `<path d="M${bx - 1} ${GB - 8}H${gx0 + 12}" stroke="#e9e2cf" stroke-width="1.4" stroke-dasharray="3 3" /><path d="M${bx - 1} ${GB - 8}H${gx0 + 12}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="3 3" stroke-dashoffset="3" />` + `<circle cx="${gx0 + 13}" cy="${GB - 8}" r="0.7" fill="${RED}" ${bloom} />`;
    s += `<path d="M${bx + 15} ${GB - 8}L${bx + 24} ${GB - 34}" stroke="#e9e2cf" stroke-width="1.2" stroke-dasharray="3 3" /><path d="M${bx + 15} ${GB - 8}L${bx + 24} ${GB - 34}" stroke="${RED}" stroke-width="1.2" stroke-dasharray="3 3" stroke-dashoffset="3" />`;
    // a truck waiting at the barrier, nose to us: Hang Yuen's driverless tractor, a box behind, its headlights in the rain
    const tx = gx0 + 16; const tw = 26;
    s += rect(tx - 4, GB - 42, tw + 8, 22, mix('#2f5d5a', FOG, 0.2)) + rect(tx - 4, GB - 42, tw + 8, 1, lt('#2f5d5a', 0.3));
    s += rect(tx, GB - 32, tw, 30, '#1c1a1d') + rect(tx + tw - 2, GB - 32, 2, 30, lt('#1c1a1d', 0.5)) + rect(tx + 2, GB - 30, tw - 4, 8, '#0c0b0d') + rect(tx + 3, GB - 29, tw - 6, 1, VIOLET, `opacity="0.8" ${glow}`);
    s += rect(tx + 4, GB - 16, tw - 8, 6, '#141214') + rect(tx + 2, GB - 3, 5, 3, '#0a090a') + rect(tx + tw - 7, GB - 3, 5, 3, '#0a090a');
    for (const hx of [tx + 3.6, tx + tw - 3.6]) s += `<circle cx="${hx}" cy="${GB - 7}" r="1.6" fill="#fff8e6" ${bloom} />`;
    s += `<path d="M${tx - 2} ${GB - 6}L${tx - 26} ${H}L${tx + tw + 26} ${H}L${tx + tw + 2} ${GB - 6}Z" fill="url(#${p}-head)" />`;
    mirror.push([tx + 3.6, GB, '#fff4dc', 4, 0.5], [tx + tw - 3.6, GB, '#fff4dc', 4, 0.5]);
  }

  s = s.slice(0, gateStart) + `<g transform="translate(${f(GTX)} ${f(GTY)}) scale(${GK})">` + s.slice(gateStart) + '</g>';
  for (let i = gateMirror; i < mirror.length; i++) { const m = mirror[i]; mirror[i] = [m[0] * GK + GTX, m[1] * GK + GTY, m[2], m[3] * GK, m[4]]; }

  // --- the apron: wet concrete mirroring the lights, the painted lines, the bollards, the edge ------------
  s += rect(0, APRON, W, H - APRON, `url(#${p}-apron)`);
  s += rect(0, APRON, PX0 + 4, 2.4, mix('#3a2a24', LIGHT, 0.4)) + rect(0, APRON + 2.4, PX0, 2, '#08080a');
  { let o = '';
    for (const [mx, my, c, mw, str] of mirror) {
      if (my === SHORE) continue;
      const from = APRON + 3; o += rect(mx - mw / 2, from, mw, H - from, c, `opacity="${(str * 0.55).toFixed(2)}"`) + rect(mx - mw * 0.12, from, mw * 0.24 + 0.6, H - from, c, `opacity="${(str * 0.9).toFixed(2)}"`);
    }
    o += rect(344, APRON + 3, 2, 50, CYAN, 'opacity="0.35"') + rect(340, APRON + 3, 10, 50, CYAN, 'opacity="0.08"');
    s += `<g mask="url(#${p}-ma)">${o}</g>`; }
  for (let k = 0; k < 16; k++) s += rect(r() * W * 0.8, APRON + 6 + k * 3.4 + r() * 2, 60 + r() * 200, 0.5 + r() * 0.5, '#0a090a', `opacity="${(0.3 + r() * 0.3).toFixed(2)}"`);
  // painted lane lines, old and yellow, converging on the gate
  s += `<path d="M620 ${GB}L560 ${H}M670 ${GB}L700 ${H}M640 ${GB + 8}L630 ${GB + 18}M636 ${GB + 26}L626 ${GB + 40}M630 ${GB + 48}L620 ${H}" stroke="${SODIUM}" stroke-width="1.2" opacity="0.3" fill="none" />`;
  s += `<path d="M0 334H300M0 352H260" stroke="${SODIUM}" stroke-width="1.4" opacity="0.18" stroke-dasharray="26 14" />`;
  for (const x of [40, 150, 262]) s += rect(x, APRON - 6, 9, 8, '#2a2224') + rect(x + 7, APRON - 6, 2, 8, lt('#2a2224', 0.5)) + rect(x - 1, APRON - 8, 11, 2.4, '#3a3032');
  s += `<path d="M154 ${APRON - 4}Q170 ${APRON + 6} 200 ${APRON - 10}" stroke="#4a3a32" stroke-width="1" fill="none" />`; // a mooring line out to the lighter

  // one of yours on the apron under the near crane, back to us, hood up, looking at the box (a box is about one and a
  // half people tall at the stacks; nearer, a person is about 18 px)
  { const x = 384; const y = 334;
    s += `<ellipse cx="${x}" cy="${y}" rx="9" ry="1.6" fill="#000" opacity="0.55" /><ellipse cx="${x + 2}" cy="${y - 12}" rx="10" ry="14" fill="${spill(CYAN)}" />`;
    s += `<g transform="translate(${x} ${y}) scale(0.26)">${poly([[-12, 0], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, 0]], '#2a2426')}${poly([[6, -60], [13, -50], [12, 0], [8, 0], [9, -50]], lt('#2a2426', 0.7))}${poly([[-12, 0], [-13, -50], [-9, -56], [-7, 0]], mix('#221e20', CYAN, 0.25))}<path d="M-7 -60Q-9 -74 0 -75Q9 -74 8 -60Z" fill="${dk('#221e20', 0.15)}" /><path d="M3 -74Q9 -72 8 -60L5 -60Q7 -70 3 -74Z" fill="${lt('#221e20', 0.8)}" /><path d="M-14 -34L16 -66" stroke="#3a3f48" stroke-width="4" stroke-linecap="round" /></g>`;
    s += rect(x - 1.6, y + 1, 3.2, 14, '#221e20', 'opacity="0.25"'); }

  // --- rain through the floodlights and the work lights, the grade, grain and a vignette ------------------
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(-l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 100; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(-l * 0.2)} ${f(l)}`; }
  for (const [mx, mt] of MASTS) for (let i = 0; i < 40; i++) { const d = r(); const y = mt + 8 + d * 200; const x = mx + (r() - 0.5) * (20 + d * 200); lit += `M${f(x)} ${f(y)}l-1.4 7`; }
  for (let i = 0; i < 60; i++) { const x = 40 + r() * 330; const y = 100 + r() * 190; lit += `M${f(x)} ${f(y)}l-1.2 6`; }
  s += `<path d="${far}" stroke="#e8d0b0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#f0dcc0" stroke-width="0.6" opacity="0.18" /><path d="${lit}" stroke="${FLOOD}" stroke-width="0.6" opacity="0.38" />`;
  s += rect(0, 0, W, H, `url(#${p}-red)`, 'opacity="0.5"') + rect(0, 0, W, H, LIGHT, 'opacity="0.07" style="mix-blend-mode:soft-light"');
  s += rect(0, 0, W, H, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(0, 0, W, H, `url(#${p}-vig)`);
  s = s.replace('</defs>', `${extraDefs}</defs>`);
  void waterStart; void upEnd;
  cache.svg = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="The Docks at 3am: ship-to-shore cranes over the harbour in amber fog, a box mid-lift over an unmarked lighter, the container stacks with AHX 409 in the front row, Pier 12 Gantry Gate under red lanterns with a truck at the barrier, the island across the water with Glass Heights on its ridge, one of yours by the stacks" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache.svg;
}
