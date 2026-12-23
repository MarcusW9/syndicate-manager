// The small flat details on a portrait (2026-12-22; the owner's pick "Detailed 2" of docs/mockups/2026-12-21-portrait-quality/):
// locks in the hair, lids and folds, planes on the cheek, collar and seams, finer ink, hardware on masks, hats, glasses and chrome.
// ui/art.js portrait() draws the face and drops each layer in at its own depth. Rules: flat shapes only, no gradients or outlines, and
// nothing that changes who someone is or how they look today (the mouth is art.js's alone; the owner likes it simple).
// Every random touch comes from the person's own seed plus the layer's name, so one layer never moves another.
import { hash, mix } from './art.js';

/** Portraits at this size and up carry the detail; below it (map tokens, chips, 32px picks) it would only be noise. */
export const DETAIL_FROM = 44;

const NAVY = '#1b2340', STEEL = '#77808d', DARK = '#171b22', INK = '#14171c', GOLD = '#f2b544';
const n = (v) => Math.round(v * 100) / 100;
const pt = ([x, y]) => `${n(x)} ${n(y)}`;
const line = (...pts) => `M${pts.map(pt).join('L')}`;
const poly = (...pts) => `${line(...pts)}Z`;
const curve = (p, q, r) => `M${pt(p)}Q${pt(q)} ${pt(r)}`;
const alpha = (o) => (o < 1 ? ` opacity="${o}"` : '');
const pen = (d, col, w, o = 1, cap = 'round') => (d ? `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="${cap}" stroke-linejoin="round"${alpha(o)}/>` : '');
const fill = (d, col, o = 1) => `<path d="${d}" fill="${col}"${alpha(o)}/>`;
const rivet = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r=".34" fill="${STEEL}"/><circle cx="${n(x)}" cy="${n(y)}" r=".13" fill="${DARK}"/>`;
const clipTo = (id, art) => (art ? `<g clip-path="url(#${id})">${art}</g>` : '');
/** One lock of hair: a leaf from root to tip, bowed through the middle point. */
function lock([x0, y0], [cx, cy], [x1, y1], w) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, a = (-dy / len) * w, b = (dx / len) * w;
  return `M${pt([x0, y0])}Q${pt([cx + a, cy + b])} ${pt([x1, y1])}Q${pt([cx - a, cy - b])} ${pt([x0, y0])}Z`;
}
/** Seeded numbers between a and b (the person's seed and the layer's name; never Math.random). */
function dice(seed) {
  let s = hash(seed) || 1;
  return (a = 0, b = 1) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return a + ((b - a) * s) / 4294967296; };
}

const LAYERS = ['hairBack', 'neck', 'collar', 'robe', 'ears', 'earring', 'planes', 'eyes', 'brows', 'beard', 'shavedInk', 'marking', 'plate', 'mask', 'glasses', 'hairTop', 'curls', 'bun', 'hat', 'visor', 'chromeCase', 'chrome'];
/** No detail: every layer empty. */
export const PLAIN = Object.freeze(Object.fromEntries(LAYERS.map((k) => [k, ''])));

/**
 * The detail layers for one face, as strings ('' where there is nothing to add). f features, c palette, g head, a anatomy, st state,
 * id the portrait's clip ids, brow(side) the brow's curve, hat its shape.
 */
export function faceDetail({ op, f, c, g, a, st, id, brow, hat }) {
  const seed = (layer) => dice(`${op.id}|${op.name}|detail|${layer}`);
  const t = tones(f, c), L = 32 - g.w, R = 32 + g.w;
  const x = { op, f, c, g, a, st, id, brow, hat, seed, t, L, R };
  const covered = f.mask === 'faceplate', eyesHidden = f.visor || covered || f.mask === 'goggles';
  return {
    ...PLAIN,
    ...hairLayers(x),
    neck: neck(x), collar: f.monk ? '' : collar(x), robe: f.monk ? robe() : '', ears: ears(x), earring: f.earring ? earring(x) : '',
    planes: covered ? '' : planes(x) + (f.hair === 'bald' && !f.monk && !f.headwear ? shavenHead(x) : ''),
    eyes: eyesHidden ? '' : eye(x, -1) + (['cybereye', 'half'].includes(f.chrome) ? '' : eye(x, 1)),
    brows: eyesHidden ? '' : brows(x),
    beard: f.facialHair === 'beard' && !f.mask ? beard(x) : '',
    shavedInk: f.hair === 'undercut' ? inkFine(c, [3.7, 3.7, 3.7].map((dx, i) => `M${n(L + dx)} ${17.2 + i * 2.8}v1.6`).join('') + `M${n(L + 0.3)} 17.6v6`, 0.22) : '',
    marking: markingDetail(x),
    plate: f.chrome === 'half' && !covered ? plate(x) : '',
    mask: f.mask ? (MASKS[f.mask]?.(x) ?? '') : '',
    glasses: f.glasses ? glasses(x) : '',
    hat: hat ? hatDetail(x) : '',
    visor: f.visor ? visor(x) : '',
    chromeCase: f.chrome === 'port' && !covered ? portCase(x) : '',
    chrome: covered ? '' : (CHROME[f.chrome]?.(x) ?? ''),
  };
}

function tones(f, c) {
  return { deep: mix(c.skin, NAVY, 0.62), high: mix(c.skin, '#ffffff', 0.22), lid: mix(c.skin, '#1a0c10', 0.72), scar: mix(c.skin, '#ffd5d5', 0.35) };
}

// --- skin, neck and clothes ---------------------------------------------------------------
function neck({ a, c, g, t, id }) {
  const nk = a.neck;
  return `<clipPath id="${id}dn"><path d="M${n(32 - nk)} 37V48Q32 51 ${n(32 + nk)} 48V37Z"/></clipPath>${clipTo(`${id}dn`,
    fill(poly([20, 34], [44, 34], [44, g.chin - 0.2], [32 + g.c, g.chin + 1.4], [32 - g.c, g.chin + 2.2], [20, g.chin + 1]), t.deep, 0.75)   // the jaw's shadow
    + pen(line([32 + nk * 0.62, g.chin + 0.6], [33, 49.4]), t.deep, 0.45, 0.7))}`;
}

/** Collar flaps, shoulder seams, stitching and a pocket edge on the shirt. */
function collar({ c, id }) {
  const seam = mix(c.shirt, '#000000', 0.42), cloth = mix(c.shirt, '#ffffff', 0.12), thread = mix(c.shirt, '#ffffff', 0.3);
  const stitch = (d, col, w, dash) => `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none"/>`;
  return clipTo(`${id}s`, fill('M26.2 46.8L24.2 48.6L30.2 54L32 53Z', cloth) + fill('M37.8 46.8L39.8 48.6L33.8 54L32 53Z', mix(c.shirt, c.light, 0.3))
    + pen('M24.2 48.6L30.2 54M39.8 48.6L33.8 54', seam, 0.4, 1, 'butt') + pen('M19.6 48.9Q20.2 51 18.6 54M44.4 48.9Q43.8 51 45.4 54', seam, 0.4)
    + stitch('M18.9 49.2Q19.4 51 17.8 54M45.2 49.2Q44.6 51 46.2 54', cloth, 0.25, '.55 .4') + stitch('M24.9 48.4L30.4 53.3M39.1 48.4L33.6 53.3', thread, 0.2, '.5 .35')
    + fill('M13.2 51L16.4 49.9L16.6 50.7L13.4 51.8Z', cloth) + pen('M47.4 50.6L50.6 52.4', seam, 0.4) + pen('M44.6 49.2C49 50.4 52.6 52 55 54.6', mix(c.shirt, c.light, 0.62), 0.45, 0.9));
}
/** A robe's folds, and the edge of its crossed collar catching the light. */
const robe = () => pen('M14 53.6L18 51M19.6 53.8L22.4 49.8M43.4 49.2L46.6 53.4M47.4 50.2L51.4 53', '#000000', 0.38, 0.32) + pen('M15.2 53.4L18.8 51.2M44.4 49.4L47.4 53', '#ffffff', 0.22, 0.2) + pen('M27.8 46.6L36.2 52.6', '#ffffff', 0.2, 0.35);

