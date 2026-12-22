// The folding bow's drawings (2026-12-07; the owner's picks from docs/mockups/2026-12-06-cyber-bow/, rounds 1 to 4). Drawn like the
// guns (ART.md "Gear", "Bow looks"): flat planes, hard light from the right, no outlines, a lit band on each part's top edge and the navy
// shadow underneath. Open, a bow lies in the 96×32 frame with its back (the target side) up and the string below; folded, it is a
// one-cell item in the 64×64 square (the carry grid's bag). A look is { frame, finish, mod, charm, glow } (data/gearLooks.js BOW_LOOKS,
// rolled by core/looks.js). The string is draw-lit and the hush dampers ring in the look's glow colour; a street finish's salvaged
// string only just lights. ui/art.js gearArt calls bowBuild and bowFolded.
import { mix, GLOW_COLOURS, rifleCharm, sidearmCharm } from './art.js';
import { knuckle, laminate, lift, liftAll, limbDetail, riserDetail, screw, seam, serving } from './gundetail.js';

const SHADOW = '#1b2340'; // as ui/art.js
const BG = '#0d1016';
const TAPE = '#f2b544';
const SALVAGED = '#c9c2ae';
const n = (v) => Math.round(v * 100) / 100;
const lit = (c, light, t = 0.45) => mix(c, light, t);
const shade = (c) => mix(c, SHADOW, 0.45);
const glow = (d, c, w = 0.7) => `<path d="${d}" stroke="${c}" stroke-width="${n(w * 3)}" opacity="0.18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
/** Mirror a path's points across the frame's middle (x → 96 − x), for the right-hand limb. */
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${n(96 - x)} ${y}`);

/**
 * Finishes: colours for the riser (the coil bow's shell), the limbs and the cams, and what is on them. street: a salvaged string
 * that only just lights and no light channels; the rest are pro. Any finish fits any frame.
 */
export const BOW_FINISHES = {
  alloy: { riser: '#7c838d', limb: '#4a515c', cam: '#9aa1ab', oddCam: '#e0b830', tape: true, street: true },
  polymer: { riser: '#2c3038', limb: '#3a3f47', cam: '#4a515c', street: true },
  hazard: { riser: '#1d2026', limb: '#2b3038', cam: '#e0b830', stripes: '#e0b830', street: true },
  bamboo: { riser: '#b8995a', limb: '#2b3038', cam: '#9aa1ab', nodes: true, street: true },
  birch: { riser: '#5a3a24', limb: '#5a3a24', cam: '#9aa1ab', grain: true, street: true },
  candy: { riser: '#ff4f7b', limb: '#2a2d36', cam: '#2a2d36', gloss: true, street: true },
  anodised: { riser: '#22262e', limb: '#2b3038', cam: '#3a3f47', channels: true },
  cinnabar: { riser: '#a8261e', limb: '#1d2129', cam: '#3a3f47', trim: '#d9a441', gloss: true, channels: true },
  jade: { riser: '#3d8a68', limb: '#2a2620', cam: '#7a5c34', veins: '#9ad8b8', trim: '#c9a24a', gloss: true },
  blackgold: { riser: '#16171b', limb: '#16171b', cam: '#c9a24a', trim: '#c9a24a', gloss: true },
  ceramic: { riser: '#d8dce2', limb: '#aeb5bf', cam: '#353a43', channels: true },
  holo: { riser: '#b9c2cc', limb: '#2a2d36', cam: '#3a3f47', holo: ['#3de8d8', '#b48cff', '#ff5fae'], channels: true },
};

