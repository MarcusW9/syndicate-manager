// Mockup only, round 4 (2026-12-22): the owner likes the originals ("could we work off of this art and just keep this style but give
// it more detail in terms of some of the little things without making them too photoreal"). So this redraws nothing: it takes the
// game's own portrait() and slips small flat shapes into it at the right depth. Same faces, pose, light, frame and background.
//   level 1 a touch: eyes, ears, neck, lips, a few locks of hair · 2 detailed: + small face planes, brows, beard, real chrome, collar
//   level 3 rich: + many more locks, stitching, finer hardware
import { portrait, mix, faceOf, anatomyOf, stateOf, hash, lightOf } from '../../../src/ui/art.js';
let uid = 1;
const NAVY = '#1b2340', n = (v) => Math.round(v * 100) / 100;
const HEADS = { oval: [11.5, 7.5, 3.2, 45], round: [12.5, 9, 4, 44], square: [12, 10, 5, 45], long: [10.8, 7, 3, 46.5] }; // art.js HEAD_SHAPES
function dice(seed) { let s = hash(seed) || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; return (a = 0, b = 1) => a + (b - a) * r(); }
const M = (x, y, ...q) => `M${n(x)} ${n(y)}${q.length === 2 ? 'L' : q.length ? 'Q' : ''}${q.map(n).join(' ')}`;
const poly = (...p) => `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
function lock(x0, y0, cx, cy, x1, y1, t) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, a = (-dy / l) * t, b = (dx / l) * t; return `M${n(x0)} ${n(y0)}Q${n(cx + a)} ${n(cy + b)} ${n(x1)} ${n(y1)}Q${n(cx - a)} ${n(cy - b)} ${n(x0)} ${n(y0)}Z`; }

export function portraitDetail(op, { size = 200, level = 2 } = {}) {
  const norm = (x) => x.replace(/pf\d+/g, `pf0${uid}`); uid++;
  const hurt = norm(portrait(op, { size })), well = norm(portrait({ ...op, condition: { ...op.condition, injury: undefined } }, { size }));
  let same = 0; while (same < well.length && well[same] === hurt[same]) same++; // where the bandages start
  const wounds = hurt === well ? '' : hurt.slice(hurt.lastIndexOf('<', same), hurt.lastIndexOf('</svg>'));
  let svg = well;
  const id = svg.match(/id="(pf\d+)bg"/)[1], f = faceOf(op), a = anatomyOf(op), st = stateOf(op), light = lightOf(op), d = dice(`${op.id}|${op.name}|detail`);
  const [w0, j0, c0, y0] = HEADS[f.shape], w = w0 + a.headW, j = Math.min(w - 1.2, j0 + a.jawW), c = Math.max(2.4, Math.min(6, c0 + a.chinW)), chin = y0 + a.chinY, L = 32 - w, R = 32 + w;
  const skin = f.skin, shade = mix(skin, NAVY, 0.42), deep = mix(skin, NAVY, 0.62), mid = mix(skin, NAVY, 0.2), hi = mix(skin, '#ffffff', 0.22), lip = mix(skin, '#2a1210', 0.5), line = mix(skin, '#1a0c10', 0.72), lit = mix(skin, light, 0.38);
  const hair = f.hairColor, hairLit = mix(hair, light, 0.5), hD = mix(hair, '#000000', 0.34), hL = mix(hair, '#ffe2b8', 0.2), hLL = mix(hairLit, '#ffffff', 0.18), brow = mix(hair, '#0d0a09', 0.45), ch = f.chromeColor;
  const ex = a.eyeGap, ey = a.eyeY, nt = a.noseTip, nw = a.noseW, mw = a.mouthW, my = a.mouthY, covered = f.mask === 'faceplate', two = level >= 2, three = level >= 3;
  const pen = (p, col, t, o = 1, cap = 'round') => `<path d="${p}" stroke="${col}" stroke-width="${t}" fill="none" stroke-linecap="${cap}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`, fill = (p, col, o = 1) => `<path d="${p}" fill="${col}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  const put = (at, art, after = 0) => { if (at >= 0) svg = svg.slice(0, at + after) + art + svg.slice(at + after); };
  const tag = (needle, last = false) => { const i = last ? svg.lastIndexOf(needle) : svg.indexOf(needle); return i < 0 ? -1 : svg.lastIndexOf('<', i); };

  // Neck and collar, under the ears and head
  const nk = a.neck, shirt = f.shirt, sD = mix(shirt, '#000000', 0.42), sL = mix(shirt, '#ffffff', 0.12), sLit = mix(shirt, light, 0.62);
  let base = `<clipPath id="${id}dn"><path d="M${n(32 - nk)} 37V48Q32 51 ${n(32 + nk)} 48V37Z"/></clipPath><g clip-path="url(#${id}dn)">${fill(poly([20, 34], [44, 34], [44, chin - 0.2], [32 + c, chin + 1.4], [32 - c, chin + 2.2], [20, chin + 1]), deep, 0.75)}${two ? pen(M(32 + nk * 0.62, chin + 0.6, 33, 49.4), deep, 0.45, 0.7) : ''}</g>`;
  if (!f.monk && two) {
    base += `<g clip-path="url(#${id}s)">${fill(poly([26.2, 46.8], [24.2, 48.6], [30.2, 54], [32, 53]), sL)}${fill(poly([37.8, 46.8], [39.8, 48.6], [33.8, 54], [32, 53]), mix(shirt, light, 0.3))}${pen(`M24.2 48.6L30.2 54M39.8 48.6L33.8 54`, sD, 0.4, 1, 'butt')}${pen(M(19.6, 48.9, 20.2, 51, 18.6, 54) + M(44.4, 48.9, 43.8, 51, 45.4, 54), sD, 0.4)}`
      + (three ? `<path d="M18.9 49.2Q19.4 51 17.8 54M45.2 49.2Q44.6 51 46.2 54" stroke="${sL}" stroke-width=".25" stroke-dasharray=".55 .4" fill="none"/><path d="M24.9 48.4L30.4 53.3M39.1 48.4L33.6 53.3" stroke="${mix(shirt, '#ffffff', 0.3)}" stroke-width=".2" stroke-dasharray=".5 .35" fill="none"/>${fill(poly([13.2, 51], [16.4, 49.9], [16.6, 50.7], [13.4, 51.8]), sL)}${pen(M(47.4, 50.6, 50.6, 52.4), sD, 0.4)}` : '') + `${pen('M44.6 49.2C49 50.4 52.6 52 55 54.6', sLit, 0.45, 0.9)}</g>`;
  }
  put(svg.indexOf(`<ellipse cx="${L + 0.3 - a.earOut}"`), base);

  // Ears: a fold and an inner shadow
  const e = a.ear, ear = (x, s, col) => pen(`M${n(x - s * 0.2)} ${n(30 - 2.3 * e)}Q${n(x + s * 1.3 * e)} ${n(30 - 2 * e)} ${n(x + s * 0.9 * e)} ${n(30 + 0.4 * e)}`, col, 0.5) + fill(poly([x - s * 0.3, 30 - 1.2 * e], [x + s * 0.55 * e, 30 - 0.5 * e], [x + s * 0.2, 30 + 1.8 * e], [x - s * 0.4, 30 + 1.4 * e]), col);
  const headAt = tag(`<g clip-path="url(#${id}h)">`) ; // the first group clipped to the head: the face's planes
  put(svg.lastIndexOf('<path', headAt - 1), ear(L + 0.3 - a.earOut, -1, deep) + ear(R - 0.3 + a.earOut, 1, shade));

  // Small flat planes on the face, under the features
  const cheekY = Math.min(ey + 4.6, nt - 1);
  let planes = fill(poly([32 - nw - 0.3, nt + 0.5], [32 + nw * 0.8 + 0.2, nt + 0.5], [32.6, nt + 1.5], [31.4, nt + 1.7]), shade, 0.75) + fill(`M${n(32 - mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Q32 ${n(my + 2.7 + a.lower * 0.5)} ${n(32 + mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Q32 ${n(my + 3.6 + a.lower * 0.5)} ${n(32 - mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Z`, shade, 0.6);
  if (two) planes += fill(poly([32 + 1.5, ey - 2.4], [32 + ex + a.eyeW + 0.8, ey - 2.2], [32 + ex + a.eyeW + 0.4, ey - 0.4], [32 + ex, ey - 1.4], [32 + 1.7, ey + 0.8]), mid, 0.75) // under the lit brow
    + fill(poly([32 + nw + 1.6, cheekY], [32 + ex + 1.4, ey + 2.8], [R - 2.2, ey + 1.6], [32 + ex + 2, ey + 4]), hi, 0.75) // cheekbone
    + fill(poly([32.4, ey - 1.6], [33.1, ey - 0.6], [33, nt - 2.6], [32.4, nt - 1.8]), hi, 0.8) // bridge
    + fill(poly([32 - w * 0.72, ey + 3.4], [32 - nw - 1.8, ey + 3.2], [32 - nw - 2.2, nt], [32 - ex - 1, nt - 0.4]), mix(shade, skin, 0.35), 0.55) // light reaching the shadow cheek
    + fill(poly([L, 20], [L + 2, 21], [L + 2.6, 32], [32 - j - 0.4, 39], [32 - c, chin + 1], [L, chin]), deep, 0.4);
  if (three) planes += pen(M(32.3, nt + 1.8, 32.2, my - 0.8), mid, 0.4, 0.8) + pen(M(32 + ex + a.eyeW + 0.9, ey + 0.2, R - 2.2, ey - 0.4), mid, 0.3, 0.6) + fill(poly([R - 3.4, 20.5], [R - 1.9, 20], [R - 1.7, 26], [R - 3, 25]), mid, 0.6);
  const noseAt = svg.indexOf(`<path d="M31.5 ${ey + 1} `);
  if (!covered) put(noseAt, `<g clip-path="url(#${id}h)">${planes}</g>`);

  // Eyes stay small and graphic: a tint in the iris, a proper lid line, a lower lid
  const alive = !st.tired && st.expression !== 'dead', iris = ['#8a5a34', '#7a4a2a', '#9a6a3a', '#84552f', '#8f6236', '#6f8a68'][hash(`${op.id}|${op.name}|iris`) % 6];
  const eye = (s) => {
    const cx = 32 + s * ex, W = a.eyeW, out = [cx + s * W, ey - a.eyeTilt * 0.6], inn = [cx - s * W, ey + a.eyeTilt * 0.2], m = (out[1] + inn[1]) / 2, h = st.tired ? a.eyeH * 0.3 : st.expression === 'dead' ? 0.1 : st.expression === 'stressed' ? a.eyeH * 0.6 : a.eyeH, sh = s < 0;
    const r = Math.min(W * 0.62, h + 0.42);
    let art = '';
    if (alive) art += pen(`M${n(cx + 0.1 - r * 0.55)} ${n(ey + r * 0.22)}A${n(r * 0.6)} ${n(r * 0.6)} 0 0 0 ${n(cx + 0.1 + r * 0.55)} ${n(ey + r * 0.22)}`, sh ? mix(iris, NAVY, 0.25) : iris, 0.42);
    art += fill(`M${n(inn[0])} ${n(inn[1])}Q${n(cx)} ${n(m - 2 * h - 0.75)} ${n(out[0] + s * 0.75)} ${n(out[1] - 0.45)}Q${n(cx + s * W * 0.4)} ${n(m - 2 * h + 0.25)} ${n(inn[0])} ${n(inn[1])}Z`, line);
    art += pen(M(inn[0] + s * 0.5, inn[1] + 0.75, cx, m + 1.45 + a.eyeH * 0.4, out[0] - s * 0.2, out[1] + 0.7), sh ? deep : shade, 0.24, 0.5);
    if (two && a.lid !== 'mono' && a.lid !== 'hooded') art += pen(M(inn[0] + s * 0.3, inn[1] - 1, cx, m - 2 * h - 1.9, out[0] + s * 0.3, out[1] - 1.1), sh ? deep : shade, 0.3, 0.8);
    if (three) art += pen(M(out[0] + s * 0.1, out[1] - 0.2, out[0] + s * 0.95, out[1] - 0.85), line, 0.26);
    return art;
  };
  const lens = ['cybereye', 'half'].includes(f.chrome), eyesHidden = f.visor || covered || f.mask === 'goggles';
  if (!eyesHidden) {
    put(tag(`fill="${brow}"`), eye(-1) + (lens ? '' : eye(1)));
    if (two) { // a few hairs breaking the edge of each brow
      let p = ''; for (const s of [-1, 1]) for (let i = 0; i < (three ? 6 : 4); i++) { const u = i / 8, x = 32 + s * (ex - 2.2 + u * (a.eyeW + 2.6)), y = ey - 3.65 + a.browY - a.browArch * 0.5 * Math.sin(u * 3); p += `M${n(x)} ${n(y + a.browT * 0.2)}l${n(s * d(0.4, 0.75))} ${n(-a.browT * 0.35 - d(0.02, 0.18))}`; }
      const lipAt = tag(`fill="${mix(skin, '#7a3030', 0.18)}"`, true); if (st.expression !== 'dead') put(lipAt, pen(p, brow, 0.26, 1, 'butt'));
    }
  }
  if (!f.mask) { const at = svg.lastIndexOf(`fill="${mix(skin, '#7a3030', 0.18)}"/>`); put(at < 0 ? -1 : svg.indexOf('>', at) + 1, pen(M(32.4, my + 1.05 + a.lower * 0.2, 32 + mw * 0.45, my + 0.95 + a.lower * 0.12), mix(skin, '#ffffff', 0.35), 0.32, 0.75)); }

  // Beard: short strokes along the jaw
  if (two && f.facialHair === 'beard' && !f.mask) { const by = { [hD]: '', [hL]: '', [hLL]: '' }; for (let i = 0; i < (three ? 90 : 46); i++) { const x = d(L + 1, R - 1), y = d(33, chin), q = (x - 32) / w; if (Math.abs(x - 32) < 4.8 && y < my + 2.8 || y < 38.8 && Math.abs(q) < 0.78) continue; by[q > 0.5 ? hLL : i % 2 ? hD : hL] += `M${n(x)} ${n(y)}q${n(q * 0.3)} .7 ${n(-q * 0.3)} ${n(d(1, 1.8))}`; } put(svg.indexOf(`fill="${hairLit}" opacity="0.35"/>`), Object.entries(by).map(([k, p]) => pen(p, k, 0.32, 0.8)).join(''), `fill="${hairLit}" opacity="0.35"/>`.length); }

  // Chrome gets a housing before its light is drawn over it
  const steel = '#77808d', dark = '#171b22', rivet = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r=".34" fill="${steel}"/><circle cx="${n(x)}" cy="${n(y)}" r=".13" fill="${dark}"/>`;
  if (f.chrome === 'port' && !covered) { const x = R - 2.6; put(svg.indexOf(`<path d="M${x} 19 V27"`), `<rect x="${n(x - 0.95)}" y="18" width="1.9" height="${two ? 10.7 : 10.5}" rx=".5" fill="${dark}" stroke="${steel}" stroke-width=".28"/>${two ? pen(`M${n(x - 1.35)} 20v5.6`, shade, 0.4, 0.8) : ''}`); }
  const end = () => svg.lastIndexOf('</svg>');
  if (two && !covered) {
    if (f.chrome === 'circuit') put(end(), { jaw: [[R - 3, 35], [R - 1, 37], [35.5, 41.5]], temple: [[R - 3.5, 22.6], [R - 1.4, 23.6], [39.8, 25.2]], nose: [[29.3, 27.4], [34.7, 27.4], [32, 31]] }[f.circuit].map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r=".62" fill="${dark}" stroke="${steel}" stroke-width=".2"/><circle cx="${n(x)}" cy="${n(y)}" r=".28" fill="${ch}"/>`).join(''));
    if (f.chrome === 'seam') put(end(), rivet(R - 6, 31.5) + rivet(R - 2.5, 35) + (three && !f.visor ? pen(`M${n(R - 5.1)} 25.3L${n(R - 5.5)} 31.1`, hi, 0.22, 0.8) : ''));
    if (f.chrome === 'cybereye') { const x = 32 + ex; put(end(), `<circle cx="${n(x)}" cy="${ey}" r="1.75" fill="none" stroke="${steel}" stroke-width=".3" stroke-dasharray=".5 .42"/>${pen(`M${n(x - 1.5)} ${n(ey - 1.3)}A2 2 0 0 1 ${n(x + 0.4)} ${n(ey - 1.95)}`, '#ffffff', 0.32, 0.85)}${rivet(x + 2.9, ey - 2.1)}${rivet(x - 2.7, ey + 2)}${three ? pen(`M${n(x + 2.6)} ${n(ey + 0.6)}L${n(R - 0.8)} ${n(ey + 1.6)}`, steel, 0.4) : ''}`); }
    if (f.chrome === 'port') put(end(), pen(`M${n(R - 2.6)} 19.4V25.6`, mix(ch, '#ffffff', 0.3), 0.4, n(0.6 + st.load * 0.4)));
    if (f.mask === 'grille') { let v = ''; for (let i = 0; i < 3; i++) v += `M${n(L + 4.2 + i)} ${n(35.2 + i * 0.3)}l.5 2.8M${n(R - 4.2 - i)} ${n(35.2 + i * 0.3)}l-.5 2.8`; put(end(), pen(v, '#05070a', 0.42) + pen(M(L + 3, 34.7, 32, 32.1, R - 3, 34.7), mix('#101318', '#ffffff', 0.28), 0.28) + rivet(L + 2.9, 35.6) + rivet(R - 2.9, 35.6) + (three ? `<rect x="28.4" y="38.2" width="7.2" height="4" rx=".5" fill="none" stroke="#3a414d" stroke-width=".25"/>` : '')); }
    if (f.visor) put(end(), fill(poly([33.5, 26.2], [35.4, 26.1], [33.7, 31.4], [31.8, 31.5]), '#ffffff', 0.1) + pen(`M${n(L - 0.6)} 31.4L${n(R + 0.5)} 31`, '#3a424f', 0.3) + rivet(L + 0.2, 29.6) + rivet(R - 0.2, 29.3) + (three ? pen(`M${n(L + 2)} 29.8h1.8M${n(L + 4.4)} 29.8h.7M${n(L + 2)} 30.5h1`, light, 0.25, 0.6) : ''));
  }

  // Hair: flat locks inside today's own silhouettes
  const s = f.hair, N = [0, 11, 22, 40][level], t = [0, 0.5, 0.42, 0.34][level], by = {};
  const tone = (x) => (x > 32 + w * 0.42 ? (d() < 0.6 ? hLL : mix(hairLit, '#000000', 0.22)) : x < 32 - w * 0.3 ? (d() < 0.7 ? hD : hL) : d() < 0.5 ? hD : hL), add = (x, p) => { const k = tone(x); by[k] = (by[k] ?? '') + p; };
  const flush = (o = 0.85) => { const r = Object.entries(by).map(([k, p]) => fill(p, k, o)).join(''); for (const k in by) delete by[k]; return r; };
  const v = { crop: 1.5, long: 2, bob: 2, bun: 1, locs: 2.5, fiber: 2.5, undercut: 4 }[s] ?? 0;
  if (['long', 'bob'].includes(s)) { const y1 = s === 'long' ? 54 : 41; for (let i = 0; i < N * 0.7; i++) { const k = i % 2 ? 1 : -1, o = d(-1.6, 1.4), x = 32 + k * (w + o); add(x, lock(x, d(22, 28), x + k * d(-0.2, 0.9), y1 * 0.72, 32 + k * (w + o * 1.3), y1 - d(0, 2), t)); } const b = `fill="${hair}"/>`; put(svg.indexOf(b), `<g clip-path="url(#${id}b)">${flush()}</g>`, b.length); }
  if (['locs', 'fiber'].includes(s)) { let p = '', q = ''; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 32 + k * (w - 0.4 + i * 1.25); p += `M${n(x)} 26L${n(x + k * 0.5)} 54`; for (let y = 27 + i * 0.5; y < 53; y += three ? 1.5 : 2.4) q += `M${n(x + 0.25)} ${n(y)}l.8 .45`; } const b = `fill="${hair}"/>`; put(svg.indexOf(b), `<g clip-path="url(#${id}b)">${pen(p, hD, 0.4)}${two ? pen(q, hL, 0.28, 0.8) : ''}</g>`, b.length); }
  if (s === 'curls') { let p = '', q = ''; const blobs = [[L + 1, 18, 5.2], [L + 6, 12.5, 5.6], [32, 10.5, 5.8], [R - 6, 12, 5.6], [R - 1, 17.5, 5.2], [L - 1, 25, 4], [R + 1, 24, 4]]; for (let i = 0; i < N * 2; i++) { const [bx, b1, br] = blobs[i % 7], an = d(3.3, 6.1), rr = br * d(0.35, 0.86), x = bx + Math.cos(an) * rr, y = b1 + Math.sin(an) * rr, r = d(0.7, 1.15); const c1 = `M${n(x - r * 1.2)} ${n(y + r * 0.3)}A${n(r * 1.3)} ${n(r * 1.3)} 0 0 1 ${n(x + r * 1.2)} ${n(y + r * 0.1)}`; if (((x - 32) / (w + 0.2)) ** 2 + ((y - 27) / 16.2) ** 2 < 1.03) continue; if (i % 3) p += c1; else q += c1; }
    const g0 = svg.lastIndexOf(`<g fill="${hairLit}" opacity="0.55">`); put(g0, pen(p, hD, 0.5, 0.45) + pen(q, mix(hair, '#ffffff', 0.4), 0.42, 0.6)); }
  const anchor = `fill="${hairLit}" opacity="0.75"/>`, at = svg.indexOf(anchor);
  if (at >= 0) {
    let art = '';
    if (s === 'buzz') { let p = '', q = '', l = ''; for (let i = 0; i < N * 8; i++) { const x = d(L, R), y = d(9.5, 25), k = (x - 32) / w, m = `M${n(x)} ${n(y)}l${n(k * 0.35)} .55`; if (k > 0.35) l += m; else if (i % 2) p += m; else q += m; } art = pen(p, hD, 0.26, 0.8) + pen(q, hL, 0.24, 0.8) + pen(l, hLL, 0.24, 0.8); }
    else if (['bun', 'slick'].includes(s)) { for (let i = 0; i < N; i++) { const q = -1 + (2 * (i + d())) / N, x = 32 + q * (w - 0.6); add(x, lock(x, 19 + q * q * 5, 32 + q * w * 1.05, 11.5 + Math.abs(q) * 2, 32.6 + q * 3.4, 7.6 - v * 0.4, t)); } art = flush(); }
    else if (['locs', 'fiber'].includes(s)) { let p = '', q = ''; for (let i = 0; i < 9; i++) { const k = -1 + i / 4, P = `M${n(32 + k * 3)} 6.6Q${n(32 + k * w * 0.98)} ${n(9.6 + Math.abs(k))} ${n(32 + k * (w - 0.2))} ${n(18.6 + k * k * 7)}`; p += P; q += `M${n(32 + k * 3 + 0.5)} 6.9Q${n(32 + k * w * 0.98 + 0.5)} ${n(10 + Math.abs(k))} ${n(32 + k * (w - 0.2) + 0.5)} ${n(18.4 + k * k * 7)}`; } art = pen(p, hD, 0.5) + (two ? pen(q, hL, 0.22, 0.7) : ''); }
    else for (let i = 0; i <= N; i++) { const k = i / N; if (i % 3) add(32 + w * (0.95 - k * 0.75), lock(28 + d(-0.4, 0.4), 8.8 - v * 0.7 + k * 8, R - k * w * 0.9, 9.2 - v + k * 8.8, R + 0.5 - k * 4.6, 25.4 - k * 6.4, t * 1.2)); else add(32 - w * (0.95 - k * 0.4), lock(28 + d(-0.4, 0.4), 8.8 - v * 0.7 + k * 8, L + k * 4, 9.8 - v + k * 8.4, L - 0.4 + k * 3.6, 26 - k * 6, t * 1.1)); }
    put(at, art || flush(), anchor.length);
    if (s === 'bun') { const b = `<circle cx="33" cy="4.5" r="4.4" fill="${hair}"/>`; put(svg.indexOf(b), pen('M29.6 6.2Q32.4 2.6 36.6 4.2M30.4 7.6Q33.4 4.8 36.6 6.4', hD, 0.4) + (two ? pen('M29.4 8.2Q33 9.8 36.4 8', ch, 0.55) : ''), b.length); }
  }
  if (s === 'bald' && two && !f.monk && !f.headwear) { let p = ''; for (let i = 0; i < (three ? 90 : 50); i++) { const x = d(L + 0.6, R - 2), y = d(12, 23), k = (x - 32) / w; if (y > 16.5 + k * k * 7 || y < 11.6 + k * k * 8) continue; p += `M${n(x)} ${n(y)}l.02 .3`; } put(noseAt < 0 ? -1 : svg.indexOf(`<path d="M31.5 ${ey + 1} `), pen(p, deep, 0.24, 0.5)); }
  put(end(), wounds);
  return svg;
}
