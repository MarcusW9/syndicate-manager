// Mockup only (2026-12-21): the same runner (same seeds, same anatomy) drawn three richer ways.
//   A "cut"   : today's flat hard planes, about four times as many of them. No filters.
//   B "ink"   : graphic novel. Ink contour, spot blacks, halftone, one block of city light.
//   C "paint" : soft modelled light, strands of hair, pores, an out-of-focus street.
// Geometry is shared, so a pick between the three is a pick of finish. Nothing in src/ imports this.
import { mix, faceOf, anatomyOf, stateOf, hash, lightOf } from '../../../src/ui/art.js';

const NAVY = '#1b2340', INK = '#0a0b12';
const SHAPES = { oval: [11.5, 7.5, 3.2, 45], round: [12.5, 9, 4, 44], square: [12, 10, 5, 45], long: [10.8, 7, 3, 46.5] };
const n = (v) => Math.round(v * 100) / 100;
const P = (s, ...v) => s.reduce((o, t, i) => o + t + (i < v.length ? n(v[i]) : ''), ''); // P`M${x} ${y}` with rounded numbers
let uid = 0;

function dice(seed) {
  let s = hash(seed) || 1;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return { r, span: (a, b) => a + (b - a) * r(), pick: (l) => l[Math.floor(r() * l.length)] };
}

/** A tapered lock of hair along a quadratic curve, fat in the middle. */
function lock(x0, y0, cx, cy, x1, y1, t) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = (-dy / len) * t, ny = (dx / len) * t;
  return P`M${x0} ${y0}Q${cx + nx} ${cy + ny} ${x1} ${y1}Q${cx - nx} ${cy - ny} ${x0} ${y0}Z`;
}

function colours(f, op) {
  const light = lightOf(op), warm = mix(f.skin, '#8a2f28', 0.3);
  return {
    light, skin: f.skin,
    hi: mix(f.skin, '#fff1dc', 0.38), mid: mix(warm, NAVY, 0.14), shade: mix(warm, NAVY, 0.42), deep: mix(warm, NAVY, 0.68),
    lit: mix(f.skin, light, 0.5), glow: mix(light, '#ffffff', 0.35), bounce: mix(mix(warm, NAVY, 0.4), '#5f7fd0', 0.4),
    lipU: mix(mix(f.skin, '#7a2230', 0.42), NAVY, 0.12), lipL: mix(f.skin, '#a83a44', 0.3), line: mix(f.skin, '#1c0a0c', 0.74),
    hair: f.hairColor, hairD: mix(f.hairColor, '#07070c', 0.55), hairM: mix(f.hairColor, '#e9c79a', 0.16), hairL: mix(f.hairColor, light, 0.55),
    chrome: f.chromeColor,
  };
}

function headD({ w, j, c, chin }) {
  const half = (s) => [32 + s * w, 32 + s * (w - 0.35), 32 + s * (j + 2.1), 32 + s * (j + 0.7), 32 + s * (c + 0.7), 32 + s * c * 0.55];
  const [r0, r1, r2, r3, r4, r5] = half(1), [l0, l1, l2, l3, l4, l5] = half(-1);
  return P`M32 10.6C${32 + w * 0.72} 10.6 ${r0} 15.6 ${r0} 23.6C${r0} 28 ${r1} 31 ${r1 - 0.2} 32.6C${r1 - 0.7} 35.6 ${r2} 37.4 ${r3} 39.4C${r3 - 1} 41.4 ${r4 + 0.9} ${chin - 1} ${r4 - 0.5} ${chin - 0.1}Q${r5} ${chin + 0.9} 32 ${chin + 0.9}Q${l5} ${chin + 0.9} ${l4 + 0.5} ${chin - 0.1}C${l4 - 0.9} ${chin - 1} ${l3 + 1} 41.4 ${l3} 39.4C${l2} 37.4 ${l1 + 0.7} 35.6 ${l1 + 0.2} 32.6C${l1} 31 ${l0} 28 ${l0} 23.6C${l0} 15.6 ${32 - w * 0.72} 10.6 32 10.6Z`;
}

// ---- the street behind --------------------------------------------------------------------
function backdrop(m, c, d, id) {
  if (m === 'ink') {
    return `<rect width="64" height="64" fill="#0c0e15"/><path d="M38 0H64V64H24Z" fill="${mix(c.light, '#0c0e15', 0.3)}"/><path d="M38 0H64V64H24Z" fill="url(#${id}dotb)"/>
      <path d="M36.6 0H37.4L23.4 64H22.6Z" fill="${c.light}"/>`;
  }
  const far = mix('#10141f', c.light, 0.16), near = mix('#0b0e16', c.light, 0.07);
  const tower = (x, y, w, fill) => {
    let s = `<path d="${P`M${x} 64V${y}h${w}V64Z`}" fill="${fill}"/>`;
    for (let wy = y + 1.6; wy < 50; wy += 1.9) for (let wx = x + 0.8; wx < x + w - 0.8; wx += 1.5) if (d.r() < 0.24) s += `<rect x="${n(wx)}" y="${n(wy)}" width=".7" height=".9" fill="${d.r() < 0.6 ? '#ffd9a0' : c.light}" opacity="${n(d.span(0.18, 0.6))}"/>`;
    return s;
  };
  const city = tower(4, 15, 8, far) + tower(50, 8, 9, far) + tower(43, 20, 8, near) + tower(12, 25, 7, near) + tower(56, 22, 8, near);
  const sign = `<rect x="52" y="13" width="3.4" height="15" fill="${mix(c.light, '#0b0e16', 0.55)}"/><path d="M52.9 15h1.6M52.9 17.4h1.6v1.8h-1.6zM53.7 21v3.4M52.9 22.4h1.6M52.9 26h1.6" stroke="${c.glow}" stroke-width=".5" fill="none"/>`;
  if (m === 'cut') return `<rect width="64" height="64" fill="#0b0e16"/><rect width="64" height="64" fill="url(#${id}bg)"/>${city}${sign}<path d="M64 0V64H40L58 0Z" fill="${c.light}" opacity=".07"/>`;
  let bokeh = '';
  for (let i = 0; i < 16; i++) bokeh += `<circle cx="${n(d.r() < 0.6 ? d.span(44, 62) : d.span(4, 20))}" cy="${n(d.span(6, 48))}" r="${n(d.span(0.8, 2.6))}" fill="${d.pick([c.light, c.light, '#ffd9a0', '#6f8cff'])}" opacity="${n(d.span(0.1, 0.32))}"/>`;
  return `<rect width="64" height="64" fill="#090c14"/><rect width="64" height="64" fill="url(#${id}bg)"/><g filter="url(#${id}f2)">${city}${sign}</g><g filter="url(#${id}f1)">${bokeh}</g><ellipse cx="50" cy="26" rx="16" ry="24" fill="url(#${id}hz)"/>`;
}

