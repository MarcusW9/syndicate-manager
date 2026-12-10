// Mockup (2026-12-10): the laser blaster, a new weapon archetype (owner: "a thin beam of laser it also animates continuously over the
// firing period and hence ricochets"). Drawn like every gear drawing (ART.md "Gear", docs/UI-SKIN.md "Gear drawings"): flat colour, hard
// light from the right, no outlines, a lit band on each part's top edge and a navy shadow underneath. Each blaster lies in the 96×32
// frame, muzzle to the right as the rifle does; its power cell is a one-cell item in the 64×64 square. Not in the game: if a frame is
// picked, these move into src/ui/ beside the bow's drawings.
import { mix } from '../../../src/ui/art.js';

const SHADOW = '#1b2340'; // as ui/art.js
const TAPE = '#f2b544';
const HAZARD = '#e0b830';
const BG = '#0d1016';
const n = (v) => Math.round(v * 100) / 100;
const lit = (c, light, t = 0.45) => mix(c, light, t);
const shade = (c) => mix(c, SHADOW, 0.45);
const pro = (tier) => tier !== 'standard';
// The street diode is red (a cheap cutting diode, the only colour that comes cheap); a pro beam runs in the carrier's chrome colour.
export const beamColour = (tier, neon) => (pro(tier) ? neon : '#ff3d5f');