function ears({ a, c, t, L, R }) {
  const e = a.ear, one = (x, s, col) => pen(curve([x - s * 0.2, 30 - 2.3 * e], [x + s * 1.3 * e, 30 - 2 * e], [x + s * 0.9 * e, 30 + 0.4 * e]), col, 0.5)
    + fill(poly([x - s * 0.3, 30 - 1.2 * e], [x + s * 0.55 * e, 30 - 0.5 * e], [x + s * 0.2, 30 + 1.8 * e], [x - s * 0.4, 30 + 1.4 * e]), col);
  return one(L + 0.3 - a.earOut, -1, t.deep) + one(R - 0.3 + a.earOut, 1, c.shade);
}
/** The gold stud gains a hoop and a drop. */
const earring = ({ c, R }) => `<circle cx="${n(R - 0.25)}" cy="33.75" r=".28" fill="#fff" opacity=".8"/><circle cx="${n(R)}" cy="35.9" r="1.05" fill="none" stroke="${GOLD}" stroke-width=".42"/>`
  + fill(`M${n(R - 0.35)} 37h.7v2.3l-.35 .5l-.35 -.5Z`, mix(GOLD, c.light, 0.3)) + pen(`M${n(R + 0.75)} 35.2A1.05 1.05 0 0 1 ${n(R + 0.75)} 36.6`, '#ffe9b8', 0.25);

