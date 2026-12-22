// Mockup (2026-12-16): the shotgun, a new weapon archetype (owner, 2026-12-09: "if it's close it can do a lot of damage but far away
// it's bad"; 2026-12-13 and 2026-12-16: a real cone, from cover by default, stepping out the runner's call). Drawn like every gear
// drawing (ART.md "Gear", docs/UI-SKIN.md "Gear drawings"): flat colour, hard light from the right, no outlines, a lit band on each
// part's top edge and a navy shadow underneath. Each shotgun lies in the 96×32 frame, muzzle to the right as the rifle does; a box of
// shells is a one-cell item in the 64×64 square. Not in the game: if a frame is picked, these move into src/ui/ beside the other guns.
import { mix } from '../../../src/ui/art.js';

const SHADOW = '#1b2340'; // as ui/art.js
const TAPE = '#f2b544';
const HAZARD = '#e0b830';
const BG = '#0d1016';
const BRASS = '#c9a04a';
const n = (v) => Math.round(v * 100) / 100;
const lit = (c, light, t = 0.45) => mix(c, light, t);
const shade = (c) => mix(c, SHADOW, 0.45);
const pro = (tier) => tier !== 'standard';

/** A box with a lit band on top and a shaded band underneath. */
function block(x, y, w, h, fill, light, r = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}"/>`
    + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${lit(fill, light, 0.5)}"/>`
    + `<rect x="${n(x)}" y="${n(y + h - b)}" width="${n(w)}" height="${n(b)}" rx="${Math.min(r, b / 2)}" fill="${shade(fill)}"/>`;
}
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
const glow = (d, c, w = 0.7) => `<path d="${d}" stroke="${c}" stroke-width="${w * 3}" opacity="0.18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${n(r * 2.2)}" fill="${c}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
/** Tape wrapped round a part: a few pale bands, a little crooked. */
const tape = (x, y, w, h, k = 3) => Array.from({ length: k }, (_, i) => `<rect x="${n(x + i * (w / k))}" y="${n(y - 0.2)}" width="${n(w / k - 0.5)}" height="${n(h + 0.4)}" fill="${TAPE}" opacity="${0.55 + (i % 2) * 0.15}" transform="rotate(${i % 2 ? 4 : -3} ${n(x + i * (w / k))} ${n(y + h / 2)})"/>`).join('');
/** The shell readout (pro): a short row of pips on the receiver, lit for the shells left, in the carrier's chrome colour. */
const readout = (x, y, segs, on, c) => `<rect x="${n(x - 0.6)}" y="${n(y - 0.6)}" width="${n(segs * 1.6 + 0.6)}" height="2" fill="${BG}"/>`
  + Array.from({ length: segs }, (_, i) => `<rect x="${n(x + i * 1.6)}" y="${y}" width="1.1" height="0.8" fill="${i < on ? c : '#2b3038'}"/>`).join('');
/** The choke ring (pro): a magnetic collar at the muzzle that shapes the spread; its ring is lit, the cone the shooter's optic shows. */
function choke(x, y, h, light, c) {
  return block(x, y - h / 2, 3, h, '#1d2026', light, 0.4) + `<rect x="${n(x + 0.9)}" y="${n(y - h / 2 + 0.3)}" width="0.6" height="${n(h - 0.6)}" fill="${c}"/>`
    + `<rect x="${n(x + 0.6)}" y="${n(y - h / 2 - 0.6)}" width="1.2" height="${n(h + 1.2)}" fill="${c}" opacity="0.16"/>`;
}
/** A barrel: a long tube with a lit top line, ending at x + w. */
const barrel = (x, y, w, h, fill, light) => block(x, y, w, h, fill, light, h / 2);

// --- 1. Gangway (round 1's Ferryman, renamed 2026-12-16: the Ferryman is a canon client): the pump gun, a full stock and a tube magazine under the barrel. The ferries out of the Docks kept one by the gangway
// for boarders; the name stuck. Street: dark wood gone grey at the edges, a taped stock, a bare grey receiver, a wooden pump. Verified:
// black polymer, a ribbed pump, the shell readout on the receiver and a choke ring at the muzzle in the carrier's chrome colour.
export function gangway({ tier, light, neon }) {
  const p = pro(tier);
  const wood = p ? '#24282f' : '#5a3a26';
  const metal = p ? '#2b3038' : '#7c838d';
  const dark = p ? '#15181d' : '#3a3f47';
  return [
    // stock: a wedge from the butt to the grip
    poly([[4, 12.6], [27, 13.2], [29, 18.6], [24, 19.4], [4, 22.2]], wood),
    poly([[4, 12.6], [27, 13.2], [27.2, 14], [4, 13.6]], lit(wood, light, 0.45)),
    block(3, 12.4, 2.2, 10, dark, light, 0.4), // butt pad
    p ? `<path d="M8 15.2 L22 15.6" stroke="${neon}" stroke-width="0.35" opacity="0.6"/>` : tape(10, 13.6, 8, 7.6, 3),
    // grip and trigger
    poly([[24, 18.6], [30, 18.4], [28.4, 25.6], [23.6, 25]], wood),
    `<path d="M30.6 18.8 Q31 21.6 33.6 21.2" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // receiver
    block(28, 11.6, 17, 7.8, metal, light, 0.6),
    p ? readout(31, 14.2, 6, 4, neon) : `<rect x="34" y="13.6" width="6" height="2.4" fill="${dark}"/><path d="M34.6 14.8 h4.8" stroke="${shade(metal)}" stroke-width="0.4"/>`,
    // barrel over the tube magazine
    barrel(45, 11.8, p ? 41 : 44, 3.2, metal, light),
    block(45, 15.4, 31, 3, dark, light, 1.4),
    `<rect x="${p ? 84 : 87.4}" y="12.2" width="1.2" height="0.9" fill="${lit(metal, light, 0.7)}"/>`, // the bead
    // the pump
    block(54, 14.6, 15, 5, wood, light, 1),
    p ? [57, 59.4, 61.8, 64.2, 66.6].map((x) => `<rect x="${x}" y="15.4" width="0.9" height="3.4" fill="${shade(wood)}"/>`).join('') : `<path d="M56 16 h11 M56 18 h11" stroke="${shade(wood)}" stroke-width="0.4" opacity="0.7"/>`,
    p ? choke(86, 13.4, 4.4, light, neon) : '',
  ].join('');
}