/** A box with a lit band on top and a shaded band underneath. */
function block(x, y, w, h, fill, light, r = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}"/>`
    + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${lit(fill, light, 0.5)}"/>`
    + `<rect x="${n(x)}" y="${n(y + h - b)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${shade(fill)}"/>`;
}
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
// A glow drawn flat, as ui/art.js sqGlow: a wide faint stroke under a narrow one.
const glow = (d, c, w = 0.7) => `<path d="${d}" stroke="${c}" stroke-width="${w * 3}" opacity="0.18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${n(r * 2.2)}" fill="${c}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

/** The emitter seen side on: a short lens barrel with a lit ring at the mouth (the lens the beam leaves from). */
function emitter(x, y, h, colour, light, ringFill = '#1d2026') {
  return `<rect x="${n(x)}" y="${n(y - h / 2)}" width="2.4" height="${h}" fill="${ringFill}"/>`
    + `<rect x="${n(x)}" y="${n(y - h / 2)}" width="2.4" height="0.6" fill="${lit(ringFill, light, 0.5)}"/>`
    + `<ellipse cx="${n(x + 2.4)}" cy="${y}" rx="0.7" ry="${n(h * 0.42)}" fill="${colour}" opacity="0.35"/>`
    + `<ellipse cx="${n(x + 2.4)}" cy="${y}" rx="0.35" ry="${n(h * 0.24)}" fill="${mix(colour, '#ffffff', 0.45)}"/>`;
}
/** Heat fins: a row of thin plates; after a long beam their tips glow (the tell that the blaster is hot). */
function fins(x, y, count, h, fill, light, hot) {
  return Array.from({ length: count }, (_, i) => {
    const fx = x + i * 1.9;
    return `<rect x="${n(fx)}" y="${n(y - h)}" width="1.1" height="${h}" fill="${fill}"/><rect x="${n(fx + 0.7)}" y="${n(y - h)}" width="0.4" height="${h}" fill="${lit(fill, light, 0.55)}"/>`
      + (hot ? `<rect x="${n(fx)}" y="${n(y - h)}" width="1.1" height="0.8" fill="#ff7a3d" opacity="0.85"/>` : '');
  }).join('');
}
/** A charge bar on the body: lit segments in the beam colour, the cell's charge left. */
const charge = (x, y, segs, on, colour) => Array.from({ length: segs }, (_, i) => `<rect x="${n(x + i * 1.6)}" y="${y}" width="1.1" height="0.8" fill="${i < on ? colour : '#2b3038'}"/>`).join('');

// --- 1. Torch: a cutting torch from the Docks' breaker yards with a trigger grip bolted on. Street: yard-orange body, a hazard-yellow
// cell taped under the barrel, a coiled lead back to the grip. Verified: the same bones stripped and blacked, a proper clip-in cell, a
// charge bar. The thickest beam of the four and the shortest reach.
export function torch({ tier, light, neon }) {
  const p = pro(tier);
  const body = p ? '#22262e' : '#c8622a';
  const dark = p ? '#121519' : '#2b3038';
  const beam = beamColour(tier, neon);
  return [
    // rear cap and lead
    block(14, 11.2, 5, 7.6, dark, light, 0.6),
    p ? '' : `<path d="M16 18.8 Q14 24 19 24.6 Q24 25 22 21.6 Q20 18.6 25 20" stroke="#3a3125" stroke-width="0.8" fill="none"/>`,
    // body tube
    block(19, 10.4, 34, 9.2, body, light, 1.2),
    p ? '' : `<path d="M24 10.4 L27 19.6 M29 10.4 L32 19.6" stroke="${shade(body)}" stroke-width="0.6" opacity="0.6"/>`,
    p ? `<rect x="22" y="13.4" width="12" height="2.6" fill="${BG}"/>${charge(22.6, 14.3, 7, 5, beam)}` : `<rect x="22" y="13" width="9" height="3.4" fill="#e9e3cf" opacity="0.85"/><path d="M23 14 h6 M23 15.4 h4" stroke="#2b3038" stroke-width="0.4"/>`,
    fins(37, 10.4, 6, 2.2, dark, light, false),
    // grip and trigger
    poly([[26, 19.6], [32, 19.6], [30.2, 27], [25.4, 26.6]], dark),
    p ? `<path d="M26.4 21.6 L31 21.8" stroke="${beam}" stroke-width="0.35"/>` : `<path d="M26.2 21.4 L31.2 21.6 M25.9 23 L30.8 23.2 M25.7 24.6 L30.4 24.7" stroke="${TAPE}" stroke-width="0.55" opacity="0.6"/>`,
    `<path d="M32.4 19.8 Q33 22.4 35.6 22" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // the cell under the barrel
    block(38, 19.6, 13, 4.4, p ? '#2b3038' : HAZARD, light, 0.4),
    p ? charge(39.4, 21.4, 6, 4, beam) : `<path d="M40 19.6 L42 24 M44 19.6 L46 24 M48 19.6 L50 24" stroke="${BG}" stroke-width="0.8" opacity="0.7"/><rect x="43.5" y="19.3" width="2.4" height="5" fill="${TAPE}" opacity="0.75"/>`,
    // the nozzle: a cone to a fat lens
    poly([[53, 10.8], [62, 12.6], [62, 17.4], [53, 19.2]], p ? '#2b3038' : '#7c838d'),
    poly([[53, 10.8], [62, 12.6], [62, 13.4], [53, 11.8]], lit(p ? '#2b3038' : '#7c838d', light, 0.5)),
    emitter(62, 15, 5.2, beam, light),
  ].join('');
}