// ---- clothes: what they wear says what they do ---------------------------------------------
function clothes(m, role, f, c, id, throat) {
  const base = { medic: '#39444f', muscle: '#33362f', tech: '#2c2f44', driver: '#4a2b25', face: '#2b2536' }[role] ?? f.shirt;
  const dark = mix(base, '#05060b', 0.5), hi = mix(base, '#dfe6f2', 0.16), lit = mix(base, c.light, 0.5);
  const body = 'M4 64C5 55 10 51.6 18.5 49.4C22 48.4 23.4 47 24 45H40C40.6 47 42 48.4 45.5 49.4C54 51.6 59 55 60 64Z';
  const folds = `<path d="M4 64C5 55 10 51.6 18.5 49.4L25 64Z" fill="${dark}" opacity=".75"/><path d="M45.5 49.4C54 51.6 59 55 60 64H52C52 57 50 53 45.5 49.4Z" fill="${lit}"/><path d="M15 56L20 64H17ZM46 54L44 64H42Z" fill="${dark}"/>`;
  const over = {
    medic: `<path d="M22 45.6L20 52L30 60L32 56V52.4C27 51.6 24 49 22 45.6Z" fill="${hi}"/><path d="M42 45.6L44 52L34 60L32 56V52.4C37 51.6 40 49 42 45.6Z" fill="${mix(hi, c.light, 0.22)}"/><path d="M22 45.6L20 52L23 54.4L24.4 48.8Z" fill="${dark}"/><path d="M32 53V64" stroke="${dark}" stroke-width=".7"/><path d="M46.6 53.4h2.6M47.9 52.1v2.6" stroke="#e8565c" stroke-width="1"/>`,
    muscle: `<path d="M18 50L23.4 48.4L27.4 56H36.6L40.6 48.4L46 50L47 64H17Z" fill="${mix(base, '#7c8270', 0.24)}"/><path d="M40.6 48.4L46 50L47 64H42.6Z" fill="${mix(lit, '#7c8270', 0.2)}"/><path d="M27.4 56H36.6" stroke="${dark}" stroke-width=".8"/><path d="M19 53.6h4.6M40.6 53.6h4.8" stroke="${dark}" stroke-width="1.2"/><path d="M24 58.6h16M24 61h16" stroke="${dark}" stroke-width=".9"/>`,
    tech: `<path d="M20 50C19 44 23.6 43 25 45.6C26.6 50.6 29.6 53 32 54C34.4 53 37.4 50.6 39 45.6C40.4 43 45 44 44 50C42 55 37 58 32 58.6C27 58 22 55 20 50Z" fill="${hi}"/><path d="M39 45.6C40.4 43 45 44 44 50C42 55 37 58 32 58.6V54C34.4 53 37.4 50.6 39 45.6Z" fill="${mix(hi, c.light, 0.3)}"/><path d="M20 50C19 44 23.6 43 25 45.6C26 49 27.6 51 29.4 52.4C25 52 22 51.4 20 50Z" fill="${dark}"/><path d="M28.6 57v5M35.4 57v5" stroke="#c9ccd8" stroke-width=".55"/>`,
    driver: `<path d="M23 45L17.6 50.4L24.6 61L32 57L25.6 50Z" fill="${hi}"/><path d="M41 45L46.4 50.4L39.4 61L32 57L38.4 50Z" fill="${mix(hi, c.light, 0.36)}"/><path d="M23 45L17.6 50.4L20 54L25.6 50Z" fill="${dark}"/><path d="M28.4 52.6L32 57L35.6 52.6L32 50.6Z" fill="#d9d2c4"/><path d="M32 57V64" stroke="#aeb4c0" stroke-width=".6" stroke-dasharray=".5 .4"/><path d="M9 58L16 54.4M10.4 60.6L17.4 57" stroke="#e0a43a" stroke-width=".9"/>`,
    face: `<path d="M25 46.6L32 56.6L39 46.6L41.4 52L32 64L22.6 52Z" fill="#c9c3d2"/><path d="M25 46.6L32 56.6L28.6 60L22.6 52Z" fill="#7f7a92"/><path d="M23 46.4L16.6 51.4L21.6 55.4L20 57.4L30.6 64L23.4 51Z" fill="${hi}"/><path d="M41 46.4L47.4 51.4L42.4 55.4L44 57.4L33.4 64L40.6 51Z" fill="${mix(hi, c.light, 0.42)}"/><path d="M30.8 56.8L32 55.8L33.2 56.8L32.8 64H31.2Z" fill="${mix('#3a1622', c.light, 0.12)}"/>`,
  }[role] ?? '';
  const ink = m === 'ink' ? `<path d="M4 64C5 55 10 51.6 18.5 49.4C22 48.4 23.4 47 24 45M40 45C40.6 47 42 48.4 45.5 49.4C54 51.6 59 55 60 64" fill="none" stroke="${INK}" stroke-width=".8"/>` : '';
  const soft = m === 'paint' ? `<g clip-path="url(#${id}s)"><path d="M0 64V46H26L20 64Z" fill="#05060b" opacity=".45" filter="url(#${id}f2)"/></g>` : '';
  return `<clipPath id="${id}s"><path d="${body}"/></clipPath><path d="${body}" fill="${base}"/><g clip-path="url(#${id}s)">${folds}</g>${['muscle', 'driver', 'face'].includes(role) ? throat : ''}<g clip-path="url(#${id}s)">${over}</g>${soft}
    <path d="M45.5 49.4C54 51.6 59 55 60 64" stroke="${c.light}" stroke-width="${m === 'ink' ? 0.9 : 0.5}" fill="none" opacity=".85"/>${ink}`;
}