/** Small planes of light and shade on the face, under the features (drawn inside the head's clip). */
function planes({ a, c, g, t, L, R }) {
  const ex = a.eyeGap, ey = a.eyeY, tip = a.noseTip, nw = a.noseW, cheek = Math.min(ey + 4.6, tip - 1);
  return fill(poly([32 - nw - 0.3, tip + 0.5], [32.2 + nw * 0.8, tip + 0.5], [32.6, tip + 1.5], [31.4, tip + 1.7]), c.shade, 0.75)                                              // under the nose
    + fill(poly([33.5, ey - 2.4], [32.8 + ex + a.eyeW, ey - 2.2], [32.4 + ex + a.eyeW, ey - 0.4], [32 + ex, ey - 1.4], [33.7, ey + 0.8]), c.midShade, 0.75)                      // the lit eye's socket
    + fill(poly([33.6 + nw, cheek], [33.4 + ex, ey + 2.8], [R - 2.2, ey + 1.6], [34 + ex, ey + 4]), t.high, 0.75)                                                                  // the cheekbone
    + fill(poly([32.4, ey - 1.6], [33.1, ey - 0.6], [33, tip - 2.6], [32.4, tip - 1.8]), t.high, 0.8)                                                                              // the bridge of the nose
    + fill(poly([32 - g.w * 0.72, ey + 3.4], [30.2 - nw, ey + 3.2], [29.8 - nw, tip], [31 - ex, tip - 0.4]), mix(c.shade, c.skin, 0.35), 0.55)                                    // light reaching the far cheek
    + fill(poly([L, 20], [L + 2, 21], [L + 2.6, 32], [31.6 - g.j, 39], [32 - g.c, g.chin + 1], [L, g.chin]), t.deep, 0.4);                                                        // the far edge turning away
}
/** Specks of stubble over a shaved crown. */
function shavenHead({ g, t, seed, L, R }) {
  const d = seed('scalp'); let p = '';
  for (let i = 0; i < 50; i++) { const x = d(L + 0.6, R - 2), y = d(12, 23), k = ((x - 32) / g.w) ** 2; if (y <= 16.5 + k * 7 && y >= 11.6 + k * 8) p += `M${n(x)} ${n(y)}l.02 .3`; }
  return pen(p, t.deep, 0.24, 0.5);
}

// --- eyes, brows and beard ------------------------------------------------------------------
const IRIS = ['#8a5a34', '#7a4a2a', '#9a6a3a', '#84552f', '#8f6236', '#6f8a68'];
/** An eye stays small and graphic: a tint low in the iris (never on a tired or dead stare), a lid line, a lower lid. */
function eye({ op, a, c, st, t }, s) {
  const cx = 32 + s * a.eyeGap, W = a.eyeW, out = [cx + s * W, a.eyeY - a.eyeTilt * 0.6], inn = [cx - s * W, a.eyeY + a.eyeTilt * 0.2], mid = (out[1] + inn[1]) / 2;
  const h = st.tired ? a.eyeH * 0.3 : st.expression === 'dead' ? 0.1 : st.expression === 'stressed' ? a.eyeH * 0.6 : a.eyeH, fold = s < 0 ? t.deep : c.shade;
  const r = Math.min(W * 0.62, h + 0.42), iris = IRIS[hash(`${op.id}|${op.name}|iris`) % IRIS.length];
  let d = '';
  if (!st.tired && st.expression !== 'dead') d += pen(`M${pt([cx + 0.1 - r * 0.55, a.eyeY + r * 0.22])}A${n(r * 0.6)} ${n(r * 0.6)} 0 0 0 ${pt([cx + 0.1 + r * 0.55, a.eyeY + r * 0.22])}`, s < 0 ? mix(iris, NAVY, 0.25) : iris, 0.42);
  d += fill(`${curve(inn, [cx, mid - 2 * h - 0.75], [out[0] + s * 0.75, out[1] - 0.45])}Q${pt([cx + s * W * 0.4, mid - 2 * h + 0.25])} ${pt(inn)}Z`, t.lid);
  d += pen(curve([inn[0] + s * 0.5, inn[1] + 0.75], [cx, mid + 1.45 + a.eyeH * 0.4], [out[0] - s * 0.2, out[1] + 0.7]), fold, 0.24, 0.5);
  if (!['mono', 'hooded'].includes(a.lid)) d += pen(curve([inn[0] + s * 0.3, inn[1] - 1], [cx, mid - 2 * h - 1.9], [out[0] + s * 0.3, out[1] - 1.1]), fold, 0.3, 0.8);
  return d;
}
/** A few hairs breaking the top edge of each brow, wherever the expression has moved it. */
function brows({ a, c, seed, brow }) {
  const d = seed('brow'); let p = '';
  for (const s of [-1, 1]) {
    const { ix, iy, mx, my, ox, oy } = brow(s), at = (u, p0, p1, p2) => (1 - u) ** 2 * p0 + 2 * u * (1 - u) * p1 + u * u * p2;
    for (const u of [0.04, 0.2, 0.36, 0.52]) p += `M${pt([at(u, ix, mx, ox), at(u, iy, my, oy) - a.browT * 0.2])}l${n(s * d(0.35, 0.7))} ${n(-a.browT * 0.12 - d(0.02, 0.14))}`;
  }
  return pen(p, c.brow, 0.26, 1, 'butt');
}
function beard({ a, c, g, id, seed, L, R }) {
  const d = seed('beard'), [dark, pale, lit] = hairTones(c.hair, c), by = { [dark]: '', [pale]: '', [lit]: '' };
  for (let i = 0; i < 46; i++) {
    const x = d(L + 1, R - 1), y = d(33, g.chin), k = (x - 32) / g.w, len = d(1, 1.8);
    if ((Math.abs(x - 32) < 4.8 && y < a.mouthY + 2.8) || (y < 38.8 && Math.abs(k) < 0.78)) continue;   // the mouth and the bare cheeks
    by[k > 0.5 ? lit : i % 2 ? dark : pale] += `M${n(x)} ${n(y)}q${n(k * 0.3)} .7 ${n(-k * 0.3)} ${n(len)}`;
  }
  return clipTo(`${id}h`, Object.entries(by).map(([col, p]) => pen(p, col, 0.32, 0.8)).join(''));
}