// --- shared parts ----------------------------------------------------------------------------------------------------------------
/** A straight tapered bar from (x1,y1) to (x2,y2), half-width a then b: its fill, a lit band on the upper edge, a shaded band under. */
function bar(x1, y1, x2, y2, a, b, fill, light) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  let nx = -(y2 - y1) / L; let ny = (x2 - x1) / L;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const P = (x, y, h) => [x + nx * h, y + ny * h];
  return poly([P(x1, y1, a), P(x2, y2, b), P(x2, y2, -b), P(x1, y1, -a)], fill)
    + poly([P(x1, y1, a), P(x2, y2, b), P(x2, y2, b * 0.3), P(x1, y1, a * 0.3)], lit(fill, light, 0.5))
    + poly([P(x1, y1, -a * 0.45), P(x2, y2, -b * 0.45), P(x2, y2, -b), P(x1, y1, -a)], shade(fill));
}
/** A curved limb as a stroke: the body, a lit stroke along its top and a shade along its bottom. */
function curve(d, w, fill, light) {
  return `<path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
    + `<path d="${d}" stroke="${lit(fill, light, 0.5)}" stroke-width="${n(w * 0.3)}" fill="none" stroke-linecap="round" transform="translate(0 ${n(-w * 0.34)})"/>`
    + `<path d="${d}" stroke="${shade(fill)}" stroke-width="${n(w * 0.3)}" fill="none" stroke-linecap="round" transform="translate(0 ${n(w * 0.34)})"/>`;
}
/** A compound cam: a dark rim (the string's track, its ring lit on the pro), a flat face, a ring of five holes, a hub (owner, 2026-12-07:
 * the first draft's wedge was hard to read, and three holes on yellow read as a radiation sign). */
function cam(cx, cy, r, fill, light, neon) {
  const f = r * 0.74;
  const holes = [-90, -18, 54, 126, 198].map((deg) => {
    const t = (deg * Math.PI) / 180;
    return `<circle cx="${n(cx + Math.cos(t) * r * 0.47)}" cy="${n(cy + Math.sin(t) * r * 0.47)}" r="${n(r * 0.09)}" fill="${BG}" opacity="0.85"/>`;
  }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1d2026"/>`
    + `<path d="M${n(cx - r * 0.8)} ${n(cy - r * 0.6)} A${r} ${r} 0 0 1 ${n(cx + r * 0.8)} ${n(cy - r * 0.6)}" stroke="${lit('#454c57', light, 0.5)}" stroke-width="${n(r * 0.12)}" fill="none"/>`
    + (neon ? `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.87)}" stroke="${neon}" stroke-width="0.3" fill="none" opacity="0.9"/>` : '')
    + `<circle cx="${cx}" cy="${cy}" r="${n(f)}" fill="${fill}"/>`
    + `<path d="M${n(cx - f * 0.8)} ${n(cy - f * 0.6)} A${n(f)} ${n(f)} 0 0 1 ${n(cx + f * 0.8)} ${n(cy - f * 0.6)}" stroke="${lit(fill, light, 0.5)}" stroke-width="${n(r * 0.14)}" fill="none"/>`
    + `<path d="M${n(cx - f * 0.8)} ${n(cy + f * 0.6)} A${n(f)} ${n(f)} 0 0 0 ${n(cx + f * 0.8)} ${n(cy + f * 0.6)}" stroke="${shade(fill)}" stroke-width="${n(r * 0.14)}" fill="none"/>`
    + holes
    + `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.22)}" fill="#1d2026"/><circle cx="${n(cx + r * 0.05)}" cy="${n(cy - r * 0.05)}" r="${n(r * 0.09)}" fill="${lit('#9aa1ab', light, 0.6)}"/>`;
}
const strap = (x, y, h, fill, light, detail = false) => `<rect x="${x}" y="${y}" width="2.6" height="${h}" fill="${fill}"/><rect x="${x}" y="${y}" width="2.6" height="0.8" fill="${lit(fill, light, 0.5)}"/><rect x="${n(x + 0.5)}" y="${n(y + h * 0.35)}" width="1.6" height="${n(h * 0.3)}" fill="${shade(fill)}"/>`
  + (detail ? `<rect x="${n(x + 0.3)}" y="${n(y + h * 0.35)}" width="2" height="${n(h * 0.3)}" fill="none" stroke="${lit('#9aa1ab', light, 0.3)}" stroke-width="0.4"/><path d="M${n(x + 0.45)} ${n(y + 1)} V${n(y + h * 0.3)} M${n(x + 2.15)} ${n(y + 1)} V${n(y + h * 0.3)} M${n(x + 0.45)} ${n(y + h * 0.7)} V${n(y + h - 0.4)} M${n(x + 2.15)} ${n(y + h * 0.7)} V${n(y + h - 0.4)}" stroke="${lit(fill, light, 0.5)}" stroke-width="0.22" stroke-dasharray="0.5 0.4"/>` : '');
/** The draw-lit string: a bright core in the glow colour on a pro bow; a salvaged thread that only just lights on a street one. */
const litString = (d, c) => (c.pro ? glow(d, mix(c.neon, '#ffffff', 0.25), 0.32)
  : `<path d="${d}" stroke="${c.neon}" stroke-width="1" opacity="0.07" fill="none"/><path d="${d}" stroke="${mix(SALVAGED, c.neon, 0.15)}" stroke-width="0.5" fill="none"/>`);
/** A hush damper: a magnetic puck that catches the string dead when it is loosed, its ring lit on a pro bow; `rod` hangs it from the riser. */
function damper(x, y, c, { r = 1.3, rod = null } = {}) {
  return (rod == null ? '' : `<path d="M${x} ${rod} V${n(y - r * 0.6)}" stroke="${c.pro ? '#2b3038' : '#7c838d'}" stroke-width="0.7"/><path d="M${n(x + 0.25)} ${rod} V${n(y - r * 0.6)}" stroke="${lit('#7c838d', c.light, 0.5)}" stroke-width="0.2"/>`)
    + `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.pro ? '#22262e' : '#454c57'}"/><path d="M${n(x - r * 0.85)} ${n(y - r * 0.45)} A${r} ${r} 0 0 1 ${n(x + r * 0.85)} ${n(y - r * 0.45)}" stroke="${lit('#454c57', c.light, 0.6)}" stroke-width="${n(r * 0.3)}" fill="none"/>`
    + (c.pro ? `<circle cx="${x}" cy="${y}" r="${n(r * 0.65)}" stroke="${c.neon}" stroke-width="0.35" fill="none"/>` : `<circle cx="${x}" cy="${y}" r="${n(r * 0.3)}" fill="#9aa1ab"/>`);
}

/** The finish's marks on a riser whose box is [x0, y0, x1, y1] (grain, nodes, veins, gloss, trim, hazard stripes, holo bands, tape on the grip). */
function riserMarks(c, [x0, y0, x1, y1], grip) {
  const f = c.f; const out = [];
  const w = x1 - x0;
  if (f.grain) out.push(`<path d="M${x0 + 1} ${n(y0 + 1.6)} Q${n(x0 + w / 2)} ${n(y0 + 1.1)} ${x1 - 1} ${n(y0 + 1.8)}" stroke="${shade(f.riser)}" stroke-width="0.35" fill="none"/>`);
  if (f.nodes) for (let x = x0 + 5; x < x1 - 2; x += 9) out.push(`<rect x="${n(x)}" y="${y0}" width="0.7" height="${n(y1 - y0)}" fill="${shade(f.riser)}"/><rect x="${n(x + 0.7)}" y="${y0}" width="0.3" height="${n(y1 - y0)}" fill="${lit(f.riser, c.light, 0.5)}"/>`);
  if (f.veins) out.push(`<path d="M${x0 + 2} ${n(y0 + 1.4)} Q${x0 + 7} ${n(y1 - 0.4)} ${x0 + 12} ${n(y0 + 1.6)} T${x1 - 3} ${n(y0 + 1.8)}" stroke="${f.veins}" stroke-width="0.35" fill="none" opacity="0.7"/>`);
  if (f.gloss) out.push(`<path d="M${x0 + 1.5} ${n(y0 + 0.9)} H${x1 - 2}" stroke="#fff" stroke-width="0.35" opacity="0.25"/>`);
  if (f.trim) out.push(`<path d="M${x0 + 0.8} ${n(y1 - 0.7)} H${x1 - 0.8}" stroke="${f.trim}" stroke-width="0.35"/>`);
  if (f.stripes) for (let x = x0 + 1.5; x < x0 + 9; x += 2.2) out.push(`<path d="M${n(x)} ${y1} L${n(x + 1.6)} ${y0}" stroke="${f.stripes}" stroke-width="0.8"/>`);
  const h = Math.min(1, w / 21); // a short riser takes narrower bands (2026-12-22: the last one ran off it)
  if (f.holo) f.holo.forEach((col, i) => out.push(`<path d="M${n(x0 + (3 + i * 5) * h)} ${y1} L${n(x0 + (6 + i * 5) * h)} ${y0} L${n(x0 + (8 + i * 5) * h)} ${y0} L${n(x0 + (5 + i * 5) * h)} ${y1} Z" fill="${col}" opacity="0.5"/>`));
  if (f.tape && grip) { const [gx0, gy0, gx1, end = 99] = grip; [0, 1, 2].filter((i) => gy0 + 1.4 + i * 1.6 < end).forEach((i) => out.push(`<path d="M${gx0 - 0.2} ${n(gy0 + 1.4 + i * 1.6)} L${gx1 + 0.2} ${n(gy0 + 1.1 + i * 1.6)}" stroke="${TAPE}" stroke-width="0.7" opacity="0.65"/>`)); }
  return out.join('');
}