function neck(m, a, g, c, id) {
  const k = Math.min(g.j + 0.2, a.neck + 2), y = g.chin;
  const d = P`M${32 - k} 37V44.6C${32 - k} 47.6 ${32 - k - 2.4} 49 ${32 - k - 5} 50L32 57L${32 + k + 5} 50C${32 + k + 2.4} 49 ${32 + k} 47.6 ${32 + k} 44.6V37Z`;
  return `<clipPath id="${id}n"><path d="${d}"/></clipPath><path d="${d}" fill="${c.mid}"/><g clip-path="url(#${id}n)">
    <path d="${P`M0 30H${32 + k * 0.1}L${31} 57H0Z`}" fill="${c.deep}"/><path d="${P`M${32 - k} 36H${32 + k}V${y - 1}L${32 + 2} ${y + 3.6}L${32 - k} ${y + 4.6}Z`}" fill="${c.deep}" ${m === 'paint' ? `filter="url(#${id}f1)"` : ''}/>
    <path d="${P`M${32 + k - 1.4} 38H${32 + k + 6}V51H${32 + k - 1}Z`}" fill="${c.lit}" opacity=".9"/><path d="${P`M${32 + k - 2.6} ${y - 1}L${33.6} 53.6`}" stroke="${c.shade}" stroke-width=".7"/><path d="M33.4 52.6L39 50.6" stroke="${c.deep}" stroke-width=".5"/></g>${m === 'ink' ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".7"/>` : ''}`;
}

function ear(m, side, a, g, c) {
  const x = 32 + side * (g.w - 0.1 + a.earOut * 0.7), s = a.ear, y = 30.2, lit = side > 0;
  const q = (dx, dy) => P`${x + side * dx * s} ${y + dy * s}`;
  return `<path d="M${q(-0.8, -3)}C${q(0.8, -4.4)} ${q(2.6, -3.4)} ${q(2.3, -0.8)}C${q(2.1, 1)} ${q(1.5, 1.6)} ${q(1.1, 3)}C${q(0.7, 4.1)} ${q(-0.5, 3.8)} ${q(-0.8, 2.6)}Z" fill="${lit ? c.skin : c.shade}" ${m === 'ink' ? `stroke="${INK}" stroke-width=".6"` : ''}/>
    <path d="M${q(0, -2.2)}C${q(1.2, -2.9)} ${q(1.7, -1.6)} ${q(1.3, -0.3)}C${q(1, 0.7)} ${q(0.5, 0.5)} ${q(0.4, 1.7)}L${q(-0.4, 1.4)}Z" fill="${lit ? c.shade : c.deep}"/>${lit ? `<path d="M${q(0.9, -3.4)}C${q(2.5, -3.3)} ${q(2.5, -1.4)} ${q(2.1, -0.2)}C${q(1.9, 1.1)} ${q(1.4, 1.6)} ${q(1, 3)}" stroke="${c.lit}" stroke-width=".7" fill="none"/>` : ''}`;
}

// ---- modelling: where light lands on a head -------------------------------------------------
function modelling(m, a, g, c, id, age) {
  const { w, j, chin } = g, L = 32 - w, R = 32 + w, ex = a.eyeGap, ey = a.eyeY, nt = a.noseTip, nw = a.noseW, my = a.mouthY, mw = a.mouthW, W = a.eyeW;
  const core = P`M0 0H${32 - w * 0.2}C${32 - w * 0.42} 13 ${32 - w * 0.46} 18 ${32 - w * 0.36} ${ey - 5}L${30.4} ${ey - 2.6}L${31.2} ${ey + 1}L${31.2 - nw * 0.25} ${nt - 1.6}L${31.7} ${nt + 0.5}L${31.4} ${my - 0.4}L${30.7} ${my + 2.3}L${31.3} ${chin - 2.4}L${30.6} 52L0 64Z`;
  const patch = P`M${32 - ex - W * 0.7} ${ey + 2.9}L${32 - nw - 1.3} ${ey + 3.1}L${32 - nw - 1.9} ${nt + 0.5}L${32 - ex - 0.7} ${nt - 0.6}Z`; // the lit triangle on the shadow cheek
  const hollow = P`M${32 + mw + 1.3} ${my + 0.8}L${32 + ex + 0.4} ${nt - (a.cheek === 'high' ? 2 : 0.8)}L${R} ${ey + 1.6}L${32 + j + 2} 39.6L${32 + mw + 2.4} ${chin - 2.4}Z`;
  const temple = P`M${R - 2.6} 15L${R} 14V${ey - 1}L${R - 2.8} ${ey - 4}L${R - 3.8} 20Z`;
  const socket = (s) => P`M${32 + s * 1.5} ${ey - 2}Q${32 + s * ex} ${ey - 4.3} ${32 + s * (ex + W + 1.3)} ${ey - 1.8}Q${32 + s * (ex + W + 0.6)} ${ey + 1.8} ${32 + s * ex} ${ey + 2.1}Q${32 + s * 2} ${ey + 1.6} ${32 + s * 1.5} ${ey - 2}Z`;
  const under = P`M${32 - nw - 0.2} ${nt + 0.4}L${32} ${nt - 0.3}L${32 + nw} ${nt + 0.4}L${32 + 0.8} ${nt + 1.5}L${32 - 1.3} ${nt + 1.8}Z`;
  const chinS = P`M${32 - mw * 0.75} ${my + 2.5}Q32 ${my + 1.7} ${32 + mw * 0.75} ${my + 2.4}Q32 ${my + 3.8} ${32 - mw * 0.75} ${my + 2.5}Z`;
  const fore = P`M32.6 13.6Q${32 + w * 0.5} 14 ${32 + w * 0.58} 19.6L${32 + ex} ${ey - 5.4}L32.8 ${ey - 5}Z`;
  const bone = P`M${32 + nw + 1.6} ${ey + 3}L${32 + ex + 1.2} ${ey + 2.6}L${R - 1.8} ${ey + 0.6}L${32 + ex + 2} ${ey + 4.6}L${32 + nw + 1.8} ${nt - 0.6}Z`;
  const bridge = P`M32.3 ${ey - 2}L33.2 ${ey - 1}L33 ${nt - 2.6}L33.6 ${nt - 1}L32.6 ${nt - 0.5}L31.9 ${nt - 2.4}Z`;
  const chinH = P`M32.2 ${chin - 2.6}Q34 ${chin - 2.8} 34.4 ${chin - 1.8}Q33.6 ${chin - 0.8} 32.2 ${chin - 1}Z`;
  const line = [];
  if (age >= 28) { const o = Math.min(0.8, (age - 22) / 26); line.push(`<path d="${P`M${32 + nw + 0.7} ${nt - 0.2}Q${32 + mw + 1.4} ${my - 1.6} ${32 + mw + 1.1} ${my + 1}M${32 - nw - 0.7} ${nt - 0.2}Q${32 - mw - 1.4} ${my - 1.6} ${32 - mw - 1.1} ${my + 1}`}" stroke="${c.shade}" stroke-width=".4" opacity="${n(o)}" fill="none"/>`); }
  if (age >= 38) line.push(`<path d="${P`M29 ${ey - 7.3}Q32.4 ${ey - 7.9} 36.6 ${ey - 7.2}M${32 + ex + W + 0.7} ${ey - 0.4}l1.4 -.5M${32 + ex + W + 0.7} ${ey + 0.3}l1.4 .4`}" stroke="${c.shade}" stroke-width=".32" opacity=".7" fill="none"/>`);
  const rim = `<g clip-path="url(#${id}r)"><path d="${headD(g)}" fill="none" stroke="${c.lit}" stroke-width="${m === 'paint' ? 2.2 : 3}" ${m === 'paint' ? `filter="url(#${id}f0)"` : ''}/><path d="${headD(g)}" fill="none" stroke="${c.glow}" stroke-width="${m === 'ink' ? 1.5 : 0.9}" opacity=".85"/></g><g clip-path="url(#${id}l)"><path d="${headD(g)}" fill="none" stroke="${c.bounce}" stroke-width="1.3" opacity="${m === 'ink' ? 0 : 0.8}"/></g>`;
  if (m === 'cut') {
    return `<path d="${core}" fill="${c.shade}"/><path d="${P`M0 0H${L + 2.2}L${L + 2.8} ${ey - 3}L${L + 3.4} ${ey + 5}L${32 - j + 1.2} ${my}L${30} 52L0 64Z`}" fill="${c.deep}" opacity=".6"/><path d="${patch}" fill="${c.mid}"/>
      <path d="${socket(-1)}" fill="${c.deep}" opacity=".75"/><path d="${socket(1)}" fill="${c.mid}"/><path d="${hollow}" fill="${c.mid}" opacity="${a.cheek === 'soft' ? 0.55 : 0.95}"/><path d="${temple}" fill="${c.mid}" opacity=".8"/>
      <path d="${fore}" fill="${c.hi}" opacity=".5"/><path d="${bone}" fill="${c.hi}" opacity=".75"/><path d="${bridge}" fill="${c.hi}"/><path d="${under}" fill="${c.deep}"/><path d="${chinS}" fill="${c.shade}" opacity=".9"/><path d="${chinH}" fill="${c.hi}" opacity=".6"/>${line.join('')}${rim}`;
  }
  if (m === 'ink') {
    let hatch = ''; // strokes across the edge of the shadow
    for (let y = 15; y < chin - 1; y += 1.15) if (y < ey - 5.4) hatch += P`M${32 - w * 0.5} ${y + 1.2}L${32 - w * (y < ey ? 0.12 : 0.02) + (y % 2.3 > 1.15 ? 0.7 : 0)} ${y - 0.6}`;
    return `<path d="${socket(1)}" fill="${c.mid}"/><path d="${hollow}" fill="url(#${id}dot)"/><path d="${temple}" fill="url(#${id}dot)"/><path d="${bone}" fill="${c.hi}" opacity=".8"/><path d="${fore}" fill="${c.hi}" opacity=".45"/>
      <path d="${core}" fill="${c.deep}"/><path d="${patch}" fill="${c.skin}"/><path d="${hatch}" stroke="${c.deep}" stroke-width=".42" fill="none"/><path d="${P`M0 0H${L + 3}L${L + 2.6} ${ey}L${32 - j} ${my + 1}L30 52L0 64Z`}" fill="${INK}" opacity=".72"/>
      <path d="${bridge}" fill="${c.hi}"/><path d="${under}" fill="${INK}" opacity=".85"/><path d="${chinS}" fill="${c.deep}"/>${line.join('').replaceAll(c.shade, INK)}${rim}`;
  }
  return `<g filter="url(#${id}f1)"><path d="${core}" fill="${c.shade}"/><path d="${P`M0 0H${L + 3.4}L${L + 4} ${ey + 4}L${32 - j + 2} ${my + 1}L30 52L0 64Z`}" fill="${c.deep}" opacity=".85"/><path d="${hollow}" fill="${c.mid}"/><path d="${temple}" fill="${c.mid}"/><path d="${fore}" fill="${c.hi}" opacity=".6"/></g>
    <g filter="url(#${id}f0)"><path d="${patch}" fill="${c.mid}" opacity=".9"/><path d="${socket(-1)}" fill="${c.deep}" opacity=".8"/><path d="${socket(1)}" fill="${c.mid}"/><path d="${bone}" fill="${c.hi}" opacity=".8"/><path d="${P`M${32 + nw + 2} ${nt - 2.4}h3.4v2.4h-3.4z`}" fill="#c8483f" opacity=".22"/><path d="${chinS}" fill="${c.shade}"/><path d="${chinH}" fill="${c.hi}" opacity=".7"/><path d="${under}" fill="${c.deep}"/></g>
    <path d="${bridge}" fill="${c.hi}" opacity=".85" filter="url(#${id}fx)"/><rect width="64" height="64" filter="url(#${id}skin)" opacity=".13"/><g filter="url(#${id}fx)">${line.join('')}</g>${rim}`;
}

// ---- features -------------------------------------------------------------------------------
function eye(m, side, a, st, c, id, iris) {
  const cx = 32 + side * a.eyeGap, y = a.eyeY, W = a.eyeW * 0.55 + 1.35;
  const dead = !st.tired && st.expression === 'dead', stress = !st.tired && st.expression === 'stressed';
  const h = (0.72 + a.eyeH * 0.42) * (st.tired ? 0.2 : dead ? 0.3 : stress ? 0.72 : 1), l = 0.62;
  const O = [cx + side * W, y - a.eyeTilt * 0.55 - 0.1], I = [cx - side * W, y + 0.35 + a.eyeTilt * 0.15];
  const up = P`C${cx + side * W * 0.55} ${y - h * 1.5} ${cx - side * W * 0.45} ${y - h * 1.55} ${I[0]} ${I[1]}`, low = P`C${cx - side * W * 0.4} ${y + l * 1.5} ${cx + side * W * 0.5} ${y + l * 1.6} ${O[0]} ${O[1]}`;
  const d = P`M${O[0]} ${O[1]}` + up + low + 'Z', k = `${id}e${side + 1}`, sh = side < 0, r = 1.28, ix = cx + 0.22, iy = y - (st.tired ? 0 : 0.18);
  const white = mix('#ece6dc', sh ? c.deep : c.skin, sh ? 0.5 : 0.18);
  const lid = a.lid === 'mono' ? '' : P`M${O[0] - side * 0.1} ${O[1] - (a.lid === 'hooded' ? 0.35 : 0.8)}C${cx + side * W * 0.55} ${y - h * 1.5 - 1} ${cx - side * W * 0.45} ${y - h * 1.55 - 0.95} ${I[0] + side * 0.4} ${I[1] - 0.8}`;
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${white}"/><g clip-path="url(#${k})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${r}" fill="${mix(iris, '#06060a', 0.62)}"/><circle cx="${n(ix)}" cy="${n(iy + 0.12)}" r="${r - 0.28}" fill="${iris}"/>${dead ? '' : `<path d="${P`M${ix - 0.75} ${iy + 0.35}A.85 .85 0 0 0 ${ix + 0.75} ${iy + 0.35}`}" stroke="${mix(iris, c.light, 0.55)}" stroke-width=".32" fill="none"/>`}<circle cx="${n(ix)}" cy="${n(iy)}" r=".52" fill="#050507"/><path d="${P`M${O[0]} ${O[1]}`}${up}${P`L${I[0]} ${y - 3}H${O[0]}Z`}" transform="translate(0 .38)" fill="#0a0810" opacity=".38"/></g>
    ${dead ? '' : `<circle cx="${n(ix + 0.42)}" cy="${n(iy - 0.42)}" r="${st.tired || stress ? 0.22 : 0.3}" fill="#fff" opacity="${sh ? 0.8 : 1}"/>`}
    <path d="${P`M${O[0] + side * 0.45} ${O[1] - 0.45}C${cx + side * W * 0.55} ${y - h * 1.5 - 0.62} ${cx - side * W * 0.45} ${y - h * 1.55 - 0.42} ${I[0]} ${I[1]}`}${P`C${cx - side * W * 0.45} ${y - h * 1.55} ${cx + side * W * 0.55} ${y - h * 1.5} ${O[0]} ${O[1]}Z`}" fill="${m === 'ink' ? INK : mix(c.line, '#050308', 0.55)}"/>
    <path d="${P`M${O[0]} ${O[1]}C${cx + side * W * 0.5} ${y + l * 1.6} ${cx - side * W * 0.4} ${y + l * 1.5} ${I[0]} ${I[1]}`}" stroke="${m === 'ink' ? INK : c.line}" stroke-width=".22" fill="none" opacity=".75"/>
    ${lid ? `<path d="${lid}" stroke="${m === 'ink' ? INK : sh ? c.line : c.shade}" stroke-width="${a.lid === 'hooded' ? 0.6 : 0.34}" fill="none"/>` : ''}
    ${st.tired || dead ? `<path d="${P`M${O[0] + side * 0.3} ${O[1] - 0.3}C${cx + side * W * 0.55} ${y - 2.5} ${cx - side * W * 0.45} ${y - 2.5} ${I[0]} ${I[1]}C${cx - side * W * 0.45} ${y - h * 1.55} ${cx + side * W * 0.55} ${y - h * 1.5} ${O[0] + side * 0.3} ${O[1] - 0.3}Z`}" fill="${sh ? c.shade : c.mid}"/>` : ''}
    ${st.tired ? `<path d="${P`M${I[0]} ${I[1] + 0.8}Q${cx} ${y + 1.8} ${O[0]} ${O[1] + 1}Q${cx} ${y + 4.6} ${I[0]} ${I[1] + 0.8}Z`}" fill="#3a1f3c" opacity=".5"/>` : ''}
    ${st.tired || a.lid === 'deep' ? `<path d="${P`M${I[0]} ${I[1] + 1}Q${cx} ${y + 2.6} ${O[0]} ${O[1] + 1.4}`}" stroke="${c.deep}" stroke-width="${st.tired ? 0.8 : 0.4}" fill="none" opacity=".75"/>` : ''}`;
}