// --- hair -------------------------------------------------------------------------------------
const hairTones = (hair, c) => { const lit = mix(hair, c.light, 0.5); return [mix(hair, '#000000', 0.34), mix(hair, '#ffe2b8', 0.2), mix(lit, '#ffffff', 0.18), mix(lit, '#000000', 0.22)]; };
/** Flat locks inside each style's own outline; a split dye keeps its two colours. */
function hairLayers({ f, c, g, id, seed, L, R }) {
  const w = g.w, s = f.hair, out = {}, tonesAt = (x) => hairTones(f.splitDye && x < 32 ? f.splitDye : c.hair, c);
  const [dark, pale] = tonesAt(40);
  const bunch = (d) => {
    const by = {};
    return {
      add(x, p) { const [dk, pl, lit, dim] = tonesAt(x), col = x > 32 + w * 0.42 ? (d() < 0.6 ? lit : dim) : d() < (x < 32 - w * 0.3 ? 0.7 : 0.5) ? dk : pl; by[col] = (by[col] ?? '') + p; },
      draw: () => Object.entries(by).map(([col, p]) => fill(p, col, 0.85)).join(''),
    };
  };
  const strands = ['locs', 'fiber'].includes(s);
  // What hangs behind the head.
  if (s === 'long' || s === 'bob') {
    const d = seed('back'), b = bunch(d), end = s === 'long' ? 54 : 41;
    for (let i = 0; i < 16; i++) { const k = i % 2 ? 1 : -1, o = d(-1.6, 1.4), x = 32 + k * (w + o); b.add(x, lock([x, d(22, 28)], [x + k * d(-0.2, 0.9), end * 0.72], [32 + k * (w + o * 1.3), end - d(0, 2)], 0.42)); }
    out.hairBack = clipTo(`${id}b`, b.draw());
  } else if (strands) {
    out.hairBack = clipTo(`${id}b`, [-1, 1].map((k) => { const [dk, pl] = tonesAt(32 + k); let p = '', q = '';
      for (let i = 0; i < 3; i++) { const x = 32 + k * (w - 0.4 + i * 1.25); p += `M${n(x)} 26L${n(x + k * 0.5)} 54`; for (let y = 27 + i * 0.5; y < 53; y += 2.4) q += `M${n(x + 0.25)} ${n(y)}l.8 .45`; }
      return pen(p, dk, 0.4) + pen(q, pl, 0.28, 0.8); }).join(''));
  }
  // What lies over it.
  if (s === 'curls') {
    const d = seed('curls'), blobs = [[L + 1, 18, 5.2], [L + 6, 12.5, 5.6], [32, 10.5, 5.8], [R - 6, 12, 5.6], [R - 1, 17.5, 5.2], [L - 1, 25, 4], [R + 1, 24, 4]]; let p = '', q = '';
    for (let i = 0; i < 44; i++) {
      const [bx, by, br] = blobs[i % 7], turn = d(3.3, 6.1), far = br * d(0.35, 0.86), r = d(0.7, 1.15), x = bx + Math.cos(turn) * far, y = by + Math.sin(turn) * far;
      if (((x - 32) / (w + 0.2)) ** 2 + ((y - 27) / 16.2) ** 2 < 1.03) continue;   // never on the face
      const curl = `M${pt([x - r * 1.2, y + r * 0.3])}A${n(r * 1.3)} ${n(r * 1.3)} 0 0 1 ${pt([x + r * 1.2, y + r * 0.1])}`; if (i % 3) p += curl; else q += curl;
    }
    out.curls = pen(p, dark, 0.5, 0.45) + pen(q, mix(c.hair, '#ffffff', 0.4), 0.42, 0.6);
  } else if (s === 'buzz') {
    const d = seed('top'), by = {};
    for (let i = 0; i < 176; i++) { const x = d(L, R), k = (x - 32) / w, [dk, pl, lit] = tonesAt(x), col = k > 0.35 ? lit : i % 2 ? dk : pl; by[col] = `${by[col] ?? ''}M${n(x)} ${n(d(9.5, 25))}l${n(k * 0.35)} .55`; }
    out.hairTop = Object.entries(by).map(([col, p]) => pen(p, col, 0.25, 0.8)).join('');
  } else if (s === 'bun' || s === 'slick') {
    const d = seed('top'), b = bunch(d), up = s === 'bun' ? 7.2 : 7.6;
    for (let i = 0; i < 22; i++) { const k = -1 + (2 * (i + d())) / 22, x = 32 + k * (w - 0.6); b.add(x, lock([x, 19 + k * k * 5], [32 + k * w * 1.05, 11.5 + Math.abs(k) * 2], [32.6 + k * 3.4, up], 0.42)); }
    out.hairTop = b.draw();
    if (s === 'bun') out.bun = pen('M29.6 6.2Q32.4 2.6 36.6 4.2M30.4 7.6Q33.4 4.8 36.6 6.4', dark, 0.4) + pen('M29.4 8.2Q33 9.8 36.4 8', f.chromeColor, 0.55);
  } else if (strands) {
    let p = '', q = '';
    const row = (k, o) => `M${pt([32 + k * 3 + o, 6.6 + o * 0.6])}Q${pt([32 + k * w * 0.98 + o, 9.6 + Math.abs(k) + o * 0.8])} ${pt([32 + k * (w - 0.2) + o, 18.6 + k * k * 7 - o * 0.4])}`;
    for (let i = 0; i < 9; i++) { p += row(-1 + i / 4, 0); q += row(-1 + i / 4, 0.5); }
    out.hairTop = pen(p, dark, 0.5, f.splitDye ? 0.6 : 1) + pen(q, pale, 0.22, 0.7);
  } else if (['crop', 'long', 'bob', 'undercut'].includes(s)) { // swept from the side parting
    const d = seed('top'), b = bunch(d), v = { crop: 1.5, long: 2, bob: 2, undercut: 4 }[s];
    for (let i = 0; i <= 22; i++) {
      const k = i / 22, root = [28 + d(-0.4, 0.4), 8.8 - v * 0.7 + k * 8];
      if (i % 3) b.add(32 + w * (0.95 - k * 0.75), lock(root, [R - k * w * 0.9, 9.2 - v + k * 8.8], [R + 0.5 - k * 4.6, 25.4 - k * 6.4], 0.5));
      else b.add(32 - w * (0.95 - k * 0.4), lock(root, [L + k * 4, 9.8 - v + k * 8.4], [L - 0.4 + k * 3.6, 26 - k * 6], 0.46));
    }
    out.hairTop = b.draw();
  }
  return out;
}

