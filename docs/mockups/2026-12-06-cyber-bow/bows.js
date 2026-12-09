// Mockup (2026-12-06): the folding bow, a new weapon archetype (owner: "cyber bow ... long range, deadly, quiet. But foldable too").
// Drawn like every gear drawing (ART.md "Gear", docs/UI-SKIN.md "Gear drawings"): flat colour, hard light from the right, no outlines,
// a lit band on each part's top edge and a navy shadow underneath. The open bow lies in the 96×32 frame with its back (the target side)
// up and the string below; folded, it is a compact item in the 64×64 square frame, as the bag's one-cell items are. Not in the game:
// if a frame is picked, these move into src/ui/art.js beside nunchakuShapes.
import { mix } from '../../../src/ui/art.js';

const SHADOW = '#1b2340'; // as ui/art.js
const TAPE = '#f2b544';
const BG = '#0d1016';
const n = (v) => Math.round(v * 100) / 100;
const lit = (c, light, t = 0.45) => mix(c, light, t);
const shade = (c) => mix(c, SHADOW, 0.45);
// A glow drawn flat, as ui/art.js sqGlow: a wide faint stroke under a narrow one.
const glow = (d, c, w = 0.7) => `<path d="${d}" stroke="${c}" stroke-width="${w * 3}" opacity="0.18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;

/** A straight tapered bar from (x1,y1) to (x2,y2), half-width a then b: its fill, a lit band on the upper edge, a shaded band under. */
function bar(x1, y1, x2, y2, a, b, fill, light) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  let nx = -(y2 - y1) / L; let ny = (x2 - x1) / L;
  if (ny > 0) { nx = -nx; ny = -ny; } // the normal points up
  const P = (x, y, h) => [x + nx * h, y + ny * h];
  return poly([P(x1, y1, a), P(x2, y2, b), P(x2, y2, -b), P(x1, y1, -a)], fill)
    + poly([P(x1, y1, a), P(x2, y2, b), P(x2, y2, b * 0.3), P(x1, y1, a * 0.3)], lit(fill, light, 0.5))
    + poly([P(x1, y1, -a * 0.45), P(x2, y2, -b * 0.45), P(x2, y2, -b), P(x1, y1, -a)], shade(fill));
}
/** A curved limb as a stroke: the body, then a lit stroke laid along its top and a shade along its bottom. */
function curve(d, w, fill, light) {
  return `<path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
    + `<path d="${d}" stroke="${lit(fill, light, 0.5)}" stroke-width="${n(w * 0.3)}" fill="none" stroke-linecap="round" transform="translate(0 ${n(-w * 0.34)})"/>`
    + `<path d="${d}" stroke="${shade(fill)}" stroke-width="${n(w * 0.3)}" fill="none" stroke-linecap="round" transform="translate(0 ${n(w * 0.34)})"/>`;
}
/** A compound bow's cam (cleaned up 2026-12-07, owner: "Clean up the yellow round ends they're hard to visualise"): a dark rim, the
 * track the string wraps; a flat face in the cam's colour, lit on top and shaded below; a ring of five lightening holes; a hub. */
