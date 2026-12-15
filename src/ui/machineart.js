// The machines redrawn from scratch (2026-12-15). Owner, on the people's-finish before/after: "use these as inspiration but redraw
// from scratch since I believe your drawings were much better than the initial style". Same machines, same parts in the same places,
// drawn the way a face is drawn (ui/art.js portrait): every plate is one flat colour, and, clipped to it, a hard navy facet on the
// left and a city-lit facet on the right. No gradients on the bodies and no lighting layer on top; lights get the people's halo.
// Shipped 2026-12-15 (the sketch and the comparison: docs/mockups/2026-12-15-machines-redraw/). The hound's map marker at the end
// is still the earlier drawing, lit by the earlier finish.

const LIGHTS = ['#3de8d8', '#ff3d5f', '#f2b544', '#9b8cff'];
const NAVY = '#1b2340';
const GLASS = '#0a0d12';
const AMBER = '#f2b544';
const SHELLS = [['matte black', '#2b2e35'], ['gunmetal', '#4b5361'], ['corp white', '#c4c9d1'], ['lacquer red', '#5e1d22'], ['police navy', '#26375f']];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
let uid = 0;
const WORDS = { drone: ['保安', '巡邏', '警戒'], gunDrone: ['重裝', '火力', '防衛'], houndDrone: ['巡', '追', '守'], policeDrone: ['警察', '巡邏', '監察'], policeGunDrone: ['警察', '警察', '警察'], juggernaut: ['重裝', '重裝', '重裝'] };

function paletteOf(id, kind, opts) {
  const h = hash(`${id}|${kind}`);
  const light = opts.light ?? LIGHTS[h % 4];
  const [shellName, shell] = opts.shell ? SHELLS.find((s) => s[0] === opts.shell) : SHELLS[(h >>> 3) % SHELLS.length];
  return { h, light, shellName, shell, unit: String(100 + (h >>> 7) % 900).padStart(3, '0'), word: WORDS[kind][(h >>> 11) % 3] };
}

// --- Drawing kit -------------------------------------------------------------------------------------------------------------
// A cut is a line through two points [x1, y1, x2, y2]; the shadow facet is everything left of it, the lit facet everything right.
const at = ([x1, y1, x2, y2], y) => x1 + ((x2 - x1) * (y - y1)) / (y2 - y1);
const leftOf = (k) => `M-20 -20 L${at(k, -20)} -20 L${at(k, 84)} 84 L-20 84 Z`;
const rightOf = (k) => `M${at(k, -20)} -20 L84 -20 L84 84 L${at(k, 84)} 84 Z`;
// Mirror an absolute path (M L H V C Q Z) across x = 32: the right-hand twin of a left-hand part.
const flip = (d) => d.replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, cmd, args) => {
  const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
  const out = cmd === 'V' ? n : cmd === 'H' ? n.map((x) => 64 - x) : n.map((v, i) => (i % 2 ? v : 64 - v));
  return cmd + out.map((v) => +v.toFixed(2)).join(' ');
});
const flipCut = ([x1, y1, x2, y2]) => [64 - x1, y1, 64 - x2, y2];

