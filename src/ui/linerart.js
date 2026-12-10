// The Liner, the laser blaster (2026-12-10; docs/mockups/2026-12-10-laser-blaster/, the owner's picks: the Torch, Strobe, Prism and
// Longline, and the Lighthouse drawn from their reference picture). Drawn like every gear drawing (ART.md "Gear"): flat colour, hard
// light from the right, no outlines, a lit band on each part's top edge and a navy shadow under. Each lies in the 96×32 frame, muzzle to
// the right as the rifle does. A Liner's look (data/gearLooks.js LINER_LOOKS) is { frame, finish, mod?, charm?, glow }: the finish
// colours the body, the glow is the beam's colour (its lens, slots and charge bar); a street finish keeps its lights dim.
import { mix, GLOW_COLOURS, sidearmCharm } from './art.js';

const SHADOW = '#1b2340'; // as ui/art.js
const TAPE = '#f2b544';
const HAZARD = '#e0b830';
const BG = '#0d1016';
const n = (v) => Math.round(v * 100) / 100;
const shade = (c) => mix(c, SHADOW, 0.45);
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
const glow = (d, c, w = 0.7) => `<path d="${d}" stroke="${c}" stroke-width="${w * 3}" opacity="0.18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${n(r * 2.2)}" fill="${c}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

// The finishes: body colour, and whether it is a street one (dim lights, tape and hazard cells) or pro.
const FINISHES = {
  gunmetal: { body: '#4a505c', street: true }, yard: { body: '#c8622a', street: true }, olive: { body: '#5b6146', street: true },
  polymer: { body: '#5a616c', street: true }, hazard: { body: HAZARD, street: true },
  blueblack: { body: '#1f2433' }, anodised: { body: '#1d2129' }, ceramic: { body: '#d8dce2' }, blackgold: { body: '#16181d', trim: '#d4a640' },
  cinnabar: { body: '#8e2a22', trim: '#d4a640' },
};

function ctxOf({ light, neon, look }) {
  const f = FINISHES[look.finish] ?? FINISHES.gunmetal;
  const pro = !f.street;
  const beam = GLOW_COLOURS[look.glow] ?? (pro ? neon : GLOW_COLOURS.red);
  return { f, pro, light, beam, body: f.body, dark: pro ? '#121519' : '#2b3038', stripe: f.trim ?? (pro ? '#f2c94c' : '#b8963a'), lit: (c, t = 0.45) => mix(c, light, t) };
}
/** A box with a lit band on top and a shaded band underneath. */
function block(x, y, w, h, fill, c, r = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}"/>`
    + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${c.lit(fill, 0.5)}"/>`
    + `<rect x="${n(x)}" y="${n(y + h - b)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${shade(fill)}"/>`;
}
/** The emitter side on: a short lens barrel, a lit ring at its mouth. */
function emitter(x, y, h, c, ring = '#1d2026') {
  return `<rect x="${n(x)}" y="${n(y - h / 2)}" width="2.4" height="${h}" fill="${ring}"/><rect x="${n(x)}" y="${n(y - h / 2)}" width="2.4" height="0.6" fill="${c.lit(ring, 0.5)}"/>`
    + `<ellipse cx="${n(x + 2.4)}" cy="${y}" rx="0.7" ry="${n(h * 0.42)}" fill="${c.beam}" opacity="${c.pro ? 0.35 : 0.22}"/>`
    + `<ellipse cx="${n(x + 2.4)}" cy="${y}" rx="0.35" ry="${n(h * 0.24)}" fill="${mix(c.beam, '#ffffff', c.pro ? 0.45 : 0.15)}"/>`;
}
/** Heat fins along the top; on a pro their tips glow. */
const fins = (x, y, count, h, fill, c, hot) => Array.from({ length: count }, (_, i) => {
  const fx = x + i * 1.9;
  return `<rect x="${n(fx)}" y="${n(y - h)}" width="1.1" height="${h}" fill="${fill}"/><rect x="${n(fx + 0.7)}" y="${n(y - h)}" width="0.4" height="${h}" fill="${c.lit(fill, 0.55)}"/>`
    + (hot ? `<rect x="${n(fx)}" y="${n(y - h)}" width="1.1" height="0.8" fill="#ff7a3d" opacity="0.85"/>` : '');
}).join('');
/** A charge bar: lit segments in the beam's colour. */
const charge = (x, y, segs, on, colour) => Array.from({ length: segs }, (_, i) => `<rect x="${n(x + i * 1.6)}" y="${y}" width="1.1" height="0.8" fill="${i < on ? colour : '#2b3038'}"/>`).join('');