function brow(m, side, a, st, c, d) {
  const cx = 32 + side * a.eyeGap, i = [cx - side * 2.7, a.eyeY - 3 + a.browY * 0.7], o = [cx + side * (a.eyeW + 1.1), a.eyeY - 3.1 + a.browY * 0.7], t = 0.55 + a.browT * 0.32;
  const di = st.tired ? 0.5 : st.expression === 'stressed' ? 0.8 : st.expression === 'smirk' && side > 0 ? -0.6 : 0, mx = cx + side * 0.9, my = (i[1] + o[1]) / 2 - a.browArch * 0.75 - 0.4;
  const fill = mix(c.hair, '#0a0708', 0.55);
  let hairs = '';
  const count = m === 'paint' ? 17 : m === 'cut' ? 5 : 0;
  for (let k = 0; k < count; k++) { const u = k / count, x = i[0] + (o[0] - i[0]) * u, y = i[1] + di * (1 - u) + (my - i[1]) * 1.05 * Math.sin(u * Math.PI * 0.8) + d.span(-0.1, t * 0.5); hairs += P`M${x} ${y + t * 0.35}l${side * d.span(0.5, 1)} ${-d.span(0.5, 0.95) * (1 - u * 0.8)}`; }
  return `<path d="${P`M${i[0]} ${i[1] + di - t * 0.4}Q${mx} ${my - t * 0.55} ${o[0]} ${o[1]}Q${mx} ${my + t * 0.6} ${i[0] + side * 0.2} ${i[1] + di + t * 0.75}Z`}" fill="${m === 'ink' ? INK : fill}" opacity="${m === 'paint' ? 0.72 : 1}"/>${hairs ? `<path d="${hairs}" stroke="${fill}" stroke-width="${m === 'paint' ? 0.2 : 0.3}" fill="none"/>` : ''}`;
}

function nose(m, a, c) {
  const nt = a.noseTip, w = a.noseW, k = m === 'ink' ? INK : c.line, broad = a.bridge === 'broad' ? 0.45 : 0;
  return `<path d="${P`M${32 - w * 0.75} ${nt + 0.55}q.5 -.55 1.1 .1q-.5 .4 -1.1 -.1ZM${32 + w * 0.75} ${nt + 0.5}q-.5 -.55 -1.1 .1q.5 .4 1.1 -.1Z`}" fill="${k}"/>
    <path d="${P`M${32 + w * 0.7} ${nt - 1.4}Q${32 + w + 0.75 + broad} ${nt - 0.9} ${32 + w + 0.2 + broad} ${nt + 0.4}`}" stroke="${m === 'ink' ? INK : c.shade}" stroke-width="${m === 'ink' ? 0.36 : 0.42}" fill="none" stroke-linecap="round"/>
    ${a.bridge === 'hooked' ? `<path d="${P`M32.5 ${a.eyeY + 1.4}Q34 ${(a.eyeY + nt) / 2} 33 ${nt - 1.8}`}" stroke="${c.mid}" stroke-width=".5" fill="none"/>` : ''}<ellipse cx="32.9" cy="${n(nt - 0.95)}" rx="${a.bridge === 'button' ? 0.75 : 0.45}" ry=".42" fill="#fff" opacity="${m === 'ink' ? 0.45 : 0.4}"/>`;
}

function mouth(m, a, st, c) {
  const w = a.mouthW + 0.8, y = a.mouthY, u = 0.55 + a.upper * 0.55, lo = 0.8 + a.lower * 0.42, k = m === 'ink' ? INK : c.line;
  const r = !st.tired && st.expression === 'smirk' ? -0.8 : st.tired ? 0.3 : 0, s = st.tired ? 0.35 : -0.12, stress = !st.tired && st.expression === 'stressed';
  const mid = P`C${32 - w * 0.55} ${y + 0.3} ${32 - w * 0.25} ${y + 0.05} 32 ${y + 0.28}C${32 + w * 0.25} ${y + 0.05} ${32 + w * 0.55} ${y + 0.3 + r * 0.3} ${32 + w} ${y + s + r}`;
  return `<path d="${P`M${32 - w} ${y + s}Q${32 - w * 0.4} ${y - u * 0.8} ${31.2} ${y - u}Q32 ${y - u * 0.55} 32.8 ${y - u}Q${32 + w * 0.4} ${y - u * 0.8} ${32 + w} ${y + s + r}Q32 ${y + 0.6} ${32 - w} ${y + s}Z`}" fill="${c.lipU}"/>
    <path d="${P`M${32 - w} ${y + s}Q32 ${y + 0.2} ${32 + w} ${y + s + r}Q${32 + w * 0.45} ${y + lo * 1.25} 32 ${y + lo * 1.2}Q${32 - w * 0.45} ${y + lo * 1.25} ${32 - w} ${y + s}Z`}" fill="${c.lipL}"/><path d="${P`M${32 - w} ${y + s}Q32 ${y + 0.2} 31.4 ${y + lo * 1.2}Q${32 - w * 0.45} ${y + lo * 1.25} ${32 - w} ${y + s}Z`}" fill="${c.deep}" opacity=".28"/>
    <path d="${P`M32.5 ${y + lo * 0.62}Q33.4 ${y + lo * 0.42} ${32 + w * 0.5} ${y + lo * 0.5 + r * 0.3}`}" stroke="${mix(c.lipL, '#ffd9c4', 0.5)}" stroke-width=".32" fill="none" opacity=".8" stroke-linecap="round"/>
    ${stress ? `<rect x="${n(32 - w * 0.75)}" y="${n(y - 0.45)}" width="${n(w * 1.5)}" height="1.05" rx=".3" fill="#e4dccf"/><path d="${P`M31 ${y - 0.4}v.95M32.2 ${y - 0.4}v.95M33.4 ${y - 0.4}v.95`}" stroke="#8d857a" stroke-width=".2"/>` : ''}
    <path d="${P`M${32 - w} ${y + s}`}${mid}" stroke="${k}" stroke-width="${m === 'ink' ? 0.62 : 0.45}" fill="none" stroke-linecap="round"/><path d="${P`M${32 + w} ${y + s + r}l.35 ${st.tired ? 0.3 : -0.12}M${32 - w} ${y + s}l-.35 ${st.tired ? 0.3 : -0.12}`}" stroke="${k}" stroke-width=".4" stroke-linecap="round" opacity=".7"/>`;
}