// --- 2. Strobe: the common blaster, a slab sidearm with a ring emitter and fins along the top. Street: grey polymer printed under a
// Night Market counter, the cell in the grip behind a cracked window. Verified: graphite, a lit seam down the slab, a charge bar.
export function strobe({ tier, light, neon }) {
  const p = pro(tier);
  const body = p ? '#1d2129' : '#5a616c';
  const dark = p ? '#121519' : '#2b3038';
  const beam = beamColour(tier, neon);
  return [
    // slab
    poly([[26, 10], [62, 10], [64, 12], [64, 17.6], [26, 17.6], [24, 15.4], [24, 12]], body),
    poly([[26, 10], [62, 10], [64, 12], [64, 12.8], [62, 11], [26, 11], [24, 12.8], [24, 12]], lit(body, light, 0.5)),
    `<rect x="24" y="16.6" width="40" height="1" fill="${shade(body)}"/>`,
    fins(30, 10, 9, 2, dark, light, p),
    p ? glow('M27 14 H58', beam, 0.3) : `<path d="M27 14 H50" stroke="${shade(body)}" stroke-width="0.5"/>`,
    p ? charge(48, 12.2, 5, 4, beam) : '',
    // grip with the cell in it
    poly([[31, 17.6], [38, 17.6], [36.2, 27.4], [29.6, 27]], dark),
    `<rect x="32.2" y="19.6" width="3" height="5.2" fill="${BG}"/><rect x="32.6" y="${p ? 20.2 : 22}" width="2.2" height="${p ? 4.2 : 2.4}" fill="${beam}" opacity="${p ? 0.85 : 0.55}"/>`,
    p ? '' : `<path d="M32.4 20.4 L34.8 23.6" stroke="#9aa1ab" stroke-width="0.25"/>`,
    `<path d="M38.4 17.8 Q39 20.4 41.6 20" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // ring emitter: a shroud round the lens
    block(64, 10.6, 6, 6.6, dark, light, 0.8),
    `<rect x="65.4" y="11.4" width="0.6" height="5" fill="${beam}" opacity="0.7"/><rect x="67.4" y="11.4" width="0.6" height="5" fill="${beam}" opacity="0.45"/>`,
    emitter(70, 13.9, 3.6, beam, light),
  ].join('');
}

// --- 3. Prism (pro only, like the coil sidearms and the Railwire): one sculpted shell, clinic white or black, with a glass window
// over the lens stack, three crystals the beam is tuned through. The thinnest beam: it is the one that banks cleanest.
export function prism({ tier, light, neon }) {
  const shell = tier === 'black' ? '#16181d' : '#d8dce2';
  const trim = tier === 'black' ? '#0f1013' : '#353a43';
  const beam = beamColour(tier, neon);
  return [
    `<path d="M22 13 Q24 9.6 32 9.4 L66 10.6 Q72 11.4 74 14 Q72 16.6 66 17.2 L40 17.6 L37 26.4 Q34 27.4 31 26.6 L32 17.6 L26 17.4 Q22 16.8 22 13 Z" fill="${shell}"/>`,
    `<path d="M22.4 12.4 Q24.6 10 32 9.9 L66 11 Q70.4 11.6 72.6 13 Q69 11.8 66 11.8 L32 10.9 Q25.6 11 22.4 12.4 Z" fill="${lit(shell, light, 0.55)}"/>`,
    `<path d="M24 16.4 Q26 17 32 17 L66 16.6 Q70 16.2 72.4 15 Q70 16.8 66 17.2 L40 17.6 L32 17.6 L26 17.4 Z" fill="${shade(shell)}"/>`,
    // the glass window and lens stack
    `<path d="M44 11.6 L60 12 L60 15.8 L44 16 Z" fill="${BG}" opacity="0.9"/>`,
    [47, 51.5, 56].map((x, i) => `<rect x="${x}" y="12.2" width="0.7" height="3.4" fill="${beam}" opacity="${0.55 + i * 0.15}"/>`).join(''),
    glow('M44.6 13.9 H59.4', beam, 0.18),
    `<path d="M44 11.6 L60 12" stroke="${lit(shell, light, 0.7)}" stroke-width="0.3"/>`,
    // seam and grip trim
    `<path d="M28 14.4 H40" stroke="${trim}" stroke-width="0.4"/>`,
    `<path d="M33 19 L38.4 19.2 M32.6 21 L37.8 21.2" stroke="${trim}" stroke-width="0.6"/>`,
    `<path d="M40.4 17.8 Q41 20.6 43.6 20.2" stroke="${trim}" stroke-width="0.7" fill="none"/>`,
    dot(36, 12.4, 0.45, beam),
    // the crystal tip
    poly([[72.4, 12.8], [76.4, 14], [72.4, 15.2]], mix(beam, '#ffffff', 0.35), ' opacity="0.9"'),
    dot(76.4, 14, 0.4, mix(beam, '#ffffff', 0.5)),
  ].join('');
}

// --- 4. Longline: a carbine. A long lens tube in a finned cooling jacket, a folding stock, the cell slung under the jacket and a bank
// sight on top (a little mirror head that reads the room's hard surfaces and draws the bounce in the runner's optic). Street: a
// surplus survey laser rebuilt, olive and tape. Verified: black, lit fins, a lit bank sight.
export function longline({ tier, light, neon }) {
  const p = pro(tier);
  const body = p ? '#1d2129' : '#5b6146';
  const dark = p ? '#121519' : '#2b3038';
  const jacket = p ? '#272c35' : '#454c57';
  const beam = beamColour(tier, neon);
  return [
    // folding stock (a frame)
    `<path d="M6 12.4 L20 13.4 L20 18.4 L6 21.6 Z" fill="none" stroke="${dark}" stroke-width="1.4"/>`,
    `<path d="M6 12.4 L20 13.4" stroke="${lit(dark, light, 0.5)}" stroke-width="0.4"/>`,
    // receiver
    block(20, 12.4, 18, 6.6, body, light, 0.6),
    p ? charge(22, 14.6, 6, 5, beam) : `<rect x="22" y="14.2" width="6" height="2.6" fill="${TAPE}" opacity="0.6"/>`,
    poly([[27, 19], [32, 19], [30.6, 26], [26, 25.6]], dark),
    `<path d="M32.4 19.2 Q33 21.8 35.6 21.4" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // the bank sight: a small mirror head on a post
    `<rect x="31" y="9" width="1" height="3.4" fill="${dark}"/>`,
    poly([[28.6, 6.6], [34.4, 6.6], [35.4, 9.2], [29.6, 9.2]], p ? '#2b3038' : '#7c838d'),
    poly([[30, 7.2], [33.8, 7.2], [34.4, 8.6], [30.6, 8.6]], p ? beam : '#9aa1ab', ` opacity="${p ? 0.75 : 0.6}"`),
    // the finned jacket round the lens tube
    block(38, 11.8, 30, 7.6, jacket, light, 0.4),
    Array.from({ length: 11 }, (_, i) => `<rect x="${n(40 + i * 2.5)}" y="11.8" width="1" height="7.6" fill="${shade(jacket)}"/>${p ? `<rect x="${n(40 + i * 2.5)}" y="11.8" width="1" height="0.7" fill="${beam}" opacity="0.6"/>` : ''}`).join(''),
    // the cell slung under
    block(42, 19.4, 14, 3.6, p ? '#2b3038' : HAZARD, light, 0.3),
    p ? charge(43.4, 20.8, 7, 6, beam) : `<rect x="47" y="19.2" width="2.4" height="4" fill="${TAPE}" opacity="0.75"/>`,
    // the bare tube and the emitter
    block(68, 13.2, 12, 4.8, dark, light, 0.3),
    emitter(80, 15.6, 4, beam, light),
  ].join('');
}

