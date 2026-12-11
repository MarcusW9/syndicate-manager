// Mockup (2026-12-09; owner: "yes build the option 1 mockup"): a person in profile for the side view, drawn from the same face
// data as their portrait (ui/art.js faceOf, lightOf), so nobody needs a face token on a body. Option 1 of the side-view options:
// generated SVG, a rig of jointed parts animated in the page by PF_RIG below. Mockup only; nothing here is in the game.
//
// The figure faces right, its origin between the feet, about 188 units tall (a storey of the side view is 340). Flat colour,
// hard light and shadow planes, no outlines (ART.md). One rule for light: the city light falls from the right of the world,
// so a part carries a rim and a shadow for each way it can face: .rf/.sb show facing right, .rb/.sf facing left.
// What it is drawn from: skin, hair style and colour, split dye, hat, mask, glasses or visor, chrome, facial hair, earring and
// monk robes (faceOf), the city light (lightOf), and one new pick, the clothes, from a seed of its own (`id|name|outfit`), so
// nothing the portrait picks ever moves.

import { faceOf, lightOf, mix, hash, gearArt } from '../../../src/ui/art.js';

const SHADOW = '#1b2340';
const JACKETS = ['#7a2a30', '#4b5233', '#1d6070', '#a07a2a', '#3a4a6a', '#55345a', '#8a4a2a', '#5a5f68', '#34506e', '#2e5a48'];
const KINDS = ['bomber', 'bomber', 'hoodie', 'coat', 'vest', 'track'];
const PANTS = ['#2a2f38', '#1f2229', '#33362a', '#2b2a33', '#3a3530'];
const ROBES = { grey: '#6b6f78', ochre: '#5e4630', cyber: '#22252d', shaolin: '#c8681c' };

// Body shapes to compare (2026-12-10; owner: "how a more artistic approach in body shape like the fallout shelter look like or
// chibi like this"): the same parts and rig, other proportions. real: about 1 head in 5.6; stocky: a big head (about 1 in 3.4),
// thick limbs, big hands and feet; chibi: half the height is head, short stubby limbs, big eyes, a small round nose.
export const BUILDS = {
  real: { head: 1, leg: 1, limbW: 1, torsoH: 1, torsoW: 1, arm: 1, hand: 1, shoe: 1, eye: 1, all: 1, neck: 0, round: false, weapon: 1 },
  stocky: { head: 1.5, leg: 0.74, limbW: 1.45, torsoH: 0.82, torsoW: 1.32, arm: 0.84, hand: 1.6, shoe: 1.35, eye: 1.3, all: 1.08, neck: 4, round: false, weapon: 0.92 },
  chibi: { head: 2.1, leg: 0.5, limbW: 1.35, torsoH: 0.6, torsoW: 1.18, arm: 0.64, hand: 1.5, shoe: 1.3, eye: 1.8, all: 1.14, neck: 7, round: true, weapon: 0.8 },
  // H (2026-12-10; owner: "Can I see the chibi prototypes with a bit more cooler look"): a taller chibi, the head a little
  // smaller and the legs longer, so it reads less like a toddler and more like a street kid with attitude
  sd: { head: 1.8, leg: 0.6, limbW: 1.25, torsoH: 0.68, torsoW: 1.12, arm: 0.72, hand: 1.35, shoe: 1.3, eye: 1.45, all: 1.12, neck: 6, round: true, weapon: 0.84 },
};
/** Where a build puts things, in the figure's own units before its overall scale: hip height, the neck's top, the head's middle. */
export function buildGeo(build = 'real') {
  const B = BUILDS[build];
  const hipH = 84 * B.leg + 7.4 * B.shoe;
  const neck = [2 * B.torsoW, -hipH - 58 * B.torsoH + B.neck];
  const headC = [neck[0] - B.head, neck[1] - 18 * B.head];
  const top = (neck[1] - 38 * B.head) * B.all; // the crown, world units
  return { B, hipH, neck, headC, top };
}

// Armour (2026-12-10; owner: "show how these might look with cooler armour since thats what theyll look like most of the time"):
// street plate over their own jacket, so the jacket's colour still says who it is. The finish is a pick of its own
// (`id|name|kit`); the trim is their city light, as on the game's vest.
const FINISHES = ['#3b414b', '#4b5139', '#23272e', '#bfc3ca', '#857559', '#34414f'];
export const finishOf = (op) => FINISHES[hash(`${op.id}|${op.name}|kit`) % FINISHES.length];
/** The inside of a gear drawing (ui/art.js gearArt), without its <svg> wrapper, to place in a figure. */
const inner = (svg) => svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
/** Two-link reach: the shoulder and elbow angles (forward from hanging, bend forward) that put a hand at t. */
function reach(sh, t, a, b) {
  const dx = t[0] - sh[0], dy = t[1] - sh[1];
  const d = Math.min(a + b - 0.1, Math.max(Math.abs(a - b) + 0.1, Math.hypot(dx, dy)));
  const phi = Math.atan2(dx, dy) * 180 / Math.PI;
  const al = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180 / Math.PI;
  const be = 180 - Math.acos((a * a + b * b - d * d) / (2 * a * b)) * 180 / Math.PI;
  return [phi - al, be];
}

/** The clothes: a pick of their own, seeded apart from the face. */
export function outfitOf(op) {
  let h = hash(`${op.id}|${op.name}|outfit`);
  const next = (n) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h >>> 0) % n; };
  return { jacket: JACKETS[next(JACKETS.length)], kind: KINDS[next(KINDS.length)], pants: PANTS[next(PANTS.length)], sneakers: next(4) === 0 };
}

const n = (v) => +v.toFixed(2);
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const rim = (cls, d, col, w = 1.6, extra = '') => `<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${extra ? ' ' + extra : ''}/>`;

// ---- hair in profile, in head units (the neck's top is 0,0; the crown about -37; the face's front about x 14)
const CAP = 'M12.8 -26.5C13.5 -33 7 -37.5 0 -37.5C-9 -37.5 -17.5 -31 -17 -21C-16.8 -15 -15 -10.5 -12.5 -8L-8.5 -12C-9.5 -18 -6 -23 -1 -25C3 -26.5 8 -27 12.8 -26.5Z';
const TIGHT = 'M12.6 -26.8C13 -32 7 -35.8 0 -35.8C-8 -35.8 -16 -30 -15.8 -21C-15.6 -16 -14 -12 -12 -9.5L-8.5 -12.5C-9.5 -18 -6 -23 -1 -25C3 -26.5 8 -27.2 12.6 -26.8Z';
const RIM_FRONT = 'M12.8 -26.5C13.5 -33 7 -37.5 0 -37.5';
const RIM_BACK = 'M-17 -21C-17.5 -31 -9 -37.5 0 -37.5';

