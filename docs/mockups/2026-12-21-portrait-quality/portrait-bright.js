// Mockup only, round 3 (2026-12-22): brighter, friendlier portraits. The owner likes that today's runners "look somewhat happy and innocent".
//   fresh: today's look, polished · story: a picture book, rounder, with blush · toon: bright animation, coloured outline
// At rest a runner looks at ease; the other faces (happy, stressed, tired, hurt) stay clearly different, since faces tell the truth (ART.md rule 2).
import { mix, hash, lightOf } from '../../../src/ui/art.js';
import { shape, line, both, geometry, hairOf } from './portrait-styles.js';
const n = (v) => Math.round(v * 100) / 100;
let uid = 0;
const CLOTH = { medic: '#5fa8a0', muscle: '#7f8f56', tech: '#6470c4', driver: '#d0633f', face: '#94589e' };
const LOOK = { fresh: { r: 0.62, eye: 1, tilt: 0.35 }, story: { r: 0.95, eye: 1.25, tilt: 0.8 }, toon: { r: 0.8, eye: 1.3, tilt: 0.7, line: 0.7 } };

export function portraitBright(op, { size = 200, look = 'fresh', mood = 'rest' } = {}) {
  const g = geometry(op), { f, a, s } = g, T = LOOK[look], r = T.r, id = `b${++uid}`, light = lightOf(op), story = look === 'story', toon = look === 'toon';
  const w = g.w + (story ? 0.7 : 0), j = Math.min(w - 1, g.j + (story ? 1.2 : 0.5)), c = g.c + (story ? 1.4 : 0.8), chin = 45 + (g.chin - 45) * 0.7 - (story ? 0.8 : 0);
  const ey = g.ey + (story ? 0.9 : 0.4), ex = g.ex + (story ? 0.3 : 0), nt = Math.min(g.nt, 36.6), my = Math.min(g.my, chin - 4.6), mw = a.mouthW + 0.9;
  const h = hairOf({ ...g, w }), tired = mood === 'tired', happy = mood === 'happy', stress = mood === 'stressed', hurt = mood === 'hurt';
  const skin = mix(f.skin, '#ffc08a', 0.07), shade = mix(mix(skin, '#c2456a', 0.2), '#5b3a86', 0.2), hi = mix(skin, '#fff4e0', 0.4), blush = mix(skin, '#ff5a5a', 0.42), rim = mix(skin, mix(light, '#ffffff', 0.35), 0.6);
  const hair = mix(f.hairColor, '#c98a5a', 0.14), hairL = mix(hair, mix(light, '#ffe6c0', 0.45), 0.42), hairD = mix(hair, '#2a1a4a', 0.34), dark = mix(mix(f.skin, '#4a1a30', 0.72), '#2a1230', 0.4), out = mix('#3a1f4a', f.hairColor, 0.2);
  const cloth = CLOTH[op.role] ?? '#5a6a8a', clothD = mix(cloth, '#3a2a6a', 0.34), clothL = mix(cloth, mix(light, '#ffffff', 0.4), 0.5), ch = f.chromeColor;
  const ol = toon ? `stroke="${out}" stroke-width="${T.line}" stroke-linejoin="round"` : '';
  const fill = (p, col, x = '', q = r) => `<path d="${shape(p, q)}" fill="${col}" ${x}/>`, clip = (k, p, inner, q = r) => `<clipPath id="${id}${k}"><path d="${shape(p, q)}"/></clipPath><g clip-path="url(#${id}${k})">${inner}</g>`;
  const pen = (d, col, t, x = '') => `<path d="${d}" stroke="${col}" stroke-width="${t}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const Q = (x0, y0, cx, cy, x1, y1) => `M${n(32 + x0)} ${n(y0)}Q${n(32 + cx)} ${n(cy)} ${n(32 + x1)} ${n(y1)}`;
  const glow = (d, t) => pen(d, ch, t * 3.4, 'opacity=".25"') + pen(d, mix(ch, '#ffffff', 0.15), t);

  // Lantern Bay at dusk, with the lanterns lit.
  const top = mix('#4a4a9a', light, 0.3), low = mix('#ffb48a', light, 0.24), d = (i) => ((s >> i) % 11) / 11;
  const lantern = (x, y, k, o) => `<g opacity="${o}"><path d="M${x} -2V${y - k}" stroke="#5a2a4a" stroke-width=".35"/><ellipse cx="${x}" cy="${y}" rx="${k * 1.15}" ry="${k}" fill="#ff7a4a"/><ellipse cx="${x}" cy="${y}" rx="${k * 0.55}" ry="${k}" fill="#ffc06a"/><path d="M${x - k * 0.5} ${y - k}h${k}M${x - k * 0.5} ${y + k}h${k}" stroke="#8a2f3a" stroke-width=".7"/></g>`;
  const bg = `<linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".85" stop-color="${low}"/></linearGradient><rect width="64" height="64" fill="url(#${id}g)"/>
    <path d="M0 64V34h6v-5h7v8h5v-4h6v31ZM64 64V27h-6v-5h-7v9h-5v6h-6v27Z" fill="${mix(top, low, 0.45)}"/><path d="M0 64V44h9v-4h8v24ZM64 64V40h-8v5h-9v19Z" fill="${mix(top, low, 0.2)}" opacity=".7"/>
    ${[[3, 47], [11, 43], [14, 48], [59, 43], [51, 48], [55, 52]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1.4" height="1.8" fill="#ffe09a"/>`).join('')}${lantern(10 + d(1) * 2, 13 + d(3) * 3, 3, 0.95)}${lantern(54 - d(5) * 2, 11 + d(7) * 4, 3.4, 0.95)}${lantern(17.4, 6, 1.7, 0.7)}`;

  // Body
  const nk = Math.min(j - 1.2, a.neck + 1), neckP = [[-nk, 36], [-nk, 46.4], [-nk - 4, 50], [0, 59], [nk + 4, 50], [nk, 46.4], [nk, 36]], b0 = op.role === 'muscle' ? 2 : 0;
  const body = [[-28 - b0, 70], [-25 - b0, 54], [-13, 49.6], [-nk, 46.6], [nk, 46.6], [13, 49.6], [25 + b0, 54], [28 + b0, 70]];
  const neck = fill(neckP, skin, ol, 0.3) + clip('n', neckP, fill([[-20, 30], [20, 30], [nk + 1, chin + 0.4], [1, chin + 4], [-nk - 1, chin + 2.4], [-20, 60]], shade), 0.3);
  const cream = '#fff0dc', wear = {
    medic: [[[[-8.6, 45], [-10.6, 51], [-1, 58], [0, 53], [-5, 50.4]], cream], [[[8.6, 45], [10.6, 51], [1, 58], [0, 53], [5, 50.4]], cream], [[[13.4, 52.6], [18.6, 52.6], [18.6, 57.4], [13.4, 57.4]], '#ff5a5f']],
    muscle: [[[[-13, 49.6], [-7.6, 48.6], [-5, 54.6], [5, 54.6], [7.6, 48.6], [13, 49.6], [14, 70], [-14, 70]], cream], [[[-19, 51], [-12.6, 49.4], [-12, 70], [-20, 70]], clothD], [[[19, 51], [12.6, 49.4], [12, 70], [20, 70]], clothL]],
    tech: [[[[-13, 51.4], [-11.6, 44.4], [-7.6, 45.6], [0, 53.4], [0, 59.6], [-8, 57.6]], clothD], [[[13, 51.4], [11.6, 44.4], [7.6, 45.6], [0, 53.4], [0, 59.6], [8, 57.6]], clothL]],
    driver: [[[[-8, 45.6], [-13, 50.6], [-6, 60], [0, 56.4], [-5, 50.6]], cream], [[[8, 45.6], [13, 50.6], [6, 60], [0, 56.4], [5, 50.6]], cream], [[[-22, 57], [-15, 53.6], [-14, 55.8], [-21, 59.2]], '#ffd166']],
    face: [[[[-7, 46], [0, 56.4], [7, 46], [8.6, 52], [0, 64], [-8.6, 52]], cream], [[[-8.8, 46], [-15, 51.4], [-9.6, 55], [-1, 66], [-7.6, 52]], clothD], [[[8.8, 46], [15, 51.4], [9.6, 55], [1, 66], [7.6, 52]], clothL], [[[-3, 55.4], [0, 57], [3, 55.4], [3, 59.4], [0, 57.8], [-3, 59.4]], '#ff6b6b']],
  }[op.role] ?? [];
  const bodyArt = fill(body, cloth, ol, 0.5) + clip('s', body, fill([[-40, 40], [-15, 46], [-11, 72], [-40, 72]], clothD) + fill([[17, 46], [40, 46], [40, 72], [23, 72]], clothL), 0.5) + (['medic', 'tech'].includes(op.role) ? '' : neck) + wear.map(([p, col]) => fill(p, col, ol, 0.25)).join('') + (op.role === 'medic' ? pen('M48 53.6v2.8M46.6 55h2.8', '#fff', 0.9) : op.role === 'tech' ? pen('M29 57v5M35 57v5', cream, 0.7) : '');

  // Head
  const head = both([[w * 0.32, 9.6], [w * 0.8, 11.8], [w * 1.02, 18.6], [w, 26.5], [w * 0.98, 34], [j + 1.4, 40.4], [c, chin + 0.6]]);
  const ear = (k) => { const x = k * (w - 0.2), P = [[x - k, 27.4], [x + k * 1.7, 26.4], [x + k * 2.6, 29.4], [x + k * 1.4, 33.4], [x - k * 0.6, 34]]; return fill(P, k < 0 ? mix(skin, shade, 0.7) : skin, ol, 0.9) + pen(Q(x + k * 0.6, 28.6, x + k * 2, 28.6, x + k * 0.9, 31.4), shade, 0.55); };
  const side = [[-40, 0], [-w * 0.6, 6], [-w * 0.72, 20], [-w * 0.6, 32], [-j * 0.5, 40], [0.5, chin], [w * 0.3, chin + 4], [-40, 64]];
  const rimP = [[w * 0.8, 8], [w + 4, 8], [w + 4, 42], [c + 1.5, chin + 2], [j + 0.2, 40.2], [w * 0.87, 33], [w - 1, 25], [w * 0.88, 16]];
  const soft = story ? `<radialGradient id="${id}bl"><stop stop-color="${blush}" stop-opacity=".95"/><stop offset="1" stop-color="${blush}" stop-opacity="0"/></radialGradient>` : '';
  const cheeks = [-1, 1].map((k) => `<ellipse cx="${n(32 + k * (ex + 1.7))}" cy="${n(ey + 5)}" rx="${story ? 3.3 : 2.1}" ry="${story ? 2.5 : 1.2}" fill="${story ? `url(#${id}bl)` : blush}" opacity="${story ? 1 : toon ? 0.6 : 0.4}"/>`).join('');
  const capShade = h.mass[0] ? `<path d="${shape(h.mass[0], 0.5)}" transform="translate(-.3 1.4)" fill="${shade}" opacity=".7"/>` : '';
  const skinArt = `${soft}${fill(side, shade, 'opacity=".62"')}${fill([[2, 14], [w * 0.55, 14.6], [w * 0.62, 20], [ex, ey - 6], [2, ey - 5.6]], hi, 'opacity=".4"')}${cheeks}${fill(rimP, rim)}${capShade}`
    + (a.freckles || story && (s >> 4) % 3 === 0 ? [[-5, 0], [-3.6, 0.8], [-6.2, 0.9], [5, 0], [3.6, 0.8], [6.2, 0.9]].map(([x, y]) => `<circle cx="${n(32 + x)}" cy="${n(ey + 3.8 + y)}" r=".32" fill="${mix(skin, '#7a3a20', 0.5)}"/>`).join('') : '');

  // Features
  const iris = ['#7a4a26', '#6b4526', '#94682e', '#3f8068', '#4a78a8'][hash(`${op.id}|iris`) % 5];
  const eye = (k) => {
    const x = k * ex, W = (1.05 + a.eyeW * 0.14) * T.eye, H = (1.05 + a.eyeH * 0.38) * T.eye, t = a.eyeTilt * 0.35, X = 32 + x;
    if (happy) return pen(Q(x - 2.1 * T.eye, ey + 0.8, x, ey - 2.3 * T.eye, x + 2.1 * T.eye, ey + 0.8), dark, toon ? 1 : 0.95);
    const cut = tired ? H * 0.25 : stress ? H * -0.45 : -H * 2;
    const ball = toon ? `<ellipse cx="${n(X)}" cy="${n(ey)}" rx="${n(W * 1.42)}" ry="${n(H * 1.08)}" fill="#fffaf2"/><ellipse cx="${n(X + 0.15)}" cy="${n(ey + 0.1)}" rx="${n(W * 1.02)}" ry="${n(H * 1.08)}" fill="${mix(iris, '#2a1230', 0.35)}"/><ellipse cx="${n(X + 0.15)}" cy="${n(ey + H * 0.5)}" rx="${n(W * 0.68)}" ry="${n(H * 0.5)}" fill="${mix(iris, '#ffd9a0', 0.4)}"/><ellipse cx="${n(X + 0.15)}" cy="${n(ey + 0.1)}" rx="${n(W * 0.42)}" ry="${n(H * 0.5)}" fill="#1c0f22"/>`
      : `<ellipse cx="${n(X)}" cy="${n(ey)}" rx="${n(W)}" ry="${n(H)}" fill="#241222"/>${story ? '' : `<path d="M${n(X - W * 0.6)} ${n(ey + H * 0.35)}A${n(W * 0.7)} ${n(H * 0.6)} 0 0 0 ${n(X + W * 0.6)} ${n(ey + H * 0.35)}" stroke="${iris}" stroke-width=".4" fill="none"/>`}`;
    const wide = W * (toon ? 1.6 : 1.45), lidY = tired ? ey - H * 0.05 : stress ? ey - H * 0.6 : ey - H * (toon ? 1.05 : 0.92);
    const lid = tired || stress ? `<path d="M${n(X - W * 2)} ${n(ey - H * 2)}h${n(W * 4)}V${n(ey + cut + (stress ? -0.1 : 0))}H${n(X - W * 2)}Z" fill="${mix(skin, shade, k < 0 ? 0.6 : 0.15)}"/>` : '';
    return ball + `<circle cx="${n(X + W * 0.36)}" cy="${n(ey - H * (tired ? -0.45 : 0.38))}" r="${n(tired ? 0.25 : 0.42 * T.eye)}" fill="#fff"/>${story && !tired ? `<circle cx="${n(X - W * 0.4)}" cy="${n(ey + H * 0.42)}" r=".28" fill="#fff" opacity=".75"/>` : ''}` + lid
      + pen(Q(x - k * wide, lidY + 0.75 + (tired ? 0.1 : 0), x + k * 0.1, lidY - (tired ? 0 : 0.75), x + k * (wide + 0.35), lidY + 0.35 - t), dark, toon ? 0.85 : 0.7) + (tired ? pen(Q(x - 1.8, ey + H + 0.7, x, ey + H + 1.7, x + 1.8, ey + H + 0.6), shade, 0.8) : a.lid === 'crease' && !stress ? pen(Q(x - k * wide * 0.7, lidY - 0.4, x, lidY - 1.6, x + k * wide, lidY - 0.6), shade, 0.35) : '');
  };
  const brow = (k) => { const y = ey - (story ? 5 : 4.4) * (toon ? 1.08 : 1) + a.browY * 0.5 + (tired ? 0.7 : happy ? -0.7 : 0), arch = 0.6 + a.browArch * 0.55, inn = stress ? 1.3 : tired || hurt ? -0.6 : 0.1, o = stress ? -0.5 : tired || hurt ? 0.9 : 0.35; return pen(Q(k * (ex - 2.2), y + inn, k * (ex + 0.4), y - arch, k * (ex + 2.5), y + o), mix(hair, '#2a1428', 0.5), n(0.75 + a.browT * 0.3)); };
  const nose = story ? pen(Q(-0.9 - a.noseW * 0.2, nt - 0.6, 0.1, nt + 0.6, 1 + a.noseW * 0.2, nt - 0.6), mix(shade, dark, 0.3), 0.75) : `${toon ? '' : fill([[0.1, ey + 0.4], [1.1, ey + 2], [a.noseW * 0.4 + 0.8, nt - 0.8], [0.4, nt - 0.2]], hi, 'opacity=".75"')}${pen(Q(-a.noseW * 0.55, nt, 0.1, nt + 0.8, a.noseW * 0.6 + 0.2, nt - 0.1), mix(shade, dark, 0.45), 0.6)}`;
  const mouth = happy ? (() => { const P = `M${n(32 - mw)} ${n(my - 0.9)}Q32 ${n(my + 0.2)} ${n(32 + mw)} ${n(my - 0.9)}Q${n(32 + mw * 0.7)} ${n(my + 2.7)} 32 ${n(my + 2.7)}Q${n(32 - mw * 0.7)} ${n(my + 2.7)} ${n(32 - mw)} ${n(my - 0.9)}Z`; return `<clipPath id="${id}o"><path d="${P}"/></clipPath><path d="${P}" fill="#7a2338"/><g clip-path="url(#${id}o)"><path d="M20 ${n(my - 2)}h24v2.7H20z" fill="#fffaf0"/><ellipse cx="32" cy="${n(my + 3)}" rx="1.9" ry="1.2" fill="#ff7a80"/></g>${toon ? `<path d="${P}" fill="none" stroke="${out}" stroke-width=".5"/>` : ''}`; })()
    : stress ? pen(line([[-mw * 0.8, my + 0.4], [-mw * 0.4, my - 0.3], [0, my + 0.4], [mw * 0.4, my - 0.3], [mw * 0.8, my + 0.4]]), dark, 0.8)
    : tired ? pen(Q(-mw * 0.7, my + 0.4, 0, my - 0.1, mw * 0.7, my + 0.5), dark, 0.8)
    : hurt ? pen(Q(-mw * 0.8, my + 0.3, 0, my + 0.5, mw * 0.8, my - 0.6), dark, 0.8)
    : pen(Q(-mw * 0.92, my - 0.55, 0.2, my + 1.5 + a.lower * 0.15, mw * 0.98, my - 0.75), dark, 0.8) + pen(Q(-1, my + 1.9, 0, my + 2.3, 1, my + 1.9), shade, 0.6) + pen(Q(mw, my - 1.2, mw + 0.6, my - 0.7, mw + 0.2, my - 0.2), shade, 0.4);

  // Beard and hardware
  const beard = both([[mw * 0.4, my - 2.2], [mw + 1.2, my - 1.6], [w * 0.8, 36.6], [w - 1.4, 30], [w + 0.1, 29.4], [w, 35.4], [j + 1.9, 41.6], [c + 1, chin + 3]]).map((p) => p);
  const goat = both([[0.4, my - 1.9], [mw * 0.9, my - 1.4], [mw + 0.4, my + 0.6], [2.4, my + 1.6], [2, chin + 1.9]]);
  const face0 = f.mask ? '' : f.facialHair === 'beard' || ['goatee', 'droop'].includes(f.facialHair) ? (() => { const P = f.facialHair === 'beard' ? beard : goat; return fill(P, hair, ol, 0.6) + clip('b', P, fill([[4, chin + 8], [j + 0.4, 41], [w - 1.6, 28], [w + 4, 28], [w + 2, 52]], hairL) + fill([[-4, chin + 8], [-j - 0.6, 41], [-w + 1, 28], [-w - 4, 28], [-w - 2, 52]], hairD), 0.6) + `<ellipse cx="32" cy="${n(my + 0.3)}" rx="${n(mw * 0.95)}" ry="1.6" fill="${mix(skin, '#e0607a', 0.25)}"/>`; })() : f.facialHair === 'pencil' ? pen(Q(-mw * 0.7, my - 1.7, 0, my - 2.4, mw * 0.7, my - 1.7), hair, 0.8) : f.facialHair === 'soul' ? fill([[-0.8, my + 2.2], [0.8, my + 2.2], [0, my + 4]], hair) : '';
  const lens = ['cybereye', 'half'].includes(f.chrome), steel = '#dfe6f0';
  const lensArt = `<circle cx="${n(32 + ex)}" cy="${n(ey)}" r="3.3" fill="${steel}" ${ol || 'stroke="#9aa6ba" stroke-width=".4"'}/><circle cx="${n(32 + ex)}" cy="${n(ey)}" r="2.3" fill="#2a2440"/><circle cx="${n(32 + ex)}" cy="${n(ey)}" r="1.45" fill="${ch}"/><circle cx="${n(32 + ex + 0.6)}" cy="${n(ey - 0.6)}" r=".55" fill="#fff"/>${pen(line([[ex + 3.3, ey - 0.6], [w, ey - 1.4]]), steel, 0.9)}`;
  const chrome = f.chrome === 'circuit' ? glow({ jaw: line([[w - 1.2, 32], [w - 3, 36], [w - 5.4, 38.6]]), temple: line([[w - 1, 19], [w - 2.6, 21.4], [w - 2.6, 24.4]]), nose: line([[-1.6, ey - 0.6], [1.8, ey - 0.6]]) }[f.circuit], 0.55) : f.chrome === 'seam' ? pen(line([[w - 0.4, ey - 4.6], [w - 3.4, ey - 3.8], [w - 3.8, ey - 0.4]]), mix(skin, '#ffffff', 0.6), 0.55) + `<circle cx="${n(32 + w - 3.8)}" cy="${n(ey - 0.4)}" r=".6" fill="${ch}"/>` : `${fill([[w - 3, 20], [w - 1.2, 20], [w - 1.2, 25.4], [w - 3, 25.4]], steel, '', 0.7)}${glow(line([[w - 2.1, 21.4], [w - 2.1, 24]]), 0.6)}`;
  const vis = [[-w - 1.2, ey - 2.8], [0, ey - 3.6], [w + 1.2, ey - 2.8], [w + 0.6, ey + 1.8], [w * 0.5, ey + 2.8], [0, ey + 1.4], [-w * 0.5, ey + 2.8], [-w - 0.6, ey + 1.8]], tint = mix('#3a3a78', light, 0.35);
  const smileEyes = tired ? [Q(-ex - 1.8, ey, -ex, ey + 0.6, -ex + 1.8, ey), Q(ex - 1.8, ey, ex, ey + 0.6, ex + 1.8, ey)] : stress ? [line([[-ex - 1.6, ey - 1], [-ex + 1.6, ey + 0.6]]), line([[ex + 1.6, ey - 1], [ex - 1.6, ey + 0.6]])] : [Q(-ex - 1.8, ey + 0.5, -ex, ey - 2, -ex + 1.8, ey + 0.5), Q(ex - 1.8, ey + 0.5, ex, ey - 2, ex + 1.8, ey + 0.5)];
  const visor = f.visor ? fill(vis, tint, ol || `stroke="${mix(tint, '#1a1440', 0.5)}" stroke-width=".5"`, 0.6) + clip('v', vis, fill([[w * 0.2, 10], [w * 0.55, 10], [w * 0.2, 50], [-w * 0.15, 50]], '#ffffff', 'opacity=".25"', 0), 0.6) + smileEyes.map((e) => glow(e, 0.8)).join('') : '';
  const mk = [[-w + 0.6, ey + 5.2], [0, ey + 3.4], [w - 0.6, ey + 5.2], [j + 1.7, 41], [c + 0.8, chin + 1.8], [-c - 0.8, chin + 1.8], [-j - 1.7, 41]], mkC = mix('#4a4f86', cloth, 0.2);
  const mask = f.mask ? pen(line([[-w, 30], [-w + 1.6, ey + 6]]), mkC, 0.9) + pen(line([[w, 30], [w - 1.6, ey + 6]]), mkC, 0.9) + fill(mk, mkC, ol, 0.6) + clip('m', mk, fill([[w * 0.45, 20], [40, 20], [40, 60], [c, 60]], mix(mkC, light, 0.4)), 0.6) + glow(happy ? `${Q(-3.4, my - 0.8, 0, my + 3.4, 3.4, my - 0.8)}Z` : stress ? line([[-3, my + 0.4], [-1.5, my - 0.6], [0, my + 0.4], [1.5, my - 0.6], [3, my + 0.4]]) : tired ? Q(-2.6, my + 0.4, 0, my, 2.6, my + 0.4) : Q(-3, my - 0.4, 0, my + 2, 3, my - 0.4), 0.85) : '';
  const scar = ['scar', 'cut'].includes(f.marking) ? pen(line(f.marking === 'scar' ? [[-ex - 1, ey + 3.4], [-ex - 0.2, ey + 5], [-ex - 0.8, ey + 6.4]] : [[-ex - 0.6, ey - 6], [-ex + 0.4, ey - 3.6]]), mix(skin, '#fff0ea', 0.6), 0.7) : '';
  const tat = f.marking === 'tattoo' ? glow(line([[-w + 3, ey + 4.6], [-w + 4.6, ey + 3.4], [-w + 5.8, ey + 5], [-w + 4.2, ey + 6.4], [-w + 3, ey + 4.6]]), 0.4) : '';
  const plaster = hurt ? `<g transform="translate(${n(32 + ex + 1.6)} ${n(ey + 4.8)}) rotate(-20)"><rect x="-2.7" y="-1.05" width="5.4" height="2.1" rx="1.05" fill="#ffe2b8" stroke="#d8a86a" stroke-width=".25"/><rect x="-.95" y="-1.05" width="1.9" height="2.1" fill="#f4c88e"/></g>` + `<g transform="translate(${n(32 - w * 0.3)} 19.6) rotate(24)"><rect x="-2.7" y="-1.05" width="5.4" height="2.1" rx="1.05" fill="#ffe2b8" stroke="#d8a86a" stroke-width=".25"/></g>` : '';

  // Hair: rounder ends, warm light, one gloss
  const rope = ([p, q, e, x]) => { const P = Q(p[0], p[1], q[0], q[1], e[0], e[1]); return pen(P, toon ? out : hairD, toon ? 4 : 3.7) + pen(P, x > 0.5 ? hairL : x < -0.6 ? mix(hair, hairD, 0.5) : hair, 2.6) + pen(`M${n(32 + q[0])} ${n(q[1])}l.01 .01`, hairL, 1) + (f.hair === 'fiber' && e[1] > 30 ? `<circle cx="${n(32 + e[0])}" cy="${n(e[1])}" r="1.2" fill="${ch}"/>` : ''); };
  if (f.hair === 'bob') { h.back = [[[-w - 1.6, 25], [-w, 8], [w, 8], [w + 1.6, 25], [w + 3.6, 36], [w + 2.4, 42.6], [w - 1.6, 41.6], [w - 2, 30], [-w + 2, 30], [-w + 1.6, 41.6], [-w - 2.4, 42.6], [-w - 3.6, 36]]]; h.backLight = [[w + 0.4, 24], [w + 1.6, 25], [w + 3.6, 36], [w + 2.4, 42.6], [w + 0.6, 42], [w + 1.4, 34]]; }
  const hr = 0.62, m = h.mass[0], back = h.back.map((p) => fill(p, hairD, ol, hr)).join('') + (h.backLight ? fill(h.backLight, hairL, '', hr) : '') + h.ropes.slice(0, 6).map(rope).join('');
  const topArt = (h.shaved ? clip('u', head, fill(h.shaved, hairD, 'opacity=".5"')) : '') + (h.knot ? `<circle cx="32.6" cy="5" r="4.4" fill="${hair}" ${ol}/>${fill([[1.6, 1], [5, 3], [4.8, 6.4], [3, 5]], hairL, '', 0.8)}${pen(Q(-2.6, 9, 0.6, 10.4, 3.8, 9), '#ff7a6a', 1)}` : '')
    + (m ? fill(m, hair, `${ol} ${h.thin ? 'opacity=".9"' : ''}`, hr) + clip('t', m, (f.splitDye ? `<path d="M0 0H32V64H0Z" fill="${f.splitDye}"/>` : '') + h.darks.map((p) => fill(p, hairD, 'opacity=".8"', hr)).join('') + h.lights.map((p) => fill(p, hairL, '', hr)).join('') + (h.lines ?? []).map((p) => pen(line(p), hairD, 0.6)).join('') + (h.thin ? '' : pen(Q(-w * 0.62, 14, -w * 0.4, 9.6, -w * 0.02, 9), mix(hair, '#fff0d8', 0.5), 1.1, 'opacity=".6"')), hr) : '')
    + h.ropes.slice(6).map(rope).join('') + (toon ? h.balls.map(([x, y, R]) => `<circle cx="${n(32 + x)}" cy="${y}" r="${n(R + 0.65)}" fill="${out}"/>`).join('') : '') + h.balls.map(([x, y, R]) => `<circle cx="${n(32 + x)}" cy="${y}" r="${R}" fill="${x < -w * 0.45 ? mix(hair, hairD, 0.6) : x > w * 0.55 ? hairL : hair}"/>`).join('') + h.balls.map(([x, y, R]) => pen(`M${n(32 + x - R * 0.35)} ${n(y - R * 0.3)}A${n(R * 0.5)} ${n(R * 0.5)} 0 0 1 ${n(32 + x + R * 0.45)} ${n(y - R * 0.1)}`, mix(hairL, '#ffffff', 0.35), 0.55, 'opacity=".7"')).join('');
  const turn = `transform="rotate(${n(g.tilt * T.tilt)} 32 48)"`, grain = story ? `<filter id="${id}p" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${s % 50}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 .8  0 0 0 1.5 -.7"/></filter><rect width="64" height="64" filter="url(#${id}p)" opacity=".2"/>` : '';
  return `<svg class="art portrait" viewBox="7 1.5 50 50" width="${size}" height="${size}" aria-hidden="true">${bg}<g ${turn}>${back}</g>${neck}${bodyArt}<g ${turn}>${ear(-1)}${ear(1)}${f.earring ? `<circle cx="${n(33.4 + w)}" cy="35.6" r="1.1" fill="none" stroke="#ffc83a" stroke-width=".75"/>` : ''}${fill(head, skin, ol)}${clip('h', head, skinArt)}${toon ? `<path d="${shape(head, r)}" fill="none" ${ol}/>` : ''}
    ${nose}${f.visor ? '' : eye(-1) + (lens ? lensArt : eye(1)) + brow(-1) + brow(1)}${face0}${mouth}${scar}${tat}${mask}${topArt}${visor}${lens || f.visor ? '' : chrome}${plaster}</g>${grain}</svg>`;
}