// --- 5. Lighthouse (round 2, drawn from the owner's reference picture, 2026-12-10): a bullpup blaster. A fat drum shroud with a
// perforated vent ring at its front, yellow pinstripes and a row of cooling slots; a short emitter tube with a big lit lens and a thin
// aiming diode under it; a holo sight on top; the cell a cylinder dropped in behind the grip, as a bullpup's magazine. Street: gunmetal
// with chipped stripes and a dull lens. Verified: deep blue-black, the stripes lit, the sight and slots lit.
export function lighthouse({ tier, light, neon }) {
  const p = pro(tier);
  const body = p ? '#1f2433' : '#4a505c';
  const dark = p ? '#121519' : '#2b3038';
  const stripe = p ? '#f2c94c' : '#b8963a';
  const beam = beamColour(tier, neon);
  const lens = mix(beam, '#ffffff', 0.55);
  return [
    // rear receiver with a grille, and the butt
    block(16, 10, 22, 10, dark, light, 0.5),
    Array.from({ length: 4 }, (_, i) => Array.from({ length: 2 }, (_, j) => `<circle cx="${n(19 + i * 1.6)}" cy="${n(13 + j * 1.6)}" r="0.45" fill="${BG}"/>`).join('')).join(''),
    // the cell behind the grip: a cylinder dropped in from below, a yellow band round it
    block(28, 18.6, 4.4, 9.6, p ? '#9aa1ab' : '#7c838d', light, 0.5),
    `<rect x="28" y="24.6" width="4.4" height="1.4" fill="${stripe}"/>`,
    p ? `<rect x="29.4" y="19.4" width="1.6" height="4" fill="${beam}" opacity="0.8"/>` : '',
    // grip and trigger, forward of the cell
    poly([[36, 18], [41.6, 18], [40.4, 26.6], [35.4, 26.2]], dark),
    `<path d="M42 18.2 Q42.6 20.8 45 20.4" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // the drum shroud
    block(36, 7.6, 36, 11.4, body, light, 2.6),
    // pinstripes: two together, one apart
    [46, 48, 57].map((x) => poly([[x, 7.6], [x + 1, 7.6], [x + 2.2, 19], [x + 1.2, 19]], stripe, p ? '' : ' opacity="0.7"')).join(''),
    // cooling slots along the side, lit on the pro
    Array.from({ length: 8 }, (_, i) => `<rect x="${n(50 + i * 1.6)}" y="12.6" width="0.8" height="3.6" fill="${BG}"/>${p ? `<rect x="${n(50 + i * 1.6)}" y="12.6" width="0.8" height="0.6" fill="${beam}" opacity="0.7"/>` : ''}`).join(''),
    // the perforated vent ring at the front of the shroud
    poly([[64, 8.4], [71, 8.8], [71, 18.2], [64, 18.6]], mix(body, BG, 0.35)),
    Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => `<circle cx="${n(65 + i * 1.6)}" cy="${n(10 + j * 1.8)}" r="0.42" fill="${BG}"/>`).join('')).join(''),
    // a short rail on the side and the angled foregrip guard under the shroud
    `<rect x="52" y="17.4" width="9" height="1.2" fill="${dark}"/>`,
    poly([[56, 19], [71, 19], [68, 23.4], [60, 23.4]], dark), poly([[56, 19], [71, 19], [70.6, 19.8], [56.6, 19.8]], lit(dark, light, 0.5)),
    // holo sight on top
    `<rect x="31" y="5.6" width="1" height="4.4" fill="${dark}"/><rect x="37" y="5.6" width="1" height="4.4" fill="${dark}"/>`,
    `<path d="M31.5 5.6 Q34.5 3 37.5 5.6" stroke="${p ? beam : '#9aa1ab'}" stroke-width="0.6" fill="none"${p ? '' : ' opacity="0.6"'}/>`,
    // the emitter tube and its lens; the aiming diode under it
    block(72, 9.6, 10, 7, '#3a404b', light, 1),
    block(70, 18.4, 12, 2.2, '#9aa1ab', light, 1),
    `<circle cx="82.4" cy="19.5" r="0.8" fill="${lit('#c9ced6', light, 0.5)}"/>`,
    `<ellipse cx="82.2" cy="13.1" rx="1.4" ry="3.4" fill="${beam}" opacity="0.25"/>`,
    `<ellipse cx="82.2" cy="13.1" rx="0.9" ry="3" fill="${p ? lens : mix('#c9ced6', beam, 0.35)}"/>`,
    p ? `<ellipse cx="82.2" cy="13.1" rx="2.4" ry="5" fill="${beam}" opacity="0.12"/>` : '',
  ].join('');
}

/** The cell: a power brick, the laser's magazine, in the 64×64 square (one bag cell). Street: a salvaged delivery-drone battery in
 * hazard yellow and tape. Pro: a clip-in cell with a lit charge window. */
export function cell({ tier, light, neon }) {
  const p = pro(tier);
  const fill = p ? '#22262e' : HAZARD;
  const beam = beamColour(tier, neon);
  return [
    poly([[18, 22], [44, 18], [48, 40], [22, 44]], fill),
    poly([[18, 22], [44, 18], [44.6, 21], [18.6, 25]], lit(fill, light, 0.5)),
    poly([[21.4, 41], [47.4, 37], [48, 40], [22, 44]], shade(fill)),
    // contacts
    `<rect x="26" y="16.6" width="3" height="3" fill="#9aa1ab" transform="rotate(-9 27.5 18)"/><rect x="35" y="15.2" width="3" height="3" fill="#9aa1ab" transform="rotate(-9 36.5 16.7)"/>`,
    p ? poly([[24, 28], [40, 25.6], [41.4, 33], [25.4, 35.4]], BG) + [0, 1, 2, 3, 4].map((i) => poly([[25.2 + i * 3.1, 28.6 - i * 0.46], [27.6 + i * 3.1, 28.2 - i * 0.46], [28.6 + i * 3.1, 34.2 - i * 0.46], [26.2 + i * 3.1, 34.6 - i * 0.46]], i < 4 ? beam : '#2b3038', ' opacity="0.85"')).join('')
      : `<path d="M21 30 L46 26 M22 36 L47 32" stroke="${BG}" stroke-width="2.2" opacity="0.65"/>` + poly([[30, 20], [34, 19.4], [38.4, 41.4], [34.4, 42]], TAPE, ' opacity="0.75"')
        + `<path d="M23.4 38.6 l3 -0.4" stroke="#ff3d5f" stroke-width="0.9"/><text x="24" y="31" font-size="4" fill="${BG}" font-family="sans-serif" transform="rotate(-9 24 31)">DLV</text>`,
  ].join('');
}

export const FRAMES = [
  { id: 'lighthouse', name: 'Lighthouse', kind: 'bullpup blaster (round 2, the owner\'s reference)', tiers: ['standard', 'verified'], shape: lighthouse,
    line: 'Drawn from the owner\'s picture: a fat drum shroud with a perforated vent ring at the front, two yellow pinstripes and a third, a row of cooling slots, a short emitter with a big lit lens and a thin aiming diode under it, a holo sight, and the cell dropped in behind the grip like a bullpup\'s magazine. Street: gunmetal, chipped stripes, a dull lens. Verified: blue-black, lit stripes, a lit sight and slots.' },
  { id: 'torch', name: 'Torch', kind: 'breaker-yard cutter', tiers: ['standard', 'verified'], shape: torch,
    line: 'A cutting torch from the Docks\' breaker yards with a trigger grip bolted on. The fattest beam and the shortest reach. Street: yard orange, a stencilled plate, a hazard cell taped under the barrel, a coiled lead. Verified: stripped and blacked, a clip-in cell, a charge bar on the body.' },
  { id: 'strobe', name: 'Strobe', kind: 'slab blaster', tiers: ['standard', 'verified'], shape: strobe,
    line: 'The common one: a printed slab with a ring emitter and fins along the top. The cell sits in the grip behind a window, so you can see how much is left. Street: grey polymer, a cracked window. Verified: graphite, a lit seam, fins that glow after a long beam.' },
  { id: 'prism', name: 'Prism', kind: 'lens-stack blaster (pro only)', tiers: ['white', 'black'], shape: prism,
    line: 'Pro only, like the smart sidearms and the Railwire. One sculpted shell, a glass window over the lens stack (three crystals the beam is tuned through) and a crystal tip. The thinnest beam: the one that banks cleanest.' },
  { id: 'longline', name: 'Longline', kind: 'survey carbine', tiers: ['standard', 'verified'], shape: longline,
    line: 'A carbine: a long lens tube in a finned cooling jacket, a frame stock, the cell slung underneath and a bank sight on top, a small mirror head that reads the room\'s hard surfaces and draws the bounce in the runner\'s optic. Street: a rebuilt survey laser, olive and tape. Verified: black, lit fins, a lit bank sight.' },
];