/** A bow's mod (data/gearLooks.js BOW_LOOKS mods) at its frame's anchors: top (on the riser's back), riser box, limbs (mid points). */
function bowMod(kind, a, c) {
  const [tx, ty] = a.top;
  const [x0, y0, x1, y1] = a.riser;
  switch (kind) {
    case 'sight': return `<path d="M${tx} ${ty} L${tx + 2} ${ty - 3.4}" stroke="${shade(c.f.riser)}" stroke-width="0.9"/><rect x="${tx + 0.6}" y="${ty - 6.6}" width="5.6" height="3.4" rx="1.2" fill="${c.detail ? '#2b323c' : '#14171c'}"/><rect x="${tx + 0.6}" y="${ty - 6.6}" width="5.6" height="0.7" rx="0.35" fill="${lit('#2b3038', c.light, 0.5)}"/>`
      + [0, 1, 2].map((i) => `<rect x="${n(tx + 1.8 + i * 1.3)}" y="${n(ty - 5.3)}" width="0.7" height="1" fill="${c.neon}"/>`).join('');
    case 'stabiliser': { const sx = x0 + 4; const r = a.reach ?? 5; return `<path d="M${sx} ${y0} L${sx - 5} ${n(y0 - r)}" stroke="${c.detail ? '#39404b' : '#22262e'}" stroke-width="1"/><path d="M${sx} ${y0 - 0.3} L${sx - 5} ${n(y0 - r - 0.3)}" stroke="${lit('#3a3f47', c.light, 0.5)}" stroke-width="0.25"/><rect x="${sx - 7.4}" y="${n(y0 - r - 2.2)}" width="3" height="3" rx="0.6" transform="rotate(45 ${sx - 5.9} ${n(y0 - r - 0.7)})" fill="${c.detail ? '#454d5a' : '#2b3038'}"/>`; }
    case 'quiver': return [0, 1, 2].map((i) => { const y = n(y0 - 1.6 - i * 1.3); const xa = x0 - 4 + i * 1.5; const xb = x1 + 5 - i; return `<path d="M${xa} ${y} H${xb}" stroke="${i % 2 ? '#3a3f47' : '#2b3038'}" stroke-width="0.6"/><path d="M${xb} ${n(y - 0.8)} L${xb + 2.2} ${y} L${xb} ${n(+y + 0.8)} Z" fill="${lit('#7c838d', c.light, 0.4)}"/><path d="M${xa} ${y} l1.8 -0.8 M${xa} ${y} l1.8 0.8" stroke="${c.neon}" stroke-width="0.35" opacity="0.8"/>`; }).join('')
      + `<rect x="${x1 - 4}" y="${n(y0 - 4.6)}" width="1.4" height="4.6" fill="#1d2026"/>`;
    case 'rangefinder': return `<rect x="${tx}" y="${ty - 2.8}" width="4.2" height="2.8" rx="0.5" fill="${c.detail ? '#39404b' : '#1d2026'}"/><rect x="${tx}" y="${ty - 2.8}" width="4.2" height="0.6" fill="${lit('#2b3038', c.light, 0.5)}"/><circle cx="${tx + 3.2}" cy="${ty - 1.4}" r="0.55" fill="#ff3d5f"/><circle cx="${tx + 3.2}" cy="${ty - 1.4}" r="1.3" fill="#ff3d5f" opacity="0.2"/>`;
    case 'clouds': return a.limbs.map(([x, y], i) => `<path d="M${x - 1.6} ${y} q1 -1.4 2 0 q1 1.2 2 0" stroke="${c.f.trim ?? '#d9a441'}" stroke-width="0.4" fill="none" transform="rotate(${i ? 20 : -20} ${x} ${y})"/>`).join('');
    case 'scales': { const arcs = []; for (let x = x0 + 2; x < x1 - 2; x += 2.2) arcs.push(`<path d="M${n(x)} ${n(y0 + 1.6)} Q${n(x + 1.1)} ${n(y0 + 2.8)} ${n(x + 2.2)} ${n(y0 + 1.6)}"/>`); return `<g stroke="${c.f.trim ?? '#d9a441'}" stroke-width="0.3" fill="none" opacity="0.75">${arcs.join('')}</g>`; }
    case 'circuit': { const my = n((y0 + y1) / 2); return `<path d="M${x0 + 2} ${my} H${x0 + 6} L${x0 + 7.4} ${n(my - 1)} H${x1 - 6} M${x0 + 9} ${my} L${x0 + 10} ${n(+my + 0.9)} H${x1 - 3}" stroke="${c.neon}" stroke-width="0.35" fill="none" opacity="0.9"/><circle cx="${x1 - 6}" cy="${n(my - 1)}" r="0.45" fill="${c.neon}"/><circle cx="${x1 - 3}" cy="${n(+my + 0.9)}" r="0.45" fill="${c.neon}"/>`; }
    default: return '';
  }
}