// --- ink and old scars --------------------------------------------------------------------------
const inkFine = (c, d, w = 0.24) => pen(d, mix(c.skin, '#0a1620', 0.62), n(w + 0.4), 0.4, 'butt') + pen(d, c.light, w, 0.85, 'butt');
/** The finer lines of each cheek tattoo, in the design's own frame (ui/art.js tattooArt draws the design itself). */
export function tattooDetail(look, c) {
  const fine = (d, w) => inkFine(c, d, w), wash = (d) => `<path d="${d}" fill="${c.light}" opacity=".16"/>`;
  const spot = (...at) => at.map(([x, y, k = 0.32]) => `<rect x="${n(x - k)}" y="${n(y - k)}" width="${2 * k}" height="${2 * k}" fill="${c.light}" opacity=".9"/>`).join('');
  switch (look) {
    case 'lantern': return wash('M0 -4L3.4 0L0 4L-3.4 0Z') + fine('M0 -6.4V-4.6M-1.3 -5.4H1.3M-1 5v1.5M0 4.6v2.4M1 5v1.5', 0.3) + fine('M-2.4 -2.9L-3.9 -1.2M2.4 -2.9L3.9 -1.2M-2.4 2.9L-3.9 1.2M2.4 2.9L3.9 1.2') + spot([-5.8, 0], [5.8, 0]);
    case 'bracket': return fine('M-5 -4v-3h3M5 4v3h-3M-3.4 0l3 -3M1.6 4.8l2 -2M2 -4.6h2.4M-4.6 1.4v1.4') + spot([-1.2, -4.6], [1.4, 4.8], [3.2, -3.4, 0.4]);
    case 'circuit': return fine('M-4 -4.4h3.6l2.8 2.8v3l1.4 1.4M-4 -1.6h2.4l1.2 1.2v3l1.6 1.6M-2.8 1h1.2v2.4M-3.8 3.4h1') + spot([-4.2, -4.4], [-4.2, -1.6], [1.2, 4.4, 0.42], [-3, 1]);
    case 'scales': return [0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => { const x = -2.8 + k * 2.8 + (r % 2) * 1.4, y = -2.8 + r * 2.4;
      return wash(poly([x - 1.4, y], [x, y + 1.3], [x + 1.4, y], [x, y - 0.7])) + fine(line([x - 0.75, y - 0.1], [x, y + 0.55], [x + 0.75, y - 0.1]), 0.2); })).join('') + fine('M-4.4 -4.4H4.4M-3 4.4H5.6') + spot([-5, -4.4], [6, 4.4]);
    case 'steps': return wash('M-3.4 3.6v-2.2h2.2v-2.2h2.2v-2.2h2.2v1.2h-1.4v1.4h-1.4v1.4h-1.4v2.2Z') + fine('M-4.8 4.8v-4.6h2.2v-2.2h2.2v-2.2h2.2M-4.8 4.8h6.4M0.8 3.6h2M1.8 2.2h2M2.8 0.8h1.4') + spot([2.4, -4.4], [3.6, 3.6]);
    case 'reticle': return `<circle r="4.1" stroke="${c.light}" stroke-width=".26" stroke-dasharray="1.1 .7" opacity=".85"/><circle r="1.5" fill="${c.light}" opacity=".18"/>${fine('M-1.9 -1.9L-1 -1M1.9 1.9L1 1M1.9 -1.9L1 -1M-1.9 1.9L-1 1M3.4 -4.6h1.4v1.4M-3.4 4.6h-1.4v-1.4')}${spot([4.4, 4.4, 0.26])}`;
    default: return '';
  }
}
function markingDetail({ f, c, g, id, t, L }) {
  const y = g.chin;
  if (f.marking === 'barcode') return clipTo(`${id}h`, pen([30.2, 30.9, 31.4, 32.3, 32.8, 33.6].map((x) => `M${x} ${n(y - 1.6)}h.4`).join(''), mix(c.skin, '#05080c', 0.7), 0.32, 0.8, 'butt') + pen(`M29.4 ${n(y - 5.4)}v-.5h.9M34.6 ${n(y - 5.4)}v-.5h-.9`, c.light, 0.24, 0.8, 'butt'));
  const edge = (...pts) => pen(line(...pts.map(([px, py]) => [px - 0.45, py + 0.25])), t.deep, 0.28);   // the dark side of the raised line
  if (f.marking === 'scar') return edge([L + 2.5, 22], [L + 4, 24], [L + 3.2, 25.2], [L + 5, 28]) + pen(`M${n(L + 2.6)} 23.5l1.3 -.7M${n(L + 3.2)} 27l1.6 -.7`, t.scar, 0.28);
  if (f.marking === 'cut') return edge([L + 3, 22.5], [L + 6, 27]) + pen(`M${n(L + 3.3)} 24.3l1.3 -.8M${n(L + 4.5)} 26l1.3 -.8`, t.scar, 0.28);
  return '';
}