// --- the five frames. Each returns { body, anchors }: top (the bank sight's foot), band (a stretch of body for stripes, the circuit and
// clouds: [x0, y0, x1, y1]), grip ([x, y] of its top), lanyard and face (the charm's, as the sidearm's).
const FRAMES = {
  lighthouse(c) {
    const dark = c.dark; const p = c.pro; const lens = mix(c.beam, '#ffffff', 0.55);
    const body = [
      block(16, 10, 22, 10, dark, c, 0.5),
      Array.from({ length: 4 }, (_, i) => Array.from({ length: 2 }, (_, j) => `<circle cx="${n(19 + i * 1.6)}" cy="${n(13 + j * 1.6)}" r="0.45" fill="${BG}"/>`).join('')).join(''),
      block(28, 18.6, 4.4, 9.6, p ? '#9aa1ab' : '#7c838d', c, 0.5), `<rect x="28" y="24.6" width="4.4" height="1.4" fill="${c.stripe}"/>`,
      p ? `<rect x="29.4" y="19.4" width="1.6" height="4" fill="${c.beam}" opacity="0.8"/>` : '',
      poly([[36, 18], [41.6, 18], [40.4, 26.6], [35.4, 26.2]], dark), `<path d="M42 18.2 Q42.6 20.8 45 20.4" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
      block(36, 7.6, 36, 11.4, c.body, c, 2.6),
      [46, 48, 57].map((x) => poly([[x, 7.6], [x + 1, 7.6], [x + 2.2, 19], [x + 1.2, 19]], c.stripe, p ? '' : ' opacity="0.7"')).join(''),
      Array.from({ length: 8 }, (_, i) => `<rect x="${n(50 + i * 1.6)}" y="12.6" width="0.8" height="3.6" fill="${BG}"/>${p ? `<rect x="${n(50 + i * 1.6)}" y="12.6" width="0.8" height="0.6" fill="${c.beam}" opacity="0.7"/>` : ''}`).join(''),
      poly([[64, 8.4], [71, 8.8], [71, 18.2], [64, 18.6]], mix(c.body, BG, 0.35)),
      Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => `<circle cx="${n(65 + i * 1.6)}" cy="${n(10 + j * 1.8)}" r="0.42" fill="${BG}"/>`).join('')).join(''),
      `<rect x="52" y="17.4" width="9" height="1.2" fill="${dark}"/>`,
      poly([[56, 19], [71, 19], [68, 23.4], [60, 23.4]], dark), poly([[56, 19], [71, 19], [70.6, 19.8], [56.6, 19.8]], c.lit(dark, 0.5)),
      `<rect x="31" y="5.6" width="1" height="4.4" fill="${dark}"/><rect x="37" y="5.6" width="1" height="4.4" fill="${dark}"/>`,
      `<path d="M31.5 5.6 Q34.5 3 37.5 5.6" stroke="${p ? c.beam : '#9aa1ab'}" stroke-width="0.6" fill="none"${p ? '' : ' opacity="0.6"'}/>`,
      block(72, 9.6, 10, 7, '#3a404b', c, 1), block(70, 18.4, 12, 2.2, '#9aa1ab', c, 1),
      `<circle cx="82.4" cy="19.5" r="0.8" fill="${c.lit('#c9ced6', 0.5)}"/>`,
      `<ellipse cx="82.2" cy="13.1" rx="1.4" ry="3.4" fill="${c.beam}" opacity="0.25"/>`,
      `<ellipse cx="82.2" cy="13.1" rx="0.9" ry="3" fill="${p ? lens : mix('#c9ced6', c.beam, 0.35)}"/>`,
      p ? `<ellipse cx="82.2" cy="13.1" rx="2.4" ry="5" fill="${c.beam}" opacity="0.12"/>` : '',
    ].join('');
    return { body, anchors: { top: [44, 7.6], band: [38, 9.4, 46, 17.4], grip: [36.4, 19], lanyard: [17, 19.6], face: [22, 16] } };
  },
  torch(c) {
    const p = c.pro; const dark = c.dark;
    const body = [
      block(14, 11.2, 5, 7.6, dark, c, 0.6),
      p ? '' : `<path d="M16 18.8 Q14 24 19 24.6 Q24 25 22 21.6 Q20 18.6 25 20" stroke="#3a3125" stroke-width="0.8" fill="none"/>`,
      block(19, 10.4, 34, 9.2, c.body, c, 1.2),
      p ? `<rect x="22" y="13.4" width="12" height="2.6" fill="${BG}"/>${charge(22.6, 14.3, 7, 5, c.beam)}` : `<rect x="22" y="13" width="9" height="3.4" fill="#e9e3cf" opacity="0.85"/><path d="M23 14 h6 M23 15.4 h4" stroke="#2b3038" stroke-width="0.4"/>`,
      fins(37, 10.4, 6, 2.2, dark, c, false),
      poly([[26, 19.6], [32, 19.6], [30.2, 27], [25.4, 26.6]], dark),
      p ? `<path d="M26.4 21.6 L31 21.8" stroke="${c.beam}" stroke-width="0.35"/>` : '',
      `<path d="M32.4 19.8 Q33 22.4 35.6 22" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
      block(38, 19.6, 13, 4.4, p ? '#2b3038' : HAZARD, c, 0.4),
      p ? charge(39.4, 21.4, 6, 4, c.beam) : `<path d="M40 19.6 L42 24 M44 19.6 L46 24 M48 19.6 L50 24" stroke="${BG}" stroke-width="0.8" opacity="0.7"/><rect x="43.5" y="19.3" width="2.4" height="5" fill="${TAPE}" opacity="0.75"/>`,
      poly([[53, 10.8], [62, 12.6], [62, 17.4], [53, 19.2]], p ? '#2b3038' : '#7c838d'),
      poly([[53, 10.8], [62, 12.6], [62, 13.4], [53, 11.8]], c.lit(p ? '#2b3038' : '#7c838d', 0.5)),
      emitter(62, 15, 5.2, c),
    ].join('');
    return { body, anchors: { top: [30, 10.4], band: [35, 12, 52, 18.6], grip: [26.2, 19.8], lanyard: [15, 18.8], face: [45, 16] } };
  },
  strobe(c) {
    const p = c.pro; const dark = c.dark; const body0 = c.body;
    const body = [
      poly([[26, 10], [62, 10], [64, 12], [64, 17.6], [26, 17.6], [24, 15.4], [24, 12]], body0),
      poly([[26, 10], [62, 10], [64, 12], [64, 12.8], [62, 11], [26, 11], [24, 12.8], [24, 12]], c.lit(body0, 0.5)),
      `<rect x="24" y="16.6" width="40" height="1" fill="${shade(body0)}"/>`,
      fins(30, 10, 9, 2, dark, c, p),
      p ? glow('M27 14 H58', c.beam, 0.3) : `<path d="M27 14 H50" stroke="${shade(body0)}" stroke-width="0.5"/>`,
      p ? charge(48, 12.2, 5, 4, c.beam) : '',
      poly([[31, 17.6], [38, 17.6], [36.2, 27.4], [29.6, 27]], dark),
      `<rect x="32.2" y="19.6" width="3" height="5.2" fill="${BG}"/><rect x="32.6" y="${p ? 20.2 : 22}" width="2.2" height="${p ? 4.2 : 2.4}" fill="${c.beam}" opacity="${p ? 0.85 : 0.55}"/>`,
      p ? '' : `<path d="M32.4 20.4 L34.8 23.6" stroke="#9aa1ab" stroke-width="0.25"/>`,
      `<path d="M38.4 17.8 Q39 20.4 41.6 20" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
      block(64, 10.6, 6, 6.6, dark, c, 0.8),
      `<rect x="65.4" y="11.4" width="0.6" height="5" fill="${c.beam}" opacity="0.7"/><rect x="67.4" y="11.4" width="0.6" height="5" fill="${c.beam}" opacity="0.45"/>`,
      emitter(70, 13.9, 3.6, c),
    ].join('');
    return { body, anchors: { top: [44, 8], band: [40, 11, 47, 16.6], grip: [31.4, 18], lanyard: [30.4, 26.4], face: [28, 13.6] } };
  },
  prism(c) {
    const shell = c.body; const trim = mix(shell, BG, 0.75);
    const body = [
      `<path d="M22 13 Q24 9.6 32 9.4 L66 10.6 Q72 11.4 74 14 Q72 16.6 66 17.2 L40 17.6 L37 26.4 Q34 27.4 31 26.6 L32 17.6 L26 17.4 Q22 16.8 22 13 Z" fill="${shell}"/>`,
      `<path d="M22.4 12.4 Q24.6 10 32 9.9 L66 11 Q70.4 11.6 72.6 13 Q69 11.8 66 11.8 L32 10.9 Q25.6 11 22.4 12.4 Z" fill="${c.lit(shell, 0.55)}"/>`,
      `<path d="M24 16.4 Q26 17 32 17 L66 16.6 Q70 16.2 72.4 15 Q70 16.8 66 17.2 L40 17.6 L32 17.6 L26 17.4 Z" fill="${shade(shell)}"/>`,
      `<path d="M44 11.6 L60 12 L60 15.8 L44 16 Z" fill="${BG}" opacity="0.9"/>`,
      [47, 51.5, 56].map((x, i) => `<rect x="${x}" y="12.2" width="0.7" height="3.4" fill="${c.beam}" opacity="${0.55 + i * 0.15}"/>`).join(''),
      glow('M44.6 13.9 H59.4', c.beam, 0.18),
      `<path d="M44 11.6 L60 12" stroke="${c.lit(shell, 0.7)}" stroke-width="0.3"/>`,
      `<path d="M28 14.4 H40" stroke="${trim}" stroke-width="0.4"/>`,
      `<path d="M33 19 L38.4 19.2 M32.6 21 L37.8 21.2" stroke="${trim}" stroke-width="0.6"/>`,
      `<path d="M40.4 17.8 Q41 20.6 43.6 20.2" stroke="${trim}" stroke-width="0.7" fill="none"/>`,
      dot(36, 12.4, 0.45, c.beam),
      poly([[72.4, 12.8], [76.4, 14], [72.4, 15.2]], mix(c.beam, '#ffffff', 0.35), ' opacity="0.9"'),
      dot(76.4, 14, 0.4, mix(c.beam, '#ffffff', 0.5)),
    ].join('');
    return { body, anchors: { top: [36, 9.6], band: [27, 11, 40, 16.6], grip: [32.4, 18], lanyard: [31.6, 26.2], face: [62, 14] } };
  },
  longline(c) {
    const p = c.pro; const dark = c.dark; const jacket = p ? '#272c35' : '#454c57';
    const body = [
      `<path d="M6 12.4 L20 13.4 L20 18.4 L6 21.6 Z" fill="none" stroke="${p ? '#3a404b' : dark}" stroke-width="1.4"/>`,
      `<path d="M6 12.4 L20 13.4" stroke="${c.lit(dark, 0.5)}" stroke-width="0.4"/>`,
      block(20, 12.4, 18, 6.6, c.body, c, 0.6),
      p ? charge(22, 14.6, 6, 5, c.beam) : `<rect x="22" y="14.2" width="6" height="2.6" fill="${TAPE}" opacity="0.6"/>`,
      poly([[27, 19], [32, 19], [30.6, 26], [26, 25.6]], dark),
      `<path d="M32.4 19.2 Q33 21.8 35.6 21.4" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
      block(38, 11.8, 30, 7.6, jacket, c, 0.4),
      Array.from({ length: 11 }, (_, i) => `<rect x="${n(40 + i * 2.5)}" y="11.8" width="1" height="7.6" fill="${shade(jacket)}"/>${p ? `<rect x="${n(40 + i * 2.5)}" y="11.8" width="1" height="0.7" fill="${c.beam}" opacity="0.6"/>` : ''}`).join(''),
      block(42, 19.4, 14, 3.6, p ? '#2b3038' : HAZARD, c, 0.3),
      p ? charge(43.4, 20.8, 7, 6, c.beam) : `<rect x="47" y="19.2" width="2.4" height="4" fill="${TAPE}" opacity="0.75"/>`,
      block(68, 13.2, 12, 4.8, dark, c, 0.3),
      emitter(80, 15.6, 4, c),
    ].join('');
    return { body, anchors: { top: [31, 12.4], band: [29, 13.6, 37, 18], grip: [27, 19], lanyard: [7, 21], face: [34, 15.6] } };
  },
};