// --- 2. Two Doors: the sawn-off double, a break-action with both barrels cut short and the stock cut to a grip. Small enough for a coat;
// "two doors" for the two shells, and for what it does to one. Street: blued steel gone brown, a hacksaw-ragged muzzle, wire round the
// grip. Verified: black lacquer with gold scroll on the action, a red cord and a jade bead on the lever, both muzzles crowned clean, a
// lit band down the rib.
export function twoDoors({ tier, light, neon }) {
  const p = pro(tier);
  const steel = p ? '#1e2126' : '#5b5048';
  const grip = p ? '#3a1416' : '#4a3020';
  const end = p ? 74 : 71;
  return [
    // pistol grip, cut from the stock
    poly([[20, 15], [33, 14.4], [33.6, 19.4], [28, 20.4], [22.4, 27.4], [17.6, 26.2], [21, 19.6]], grip),
    poly([[20, 15], [33, 14.4], [33.1, 15.2], [20.4, 15.8]], lit(grip, light, 0.45)),
    p ? '' : `<path d="M20.4 21 L24.6 21.8 M19.8 22.6 L24 23.4 M19.2 24.2 L23.4 25" stroke="#9aa0a8" stroke-width="0.45" opacity="0.8"/>`,
    `<path d="M34 19.8 Q34.4 22.6 37 22.2" stroke="${shade(steel)}" stroke-width="0.7" fill="none"/>`,
    // the action (where it breaks) and the lever on top
    block(32, 11, 10, 9.6, steel, light, 0.6),
    p ? `<path d="M33.6 15.6 q1.8 -1.4 3.6 0 t3.6 0" stroke="#c9a04a" stroke-width="0.35" fill="none" opacity="0.85"/>` : '',
    poly([[33, 11], [37, 9], [38.4, 9.6], [35, 11.4]], shade(steel)),
    p ? `<path d="M37.8 9.4 L39.4 6.4" stroke="#c23a3a" stroke-width="0.5"/>${dot(39.6, 5.8, 0.7, '#5fc29a')}` : '', // the cord and jade bead hang off the lever
    // two barrels, one over the other, and the hinge pin
    barrel(42, 11.2, end - 42, 4, steel, light),
    barrel(42, 15.4, end - 42, 4, steel, light),
    `<circle cx="43.4" cy="19" r="0.9" fill="${shade(steel)}"/>`,
    p ? glow(`M43 11.1 L${end - 1} 11.1`, neon, 0.4) : '',
    // muzzles: crowned clean, or ragged from a hacksaw
    p ? `<rect x="${end - 0.8}" y="11.2" width="0.8" height="8.2" fill="${lit(steel, light, 0.6)}"/>`
      : poly([[end, 11.2], [end + 0.8, 12.4], [end - 0.2, 13.4], [end + 0.6, 14.6], [end, 15.4], [end + 0.7, 16.6], [end - 0.3, 17.8], [end + 0.5, 19.4], [end - 1, 19.4], [end - 1, 11.2]], shade(steel)),
  ].join('');
}