// --- worn: masks, glasses, visor, hats -------------------------------------------------------------
const FILTERS = [26, 38], TEETH = FILTERS.flatMap((x) => Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4 + 0.39, at = (r) => [x + Math.cos(q) * r, 41.2 + Math.sin(q) * r]; return line(at(1.9), at(2.45)); })).join('');
const MASKS = {
  respirator: ({ c, L, R }) => pen(TEETH, INK, 0.32) + FILTERS.map((x) => pen(`M${x - 1.6} 39.3A2.5 2.5 0 0 1 ${x + 1.6} 39.3`, x > 32 ? c.light : STEEL, 0.32, 0.8)).join('')
    + pen(curve([L + 3, 34.7], [32, 31.9], [R - 3, 34.7]), STEEL, 0.28, 0.7) + pen('M29.4 34.4L29 36.6M34.6 34.4L35 36.6M30.2 44.2h3.6', INK, 0.35) + rivet(L + 3, 35.7) + rivet(R - 3, 35.7),
  goggles: (x) => MASKS.respirator(x) + [27.4, 36.6].map((cx) => `<circle cx="${cx}" cy="29" r="3.05" fill="none" stroke="${STEEL}" stroke-width=".28" stroke-dasharray=".7 .5"/>${rivet(cx - 2.3, 26.9)}${rivet(cx + 2.3, 31.1)}${pen(line([cx - 1, 30.6], [cx + 1.2, 27.9]) + line([cx - 0.1, 30.9], [cx + 1.6, 28.8]), '#ffffff', 0.25, 0.4)}`).join('')
    + pen(`M${n(x.L - 0.5)} 28.8h2.4M${n(x.R - 1.9)} 28.8h2.4`, STEEL, 0.2, 0.8, 'butt'),
  jawplate({ f, g, L, R }) {
    const metal = '#4a525d', low = g.chin - 1.6;
    return rivet(L + 3.2, 35.6) + rivet(R - 3.2, 35.6) + rivet(33 - g.j, 40.4) + rivet(31 + g.j, 40.4) + pen(line([L + 2.2, 34.9], [32, 33.3], [R - 2.2, 34.9]), mix(metal, '#ffffff', 0.4), 0.28)
      + pen(line([L + 4.4, 36.2], [28.4, 37.4], [28.4, 41.6], [32 - g.c, low]) + line([R - 4.4, 36.2], [35.6, 37.4], [35.6, 41.6], [32 + g.c, low]), '#2b3038', 0.32)
      + pen(`M${n(L + 5)} 38.2l1.6 .4M${n(L + 5.4)} 39.2l1.2 .3`, mix(metal, '#ffffff', 0.25), 0.25) + pen(`M${n(R - 6.4)} 38.4h1.5`, f.chromeColor, 0.45);
  },
  grille({ L, R }) {
    const vents = [0, 1, 2].map((i) => `M${n(L + 4.2 + i)} ${n(35.2 + i * 0.3)}l.5 2.8M${n(R - 4.2 - i)} ${n(35.2 + i * 0.3)}l-.5 2.8`).join('');
    return pen(vents, '#05070a', 0.42) + pen(curve([L + 3, 34.7], [32, 32.1], [R - 3, 34.7]), '#525458', 0.28) + rivet(L + 2.9, 35.6) + rivet(R - 2.9, 35.6) + '<rect x="28.4" y="38.2" width="7.2" height="4" rx=".5" fill="none" stroke="#3a414d" stroke-width=".25"/>';
  },
  faceplate: ({ f, id, L, R }) => clipTo(`${id}h`, pen(`M${n(L)} 24.4L27 25.6L31 25M${n(R)} 24.4L37 25.6L33 25M${n(L + 1)} 33L27.6 34.4V43M${n(R - 1)} 33L36.4 34.4V43M29 14.6h6l-1 3h-4Z`, INK, 0.36) + pen('M27 25.9L31 25.3M33 25.3L37 25.9M27.9 34.6V42.6', '#666a70', 0.22)
    + rivet(L + 2.2, 25.8) + rivet(R - 2.2, 25.8) + rivet(28.4, 44) + rivet(35.6, 44) + pen('M37.6 36.4h2.2M37.6 37.4h1.4M30.6 15.8h2.8', f.chromeColor, 0.33, 0.8)),
};
/** Reflections, hinges, nose pads and side arms (the lenses sit where ui/art.js glassesAt puts them). */
function glasses({ a, c, L, R }) {
  const lw = Math.max(5.6, 2 * a.eyeW + 1.6), y = a.eyeY - 2, l = 32 - a.eyeGap - lw / 2, r = 32 + a.eyeGap - lw / 2, frame = '#0d0d0f';
  const glint = (x, from, to) => fill(poly([x + lw * from, y + 0.4], [x + lw * to, y + 0.4], [x + lw * (to - 0.28), y + 3.8], [x + lw * (from - 0.28), y + 3.8]), '#ffffff', 0.16);
  return [l, r].map((x) => glint(x, 0.52, 0.74) + glint(x, 0.8, 0.87) + pen(`M${n(x + 1)} ${n(y - 0.12)}h${n(lw - 2)}`, '#6e6e6f', 0.22)).join('')
    + pen(line([l, y + 1.2], [L - 0.4, y + 0.7]) + line([r + lw, y + 1.2], [R + 0.4, y + 0.7]), frame, 0.7) + rivet(l + 0.1, y + 1.2) + rivet(r + lw - 0.1, y + 1.2)
    + pen(`M${n(l + lw)} ${n(y + 2.6)}l.5 .9M${n(r)} ${n(y + 2.6)}l-.5 .9`, STEEL, 0.3) + pen(`M${n(r + lw - 1.9)} ${n(y + 3.4)}h1`, c.light, 0.3);
}
const visor = ({ c, L, R }) => fill('M33.5 26.2L35.4 26.1L33.7 31.4L31.8 31.5Z', '#ffffff', 0.1) + pen(line([L - 0.6, 31.4], [R + 0.5, 31]), '#3a424f', 0.3) + rivet(L + 0.2, 29.6) + rivet(R - 0.2, 29.3)
  + pen(`M${n(L + 2)} 29.8h1.8M${n(L + 4.4)} 29.8h.7M${n(L + 2)} 30.5h1`, c.light, 0.25, 0.6);