function kit(c, id) {
  let n = 0;
  const tone = (base) => ({ base, shade: mix(base, NAVY, 0.42), mid: mix(base, NAVY, 0.2), lit: mix(base, c.light, 0.38) });
  // One plate: its colour, then (clipped to it) the shadow facet, the lit facet, and anything else that must stay inside it.
  const plate = (d, base, shadeCut, litCut, inside = '') => {
    const t = tone(base);
    const k = `${id}p${n++}`;
    return `<path d="${d}" fill="${base}"/><clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">
      ${shadeCut ? `<path d="${leftOf(shadeCut)}" fill="${t.shade}"/>` : ''}${litCut ? `<path d="${rightOf(litCut)}" fill="${t.lit}"/>` : ''}${typeof inside === 'function' ? inside(t) : inside}</g>`;
  };
  // A left-hand plate and its right-hand twin: the twin's facets swap sides, so the light still comes from the right.
  const pair = (d, base, shadeCut, litCut, inside = '', insideR = inside) => plate(d, base, shadeCut, litCut, inside)
    + plate(flip(d), base, litCut && flipCut(litCut), shadeCut && flipCut(shadeCut), insideR);
  const halo = (d, colour, w) => `<path d="${d}" stroke="${colour}" stroke-width="${w * 3.2}" fill="none" opacity=".22" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const line = (d, colour, w, o = 1) => `<path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const text = (x, y, s, size, fill, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif" font-weight="700" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
  return { tone, plate, pair, halo, line, text };
}

const frame = (c, id, inner) => `<svg class="art portrait" viewBox="9 6 46 46" width="SIZE" height="SIZE" aria-hidden="true" focusable="false">
  <defs><linearGradient id="${id}bg" x1="1" x2="0"><stop offset="0" stop-color="${c.light}" stop-opacity="0.28"/><stop offset="0.65" stop-color="${c.light}" stop-opacity="0"/></linearGradient></defs>
  <rect x="0" y="0" width="64" height="64" fill="#0d1016"/><rect x="0" y="0" width="64" height="64" fill="url(#${id}bg)"/>${inner}</svg>`;

// --- Security droid: a white helmet with a visor band, an antenna, a dark jaw, armoured shoulders and a chest plate. -------------
function android(c, id) {
  const { plate, pair, halo, line, text, tone } = kit(c, id);
  const white = c.shell;
  const housing = '#161b24';
  const pink = '#ff75ad';
  const w = tone(white);
  return `<g class="android-portrait">
    ${plate('M7 64 Q8 50.6 15.6 46.8 L26 42.8 H38 L48.4 46.8 Q56 50.6 57 64 Z', housing, [24, 40, 22, 64], [42, 40, 45, 64])}
    ${pair('M9 53 Q10 45.8 16.8 43.8 L23.8 42.4 L25.6 45.8 L22.6 51.2 L13.6 54 Z', white, [17, 40, 15.4, 56], null,
      line('M12.4 50.4 L20.8 48.2 L23.4 44.8', mix(white, NAVY, 0.55), 0.35),
      line('M12.4 50.4 L20.8 48.2 L23.4 44.8', mix(white, NAVY, 0.3), 0.35))}
    ${halo('M13.4 51.6 L21.4 49.4 L23.8 45.6', c.light, 0.55)}${halo(flip('M13.4 51.6 L21.4 49.4 L23.8 45.6'), c.light, 0.55)}
    ${plate('M24.4 45.2 Q32 48.6 39.6 45.2 L38.4 55 H25.6 Z', white, [28.4, 44, 28.8, 56], [36, 44, 35.4, 56])}
    ${plate('M26.8 46.8 Q32 49 37.2 46.8 L36.6 51.6 H27.4 Z', mix(white, NAVY, 0.62), null, [34.6, 47, 34.2, 54])}
    ${text(32, 50.9, c.word, 2.2, mix(white, NAVY, 0.15))}
    ${halo('M25.4 44.4 L28.4 43', pink, 0.55)}${halo(flip('M25.4 44.4 L28.4 43'), pink, 0.55)}
    ${plate('M28 38.6 H36 L36.8 43.6 Q32 45 27.2 43.6 Z', housing, [30.2, 35, 29.8, 45], [34.6, 35, 35.2, 45],
      [38, 40, 42].map((y) => line(`M27 ${y} H37`, '#2c3442', 0.5)).join(''))}
    <g transform="translate(32 26) scale(1.12) translate(-32 -24)">
    ${plate('M37 11.6 H39.6 V14.4 H37 Z', mix(white, NAVY, 0.3), null, [38.6, 10, 38.6, 15])}
    ${line('M38.3 11.6 V7.6', mix(white, '#ffffff', 0.4), 0.7)}
    <circle cx="38.3" cy="7.4" r="1.6" fill="${pink}" opacity=".25"/><circle cx="38.3" cy="7.4" r=".7" fill="${pink}"/>
    ${plate('M21.2 24.4 Q21 11.6 32 11.2 Q43 11.6 42.8 24.4 L41.6 31 L37.8 36.8 H26.2 L22.4 31 Z', white, [26.2, 8, 23.6, 38], [39.4, 8, 41.8, 38],
      (t) => `<path d="M24 16.6 Q27.4 12.8 32 12.6 Q36.6 12.8 40 16.6 Q36 15 32 15 Q28 15 24 16.6 Z" fill="${mix(white, '#ffffff', 0.45)}" opacity=".7"/>
      <path d="M22 30 L26.8 36.8 H22 Z" fill="${t.shade}"/>`)}
    ${line('M40.6 15 Q42.8 19 42.6 24.6', mix(white, c.light, 0.7), 0.45, 0.9)}
    ${plate('M21.6 21.6 Q32 24.2 42.4 21.6 L41.4 26.8 Q32 29 22.6 26.8 Z', GLASS, null, [38.8, 20, 38.2, 30],
      `<path d="M37 22.4 L41.6 21.8 L40.8 25.4 L37.6 26 Z" fill="#ffffff" opacity=".07"/>`)}
    ${halo('M24.6 24.4 Q32 26.2 39.4 24.4', c.light, 0.9)}
    ${plate('M24.8 28.2 Q32 30.2 39.2 28.2 L37.8 34.6 L35 36.6 H29 L26.2 34.6 Z', '#1b2230', [29, 27, 29, 38], [35.4, 27, 35.2, 38],
      [31, 32.6, 34.2].map((y) => line(`M29.6 ${y} H34.4`, '#323c4d', 0.45)).join(''))}
    ${pair('M24.6 28.4 L26.8 28.9 L27.8 34.2 L26.2 35 Z', white, [25.6, 27, 26.6, 36], null)}
    </g>
  </g>`;
}

// --- Gun drone: a domed hull on four legs, a turret with a camera lens, a visor with the eye bar, amber lamps and chevrons. ----
function gunDrone(c, id) {
  const { plate, pair, halo, line, text, tone } = kit(c, id);
  const hull = mix(mix(c.shell, '#e5d8bf', 0.55), c.light, 0.06);
  const leg = mix(c.shell, '#9aa3ad', 0.32);
  const far = mix(leg, NAVY, 0.45);
  const joint = mix(c.shell, '#0b0d12', 0.45);
  const h = tone(hull);
  // The near (outer) legs: thigh plate from the hull out to the knee, the knee joint, the shin, the foot.
  const nearLeg = (side) => {
    const P = (d) => (side < 0 ? d : flip(d));
    const [sc, lc] = side < 0 ? [[15, 30, 14, 48], [18, 30, 18.6, 48]] : [[45.6, 30, 45.2, 48], [48.6, 30, 49.4, 48]];
    return `${plate(P('M12.6 38.6 L16.8 38.6 L17.6 45.6 L12.2 45.6 Z'), leg, sc, lc)}
      ${plate(P('M10.4 45.4 H19 L19.8 48 H9.8 Z'), mix(leg, NAVY, 0.15), sc, lc)}
      ${plate(P('M22.6 29 L17.4 32.6 L12.8 36.8 L15.6 40 L22.8 34.2 Z'), leg, sc, lc,
        `<path d="${P('M13.6 38.4 L22.8 31.2 L22.8 34.2 L15.6 40 Z')}" fill="${mix(leg, NAVY, 0.3)}"/>`)}
      <circle cx="${side < 0 ? 14.6 : 49.4}" cy="38.2" r="2.5" fill="${joint}"/><circle cx="${side < 0 ? 14.6 : 49.4}" cy="38.2" r="1.1" fill="${mix(joint, '#9aa3ad', 0.4)}"/>
      ${halo(P('M15.8 34.8 L18 36 L20.4 33.8'), AMBER, 0.55)}`;
  };
  const farLeg = (side) => {
    const P = (d) => (side < 0 ? d : flip(d));
    return `${plate(P('M23.6 36 L21.6 40.6 L22.6 46.4 L25.4 46.4 L26.6 40.4 L27.8 36 Z'), far, null, null)}
      ${plate(P('M21.2 46.2 H26.6 L27 48.2 H20.8 Z'), mix(far, NAVY, 0.2), null, null)}`;
  };
  return `<g class="gun-drone-portrait">
    <ellipse cx="32" cy="48.6" rx="21" ry="2.4" fill="#04060a" opacity=".75"/>
    ${farLeg(-1)}${farLeg(1)}
    ${plate('M17.4 33.4 H46.6 L43.4 38.8 H20.6 Z', mix(c.shell, '#0b0d12', 0.25), [23, 32, 23.6, 40], [41, 32, 40.4, 40],
      [26, 29, 32, 35, 38].map((x) => line(`M${x} 34.8 V37.6`, GLASS, 0.9)).join(''))}
    ${nearLeg(-1)}${nearLeg(1)}
    ${plate('M28.4 18 L29 15.4 H35 L35.6 18 Z', joint, null, [33.8, 14, 34.4, 19])}
    ${plate('M26.6 16 Q26.6 10.4 32 10.2 Q37.4 10.4 37.4 16 L36.4 17.4 H27.6 Z', hull, [29.4, 9, 28.6, 18], [35, 9, 35.8, 18])}
    ${halo('M27.4 13.4 V15.2', c.light, 0.6)}${halo('M36.6 13.4 V15.2', c.light, 0.6)}
    <circle cx="32" cy="13.6" r="3" fill="${GLASS}"/><circle cx="32" cy="13.6" r="2.4" fill="none" stroke="${mix(hull, NAVY, 0.5)}" stroke-width=".6"/>
    <circle cx="32" cy="13.6" r="1.4" fill="#1c2633"/><circle cx="32.9" cy="12.7" r=".55" fill="#fff" opacity=".85"/>
    ${plate('M13.4 29.6 Q13.6 22.2 19.6 19.4 Q25 17.2 32 17.2 Q39 17.2 44.4 19.4 Q50.4 22.2 50.6 29.6 L47.4 33.8 H16.6 Z', hull, [21, 15, 18.6, 36], [42.6, 15, 46.4, 36],
      (t) => `<path d="M17 22.6 Q24 18.6 32 18.6 Q40 18.6 47 22.6 Q40 20.4 32 20.4 Q24 20.4 17 22.6 Z" fill="${mix(hull, '#ffffff', 0.4)}" opacity=".55"/>
      <path d="M13 30.6 H51 V34 H13 Z" fill="${t.mid}"/>${line('M15 30.6 H49', mix(hull, NAVY, 0.6), 0.35)}
      ${[[18.6, 31.9], [45.4, 31.9], [21.4, 20.8], [42.6, 20.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".5" fill="${mix(hull, NAVY, 0.65)}"/>`).join('')}`)}
    ${line('M44.4 19.4 Q50.4 22.2 50.6 29.6', mix(hull, c.light, 0.75), 0.5)}
    ${plate('M18.6 23.4 Q32 21.4 45.4 23.4 L43.8 29.2 Q32 30.6 20.2 29.2 Z', GLASS, null, [40.6, 21, 40, 31],
      `<path d="M38.6 22.6 L44.6 23.2 L43.4 27.6 L38.4 28 Z" fill="#ffffff" opacity=".06"/>`)}
    ${halo('M24.4 26 H39.6', c.light, 1.3)}
    ${pair('M15 24.6 L17.2 23.6 L17.6 27.4 L15.4 27.9 Z', AMBER, null, null)}
    <circle cx="16.3" cy="25.8" r="2.6" fill="${AMBER}" opacity=".16"/><circle cx="47.7" cy="25.8" r="2.6" fill="${AMBER}" opacity=".16"/>
    ${text(32, 32.9, c.unit, 1.9, mix(hull, NAVY, 0.7))}
  </g>`;
}

// --- Hound: an octagonal head round one big optic, ear blocks, a mouth slot, angular shoulder armour with lit seams. -----------
function hound(c, id) {
  const { plate, pair, halo, line, tone } = kit(c, id);
  const armour = mix(c.shell, '#6a7590', 0.5);
  const dark = mix(c.shell, '#07090c', 0.4);
  const rimCol = mix(c.shell, '#a9b4c2', 0.5);
  return `<g class="hound-head hound-head--patrol">
    ${plate('M6 64 L7.4 49.6 Q9.6 44 16.4 42.2 L26 40.4 H38 L47.6 42.2 Q54.4 44 56.6 49.6 L58 64 Z', dark, [24, 40, 22, 64], [41, 40, 44, 64])}
    ${pair('M7.4 53 Q9 44.4 16.6 42.4 L25 41.2 L23.4 49 L13.6 53 Z', armour, [16, 40, 14, 56], null,
      `<path d="M8 54 L22.6 49.4 L22 51 L8 56 Z" fill="${mix(armour, NAVY, 0.5)}"/>`, '')}
    ${pair('M10 56.8 L21.6 52.4 L23.6 58 L12 62 Z', armour, [15, 50, 15, 64], null)}
    ${plate('M26 43.6 H38 L36.6 53.6 H27.4 Z', mix(armour, '#07090c', 0.25), [29.6, 42, 29.4, 55], [35, 42, 34.6, 55])}
    ${halo('M29.6 50 H34.4', c.light, 0.6)}${line('M32 44.4 V48.4', GLASS, 0.5)}
    ${plate('M27 37.6 H37 L36 44.2 H28 Z', GLASS, null, [35, 37, 34.6, 45], [39.6, 41.6].map((y) => line(`M27 ${y} H37`, '#262c38', 0.5)).join(''))}
    <g transform="translate(32 27.6) scale(1.14) translate(-32 -25)">
    ${pair('M18 20 H21.6 V31 H18 L17 29.4 V21.6 Z', dark, [19, 18, 19, 33], null)}
    ${halo('M44.4 22.4 V28.6', c.light, 0.45)}
    ${plate('M21.4 16.4 L26 11.8 H38 L42.6 16.4 V33.6 L38.6 38.8 H25.4 L21.4 33.6 Z', armour, [26.6, 10, 25.2, 40], [38.4, 10, 39.8, 40],
      (t) => `<path d="M21.4 16.4 L26 11.8 H38 L42.6 16.4 L40.2 17.8 H23.8 Z" fill="${mix(armour, '#ffffff', 0.18)}"/>
      <path d="M21.4 33.6 L25.4 38.8 H38.6 L42.6 33.6 L40 32.4 H24 Z" fill="${t.mid}"/>
      ${[[23.4, 15.6], [40.6, 15.6], [23.4, 34], [40.6, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".5" fill="${mix(armour, NAVY, 0.7)}"/>`).join('')}`)}
    ${line('M38 11.8 L42.6 16.4 V33.6', mix(armour, c.light, 0.7), 0.5)}
    <circle cx="32" cy="24.4" r="7.4" fill="${GLASS}"/>
    <circle cx="32" cy="24.4" r="6.3" fill="none" stroke="${rimCol}" stroke-width="1.2"/>
    <path d="M37.4 21 A6.3 6.3 0 0 1 36.4 28.9" stroke="${mix(rimCol, c.light, 0.6)}" stroke-width="1.2" fill="none"/>
    <circle cx="32" cy="24.4" r="5.6" fill="${c.light}" opacity=".16"/>
    <circle cx="32" cy="24.4" r="4.3" fill="${mix(c.light, GLASS, 0.55)}"/>
    <path d="M32 21.2 L34.8 22.8 V26 L32 27.6 L29.2 26 V22.8 Z" fill="${c.light}" opacity=".9"/>
    <path d="M32 21.2 L34.8 22.8 L32 24.4 L29.2 22.8 Z" fill="${mix(c.light, '#ffffff', 0.55)}"/>
    <circle cx="33.6" cy="22.4" r=".6" fill="#fff" opacity=".9"/>
    ${plate('M28.2 33.2 H35.8 L35 35.8 H29 Z', GLASS, null, null)}
    ${halo('M30.2 34.5 H33.8', c.light, 0.6)}
    </g>
  </g>`;
}

// --- Police spotter: a quadrotor in police livery: light bar, a screen with its stencilled word, the checked band, a camera ball. --
function spotter(c, id) {
  const { plate, pair, halo, line, text } = kit(c, id);
  const livery = mix(c.shell, '#26375f', 0.75);
  const arm = mix(c.shell, '#07090c', 0.2);
  const rotor = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7.6" ry="1.5" fill="#c8d4dc" opacity=".16"/>
    <ellipse cx="${x}" cy="${y}" rx="7.6" ry="1.5" fill="none" stroke="#c8d4dc" stroke-width=".35" opacity=".55"/>
    ${line(`M${x - 6} ${y + 0.3} L${x + 6} ${y - 0.3}`, '#dfe7ee', 0.45, 0.6)}
    <rect x="${x - 1}" y="${y - 0.4}" width="2" height="2.2" fill="${arm}"/>`;
  const checks = [];
  for (let i = 0; i < 16; i++) for (let r = 0; r < 2; r++) checks.push(`<rect x="${20.6 + i * 1.5}" y="${27 + r * 1.5}" width="1.5" height="1.5" fill="${(i + r) % 2 ? GLASS : '#e9edf2'}"/>`);
  return `<g class="spotter-portrait">
    ${pair('M21.6 21 L14.6 16.6 L15.8 15 L22.6 19.2 Z', arm, null, null)}
    ${pair('M21 30 L11.8 26.8 L12.4 25 L21.4 27.8 Z', arm, null, null)}
    ${rotor(15.4, 15)}${rotor(48.6, 15)}${rotor(11.6, 25.2)}${rotor(52.4, 25.2)}
    ${line('M24.6 39 L22.8 47.2 M39.4 39 L41.2 47.2', arm, 1)}${line('M20.8 47.4 H24.8 M39.2 47.4 H43.2', arm, 1)}
    ${plate('M20.6 20 Q20.6 16.6 24 16.6 H40 Q43.4 16.6 43.4 20 V36 Q43.4 39.6 40 39.6 H24 Q20.6 39.6 20.6 36 Z', livery, [25.4, 10, 24.4, 44], [39.4, 10, 40.4, 44],
      (t) => `${checks.join('')}<path d="M20 27 H25.4 V30 H20 Z" fill="${NAVY}" opacity=".35"/><path d="M39.4 27 H44 V30 H39.4 Z" fill="${c.light}" opacity=".18"/>`)}
    ${line('M40 16.6 Q43.4 16.6 43.4 20 V36', mix(livery, c.light, 0.7), 0.5)}
    ${plate('M23 13.4 Q23 11.8 24.6 11.8 H39.4 Q41 11.8 41 13.4 V16.6 H23 Z', arm, null, [38.6, 11, 38.6, 17])}
    <ellipse cx="27.6" cy="14" rx="5.4" ry="2.6" fill="#ff3d5f" opacity=".22"/><ellipse cx="36.4" cy="14" rx="5.4" ry="2.6" fill="#3d7bff" opacity=".22"/>
    <rect x="24" y="12.7" width="7.4" height="2.6" rx=".5" fill="#ff3d5f"/><rect x="32.6" y="12.7" width="7.4" height="2.6" rx=".5" fill="#3d7bff"/>
    <rect x="24.6" y="13" width="3" height=".7" fill="#ffb3c0"/><rect x="33.2" y="13" width="3" height=".7" fill="#b7caff"/>
    ${plate('M23 19 H41 V25.6 H23 Z', GLASS, null, [37.6, 18, 37.6, 26], `<path d="M37.6 19 H41 V25.6 H37.6 Z" fill="#ffffff" opacity=".04"/>`)}
    ${halo('M24.4 20.6 H39.4', c.light, 0.5)}
    ${text(24.4, 24.6, c.word, 2.7, '#dfe5ec', 'start')}
    ${text(32, 33.8, c.unit, 2, '#cfd6df')}
    ${plate('M29 39.4 H35 L34.4 41.2 H29.6 Z', arm, null, null)}
    ${plate('M27.8 44.4 A4.2 4.2 0 1 1 36.2 44.4 A4.2 4.2 0 1 1 27.8 44.4 Z', mix(c.shell, '#4a5262', 0.5), [30.4, 38, 30.4, 50], [34.4, 38, 34.4, 50])}
    <circle cx="32" cy="44.6" r="2.3" fill="${GLASS}"/><circle cx="32" cy="44.6" r="2.6" fill="${c.light}" opacity=".18"/>
    <circle cx="32" cy="44.6" r="1.25" fill="${c.light}"/><circle cx="32.6" cy="44" r=".45" fill="#fff" opacity=".9"/>
  </g>`;
}

// A raid's machine bosses (2026-12-15) are the gun drone's drawing in their own colours (ui/fightsides.js MACHINE_FINISH) and stencil.
const DRAW = { drone: android, gunDrone, houndDrone: hound, policeDrone: spotter, policeGunDrone: gunDrone, juggernaut: gunDrone };

export function machinePortrait(id, kind, opts = {}) {
  const c = paletteOf(id, kind, opts);
  const k = `mp${++uid}`;
  return { svg: frame(c, k, DRAW[kind](c, k, opts.variant)).replaceAll('SIZE', opts.size ?? 104), c };
}

// --- The hound's map marker (the earlier drawing, side on, and the earlier finish) ------------------------------------------
const lightPass = (c, id, inner) => `<defs>
    <filter id="${id}solid" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
    <mask id="${id}body" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><g filter="url(#${id}solid)">${inner}</g></mask>
    <linearGradient id="${id}shade" x1="0" x2="1"><stop offset="0" stop-color="#5a6a9a" stop-opacity=".8"/><stop offset=".55" stop-color="${NAVY}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}rim" x1="0" x2="1"><stop offset=".68" stop-color="${c.light}" stop-opacity="0"/><stop offset="1" stop-color="${c.light}" stop-opacity=".75"/></linearGradient>
    <radialGradient id="${id}sheen" cx=".62" cy=".18" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>${inner}
  <g mask="url(#${id}body)" class="machine-shade" style="mix-blend-mode:multiply"><rect width="64" height="64" fill="url(#${id}shade)"/></g>
  <g mask="url(#${id}body)" class="machine-light" style="mix-blend-mode:soft-light"><rect width="64" height="64" fill="url(#${id}rim)"/><rect width="64" height="64" fill="url(#${id}sheen)"/></g>`;
const markerFrame = (c, id, inner) => `<svg class="art portrait" viewBox="9 6 46 46" width="SIZE" height="SIZE" aria-hidden="true" focusable="false">
  <defs><linearGradient id="${id}bg" x1="1" x2="0"><stop offset="0" stop-color="${c.light}" stop-opacity="0.28"/><stop offset="0.65" stop-color="${c.light}" stop-opacity="0"/></linearGradient></defs>
  <rect x="0" y="0" width="64" height="64" fill="#0d1016"/><rect x="0" y="0" width="64" height="64" fill="url(#${id}bg)"/>${lightPass(c, id, inner)}</svg>`;
export function houndMapMarker(size) {
  const c = paletteOf('hound-map', 'houndDrone', { shell: 'matte black', light: '#3de8d8' });
  const id = `mp${++uid}`;
  const armor = `url(#${id}armor)`;
  // All four legs share the same rearward knee and forward-swept shin in the left-facing pose.
  const limb = (x, y, scale, far = false) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M4.3 7.2 8.3 9.3C5.6 11.6 2.3 13.8 .8 16.8L0 18.6-3 18.6-3.8 17.5-2.5 15.8C-.7 12.5 2 10.5 4.3 7.2Z" fill="${far ? '#536579' : '#334353'}"/>
    <path d="M5.6 9.6C2.5 12 .7 13.5-.7 16.9L-2.6 17C-.8 13.2 1.8 10.9 4.1 9Z" fill="${far ? '#869aab' : '#b8c9cf'}"/>
    <path d="M-3 16.8-.1 17.3.5 18.6-.7 19.6-3.5 19.5-4.2 18.6Z" fill="${far ? '#75899b' : '#a4b6c2'}"/>
    <path d="M-2.6-3.3C-.3-4.4 2.1-3.2 3.5-1.3L8.6 6.1Q10 8.2 8.1 9.7 6.6 10.7 5 9.2L-1.6 3.7C-4 2-4.7-1.5-2.6-3.3Z" fill="${far ? '#617587' : armor}"/>
    <path d="M-1.7 1.9 1 1.8 7 7.5 6.4 8.1Z" fill="#526879" opacity=".76"/>
    <circle r="3.25" fill="${far ? '#788d9e' : '#d0dbdb'}"/>
    <path d="M-2.2 1.2A2.5 2.5 0 0 0 1.9 1.8" stroke="#607483" stroke-width=".6" fill="none"/>
    <circle cx="7.2" cy="8" r=".9" fill="#22313e"/>
  </g>`;
  return markerFrame(c, id, `<defs><linearGradient id="${id}armor" x1="64%" y1="0%" x2="42%" y2="100%">
    <stop stop-color="#e0e8e5"/><stop offset=".46" stop-color="#aabac3"/><stop offset="1" stop-color="#677e92"/>
  </linearGradient></defs><g class="hound-map-marker" transform="translate(32 29) scale(.81) translate(-32 -29)">
    ${limb(18, 23, .78, true)}${limb(36.5, 21, .76, true)}
    <path d="M15 23 18 19 40 17 47 20 47 25 44 28 23 32 17 29Z" fill="#283747"/>
    <path d="M16 22 20 18.4 39.5 17 46.5 19.4 42.5 22 22 24Z" fill="#c2d1d5"/>
    <path d="M22 24 42.5 22 46.5 19.4 46 24.4 41.9 27.3 23 30.4 20 28Z" fill="${armor}"/>
    <path d="M22 29.4 41.9 26.4 45.2 24.6 44 27.5 23.3 31.4Z" fill="#516475"/>
    <path d="M27 24.5v3.4m1.4-3.6v3.4m1.4-3.6v3.4m5.6-4.2v3.4m1.4-3.6v3.4m1.4-3.6v3.4" stroke="#415564" stroke-width=".64"/>
    <path d="M24 19.2 26.3 17.4 34.3 16.8 36.1 18.2 34.5 19.5 26 20.3Z" fill="#52677a"/>
    <path d="M26.3 17.4 34.3 16.8 36.1 18.2 27.7 18.9Z" fill="#a7b9c1"/>
    <path d="M40 17.4 41.4 13.8 42.2 13.7 42 17.8Z" fill="#8ea3b2"/>
    <g class="hound-roof-gun">
      <path d="M27 17.7 28.4 14.4 33.8 13.8 35.3 17.9 30.6 19Z" fill="#283245"/>
      <path d="M30.1 14.8 33.5 14.1 34.7 17.6 31 18.1Z" fill="#69768f"/>
      <path d="M18.5 12.1 22 11.9 23.6 10.5 33.4 9.5 36.4 11.1 36.6 13.8 34.8 15.4 24.3 15.8 22 14.5 18.5 14.7Z" fill="#1a2333"/>
      <path d="M22 11.9 23.6 10.5 33.4 9.5 36.4 11.1 25.2 12.3Z" fill="#8fa0ae"/>
      <path d="M18.5 12.1 22 11.9 23.2 12.7 18.6 13.2Z" fill="#a7b9c1"/>
      <path d="M24.8 13.9 32.4 13.2" stroke="#ff6cae" stroke-width="1.3"/>
      <path d="M33.5 13.1 35.1 13" stroke="#ffd0e6" stroke-width="1"/>
    </g>
    <path d="M13.4 20.5 16.2 18.7 20.4 19.1 22 21.3 21.2 26.3 17.9 28.4 13.6 27 12.6 24.8Z" fill="${armor}"/>
    <path d="M13.4 20.5 16.2 18.7 20.4 19.1 21.7 20.7 17.8 21.8Z" fill="#e0e8e5"/>
    <path d="M13.2 22 17.5 23 17.2 26.5 13.4 25.6 12.9 24.2Z" fill="#152331"/>
    <path d="M13.6 22.8 16.4 23.5 16.2 24.9 13.7 24.4Z" fill="#b7fff4"/>
    <path d="M31 26.6 34.4 26.1" stroke="#43cecc" stroke-width=".85"/>
    ${limb(22, 27, 1)}${limb(42, 23.6, .94)}
  </g>`).replaceAll('SIZE', size);
}