// --- 3. Typhoon: the drum-fed auto, a boxy bullpup with a fat drum under it and a vented shroud. What a crew buys when the room is
// full. Street: printed grey with a hazard-yellow drum taped in, chevrons on the shroud. Verified: carbon black, a count window in the
// drum lit in the chrome colour, a red dot on top.
export function typhoon({ tier, light, neon }) {
  const p = pro(tier);
  const body = p ? '#22262e' : '#6d737c';
  const dark = p ? '#121519' : '#2b3038';
  const drum = p ? '#3a3f47' : HAZARD;
  return [
    // stock end and body (bullpup: the drum sits behind the grip)
    block(8, 10.6, 6, 10.4, dark, light, 1),
    block(13, 10, 34, 9.6, body, light, 0.8),
    p ? '' : `<path d="M16 10 L19 19.6 M21 10 L24 19.6" stroke="${shade(body)}" stroke-width="0.6" opacity="0.5"/>`,
    // drum
    `<circle cx="22" cy="22.4" r="6.6" fill="${drum}"/><path d="M15.6 21 A6.6 6.6 0 0 1 28.4 21" stroke="${lit(drum, light, 0.5)}" stroke-width="0.8" fill="none"/>`,
    `<circle cx="22" cy="22.4" r="2.2" fill="${shade(drum)}"/>`,
    p ? `<rect x="24.6" y="24.4" width="3" height="1.4" fill="${BG}"/><rect x="25" y="24.7" width="2.2" height="0.8" fill="${neon}"/>` : `<rect x="20.6" y="15.4" width="2.4" height="13.4" fill="#3a3f47" opacity="0.85" transform="rotate(-8 21.8 22)"/>`,
    // grip and trigger ahead of the drum
    poly([[31, 19.6], [36.4, 19.6], [35, 26.8], [30.4, 26.4]], dark),
    `<path d="M37 19.8 Q37.6 22.4 40.2 22" stroke="${dark}" stroke-width="0.7" fill="none"/>`,
    // shroud with vents, the barrel's mouth past it
    block(47, 10.8, 28, 7.6, dark, light, 0.8),
    [50, 54, 58, 62, 66, 70].map((x) => `<rect x="${x}" y="12.6" width="2" height="1.6" fill="${BG}"/>`).join(''),
    p ? '' : `<path d="M50 16.6 l2 -1.4 l2 1.4 M55 16.6 l2 -1.4 l2 1.4" stroke="${HAZARD}" stroke-width="0.5" fill="none"/>`,
    barrel(75, 12, 9, 5.2, body, light),
    `<rect x="83.4" y="12" width="0.8" height="5.2" fill="${shade(body)}"/>`,
    // top: a carry rail, a red dot on the pro
    block(18, 8.2, 22, 1.8, dark, light),
    p ? `${block(30, 5.4, 7, 2.8, '#1d2026', light, 0.4)}${dot(36.4, 6.8, 0.5, '#ff3d5f')}` : '',
  ].join('');
}

// --- 4. Duckbill (pro only, like the Railwire and the Prism): a clinic shell with a flattened mouth that throws the spread sideways,
// a fan, not a circle, and three choke rings down the barrel that tighten or open it. The cone on the round screen is the cone in its
// optic. Clinic white or black.
export function duckbill({ tier, light, neon }) {
  const white = tier === 'white';
  const shell = white ? '#d9dde3' : '#1b1e24';
  const seam = white ? '#9aa2ad' : '#2e333c';
  return [
    // a smooth one-piece shell: stock, body and grip
    poly([[6, 13.2], [40, 11.6], [46, 12], [46, 19.4], [36, 19.6], [33.4, 26.4], [28.4, 26], [29.4, 19.8], [6, 21]], shell),
    poly([[6, 13.2], [40, 11.6], [46, 12], [46, 12.8], [40, 12.4], [6, 14]], lit(shell, light, 0.5)),
    `<path d="M14 13 L14 20.6 M29.8 19.8 L36 19.6" stroke="${seam}" stroke-width="0.4"/>`,
    `<path d="M37 19.8 Q37.4 22.4 40 22" stroke="${seam}" stroke-width="0.7" fill="none"/>`,
    readout(18, 15.4, 5, 5, neon),
    // the barrel with three choke rings
    barrel(46, 13, 30, 4, white ? '#b8bec7' : '#2b3038', light),
    choke(52, 15, 5, light, neon), choke(60, 15, 5, light, neon), choke(68, 15, 5, light, neon),
    // the duckbill: a flat mouth flaring top and bottom
    poly([[76, 13], [86, 10.6], [86, 19.4], [76, 17]], white ? '#c7ccd4' : '#24282f'),
    poly([[76, 13], [86, 10.6], [86, 11.4], [76, 13.8]], lit(white ? '#c7ccd4' : '#24282f', light, 0.55)),
    `<rect x="85.4" y="10.6" width="0.8" height="8.8" fill="${neon}" opacity="0.8"/>`,
    glow('M86.8 11.4 L86.8 18.6', neon, 0.3),
  ].join('');
}

