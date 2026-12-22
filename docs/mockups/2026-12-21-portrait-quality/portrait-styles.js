// Mockup only, round 2 (2026-12-21): five stylised directions, after the owner found round 1 "too photo realistic ... a bit uncanny".
// Few, bold shapes. Every shape is a list of points; a style joins them straight (hard) or rounded, and colours them its own way.
//   chisel: angular facets, no lines · print: screenprint, three inks · cel: 90s animation · neon: a sign on a wall · pixel: 48x48 game portrait
import { mix, faceOf, anatomyOf, hash, lightOf } from '../../../src/ui/art.js';
const INK = '#0b0c14', n = (v) => Math.round(v * 100) / 100;
let uid = 0;
/** Points to a closed path; r rounds the corners (0 straight, 1 fully curved). x is measured from the middle of the face. */
export function shape(pts, r = 0) {
  const p = pts.map(([x, y]) => [32 + x, y]), at = (a, b, t) => `${n(a[0] + (b[0] - a[0]) * t)} ${n(a[1] + (b[1] - a[1]) * t)}`;
  if (!r) return `M${p.map((q) => `${n(q[0])} ${n(q[1])}`).join('L')}Z`;
  return p.map((q, i) => { const a = p.at(i - 1), b = p[(i + 1) % p.length]; return `${i ? 'L' : 'M'}${at(q, a, r / 2)}Q${n(q[0])} ${n(q[1])} ${at(q, b, r / 2)}`; }).join('') + 'Z';
}
export const line = (pts) => `M${pts.map(([x, y]) => `${n(32 + x)} ${n(y)}`).join('L')}`;
export const both = (pts) => [...pts, ...pts.map(([x, y]) => [-x, y]).reverse()];
const HEADS = { oval: [11.2, 7, 2.8, 45.5], round: [13, 9.4, 4.4, 43.6], square: [12.4, 10.6, 6, 45], long: [10.2, 6.8, 3, 47.6] };

export function geometry(op) {
  const f = faceOf(op), a = anatomyOf(op), [w0, j0, c0, y0] = HEADS[f.shape];
  const w = w0 + a.headW, j = Math.min(w - 1.4, j0 + a.jawW * 1.1), c = Math.max(2, c0 + a.chinW), chin = y0 + a.chinY;
  const s = hash(`${op.id}|${op.name}|pose`), tilt = ((s % 100) / 100 - 0.5) * 9;
  return { f, a, w, j, c, chin, tilt, ey: a.eyeY + 0.3, ex: a.eyeGap + 0.3, nt: a.noseTip, my: a.mouthY + 0.2, s };
}