/** The mods: a bank sight on top, stripes or a neon circuit or gold clouds across the band, grip tape. */
function linerMod(kind, a, c) {
  const [tx, ty] = a.top; const [x0, y0, x1, y1] = a.band; const [gx, gy] = a.grip;
  switch (kind) {
    case 'sight': return `<rect x="${n(tx - 0.5)}" y="${n(ty - 3)}" width="1" height="3" fill="${c.dark}"/>`
      + poly([[tx - 2.8, ty - 5.4], [tx + 2.8, ty - 5.4], [tx + 3.6, ty - 3], [tx - 2, ty - 3]], c.pro ? '#2b3038' : '#7c838d')
      + poly([[tx - 1.6, ty - 4.9], [tx + 2.2, ty - 4.9], [tx + 2.7, ty - 3.5], [tx - 1.1, ty - 3.5]], c.pro ? c.beam : '#9aa1ab', ` opacity="${c.pro ? 0.75 : 0.6}"`);
    case 'stripes': return [0, 1.6].map((d) => poly([[x0 + d, y0], [x0 + d + 0.9, y0], [x0 + d + 1.9, y1], [x0 + d + 1, y1]], c.stripe)).join('');
    case 'circuit': return glow(`M${x0} ${n((y0 + y1) / 2)} H${n((x0 + x1) / 2)} L${n((x0 + x1) / 2 + 1.2)} ${n(y0 + 1)} H${x1}`, c.beam, 0.3);
    case 'clouds': { const gold = c.f.trim ?? '#d4a640'; const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
      return `<path d="M${n(cx - 3)} ${n(cy + 0.6)} q1 -1.6 2 0 q1 -1.6 2 0 q1 -1.6 2 0" stroke="${gold}" stroke-width="0.45" fill="none"/><circle cx="${n(cx - 2)}" cy="${n(cy - 0.8)}" r="0.5" fill="none" stroke="${gold}" stroke-width="0.35"/>`; }
    case 'tape': return [0, 1.6, 3.2].map((d) => `<path d="M${n(gx - 0.4)} ${n(gy + 1.2 + d)} l5 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.65"/>`).join('');
    default: return '';
  }
}

/** A Liner in the 96×32 frame. look: { frame, finish, mod?, charm?, glow? }. */
export function linerBuild({ light, neon, look }) {
  const c = ctxOf({ light, neon, look });
  const { body, anchors } = (FRAMES[look.frame] ?? FRAMES.strobe)(c);
  return body + (look.mod ? linerMod(look.mod, anchors, c) : '') + (look.charm ? sidearmCharm(look.charm, { lanyard: anchors.lanyard, face: anchors.face }, { light, neon: c.beam }) : '');
}