/** A charm at the frame's anchors, drawn by the guns' own charm code (a rifle's hang points, or a sidearm's lanyard for the cyber ones). */
function bowCharm(kind, a, c) {
  if (['cube', 'shard', 'cat'].includes(kind)) return sidearmCharm(kind, { lanyard: a.swivel, face: a.face }, c);
  return rifleCharm(kind, { anchors: { tail: a.tail, face: a.face, swivel: a.swivel }, parts: [] }, c);
}

// --- the five frames, open (96×32) ----------------------------------------------------------------------------------------------
// Each returns { body, anchors }: anchors place the mod and the charm (top, riser box, limbs' mid points, tail, swivel, face).

// Jackknife: the folding compound (the owner's reference, our way). Split limbs on hinge knuckles that swing back over the riser.
function jackknifeRiser(c) {
  const body = c.f.riser;
  return [
    poly([[27, 7.2], [36, 6.4], [44, 8.2], [53, 8.2], [61, 6.4], [69, 7.2], [69, 11], [58, 11.6], [53.6, 12], [53, 18.6], [46.8, 18.6], [46, 12], [38, 11.6], [27, 11]], body),
    poly([[27, 7.2], [36, 6.4], [44, 8.2], [53, 8.2], [61, 6.4], [69, 7.2], [69, 8], [61, 7.2], [53, 9], [44, 9], [36, 7.2], [27, 8]], lit(body, c.light, 0.5)),
    poly([[27, 10.2], [38, 10.8], [46, 11.2], [46, 12], [38, 11.6], [27, 11]], shade(body)) + poly([[69, 10.2], [58, 10.8], [53.6, 11.2], [53.6, 12], [58, 11.6], [69, 11]], shade(body)),
    `<rect x="46.8" y="17.6" width="6.2" height="1" fill="${shade(body)}"/>`,
    ...[[30, 39], [57, 66]].map(([a, b]) => poly([[a, 8.6], [a + 3.6, 8.1], [a + 4.4, 10.2], [a + 0.6, 10.3]], BG) + poly([[a + 5, 8.3], [b - 0.4, 8.7], [b, 10.4], [a + 5.6, 10.2]], BG)),
    c.pro ? [[30, 39], [57, 66]].map(([a]) => [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${n(a + 1 + i * 1.15)}" cy="${n(9.3 + (i % 2) * 0.4)}" r="0.32" fill="${c.neon}"/>`).join('')).join('') : '',
    c.pro ? `<rect x="47.6" y="12.4" width="4.6" height="5.6" fill="${shade(body)}"/>` + glow('M51.4 12.8 V17.4', c.neon, 0.4) : '',
    c.detail ? riserDetail(c, [44, 8.2, 53, 12], c.pro ? null : [47, 12.8, 52.9, 17.6], { screws: [[44.8, 10.3], [52.4, 10.3], [36.8, 7.7], [60.2, 7.7]], groove: false }) : '',
    riserMarks(c, [44, 8.2, 53, 12], [46.6, 12.4, 53.2]),
    `<path d="M49.4 8.2 L49.4 6.6 L51.2 6.6" stroke="${lit(body, c.light, 0.3)}" stroke-width="0.5" fill="none"/>`,
  ].join('');
}
function jackknife(c) {
  const limb = c.f.limb;
  return {
    body: [
      `<path d="M13 17.4 L83.4 20.9 M12.6 20.9 L83 17.4" stroke="${c.pro ? '#3a3f47' : '#9aa1ab'}" stroke-width="0.35" opacity="0.6"/>`,
      litString('M10.4 21.6 H85.6', c),
      `<path d="M48.6 21.6 L49.9 20 L51.2 21.6" stroke="${c.pro ? mix(c.neon, '#ffffff', 0.25) : mix(SALVAGED, c.neon, 0.15)}" stroke-width="0.45" fill="none"/>`,
      bar(26, 8.4, 10.4, 16.6, 0.85, 0.7, limb, c.light), bar(27, 10.6, 11.8, 18.4, 0.85, 0.7, limb, c.light),
      bar(70, 8.4, 85.6, 16.6, 0.85, 0.7, limb, c.light), bar(69, 10.6, 84.2, 18.4, 0.85, 0.7, limb, c.light),
      c.f.channels ? glow('M25 7.9 L11 15.4', c.neon, 0.4) + glow('M71 7.9 L85 15.4', c.neon, 0.4) : '',
      cam(10.4, 19.2, 3.3, c.f.cam, c.light, c.pro ? c.neon : null), cam(85.6, 19.2, 3.3, c.f.oddCam ?? c.f.cam, c.light, c.pro ? c.neon : null),
      c.detail ? limbDetail(26, 8.4, 10.4, 16.6, 0.85, limb, c) + limbDetail(27, 10.6, 11.8, 18.4, 0.85, limb, c) + limbDetail(70, 8.4, 85.6, 16.6, 0.85, limb, c) + limbDetail(69, 10.6, 84.2, 18.4, 0.85, limb, c) + serving(21.6, [[45.4, 4.4], [54.4, 4.4]], c) : '',
      jackknifeRiser(c),
      damper(39, 20.6, c, { r: 1.2, rod: 11.6 }), damper(60.6, 20.6, c, { r: 1.2, rod: 11.4 }),
      ...[27, 69].map((x) => `<circle cx="${x}" cy="9.2" r="2.3" fill="${c.pro ? '#2b3038' : '#454c57'}"/><circle cx="${x}" cy="9.2" r="0.9" fill="${lit('#454c57', c.light, 0.6)}"/>` + (c.pro ? `<circle cx="${x}" cy="9.2" r="0.4" fill="${c.neon}"/>` : '') + (c.detail ? knuckle(x, 9.2, 2.3, c) : '')),
    ].join(''),
    anchors: { top: [55, 7.6], riser: [36, 6.6, 61, 11], limbs: [[18.4, 12.4], [77.6, 12.4]], tail: [32, 11], swivel: [65, 11], face: [41.6, 9.8] },
  };
}

// Kingfisher: a takedown recurve. No cams; the limbs curl away at the tips; dampers where the string leaves them.
const KF_LEFT = 'M34.5 8.2 C26 9.2 17 13.5 12.5 17.4 C10.4 19.2 7.4 18.4 5.6 15';
function kingfisherRiser(c) {
  const body = c.f.riser;
  return [
    poly([[34, 6.8], [62, 6.8], [62, 9.6], [53, 10.2], [52.2, 15.4], [46.4, 15.4], [45.6, 10.2], [34, 9.6]], body),
    `<rect x="34" y="6.8" width="28" height="0.9" fill="${lit(body, c.light, 0.5)}"/><rect x="46.4" y="14.5" width="5.8" height="0.9" fill="${shade(body)}"/>`,
    c.detail ? riserDetail(c, [34, 6.8, 62, 9.6], [46.6, 10.8, 52, 14.6], { screws: [[44.6, 8.2], [54, 8.2]] }) : '',
    riserMarks(c, [34, 6.8, 62, 9.6], [46.4, 10.6, 52.2]),
    `<path d="M48.6 6.8 L48.6 5.6 L50.6 5.6" stroke="${lit(body, c.light, 0.3)}" stroke-width="0.5" fill="none"/>`,
    ...[35.6, 60.4].map((x) => `<circle cx="${x}" cy="8.2" r="0.8" fill="#c9a24a"/>`),
  ].join('');
}
function kingfisher(c) {
  return {
    body: [
      litString('M5.8 15.4 Q8 18.6 12.4 18.9 L83.6 18.9 Q88 18.6 90.2 15.4', c),
      curve(KF_LEFT, 1.9, c.f.limb, c.light), curve(mirror(KF_LEFT), 1.9, c.f.limb, c.light),
      c.f.channels ? glow('M32 8.1 C25 9.2 18 12.6 14 15.6', c.neon, 0.35) + glow(mirror('M32 8.1 C25 9.2 18 12.6 14 15.6'), c.neon, 0.35) : '',
      c.detail ? laminate(KF_LEFT, 1.9, c.f.limb, c) + laminate(mirror(KF_LEFT), 1.9, c.f.limb, c) + serving(18.9, [[48, 9], [20, 3], [76, 3]], c) : '',
      kingfisherRiser(c),
      damper(15.2, 18.9, c, { r: 1.15 }), damper(80.8, 18.9, c, { r: 1.15 }),
    ].join(''),
    anchors: { top: [55, 6.8], riser: [34, 6.8, 62, 9.6], limbs: [[22, 11.6], [74, 11.6]], tail: [37, 9.6], swivel: [59, 9.6], face: [40.4, 8.3] },
  };
}

// Cricket: a pocket compound. A short riser, telescoping limbs, big cams and a wrist strap: folds smallest.
function cricketRiser(c) {
  const body = c.f.riser;
  return [
    poly([[37, 8], [59, 8], [59, 11.6], [52, 12], [51.4, 17], [45.6, 17], [45, 12], [37, 11.6]], body),
    `<rect x="37" y="8" width="22" height="0.9" fill="${lit(body, c.light, 0.55)}"/><rect x="45.6" y="16.1" width="5.8" height="0.9" fill="${shade(body)}"/>`,
    poly([[40, 9.4], [43.6, 9.2], [43, 10.8], [40.4, 10.8]], BG) + poly([[53, 9.2], [56.6, 9.4], [56.2, 10.8], [53.6, 10.8]], BG),
    c.detail ? riserDetail(c, [37, 8, 59, 11.6], [46, 12.6, 51.2, 16.2], { screws: [[38.4, 10.2], [57.6, 10.2]], groove: false }) : '',
    riserMarks(c, [44, 8, 52.6, 12], [45.6, 12.4, 51.4]),
    c.pro ? glow('M47 9.7 H50', c.neon, 0.4) : '',
  ].join('');
}
function cricket(c) {
  const sleeve = c.pro ? '#3a3f47' : '#2b3038';
  return {
    body: [
      litString('M24 22.4 H72', c),
      `<path d="M24 16.4 L72 21.4 M24 21.4 L72 16.4" stroke="#9aa1ab" stroke-width="0.3" opacity="0.45"/>`,
      bar(37.6, 9.8, 31, 13.6, 1.4, 1.25, sleeve, c.light), bar(31, 13.6, 25.6, 16.8, 0.85, 0.75, c.telescope, c.light),
      bar(58.4, 9.8, 65, 13.6, 1.4, 1.25, sleeve, c.light), bar(65, 13.6, 70.4, 16.8, 0.85, 0.75, c.telescope, c.light),
      cam(24, 19.2, 4.2, c.f.cam, c.light, c.pro ? c.neon : null), cam(72, 19.2, 4.2, c.f.oddCam ?? c.f.cam, c.light, c.pro ? c.neon : null),
      c.detail ? serving(22.4, [[48.4, 7]], c) + [[31, 13.6], [65, 13.6]].map(([x, y]) => knuckle(x, y, 1.2, c)).join('') : '',
      cricketRiser(c),
      damper(40.6, 21.5, c, { r: 1.1, rod: 11.6 }), damper(55.4, 21.5, c, { r: 1.1, rod: 11.6 }),
      `<path d="M47 17 C44.2 23 45.6 28.4 48.6 28.4 C51.6 28.4 52.8 23 50.2 17" stroke="${c.pro ? '#1a1d24' : '#3a3125'}" stroke-width="0.9" fill="none"/>`,
    ].join(''),
    anchors: { reach: 2.6, top: [52, 8], riser: [37, 8, 59, 11.6], limbs: [[31, 13.6], [65, 13.6]], tail: [38.6, 11.6], swivel: [57.4, 11.6], face: [44.6, 10] },
  };
}

// Railwire: pro only. One sculpted shell tip to tip, coil rings that hold the draw, emitter tips, the string lit under tension.
const RW_SHELL = 'M10 17 C20 10 36 6.4 48 6.4 C60 6.4 76 10 86 17 L85 18.8 C75 12.4 60 9.8 53.2 10.2 L52.4 16.6 L43.6 16.6 L42.8 10.2 C36 9.8 21 12.4 11 18.8 Z';
const coils = (c, xs) => xs.map(([x, r, y]) => `<ellipse cx="${x}" cy="${y}" rx="0.7" ry="2.4" transform="rotate(${r} ${x} ${y})" stroke="${c.neon}" stroke-width="0.5" fill="none"/>`).join('');
function railwire(c) {
  const body = c.f.riser; const dark = shade(mix(body, '#000000', 0.5));
  return {
    body: [
      litString('M10.6 18.6 H85.4', c),
      `<path d="${RW_SHELL}" fill="${body}"/>`,
      `<path d="M10 17 C20 10 36 6.4 48 6.4 C60 6.4 76 10 86 17 L85.6 17.8 C75.4 11.2 60 7.4 48 7.4 C36 7.4 20.6 11.2 10.4 17.8 Z" fill="${lit(body, c.light, 0.45)}"/>`,
      `<path d="M44.2 10.4 L43.8 16.6 L52.2 16.6 L51.8 10.4 Z" fill="${dark}"/>`,
      c.detail ? riserDetail(c, [36, 6.8, 60, 9.6], [44.4, 13.4, 51.8, 16.4], { screws: [[41, 9], [55, 9], [20, 12.9], [76, 12.9]], groove: false }) : '',
      riserMarks(c, [36, 6.8, 60, 9.6], null),
      glow('M30 9.6 C38 7.8 44 7.6 48 7.6 C52 7.6 58 7.8 66 9.6', c.neon, 0.35),
      coils(c, [[29, -18, 9.5], [32.4, -14, 9.7], [35.8, -11, 9.9], [67, 18, 9.5], [63.6, 14, 9.7], [60.2, 11, 9.9]]),
      [0, 1, 2].map((i) => `<rect x="${45.4 + i * 1.8}" y="11.6" width="0.9" height="0.9" fill="${c.neon}" opacity="${0.5 + i * 0.25}"/>`).join(''),
      `<rect x="8.6" y="16.4" width="3" height="2.6" rx="0.6" fill="${dark}"/><rect x="84.4" y="16.4" width="3" height="2.6" rx="0.6" fill="${dark}"/><circle cx="10.1" cy="17.7" r="0.5" fill="${c.neon}"/><circle cx="85.9" cy="17.7" r="0.5" fill="${c.neon}"/>`,
      c.detail ? serving(18.6, [[48, 9]], c) : '',
      damper(23, 17.9, c, { r: 1.05, rod: 14.2 }), damper(73, 17.9, c, { r: 1.05, rod: 14.2 }),
    ].join(''),
    anchors: { top: [54, 6.6], riser: [38, 6.8, 58, 9.8], limbs: [[22, 12.4], [74, 12.4]], tail: [30, 11.6], swivel: [66, 11.6], face: [39.4, 8.6] },
  };
}

// Old Moon: a horn bow's shape with new insides. The limbs run out and down; the stiff ears hook back up and in (owner, round 2);
// hush dampers where the bone bridges were; on a pro bow a bend thread down each limb and a draw meter on the grip.
const OM_LIMB = 'M44 9.6 C34 9.8 22 11.8 12.8 16.8';
const OM_EAR = 'M12.8 16.8 Q9.6 11 18.4 6.2';
function oldmoon(c) {
  const body = c.f.limb; const grip = c.f.riser;
  return {
    body: [
      litString('M18.2 6.6 L13.6 17.8 L82.4 17.8 L77.8 6.6', c),
      curve(OM_LIMB, 2.3, body, c.light), curve(mirror(OM_LIMB), 2.3, body, c.light),
      curve(OM_EAR, 1.5, body, c.light), curve(mirror(OM_EAR), 1.5, body, c.light),
      c.pro ? [OM_LIMB, mirror(OM_LIMB)].map((d) => `<path d="${d}" stroke="${c.neon}" stroke-width="0.3" fill="none" stroke-dasharray="0 7 19 99"/>`).join('') : '',
      ...[[18.4, 6.2], [77.6, 6.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.8" fill="${c.pro ? '#2a2f37' : '#9aa1ab'}"/>` + (c.pro ? `<circle cx="${x}" cy="${y}" r="0.3" fill="${c.neon}"/>` : '')),
      c.detail ? [OM_LIMB, mirror(OM_LIMB)].map((d) => laminate(d, 2.3, body, c)).join('') + serving(17.8, [[48, 9]], c) : '',
      damper(13.6, 17.6, c), damper(82.4, 17.6, c),
      poly([[42, 7.8], [54, 7.8], [54.6, 11.6], [48, 12.8], [41.4, 11.6]], grip), `<rect x="42" y="7.8" width="12" height="0.8" fill="${lit(grip, c.light, 0.5)}"/>`,
      c.detail ? riserDetail(c, [42, 7.8, 54, 11.6], [42.6, 9.4, 53.4, 11.4], { groove: false }) : '',
      riserMarks(c, [42, 7.8, 54, 11.6], [42.6, 8.6, 53.6, 11.6]),
      c.pro ? [0, 1, 2].map((i) => `<rect x="53.6" y="${n(8.8 + i * 0.9)}" width="0.6" height="0.6" fill="${c.neon}" opacity="${0.45 + i * 0.25}"/>`).join('') : '',
      ...[[37.6, 10.2, -8], [58.4, 10.2, 8]].map(([x, y, r]) => `<rect x="${x - 1.3}" y="${y - 1.5}" width="2.6" height="3" transform="rotate(${r} ${x} ${y})" fill="#a07c44"/><rect x="${x - 1.3}" y="${y - 1.5}" width="2.6" height="0.7" transform="rotate(${r} ${x} ${y})" fill="${lit('#a07c44', c.light, 0.5)}"/>`),
    ].join(''),
    anchors: { top: [50, 7.8], riser: [41.4, 7.8, 54.6, 11.6], limbs: [[28, 11.4], [68, 11.4]], tail: [36, 11.2], swivel: [60, 11.2], face: [29, 11.8] },
  };
}

const FRAMES = { jackknife, kingfisher, cricket, railwire, oldmoon };

/** The drawing context for a look: its finish, whether it is pro (a non-street finish), the light and the glow colour. */
function ctxOf({ light, neon: carrierNeon, look, detail = true }) {
  const plain = BOW_FINISHES[look.finish] ?? BOW_FINISHES.alloy;
  const f = detail ? liftAll(plain) : plain;
  return { f, detail, telescope: plain.limb === '#2b3038' ? '#7c838d' : f.limb, pro: !f.street, light, neon: GLOW_COLOURS[look.glow] ?? carrierNeon, lit: (col, t = 0.45) => mix(col, light, t), shade };
}

/** A folding bow, open, in the 96×32 frame. look: { frame, finish, mod?, charm?, glow? }. */
export function bowBuild({ light, neon, look, detail = true }) {
  const c = ctxOf({ light, neon, look, detail });
  const { body, anchors } = (FRAMES[look.frame] ?? jackknife)(c);
  return body + (look.mod ? bowMod(look.mod, anchors, c) : '') + (look.charm ? bowCharm(look.charm, anchors, c) : '');
}

// --- folded, in the 64×64 square (the bag's one cell) ---------------------------------------------------------------------------
const FOLDED = {
  // The limbs swing up over the riser and the cams meet above the grip; a strap at each knuckle, the string slack below.
  jackknife: (c) => `<g transform="translate(32 32) scale(1.3) translate(-48 -16)">${[
    litString('M47 18.2 Q50 31 52.8 18.2', c),
    jackknifeRiser(c),
    bar(28, 6, 45, 2.6, 0.85, 0.7, c.f.limb, c.light), bar(68, 6, 51, 2.6, 0.85, 0.7, c.f.limb, c.light),
    c.f.channels ? glow('M30 5 L44 2.2', c.neon, 0.4) + glow('M66 5 L52 2.2', c.neon, 0.4) : '',
    cam(45.4, 2.4, 3, c.f.cam, c.light, c.pro ? c.neon : null), cam(50.6, 2.4, 3, c.f.oddCam ?? c.f.cam, c.light, c.pro ? c.neon : null),
    ...[27, 69].map((x) => `<circle cx="${x}" cy="8" r="2.3" fill="${c.pro ? '#2b3038' : '#454c57'}"/><circle cx="${x}" cy="8" r="0.9" fill="${lit('#454c57', c.light, 0.6)}"/>` + (c.detail ? knuckle(x, 8, 2.3, c) : '')),
    strap(33.4, 2.4, 9.6, c.pro ? '#1a1d24' : '#3a3125', c.light, c.detail), strap(60, 2.4, 9.6, c.pro ? '#1a1d24' : '#3a3125', c.light, c.detail),
  ].join('')}</g>`,
  // The limbs come off at two bolts and strap along the riser; the string coiled.
  kingfisher: (c) => `<g transform="translate(32 32) scale(1.05) translate(-44 -7.5)">${[
    curve('M16 4.6 C30 3 50 3 66 5.6', 1.7, c.f.limb, c.light), curve('M18 1.4 C34 -0.4 54 0 70 2.8', 1.7, c.f.limb, c.light),
    c.f.channels ? glow('M22 3.6 C34 2.6 46 2.8 58 4', c.neon, 0.3) : '',
    c.detail ? laminate('M16 4.6 C30 3 50 3 66 5.6', 1.7, c.f.limb, c) + laminate('M18 1.4 C34 -0.4 54 0 70 2.8', 1.7, c.f.limb, c) + screw(18.6, 4.4, 0.45, '#9aa3b0', c) + screw(20.6, 1.2, 0.45, '#9aa3b0', c) : '',
    kingfisherRiser(c),
    litString('M67.4 12 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0', c) + litString('M68.2 12 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0', c),
    strap(39, -0.6, 11, c.pro ? '#1a1d24' : '#3a3125', c.light, c.detail), strap(55, -0.6, 11, c.pro ? '#1a1d24' : '#3a3125', c.light, c.detail),
  ].join('')}</g>`,
  // The limbs telescope in and the cams fold against the riser; the string slack under them.
  cricket: (c) => `<g transform="translate(32 32) scale(2) translate(-48 -16)">${[
    litString('M41.4 16.2 Q48 22.6 54.6 16.2', c),
    cam(43.6, 13.2, 3.8, c.f.cam, c.light, c.pro ? c.neon : null), cam(52.4, 13.2, 3.8, c.f.oddCam ?? c.f.cam, c.light, c.pro ? c.neon : null),
    bar(37.6, 10.4, 41, 12.6, 1.2, 1.1, c.pro ? '#3a3f47' : '#2b3038', c.light), bar(58.4, 10.4, 55, 12.6, 1.2, 1.1, c.pro ? '#3a3f47' : '#2b3038', c.light),
    cricketRiser(c),
    `<path d="M47 17 C45 21 46 23.4 48.6 23.4 C51.2 23.4 52 21 50.2 17" stroke="${c.pro ? '#1a1d24' : '#3a3125'}" stroke-width="0.6" fill="none"/>`,
  ].join('')}</g>`,
  // The limbs slide into the shell along their rails; what is left is the grip and a lit bar.
  railwire: (c) => {
    const body = c.f.riser;
    return `<g transform="translate(32 32) scale(1.3) translate(-48 -11.5)"><path d="M26 10.6 C34 7.2 42 6.4 48 6.4 C54 6.4 62 7.2 70 10.6 L69 12.2 C62 9.8 56 9.8 53.2 10.2 L52.4 16.6 L43.6 16.6 L42.8 10.2 C40 9.8 34 9.8 27 12.2 Z" fill="${body}"/>`
      + `<path d="M26 10.6 C34 7.2 42 6.4 48 6.4 C54 6.4 62 7.2 70 10.6 L69.6 11.4 C62 8.2 54 7.4 48 7.4 C42 7.4 34 8.2 26.4 11.4 Z" fill="${lit(body, c.light, 0.45)}"/>`
      + `<path d="M44.2 10.4 L43.8 16.6 L52.2 16.6 L51.8 10.4 Z" fill="${shade(mix(body, '#000000', 0.5))}"/>`
      + (c.detail ? riserDetail(c, [36, 6.8, 60, 9.6], [44.4, 13.4, 51.8, 16.4], { screws: [[41, 9.2], [55, 9.2]], groove: false }) + seam(30.4, 9.2, 30.9, 11, body, c) + seam(65.6, 9.2, 65.1, 11, body, c) + [27.4, 67.2].map((x) => `<rect x="${x}" y="10.3" width="1.4" height="1.3" fill="${lift(shade(body))}"/><rect x="${x}" y="10.3" width="1.4" height="0.3" fill="${lit(body, c.light, 0.6)}"/>`).join('') : '')
      + glow('M32 9.2 C40 7.6 44 7.6 48 7.6 C52 7.6 56 7.6 64 9.2', c.neon, 0.35)
      + coils(c, [[33, -16, 9.6], [36, -12, 9.6], [63, 16, 9.6], [60, 12, 9.6]])
      + [0, 1, 2].map((i) => `<rect x="${45.4 + i * 1.8}" y="11.6" width="0.9" height="0.9" fill="${c.neon}" opacity="${0.5 + i * 0.25}"/>`).join('') + '</g>';
  },
  // Three pieces in a silk bow bag, its cord tied; the hooked ears at the open end, the string coiled by the cord.
  oldmoon: (c) => {
    const silk = c.pro ? (c.f.trim ? '#a8261e' : c.f.riser) : '#4b4f3b';
    return '<g transform="translate(32 32) scale(1.1) translate(-34 -30)">' + [
      curve('M48 26.4 Q55 25 56.6 18.4', 1.4, c.f.limb, c.light), curve('M49 28.6 Q57.4 28 60 22.2', 1.4, c.f.limb, c.light),
      ...[[56.6, 18.4], [60, 22.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.7" fill="${c.pro ? '#2a2f37' : '#9aa1ab'}"/>`),
      poly([[8, 27], [48, 24.6], [51, 26.6], [51, 33.4], [48, 35.4], [8, 33]], silk),
      poly([[8, 27], [48, 24.6], [51, 26.6], [50, 27.4], [47.6, 25.8], [8, 28]], lit(silk, c.light, 0.5)),
      poly([[8, 32], [48, 34.4], [51, 33.4], [51, 34], [48, 35.4], [8, 33]], shade(silk)),
      c.pro ? `<path d="M14 30 q2 -2.4 4 0 q2 2.2 4 0 M30 29.4 q2 -2.4 4 0 q2 2.2 4 0" stroke="#d9a441" stroke-width="0.5" fill="none"/>` : `<rect x="22" y="27.4" width="5" height="5" fill="#e9d27c" opacity="0.9"/><path d="M23.4 28.4 V31.4 M25.4 28.6 L24.6 31" stroke="#b3261e" stroke-width="0.5"/>`,
      // The bag: a seam, stitches, folds gathered at the cord, a worked toe; the horn's laminations and the cord's twist.
      c.detail ? laminate('M48 26.4 Q55 25 56.6 18.4', 1.4, c.f.limb, c) + laminate('M49 28.6 Q57.4 28 60 22.2', 1.4, c.f.limb, c)
        + `<path d="M9 31 L40.6 32.6" stroke="${shade(silk)}" stroke-width="0.35" fill="none"/><path d="M9 31.4 L40.6 33" stroke="${lit(silk, c.light, 0.4)}" stroke-width="0.25" stroke-dasharray="0.9 0.7" fill="none"/>`
        + `<path d="M38 26 L41.6 27.6 M37.4 28.4 L41.6 29 M37.8 32.6 L41.6 31.2 M42.6 27.4 L46.4 26.2 M42.6 29.4 L47.4 29.4 M42.6 31.4 L46.6 33" stroke="${shade(silk)}" stroke-width="0.4" fill="none"/><path d="M8 27 L11 26.8 L11 33.2 L8 33 Z" fill="${shade(silk)}"/><path d="M10.6 26.9 V33.1" stroke="#d9a441" stroke-width="0.4"/>` : '',
      `<path d="M42 25.2 V34.8" stroke="#d9a441" stroke-width="0.9"/><path d="M42 34.6 Q40 39 41 42 M42 34.6 Q44 39 43.4 41.6" stroke="#d9a441" stroke-width="0.6" fill="none"/>` + (c.detail ? '<path d="M42 25.4 V34.6 M42 34.8 Q40 39 41 42 M42 34.8 Q44 39 43.4 41.6" stroke="#7a5316" stroke-width="0.5" stroke-dasharray="0.3 0.7" fill="none"/><circle cx="42" cy="34.8" r="0.9" fill="#d9a441"/><circle cx="42.2" cy="34.6" r="0.4" fill="#ffe3a0"/>' : ''),
      litString('M34 38.6 a2.6 1.6 0 1 0 5.2 0 a2.6 1.6 0 1 0 -5.2 0', c),
    ].join('') + '</g>';
  },
};

/** A folding bow, folded, in the 64×64 square: what it looks like in the bag. */
export function bowFolded({ light, neon, look, detail = true }) {
  const c = ctxOf({ light, neon, look, detail });
  return (FOLDED[look.frame] ?? FOLDED.jackknife)(c);
}