/** The woven hat's cane, the steel hat's rivets and crest, the neon hat's rim lights. */
function hatDetail({ f, c, id, hat: { L, R, brim, apex, sag } }) {
  const half = R - 32, on = (k, t) => [32 + half * k * t, apex + (brim - apex) * t + sag * 0.5 * (1 - k * k) * t], band = (t, dip = sag * t) => { const y = apex + (brim - apex) * t; return curve([32 - half * t, y], [32, y + dip], [32 + half * t, y]); };
  const art = {
    douli: () => pen(Array.from({ length: 19 }, (_, i) => line([32, apex], on((i - 9) / 9.5, 1))).join(''), '#6e5530', 0.22, 0.8) + pen([0.18, 0.42, 0.68, 0.92].map((t) => band(t)).join(''), '#d8b878', 0.24, 0.7) + fill(poly([30.4, apex + 1.4], [32, apex - 0.4], [33.6, apex + 1.4]), '#6e5530'),
    jingasa: () => pen(band(0.58), '#3a4049', 0.36) + [-0.86, -0.6, -0.32, 0, 0.32, 0.6, 0.86].map((k) => { const [x, y] = on(k, 0.9); return rivet(x, y + 0.5); }).join('') + pen('M23 15.4l3 1M24 14.7l1.7 .6M39.6 13.4l1.8 1.5', '#9da1a8', 0.22)
      + `<circle cx="32" cy="13.4" r="1.35" fill="none" stroke="${c.light}" stroke-width=".35"/>${pen('M32 12.4v2M31 13.4h2', c.light, 0.3)}`,
    neonhat: () => pen(`${band(0.52)}M26.6 ${n(apex + 6)}l-2.2 3.6M37.4 ${n(apex + 6)}l2.2 3.6`, '#3a424f', 0.32) + [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7].map((k) => { const [x, y] = on(k, 0.86); return `<rect x="${n(x - 0.5)}" y="${n(y + 0.3)}" width="1" height=".36" fill="${f.chromeColor}" opacity=".9"/>`; }).join('')
      + pen('M30.6 13h2.8M31.2 14h1.6', f.chromeColor, 0.28, 0.8),
  }[f.headwear];
  return art ? `<clipPath id="${id}dh"><path d="M${L} ${brim}L32 ${apex}L${R} ${brim}Q32 ${brim + sag} ${L} ${brim}Z"/></clipPath>${clipTo(`${id}dh`, art())}` : '';
}