// --- Shells (the one-cell square): a box of the street's brass reloads or the pro's lit-band shells, a few standing out of it.
export function shells({ tier, light, neon }) {
  const p = pro(tier);
  const box = p ? '#22262e' : '#7a5a3a';
  const hull = p ? '#2b3038' : '#a8352e';
  const one = (x, y, h) => block(x, y, 7, h, hull, light, 0.6) + block(x, y + h, 7, 4, BRASS, light, 0.4)
    + (p ? `<rect x="${x}" y="${n(y + h * 0.4)}" width="7" height="1" fill="${neon}"/>` : '');
  return [
    one(16, 14, 14), one(25, 10, 16), one(34, 15, 13), one(43, 12, 15),
    block(10, 32, 44, 22, box, light, 0.8),
    p ? `<rect x="14" y="38" width="20" height="2" fill="${neon}" opacity="0.8"/>` : `<rect x="14" y="37" width="22" height="8" fill="#e9e3cf" opacity="0.85"/><path d="M16 39.6 h14 M16 42 h10" stroke="#2b3038" stroke-width="0.8"/>`,
    p ? '' : tape(38, 32, 12, 22, 2),
  ].join('');
}

/** A spent shell where it fell: the hull split at the crimp, the brass scuffed (the lab's pick: one kicks out on every blast). */
export function spentShell({ light }) {
  return [
    `<g transform="rotate(-24 48 16)">${block(40, 12, 12, 6, '#a8352e', light, 0.6)}${block(52, 12, 4, 6, BRASS, light, 0.4)}`,
    poly([[40, 12], [37, 10.6], [38.4, 15], [37, 19.4], [40, 18]], '#8a2b26'), '</g>',
    `<ellipse cx="48" cy="24" rx="12" ry="1.4" fill="#000" opacity="0.35"/>`,
  ].join('');
}

export const FRAMES = [
  { id: 'gangway', name: 'Gangway', kind: 'pump gun', draw: gangway, tiers: ['standard', 'verified'],
    line: 'The common one. The ferries out of the Docks kept a pump gun by the gangway for boarders, and the name stuck. Street: dark wood gone grey, a taped stock, a wooden pump. Verified: black polymer, a ribbed pump, the shell readout on the receiver, a choke ring at the muzzle.' },
  { id: 'twoDoors', name: 'Two Doors', kind: 'sawn-off double', draw: twoDoors, tiers: ['standard', 'verified'],
    line: 'Both barrels cut short and the stock cut to a grip: it goes under a coat. Two doors for the two shells, and for what it does to one. Street: blued steel gone brown, a hacksaw-ragged muzzle, wire round the grip. Verified: black lacquer, gold scroll, a red cord and a jade bead on the lever.' },
  { id: 'typhoon', name: 'Typhoon', kind: 'drum-fed auto', draw: typhoon, tiers: ['standard', 'verified'],
    line: 'A boxy bullpup with a fat drum behind the grip and a vented shroud: what a crew carries when the room is full. Street: printed grey, a hazard-yellow drum taped in, chevrons. Verified: carbon black, a lit count window in the drum, a red dot.' },
  { id: 'duckbill', name: 'Duckbill', kind: 'clinic fan gun · pro only', draw: duckbill, tiers: ['white', 'black'],
    line: 'Clinic work, sold under the counter. A flattened mouth throws the spread out sideways, a fan rather than a circle, and three choke rings down the barrel tighten or open it. The cone on the round screen is the cone in its optic. Clinic white or black.' },
];