// ---- hair -----------------------------------------------------------------------------------
function hair(m, f, c, g, d, id) {
  const { w } = g, L = 32 - w, R = 32 + w, s = f.hair, out = { back: '', top: '' };
  if (s === 'bald') { out.top = `<path d="${P`M${32 + w * 0.15} 13.4Q${R - 2.4} 13.6 ${R - 1.6} 21`}" stroke="${c.hi}" stroke-width="${m === 'paint' ? 1.4 : 1}" fill="none" opacity=".6" stroke-linecap="round" ${m === 'paint' ? `filter="url(#${id}f0)"` : ''}/>`; return out; }
  const tone = (x) => (x > 32 + w * 0.42 ? d.pick([c.hairL, c.hairL, c.hairM]) : x < 32 - w * 0.25 ? d.pick([c.hairD, c.hairD, c.hair]) : d.pick([c.hair, c.hairM, c.hairM, c.hairD]));
  const amount = { cut: 1, ink: 0.7, paint: 2.6 }[m], thick = { cut: 1, ink: 0.8, paint: 0.5 }[m];
  const edge = m === 'ink' ? `stroke="${INK}" stroke-width=".7"` : '';
  const base = m === 'ink' ? mix(c.hair, INK, 0.45) : c.hair;
  const draw = (locks) => { const by = {}; for (const [k, p] of locks) (by[k] ??= []).push(p); return Object.entries(by).map(([k, p]) => `<path d="${p.join('')}" fill="${k}"/>`).join(''); };
  const v = { long: 2.2, bob: 2.2, undercut: 3.6, locs: 2.4, fiber: 2.4, bun: 0.8, slick: 0.4 }[s] ?? 1.7;
  if (s === 'buzz') {
    const cap = P`M${L - 0.1} 26.4C${L - 0.7} 16 ${L + 1} 10 32 9.7C${R - 1} 10 ${R + 0.7} 16 ${R + 0.1} 26L${R - 1.4} 21.6Q${R - 3} 18.4 ${32 + w * 0.5} 17.8Q32 16.9 ${32 - w * 0.5} 17.9Q${L + 2.4} 18.8 ${L + 1.4} 22Z`;
    const rows = { D: '', M: '', L: '' };
    for (let k = 0; k < 330 * Math.min(1.5, amount); k++) { const x = d.span(L, R), y = d.span(9.8, 25); const q = (x - 32) / w; if (y > 17.4 + q * q * 7 || y < 9.6 + q * q * 8) continue; rows[q > 0.4 ? 'L' : q < -0.2 ? 'D' : d.r() < 0.5 ? 'M' : 'D'] += P`M${x} ${y}l${q * 0.5} ${-0.7 + Math.abs(q) * 1.1}`; }
    out.top = `<path d="${cap}" fill="${base}" opacity="${m === 'ink' ? 0.95 : 0.72}" ${m === 'paint' ? `filter="url(#${id}fx)"` : ''}/>${[['D', c.hairD], ['M', c.hairM], ['L', c.hairL]].map(([k, col]) => `<path d="${rows[k]}" stroke="${col}" stroke-width=".28" fill="none"/>`).join('')}`;
    return out;
  }
  if (s === 'curls') {
    const curls = []; for (let k = 0; k < 150; k++) { const x = d.span(L - 1.4, R + 1.4), q = (x - 32) / (w + 1.4); curls.push([x, d.span(6.6 + q * q * 11, 17.4 + q * q * 8.5)]); }
    for (let k = 0; k < 80; k++) { const t = d.span(Math.PI * 0.98, Math.PI * 2.02), r = d.span(0.72, 1.12); curls.push([32 + Math.cos(t) * (w + 2) * r, 20.5 + Math.sin(t) * 13.6 * r + (Math.abs(Math.cos(t)) > 0.86 ? d.span(0, 7) : 0)]); }
    const keep = curls.filter(([x, y]) => y < 17.6 + ((x - 32) / w) ** 2 * 6 || Math.abs(x - 32) > w - 0.6);
    out.back = `<path d="${P`M${L - 2.6} 31C${L - 5} 3 ${R + 5} 3 ${R + 2.6} 31Z`}" fill="${c.hairD}" ${edge}/>`;
    out.top = `<path d="${P`M${L - 0.6} 26C${L - 2} 10 ${L + 4} 7 32 7C${R - 4} 7 ${R + 2} 10 ${R + 0.6} 26Q${R - 2} 18.6 32 17.6Q${L + 2} 18.6 ${L - 0.6} 26Z`}" fill="${base}"/>` + keep.map(([x, y]) => { const r = d.span(0.9, 1.7); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${tone(x)}" ${m === 'ink' ? `stroke="${INK}" stroke-width=".3"` : ''}/><path d="${P`M${x - r * 0.6} ${y}A${r * 0.6} ${r * 0.6} 0 0 1 ${x + r * 0.5} ${y - r * 0.2}`}" stroke="${x > 34 ? c.glow : c.hairM}" stroke-width=".25" fill="none" opacity=".6"/>`; }).join('');
    return out;
  }
  const mass = P`M${L - 0.9} 27.5C${L - 2} 17 ${L + 0.6} ${9.4 - v} 32 ${8.8 - v}C${R - 0.6} ${9.4 - v} ${R + 2} 16.6 ${R + 0.9} 27C${R - 0.2} 23 ${R - 1.4} 20.6 ${R - 3.6} 19C${34} 17.4 30 17.8 27.4 18.6C24 19.6 ${L + 1.8} 21 ${L - 0.9} 27.5Z`;
  const locks = [], up = s === 'bun' || s === 'slick';
  const N = Math.round(34 * amount);
  for (let i = 0; i < N; i++) {
    const k = i / N, t = d.span(0.35, 0.75) * thick;
    if (up) { const x = L + 1 + (2 * w - 2) * d.r(), q = (x - 32) / w; locks.push([tone(x), lock(x, 18.4 + q * q * 6.4, 32 + q * w * 1.12, 12.6 - v * 0.5 + Math.abs(q) * 3, 32 + q * w * 0.35, 9.4 - v, t)]); continue; }
    const px = 27.6 + d.span(-0.5, 0.5), py = 9.6 - v * 0.75 + k * 7;
    if (i % 3) locks.push([tone(32 + w * (0.95 - k * 0.7)), lock(px, py, R + 0.4 - k * w * 0.9, 9.2 - v + k * 8.6, R + 0.7 - k * 4.4, 26 - k * 6.6 + d.span(-0.8, 1.2), t * 1.25)]);
    else locks.push([tone(32 - w * (0.95 - k * 0.5)), lock(px, py, L - 0.2 + k * 4, 9.8 - v + k * 8, L - 0.5 + k * 3.4, 26.4 - k * 5 + d.span(-0.6, 0.9), t * 1.2)]);
  }
  const hang = (y1, spread, wave) => {
    const back = P`M${L - 1.6} 24C${L - 3} 5 ${R + 3} 5 ${R + 1.6} 24C${R + 2.4} 32 ${R + spread} ${y1 - 8} ${R + spread - 0.6} ${y1}L${R - 4} ${y1 + 0.5}L${R - 3} 34H${L + 3}L${L + 4} ${y1 + 0.5}L${L - spread + 0.6} ${y1}C${L - spread} ${y1 - 8} ${L - 2.4} 32 ${L - 1.6} 24Z`;
    const st = []; for (let i = 0; i < 22 * amount; i++) { const sd = i % 2 ? 1 : -1, o = d.span(-1.8, spread - 0.4), x = 32 + sd * (w + o * 0.5); st.push([tone(x), lock(x, d.span(18, 26), 32 + sd * (w + o + wave * d.span(-0.4, 1.4)), y1 * 0.72, 32 + sd * (w + o * 1.05), y1 + d.span(-2, 1.4), d.span(0.4, 0.9) * thick)]); }
    return `<path d="${back}" fill="${c.hairD}" ${edge}/>${draw(st)}`;
  };
  if (s === 'long') out.back = hang(56, 3.6, 1.6);
  if (s === 'bob') out.back = hang(42.5, 2.8, 1);
  if (s === 'locs' || s === 'fiber') {
    let ropes = ''; const rope = (x0, y0, x1, y1, t) => { const col = tone(x1); let k = `<path d="${P`M${x0} ${y0}Q${x1 + (x1 > 32 ? 0.8 : -0.8)} ${(y0 + y1) / 2 - 3} ${x1} ${y1}`}" stroke="${m === 'ink' ? INK : c.hairD}" stroke-width="${t + 0.6}" fill="none" stroke-linecap="round"/><path d="${P`M${x0} ${y0}Q${x1 + (x1 > 32 ? 0.8 : -0.8)} ${(y0 + y1) / 2 - 3} ${x1} ${y1}`}" stroke="${col}" stroke-width="${t}" fill="none" stroke-linecap="round" stroke-dasharray="1 .28"/>`; if (s === 'fiber') k += `<circle cx="${n(x1)}" cy="${n(y1)}" r=".8" fill="${c.chrome}"/>`; return k; };
    for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1; ropes += rope(32 + sd * (w - 2), 16 + i * 0.6, 32 + sd * (w + 0.2 + (i % 6) * 0.75), d.span(46, 57), 1.5); }
    out.back = `<path d="${P`M${L - 2} 24C${L - 3} 6 ${R + 3} 6 ${R + 2} 24L${R + 2} 40H${L - 2}Z`}" fill="${c.hairD}"/>${ropes}`;
    let crown = ''; for (let i = 0; i < 15; i++) { const q = -1 + (2 * i) / 14, x = 32 + q * (w - 0.4); crown += rope(32 + q * 4, 8.6 - v * 0.6, x, 16.4 + q * q * 9.6, 1.55); }
    out.top = `<path d="${mass}" fill="${c.hairD}"/>${crown}`; return out;
  }
  const bun = s === 'bun' ? `<circle cx="32.6" cy="6.4" r="4.3" fill="${base}" ${edge}/>${draw(Array.from({ length: Math.round(9 * amount) }, (_, i) => { const y = 3 + (i / (9 * amount)) * 6.4; return [tone(28.4 + (i % 5) * 2), lock(28.8, y + 0.8, 32.6, y - 1.4 + d.span(-0.5, 0.5), 36.4, y + 0.6, 0.4 * thick)]; }))}<path d="M29 10.2Q32.6 11.4 36.2 10" stroke="${c.chrome}" stroke-width=".7" fill="none"/>` : '';
  const under = s === 'undercut';
  const m2 = under ? P`M${L + 3} 21C${L + 1} 9 ${L + 4} 4.6 32 4.6C${R - 0.4} 5 ${R + 2.4} 15 ${R + 0.9} 27C${R - 0.4} 22.6 ${R - 2} 20 ${R - 4} 18.8C33 17.8 30 19 ${L + 3} 21Z` : mass;
  let fringe = ''; // loose locks over the hairline, so hair ends in ends
  if (!up) { const fr = []; for (let i = 0; i < 9 * Math.min(1.8, amount); i++) { const x = 26 + d.r() * 11, y = 16 + d.r(); fr.push([d.pick([c.hair, c.hairD, x > 34 ? c.hairL : c.hairM]), lock(x, y - 2, x + 1.6, y, x + d.span(1.4, 3.2), y + d.span(3, 5.2), d.span(0.3, 0.6) * thick)]); } fringe = draw(fr); }
  else { let baby = ''; for (let i = 0; i < 12; i++) { const x = L + 1.6 + (2 * w - 3.2) * d.r(), q = (x - 32) / w; baby += P`M${x} ${17.8 + q * q * 6}q${q * 0.5} .9 ${d.span(-0.7, 0.7)} ${d.span(0.9, 1.7)}`; } fringe = `<path d="${baby}" stroke="${c.hair}" stroke-width=".2" fill="none"/>`; }
  let shaved = ''; if (under) { let p = ''; for (let i = 0; i < 90; i++) p += P`M${d.span(L, L + 3.6)} ${d.span(14.6, 26)}l-.1 .6`; shaved = `<g clip-path="url(#${id}h)"><path d="${P`M${L - 1} 14H${L + 4}L${L + 2.6} 27H${L - 1}Z`}" fill="${c.hairD}" opacity=".5"/><path d="${p}" stroke="${c.hairD}" stroke-width=".22"/></g>`; }
  const cast = `<path d="${m2}" transform="translate(-.5 1.5)" fill="${c.deep}" opacity=".55" clip-path="url(#${id}h)" ${m === 'paint' ? `filter="url(#${id}f0)"` : ''}/>`;
  out.top = `${shaved}${cast}${bun}<clipPath id="${id}m"><path d="${m2}"/></clipPath><path d="${m2}" fill="${base}" ${edge}/><g clip-path="url(#${id}m)">${f.splitDye ? `<rect width="32" height="64" fill="${f.splitDye}"/>` : ''}<g ${f.splitDye ? 'opacity=".55"' : ''}>${draw(locks)}</g></g>${fringe}
    <path d="${P`M${32 + w * 0.3} ${9.7 - v}C${R - 0.4} ${10.4 - v} ${R + 1.9} 16.8 ${R + 0.8} 26`}" stroke="${c.glow}" stroke-width="${m === 'ink' ? 0.8 : 0.45}" fill="none" opacity=".8" stroke-linecap="round"/>`;
  return out;
}

function facial(m, f, c, g, a, d, id) {
  if (!f.facialHair && !f.stubble) return '';
  const { w, j, chin } = g, my = a.mouthY, mw = a.mouthW + 0.8, L = 32 - w, R = 32 + w, count = { cut: 70, ink: 60, paint: 330 }[m];
  let s = '';
  const inBeard = (x, y) => { const q = Math.abs(x - 32); const mouth = q < mw + 0.4 && y > my - 0.9 && y < my + 1.9; const top = q > w - 2.6 ? 30 : q > mw + 1.4 ? 37.6 + (w - q) * 0.5 - 1.6 : my - 2.1; return !mouth && y > top; };
  if (f.stubble && !f.facialHair) { let p = ''; for (let i = 0; i < count * 1.4; i++) { const x = d.span(L, R), y = d.span(34, chin + 1); if (inBeard(x, y)) p += P`M${x} ${y}l.05 .35`; } return `<g clip-path="url(#${id}h)"><path d="${p}" stroke="${c.hairD}" stroke-width=".26" opacity=".75"/></g>`; }
  const ink = m === 'ink' ? mix(c.hair, INK, 0.45) : mix(c.hair, '#0a0708', 0.18);
  const tash = P`M${32 - mw} ${my + 0.5}Q${32 - mw * 0.5} ${my - 2.3} 32 ${my - 1.5}Q${32 + mw * 0.5} ${my - 2.3} ${32 + mw} ${my + 0.5}Q${32 + mw * 0.4} ${my - 0.9} 32 ${my - 0.6}Q${32 - mw * 0.4} ${my - 0.9} ${32 - mw} ${my + 0.5}Z`;
  if (f.facialHair === 'beard') {
    s += `<path fill-rule="evenodd" d="${P`M${L + 0.1} 29.4L${L + 1.8} 30.4Q${L + 2.6} 36 ${32 - mw - 1.4} 38.2Q${32 - mw * 0.6} ${my - 2.4} 32 ${my - 1.6}Q${32 + mw * 0.6} ${my - 2.4} ${32 + mw + 1.4} 38.2Q${R - 2.6} 36 ${R - 1.8} 30.4L${R - 0.1} 29.4C${R - 0.1} 35 ${32 + j + 2.2} 38 ${32 + j + 1} 41.6Q${32 + g.c + 1.6} ${chin + 2.6} 32 ${chin + 3.2}Q${32 - g.c - 1.6} ${chin + 2.6} ${32 - j - 1} 41.6C${32 - j - 2.2} 38 ${L + 0.1} 35 ${L + 0.1} 29.4ZM${32 - mw + 0.4} ${my + 0.2}Q32 ${my - 1.7} ${32 + mw - 0.4} ${my + 0.2}Q${32 + mw * 0.6} ${my + 2} 32 ${my + 2}Q${32 - mw * 0.6} ${my + 2} ${32 - mw + 0.4} ${my + 0.2}Z`}" fill="${ink}" opacity="${m === 'paint' ? 0.8 : 0.96}" ${m === 'ink' ? `stroke="${INK}" stroke-width=".5"` : ''}/>`;
    const by = {}; for (let i = 0; i < count * 2; i++) { const x = d.span(L, R), y = d.span(30, chin + 1.6), q = (x - 32) / w; if (!inBeard(x, y) || (y > 40 && Math.abs(x - 32) > j + 1 - (y - 41) * 0.7)) continue; const col = q > 0.38 ? c.hairL : q < -0.2 ? c.hairD : d.pick([c.hairM, c.hairD, c.hair]); by[col] = (by[col] ?? '') + P`M${x} ${y}q${q * 0.4} .7 ${-q * 0.4} ${d.span(1, 1.9)}`; }
    s += Object.entries(by).map(([k, p]) => `<path d="${p}" stroke="${k}" stroke-width="${m === 'paint' ? 0.22 : 0.4}" fill="none" stroke-linecap="round"/>`).join('');
  } else {
    if (['pencil', 'goatee', 'droop'].includes(f.facialHair)) s += `<path d="${tash}" fill="${ink}"/>`;
    if (f.facialHair === 'droop') s += `<path d="${P`M${32 - mw} ${my}l-.2 4.4l.9 -.4l.2 -3.6ZM${32 + mw} ${my}l.2 4.4l-.9 -.4l-.2 -3.6Z`}" fill="${ink}"/>`;
    if (['goatee', 'soul'].includes(f.facialHair)) s += `<path d="${f.facialHair === 'soul' ? P`M31.2 ${my + 2}h1.6L32 ${my + 3.8}Z` : P`M30.4 ${my + 2.4}Q32 ${my + 1.8} 33.6 ${my + 2.4}L34 ${chin - 0.4}Q32 ${chin + 2.4} 30 ${chin - 0.4}Z`}" fill="${ink}"/>`;
  }
  return s;
}

// ---- street hardware and marks -------------------------------------------------------------
function chrome(m, f, st, c, g, a, id) {
  const R = 32 + g.w, col = c.chrome, on = n(0.7 + st.load * 0.3), ey = a.eyeY, steel = '#77818f', dk = '#171b23';
  const glow = (d, t = 0.4) => `<path d="${d}" stroke="${col}" stroke-width="${t * 4.5}" fill="none" opacity="${n(0.14 + st.load * 0.2)}" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${t}" fill="none" opacity="${on}" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${t * 0.35}" fill="none" opacity=".7"/>`;
  const screw = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r=".38" fill="${steel}"/><path d="${P`M${x - 0.24} ${y}h.48`}" stroke="${dk}" stroke-width=".14"/>`;
  if (f.visor) {
    const L = 32 - g.w, d = P`M${L - 1.4} ${ey - 3}L32 ${ey - 3.7}L${R + 1.4} ${ey - 3}L${R + 0.9} ${ey + 1.4}L${R - 4} ${ey + 2.6}L33.4 ${ey + 1.7}L32 ${ey + 0.7}L30.6 ${ey + 1.7}L${L + 4} ${ey + 2.6}L${L - 0.9} ${ey + 1.4}Z`;
    return `<path d="${d}" transform="translate(-.3 1.1)" fill="${c.deep}" opacity=".7"/><clipPath id="${id}v"><path d="${d}"/></clipPath><path d="${d}" fill="#0a0d14" stroke="${m === 'ink' ? INK : '#2d3442'}" stroke-width=".6"/><g clip-path="url(#${id}v)"><path d="${P`M34 ${ey - 5}H${R + 2}V${ey + 4}H31Z`}" fill="${c.light}" opacity=".2"/><path d="${P`M37 ${ey - 5}h3.4l-3 9h-3.4zM42 ${ey - 5}h1l-3 9h-1z`}" fill="#fff" opacity=".2"/>${glow(P`M${L} ${ey - 1.7}L32 ${ey - 2.3}L${R} ${ey - 1.7}`, 0.4)}<path d="${P`M${L + 3} ${ey + 0.6}h2.4M${L + 6} ${ey + 0.6}h.8M${R - 6} ${ey + 0.4}h1.2M${R - 4.4} ${ey + 0.4}h2M${R - 6} ${ey + 1.2}h2.6`}" stroke="${c.light}" stroke-width=".3" opacity=".9"/></g>${screw(L - 0.2, ey - 0.6)}${screw(R + 0.2, ey - 0.6)}`;
  }
  if (f.chrome === 'cybereye' || f.chrome === 'half') {
    const x = 32 + a.eyeGap; return `<path d="${P`M${x - 3.3} ${ey - 2}L${x + 1} ${ey - 3}L${R - 0.6} ${ey - 3.4}V${ey + 0.6}L${x + 2.4} ${ey + 2.6}L${x - 2.2} ${ey + 2.3}Z`}" fill="${steel}" stroke="${dk}" stroke-width=".4"/><path d="${P`M${x + 1} ${ey - 3}L${R - 0.6} ${ey - 3.4}V${ey - 1}L${x + 3} ${ey - 1.2}Z`}" fill="${mix(steel, c.light, 0.55)}"/><circle cx="${n(x)}" cy="${n(ey)}" r="2.35" fill="${dk}" stroke="#aeb7c4" stroke-width=".4"/><circle cx="${n(x)}" cy="${n(ey)}" r="1.55" fill="${mix(col, dk, 0.6)}"/><circle cx="${n(x)}" cy="${n(ey)}" r="2.9" fill="${col}" opacity="${n(0.12 + st.load * 0.3)}"/><circle cx="${n(x)}" cy="${n(ey)}" r="1.1" fill="none" stroke="${col}" stroke-width=".45" stroke-dasharray=".8 .3"/><circle cx="${n(x)}" cy="${n(ey)}" r=".4" fill="${col}"/><path d="${P`M${x - 1.3} ${ey - 1}A1.7 1.7 0 0 1 ${x + 0.5} ${ey - 1.6}`}" stroke="#fff" stroke-width=".35" fill="none"/>${screw(R - 1.6, ey - 2.4)}${screw(x + 2.6, ey + 1.6)}`;
  }
  if (f.chrome === 'circuit') {
    const d = { jaw: P`M${R - 1.2} 31L${R - 2.6} 35L${R - 5.6} 38.4L36.6 41.4M${R - 2.6} 35L${R - 1.2} 36.4M${R - 4.2} 36.8L${R - 5.6} 36.2`, temple: P`M${R - 0.8} 17.6L${R - 3} 20V23.4L${R - 5.4} 24.6M${R - 3} 21.6L${R - 1} 22.8V25.4M${R - 3} 20L${R - 5.4} 19`, nose: P`M29.4 ${ey - 2.4}L31.2 ${ey - 0.8}H33L34.8 ${ey - 2.4}M32.1 ${ey - 0.8}V${ey + 2.4}` }[f.circuit];
    const nodes = { jaw: [[36.6, 41.4], [R - 5.6, 36.2]], temple: [[R - 5.4, 24.6], [R - 5.4, 19], [R - 1, 25.4]], nose: [[32.1, ey + 2.4], [29.4, ey - 2.4], [34.8, ey - 2.4]] }[f.circuit];
    return `<path d="${d}" stroke="${mix(c.shade, dk, 0.5)}" stroke-width=".95" fill="none" transform="translate(-.12 .2)" opacity=".6"/>${glow(d, 0.36)}${nodes.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r=".62" fill="${dk}" stroke="${steel}" stroke-width=".22"/><circle cx="${n(x)}" cy="${n(y)}" r=".28" fill="${col}"/>`).join('')}`;
  }
  if (f.chrome === 'seam') {
    const d = P`M${R - 0.3} ${ey - 5}L${R - 4.6} ${ey - 4.4}L${R - 5.4} ${ey + 3}L${R - 2.6} ${ey + 6.6}L${R - 1} ${ey + 5}`;
    return `<g clip-path="url(#${id}h)"><path d="${d}Z" fill="${mix(f.skin, '#cfd8e2', 0.42)}" opacity=".55"/><path d="${d}" stroke="${c.line}" stroke-width=".5" fill="none"/><path d="${d}" transform="translate(.35 .1)" stroke="${c.hi}" stroke-width=".22" fill="none"/></g>${screw(R - 4.6, ey - 4.4)}${screw(R - 5.4, ey + 3)}${screw(R - 2.6, ey + 6.6)}`;
  }
  const x = R - 2.4; return `<rect x="${n(x - 1)}" y="18.6" width="2" height="7.6" rx=".7" fill="${dk}" stroke="${steel}" stroke-width=".32"/><path d="${P`M${x - 1.5} 19.4v6`}" stroke="${c.deep}" stroke-width=".4" opacity=".6"/>${glow(P`M${x} 19.8V23.2`, 0.5)}<circle cx="${n(x)}" cy="24.9" r=".5" fill="${col}"/>${screw(x, 27.4)}`;
}

function marks(m, f, c, g, a, id, ink) {
  const L = 32 - g.w, ey = a.eyeY, pale = mix(f.skin, '#ffd9d2', 0.45);
  if (f.marking === 'scar' || f.marking === 'cut') {
    const x = 32 - a.eyeGap - 0.3, d = f.marking === 'scar' ? P`M${x - 1.6} ${ey - 6.6}L${x - 0.5} ${ey - 4.6}L${x - 0.9} ${ey - 3}L${x + 0.3} ${ey - 1.8}M${x + 0.7} ${ey + 1.7}L${x + 1.2} ${ey + 4}L${x + 0.7} ${ey + 5.4}` : P`M${x - 1.4} ${ey - 6}L${x + 0.8} ${ey - 1.9}`;
    return `<path d="${d}" transform="translate(.3 .3)" stroke="${c.deep}" stroke-width=".95" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${pale}" stroke-width=".55" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  if (f.marking === 'tattoo') { const x = L + 4.6, y = ey + 4.4, d = P`M${x - 1.6} ${y - 1.2}V${y - 2.4}H${x + 0.2}M${x - 1.6} ${y + 2.8}V${y + 4}L${x + 0.6} ${y + 5.2}M${x - 0.6} ${y + 1.6}L${x + 1.6} ${y - 1}M${x} ${y + 2.8}L${x + 2.4} ${y}M${x + 0.8} ${y + 3.8}L${x + 3} ${y + 1.2}`; return `<g clip-path="url(#${id}h)"><path d="${d}" stroke="#101426" stroke-width="1" fill="none"/><path d="${d}" stroke="${ink}" stroke-width=".42" fill="none"/></g>`; }
  if (f.marking === 'barcode') { let d = ''; for (let i = 0; i < 9; i++) d += P`M${33.4 + i * 0.5} ${g.chin + 3.2}v2.6`; return `<path d="${d}" stroke="#10121c" stroke-width=".26"/>`; }
  return '';
}

function mask(m, f, st, c, g, a, id) {
  if (!f.mask) return '';
  const L = 32 - g.w, R = 32 + g.w, top = a.eyeY + 4, b = g.chin + 1.2, j = g.j, col = c.chrome;
  const d = P`M${L + 0.7} ${top + 1.2}L${28.6} ${top}Q32 ${top - 2} 35.4 ${top}L${R - 0.7} ${top + 1.2}L${32 + j + 1.6} 40.6L${32 + g.c + 0.8} ${b}Q32 ${b + 1.2} ${32 - g.c - 0.8} ${b}L${32 - j - 1.6} 40.6Z`, y = a.mouthY - 0.2;
  const mood = st.tired ? P`M28.4 ${y + 0.5}Q32 ${y - 0.4} 35.6 ${y + 0.5}` : { stressed: P`M28.4 ${y}l1.2 -1l1.2 1l1.2 -1l1.2 1l1.2 -1l1.2 1`, smirk: P`M28.4 ${y + 0.2}Q32 ${y + 0.9} 35.8 ${y - 1}`, dead: P`M28.4 ${y}h7.2` }[st.expression] ?? P`M28.4 ${y}Q32 ${y + 1.1} 35.6 ${y}`;
  let vents = ''; for (let i = 0; i < 4; i++) vents += P`M${L + 3 + i * 0.95} ${top + 3 + i * 0.35}l.6 3.6M${R - 3 - i * 0.95} ${top + 3 + i * 0.35}l-.6 3.6`;
  return `<path d="${P`M${L - 0.5} 29.6L${L + 2} ${top + 2.4}M${R + 0.5} 29.6L${R - 2} ${top + 2.4}`}" stroke="#0c0f15" stroke-width="1.3"/><path d="${d}" transform="translate(-.2 -.9)" fill="${c.deep}" opacity=".5" clip-path="url(#${id}h)"/><clipPath id="${id}k"><path d="${d}"/></clipPath><path d="${d}" fill="#1a1e28" stroke="${m === 'ink' ? INK : '#0b0d13'}" stroke-width=".5"/>
    <g clip-path="url(#${id}k)"><path d="${P`M0 0H31L30.4 ${top + 5}L31 60H0Z`}" fill="#0c0f16"/><path d="${P`M32.6 ${top - 2}L${R} ${top}L${32 + j - 0.6} 40L34 ${b + 2}H60V0Z`}" fill="${mix('#1a1e28', c.light, 0.24)}"/><path d="${P`M${R - 2.4} ${top}L${32 + j} 40.6L${32 + g.c} ${b + 2}H60V20Z`}" fill="${mix('#1a1e28', c.light, 0.55)}"/><path d="${vents}" stroke="#06080c" stroke-width=".5"/><rect x="26.8" y="${n(y - 1.9)}" width="10.4" height="3.8" rx=".7" fill="#05070b" stroke="#3b4353" stroke-width=".3"/>
    <path d="${mood}" stroke="${col}" stroke-width="2.4" fill="none" opacity=".2" stroke-linecap="round"/><path d="${mood}" stroke="${col}" stroke-width=".85" fill="none" stroke-dasharray=".62 .2"/></g>`;
}

function wound(m, st, c, g, a, sev) {
  if (!st.injured) return '';
  const x = 32 + a.eyeGap, y = a.eyeY, k = m === 'ink' ? INK : '#b9ad9a';
  const bruise = `<ellipse cx="${n(32 - a.eyeGap)}" cy="${n(y + 1.2)}" rx="3.2" ry="2.1" fill="#5b2348" opacity=".5"/>`;
  const pad = `<g transform="${P`translate(${x + 1.2} ${y + 5.2}) rotate(-18)`}"><rect x="-2.9" y="-1.1" width="5.8" height="2.2" rx="1" fill="#e9ddc8" stroke="${k}" stroke-width=".22"/><rect x="-1" y="-1.1" width="2" height="2.2" fill="#d6c6ab"/><path d="M-2.2 -.4v.01M-2.2 .4v.01M2.2 -.4v.01M2.2 .4v.01" stroke="#a89878" stroke-width=".3" stroke-linecap="round"/></g>`;
  const band = `<g clip-path="url(#gz)"></g><path d="${P`M${32 - g.w - 0.3} 19.8Q32 16.6 ${32 + g.w + 0.3} 19.4V23.4Q32 20.8 ${32 - g.w - 0.3} 23.8Z`}" fill="#e6dccb"/><path d="${P`M${32 - g.w} 21.2Q32 18 ${32 + g.w} 20.8M${32 - g.w} 22.6Q32 19.4 ${32 + g.w} 22.2`}" stroke="${k}" stroke-width=".25" fill="none"/><path d="M28 18.7Q29.6 17.9 30.8 19Q30.8 21 29.2 21Q27.4 20.6 28 18.7Z" fill="#8f2a26"/>`;
  return sev === 'light' ? pad : bruise + band + pad;
}

const EYES = ['#5a3a22', '#4a2e1c', '#6b4526', '#3c2618', '#7a5a30', '#56705c', '#5a7288'];

/** The same runner as portrait(op), drawn in one of the three finishes. */
export function portraitNext(op, { size = 44, look = 'cut' } = {}) {
  const f = faceOf(op), a = { ...anatomyOf(op) }, st = stateOf(op), c = colours(f, op), id = `${look}${++uid}`, d = dice(`${op.id}|${op.name}|next`);
  const [w0, j0, c0, ch0] = SHAPES[f.shape], w = w0 + a.headW, g = { w, j: Math.min(w - 2.4, j0 + a.jawW), c: Math.max(2.4, Math.min(6, c0 + a.chinW)), chin: ch0 + a.chinY };
  const head = headD(g), h = hair(look, f, c, g, d, id), iris = f.skin < '#a' && d.r() < 0.9 ? EYES[hash(`${op.id}|iris`) % 4] : EYES[hash(`${op.id}|iris`) % EYES.length];
  const lens = f.chrome === 'cybereye' || f.chrome === 'half', ink = ['#3de8d8', '#ff3d5f', '#f2b544', '#9b8cff'][hash(`${op.id}|ink`) % 4];
  const blur = (k, s) => `<filter id="${id}${k}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
  const defs = `<clipPath id="${id}h"><path d="${head}"/></clipPath><clipPath id="${id}r"><path d="${P`M${32 + g.w * 0.35} 0H64V${g.chin - 3}L${32 + g.c + 2} ${g.chin - 2.4}Z`}"/></clipPath><clipPath id="${id}l"><path d="M0 14H29V${n(g.chin - 1)}H0Z"/></clipPath>
    <linearGradient id="${id}bg" x1="1" x2="0" y1=".2" y2=".5"><stop offset="0" stop-color="${c.light}" stop-opacity="${st.tired ? 0.16 : 0.38}"/><stop offset=".75" stop-color="${c.light}" stop-opacity="0"/></linearGradient>
    ${look === 'ink' ? `<pattern id="${id}dot" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx=".5" cy=".5" r=".33" fill="${c.shade}"/></pattern><pattern id="${id}dotb" width="1.7" height="1.7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx=".85" cy=".85" r=".42" fill="#0c0e15" opacity=".4"/></pattern>` : ''}
    ${look === 'paint' ? `${blur('fx', 0.16)}${blur('f0', 0.45)}${blur('f1', 1.05)}${blur('f2', 0.8)}<radialGradient id="${id}hz"><stop offset="0" stop-color="${c.light}" stop-opacity=".3"/><stop offset="1" stop-color="${c.light}" stop-opacity="0"/></radialGradient><radialGradient id="${id}vg" cx=".55" cy=".42" r=".75"><stop offset=".6" stop-color="#04050a" stop-opacity="0"/><stop offset="1" stop-color="#04050a" stop-opacity=".7"/></radialGradient>
    <filter id="${id}skin" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="${hash(op.id) % 90}"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .1  0 0 0 1.6 -.62"/></filter>` : ''}`;
  const freck = a.freckles ? Array.from({ length: 26 }, () => { const x = 32 + d.span(-6.4, 6.4), y = a.eyeY + d.span(2.4, 6); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(d.span(0.12, 0.26))}"/>`; }).join('') : '';
  // Neural load: hot chrome lights the skin round it, from the same 40% line as today.
  const spot = lens ? [32 + a.eyeGap, a.eyeY] : f.chrome === 'circuit' ? { jaw: [36.6, 41.4], temple: [27 + g.w, 23], nose: [32.1, a.eyeY] }[f.circuit] : f.chrome === 'seam' ? [27.4 + g.w, a.eyeY - 4.4] : [29.6 + g.w, 22];
  const heat = st.load > 0.4 ? `<radialGradient id="${id}ht"><stop offset="0" stop-color="${c.chrome}" stop-opacity="${n(st.load * 0.95)}"/><stop offset=".45" stop-color="${c.chrome}" stop-opacity="${n(st.load * 0.4)}"/><stop offset="1" stop-color="${c.chrome}" stop-opacity="0"/></radialGradient><circle cx="${n(spot[0])}" cy="${n(spot[1])}" r="${n(4 + st.load * 6)}" fill="url(#${id}ht)"/>` : '';
  return `<svg class="art portrait" viewBox="7 3.5 50 50" width="${size}" height="${size}" aria-hidden="true" focusable="false"><defs>${defs}</defs>${backdrop(look, c, d, id)}
    ${h.back}${neck(look, a, g, c, id)}${clothes(look, op.role, f, c, id, neck(look, a, g, c, `${id}q`).replaceAll(`#${id}qf`, `#${id}f`))}${ear(look, -1, a, g, c)}${ear(look, 1, a, g, c)}${f.earring ? `<circle cx="${n(32 + g.w + 0.9)}" cy="${n(30.2 + 4.3 * a.ear)}" r=".95" fill="none" stroke="#f2b544" stroke-width=".45"/>` : ''}
    <path d="${head}" fill="${c.skin}" ${look === 'ink' ? `stroke="${INK}" stroke-width=".9"` : ''}/><g clip-path="url(#${id}h)">${modelling(look, a, g, c, id, op.age ?? 25)}${freck ? `<g fill="${mix(f.skin, '#5a2a14', 0.5)}">${freck}</g>` : ''}</g>
    ${nose(look, a, c)}${f.visor ? '' : eye(look, -1, a, st, c, id, iris) + (lens ? '' : eye(look, 1, a, st, c, id, iris))}${brow(look, -1, a, st, c, d)}${brow(look, 1, a, st, c, d)}${mouth(look, a, st, c)}
    ${f.mask ? '' : facial(look, f, c, g, a, d, id)}${marks(look, f, c, g, a, id, ink)}${f.chrome === 'seam' ? chrome(look, { ...f, visor: false }, st, c, g, a, id) : ''}${mask(look, f, st, c, g, a, id)}
    ${h.top}${f.visor || f.chrome !== 'seam' ? chrome(look, f, st, c, g, a, id) : ''}${heat}${wound(look, st, c, g, a, op.condition?.injury)}${look === 'paint' ? `<rect width="64" height="64" fill="url(#${id}vg)"/>` : ''}</svg>`;
}
