// Mockup only, round 4 (2026-12-22): the owner likes the originals ("could we work off of this art and just keep this style but give
// it more detail in terms of some of the little things without making them too photoreal"). So this redraws nothing: it takes the
// game's own portrait() and slips small flat shapes into it at the right depth. Same faces, pose, light, frame and background.
//   level 1 a touch: eyes, ears, neck, lips, a few locks of hair · 2 detailed: + small face planes, brows, beard, real chrome, collar
//   level 3 rich: + many more locks, stitching, finer hardware
//   pick (round 5): level 2 with the original mouth untouched, and every tattoo and accessory drawn in full
import { portrait, mix, faceOf, anatomyOf, stateOf, hash, lightOf, tattooLook } from '../../../src/ui/art.js';
let uid = 1;
const NAVY = '#1b2340', n = (v) => Math.round(v * 100) / 100;
const HEADS = { oval: [11.5, 7.5, 3.2, 45], round: [12.5, 9, 4, 44], square: [12, 10, 5, 45], long: [10.8, 7, 3, 46.5] }; // art.js HEAD_SHAPES
function dice(seed) { let s = hash(seed) || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; return (a = 0, b = 1) => a + (b - a) * r(); }
const M = (x, y, ...q) => `M${n(x)} ${n(y)}${q.length === 2 ? 'L' : q.length ? 'Q' : ''}${q.map(n).join(' ')}`;
const poly = (...p) => `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
function lock(x0, y0, cx, cy, x1, y1, t) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, a = (-dy / l) * t, b = (dx / l) * t; return `M${n(x0)} ${n(y0)}Q${n(cx + a)} ${n(cy + b)} ${n(x1)} ${n(y1)}Q${n(cx - a)} ${n(cy - b)} ${n(x0)} ${n(y0)}Z`; }

export function portraitDetail(op, { size = 200, level = 2, pick = false } = {}) {
  const norm = (x) => x.replace(/pf\d+/g, `pf0${uid}`); uid++;
  const hurt = norm(portrait(op, { size, detail: false })), well = norm(portrait({ ...op, condition: { ...op.condition, injury: undefined } }, { size, detail: false }));
  let same = 0; while (same < well.length && well[same] === hurt[same]) same++; // where the bandages start
  const wounds = hurt === well ? '' : hurt.slice(hurt.lastIndexOf('<', same), hurt.lastIndexOf('</svg>'));
  let svg = well;
  const id = svg.match(/id="(pf\d+)bg"/)[1], f = faceOf(op), a = anatomyOf(op), st = stateOf(op), light = lightOf(op), d = dice(`${op.id}|${op.name}|detail`);
  const [w0, j0, c0, y0] = HEADS[f.shape], w = w0 + a.headW, j = Math.min(w - 1.2, j0 + a.jawW), c = Math.max(2.4, Math.min(6, c0 + a.chinW)), chin = y0 + a.chinY, L = 32 - w, R = 32 + w;
  const skin = f.skin, shade = mix(skin, NAVY, 0.42), deep = mix(skin, NAVY, 0.62), mid = mix(skin, NAVY, 0.2), hi = mix(skin, '#ffffff', 0.22), lip = mix(skin, '#2a1210', 0.5), line = mix(skin, '#1a0c10', 0.72), lit = mix(skin, light, 0.38);
  const hair = f.hairColor, hairLit = mix(hair, light, 0.5), hD = mix(hair, '#000000', 0.34), hL = mix(hair, '#ffe2b8', 0.2), hLL = mix(hairLit, '#ffffff', 0.18), brow = mix(hair, '#0d0a09', 0.45), ch = f.chromeColor;
  const ex = a.eyeGap, ey = a.eyeY, nt = a.noseTip, nw = a.noseW, mw = a.mouthW, my = a.mouthY, covered = f.mask === 'faceplate', two = level >= 2, three = level >= 3, kit = pick || three;
  const pen = (p, col, t, o = 1, cap = 'round') => `<path d="${p}" stroke="${col}" stroke-width="${t}" fill="none" stroke-linecap="${cap}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`, fill = (p, col, o = 1) => `<path d="${p}" fill="${col}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  const put = (at, art, after = 0) => { if (at >= 0) svg = svg.slice(0, at + after) + art + svg.slice(at + after); };
  const tag = (needle, last = false) => { const i = last ? svg.lastIndexOf(needle) : svg.indexOf(needle); return i < 0 ? -1 : svg.lastIndexOf('<', i); };

  // Neck and collar, under the ears and head
  const nk = a.neck, shirt = f.shirt, sD = mix(shirt, '#000000', 0.42), sL = mix(shirt, '#ffffff', 0.12), sLit = mix(shirt, light, 0.62);
  let base = `<clipPath id="${id}dn"><path d="M${n(32 - nk)} 37V48Q32 51 ${n(32 + nk)} 48V37Z"/></clipPath><g clip-path="url(#${id}dn)">${fill(poly([20, 34], [44, 34], [44, chin - 0.2], [32 + c, chin + 1.4], [32 - c, chin + 2.2], [20, chin + 1]), deep, 0.75)}${two ? pen(M(32 + nk * 0.62, chin + 0.6, 33, 49.4), deep, 0.45, 0.7) : ''}</g>`;
  if (!f.monk && two) {
    base += `<g clip-path="url(#${id}s)">${fill(poly([26.2, 46.8], [24.2, 48.6], [30.2, 54], [32, 53]), sL)}${fill(poly([37.8, 46.8], [39.8, 48.6], [33.8, 54], [32, 53]), mix(shirt, light, 0.3))}${pen(`M24.2 48.6L30.2 54M39.8 48.6L33.8 54`, sD, 0.4, 1, 'butt')}${pen(M(19.6, 48.9, 20.2, 51, 18.6, 54) + M(44.4, 48.9, 43.8, 51, 45.4, 54), sD, 0.4)}`
      + (kit ? `<path d="M18.9 49.2Q19.4 51 17.8 54M45.2 49.2Q44.6 51 46.2 54" stroke="${sL}" stroke-width=".25" stroke-dasharray=".55 .4" fill="none"/><path d="M24.9 48.4L30.4 53.3M39.1 48.4L33.6 53.3" stroke="${mix(shirt, '#ffffff', 0.3)}" stroke-width=".2" stroke-dasharray=".5 .35" fill="none"/>${fill(poly([13.2, 51], [16.4, 49.9], [16.6, 50.7], [13.4, 51.8]), sL)}${pen(M(47.4, 50.6, 50.6, 52.4), sD, 0.4)}` : '') + `${pen('M44.6 49.2C49 50.4 52.6 52 55 54.6', sLit, 0.45, 0.9)}</g>`;
  }
  put(svg.indexOf(`<ellipse cx="${L + 0.3 - a.earOut}"`), base);

  // Ears: a fold and an inner shadow
  const e = a.ear, ear = (x, s, col) => pen(`M${n(x - s * 0.2)} ${n(30 - 2.3 * e)}Q${n(x + s * 1.3 * e)} ${n(30 - 2 * e)} ${n(x + s * 0.9 * e)} ${n(30 + 0.4 * e)}`, col, 0.5) + fill(poly([x - s * 0.3, 30 - 1.2 * e], [x + s * 0.55 * e, 30 - 0.5 * e], [x + s * 0.2, 30 + 1.8 * e], [x - s * 0.4, 30 + 1.4 * e]), col);
  const headAt = tag(`<g clip-path="url(#${id}h)">`) ; // the first group clipped to the head: the face's planes
  put(svg.lastIndexOf('<path', headAt - 1), ear(L + 0.3 - a.earOut, -1, deep) + ear(R - 0.3 + a.earOut, 1, shade));

  // Small flat planes on the face, under the features
  const cheekY = Math.min(ey + 4.6, nt - 1);
  let planes = fill(poly([32 - nw - 0.3, nt + 0.5], [32 + nw * 0.8 + 0.2, nt + 0.5], [32.6, nt + 1.5], [31.4, nt + 1.7]), shade, 0.75) + (pick ? '' : fill(`M${n(32 - mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Q32 ${n(my + 2.7 + a.lower * 0.5)} ${n(32 + mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Q32 ${n(my + 3.6 + a.lower * 0.5)} ${n(32 - mw * 0.6)} ${n(my + 2 + a.lower * 0.45)}Z`, shade, 0.6));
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
  if (!f.mask && !pick) { const at = svg.lastIndexOf(`fill="${mix(skin, '#7a3030', 0.18)}"/>`); put(at < 0 ? -1 : svg.indexOf('>', at) + 1, pen(M(32.4, my + 1.05 + a.lower * 0.2, 32 + mw * 0.45, my + 0.95 + a.lower * 0.12), mix(skin, '#ffffff', 0.35), 0.32, 0.75)); }

  // Beard: short strokes along the jaw
  if (two && f.facialHair === 'beard' && !f.mask) { const by = { [hD]: '', [hL]: '', [hLL]: '' }; for (let i = 0; i < (three ? 90 : 46); i++) { const x = d(L + 1, R - 1), y = d(33, chin), q = (x - 32) / w; if (Math.abs(x - 32) < 4.8 && y < my + 2.8 || y < 38.8 && Math.abs(q) < 0.78) continue; by[q > 0.5 ? hLL : i % 2 ? hD : hL] += `M${n(x)} ${n(y)}q${n(q * 0.3)} .7 ${n(-q * 0.3)} ${n(d(1, 1.8))}`; } put(svg.indexOf(`fill="${hairLit}" opacity="0.35"/>`), Object.entries(by).map(([k, p]) => pen(p, k, 0.32, 0.8)).join(''), `fill="${hairLit}" opacity="0.35"/>`.length); }

  // Chrome gets a housing before its light is drawn over it
  const steel = '#77808d', dark = '#171b22', rivet = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r=".34" fill="${steel}"/><circle cx="${n(x)}" cy="${n(y)}" r=".13" fill="${dark}"/>`;
  if (f.chrome === 'port' && !covered) { const x = R - 2.6; put(svg.indexOf(`<path d="M${x} 19 V27"`), `<rect x="${n(x - 0.95)}" y="18" width="1.9" height="${two ? 10.7 : 10.5}" rx=".5" fill="${dark}" stroke="${steel}" stroke-width=".28"/>${two ? pen(`M${n(x - 1.35)} 20v5.6`, shade, 0.4, 0.8) : ''}`); }
  const end = () => svg.lastIndexOf('</svg>');
  if (two && !covered) {
    if (f.chrome === 'circuit') put(end(), { jaw: [[R - 3, 35], [R - 1, 37], [35.5, 41.5]], temple: [[R - 3.5, 22.6], [R - 1.4, 23.6], [39.8, 25.2]], nose: [[29.3, 27.4], [34.7, 27.4], [32, 31]] }[f.circuit].map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r=".62" fill="${dark}" stroke="${steel}" stroke-width=".2"/><circle cx="${n(x)}" cy="${n(y)}" r=".28" fill="${ch}"/>`).join(''));
    if (f.chrome === 'seam') put(end(), rivet(R - 6, 31.5) + rivet(R - 2.5, 35) + (kit && !f.visor ? pen(`M${n(R - 5.1)} 25.3L${n(R - 5.5)} 31.1`, hi, 0.22, 0.8) : ''));
    if (f.chrome === 'cybereye') { const x = 32 + ex; put(end(), `<circle cx="${n(x)}" cy="${ey}" r="1.75" fill="none" stroke="${steel}" stroke-width=".3" stroke-dasharray=".5 .42"/>${pen(`M${n(x - 1.5)} ${n(ey - 1.3)}A2 2 0 0 1 ${n(x + 0.4)} ${n(ey - 1.95)}`, '#ffffff', 0.32, 0.85)}${rivet(x + 2.9, ey - 2.1)}${rivet(x - 2.7, ey + 2)}${kit ? pen(`M${n(x + 2.6)} ${n(ey + 0.6)}L${n(R - 0.8)} ${n(ey + 1.6)}`, steel, 0.4) : ''}`); }
    if (f.chrome === 'port') put(end(), pen(`M${n(R - 2.6)} 19.4V25.6`, mix(ch, '#ffffff', 0.3), 0.4, n(0.6 + st.load * 0.4)));
    if (f.mask === 'grille') { let v = ''; for (let i = 0; i < 3; i++) v += `M${n(L + 4.2 + i)} ${n(35.2 + i * 0.3)}l.5 2.8M${n(R - 4.2 - i)} ${n(35.2 + i * 0.3)}l-.5 2.8`; put(end(), pen(v, '#05070a', 0.42) + pen(M(L + 3, 34.7, 32, 32.1, R - 3, 34.7), mix('#101318', '#ffffff', 0.28), 0.28) + rivet(L + 2.9, 35.6) + rivet(R - 2.9, 35.6) + (kit ? `<rect x="28.4" y="38.2" width="7.2" height="4" rx=".5" fill="none" stroke="#3a414d" stroke-width=".25"/>` : '')); }
    if (f.visor) put(end(), fill(poly([33.5, 26.2], [35.4, 26.1], [33.7, 31.4], [31.8, 31.5]), '#ffffff', 0.1) + pen(`M${n(L - 0.6)} 31.4L${n(R + 0.5)} 31`, '#3a424f', 0.3) + rivet(L + 0.2, 29.6) + rivet(R - 0.2, 29.3) + (kit ? pen(`M${n(L + 2)} 29.8h1.8M${n(L + 4.4)} 29.8h.7M${n(L + 2)} 30.5h1`, light, 0.25, 0.6) : ''));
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
  if (pick) accessories();
  put(end(), wounds);
  return svg;

  // Tattoos and everything worn, each on top of the game's own drawing of it
  function accessories() {
    const after = (needle, art) => { const i = svg.indexOf(needle); put(i, art, needle.length); };
    const under = mix(skin, '#0a1620', 0.62), fine = (p, t = 0.3) => pen(p, under, t + 0.4, 0.4, 'butt') + pen(p, light, t, 0.85, 'butt'), spot = (x, y, k = 0.32) => `<rect x="${n(x - k)}" y="${n(y - k)}" width="${2 * k}" height="${2 * k}" fill="${light}" stroke="none" opacity=".9"/>`, wash = (p) => `<path d="${p}" fill="${light}" opacity=".16" stroke="none"/>`;
    if (f.marking === 'tattoo') {
      const more = {
        lantern: () => wash('M0 -4L3.4 0L0 4L-3.4 0Z') + fine('M0 -6.4V-4.6M-1.3 -5.4H1.3M-1 5v1.5M0 4.6v2.4M1 5v1.5') + fine('M-2.4 -2.9L-3.9 -1.2M2.4 -2.9L3.9 -1.2M-2.4 2.9L-3.9 1.2M2.4 2.9L3.9 1.2', 0.24) + spot(-5.8, 0) + spot(5.8, 0),
        bracket: () => fine('M-5 -4v-3h3M5 4v3h-3', 0.24) + fine('M-3.4 0l3 -3M1.6 4.8l2 -2', 0.24) + spot(-1.2, -4.6) + spot(1.4, 4.8) + spot(3.2, -3.4, 0.4) + fine('M2 -4.6h2.4M-4.6 1.4v1.4', 0.24),
        circuit: () => fine('M-4 -4.4h3.6l2.8 2.8v3l1.4 1.4M-4 -1.6h2.4l1.2 1.2v3l1.6 1.6', 0.24) + spot(-4.2, -4.4) + spot(-4.2, -1.6) + spot(1.2, 4.4, 0.42) + fine('M-2.8 1h1.2v2.4M-3.8 3.4h1', 0.24) + spot(-3, 1),
        scales: () => [0, 1, 2].map((q) => [0, 1, 2].map((k) => { const x = -2.8 + k * 2.8 + (q % 2) * 1.4, y = -2.8 + q * 2.4; return wash(`M${x - 1.4} ${y}L${x} ${y + 1.3}L${x + 1.4} ${y}L${x} ${y - 0.7}Z`) + fine(`M${x - 0.75} ${y - 0.1}l.75 .65l.75 -.65`, 0.2); }).join('')).join('') + fine('M-4.4 -4.4H4.4M-3 4.4H5.6', 0.24) + spot(-5, -4.4) + spot(6, 4.4),
        steps: () => wash('M-3.4 3.6v-2.2h2.2v-2.2h2.2v-2.2h2.2v1.2h-1.4v1.4h-1.4v1.4h-1.4v2.2Z') + fine('M-4.8 4.8v-4.6h2.2v-2.2h2.2v-2.2h2.2M-4.8 4.8h6.4', 0.24) + fine('M0.8 3.6h2M1.8 2.2h2M2.8 0.8h1.4', 0.24) + spot(2.4, -4.4) + spot(3.6, 3.6),
        reticle: () => `<circle r="4.1" fill="none" stroke="${light}" stroke-width=".26" stroke-dasharray="1.1 .7" opacity=".85"/><circle r="1.5" fill="${light}" opacity=".18" stroke="none"/>` + fine('M-1.9 -1.9L-1 -1M1.9 1.9L1 1M1.9 -1.9L1 -1M-1.9 1.9L-1 1', 0.24) + fine('M3.4 -4.6h1.4v1.4M-3.4 4.6h-1.4v-1.4', 0.24) + spot(4.4, 4.4, 0.26),
      }[tattooLook(op)];
      const i = svg.indexOf('scale(0.8 0.82)'); if (i > 0 && more) put(svg.indexOf('</g></g></g>', i), more());
    }
    if (f.marking === 'barcode') { let p = ''; for (const x of [30.2, 30.9, 31.4, 32.3, 32.8, 33.6]) p += `M${x} ${n(chin - 1.6)}h${x === 31.4 ? 0.6 : 0.4}`; put(noseAt2(), `<g clip-path="url(#${id}h)">${pen(p, mix(skin, '#05080c', 0.7), 0.32, 0.8, 'butt')}${pen(`M29.4 ${n(chin - 5.4)}v-.5h.9M34.6 ${n(chin - 5.4)}v-.5h-.9`, light, 0.24, 0.8, 'butt')}</g>`); }
    if (f.marking === 'scar' || f.marking === 'cut') { const pts = f.marking === 'scar' ? [[L + 2.5, 22], [L + 4, 24], [L + 3.2, 25.2], [L + 5, 28]] : [[L + 3, 22.5], [L + 6, 27]], p = `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`; after(f.marking === 'scar' ? 'stroke-width="0.75" fill="none" stroke-linejoin="bevel"/>' : `stroke="${mix(skin, '#ffd5d5', 0.35)}" stroke-width="0.7"/>`, `<path d="${p}" transform="translate(-.45 .25)" stroke="${deep}" stroke-width=".28" fill="none"/>` + pen(f.marking === 'scar' ? `M${n(L + 2.6)} 23.5l1.3 -.7M${n(L + 3.2)} 27l1.6 -.7` : `M${n(L + 3.3)} 24.3l1.3 -.8M${n(L + 4.5)} 26l1.3 -.8`, mix(skin, '#ffd5d5', 0.35), 0.28)); }
    if (f.hair === 'undercut') { const i = svg.indexOf(`M${L + 1.2} 15.6V25.4`); if (i > 0) put(svg.indexOf('</g>', i), fine(`M${n(L + 3.7)} 17.2v1.6M${n(L + 3.7)} 20v1.6M${n(L + 3.7)} 22.8v1.6M${n(L + 0.3)} 17.6v6`, 0.22)); }

    if (f.earring) after(`<circle cx="${R}" cy="34" r="0.9" fill="#f2b544"/>`, `<circle cx="${n(R - 0.25)}" cy="33.75" r=".28" fill="#fff" opacity=".8"/><circle cx="${n(R)}" cy="35.9" r="1.05" fill="none" stroke="#f2b544" stroke-width=".42"/><path d="M${n(R - 0.35)} 37h.7v2.3l-.35 .5l-.35 -.5Z" fill="${mix('#f2b544', light, 0.3)}"/><path d="M${n(R + 0.75)} 35.2A1.05 1.05 0 0 1 ${n(R + 0.75)} 36.6" stroke="#ffe9b8" stroke-width=".25" fill="none"/>`);
    if (f.glasses && f.chrome !== 'cybereye' && !f.visor) {
      const lw = Math.max(5.6, 2 * a.eyeW + 1.6), y = ey - 2, l = 32 - ex - lw / 2, rr = 32 + ex - lw / 2;
      const one = (x) => fill(poly([x + lw * 0.52, y + 0.4], [x + lw * 0.74, y + 0.4], [x + lw * 0.46, y + 3.8], [x + lw * 0.24, y + 3.8]), '#ffffff', 0.16) + fill(poly([x + lw * 0.8, y + 0.4], [x + lw * 0.87, y + 0.4], [x + lw * 0.59, y + 3.8], [x + lw * 0.52, y + 3.8]), '#ffffff', 0.16) + pen(`M${n(x + 1)} ${n(y - 0.12)}h${n(lw - 2)}`, mix('#0d0d0f', '#ffffff', 0.4), 0.22);
      after(`H${rr}" stroke="#0d0d0f" stroke-width="0.8"/>`, one(l) + one(rr) + pen(`M${n(l)} ${n(y + 1.2)}L${n(L - 0.4)} ${n(y + 0.7)}M${n(rr + lw)} ${n(y + 1.2)}L${n(R + 0.4)} ${n(y + 0.7)}`, '#0d0d0f', 0.7) + rivet(l + 0.1, y + 1.2) + rivet(rr + lw - 0.1, y + 1.2) + pen(`M${n(l + lw)} ${n(y + 2.6)}l.5 .9M${n(rr)} ${n(y + 2.6)}l-.5 .9`, steel, 0.3) + pen(`M${n(rr + lw - 1.9)} ${n(y + 3.4)}h1`, light, 0.3));
    }
    if (f.mask === 'respirator' || f.mask === 'goggles') {
      let p = ''; for (const x of [26, 38]) { for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + 0.39; p += `M${n(x + Math.cos(q) * 1.9)} ${n(41.2 + Math.sin(q) * 1.9)}L${n(x + Math.cos(q) * 2.45)} ${n(41.2 + Math.sin(q) * 2.45)}`; } }
      put(end(), pen(p, '#14171c', 0.32) + [26, 38].map((x) => pen(`M${x - 1.6} 39.3A2.5 2.5 0 0 1 ${x + 1.6} 39.3`, x > 32 ? light : steel, 0.32, 0.8)).join('') + pen(`M${n(L + 3)} 34.7Q32 31.9 ${n(R - 3)} 34.7`, steel, 0.28, 0.7) + pen('M29.4 34.4L29 36.6M34.6 34.4L35 36.6M30.2 44.2h3.6', '#14171c', 0.35) + pen('M30.6 39.6h2.8', '#14171c', 0.5) + rivet(L + 3, 35.7) + rivet(R - 3, 35.7));
    }
    if (f.mask === 'goggles') put(end(), [27.4, 36.6].map((x) => `<circle cx="${x}" cy="29" r="3.05" fill="none" stroke="${steel}" stroke-width=".28" stroke-dasharray=".7 .5"/>` + rivet(x - 2.3, 26.9) + rivet(x + 2.3, 31.1) + pen(`M${x - 1} 30.6L${x + 1.2} 27.9M${x - 0.1} 30.9L${x + 1.6} 28.8`, '#ffffff', 0.25, 0.4)).join('') + pen(`M${n(L - 0.5)} 28.8h2.4M${n(R - 1.9)} 28.8h2.4`, steel, 0.2, 0.8, 'butt'));
    if (f.mask === 'jawplate') put(end(), rivet(L + 3.2, 35.6) + rivet(R - 3.2, 35.6) + rivet(32 - j + 1, 40.4) + rivet(32 + j - 1, 40.4) + pen(`M${n(L + 2.2)} 34.9L32 33.3L${n(R - 2.2)} 34.9`, mix('#4a525d', '#ffffff', 0.4), 0.28) + pen(`M${n(L + 4.4)} 36.2L28.4 37.4V41.6L${n(32 - c)} ${n(chin - 1.6)}M${n(R - 4.4)} 36.2L35.6 37.4V41.6L${n(32 + c)} ${n(chin - 1.6)}`, '#2b3038', 0.32) + pen(`M${n(L + 5)} 38.2l1.6 .4M${n(L + 5.4)} 39.2l1.2 .3`, mix('#4a525d', '#ffffff', 0.25), 0.25) + pen(`M${n(R - 6.4)} 38.4h1.5`, ch, 0.45));
    if (covered) put(end(), `<g clip-path="url(#${id}h)">` + pen(`M${n(L)} 24.4L27 25.6L31 25M${n(R)} 24.4L37 25.6L33 25M${n(L + 1)} 33L27.6 34.4V43M${n(R - 1)} 33L36.4 34.4V43M29 14.6h6l-1 3h-4Z`, '#14171c', 0.36) + pen(`M27 25.9L31 25.3M33 25.3L37 25.9M27.9 34.6V42.6`, mix('#2b3039', '#ffffff', 0.28), 0.22) + rivet(L + 2.2, 25.8) + rivet(R - 2.2, 25.8) + rivet(28.4, 44) + rivet(35.6, 44) + pen('M37.6 36.4h2.2M37.6 37.4h1.4', ch, 0.32, 0.8) + pen('M30.6 15.8h2.8', ch, 0.35, 0.8) + '</g>');
    if (f.chrome === 'half' && !covered) { const x = 32 + ex; put(end(), `<circle cx="${n(x)}" cy="${ey}" r="1.75" fill="none" stroke="${steel}" stroke-width=".28" stroke-dasharray=".5 .42"/>${pen(`M${n(x - 1.4)} ${n(ey - 1.2)}A1.9 1.9 0 0 1 ${n(x + 0.4)} ${n(ey - 1.85)}`, '#ffffff', 0.3, 0.8)}` + (f.mask ? '' : pen(`M36.8 23.4L${n(R - 1.6)} 22.6M${n(R - 3.6)} 33.4L${n(R - 4.4)} 37.6M38.6 38.6h1.8`, '#2b3038', 0.36) + pen(`M35.6 18.4L${n(R - 1.2)} 19.9M36.8 34L${n(R - 1.2)} 31.9`, mix('#58606b', '#ffffff', 0.35), 0.2) + rivet(37, 38.9) + rivet(R - 2.4, 21.3) + rivet(36.8, 32.2) + pen(`M${n(R - 3.2)} 25.2v2`, ch, 0.4))); }
    if (f.headwear) {
      const h = { jingasa: [13, 51, 19.5, 8.5, 3], neonhat: [13.5, 50.5, 19.2, 9.5, 2.6], douli: [11, 53, 21.5, 6.8, 3.4] }[f.headwear], [hl, hr, br, ap, sag] = h, out = `M${hl} ${br}L32 ${ap}L${hr} ${br}Q32 ${br + sag} ${hl} ${br}Z`, on = (k, t) => [32 + (hr - 32) * k * t, ap + (br - ap) * t + sag * 0.5 * (1 - k * k) * t];
      let p = '', q = '';
      if (f.headwear === 'douli') for (let i = -9; i <= 9; i++) { const [x, y] = on(i / 9.5, 1); p += `M32 ${ap}L${n(x)} ${n(y)}`; } // the cane under the weave
      if (f.headwear === 'douli') for (const t of [0.18, 0.42, 0.68, 0.92]) q += `M${n(32 - (hr - 32) * t)} ${n(ap + (br - ap) * t)}Q32 ${n(ap + (br - ap) * t + sag * t)} ${n(32 + (hr - 32) * t)} ${n(ap + (br - ap) * t)}`;
      let art = f.headwear === 'douli' ? pen(p, '#6e5530', 0.22, 0.8) + pen(q, '#d8b878', 0.24, 0.7) + fill(poly([30.4, ap + 1.4], [32, ap - 0.4], [33.6, ap + 1.4]), '#6e5530')
        : f.headwear === 'jingasa' ? pen(`M${n(32 - 11)} ${n(ap + 6.4)}Q32 ${n(ap + 8.3)} ${n(32 + 11)} ${n(ap + 6.4)}`, '#3a4049', 0.36) + [-0.86, -0.6, -0.32, 0, 0.32, 0.6, 0.86].map((k) => { const [x, y] = on(k, 0.9); return rivet(x, y + 0.5); }).join('') + pen('M23 15.4l3 1M24 14.7l1.7 .6M39.6 13.4l1.8 1.5', mix('#5b636e', '#ffffff', 0.4), 0.22) + `<circle cx="32" cy="13.4" r="1.35" fill="none" stroke="${light}" stroke-width=".35"/>${pen('M32 12.4v2M31 13.4h2', light, 0.3)}`
        : pen(`M${n(32 - 9)} ${n(ap + 5.2)}Q32 ${n(ap + 6.7)} ${n(32 + 9)} ${n(ap + 5.2)}M26.6 ${n(ap + 6)}l-2.2 3.6M37.4 ${n(ap + 6)}l2.2 3.6`, '#3a424f', 0.32) + [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7].map((k) => { const [x, y] = on(k, 0.86); return `<rect x="${n(x - 0.5)}" y="${n(y + 0.3)}" width="1" height=".36" fill="${ch}" opacity=".9"/>`; }).join('') + pen('M30.6 13h2.8M31.2 14h1.6', ch, 0.28, 0.8);
      put(end(), `<clipPath id="${id}hw"><path d="${out}"/></clipPath><g clip-path="url(#${id}hw)">${art}</g>`);
    }
    if (f.monk) put(end(), pen('M27.6 46.7L36 52.6', mix('#3f3f45', '#ffffff', 0.35), 0.2, 0.7) + pen('M14 53.6L18 51.6M46 49.6L50 51.8', '#000000', 0.35, 0.35));
  }
  function noseAt2() { return svg.indexOf(`<path d="M31.5 ${ey + 1} `); }
}