function hairOf(f, c, id) {
  const H = c.hair, D = mix(c.hair, '#000', 0.35);
  let back = '', top = '', lit = true, outlineTop = CAP;
  const strands = (glow) => [0, 1, 2, 3, 4, 5].map((k) => {
    const x0 = -15 + k * 1.9, y0 = -26 + k * 1.2, x1 = -17 + k * 2.3, y1 = 6 + k * 1.6;
    return `<path d="M${n(x0)} ${n(y0)}C${n(x0 - 3)} ${n(y0 + 14)} ${n(x1 - 2)} ${n(y1 - 10)} ${n(x1)} ${n(y1)}" stroke="${k % 2 ? D : H}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`
      + (glow ? `<path d="M${n(x0)} ${n(y0 + 8)}C${n(x0 - 3)} ${n(y0 + 16)} ${n(x1 - 2)} ${n(y1 - 10)} ${n(x1)} ${n(y1)}" stroke="${f.chromeColor}" stroke-width=".7" fill="none" opacity=".8"/><circle cx="${n(x1)}" cy="${n(y1 + 1)}" r="1" fill="${f.chromeColor}"/>` : '');
  }).join('');
  switch (f.hair) {
    case 'bald': return { back: '', top: rim('rf', 'M-2 -35.4C4 -36 9 -33 11 -29', c.lit, 1.1, 'opacity=".8"') + rim('rb', 'M-14 -28C-11 -33 -6 -35.4 -2 -35.4', c.lit, 1.1, 'opacity=".8"') };
    case 'buzz': top = P(TIGHT, H, 'opacity=".78"'); outlineTop = TIGHT; lit = false; break;
    case 'crop': top = P(CAP, H) + P('M12.8 -26.5L15 -25.2L13.4 -29.6Z', H); break;
    case 'slick': top = P(CAP, H) + P('M-12.5 -8L-15.5 -6.5L-15 -11Z', H) + `<path d="M10 -31C4 -35 -6 -35.5 -12 -29" stroke="${c.hairLit}" stroke-width="1" fill="none" opacity=".7"/>`; break;
    case 'undercut':
      top = P(TIGHT, H, 'opacity=".32"') + P('M13.4 -27C15 -37 6 -41 -2 -40.5C-10 -40 -15.5 -35 -14.5 -28.5L-6 -27.6C-2 -28.6 6 -29 13.4 -27Z', H); outlineTop = null; break;
    case 'bob':
      back = P('M-12 -31C-19.5 -26 -19.5 -11 -17 -4.5L-5 -4.5C-5.5 -9 -7.5 -15 -7.5 -21Z', H);
      top = P(CAP, H) + P('M13 -26.8C15 -24.5 14.2 -22.6 12.2 -22.4L5 -25.5Z', H) + P('M-8.5 -25C-5.5 -19 -4.5 -12 -4.5 -5.5L-9 -5.5C-9.5 -12 -10 -19 -11 -24Z', D); break;
    case 'long':
      back = P('M-13 -29C-21 -21 -20 -1 -17.5 17L-5.5 17C-7 6 -7.5 -6 -6.5 -15Z', H) + P('M-13 -29C-21 -21 -20 -1 -17.5 17L-14 17C-15.5 2 -16 -14 -11 -26Z', D);
      top = P(CAP, H); break;
    case 'bun':
      top = P(TIGHT, H) + `<circle cx="-12.5" cy="-32.5" r="6.6" fill="${H}"/><circle cx="-12.5" cy="-32.5" r="6.6" fill="${D}" clip-path="url(#${id}-lo)"/>`; outlineTop = TIGHT; break;
    case 'curls': {
      const blobs = [[-14.5, -24, 6.2], [-12.5, -32, 6.6], [-4, -36.5, 6.6], [5, -36, 6], [11, -31, 5], [-15.5, -15.5, 5], [-11.5, -10.5, 4.2]];
      top = P(CAP, H) + blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/>`).join('') + blobs.slice(0, 5).map(([x, y, r]) => `<circle cx="${n(x + r * 0.3)}" cy="${n(y - r * 0.35)}" r="${n(r * 0.35)}" fill="${c.hairLit}" opacity=".35"/>`).join('');
      outlineTop = null; lit = false; break;
    }
    case 'locs': back = strands(false); top = P(CAP, H); break;
    case 'fiber': back = strands(true); top = P(CAP, H); break;
    default: top = P(CAP, H);
  }
  if (f.splitDye && outlineTop) top += `<path d="${outlineTop}" fill="${f.splitDye}" clip-path="url(#${id}-bk)"/>`;
  if (lit) top += rim('rf', RIM_FRONT, c.hairLit, 1.5) + rim('rb', RIM_BACK, c.hairLit, 1.5);
  return { back, top };
}

function hatOf(f, c) {
  if (!f.headwear) return '';
  const k = f.headwear;
  const base = { jingasa: '#5b636e', neonhat: '#1c2028', douli: '#a8844c' }[k];
  const [w, apex, brim] = k === 'douli' ? [28, -48, -29.5] : [25, -44, -31];
  let s = P(`M${-w} ${brim}L0 ${apex}L${w} ${brim}Q0 ${brim + 3.2} ${-w} ${brim}Z`, base);
  s += P(`M${-w} ${brim}Q0 ${brim + 3.2} ${w} ${brim}L${w - 1} ${brim + 1.6}Q0 ${brim + 4.8} ${-w + 1} ${brim + 1.6}Z`, mix(base, '#000', 0.45));
  s += P(`M0 ${apex}L${w} ${brim}Q${w / 2} ${brim + 1.8} 0 ${brim + 2.6}Z`, mix(base, c.light, 0.3), 'class="rf"');
  s += P(`M0 ${apex}L${-w} ${brim}Q${-w / 2} ${brim + 1.8} 0 ${brim + 2.6}Z`, mix(base, c.light, 0.3), 'class="rb"');
  if (k === 'douli') s += [0.35, 0.6, 0.85].map((t) => `<path d="M${n(-w * t)} ${n(apex + (brim - apex) * t)}Q0 ${n(apex + (brim - apex) * t + 2 * t)} ${n(w * t)} ${n(apex + (brim - apex) * t)}" stroke="${mix(base, '#000', 0.35)}" stroke-width=".7" fill="none"/>`).join('');
  if (k === 'neonhat') s += `<path d="M${-w + 2} ${brim + 0.6}Q0 ${brim + 3.4} ${w - 2} ${brim + 0.6}" stroke="${c.light}" stroke-width="1.2" fill="none"/>`;
  // the brim's shadow across the eyes
  s += P('M3 -29L17 -27L16.5 -22.5L3 -24Z', '#000', 'opacity=".28"');
  return s;
}

// The face and its gear. Eyes: open, tired (heavy lid) or shut.
function faceOfProfile(f, c, eyes, B = BUILDS.real, cool = false) {
  let s = '';
  const es = cool ? 1 + (B.eye - 1) * 0.7 : B.eye;
  const big = (inner) => (es === 1 ? inner : `<g transform="translate(10.5 -20) scale(${n(es)}) translate(-10.5 20)">${inner}</g>`);
  // ear
  s += `<ellipse cx="-2.5" cy="-17" rx="3.1" ry="4.4" fill="${c.skin}"/><path d="M-3.6 -19.5C-1.6 -20 -0.6 -17 -2 -14.6" stroke="${c.shade}" stroke-width="1" fill="none"/>`;
  if (f.earring) s += '<circle cx="-2.6" cy="-12.1" r="1" fill="#f2b544"/>';
  // brow, eye, nostril, mouth
  // cool (H): a straight brow set low and angled down to the nose, not the arched one
  const bs = 1 + (B.eye - 1) * 0.5, brow = cool ? `<path d="M7.4 -24.6L13.6 -23" stroke="${c.brow}" stroke-width="1.25" fill="none" stroke-linecap="round"/>` : `<path d="M7.8 -23.7Q10.5 -24.8 13.3 -23.4" stroke="${c.brow}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  s += B.eye === 1 ? brow : `<g transform="translate(10.5 ${n(-20 - 1.6 * (B.eye - bs))}) scale(${n(bs)}) translate(-10.5 20)">${brow}</g>`;
  let e = '';
  if (f.chrome === 'cybereye' || f.chrome === 'half') e += `<circle cx="10.6" cy="-20" r="1.5" fill="${f.chromeColor}"/><circle cx="10.6" cy="-20" r="3" fill="${f.chromeColor}" opacity=".25"/>`;
  else if (eyes === 'shut') e += `<path d="M8.6 -19.8Q10.4 -18.6 12.1 -19.8" stroke="#120d0b" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  // cool (H): a narrow almond eye, the top lid flat and heavy, a catchlight in their own city light
  else if (cool) e += `<path d="M8.7 -20.3L12.5 -21.1Q12.6 -20.1 11.7 -19.7Q10 -19.6 8.7 -20.3Z" fill="#120d0b"/><path d="M8.4 -20.5L12.8 -21.4" stroke="${c.brow}" stroke-width=".5" stroke-linecap="round"/>${eyes === 'tired' ? '' : `<rect x="11.1" y="-20.75" width=".7" height=".7" fill="${c.light}"/>`}`;
  else e += `<path d="M8.6 -20Q10.4 -21.6 12.1 -20.2Q10.4 -19 8.6 -20Z" fill="#120d0b"/>${eyes === 'tired' ? `<path d="M8.4 -20.4Q10.4 -21.9 12.3 -20.4L12.3 -21.4Q10.4 -22.6 8.4 -21.3Z" fill="${c.shade}"/>` : '<circle cx="11.1" cy="-20.5" r=".5" fill="#fff"/>'}`;
  s += big(e);
  s += B.round ? '' : `<path d="M15.6 -15.2L14.6 -14.8" stroke="${c.lip}" stroke-width=".8"/><path d="M12.4 -10.9L14.4 -11.1" stroke="${c.lip}" stroke-width="1" stroke-linecap="round"/>`;
  if (B.round) s += cool ? `<path d="M11.6 -10.2L14.3 -10.6" stroke="${c.lip}" stroke-width="1" fill="none" stroke-linecap="round"/>` : `<path d="M11.8 -10.4Q13 -9.6 14.2 -10.6" stroke="${c.lip}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  // chrome
  if (f.chrome === 'port') s += `<circle cx="${n(3.5 - 3.2 * (B.eye - 1))}" cy="${n(-21.5 - 2 * (B.eye - 1))}" r="1.1" fill="${f.chromeColor}"/>`;
  if (f.chrome === 'circuit') s += `<path d="${{ jaw: 'M1 -7.5L4.5 -7.5L5.5 -9.5', temple: 'M1 -24.5L5 -24.5L6 -22.5', nose: 'M14.8 -19.5L16.4 -16.6' }[f.circuit]}" stroke="${f.chromeColor}" stroke-width=".45" fill="none" opacity=".7"/>`;
  if (f.chrome === 'seam') s += `<path d="M6 -27L7.2 -15L5.4 -6" stroke="${mix(c.skin, '#000', 0.35)}" stroke-width=".6" fill="none"/>`;
  if (f.chrome === 'half') s = P('M7 -29C10 -29 13.5 -28 14 -24L14.5 -21L18.5 -15.5L14.5 -14L15 -11.5L13.5 -10.5L14 -8C13 -4.5 9 -3.5 7 -3.5Z', '#8a929e') + s + `<circle cx="10.6" cy="-20" r="1.5" fill="${f.chromeColor}"/>`;
  // facial hair
  const fh = { beard: P('M14.2 -9C14 -5 11 -2.2 6 -2.6C2 -3 -1 -6 -1.6 -10.5L2 -12.5C5 -8.4 9 -8.8 12.2 -11Z', c.hair),
    goatee: P('M12.6 -8.2C13.8 -6 13.2 -3.4 11 -3.1L10 -7.6Z', c.hair),
    pencil: `<path d="M13 -12.7L16.8 -13.3" stroke="${c.hair}" stroke-width=".8"/>`,
    droop: `<path d="M12.4 -12.7C15 -13.6 16.6 -13 16.4 -11L15.8 -7.2" stroke="${c.hair}" stroke-width="1.15" fill="none" stroke-linecap="round"/>`,
    soul: `<path d="M13.1 -9.6L13.9 -8.2" stroke="${c.hair}" stroke-width="1.1"/>` }[f.facialHair];
  if (fh) s += fh;
  // glasses, visor, masks
  if (f.glasses) s += `<rect x="8.8" y="-22.4" width="5.4" height="3.9" rx="1" fill="${c.light}" fill-opacity=".18" stroke="#0d0f13" stroke-width=".9"/><path d="M8.8 -20.6L-1 -19.4" stroke="#0d0f13" stroke-width=".8"/>`;
  if (f.visor) s += P('M-3 -22.4L16 -23L16.6 -18.2L-3 -18.8Z', c.light, 'opacity=".9"') + P('M-3 -22.4L16 -23L16.2 -21.6L-3 -21.2Z', '#fff', 'opacity=".5"');
  const mask = { respirator: `<path d="M3 -12L11 -13" stroke="#20242b" stroke-width="1.2"/><rect x="10.8" y="-15.4" width="7.6" height="9.4" rx="2" fill="#3a3f48"/><circle cx="18.6" cy="-10.6" r="3.3" fill="#2a2e35"/><circle cx="18.6" cy="-10.6" r="1.5" fill="#5a606a"/>`,
    jawplate: P('M15.2 -13L15.2 -6.4C12 -3.4 6 -2.8 1 -3.8L-0.8 -10L6 -12.4Z', '#7a838f') + P('M15.2 -13L15.2 -6.4L13.6 -5.2L13.6 -12.2Z', '#a9b2bd', 'class="rf"') + '<circle cx="4" cy="-8" r=".7" fill="#4a515b"/><circle cx="10" cy="-7.6" r=".7" fill="#4a515b"/>',
    grille: P('M10.8 -15.8L16.8 -16L17.2 -6.8C14 -4 9 -3.6 6.5 -4.4Z', '#4a515b') + [-14, -12, -10, -8].map((y) => `<path d="M10.5 ${y}L16.8 ${y}" stroke="#1a1d22" stroke-width=".7"/>`).join(''),
    goggles: P('M-17.4 -23.4L12 -22.6L12 -18.8L-17.4 -19.6Z', '#1f2329') + `<rect x="9.6" y="-24.4" width="6.8" height="6.4" rx="1.6" fill="#2a2e35"/><rect x="11.4" y="-23.4" width="4.8" height="4.4" rx="1.2" fill="${f.chromeColor}" opacity=".85"/>`,
    faceplate: P('M9 -30.5C16.5 -28 18.6 -19 17.8 -12C17.2 -7 14.4 -4.2 9.6 -3.4L6.8 -30.5Z', '#2b3038') + `<path d="M11.6 -21.4L17.6 -21.2" stroke="${f.chromeColor}" stroke-width="1.4"/>` }[f.mask];
  if (mask) s += mask;
  return s;
}

/** The profile figure: an <svg> string with a rig the page animates (PF_RIG). `id` must be unique in the page. */
export function figure(op, { id, hurt = false, tired = false, blanket = '#55407a', label = '', build = 'real', kit = 'street', weapon = null, style = 'cute' } = {}) {
  const { B, hipH, neck, headC } = buildGeo(build);
  const f = faceOf(op);
  const light = lightOf(op);
  const o = outfitOf(op);
  const skin = f.skin;
  const c = {
    light, skin, shade: mix(skin, SHADOW, 0.42), mid: mix(skin, SHADOW, 0.2), lit: mix(skin, light, 0.38), lip: mix(skin, '#2a1210', 0.5),
    hair: f.hairColor, hairLit: mix(f.hairColor, light, 0.5), brow: mix(f.hairColor, '#0d0a09', 0.45),
  };
  const robe = f.monk ? ROBES[f.monk] : null;
  const jk = robe ?? o.jacket;
  const kind = robe ? 'robe' : o.kind;
  const sleeve = kind === 'vest' ? f.shirt : jk;
  const tone = (col) => ({ base: col, shade: mix(col, SHADOW, 0.42), lit: mix(col, light, 0.38), far: mix(col, SHADOW, 0.3) });
  const J = tone(jk), S = tone(sleeve), Pn = tone(o.pants), SK = tone(skin);
  const shoe = o.sneakers ? '#d9dce2' : '#15171c', sole = o.sneakers ? '#f4f5f7' : '#0b0d11';
  const arm0 = kit === 'armour';
  // cool (H): techwear over the same clothes (a high collar, neon piping in their light, cargo pockets, gloves, chunky boots)
  const cool = style === 'cool';
  const neon = (d, w = 1) => `<path d="${d}" stroke="${light}" stroke-width="${n(w * 3)}" opacity=".22" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${light}" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/>`;
  const A = tone(finishOf(op));
  const plateP = (d, far) => P(d, far ? A.far : A.base);

  // a leg: thigh from the hip, the shin and shoe from the knee. far = the one behind.
  const leg = (j, far) => {
    const p = far ? Pn.far : Pn.base, sh = far ? mix(Pn.shade, SHADOW, 0.3) : Pn.shade;
    const sk = far ? (o.sneakers ? mix(shoe, SHADOW, 0.35) : '#2a2e37') : shoe;
    const sc = `scale(${B.limbW} ${B.leg})`;
    return `<g data-j="${j}" data-at="${n((far ? -2 : 1.5) * B.torsoW)},${n(-hipH)}"><g transform="${sc}">
      ${P('M-8.5 -3Q0 -7 8.5 -3L7 45Q0 48.5 -6.5 45Z', p)}${P('M-8.5 -3Q-5 -5.4 -2.5 -5.6L-1.4 46.6Q-4.4 46.8 -6.5 45Z', sh, 'class="sb"')}${P('M8.5 -3Q5 -5.4 2.5 -5.6L1.4 46.6Q4.4 46.8 7 45Z', sh, 'class="sf"')}
      ${far ? '' : rim('rf', 'M8.3 0L6.9 43', Pn.lit) + rim('rb', 'M-8.3 0L-6.5 43', Pn.lit)}
      ${cool && !far ? P('M-2 13L7.8 13L7.3 27L-1.6 27Z', mix(p, '#000', 0.28)) + P('M-2 13L7.8 13L7.8 15.4L-2 15.4Z', mix(p, '#000', 0.45)) + `<path d="M-6.6 32L7.4 32" stroke="#14161b" stroke-width="2.2"/>` : ''}
      ${!far && weapon?.type === 'pistol' ? `<g class="pf-w-rest">${P('M-2 6L9.5 6L9 24L-1.5 24Z', '#1a1d22')}${P('M1 1L8 1L8.5 7L1.5 7Z', '#2a2e35')}<path d="M-1.6 10L9.2 10" stroke="#2c3038" stroke-width="2.4"/><path d="M8.6 7L8.4 22" stroke="${light}" stroke-width=".8" opacity=".8"/></g>` : ''}</g>
      <g data-j="${j}k" data-at="0,${n(44 * B.leg)}"><g transform="${sc}">
        ${P('M-6.6 -3L7 -3L5.6 40L-5 40Z', p)}${P('M-6.6 -3L-1.5 -3L-1 40L-5 40Z', sh, 'class="sb"')}${P('M7 -3L1.5 -3L1 40L5.6 40Z', sh, 'class="sf"')}
        ${far ? '' : rim('rf', 'M6.9 0L5.6 38', Pn.lit) + rim('rb', 'M-6.5 0L-5 38', Pn.lit)}
        ${arm0 ? plateP('M-7.6 -6Q0 -10.5 8.8 -5L8.4 7L-6.6 7Z', far) + plateP('M2.4 9L7.3 9L6.3 28L2 28Z', far) + (far ? '' : rim('rf', 'M8.8 -5L8.4 7M7.3 9L6.3 28', A.lit, 1.2) + `<path d="M-5 2.5L7 2.5" stroke="${light}" stroke-width=".9" opacity=".85"/>`) : ''}</g>
        <g transform="translate(0 ${n(40 * B.leg)}) scale(${B.shoe}) translate(0 -40)">
        ${arm0 || cool ? P('M-7.2 27L6.8 27L6.9 36.5C14.5 37.6 21.8 40 22.3 46.2L-7.8 46.2Z', o.sneakers && !arm0 ? (far ? mix(shoe, SHADOW, 0.35) : shoe) : far ? '#262a31' : '#1c1f25') + P('M-8 45L22.6 45L22.6 48.2L-8 48.2Z', '#0b0d11') + (far ? '' : `<path d="M-7.6 46.6L22.2 46.6" stroke="${light}" stroke-width=".9"/>` + (cool && !arm0 ? `<path d="M-6.6 30.5L6.6 30.5" stroke="${light}" stroke-width=".8" opacity=".8"/>` : '') + rim('rf', 'M6.9 28L6.9 36.5C14.5 37.6 21.8 40 22.3 45.6', mix('#1c1f25', light, 0.45), 1.2))
          : P('M-6.4 37.5L5.8 37.5C14 38.4 20.6 40.6 21.4 46.2L-7 46.2Q-7.6 41.4 -6.4 37.5Z', sk) + P('M-7.2 45L21.5 45L21.5 47.4L-7.2 47.4Z', sole) + (far ? '' : rim('rf', 'M6 37.8C14 38.6 20.4 40.8 21.2 45.6', mix(shoe, light, 0.45), 1.2))}</g>
      </g></g>`;
  };
  // an arm: from the shoulder, the forearm and hand from the elbow
  const arm = (j, far) => {
    const p = far ? S.far : S.base, sh = far ? mix(S.shade, SHADOW, 0.3) : S.shade, hand = arm0 || cool ? (far ? '#2a2e36' : '#1f2329') : far ? SK.far : skin;
    const wide = kind === 'robe' ? 2.4 : 0;
    const bare = kind === 'vest'; // a tee under the vest: the forearm is skin
    const fore = bare ? hand : p;
    const sc = `scale(${B.limbW} ${B.arm})`;
    return `<g data-j="${j}" data-at="${n((far ? -3 : 1) * B.torsoW)},${n(-hipH - 48 * B.torsoH)}"><g transform="${sc}">
      ${P('M-5.6 -4Q0 -8.4 5.6 -4L5 29Q0 32 -5 29Z', p)}${P('M-5.6 -4Q-3 -6.4 -1 -6.6L-0.6 30.6Q-3 30.8 -5 29Z', sh, 'class="sb"')}${P('M5.6 -4Q3 -6.4 1 -6.6L0.6 30.6Q3 30.8 5 29Z', sh, 'class="sf"')}
      ${bare ? P('M-5.4 6L5.2 6L5 12L-5.2 12Z', p) : ''}
      ${far ? '' : rim('rf', 'M5.5 -1L4.9 28', S.lit) + rim('rb', 'M-5.5 -1L-4.9 28', S.lit)}
      ${arm0 ? plateP('M-7.2 -7Q0 -12.5 7.6 -7L7.8 7Q0 10.5 -7.4 7Z', far) + `<path d="M-7.3 1.6Q0 4.6 7.7 1.6" stroke="${mix(A.base, '#000', 0.4)}" stroke-width="1" fill="none"/>` + (far ? '' : rim('rf', 'M7.6 -7L7.8 7', A.lit, 1.3) + rim('rb', 'M-7.2 -7L-7.4 7', A.lit, 1.3)) : ''}</g>
      <g data-j="${j}e" data-at="0,${n(28 * B.arm)}"><g transform="${sc}">
        ${P(`M-5 -2.4L5 -2.4L${n(4.2 + wide)} 20L${n(-4.2 - wide)} 20Z`, fore)}${far ? '' : rim('rf', `M5 -1L${n(4.2 + wide)} 19`, bare ? c.lit : S.lit, 1.3) + rim('rb', `M-5 -1L${n(-4.2 - wide)} 19`, bare ? c.lit : S.lit, 1.3)}
        ${bare ? '' : P('M-3.6 19L3.6 19L3.4 23.6L-3.4 23.6Z', hand)}
        ${cool && !far && !arm0 ? `<path d="M${n(-4.2 - wide)} 16.4L${n(4.2 + wide)} 16.4" stroke="${light}" stroke-width="1.1"/>` : ''}
        ${arm0 ? plateP('M-5.7 4L5.7 4L5.3 17L-5.3 17Z', far) + (far ? '' : `<circle cx="3" cy="10.5" r="1.1" fill="${light}"/>` + rim('rf', 'M5.7 4L5.3 17', A.lit, 1.1)) : ''}</g>
        <g transform="translate(0 ${n(22 * B.arm)}) scale(${B.hand}) translate(0 -22)"><ellipse cx=".6" cy="26.4" rx="4.1" ry="5" fill="${hand}"/>${far ? '' : `<path class="rf" d="M4.2 24Q4.9 27 3.6 30" stroke="${arm0 ? mix('#1f2329', light, 0.5) : c.lit}" stroke-width="1.1" fill="none"/>`}</g>
      </g></g>`;
  };
  // the torso, in root units (the hips at -92, the shoulders at -148)
  const hem = { bomber: -85, hoodie: -82, vest: -88, track: -86, coat: -46, robe: -30 }[kind];
  const flare = kind === 'coat' ? 3 : kind === 'robe' ? 6 : 0;
  const body = `M-11 -148C-15 -140 -15 -118 -13.4 -100L${-13.4 - flare} ${hem}L${13 + flare} ${hem}L13 -100C14 -112 17 -128 15 -140C13 -147 6 -151 0 -151C-5 -151 -9 -150 -11 -148Z`;
  let torso = P(body, J.base);
  torso += P(`M-11 -148C-15 -140 -15 -118 -13.4 -100L${-13.4 - flare} ${hem}L-2 ${hem}C-3 -110 -4 -135 -2 -150.6C-5 -151 -9 -150 -11 -148Z`, J.shade, 'class="sb"');
  torso += P(`M15 -140C17 -128 14 -112 13 -100L${13 + flare} ${hem}L3 ${hem}C3.6 -110 4.4 -135 3 -150.4C8 -150 13 -147 15 -140Z`, J.shade, 'class="sf"');
  torso += rim('rf', `M15 -140C17 -128 14 -112 13 -100L${13 + flare} ${hem + 1}`, J.lit, 1.7) + rim('rb', `M-11 -148C-15 -140 -15 -118 -13.4 -100L${-13.4 - flare} ${hem + 1}`, J.lit, 1.7);
  if (kind === 'bomber') torso += P('M-13.4 -91L13 -91L13 -85L-13.4 -85Z', mix(jk, '#000', 0.35)) + P('M-3 -151L6 -151L7 -146L-4 -146Z', mix(jk, '#000', 0.3));
  if (kind === 'hoodie') torso += P('M-11.5 -146C-19 -149 -17.5 -161 -8.5 -160.5L-3.5 -150Z', J.base) + P('M-11.5 -146C-19 -149 -17.5 -161 -8.5 -160.5L-8 -158C-14 -157.5 -15 -150 -9 -147.6Z', J.shade) + `<path d="M9 -138L10 -124M11 -138L12.2 -126" stroke="#d9dce2" stroke-width=".8" opacity=".8"/>` + P('M-6 -106L11 -106L11.8 -96L-5 -96Z', mix(jk, '#000', 0.22));
  if (kind === 'coat') torso += `<path d="M10 -148L12.6 -100L${13 + flare} ${hem}" stroke="${mix(jk, '#000', 0.4)}" stroke-width="1.2" fill="none"/>` + P('M2 -151L11 -149L8 -136Z', mix(jk, '#000', 0.25)) + P(`M-13.6 -94L13.2 -94L13.2 -91L-13.6 -91Z`, mix(jk, '#000', 0.4));
  if (kind === 'vest') torso += P('M2 -151L10 -150C9 -144 7 -140 4 -138Z', f.shirt) + `<circle cx="10" cy="-126" r=".9" fill="${mix(jk, '#000', 0.5)}"/><circle cx="10.6" cy="-114" r=".9" fill="${mix(jk, '#000', 0.5)}"/>`;
  if (kind === 'track') torso += `<path d="M-1 -150L-1.6 -86" stroke="#d9dce2" stroke-width="2" opacity=".75"/>` + P('M-3 -152L6 -152L6.6 -147L-3.4 -147Z', '#d9dce2', 'opacity=".75"');
  if (kind === 'robe') torso += P('M-13.6 -100L13.2 -100L13.4 -93L-13.8 -93Z', mix(jk, '#000', 0.4)) + P('M-3 -151L8 -151L13.6 -100L9 -100Z', mix(jk, '#000', 0.2)) + (f.monk === 'cyber' ? `<path d="M-3 -151L9 -100" stroke="${light}" stroke-width="1" opacity=".85"/>` : '');
  if (cool && !arm0) torso += neon(`M11.4 -144C12.6 -130 11 -112 10.6 -100L${n(10.6 + flare * 0.6)} ${hem - 1}`) + neon(`M${-13.2 - flare} ${hem - 2.5}L${n(12.8 + flare)} ${hem - 2.5}`, 0.9)
    + P('M-12.4 -132L-3 -126L-3 -122L-12.6 -128Z', '#14161b') + `<rect x="-7.6" y="-129" width="3" height="3" fill="${mix('#14161b', light, 0.5)}"/>`;
  // the head, from the neck's top (root 2,-150)
  const hair = hairOf(f, c, id);
  const HEAD = B.round && cool ? 'M-3 -2C-14 -4 -17 -14 -16 -22C-15 -32 -6 -35 1 -35C9 -35 14.5 -30 14.8 -22.5L15.4 -17.6L16.6 -15.8L15.2 -14.8L14.8 -9.2C14 -5.4 10.6 -3 6.4 -2.6C3 -2.4 1 -2 -3 -2Z'
    : B.round ? 'M-3 -2C-14 -4 -17 -14 -16 -22C-15 -32 -6 -35 1 -35C9 -35 14.5 -30 14.8 -22.5L15.4 -17.6L16.6 -15.8L15.2 -14.8C15 -10 13 -5 6 -3.5C3 -3.5 1 -2 -3 -2Z'
    : 'M-3 -2C-14 -4 -17 -14 -16 -22C-15 -32 -6 -35 1 -35C9 -35 14 -30 14 -24L14.5 -21L18.5 -15.5L14.5 -14L15 -11.5L13.5 -10.5L14 -8C13 -4.5 9 -3.5 6 -3.5C3 -3.5 1 -2 -3 -2Z';
  const FRONT_RIM = B.round && cool ? 'M14.8 -22.5L15.4 -17.6L16.6 -15.8M15.2 -14.8L14.8 -9.2C14 -5.4 10.6 -3 6.4 -2.6' : B.round ? 'M14.8 -22.5L15.4 -17.6L16.6 -15.8M15.2 -14.8C15 -10 13 -5 6 -3.5' : 'M14 -24L14.5 -21L18.5 -15.5M14.5 -14L15 -11.5M14 -8C13 -4.5 9 -3.5 6 -3.5';
  const eyes = (o2) => o2;
  const head = `<g data-j="head" data-at="${n(neck[0])},${n(neck[1])}"><g transform="scale(${B.head})">
    ${hair.back}
    ${P('M-4.4 6L4.2 6L4.6 -7L-3.6 -7Z', c.skin)}${P('M-4.4 6L-0.4 6L-0.4 -7L-3.6 -7Z', c.shade, 'class="sb"')}${P('M4.2 6L0.4 6L0.4 -7L4.6 -7Z', c.shade, 'class="sf"')}
    ${P(HEAD, c.skin)}
    ${cool && !arm0 && kind !== 'robe' ? (() => { const k = 1.6 / B.head; return P(`M${n(-7 * k)} 8L${n(9 * k)} 8L${n(8.4 * k + 1)} ${n(-3.6 * k)}Q1 ${n(-1.4 * k)} ${n(-6.4 * k)} ${n(-6.2 * k)}Z`, mix(jk, '#000', 0.3)) + neon(`M${n(-6.4 * k)} ${n(-6.2 * k)}Q1 ${n(-1.4 * k)} ${n(8.4 * k + 1)} ${n(-3.6 * k)}`, 0.9 * k); })() : ''}
    <g clip-path="url(#${id}-hd)">${P('M-3 -2C-14 -4 -17 -14 -16 -22C-15.4 -27 -12 -31 -8 -33C-9 -26 -7.5 -16 -3 -10C0 -6.4 3 -4.2 6 -3.5C3 -3.5 1 -2 -3 -2Z', c.shade, 'class="sb"')}
    ${P('M20 -36L20 0L6 -3.5C8.5 -6 10 -9 10.4 -13C10.8 -18 10 -26 7 -33.6Z', c.shade, 'class="sf"')}</g>
    ${cool ? P('M5 -14.4L11.4 -12.6C10 -11.6 8.6 -11 6.8 -11Z', c.mid, 'opacity=".6"') : P('M4 -14C6 -12 8 -11 10.5 -11.4C9 -9 6 -8.6 3.6 -10Z', c.mid)}
    ${rim('rf', FRONT_RIM, c.lit, 1.4)}${rim('rb', 'M-3 -2C-14 -4 -17 -14 -16 -22C-15 -32 -6 -35 1 -35', c.lit, 1.4)}
    <g class="pf-face">${faceOfProfile(f, c, 'open', B, cool)}</g><g class="pf-face-shut">${faceOfProfile(f, c, 'shut', B, cool)}</g>
    ${hurt ? P('M-16.6 -27L13.6 -30L13.9 -25.6L-16.9 -22.6Z', '#e9e4da') + P('M-16.6 -27L13.6 -30L13.7 -28.6L-16.7 -25.6Z', '#fff', 'opacity=".6"') + '<rect x="10" y="-29.6" width="2.6" height="2.6" fill="#c8323f"/>' : ''}
    ${f.headwear ? '' : hair.top}${hatOf(f, c)}
    ${arm0 ? `<rect x="-5" y="-20.5" width="4.6" height="6.6" rx="1.6" fill="#1c1f25"/><circle cx="-2.7" cy="-18.6" r=".85" fill="${light}"/>${B.head > 1.2 ? '' : '<path d="M-1 -15Q4 -9.6 10.5 -9.4" stroke="#1c1f25" stroke-width=".9" fill="none"/>'}` : ''}
  </g></g>`;
  void eyes;
  // the blanket, for lying in a bed: over the body from the chest to past the feet, hanging over the near side of the mattress
  const len = (-headC[1]) * B.all / 168, lift = Math.max(1, B.torsoW * B.all * 0.9, B.shoe * B.all);
  const bl = `<g class="pf-blanket" data-blanket><g transform="scale(${n(len)} ${n(lift)})"><path d="M20 -20C40 -25 70 -22 100 -19C126 -17 144 -19 158 -25C174 -31 196 -25 198 -8L200 18L18 18Z" fill="${blanket}"/>
    <path d="M20 -20C40 -25 70 -22 100 -19C126 -17 144 -19 158 -25C174 -31 196 -25 198 -8" stroke="${mix(blanket, light, 0.5)}" stroke-width="1.8" fill="none"/>
    <path d="M18 6L200 6L200 18L18 18Z" fill="${mix(blanket, SHADOW, 0.45)}"/><path d="M40 -4C70 -2 120 -3 170 -2" stroke="${mix(blanket, SHADOW, 0.35)}" stroke-width="1.2" fill="none"/></g></g>`;
  if (arm0) {
    torso += P('M-3 -147L-14.8 -143L-14.6 -104L-3 -102Z', A.base) + P('M-3 -147L-14.8 -143L-14.6 -104L-3 -102Z', A.shade, 'class="sb"');
    torso += P('M3 -146L15.8 -141.5L15 -104L3 -102Z', A.base) + P('M3 -146L15.8 -141.5L15 -104L3 -102Z', A.shade, 'class="sf"');
    torso += P('M-3 -128L3 -128L3 -121L-3 -121Z', '#1a1d22') + P('M-15.2 -104L15.6 -104L15.6 -93L-15.2 -93Z', mix(A.base, '#000', 0.3));
    torso += P('M7.5 -113L17 -113L17 -100L7.5 -100Z', mix(A.base, '#000', 0.12)) + P('M-17 -113L-8.5 -113L-8.5 -100L-17 -100Z', mix(A.base, '#000', 0.2));
    torso += `<path d="M5.5 -138.5L14.8 -136.6" stroke="${light}" stroke-width="3.4" opacity=".25"/><path d="M5.5 -138.5L14.8 -136.6" stroke="${light}" stroke-width="1.3"/>`;
    torso += P('M-7.5 -154L8.5 -154L10 -146L-8.5 -146Z', '#1c1f25') + rim('rf', 'M15.8 -141.5L15 -104M17 -113L17 -100', A.lit, 1.5) + rim('rb', 'M-14.8 -143L-14.6 -104M-17 -113L-17 -100', A.lit, 1.5);
  }
  if (weapon?.type === 'rifle') torso += `<path class="pf-w-rest" d="M13 -147L-15 -98" stroke="#1a1d22" stroke-width="2.6"/>`;
  torso = `<g transform="translate(0 ${n(-hipH)}) scale(${B.torsoW} ${B.torsoH}) translate(0 92)">${torso}</g>`;
  const defs = `<defs><clipPath id="${id}-hd"><path d="${HEAD}"/></clipPath><clipPath id="${id}-bk"><rect x="-40" y="-60" width="38" height="90"/></clipPath><clipPath id="${id}-lo"><rect x="-30" y="-33" width="40" height="20"/></clipPath></defs>`;
  // the weapon: at rest (slung, holstered, folded on the back, in the belt) and held (aim): the hands are solved onto it
  let wBack = '', wHeld = '', aim = '';
  if (weapon) {
    const tw = B.torsoW, th = B.torsoH, ws = B.weapon;
    const a = 28 * B.arm, b = 22 * B.arm + 4.4 * B.hand, L = a + b;
    const Sn = [1 * tw, -hipH - 48 * th], Sf = [-3 * tw, -hipH - 48 * th];
    const add = (p, v) => [n(p[0] + v[0]), n(p[1] + v[1])];
    const art = inner(gearArt(weapon, { carrier: op, bare: true }) ?? '');
    let hn, hf;
    if (weapon.type === 'rifle') {
      wBack = `<g transform="translate(${n(-16 * tw)} ${n(-hipH - 30 * th)}) rotate(-118) scale(${n(ws * 1.1)}) translate(-46 -16)">${art}</g>`;
      hn = add(Sn, [0.4 * L, 0.1 * L]); hf = add(hn, [20 * ws, -2 * ws]);
      wHeld = `<g transform="translate(${hn[0]} ${hn[1] - 2}) scale(${n(ws * 1.2)}) translate(-44 -25)">${art}</g>`;
    } else if (weapon.type === 'pistol') {
      hn = add(Sn, [0.86 * L, -0.2 * L]); hf = add(hn, [-1.5, 2.5]);
      wHeld = `<g transform="translate(${hn[0]} ${hn[1] - 2}) scale(${n(0.5 * ws)}) translate(-30 -23)">${art}</g>`;
    } else if (weapon.type === 'bow') {
      wBack = `<g transform="translate(${n(-13 * tw)} ${n(-hipH - 40 * th)}) scale(${n(0.5 * ws)}) translate(-32 -32)">${inner(gearArt(weapon, { carrier: op, bare: true, folded: true }) ?? '')}</g>`;
      // drawn to the cheek on a real build; a big head would put the bow and the string across the face (short arms can't
      // reach past it), so there the bow drops below the chin and cants forward, and the string comes back to the chest
      const big = B.head > 1.2, chin = neck[1] - 3.5 * B.head, cant = big ? 12 + 26 * (B.head - 1.2) : 0;
      hf = add(Sf, [0.97 * L, big ? 0.14 * L : -0.12 * L]);
      hn = big ? [n(Sn[0] + 0.28 * L), n(Math.max(Sn[1] - 0.2 * L, chin + 6 * B.hand))] : add(Sn, [0.22 * L, -0.3 * L]);
      const t = (cant * Math.PI) / 180, gx = hf[0] + 2, gy = hf[1];
      const tip = (y) => [n(gx - 10 * ws * Math.cos(t) - y * ws * Math.sin(t)), n(gy - 10 * ws * Math.sin(t) + y * ws * Math.cos(t))];
      const [t1, t2] = [tip(-44), tip(44)];
      wHeld = `<g transform="translate(${n(gx)} ${gy}) rotate(${n(cant)}) rotate(-90) scale(1 -1) scale(${ws}) translate(-48 -13)">${art}</g><path d="M${hn[0]} ${hn[1]}L${t1[0]} ${t1[1]}M${hn[0]} ${hn[1]}L${t2[0]} ${t2[1]}" stroke="#d9dce2" stroke-width=".6" opacity=".8"/>`;
    } else {
      // nunchaku (no item drawing on a body yet): two rods on a chain; at rest in the belt, held up and ready
      const rods = (x, y, r1, r2) => `<g transform="translate(${x} ${y})"><g transform="rotate(${r1})"><rect x="-2.2" y="-30" width="4.4" height="30" rx="1.4" fill="#2f343c"/><rect x="-2.2" y="-24" width="4.4" height="3" fill="#c9a24a"/><rect x="-2.2" y="-18" width="4.4" height="3" fill="#c9a24a"/></g><path d="M0 0q3 4 1 8" stroke="#8a929e" stroke-width="1" fill="none"/><g transform="translate(1 8) rotate(${r2})"><rect x="-2.2" y="0" width="4.4" height="30" rx="1.4" fill="#2f343c"/><rect x="-2.2" y="18" width="4.4" height="3" fill="#c9a24a"/><rect x="-2.2" y="24" width="4.4" height="3" fill="#c9a24a"/></g></g>`;
      wBack = `<g transform="scale(${ws})">${rods(n(-13 * tw / ws), n((-hipH + 4) / ws), 160, -10)}</g>`;
      // raised beside the face on a real build; on a big head, held at the chest so the rods don't cross the face
      hn = add(Sn, [0.5 * L, B.head > 1.2 ? -0.05 * L : -0.5 * L]); hf = add(Sf, [0.62 * L, -0.08 * L]);
      wHeld = `<g transform="translate(${hn[0]} ${hn[1]}) scale(${ws}) translate(${-hn[0]} ${-hn[1]})">${rods(hn[0], hn[1] + 2, -20, 30)}</g>`;
    }
    const [aN, aNe] = reach(Sn, hn, a, b), [aF, aFe] = reach(Sf, hf, a, b);
    aim = `data-aim="${[aN, aNe, aF, aFe].map((v) => n(v)).join(',')}"`;
  }
  const rig = `<g transform="scale(${B.all})"><g data-j="root"><g class="pf-w-rest">${wBack}</g>${arm('armF', true)}${leg('legF', true)}${leg('legN', false)}${torso}${head}<g class="pf-w-held">${wHeld}</g>${arm('armN', false)}</g></g>`;
  // the rig reads: hip height and head middle (root units), the overall scale, how much higher a big head lies on the pillow
  const data = `data-hip="${n(hipH)}" data-hx="${n(headC[0])}" data-hy="${n(headC[1])}" data-all="${B.all}" data-leg="${B.leg * B.all}" data-ly="${n(14 / B.all - 13 * B.torsoW - headC[0])}" data-hl="${n(0.6 * (16 * B.head * B.all - 16) / B.all)}"${cool ? ' data-cool="1"' : ''} ${aim}`;
  return `<svg class="pf-svg" viewBox="-60 -200 120 210" ${data} aria-hidden="true" focusable="false">${defs}<ellipse class="pf-shadow" cx="2" cy="0" rx="${n(22 * B.torsoW)}" ry="3.2" fill="#000" opacity=".4"/>${rig}${bl}</svg>${label}`;
}

// The page's CSS for a figure: --u is one picture unit (set by the scene); a figure is 120 × 210 units with its feet at the spot.
export const PF_CSS = `
.pf { position: absolute; z-index: 2; width: 0; height: 0; pointer-events: none; transition: left var(--d, 1s) linear, top var(--d, 1s) linear, opacity .5s; }
.ra-scene .pf .pf-svg, .pf .pf-svg { display: block; position: absolute; left: calc(-60 * var(--u, 1px)); top: calc(-200 * var(--u, 1px)); width: calc(120 * var(--u, 1px)); height: calc(210 * var(--u, 1px)); overflow: visible; }
.pf.is-left .pf-svg, .ra-scene .pf.is-left .pf-svg { transform: scaleX(-1); }
.pf:not(.is-left) :is(.rb, .sf), .pf.is-left :is(.rf, .sb) { display: none; }
.pf:not(.is-lie) .pf-blanket, .pf.is-lie .pf-shadow { display: none; }
.pf:not(.is-aim) .pf-w-held, .pf.is-aim .pf-w-rest { display: none; }
.pf .pf-face-shut, .pf.is-shut .pf-face { display: none; } .pf.is-shut .pf-face-shut { display: inline; }
.pf > b { position: absolute; left: 0; top: calc(10 * var(--u, 1px)); transform: translateX(-50%); padding: 0 calc(7 * var(--u, 1px)); background: rgba(9, 11, 15, .84); font: 700 max(8px, calc(17 * var(--u, 1px))) var(--display, sans-serif); letter-spacing: .1em; text-transform: uppercase; color: #e9eef2; white-space: nowrap; }
.pf.is-hurt > b { color: #ff8aa0; }
.pf.is-lie > b { left: calc(100 * var(--u, 1px)); top: calc(30 * var(--u, 1px)); }
.pf .pf-alert { display: none; position: absolute; left: 0; top: calc((var(--ft, -196) - 40) * var(--u, 1px)); transform: translateX(-50%); width: max(10px, calc(22 * var(--u, 1px))); height: max(14px, calc(30 * var(--u, 1px))); background: #ff3d5f; clip-path: polygon(30% 0, 70% 0, 62% 62%, 38% 62%, 38% 74%, 62% 74%, 62% 100%, 38% 100%); animation: pf-blink .5s steps(2) infinite; }
.pf.is-alarm .pf-alert { display: block; }
@keyframes pf-blink { 50% { opacity: .35; } }
.pf .lf-z { right: auto; left: calc(-10 * var(--u, 1px)); top: calc(-60 * var(--u, 1px)); font-size: max(9px, calc(28 * var(--u, 1px))); }
.pf .lf-z + .lf-z { left: calc(10 * var(--u, 1px)); top: calc(-84 * var(--u, 1px)); font-size: max(7px, calc(20 * var(--u, 1px))); }
`;

// The rig in the page: poses as joint angles over time, eased from one pose into the next. Angles: hips and shoulders forward
// positive, knees and elbows bent positive, the head nodding down positive. A walk's cycle runs at the speed it covers ground,
// so the feet don't slide. Picture only: the game's own version would read pose from state (asleep, hurt, at the terminal).
export const PF_RIG = `(() => {
  const D = Math.PI / 180, S = Math.sin, C = Math.cos;
  const figs = new Map();
  const NAMES = ['legN', 'legNk', 'legF', 'legFk', 'armN', 'armNe', 'armF', 'armFe', 'head', 'rx', 'ry', 'rr', 'bl', 'hl', 'sq'];
  const zero = () => Object.fromEntries(NAMES.map((k) => [k, 0]));
  // A walk or run with weight (2026-12-10; owner: "make the animation smoother with more bounce"): the body drops onto each
  // footfall and springs up as the legs pass (the bob sharpened, a little squash on contact), the head and the elbows trail
  // the body by a beat, the shoulders roll with the stride.
  function gait(t, ph, run, limp) {
    const a = run ? 38 : 27, kn = run ? 96 : 46, sw = run ? 38 : 20, elb = run ? 80 : 16;
    const k = (p) => { const q = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return (q < Math.PI ? kn * Math.max(0, S(q * 1.18)) : 6 * S(q - Math.PI)) + 4; };
    const o = zero();
    const aN = limp ? a * 0.45 : a;
    o.legN = aN * S(ph); o.legF = -a * S(ph);
    o.legNk = k(ph + Math.PI / 2) * (limp ? 0.35 : 1); o.legFk = k(ph + Math.PI * 1.5);
    o.armN = -sw * S(ph - 0.25); o.armF = sw * S(ph - 0.25);
    o.armNe = elb + (run ? 10 * S(ph - 0.9) : 16 * Math.max(0, -S(ph - 0.7))); o.armFe = elb + (run ? -10 * S(ph - 0.9) : 16 * Math.max(0, S(ph - 0.7)));
    // up as the legs pass (|sin| small), down on the footfall (|sin| at its peak); sharpened so it springs rather than rolls
    const up = Math.pow(1 - Math.abs(S(ph)), 1.6);
    o.ry = -(run ? 9 : 5.2) * up + (limp ? 3 * Math.max(0, S(ph)) : 0);
    o.sq = (run ? 0.05 : 0.035) * (up - 0.45);
    o.rr = (run ? 9 : 3) + (run ? 1.5 : 1.2) * S(2 * ph);
    o.head = (run ? -4 : 1) + (run ? 3 : 2.4) * S(2 * ph - 1.1);
    return o;
  }
  // Stairs (2026-12-10; owner: "the stairs animation be slightly more careful ... it clearly looks like theyre sort of gliding
  // up"): one tread a footstep, the phase set by the page at each tread. Up: the leading knee lifts high and plants on the next
  // tread, the other leg straightens and pushes, a lean in, eyes on the steps. Down: the leading leg reaches down straight,
  // the standing knee bends to lower the body, upright, eyes on the steps.
  function climb(t, ph, up, run) {
    const o = zero(), e = (x) => x * x * (3 - 2 * x);
    const leg = (p) => {
      const q = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), u = q < Math.PI ? q / Math.PI : (q - Math.PI) / Math.PI;
      if (up) return q < Math.PI ? [-12 + 50 * e(u), 5 + 55 * e(u) + 60 * S(Math.PI * u)] : [38 - 50 * e(u), 60 - 55 * e(u)];
      return q < Math.PI ? [-4 + 30 * e(u), 22 - 17 * e(u) + 18 * S(Math.PI * u)] : [26 - 30 * e(u), 5 + 42 * S(Math.PI * u)];
    };
    const [lN, kN] = leg(ph), [lF, kF] = leg(ph + Math.PI);
    Object.assign(o, { legN: lN, legNk: kN, legF: lF, legFk: kF });
    const sw = run ? 22 : 10;
    o.armN = (up ? 22 : 12) + sw * S(ph - 0.4); o.armNe = up ? 44 : 30; o.armF = (up ? 8 : 4) - sw * S(ph - 0.4); o.armFe = up ? 40 : 26;
    o.rr = up ? (run ? 11 : 7) : -1.5; o.head = up ? 7 : 12;
    o.sq = 0.03 * Math.cos(2 * ph);
    return o;
  }
  const POSE = {
    stand: (t, s) => {
      const o = zero(), b = S(t * 1.6 + s.seed), w = Math.max(-1, Math.min(1, 2.2 * S(t * 0.23 + s.seed * 2))), sway = S(t * 0.7 + s.seed);
      if (s.cool) Object.assign(o, { legN: 8 + 2 * w, legNk: 4 + 3 * Math.max(0, w), legF: -7 + 2 * w, legFk: 2 + 3 * Math.max(0, -w), armN: -9 + 0.8 * b, armNe: 26 + b, armF: 8, armFe: 30, ry: -0.6 * b, rr: -2 + 0.8 * sway, head: -4 + 1.5 * S(t * 0.4 + s.seed) });
      else Object.assign(o, { legN: 2 + 2 * w, legNk: 2 + 3 * Math.max(0, w), legF: -3 + 2 * w, legFk: 3 + 3 * Math.max(0, -w), armN: -3 + b, armNe: 10 + b, armF: 4, armFe: 12, ry: -0.6 * b, rr: 0.8 * sway, head: 2 * S(t * 0.4 + s.seed) });
      o.sq = 0.012 * b; return o;
    },
    point: (t, s) => { const o = POSE.stand(t, s); return Object.assign(o, { armN: 72 + 6 * S(t * 0.9 + s.seed), armNe: 22 + 8 * S(t * 1.3), head: -6 + 3 * S(t * 0.5) }); },
    alert: (t, s) => { const o = POSE.stand(t, s); return Object.assign(o, { armN: 14, armNe: 70, armF: 10, armFe: 74, head: -5, legN: 8, legF: -8, legNk: 8, legFk: 6, ry: 3 }); },
    walk: (t, s) => gait(t, s.phase, false, s.limp),
    run: (t, s) => gait(t, s.phase, true, false),
    climb: (t, s) => climb(t, s.phase, s.up !== false, s.runStairs),
    sit: (t, s) => { const o = zero(), b = S(t * 1.6 + s.seed); return Object.assign(o, { ry: s.hip - (s.seat || 48) / s.all - 0.5 * b, legN: 86, legNk: 84, legF: 80, legFk: 80, armN: 26 + b, armNe: 58, armF: 20, armFe: 62, head: 4 + 2 * S(t * 0.5 + s.seed) }); },
    type: (t, s) => { const o = POSE.sit(t, s); const k = S(t * 13), m = S(t * 11 + 2); return Object.assign(o, { armN: 42, armNe: 74 + 5 * k, armF: 38, armFe: 76 + 5 * m, head: 12 + 1.5 * S(t * 0.7), rr: 6 }); },
    eat: (t, s) => { const o = POSE.sit(t, s); const up = Math.max(0, S(t * 1.9 + s.seed)) ** 3; return Object.assign(o, { armN: 30 + 22 * up, armNe: 70 + 60 * up, armF: 34, armFe: 80, head: 10 - 8 * up, rr: 5 }); },
    talk: (t, s) => { const o = POSE.sit(t, s); return Object.assign(o, { armN: 34 + 12 * Math.max(0, S(t * 2.2)), armNe: 70 + 20 * Math.max(0, S(t * 2.2 + 1)), head: -2 + 4 * S(t * 1.1) }); },
    aim: (t, s) => { const o = POSE.stand(t, s), [aN, aNe, aF, aFe] = s.aim || [80, 10, 70, 30], w = 0.8 * S(t * 1.3 + s.seed); return Object.assign(o, { armN: aN + w, armNe: aNe, armF: aF + w, armFe: aFe, head: -2, legN: 10, legF: -12, legNk: 6, legFk: 10, ry: 2 }); },
    lie: (t, s) => { const o = zero(), b = S(t * 1.1 + s.seed); return Object.assign(o, { rx: -s.hy, ry: s.hx + s.ly, rr: -90, hl: s.hl, legN: 0, legNk: 2, legF: 0, legFk: 3, armN: -4, armNe: 4, armF: -2, armFe: 4, head: -4, bl: b }); },
  };
  function mount(el, seed = 0) {
    const d = el.dataset; const s = { el, j: {}, pose: 'stand', cur: null, phase: 0, rate: 0, seed, limp: false, frozen: null, hip: +d.hip || 92, hx: +d.hx || 1, hy: +d.hy || -168, all: +d.all || 1, legK: +d.leg || 1, ly: d.ly != null ? +d.ly : 0, hl: +d.hl || 0, aim: d.aim ? d.aim.split(',').map(Number) : null, cool: d.cool === '1' };
    el.querySelectorAll('[data-j]').forEach((g) => { const [x, y] = (g.dataset.at || '0,0').split(',').map(Number); s.j[g.dataset.j] = { g, x, y }; });
    s.bl = el.querySelector('[data-blanket]');
    figs.set(el, s); return s;
  }
  function apply(s, a) {
    const J = s.j, T = (k, r) => { const j = J[k]; if (j) j.g.setAttribute('transform', 'translate(' + j.x + ',' + j.y + ') rotate(' + r.toFixed(2) + ')'); };
    // the root turns about the hips when it leans, about its own origin when it lies down
    const lean = a.rr * Math.min(1, Math.max(0, 1 + a.rr / 90) * 1);
    const sq = a.rr > -1 ? Math.max(-0.08, Math.min(0.08, a.sq)) : 0;
    J.root.g.setAttribute('transform', 'translate(' + a.rx.toFixed(2) + ',' + a.ry.toFixed(2) + ') rotate(' + a.rr.toFixed(2) + (a.rr > -1 ? ' 0 ' + (-s.hip) : '') + ')' + (Math.abs(sq) > 0.0005 ? ' scale(' + (1 - sq * 0.6).toFixed(4) + ' ' + (1 + sq).toFixed(4) + ')' : ''));
    T('legN', -a.legN); T('legNk', a.legNk); T('legF', -a.legF); T('legFk', a.legFk);
    T('armN', -a.armN); T('armNe', -a.armNe); T('armF', -a.armF); T('armFe', -a.armFe);
    { const j = J.head; j.g.setAttribute('transform', 'translate(' + (j.x + a.hl).toFixed(2) + ',' + j.y + ') rotate(' + a.head.toFixed(2) + ')'); }
    if (s.bl) s.bl.setAttribute('transform', 'translate(0 18) scale(1 ' + (1 + 0.035 * a.bl).toFixed(3) + ') translate(0 -18)');
    void lean;
  }
  function set(el, pose, o = {}) {
    const s = figs.get(el) || mount(el);
    s.pose = pose; if (o.rate != null) s.rate = o.rate; if (o.speed != null) s.rate = o.speed / ((pose === 'run' ? 250 : 165) * s.legK); if (o.limp != null) s.limp = o.limp;
    if (o.up != null) s.up = o.up; if (o.runStairs != null) s.runStairs = o.runStairs; if (o.phase != null && o.frozen == null) s.phase = o.phase;
    el.closest('.pf')?.classList.toggle('is-lie', pose === 'lie'); el.closest('.pf')?.classList.toggle('is-aim', pose === 'aim');
    if (o.frozen != null) { s.phase = o.phase ?? 0; const a = POSE[pose](o.frozen, s); s.cur = a; apply(s, a); s.frozen = true; }
    else s.frozen = false;
    if (!s.cur) { s.cur = POSE[pose](0, s); apply(s, s.cur); }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
    for (const s of figs.values()) {
      if (s.frozen) continue;
      if (!s.cur) continue;
      const moving = s.pose === 'walk' || s.pose === 'run' || s.pose === 'climb';
      if (moving) s.phase += dt * s.rate * 2 * Math.PI;
      const tg = POSE[s.pose](t, s);
      // a spring per channel: stiff and nearly critical while moving (the cycle is followed closely), softer and a little
      // under-damped between poses (sitting down, standing up, stopping: a small overshoot and settle); stepped implicitly, so a
      // slow frame can't make it overshoot wildly
      const kS = moving ? 900 : 170, zeta = moving ? 0.95 : 0.62, c = 2 * zeta * Math.sqrt(kS);
      if (!s.vel) s.vel = zero();
      for (const n of NAMES) { const lie = n === 'rx' || n === 'ry' || n === 'rr' || n === 'hl'; const kk = lie && (s.pose === 'lie' || s.cur.rr < -5) ? 60 : kS, cc = lie && (s.pose === 'lie' || s.cur.rr < -5) ? 2 * Math.sqrt(60) : c; s.vel[n] = (s.vel[n] + (tg[n] - s.cur[n]) * kk * dt) / (1 + cc * dt + kk * dt * dt); s.cur[n] += s.vel[n] * dt; }
      apply(s, s.cur);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.PF = { mount, set, figs };
})();`;