function cam(cx, cy, r, fill, light, neon) {
  const f = r * 0.74;
  // five small holes, not three: three on yellow read as a radiation sign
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
const strap = (x, y, h, fill, light) => `<rect x="${x}" y="${y}" width="2.6" height="${h}" fill="${fill}"/><rect x="${x}" y="${y}" width="2.6" height="0.8" fill="${lit(fill, light, 0.5)}"/><rect x="${n(x + 0.5)}" y="${n(y + h * 0.35)}" width="1.6" height="${n(h * 0.3)}" fill="${shade(fill)}"/>`;

// The bow-wide systems (round 2, README "Why a bow"; on every frame since round 4). The draw-lit string: a bright core in the
// carrier's chrome colour on the pro; on a street bow, a salvaged thread that only just lights. A hush damper: a magnetic puck that
// catches the string dead the moment it is loosed, a lit ring on the pro; `rod` hangs it from the riser to the string (a string stop).
const SALVAGED = '#c9c2ae';
const litString = (d, pro, neon) => (pro ? glow(d, mix(neon, '#ffffff', 0.25), 0.32)
  : `<path d="${d}" stroke="${neon}" stroke-width="1" opacity="0.07" fill="none"/><path d="${d}" stroke="${mix(SALVAGED, neon, 0.15)}" stroke-width="0.5" fill="none"/>`);
function damper(x, y, { pro, light, neon, r = 1.3, rod = null }) {
  const fill = pro ? '#22262e' : '#454c57';
  return (rod == null ? '' : `<path d="M${x} ${rod} V${n(y - r * 0.6)}" stroke="${pro ? '#2b3038' : '#7c838d'}" stroke-width="0.7"/><path d="M${n(x + 0.25)} ${rod} V${n(y - r * 0.6)}" stroke="${lit('#7c838d', light, 0.5)}" stroke-width="0.2"/>`)
    + `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><path d="M${n(x - r * 0.85)} ${n(y - r * 0.45)} A${r} ${r} 0 0 1 ${n(x + r * 0.85)} ${n(y - r * 0.45)}" stroke="${lit('#454c57', light, 0.6)}" stroke-width="${n(r * 0.3)}" fill="none"/>`
    + (pro ? `<circle cx="${x}" cy="${y}" r="${n(r * 0.65)}" stroke="${neon}" stroke-width="0.35" fill="none"/>` : `<circle cx="${x}" cy="${y}" r="${n(r * 0.3)}" fill="#9aa1ab"/>`);
}

// --- 1. Jackknife: the folding compound (the owner's reference: a compound bow, segmented, lit). Split limbs hinge at knuckles on the
// riser's ends and swing back over it. Street: bare aluminium, a taped grip, one cam scavenged in hazard yellow. Verified and up:
// anodised black, a hex-dot light panel in each cut-out and light down the outer limbs, a faintly lit string.
function jackknifeRiser({ pro, light, neon }) {
  const body = pro ? '#191c22' : '#7c838d';
  return [
    poly([[27, 7.2], [36, 6.4], [44, 8.2], [53, 8.2], [61, 6.4], [69, 7.2], [69, 11], [58, 11.6], [53.6, 12], [53, 18.6], [46.8, 18.6], [46, 12], [38, 11.6], [27, 11]], body),
    poly([[27, 7.2], [36, 6.4], [44, 8.2], [53, 8.2], [61, 6.4], [69, 7.2], [69, 8], [61, 7.2], [53, 9], [44, 9], [36, 7.2], [27, 8]], lit(body, light, 0.5)),
    poly([[27, 10.2], [38, 10.8], [46, 11.2], [46, 12], [38, 11.6], [27, 11]], shade(body)) + poly([[69, 10.2], [58, 10.8], [53.6, 11.2], [53.6, 12], [58, 11.6], [69, 11]], shade(body)),
    `<rect x="46.8" y="17.6" width="6.2" height="1" fill="${shade(body)}"/>`,
    // the cut-outs: two angular windows each side
    ...[[30, 39], [57, 66]].map(([a, b]) => poly([[a, 8.6], [a + 3.6, 8.1], [a + 4.4, 10.2], [a + 0.6, 10.3]], BG) + poly([[a + 5, 8.3], [b - 0.4, 8.7], [b, 10.4], [a + 5.6, 10.2]], BG)),
    pro ? [[30, 39], [57, 66]].map(([a]) => [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${n(a + 1 + i * 1.15)}" cy="${n(9.3 + (i % 2) * 0.4)}" r="0.32" fill="${neon}"/>`).join('')).join('') : '',
    // grip: tape on the street bow, a rubber grip with a light line on the pro
    pro ? `<rect x="47.6" y="12.4" width="4.6" height="5.6" fill="#101216"/>` + glow('M51.4 12.8 V17.4', neon, 0.4)
      : [0, 1, 2].map((i) => `<path d="M46.6 ${13.4 + i * 1.6} L53.2 ${13.1 + i * 1.6}" stroke="${TAPE}" stroke-width="0.7" opacity="0.65"/>`).join(''),
    // arrow rest and the sight: a stem, the ring, its pins (lit on the pro)
    `<path d="M49.4 8.2 L49.4 6.6 L51.2 6.6" stroke="${lit(body, light, 0.3)}" stroke-width="0.5" fill="none"/>`,
    `<path d="M55 8.2 L57 4.8" stroke="${body}" stroke-width="0.9"/><rect x="55.6" y="1.6" width="5.6" height="3.4" rx="1.2" fill="${pro ? '#101216' : '#2b3038'}"/><rect x="55.6" y="1.6" width="5.6" height="0.7" rx="0.35" fill="${lit('#2b3038', light, 0.5)}"/>`,
    [0, 1, 2].map((i) => `<rect x="${n(56.8 + i * 1.3)}" y="2.9" width="0.7" height="1" fill="${pro ? neon : '#c9ccd2'}"/>`).join(''),
  ].join('');
}
function jackknife({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const limb = pro ? '#22262e' : '#4a515c';
  const string = pro ? mix(neon, '#ffffff', 0.25) : mix(SALVAGED, neon, 0.15);
  return [
    // the cables and the string, behind everything
    `<path d="M13 17.4 L83.4 20.9 M12.6 20.9 L83 17.4" stroke="${pro ? '#3a3f47' : '#9aa1ab'}" stroke-width="0.35" opacity="0.6"/>`,
    litString('M10.4 21.6 H85.6', pro, neon), // from cam to cam, behind the wheels
    `<path d="M48.6 21.6 L49.9 20 L51.2 21.6" stroke="${string}" stroke-width="0.45" fill="none"/>`,
    // split limbs, both ends
    bar(26, 8.4, 10.4, 16.6, 0.85, 0.7, limb, light), bar(27, 10.6, 11.8, 18.4, 0.85, 0.7, limb, light),
    bar(70, 8.4, 85.6, 16.6, 0.85, 0.7, limb, light), bar(69, 10.6, 84.2, 18.4, 0.85, 0.7, limb, light),
    pro ? glow('M25 7.9 L11 15.4', neon, 0.4) + glow('M71 7.9 L85 15.4', neon, 0.4) : '',
    cam(10.4, 19.2, 3.3, pro ? '#3a3f47' : '#9aa1ab', light, pro ? neon : null),
    cam(85.6, 19.2, 3.3, pro ? '#3a3f47' : '#e0b830', light, pro ? neon : null),
    jackknifeRiser({ pro, light, neon }),
    damper(39, 20.6, { pro, light, neon, r: 1.2, rod: 11.6 }), damper(60.6, 20.6, { pro, light, neon, r: 1.2, rod: 11.4 }), // string stops
    // the hinge knuckles
    ...[27, 69].map((x) => `<circle cx="${x}" cy="9.2" r="2.3" fill="${pro ? '#2b3038' : '#454c57'}"/><circle cx="${x}" cy="9.2" r="0.9" fill="${lit('#454c57', light, 0.6)}"/>` + (pro ? `<circle cx="${x}" cy="9.2" r="0.4" fill="${neon}"/>` : '')),
  ].join('');
}
// Folded: the limbs swing up over the riser and the cams meet above the grip; a strap at each knuckle, the string slack below.
function jackknifeFolded({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const limb = pro ? '#22262e' : '#4a515c';
  return `<g transform="translate(32 32) scale(1.3) translate(-48 -16)">${[
    litString('M45.6 26 Q50 40 54 26', pro, neon),
    jackknifeRiser({ pro, light, neon }).replace(/<path d="M55 8.2[^]*$/, ''),
    bar(28, 6, 45, 2.6, 0.85, 0.7, limb, light), bar(68, 6, 51, 2.6, 0.85, 0.7, limb, light),
    pro ? glow('M30 5 L44 2.2', neon, 0.4) + glow('M66 5 L52 2.2', neon, 0.4) : '',
    cam(45.4, 2.4, 3, pro ? '#3a3f47' : '#9aa1ab', light, pro ? neon : null), cam(50.6, 2.4, 3, pro ? '#3a3f47' : '#e0b830', light, pro ? neon : null),
    ...[27, 69].map((x) => `<circle cx="${x}" cy="8" r="2.3" fill="${pro ? '#2b3038' : '#454c57'}"/><circle cx="${x}" cy="8" r="0.9" fill="${lit('#454c57', light, 0.6)}"/>`),
    strap(33.4, 2.4, 9.6, pro ? '#1a1d24' : '#3a3125', light), strap(60, 2.4, 9.6, pro ? '#1a1d24' : '#3a3125', light),
  ].join('')}</g>`;
}

// --- 2. Kingfisher: a takedown recurve. A slim riser, limbs that curl away at the tips, no cams: the quietest shot of the five.
// Street: bamboo laminate with node rings, black glass limbs. Verified and up: cinnabar lacquer and gold trim, carbon limbs with a light
// channel, a red silk tassel. Takes down at two bolts: the limbs come off and lie along the riser.
function kingfisherRiser({ pro, light }) {
  const body = pro ? '#a8261e' : '#b8995a';
  return [
    poly([[34, 6.8], [62, 6.8], [62, 9.6], [53, 10.2], [52.2, 15.4], [46.4, 15.4], [45.6, 10.2], [34, 9.6]], body),
    `<rect x="34" y="6.8" width="28" height="0.9" fill="${lit(body, light, 0.5)}"/><rect x="46.4" y="14.5" width="5.8" height="0.9" fill="${shade(body)}"/>`,
    pro ? `<path d="M35 8.9 H45.4 M53.2 8.9 H61" stroke="#d9a441" stroke-width="0.4"/><path d="M46.6 11.6 H52" stroke="#d9a441" stroke-width="0.5"/>`
      : [39, 57].map((x) => `<rect x="${x}" y="6.8" width="0.7" height="2.8" fill="${shade(body)}"/>`).join(''),
    `<path d="M48.6 6.8 L48.6 5.6 L50.6 5.6" stroke="${lit(body, light, 0.3)}" stroke-width="0.5" fill="none"/>`, // the shelf
    ...[35.6, 60.4].map((x) => `<circle cx="${x}" cy="8.2" r="0.8" fill="#c9a24a"/>`), // takedown bolts
  ].join('');
}
const KF_LEFT = 'M34.5 8.2 C26 9.2 17 13.5 12.5 17.4 C10.4 19.2 7.4 18.4 5.6 15';
const KF_RIGHT = 'M61.5 8.2 C70 9.2 79 13.5 83.5 17.4 C85.6 19.2 88.6 18.4 90.4 15';
function kingfisher({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const limb = pro ? '#1d2129' : '#2b3038';
  return [
    litString('M5.8 15.4 Q8 18.6 12.4 18.9 L83.6 18.9 Q88 18.6 90.2 15.4', pro, neon),
    curve(KF_LEFT, 1.9, limb, light), curve(KF_RIGHT, 1.9, limb, light),
    pro ? glow('M32 8.1 C25 9.2 18 12.6 14 15.6', neon, 0.35) + glow('M64 8.1 C71 9.2 78 12.6 82 15.6', neon, 0.35) : '',
    kingfisherRiser({ pro, light }),
    damper(15.2, 18.9, { pro, light, neon, r: 1.15 }), damper(80.8, 18.9, { pro, light, neon, r: 1.15 }), // where the string leaves the limbs
    pro ? `<path d="M34.4 9.4 Q33.6 13 34.2 16" stroke="#b3261e" stroke-width="0.6" fill="none"/><path d="M33.2 16 L35.2 16 L35.8 21 L32.6 21 Z" fill="#b3261e"/><rect x="33.4" y="15.4" width="1.6" height="1" fill="#d9a441"/>` : '',
  ].join('');
}
function kingfisherFolded({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const limb = pro ? '#1d2129' : '#2b3038';
  return `<g transform="translate(32 32) scale(1.05) translate(-44 -7.5)">${[
    curve('M16 4.6 C30 3 50 3 66 5.6', 1.7, limb, light), curve('M18 1.4 C34 -0.4 54 0 70 2.8', 1.7, limb, light),
    pro ? glow('M22 3.6 C34 2.6 46 2.8 58 4', neon, 0.3) : '',
    kingfisherRiser({ pro, light }),
    litString('M67.4 12 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0', pro, neon) + litString('M68.2 12 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0', pro, neon),
    strap(39, -0.6, 11, pro ? '#1a1d24' : '#3a3125', light), strap(55, -0.6, 11, pro ? '#1a1d24' : '#3a3125', light),
  ].join('')}</g>`;
}

// --- 3. Cricket: a pocket compound. A short riser, telescoping limbs, big cams and a wrist strap: the one that folds smallest.
// Street: black polymer with hazard-yellow cams. Verified and up: graphite, lit cam rings.
function cricketRiser({ pro, light, neon }) {
  const body = pro ? '#2a2d36' : '#1d2026';
  return [
    poly([[37, 8], [59, 8], [59, 11.6], [52, 12], [51.4, 17], [45.6, 17], [45, 12], [37, 11.6]], body),
    `<rect x="37" y="8" width="22" height="0.9" fill="${lit(body, light, 0.55)}"/><rect x="45.6" y="16.1" width="5.8" height="0.9" fill="${shade(body)}"/>`,
    poly([[40, 9.4], [43.6, 9.2], [43, 10.8], [40.4, 10.8]], BG) + poly([[53, 9.2], [56.6, 9.4], [56.2, 10.8], [53.6, 10.8]], BG),
    pro ? glow('M47 9.7 H50', neon, 0.4) : `<rect x="46.6" y="9" width="3" height="1.4" fill="#f2d541"/><path d="M47.2 10.4 L48 9 M48.6 10.4 L49.4 9" stroke="#1d2026" stroke-width="0.4"/>`,
  ].join('');
}
function cricket({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const sleeve = pro ? '#3a3f47' : '#2b3038';
  const camFill = pro ? '#3a3f47' : '#e0b830';
  return [
    litString('M24 22.4 H72', pro, neon), // from cam to cam, behind the wheels
    `<path d="M24 16.4 L72 21.4 M24 21.4 L72 16.4" stroke="#9aa1ab" stroke-width="0.3" opacity="0.45"/>`,
    bar(37.6, 9.8, 31, 13.6, 1.4, 1.25, sleeve, light), bar(31, 13.6, 25.6, 16.8, 0.85, 0.75, '#7c838d', light),
    bar(58.4, 9.8, 65, 13.6, 1.4, 1.25, sleeve, light), bar(65, 13.6, 70.4, 16.8, 0.85, 0.75, '#7c838d', light),
    cam(24, 19.2, 4.2, camFill, light, pro ? neon : null), cam(72, 19.2, 4.2, camFill, light, pro ? neon : null),
    cricketRiser({ pro, light, neon }),
    damper(40.6, 21.5, { pro, light, neon, r: 1.1, rod: 11.6 }), damper(55.4, 21.5, { pro, light, neon, r: 1.1, rod: 11.6 }), // string stops
    // the wrist strap
    `<path d="M47 17 C44.2 23 45.6 28.4 48.6 28.4 C51.6 28.4 52.8 23 50.2 17" stroke="${pro ? '#1a1d24' : '#3a3125'}" stroke-width="0.9" fill="none"/>`,
  ].join('');
}
function cricketFolded({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const camFill = pro ? '#3a3f47' : '#e0b830';
  return `<g transform="translate(32 32) scale(2) translate(-48 -16)">${[
    litString('M41.4 16.2 Q48 22.6 54.6 16.2', pro, neon), // the string, slack under the folded cams
    cam(43.6, 13.2, 3.8, camFill, light, pro ? neon : null), cam(52.4, 13.2, 3.8, camFill, light, pro ? neon : null),
    bar(37.6, 10.4, 41, 12.6, 1.2, 1.1, pro ? '#3a3f47' : '#2b3038', light), bar(58.4, 10.4, 55, 12.6, 1.2, 1.1, pro ? '#3a3f47' : '#2b3038', light),
    cricketRiser({ pro, light, neon }),
    `<path d="M47 17 C45 21 46 23.4 48.6 23.4 C51.2 23.4 52 21 50.2 17" stroke="${pro ? '#1a1d24' : '#3a3125'}" stroke-width="0.6" fill="none"/>`,
  ].join('')}</g>`;
}

// --- 4. Railwire: pro only, like the smart and coil sidearms. One sculpted shell from tip to tip, coil rings that take the draw weight,
// emitter caps for tips and a monofilament string that lights under tension. Clinic white or black, always lit.
const RW_SHELL = 'M10 17 C20 10 36 6.4 48 6.4 C60 6.4 76 10 86 17 L85 18.8 C75 12.4 60 9.8 53.2 10.2 L52.4 16.6 L43.6 16.6 L42.8 10.2 C36 9.8 21 12.4 11 18.8 Z';
function railwireCore({ tier, light, neon, folded = false }) {
  const body = tier === 'black' ? '#16181d' : '#d8dce2';
  const dark = tier === 'black' ? '#0f1013' : '#353a43';
  return [
    `<path d="${RW_SHELL}" fill="${body}"/>`,
    `<path d="M10 17 C20 10 36 6.4 48 6.4 C60 6.4 76 10 86 17 L85.6 17.8 C75.4 11.2 60 7.4 48 7.4 C36 7.4 20.6 11.2 10.4 17.8 Z" fill="${lit(body, light, 0.45)}"/>`,
    `<path d="M44.2 10.4 L43.8 16.6 L52.2 16.6 L51.8 10.4 Z" fill="${dark}"/><rect x="43.6" y="15.8" width="8.8" height="0.8" fill="${shade(dark)}"/>`,
    glow('M30 9.6 C38 7.8 44 7.6 48 7.6 C52 7.6 58 7.8 66 9.6', neon, 0.35),
    // coil rings on both limbs
    ...[[29, -18], [32.4, -14], [35.8, -11], [67, 18], [63.6, 14], [60.2, 11]].map(([x, r]) => `<ellipse cx="${x}" cy="${n(10.6 - Math.abs(x - 48) * 0.06)}" rx="0.7" ry="2.6" transform="rotate(${r} ${x} ${n(10.6 - Math.abs(x - 48) * 0.06)})" stroke="${neon}" stroke-width="0.5" fill="none"/>`),
    [0, 1, 2].map((i) => `<rect x="${45.4 + i * 1.8}" y="11.6" width="0.9" height="0.9" fill="${neon}" opacity="${0.5 + i * 0.25}"/>`).join(''),
    folded ? '' : `<rect x="8.6" y="16.4" width="3" height="2.6" rx="0.6" fill="${dark}"/><rect x="84.4" y="16.4" width="3" height="2.6" rx="0.6" fill="${dark}"/><circle cx="10.1" cy="17.7" r="0.5" fill="${neon}"/><circle cx="85.9" cy="17.7" r="0.5" fill="${neon}"/>`,
  ].join('');
}
const railwire = (o) => litString('M10.6 18.6 H85.4', true, o.neon) + railwireCore(o)
  + damper(23, 17.9, { pro: true, light: o.light, neon: o.neon, r: 1.05, rod: 14.2 }) + damper(73, 17.9, { pro: true, light: o.light, neon: o.neon, r: 1.05, rod: 14.2 });
// Folded: the limbs slide into the shell along their rails; what is left is the grip and a lit bar.
function railwireFolded({ tier, light, neon }) {
  const body = tier === 'black' ? '#16181d' : '#d8dce2';
  return `<g transform="translate(32 32) scale(1.3) translate(-48 -11.5)"><path d="M26 10.6 C34 7.2 42 6.4 48 6.4 C54 6.4 62 7.2 70 10.6 L69 12.2 C62 9.8 56 9.8 53.2 10.2 L52.4 16.6 L43.6 16.6 L42.8 10.2 C40 9.8 34 9.8 27 12.2 Z" fill="${body}"/>`
    + `<path d="M26 10.6 C34 7.2 42 6.4 48 6.4 C54 6.4 62 7.2 70 10.6 L69.6 11.4 C62 8.2 54 7.4 48 7.4 C42 7.4 34 8.2 26.4 11.4 Z" fill="${lit(body, light, 0.45)}"/>`
    + `<path d="M44.2 10.4 L43.8 16.6 L52.2 16.6 L51.8 10.4 Z" fill="${tier === 'black' ? '#0f1013' : '#353a43'}"/>`
    + glow('M32 9.2 C40 7.6 44 7.6 48 7.6 C52 7.6 56 7.6 64 9.2', neon, 0.35)
    + [[33, -16], [36, -12], [63, 16], [60, 12]].map(([x, r]) => `<ellipse cx="${x}" cy="9.6" rx="0.7" ry="2.2" transform="rotate(${r} ${x} 9.6)" stroke="${neon}" stroke-width="0.5" fill="none"/>`).join('')
    + [0, 1, 2].map((i) => `<rect x="${45.4 + i * 1.8}" y="11.6" width="0.9" height="0.9" fill="${neon}" opacity="${0.5 + i * 0.25}"/>`).join('') + '</g>';
}

// --- 5. Old Moon: a heritage horn bow's shape with new insides (owner, round 2: the ears should hook back in, not reach out; and
// "this is a cyberpunk world so there should be a viable reason why they're used"). The limbs run out and down; the stiff ears hook back
// up and in. Carbon-horn laminate, brass takedown sleeves, and the bow-wide systems (README "Why a bow"): a draw-lit string (a vat-silk
// thread with a light core that the draw itself lights, brighter the further back), hush dampers in place of the bone bridges (magnetic
// pucks that catch the string dead the moment it is loosed) and, on the pro, a bend thread down each limb that feeds the runner's optic
// a range line. Street: birch-bark brown, a salvaged thread that lights dimly, plain dampers, a paper talisman. Verified and up: black
// lacquer, gold clouds, a red silk grip with a draw meter, the thread and the dampers' rings in the carrier's chrome colour.
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${n(96 - x)} ${y}`);
const OM_LIMB = 'M44 9.6 C34 9.8 22 11.8 12.8 16.8';
const OM_EAR = 'M12.8 16.8 Q9.6 11 18.4 6.2';
const OM_STRING = 'M18.2 6.6 L13.6 17.8 L82.4 17.8 L77.8 6.6';
function oldMoonParts({ pro, light, neon }) {
  const body = pro ? '#16171b' : '#5a3a24';
  return [
    curve(OM_LIMB, 2.3, body, light), curve(mirror(OM_LIMB), 2.3, body, light),
    curve(OM_EAR, 1.5, body, light), curve(mirror(OM_EAR), 1.5, body, light),
    pro ? [OM_LIMB, mirror(OM_LIMB)].map((d) => `<path d="${d}" stroke="${neon}" stroke-width="0.3" fill="none" stroke-dasharray="0 7 19 99"/>`).join('') : '', // the bend thread, on the limb
    // the ear tips: a nock cap
    ...[[18.4, 6.2], [77.6, 6.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.8" fill="${pro ? '#2a2f37' : '#9aa1ab'}"/>` + (pro ? `<circle cx="${x}" cy="${y}" r="0.3" fill="${neon}"/>` : '')),
    damper(13.6, 17.6, { pro, light, neon }), damper(82.4, 17.6, { pro, light, neon }), // hush dampers where the bone bridges were
    poly([[42, 7.8], [54, 7.8], [54.6, 11.6], [48, 12.8], [41.4, 11.6]], body), `<rect x="42" y="7.8" width="12" height="0.8" fill="${lit(body, light, 0.5)}"/>`,
    pro ? [0, 1, 2, 3].map((i) => `<path d="M${43.4 + i * 2.6} 8.8 L${44.6 + i * 2.6} 12" stroke="#a8261e" stroke-width="1.1"/>`).join('')
      + [0, 1, 2].map((i) => `<rect x="${n(53.6)}" y="${n(8.8 + i * 0.9)}" width="0.6" height="0.6" fill="${neon}" opacity="${0.45 + i * 0.25}"/>`).join('')
      : `<path d="M43 9.6 H53.4 M43.4 11 H53" stroke="${shade(body)}" stroke-width="0.5"/>`,
    ...[[37.6, 10.2, -8], [58.4, 10.2, 8]].map(([x, y, r]) => `<rect x="${x - 1.3}" y="${y - 1.5}" width="2.6" height="3" transform="rotate(${r} ${x} ${y})" fill="#a07c44"/><rect x="${x - 1.3}" y="${y - 1.5}" width="2.6" height="0.7" transform="rotate(${r} ${x} ${y})" fill="${lit('#a07c44', light, 0.5)}"/>`),
    pro ? `<path d="M27 11.4 q1 -1.4 2 0 q1 1.2 2 0 M65 11.4 q1 -1.4 2 0 q1 1.2 2 0" stroke="#c9a24a" stroke-width="0.4" fill="none"/>`
      : `<rect x="26.4" y="10" width="2.6" height="4.4" transform="rotate(-20 27.7 12.2)" fill="#e9d27c"/><path d="M27.2 11.2 L28 13.2 M28 10.8 L28.4 12" stroke="#b3261e" stroke-width="0.35" transform="rotate(-20 27.7 12.2)"/>`,
  ].join('');
}
const omString = (pro, neon) => litString(OM_STRING, pro, neon);
function oldMoon({ tier, light, neon }) {
  const pro = tier !== 'standard';
  return omString(pro, neon) + oldMoonParts({ pro, light, neon })
    + (pro ? `<path d="M46.6 12.6 Q46 17 47 20" stroke="#b3261e" stroke-width="0.5" fill="none"/><path d="M46 20 L48 20 L48.6 24.6 L45.4 24.6 Z" fill="#b3261e"/><rect x="46.2" y="19.4" width="1.6" height="1" fill="#d9a441"/>` : '');
}
// Folded: three pieces in a silk bow bag, its cord tied; the hooked ears show at the open end, the string coiled by the cord.
function oldMoonFolded({ tier, light, neon }) {
  const pro = tier !== 'standard';
  const silk = pro ? '#a8261e' : '#4b4f3b';
  const body = pro ? '#16171b' : '#5a3a24';
  return '<g transform="translate(32 32) scale(1.1) translate(-34 -30)">' + [
    curve('M48 26.4 Q55 25 56.6 18.4', 1.4, body, light), curve('M49 28.6 Q57.4 28 60 22.2', 1.4, body, light),
    ...[[56.6, 18.4], [60, 22.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.7" fill="${pro ? '#2a2f37' : '#9aa1ab'}"/>`),
    poly([[8, 27], [48, 24.6], [51, 26.6], [51, 33.4], [48, 35.4], [8, 33]], silk),
    poly([[8, 27], [48, 24.6], [51, 26.6], [50, 27.4], [47.6, 25.8], [8, 28]], lit(silk, light, 0.5)),
    poly([[8, 32], [48, 34.4], [51, 33.4], [51, 34], [48, 35.4], [8, 33]], shade(silk)),
    pro ? `<path d="M14 30 q2 -2.4 4 0 q2 2.2 4 0 M30 29.4 q2 -2.4 4 0 q2 2.2 4 0" stroke="#d9a441" stroke-width="0.5" fill="none"/>` : `<rect x="22" y="27.4" width="5" height="5" fill="#e9d27c" opacity="0.9"/><path d="M23.4 28.4 V31.4 M25.4 28.6 L24.6 31" stroke="#b3261e" stroke-width="0.5"/>`,
    `<path d="M42 25.2 V34.8" stroke="#d9a441" stroke-width="0.9"/><path d="M42 34.6 Q40 39 41 42 M42 34.6 Q44 39 43.4 41.6" stroke="#d9a441" stroke-width="0.6" fill="none"/>`,
    pro ? glow('M34 38.6 a2.6 1.6 0 1 0 5.2 0 a2.6 1.6 0 1 0 -5.2 0', mix(neon, '#ffffff', 0.25), 0.3)
      : `<ellipse cx="36.6" cy="38.6" rx="2.6" ry="1.6" stroke="${mix(SALVAGED, neon, 0.15)}" stroke-width="0.5" fill="none"/>`,
  ].join('') + '</g>';
}

/** The five frames: id, name, line, the two finishes shown, the open drawing and the folded one. */
export const FRAMES = [
  { id: 'jackknife', name: 'Jackknife', kind: 'folding compound', tiers: ['standard', 'verified'], open: jackknife, folded: jackknifeFolded,
    line: 'The reference, our way: split limbs on hinge knuckles that swing back over the riser. Street: bare aluminium, taped grip, one cam scavenged in hazard yellow. Verified: anodised black, hex-dot light panels, lit limbs. Two string stops off the riser carry the hush dampers.' },
  { id: 'kingfisher', name: 'Kingfisher', kind: 'takedown recurve', tiers: ['standard', 'verified'], open: kingfisher, folded: kingfisherFolded,
    line: 'No cams: the quietest of the five. Limbs come off at two bolts and strap along the riser. Street: bamboo laminate. Verified: cinnabar lacquer, gold trim, carbon limbs with a light channel, a red silk tassel. Hush dampers sit where the string leaves the limbs.' },
  { id: 'cricket', name: 'Cricket', kind: 'pocket compound', tiers: ['standard', 'verified'], open: cricket, folded: cricketFolded,
    line: 'Short riser, telescoping limbs, big cams and a wrist strap. Folds smallest: fits a jacket pocket. Street: black polymer, hazard-yellow cams. Verified: graphite with lit cam rings. Two string stops either side of the wrist strap.' },
  { id: 'railwire', name: 'Railwire', kind: 'coil bow (pro only)', tiers: ['white', 'black'], open: railwire, folded: railwireFolded,
    line: 'Pro only, like the smart and coil sidearms. One sculpted shell tip to tip, coil rings that hold the draw, emitter tips, a monofilament string that lights under tension, dampers hanging from the shell. Limbs slide into the shell.' },
  { id: 'oldmoon', name: 'Old Moon', kind: 'horn bow, new insides', tiers: ['standard', 'verified'], open: oldMoon, folded: oldMoonFolded,
    line: 'An old shape with new insides. The limbs run out, the stiff ears hook back in; carbon-horn laminate that takes down at brass sleeves. A draw-lit silk string, hush dampers where the bone bridges were, and on the pro a bend thread down each limb that gives the runner a range line. Street: birch bark, a salvaged thread that only just lights, a paper talisman. Verified: black lacquer, gold clouds, a red silk grip with a draw meter.' },
];

// --- Arrowheads: how a bow shows a runner's payload (data/builds.js PAYLOADS) on the arrow, plus two new heads for bow-only ideas.
// The same 96×32 frame, point to the right. Vanes and a lighted nock on the pro arrow.
function shaft({ pro, light, neon }) {
  const s = pro ? '#1d2129' : '#9aa1ab';
  return [
    `<rect x="10" y="15.4" width="68" height="1.3" fill="${s}"/><rect x="10" y="15.4" width="68" height="0.4" fill="${lit(s, light, 0.55)}"/>`,
    poly([[11, 15.4], [14, 11.6], [22, 11.8], [21, 15.4]], pro ? '#22262e' : '#ff7a2a'), poly([[11, 16.7], [14, 20.4], [22, 20.2], [21, 16.7]], pro ? '#22262e' : '#e9ecf1'),
    pro ? glow('M14 11.8 L21.6 11.9', neon, 0.35) + glow('M14 20.2 L21.6 20.1', neon, 0.35) : `<path d="M14 11.8 L22 11.9" stroke="${lit('#ff7a2a', light, 0.5)}" stroke-width="0.4"/>`,
    `<rect x="7.4" y="15" width="2.8" height="2.1" fill="${pro ? neon : '#454c57'}"/>`, pro ? `<rect x="5.4" y="14.6" width="2.6" height="2.9" fill="${neon}" opacity="0.18"/>` : '',
  ].join('');
}
const HEADS = {
  broad: ({ light }) => poly([[78, 14.6], [84, 12.6], [91.6, 16], [84, 19.4], [78, 17.4]], '#7c838d') + poly([[78, 14.6], [84, 12.6], [91.6, 16], [84, 13.8]], lit('#7c838d', light, 0.6)),
  needle: ({ light }) => `<rect x="77.6" y="14" width="8" height="4" rx="1" fill="#2a2d36"/><rect x="78.6" y="14.8" width="6" height="2.4" fill="#5fe0a5" opacity="0.85"/><rect x="78.6" y="14.8" width="6" height="0.7" fill="${lit('#5fe0a5', light, 0.5)}"/><path d="M85.6 16 H93" stroke="#c9ccd2" stroke-width="0.6"/>`,
  thermite: ({ light }) => poly([[77.6, 13.6], [86, 13.6], [92, 16], [86, 18.4], [77.6, 18.4]], '#3a2a22') + poly([[77.6, 13.6], [86, 13.6], [92, 16], [86, 14.4], [77.6, 14.4]], lit('#3a2a22', light, 0.4)) + [80, 82.6].map((x) => `<rect x="${x}" y="15.2" width="1.4" height="1.6" fill="#ff7a2a"/>`).join('') + glow('M86.6 16 H90.6', '#ff7a2a', 0.5),
  tracker: ({ light }) => `<path d="M77.6 13.6 H85 Q90 13.6 90 16 Q90 18.4 85 18.4 H77.6 Z" fill="#2b3038"/><path d="M77.6 13.6 H85 Q89 13.6 89.7 15 H77.6 Z" fill="${lit('#2b3038', light, 0.5)}"/><circle cx="86.4" cy="16" r="0.9" fill="#ff3d5f"/><circle cx="86.4" cy="16" r="2" fill="#ff3d5f" opacity="0.18"/><path d="M82 13.6 L83.6 9.6" stroke="#9aa1ab" stroke-width="0.4"/>`,
  bodkin: ({ light }) => poly([[77.6, 14.8], [80, 14.2], [94, 16], [80, 17.8], [77.6, 17.2]], '#5b616b') + poly([[77.6, 14.8], [80, 14.2], [94, 16], [80, 15.2]], lit('#5b616b', light, 0.6)),
  screamer: ({ light }) => `<ellipse cx="84" cy="16" rx="5.6" ry="3" fill="#a07c44"/><path d="M78.6 14.6 Q84 11.8 89.4 14.6" stroke="${lit('#a07c44', light, 0.6)}" stroke-width="0.8" fill="none"/>` + [81.4, 84, 86.6].map((x) => `<circle cx="${x}" cy="16.2" r="0.7" fill="${BG}"/>`).join('') + `<path d="M89.6 16 L92.6 16" stroke="#a07c44" stroke-width="1.2"/>`,
  shock: ({ light }) => `<rect x="77.6" y="13.8" width="6" height="4.4" fill="#2a2d36"/><rect x="77.6" y="13.8" width="6" height="0.8" fill="${lit('#2a2d36', light, 0.5)}"/><rect x="79" y="14.6" width="0.8" height="2.8" fill="#5aa9ff"/><path d="M83.6 14.6 L91 13.6 M83.6 17.4 L91 18.4" stroke="#c9ccd2" stroke-width="0.6"/>` + glow('M91 13.6 L90 15.2 L91.6 16 L90.2 17 L91 18.4', '#5aa9ff', 0.35),
  tether: ({ light }) => poly([[77.6, 14.4], [83, 14.4], [86, 12], [92, 16], [86, 20], [83, 17.6], [77.6, 17.6]], '#454c57') + poly([[77.6, 14.4], [83, 14.4], [86, 12], [92, 16], [86, 13.2], [83, 15.2], [77.6, 15.2]], lit('#454c57', light, 0.55)) + `<path d="M78 17.6 Q60 26 40 22 Q24 19 12 24" stroke="#e9d27c" stroke-width="0.45" fill="none"/>`,
};
export const ARROWS = [
  { id: 'broad', name: 'Broadhead', for: 'Plain arrow', line: 'What every bow shoots without a payload.' },
  { id: 'needle', name: 'Needle head', for: 'Cytotoxic or Contagion Vector', line: 'A glass vial behind a hollow point: the payload rides in.' },
  { id: 'thermite', name: 'Thermite head', for: 'Incendiary Rounds', line: 'Vented, glowing at the tip. Burns machines too.' },
  { id: 'tracker', name: 'Tracker head', for: 'Spotter’s Eye', line: 'A blinking red dome that sticks: the crew sees the mark.' },
  { id: 'bodkin', name: 'Bodkin', for: 'Breacher', line: 'Long tungsten point, made for plates.' },
  { id: 'screamer', name: 'Screamer', for: 'Rout', line: 'A brass whistle head. The shriek is the point.' },
  { id: 'shock', name: 'Shock head', for: 'New, bow only: Short Circuit', line: 'Capacitor prongs. Stuns a machine for a round: today only the deck can touch a drone.' },
  { id: 'tether', name: 'Line head', for: 'New, bow only: Zip Line', line: 'A grapnel that trails a line: the way out over the roofs.' },
];
// A spent arrow, a minute after the hit (round 3, owner: "quite unrealistic for it to be found and taken home all the time ... some sort
// of nanofiber or made up material"): mayfly fibre holds its shape only while its lacquer skin is whole; the impact cracks the skin and
// the shaft unravels into grey lint, the vanes go to wisps and the ceramic head is in shards. Nothing for a forensics team.
export function spentArrow({ light }) {
  const s = '#9aa1ab';
  const bits = [];
  // the shaft: whole near the head, then breaking into shorter and fainter pieces, then lint
  [[64, 12, 0.95], [55, 7, 0.8], [48.6, 5, 0.65], [43.4, 3.4, 0.5], [39.2, 2.2, 0.38], [35.8, 1.4, 0.28]].forEach(([x, w, o], i) => bits.push(
    `<rect x="${x}" y="${n(15.4 + i * 0.25)}" width="${w}" height="1.2" fill="${s}" opacity="${o}"/><rect x="${x}" y="${n(15.4 + i * 0.25)}" width="${w}" height="0.35" fill="${lit(s, light, 0.55)}" opacity="${o}"/>`));
  [[33, 16.4], [30.6, 17.6], [28.4, 16.8], [26, 18.6], [23.6, 17.4], [21, 19.6], [18.4, 18.4], [16.2, 20.8], [13.4, 19.8], [11, 22], [8.4, 21]]
    .forEach(([x, y], i) => bits.push(`<circle cx="${x}" cy="${y}" r="${n(0.55 - i * 0.03)}" fill="${s}" opacity="${n(0.32 - i * 0.022)}"/>`));
  // the vanes, gone to wisps
  bits.push(`<path d="M15 12.6 q2 -1 4 0.4 q2 1.2 4 -0.2 M15.4 22.6 q2 1 4 -0.2 q2 -1.2 4 0.4" stroke="#e9ecf1" stroke-width="0.3" fill="none" opacity="0.22"/>`);
  // the head in shards, the skin's crack lines on the last whole piece
  bits.push(poly([[76, 14.6], [80.6, 13.4], [79.6, 16.4]], '#d8dce2') + poly([[81.6, 15.6], [86.4, 14.8], [83.4, 18.2]], '#c4c9d1')
    + poly([[78.6, 17.4], [81.4, 18.4], [78.2, 19.6]], '#aeb5bf') + poly([[88, 17.2], [90.6, 16.6], [89.4, 18.8]], '#d8dce2', ' opacity="0.7"'));
  bits.push(`<path d="M66 15.4 l1.2 1.2 l1 -1.2 M70.6 15.4 l0.8 1.2 l1.4 -0.8 M73.4 16.6 l1 -1.2" stroke="${BG}" stroke-width="0.35" fill="none"/>`);
  return bits.join('');
}
export const arrowShapes = (head) => (o) => shaft({ pro: o.tier !== 'standard', ...o }) + HEADS[head](o);