/** Hair as { back, mass, lights, darks, ropes, balls } in points. */
export function hairOf(g) {
  const { w, f, s } = g, k = (i) => ((s >> i) % 7) / 7 - 0.5, h = f.hair, o = { back: [], mass: [], lights: [], darks: [], ropes: [], balls: [] };
  const crown = (v, side = 1.2) => [[-w - side * 0.6, 27], [-w - side, 17], [-w * 0.72, 9.4 - v], [-w * 0.1, 7 - v], [w * 0.68, 8.6 - v], [w + side, 16.5], [w + side * 0.6, 27]];
  const swept = [[w - 1.4, 20.4], [w * 0.5, 18], [w * 0.42, 21.4 + k(1)], [w * 0.12, 18], [-w * 0.08, 22.6 + k(3)], [-w * 0.36, 18.6], [-w * 0.6, 23 + k(5)], [-w * 0.82, 19.4]];
  const side = (v) => { o.lights = [[[w * 0.3, 8 - v], [w * 0.75, 9.4 - v], [w + 1.2, 17], [w + 0.7, 25], [w - 1, 18.6], [w * 0.62, 13]], [[-w * 0.02, 9 - v], [w * 0.2, 9 - v], [w * 0.5, 14], [w * 0.5, 17.4]]]; o.darks = [[[-w - 0.6, 26], [-w - 1.2, 17], [-w * 0.72, 9.4 - v], [-w * 0.4, 8 - v], [-w * 0.74, 14], [-w * 0.84, 20]], [[-w * 0.3, 8.6 - v], [-w * 0.2, 8.4 - v], [-w * 0.4, 14], [-w * 0.36, 18.8]]]; };
  if (h === 'bald') return o;
  if (h === 'buzz') { o.mass = [[...crown(-1.6, 0.2).map(([x, y]) => [x, Math.min(y, 25)]), [w - 1.6, 19.6], [w * 0.5, 17.4], [-w * 0.5, 17.4], [-w + 1.6, 19.6]]]; o.thin = true; o.lights = [[[w * 0.4, 9], [w * 0.7, 10.2], [w + 0.2, 17], [w + 0.1, 25], [w - 1.5, 19.6], [w * 0.55, 17.4]]]; return o; }
  if (h === 'curls') { for (const [x, y, r] of [[-w - 1.4, 25, 3.2], [-w - 1.6, 19, 4], [-w * 0.84, 12.6, 4.6], [-w * 0.4, 8, 4.8], [w * 0.12, 6.4, 5], [w * 0.6, 8.8, 4.8], [w * 0.94, 13.4, 4.5], [w + 1.6, 19.6, 4], [w + 1.2, 25.4, 3.1], [-w * 0.5, 15, 4], [0, 13.4, 4.6], [w * 0.5, 14.8, 4]]) o.balls.push([x, y, r]); return o; }
  if (h === 'locs' || h === 'fiber') {
    o.back = [[[-w - 1.8, 26], [-w - 1.6, 15], [-w * 0.6, 7], [w * 0.6, 7], [w + 1.6, 15], [w + 1.8, 26], [w + 1, 40], [-w - 1, 40]]];
    for (const [i, x] of [-1.3, -1.14, -0.96, 0.96, 1.14, 1.3].entries()) o.ropes.push([[x * w * 0.9, 18], [x * w * 1.12, 34], [x * w * 1.06, 50 + ((i * 3) % 5)], x]);
    for (const x of [-0.92, -0.62, -0.32, 0.02, 0.36, 0.66, 0.94]) o.ropes.push([[x * 3.4 - 0.4, 7], [x * w * 1.02, 10.6 + Math.abs(x) * 2], [x * w * 1.04, 17 + Math.abs(x) ** 2 * 8], x]);
    return o;
  }
  if (h === 'undercut') { o.mass = [[[-w + 2.4, 20], [-w + 0.6, 12], [-w * 0.5, 4], [w * 0.4, 2.6], [w + 2.6, 9], [w + 2, 18], [w + 0.7, 26], [w - 1.4, 20], [w * 0.3, 19.4], [-w * 0.2, 17.4]]]; o.lights = [[[w * 0.1, 3.4], [w * 0.4, 2.6], [w + 2.6, 9], [w + 2, 18], [w + 0.7, 26], [w - 0.6, 14]], [[-w * 0.4, 6], [-w * 0.2, 5], [w * 0.66, 13], [w * 0.7, 18]]]; o.darks = [[[-w + 2.4, 20], [-w + 0.6, 12], [-w * 0.5, 4], [-w * 0.3, 10], [-w * 0.2, 17.4]]]; o.shaved = [[-w - 0.2, 27], [-w - 0.2, 16], [-w + 2.6, 13], [-w + 3, 20], [-w + 1.6, 27]]; return o; }
  const up = h === 'bun' || h === 'slick', v = { long: 1.6, bob: 1.8, crop: 1.6 }[h] ?? 0;
  o.mass = [[...crown(v), ...(up ? [[w - 1, 20.4], [w * 0.6, 17], [0, 15.6], [-w * 0.6, 17], [-w + 1, 20.4]] : swept)]]; side(v);
  if (h === 'bun') { o.knot = [0.6, 4.2, 4.6]; o.lines = [[[-w * 0.6, 17], [-w * 0.3, 10], [0, 7.6]], [[0, 15.6], [0.6, 8]], [[w * 0.6, 17], [w * 0.4, 10], [1, 7.6]]]; }
  if (h === 'long' || h === 'bob') { const y = h === 'long' ? 60 : 43, d = h === 'long' ? 4 : 3.2; o.back = [[[-w - 1.8, 25], [-w, 8], [0, 6], [w, 8], [w + 1.8, 25], [w + d, y - 9], [w + d - 1.4, y], [w - 1.6, y - 2.6], [w - 3, y + 1], [w - 4, 38], [-w + 4, 38], [-w + 3, y + 1], [-w + 1.6, y - 2.6], [-w - d + 1.4, y], [-w - d, y - 9]]]; o.backLight = [[w + 0.6, 24], [w + 1.8, 25], [w + d, y - 9], [w + d - 1.4, y], [w + 0.4, y - 3]]; }
  return o;
}

const ROLES = { medic: '#3d5560', muscle: '#4b4a38', tech: '#37396a', driver: '#7a3428', face: '#4a3560' };