// --- chrome ----------------------------------------------------------------------------------------
/** The port's housing, under its light. */
const portCase = ({ c, R }) => `<rect x="${n(R - 3.55)}" y="18" width="1.9" height="10.7" rx=".5" fill="${DARK}" stroke="${STEEL}" stroke-width=".28"/>${pen(`M${n(R - 3.95)} 20v5.6`, c.shade, 0.4, 0.8)}`;
/** A lens's inner ring and the light on its glass. */
const lensRing = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.75" fill="none" stroke="${STEEL}" stroke-width=".3" stroke-dasharray=".5 .42"/>${pen(`M${pt([x - 1.5, y - 1.3])}A2 2 0 0 1 ${pt([x + 0.4, y - 1.95])}`, '#ffffff', 0.32, 0.85)}`;
const CHROME = {
  port: ({ f, st, R }) => pen(`M${n(R - 2.6)} 19.4V25.6`, mix(f.chromeColor, '#ffffff', 0.3), 0.4, n(0.6 + st.load * 0.4)),
  circuit: ({ f, R }) => ({ jaw: [[R - 3, 35], [R - 1, 37], [35.5, 41.5]], temple: [[R - 3.5, 22.6], [R - 1.4, 23.6], [39.8, 25.2]], nose: [[29.3, 27.4], [34.7, 27.4], [32, 31]] }[f.circuit] ?? [])
    .map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r=".62" fill="${DARK}" stroke="${STEEL}" stroke-width=".2"/><circle cx="${n(x)}" cy="${n(y)}" r=".28" fill="${f.chromeColor}"/>`).join(''),
  seam: ({ f, t, R }) => rivet(R - 6, 31.5) + rivet(R - 2.5, 35) + (f.visor ? '' : pen(line([R - 5.1, 25.3], [R - 5.5, 31.1]), t.high, 0.22, 0.8)),
  cybereye: ({ a, R }) => { const x = 32 + a.eyeGap, y = a.eyeY; return lensRing(x, y) + rivet(x + 2.9, y - 2.1) + rivet(x - 2.7, y + 2) + pen(line([x + 2.6, y + 0.6], [R - 0.8, y + 1.6]), STEEL, 0.4); },
  half: ({ a }) => lensRing(32 + a.eyeGap, a.eyeY),
};
/** Panel lines and rivets on the half-chrome face (drawn inside the head's clip, under any mask). */
const plate = ({ f, R }) => pen(line([36.8, 23.4], [R - 1.6, 22.6]) + line([R - 3.6, 33.4], [R - 4.4, 37.6]) + 'M38.6 38.6h1.8', '#2b3038', 0.36) + pen(line([35.6, 18.4], [R - 1.2, 19.9]) + line([36.8, 34], [R - 1.2, 31.9]), '#93989f', 0.2)
  + rivet(37, 38.9) + rivet(R - 2.4, 21.3) + rivet(36.8, 32.2) + pen(`M${n(R - 3.2)} 25.2v2`, f.chromeColor, 0.4);