export function portraitStyle(op, { size = 200, look = 'chisel' } = {}) {
  const g = geometry(op), { f, a, w, j, c, chin, ey, ex, nt, my } = g, id = `s${++uid}`, light = lightOf(op), h = hairOf(g);
  const S = { chisel: { r: 0 }, print: { r: 0.25 }, cel: { r: 0.75, o: 0.75 }, neon: { r: 0.6 }, pixel: { r: 0.3 } }[look], r = S.r, px = look === 'pixel', neon = look === 'neon', print = look === 'print', cel = look === 'cel';
  const skin = f.skin, warm = mix(skin, '#a03050', 0.24), cloth = ROLES[op.role] ?? '#3a4152', hot = mix(light, '#ffffff', 0.35);
  const shade = print ? INK : mix(warm, '#241a4a', cel ? 0.3 : 0.44), mid = mix(warm, '#241a4a', 0.16), hi = mix(skin, '#fff0d8', 0.42), rim = print ? mix(skin, light, 0.75) : mix(skin, light, 0.62);
  const hairC = print ? mix(f.hairColor, INK, 0.62) : mix(f.hairColor, light, 0.06), hairL = print ? light : mix(f.hairColor, light, cel ? 0.42 : 0.6), hairD = print ? INK : mix(f.hairColor, '#0b0a1e', 0.5);
  const stroke = cel ? `stroke="${INK}" stroke-width="${S.o}" stroke-linejoin="round"` : '';
  const tube = (d, col, t = 0.55) => `<path d="${d}" stroke="${col}" stroke-width="${t * 5}" opacity=".13"/><path d="${d}" stroke="${col}" stroke-width="${t * 2.4}" opacity=".3"/><path d="${d}" stroke="${mix(col, '#ffffff', 0.5)}" stroke-width="${t}"/>`;
  const fill = (pts, col, x = '') => `<path d="${shape(pts, r)}" fill="${col}" ${x}/>`;

  const head = both([[w * 0.6, 10], [w * 0.97, 15], [w, 25], [w * 0.94, 33], [j + 0.8, 40], [c, chin]]);
  const L = -w, neckW = Math.min(j - 0.4, a.neck + 1.4);
  const neckP = [[-neckW, 36], [-neckW, 46], [-neckW - 4, 50], [0, 60], [neckW + 4, 50], [neckW, 46], [neckW, 36]];
  const big = op.role === 'muscle' ? 2.5 : 0, body = [[-28 - big, 66], [-25 - big, 54], [-13, 49.4 - big * 0.3], [-neckW, 46.4], [neckW, 46.4], [13, 49.4 - big * 0.3], [25 + big, 54], [28 + big, 66]];
  const dark = mix(cloth, INK, 0.55), cl = mix(cloth, light, 0.5), pale = mix(cloth, '#ffffff', 0.25);
  const collar = { // [points, tone]
    medic: [[[[-9, 44], [-11, 52], [-1, 60], [0, 54], [-5, 50]], pale], [[[9, 44], [11, 52], [1, 60], [0, 54], [5, 50]], cl], [[[14, 53.6], [16, 53.6], [16, 52], [17.8, 52], [17.8, 53.6], [19.6, 53.6], [19.6, 55.4], [17.8, 55.4], [17.8, 57], [16, 57], [16, 55.4], [14, 55.4]], '#ff4a5a']],
    muscle: [[[[-14, 50], [-9, 48.4], [-5, 56], [5, 56], [9, 48.4], [14, 50], [15, 66], [-15, 66]], dark], [[[9, 48.4], [14, 50], [15, 66], [9, 66]], cl], [[[-13, 53], [-8.6, 52], [-8, 54], [-13.4, 55]], pale]],
    tech: [[[[-13, 51], [-11.4, 43.6], [-7.6, 45.6], [0, 54], [0, 60], [-8, 57.6]], pale], [[[13, 51], [11.4, 43.6], [7.6, 45.6], [0, 54], [0, 60], [8, 57.6]], cl]],
    driver: [[[[-9, 44.4], [-14, 50.6], [-7, 61], [0, 57], [-6, 50]], dark], [[[9, 44.4], [14, 50.6], [7, 61], [0, 57], [6, 50]], cl], [[[-23, 56], [-15.6, 52.6], [-14.8, 54.6], [-22, 58]], '#ffc04a'], [[[-22, 59.4], [-14.4, 56], [-13.6, 58], [-21, 61.4]], '#ffc04a']],
    face: [[[[-7, 45.4], [0, 57], [7, 45.4], [9, 52], [0, 66], [-9, 52]], '#e6dff0'], [[[-9, 45.4], [-15.4, 51.4], [-10, 55.6], [-11, 57.6], [-1, 66], [-8, 52]], dark], [[[9, 45.4], [15.4, 51.4], [10, 55.6], [11, 57.6], [1, 66], [8, 52]], cl], [[[-1.3, 57], [1.3, 57], [1, 66], [-1, 66]], '#ff3d5f']],
  }[op.role] ?? [];
  const shadow = [[-40, 0], [-w * 0.2, 6], [-w * 0.42, 17], [-1.6, ey - 3.4], [-0.6, ey], [-a.noseW - 0.7, nt - 0.2], [0.2, nt + 1], [-1.4, my], [-0.4, my + 2.4], [-c * 0.4, chin + 4], [-40, 64]];
  const celShadow = [[-40, 0], [-w * 0.72, 8], [-w * 0.8, 22], [-w * 0.62, 33], [-j * 0.55, 40.6], [0, chin - 1.2], [w * 0.4, chin + 4], [-40, 64]];
  const cheek = [[a.mouthW + 2.6, my + 0.6], [ex + 0.8, nt - 1.8], [w + 1, ey + 1.4], [j + 3, 41], [c + 0.6, chin - 1.4]];
  const rimP = [[w * 0.7, 8], [w + 4, 8], [w + 4, 42], [c + 0.6, chin + 1], [j - 0.7, 40], [w * 0.8, 33], [w - 1.9, 25], [w * 0.82, 16]];

  // Eyes: the main cure for uncanny. Dark graphic shapes; whites only in cel, where they're drawn as a cartoon.
  const brow = (s) => { const t = 0.9 + a.browT * 0.42, y = ey - (cel ? 4.7 : 3.9) + a.browY; return [[s * (ex - 2.9), y + 0.7], [s * (ex + 0.6), y - a.browArch * 0.7 - 0.5], [s * (ex + 3.1), y + 0.3], [s * (ex + 0.6), y - a.browArch * 0.7 - 0.4 + t * 0.8], [s * (ex - 2.7), y + 0.6 + t]]; };
  const eye = (s) => {
    const t = a.eyeTilt * 0.6, x = s * ex, W = 1.7 + a.eyeW * 0.45, H = 0.8 + a.eyeH * 0.55, iris = ['#7a4a26', '#6b4526', '#8a6a34', '#4f7a68', '#54789a'][hash(`${op.id}|iris`) % 5];
    if (px) { const X = Math.round(x - 2), Y = Math.round(ey) - 1; return `<path d="M${32 + X} ${Y}h4v1h-4z" fill="${INK}"/><path d="M${32 + X} ${Y + 1}h4v1h-4z" fill="${mix('#efe6da', skin, s < 0 ? 0.55 : 0.2)}"/><path d="M${32 + X + 1} ${Y + 1}h2v1h-2z" fill="${mix(iris, INK, 0.55)}"/>`; }
    if (cel) {
      const HH = 1.25 + a.eyeH * 0.5, al = [[x - s * W, ey + 0.7], [x - s * W * 0.4, ey - HH], [x + s * W * 0.6, ey - HH], [x + s * (W + 0.3), ey - t * 0.7], [x + s * W * 0.6, ey + 1.4], [x - s * W * 0.4, ey + 1.5]], k = `${id}y${s + 1}`;
      return `<clipPath id="${k}"><path d="${shape(al, 0.7)}"/></clipPath><path d="${shape(al, 0.7)}" fill="#f6f0ea"/><g clip-path="url(#${k})"><ellipse cx="${n(32 + x + 0.2)}" cy="${n(ey + 0.1)}" rx="1.25" ry="1.7" fill="${mix(iris, INK, 0.45)}"/><ellipse cx="${n(32 + x + 0.2)}" cy="${n(ey + 0.8)}" rx=".85" ry=".8" fill="${mix(iris, light, 0.45)}"/><circle cx="${n(32 + x + 0.65)}" cy="${n(ey - 0.55)}" r=".45" fill="#fff"/></g><path d="${shape([[x - s * W, ey + 0.4], [x - s * W * 0.4, ey - HH - 0.5], [x + s * W * 0.6, ey - HH - 0.6], [x + s * (W + 1), ey - t * 0.7 - 0.5], [x + s * W * 0.6, ey - HH + 0.25], [x - s * W * 0.4, ey - HH + 0.2]], 0.4)}" fill="${INK}"/>`;
    }
    const al = [[x - s * W, ey + 0.6], [x - s * W * 0.2, ey - H], [x + s * (W + 0.5), ey - t], [x + s * W * 0.3, ey + H * 0.75]];
    if (neon) return tube(shape(al, 0.3), light, 0.4) + `<circle cx="${n(32 + x)}" cy="${n(ey)}" r=".6" fill="#fff" stroke="none"/>`;
    if (print) return (s < 0 ? fill(al, skin) : fill([[x - s * 2.6, ey + 0.6], [x - s, ey - 2.4], [x + s * 3.4, ey - 1.7], [x + s * 2, ey + 1.6]], INK)) + (s < 0 ? `<circle cx="${n(32 + x)}" cy="${n(ey)}" r=".85" fill="${INK}"/>` : `<path d="${shape([[x - 1, ey + 0.2], [x, ey - 0.8], [x + 1.4, ey - 0.2], [x + 0.2, ey + 0.7]])}" fill="${light}"/>`);
    return `<path d="${shape([[x - s * (W + 0.5), ey + 0.3], [x, ey - 2.7], [x + s * (W + 1.5), ey - 1.4], [x + s * W * 0.6, ey + 1.9]])}" fill="${s < 0 ? mix(shade, INK, 0.35) : mid}"/>${fill(al, INK)}<path d="${shape([[x - 0.1, ey - 0.55], [x + 0.8, ey - 0.45], [x + 0.3, ey + 0.4]])}" fill="${s < 0 ? mix(light, '#ffffff', 0.2) : '#ffffff'}"/>`;
  };
  const lens = f.chrome === 'cybereye' || f.chrome === 'half', nw = a.noseW, mw = a.mouthW + 0.7;
  const ch = f.chromeColor, glow = (d, t = 0.6) => (neon ? tube(d, ch, 0.42) : px ? `<path d="${d}" stroke="${ch}" stroke-width="1"/>` : `<path d="${d}" stroke="${ch}" stroke-width="${t * 3.6}" opacity=".22"/><path d="${d}" stroke="${ch}" stroke-width="${t}"/>`);
  const R = w, nose = neon ? tube(line([[0.6, ey + 1.4], [nw * 0.5 + 0.6, nt], [-nw * 0.5, nt + 0.6]]), light, 0.35)
    : cel ? `<path d="${line([[0.7, nt - 2.2], [nw * 0.6 + 0.5, nt - 0.1], [-0.2, nt + 0.4]])}" stroke="${mix(shade, INK, 0.45)}" stroke-width=".55" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
    : `${fill([[0.2, ey - 0.6], [1.5, ey + 1], [nw * 0.6 + 0.8, nt - 0.4], [0.3, nt + 0.2]], print ? hi : hi)}${fill([[-nw - 0.4, nt + 0.2], [0.2, nt - 0.3], [nw + 0.2, nt + 0.1], [0.4, nt + 1.4]], print ? INK : mix(shade, INK, 0.4))}`;
  const mouth = neon ? tube(line([[-mw, my], [-0.4, my + 0.7], [mw, my - 0.5]]), '#ff5a86', 0.4)
    : cel ? `<path d="${line([[-mw * 0.8, my], [0, my + 0.5], [mw * 0.9, my - 0.4]])}" stroke="${INK}" stroke-width=".65" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${line([[-0.9, my + 2], [0.9, my + 2]])}" stroke="${shade}" stroke-width=".55" stroke-linecap="round"/>`
    : px ? `<path d="M${Math.round(32 - mw * 0.8)} ${Math.round(my)}h${Math.round(mw * 1.7)}v1H${Math.round(32 - mw * 0.8)}z" fill="${mix(skin, '#40101c', 0.7)}"/>`
    : `${fill([[-mw, my], [-0.7, my - 0.6 - a.upper * 0.5], [0, my - 0.3], [0.7, my - 0.6 - a.upper * 0.5], [mw, my - 0.4], [0, my + 0.5]], print ? INK : mix(skin, '#5a1428', 0.6))}${fill([[-mw * 0.7, my + 0.5], [0, my + 0.6], [mw * 0.75, my + 0.1], [mw * 0.3, my + 1 + a.lower * 0.35], [-mw * 0.3, my + 1 + a.lower * 0.35]], print ? '#ff3d5f' : mix(skin, '#c0405a', 0.42))}`;

  const beardP = [[-w, 29], [-w + 1.8, 31], [-w * 0.7, 37.4], [-mw, my - 2], [mw, my - 2], [w * 0.7, 37.4], [w - 1.8, 31], [w, 29], [w * 0.98, 35], [j + 1.2, 42], [c + 1, chin + 2.4], [0, chin + 4], [-c - 1, chin + 2.4], [-j - 1.2, 42], [-w * 0.98, 35]];
  const goatee = [[-mw, my + 0.6], [-mw * 0.6, my - 1.8], [mw * 0.6, my - 1.8], [mw, my + 0.6], [2, my + 2.2], [1.6, chin + 1.6], [-1.6, chin + 1.6], [-2, my + 2.2]];
  const facial = f.mask ? '' : f.facialHair === 'beard' || ['goatee', 'droop'].includes(f.facialHair) ? (() => { const P = f.facialHair === 'beard' ? beardP : goatee, gap = fill([[-mw * 0.85, my], [0, my - 0.7], [mw * 0.85, my], [0, my + 1.8]], print ? skin : mix(skin, '#c0405a', 0.3)); return neon ? tube(shape(P, r), hairL, 0.4) : fill(P, hairC, stroke) + (f.facialHair === 'beard' ? `<g clip-path="url(#${id}b)">${fill([[3, chin + 6], [j - 1, 40], [w - 2.4, 28], [w + 4, 28], [w, 50]], hairL)}${fill([[-4, chin + 6], [-j + 1, 40], [-w + 1.4, 28], [-w - 4, 28], [-w, 50]], hairD)}</g><clipPath id="${id}b"><path d="${shape(P, r)}"/></clipPath>` : '') + gap; })()
    : f.facialHair === 'pencil' ? fill([[-mw, my - 0.9], [0, my - 1.9], [mw, my - 0.9], [0, my - 1.1]], hairD) : '';

  const visorP = [[-w - 1.6, ey - 3], [0, ey - 4], [w + 1.6, ey - 3], [w + 0.6, ey + 2], [w * 0.5, ey + 2.8], [0, ey + 1.2], [-w * 0.5, ey + 2.8], [-w - 0.6, ey + 2]];
  const maskP = [[-w + 0.4, ey + 4.6], [-3, ey + 3.4], [0, ey + 2], [3, ey + 3.4], [w - 0.4, ey + 4.6], [j + 1.6, 41], [c + 0.8, chin + 1.6], [-c - 0.8, chin + 1.6], [-j - 1.6, 41]];
  const solid = (P, id2, extra) => (neon ? `<path d="${shape(P, r)}" fill="#0c0f1a" stroke="none"/>${tube(shape(P, r), light, 0.5)}${extra}` : `<clipPath id="${id}${id2}"><path d="${shape(P, r * 0.5)}"/></clipPath><path d="${shape(P, r * 0.5)}" fill="#161a28" ${stroke}/><g clip-path="url(#${id}${id2})">${fill([[1, -9], [40, -9], [40, 70], [4, 70]], mix('#161a28', light, print ? 1 : 0.34))}${extra}</g>`);
  const visor = f.visor ? solid(visorP, 'v', `<g fill="none">${glow(line([[-w, ey - 0.8], [0, ey - 1.6], [w, ey - 0.8]]), 0.8)}</g>`) : '';
  const mask = f.mask ? solid(maskP, 'm', `<path d="${shape([[-4.6, my - 1.6], [4.6, my - 1.6], [4, my + 1.8], [-4, my + 1.8]])}" fill="#05060c" stroke="none"/><g fill="none">${glow(line([[-3.2, my], [-1.6, my + 0.8], [1.6, my + 0.8], [3.2, my]]), 0.9)}</g>`) : '';
  const chromeArt = lens ? (neon ? tube(`M${n(32 + ex - 2.6)} ${ey}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`, ch, 0.5) + `<circle cx="${32 + ex}" cy="${ey}" r=".9" fill="${ch}" stroke="none"/>` : `${fill([[ex - 3.4, ey - 1.8], [ex, ey - 3.6], [w + 0.4, ey - 3.6], [w + 0.4, ey + 0.8], [ex + 2, ey + 3.2], [ex - 2.4, ey + 2.6]], print ? light : '#8b95a6', stroke)}<circle cx="${n(32 + ex)}" cy="${n(ey)}" r="2.3" fill="${INK}"/><circle cx="${n(32 + ex)}" cy="${n(ey)}" r="1.25" fill="${ch}"/><circle cx="${n(32 + ex + 0.4)}" cy="${n(ey - 0.4)}" r=".4" fill="#fff"/>`)
    : `<g fill="none" stroke-linejoin="miter">${f.chrome === 'circuit' ? glow({ jaw: line([[R - 1, 31], [R - 3, 36], [4.6, 41.4]]), temple: line([[R - 0.8, 17.6], [R - 3.2, 20.4], [R - 3.2, 24], [R - 5.6, 25]]), nose: line([[-2.8, ey - 2.6], [0, ey - 0.6], [2.8, ey - 2.6], [0, ey - 0.6], [0, ey + 2.6]]) }[f.circuit], 0.7) : f.chrome === 'seam' ? glow(line([[R, ey - 5], [R - 5, ey - 4], [R - 5.6, ey + 3.6], [R - 2.4, ey + 7]]), 0.5) : glow(line([[R - 2.6, 19], [R - 2.6, 25]]), 1.1)}</g>`;
  const scarD = ['scar', 'cut'].includes(f.marking) ? line([[-ex - 1.8, ey - 6.6], [-ex, ey - 3.6], [-ex - 0.8, ey - 2], ...(f.marking === 'scar' ? [[-ex + 0.8, ey + 2.4], [-ex + 0.2, ey + 5.4]] : [])]) : '';
  const scar = scarD ? (neon ? tube(scarD, '#ff8a9c', 0.3) : `<path d="${scarD}" stroke="${mix(skin, '#ffd0c8', 0.55)}" stroke-width="${px ? 1 : 0.85}" fill="none"/>`) : '';
  const tat = f.marking === 'tattoo' ? `<g fill="none">${glow(line([[-w + 2.4, ey + 5], [-w + 5, ey + 3.6], [-w + 6.6, ey + 6], [-w + 4, ey + 8.6]]), 0.55)}</g>` : '';

  // Hair
  const rope = ([p, q, e, x]) => { const d = `M${n(32 + p[0])} ${n(p[1])}Q${n(32 + q[0])} ${n(q[1])} ${n(32 + e[0])} ${n(e[1])}`, col = x > 0.5 ? hairL : x < -0.4 ? hairD : hairC; return neon ? tube(d, hairL, 0.45) : `<path d="${d}" stroke="${cel || print ? INK : mix(hairD, INK, 0.3)}" stroke-width="${px ? 4 : 3.9}" fill="none" stroke-linecap="${r ? 'round' : 'butt'}"/><path d="${d}" stroke="${print && x <= 0.5 ? mix(hairC, light, 0.12) : col}" stroke-width="2.6" fill="none" stroke-linecap="${r ? 'round' : 'butt'}"/>${f.hair === 'fiber' && e[1] > 30 ? `<circle cx="${n(32 + e[0])}" cy="${n(e[1])}" r="1.2" fill="${ch}"/>` : ''}`; };
  const ball = ([x, y, R0], col, k = 1) => (r ? `<circle cx="${n(32 + x)}" cy="${n(y)}" r="${n(R0 * k)}" fill="${col}"/>` : `<path d="${shape(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047 + y) * R0 * k * 1.08, y + Math.sin(i * 1.047 + y) * R0 * k * 1.08]))}" fill="${col}"/>`);
  let back = '', top = '';
  if (neon) { back = h.back.map((p) => tube(shape(p, r), hairL, 0.45)).join('') + h.ropes.slice(0, 6).map(rope).join(''); top = h.mass.map((p) => `<path d="${shape(p, r * 0.5)}" fill="#0c0f1a" stroke="none"/>${tube(shape(p, r * 0.5), hairL, 0.55)}`).join('') + h.balls.map(([x, y, q]) => tube(`M${n(32 + x - q * 0.8)} ${n(y + 1)}A${n(q * 0.85)} ${n(q * 0.85)} 0 1 1 ${n(32 + x + q * 0.6)} ${n(y + q * 0.5)}`, hairL, 0.4)).join('') + h.ropes.slice(6).map(rope).join('') + (h.knot ? tube(`M${32.6 - 4.4} 4.4a4.4 4 0 1 1 8.8 0a4.4 4 0 1 1 -8.8 0`, hairL, 0.5) : ''); }
  else {
    back = h.back.map((p) => fill(p, hairD, stroke)).join('') + (h.backLight ? fill(h.backLight, hairL) : '') + h.ropes.slice(0, 6).map(rope).join('');
    const m = h.mass[0], cl2 = m ? `<clipPath id="${id}t"><path d="${shape(m, r * 0.5)}"/></clipPath>` : '';
    top = (h.shaved ? `<g clip-path="url(#${id}h)">${fill(h.shaved, hairD, 'opacity=".65"')}</g>` : '') + (h.knot ? `<circle cx="32.6" cy="4.4" r="4.5" fill="${hairC}" ${stroke}/>${fill([[1.4, 0], [5, 2.4], [5, 6], [3, 4.4]], hairL)}` : '')
      + (m ? `${cl2}<path d="${shape(m, r * 0.5)}" fill="${hairC}" ${stroke} ${h.thin ? `opacity="${print ? 1 : 0.88}"` : ''}/><g clip-path="url(#${id}t)">${f.splitDye ? `<path d="M0 0H32V64H0Z" fill="${f.splitDye}"/>` : ''}${h.darks.map((p) => fill(p, hairD)).join('')}${h.lights.map((p) => fill(p, hairL)).join('')}${(h.lines ?? []).map((p) => `<path d="${line(p)}" stroke="${hairD}" stroke-width=".7" fill="none"/>`).join('')}${cel && !h.thin ? `<path d="${line([[-w * 0.7, 14.6], [-w * 0.45, 12.4], [-w * 0.3, 14], [-w * 0.05, 11.6], [w * 0.12, 13.4], [w * 0.36, 11.6]])}" stroke="${mix(f.hairColor, '#ffffff', 0.55)}" stroke-width=".7" fill="none" stroke-linejoin="round" opacity=".4"/>` : ''}</g>` : '')
      + h.ropes.slice(6).map(rope).join('') + (h.balls.length ? h.balls.map((b) => (cel ? ball(b, INK, 1.14) : '')).join('') + h.balls.map((b) => ball(b, b[0] < -w * 0.45 ? hairD : b[0] > w * 0.55 ? hairL : hairC)).join('') + h.balls.map((b) => ball([b[0] + b[2] * 0.25, b[1] - b[2] * 0.25, b[2]], b[0] < -w * 0.45 ? hairC : mix(hairL, '#ffffff', 0.12), 0.45)).join('') : '');
  }
  const ear = (s) => { const x = s * (w + 0.3), P = [[x - s, 27], [x + s * 1.6, 25.8], [x + s * 2.4, 28.6], [x + s * 1.3, 33], [x - s * 0.6, 34]]; return neon ? tube(shape(P, r), light, 0.35) : fill(P, s < 0 ? shade : skin, stroke) + (s > 0 && !cel ? fill([[x + 1.2, 26], [x + 2.4, 28.6], [x + 1.3, 33], [x + 0.9, 30]], rim) : ''); };

  // The world behind
  const sky = [[3, 22, 9], [13, 30, 6], [44, 26, 6], [50, 14, 9], [59, 24, 7]];
  const towers = (col, win) => sky.map(([x, y, W], i) => `<path d="M${x} 64V${y}h${W}V64Z" fill="${col}"/>${win ? Array.from({ length: 14 }, (_, q) => ((g.s >> (q + i)) % 3 ? '' : `<path d="M${x + 1 + (q % 3) * 2} ${y + 2 + q * 2}h1v1h-1z" fill="${q % 2 ? light : '#ffd79a'}" opacity=".8"/>`)).join('') : ''}`).join('');
  const bg = { chisel: `<rect width="64" height="64" fill="#0f1220"/>${fill([[-40, 70], [-40, 30], [6, -4], [40, 0], [40, 70]], mix('#0f1220', light, 0.16))}${fill([[2, 70], [14, -4], [40, -4], [40, 70]], mix('#0f1220', light, 0.34))}${fill([[14, 70], [30, -4], [40, -4], [40, 70]], mix('#0f1220', light, 0.55))}`,
    print: `<rect width="64" height="64" fill="${light}"/><circle cx="38" cy="24" r="21" fill="${mix(light, '#fff4dc', 0.72)}"/>${towers(mix(light, INK, 0.42))}`,
    cel: `<linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="#1b1440"/><stop offset=".6" stop-color="${mix('#5a2a78', light, 0.35)}"/><stop offset="1" stop-color="${mix('#ff8a70', light, 0.4)}"/></linearGradient><rect width="64" height="64" fill="url(#${id}g)"/>${towers('#1a1638', true)}`,
    neon: `<rect width="64" height="64" fill="#080a12"/><path d="${Array.from({ length: 16 }, (_, i) => `M0 ${i * 4}H64${Array.from({ length: 9 }, (_, q) => `M${q * 8 + (i % 2) * 4} ${i * 4}v4`).join('')}`).join('')}" stroke="#151a2a" stroke-width=".4"/><radialGradient id="${id}g"><stop stop-color="${light}" stop-opacity=".3"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient><circle cx="32" cy="30" r="32" fill="url(#${id}g)"/>`,
    pixel: `<rect width="64" height="64" fill="#141230"/><path d="M0 26H64V64H0Z" fill="${mix('#241a4c', light, 0.16)}"/><path d="M0 40H64V64H0Z" fill="${mix('#3a2460', light, 0.3)}"/>${towers('#0f1026', true)}` }[look];

  const dye = neon ? '' : `<g clip-path="url(#${id}h)">${cel ? '' : fill(cheek, print ? mix(skin, light, 0.35) : mid)}${fill(cel ? celShadow : shadow, shade)}${cel ? '' : fill([[-ex - 2.6, ey + 3], [-nw - 1.4, ey + 2.8], [-nw - 2, nt + 0.8], [-ex - 0.6, nt]], print ? skin : mid)}${!cel && !print ? fill([[1.4, 14], [w * 0.6, 14.6], [w * 0.62, 20.4], [ex, ey - 5.4], [1.4, ey - 4.6]], hi, 'opacity=".55"') + fill([[nw + 1.8, ey + 3.6], [ex + 1, ey + 2.6], [w - 2, ey + 0.8], [ex + 1.6, ey + 5.4]], hi) : ''}${fill(rimP, rim)}
    ${m0(h) ? `<path d="${shape(m0(h), r * 0.5)}" transform="translate(-.6 2)" fill="${shade}" ${print ? 'opacity="0"' : ''}/>` : ''}${f.stubble && !f.facialHair ? fill(beardP, hairD, 'opacity=".25"') : ''}</g>`;
  const faceArt = `${ear(-1)}${ear(1)}${f.earring ? `<circle cx="${n(33.3 + w)}" cy="35.4" r="1.1" fill="none" stroke="#ffc04a" stroke-width=".7"/>` : ''}<path d="${shape(head, r)}" fill="${neon ? '#0c0f1a' : skin}" ${stroke}/>${neon ? tube(shape(head, r), light, 0.6) : ''}${dye}${cel ? `<path d="${shape(head, r)}" fill="none" ${stroke}/>` : ''}${nose}${f.visor ? '' : eye(-1) + (lens ? '' : eye(1))}${f.visor ? '' : [-1, 1].map((s) => (neon ? tube(shape(brow(s), 0), hairL, 0.3) : fill(brow(s), print && s < 0 ? mix(skin, INK, 0.35) : mix(f.hairColor, INK, 0.62)))).join('')}${mouth}${facial}${scar}${tat}${f.chrome === 'seam' ? chromeArt : ''}${mask}${top}${visor}${f.chrome === 'seam' ? '' : chromeArt}`;
  const bodyArt = neon ? `<path d="${shape(body, r)}" fill="#0c0f1a" stroke="none"/>${tube(shape(body, r), mix(light, '#ff5a86', 0.5), 0.5)}${collar.map(([p, col]) => tube(shape(p, r * 0.5), col.startsWith('#ff') ? col : light, 0.35)).join('')}`
    : `<clipPath id="${id}s"><path d="${shape(body, r)}"/></clipPath><path d="${shape(body, r)}" fill="${print ? mix(cloth, INK, 0.7) : cloth}" ${stroke}/><g clip-path="url(#${id}s)">${fill([[-40, 40], [-14, 46], [-8, 70], [-40, 70]], print ? INK : dark)}${fill([[14, 46], [40, 46], [40, 70], [20, 70], [18, 54]], print ? light : cl)}</g>${op.role === 'medic' || op.role === 'tech' ? '' : neckArt()}${collar.map(([p, col]) => fill(p, print && col === cl ? light : print && col === dark ? INK : col, stroke)).join('')}`;
  function neckArt() { return neon ? tube(shape(neckP, 0), light, 0.35) : `<clipPath id="${id}n"><path d="${shape(neckP)}"/></clipPath><path d="${shape(neckP)}" fill="${print ? skin : mid}" ${stroke}/><g clip-path="url(#${id}n)">${fill([[-20, 30], [neckW + 2, 30], [neckW + 2, chin], [1, chin + 4.6], [0, 62], [-20, 62]], shade)}${fill([[neckW - 1.6, 36], [20, 36], [20, 52], [neckW - 1, 50]], rim)}</g>`; }
  const plate = print ? `<g opacity=".9" transform="translate(.9 -.5)"><path d="${shape(head, r)}" fill="${light}"/></g>` : ''; // the ink that slipped
  return `<svg class="art portrait" viewBox="${px ? '8 3 48 48' : '6 1 52 52'}" width="${size}" height="${size}" aria-hidden="true" ${px ? 'shape-rendering="crispEdges"' : ''}><defs><clipPath id="${id}h"><path d="${shape(head, r)}"/></clipPath></defs>${bg}<g ${neon ? 'fill="none" stroke-linejoin="round" stroke-linecap="round"' : ''}><g ${px ? '' : `transform="rotate(${n(g.tilt)} 32 48)"`}>${back}</g>${neckArt()}${bodyArt}<g ${px ? '' : `transform="rotate(${n(g.tilt)} 32 48)"`}>${plate}${faceArt}</g></g></svg>`;
}
const m0 = (h) => h.mass[0];
