// Small details on everything in the armoury that isn't a gun or a bow (2026-12-22, after ui/gundetail.js; ART.md "Small details on
// weapons and gear"): the nunchaku, drones, decks, vests, trauma and ghost kits, breaching charges and implants. ui/art.js keeps the plain
// drawings; each calls its function here last, with its own colours, for flat shapes laid on top. Same rules as the guns: flat colour, the
// light from the right, no outlines, no gradients, nothing random. The long drawings are 96×32, the square ones 64×64.
import { mix } from './art.js';
import { BG, STEEL, BRASS, chequer, clip, dim, glint, line, n, rect, ribs, screw, seam, up } from './gundetail.js';

/** What the pieces need: the light, the glow colour, whether it is a pro item, an id for its clips. */
export const toolCtx = (light, neon, pro, id) => ({ light, neon, pro, id, lit: (col, t = 0.45) => mix(col, light, t) });

// --- pieces ----------------------------------------------------------------------------------------------------------------------------
/** A row of stitches in cloth. */
const stitch = (d, col, c, w = 0.4) => line(d, c.lit(col, 0.45), w, ' stroke-dasharray="1.3 1"');
/** A fold or cut: dark, its lower side lit. */
const cut = (d, col, c, w = 0.4) => line(d, dim(col, 0.65), w) + line(d, c.lit(col, 0.3), n(w * 0.6), ` transform="translate(${n(w * 0.7)} ${n(w * 0.7)})"`);
/** A cable's ribs along its own path. */
const cable = (d, col, c, w = 0.7) => line(d, mix(col, '#76839a', 0.34), n(w * 1.5)) + line(d, c.lit(col, 0.4), w, ' stroke-dasharray="0.5 0.9"');
/** A buckle on a strap. */
const buckle = (x, y, w, h, col, c) => rect(x, y, w, h, c.lit(STEEL, 0.15)) + rect(x + w * 0.22, y + h * 0.25, w * 0.56, h * 0.5, dim(col, 0.55));
/** A press stud. */
const stud = (x, y, r, c, col = STEEL) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${dim(col, 0.5)}"/><circle cx="${n(x + r * 0.15)}" cy="${n(y - r * 0.15)}" r="${n(r * 0.6)}" fill="${c.lit(col, 0.45)}"/>`;
/** Light caught on the right of a tube standing up. */
const shine = (x, y, h, w = 0.5, o = 0.7) => line(`M${n(x)} ${n(y)} v${n(h)}`, '#ffffff', w, ` opacity="${o}" stroke-linecap="round"`);
/** A lens: a ring round it and a hard arc of light. */
const lens = (x, y, r, c) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c.lit(STEEL, 0.2)}" stroke-width="${n(r * 0.16)}"/>` + line(`M${n(x + r * 0.1)} ${n(y - r * 0.68)} A${n(r * 0.7)} ${n(r * 0.7)} 0 0 1 ${n(x + r * 0.68)} ${n(y - r * 0.1)}`, '#ffffff', n(r * 0.14), ' opacity="0.7"');
const many = (xs, f) => xs.map(f).join('');

// --- the nunchaku ----------------------------------------------------------------------------------------------------------------------
/** One rod, inside its own rotation. */
export function rodDetail(c, x, y, len, { rod, cap }, chainEnd) {
  const pro = c.pro; const e = x + len;
  const out = [rect(x + 0.4, y - 1.4, len - 0.8, pro ? 0.7 : 1, up(rod, 0.1))];
  // The far half is cut for grip; the street rods' tape shows its edges; the pro rods have collars either side of the lit channel.
  const k0 = pro ? x + 1.2 : x + 16.4; const k1 = pro ? x + 1.2 : e - 4;
  if (!pro) out.push(clip(`${c.id}${chainEnd > 0 ? 'l' : 'r'}`, `M${n(k0)} ${n(y - 2.4)} H${n(k1)} V${n(y + 2.4)} H${n(k0)} Z`, chequer(k0 - 2, y - 2.4, k1 + 2, y + 2.4, rod)), many([k0 - 0.7, k1 + 0.4], (a) => rect(a, y - 2.6, 0.35, 5.2, dim(rod, 0.65)) + rect(a + 0.35, y - 2.6, 0.2, 5.2, c.lit(rod, 0.5))));
  if (!pro) out.push(many([0, 1, 2], (i) => rect(x + 5.9 + i * 3.4, y - 2.8, 0.3, 5.6, '#a87422') + line(`M${n(x + 4.5 + i * 3.4)} ${n(y - 2.7)} l0.5 5.4`, '#ffd98a', 0.2, ' opacity="0.8"')));
  if (pro) out.push(many([0.3, 0.68], (t) => { const a = x + len * t; return rect(a, y - 2.6, 1.7, 5.2, dim(rod, 0.4)) + rect(a + 1.45, y - 2.6, 0.25, 5.2, c.lit(rod, 0.55)) + rect(a, y - 2.6, 1.7, 0.4, c.lit(rod, 0.6)) + screw(a + 0.8, y, 0.5, STEEL, c); }));
  // Turned caps: a groove, a lit edge, a pin.
  out.push(many([x - 2.4, e - 0.2], (a) => rect(a + 0.7, y - 3, 0.3, 6, dim(cap, 0.65)) + rect(a + 1, y - 3, 0.2, 6, c.lit(cap, 0.5)) + rect(a + 2.3, y - 2.6, 0.28, 5.2, c.lit(cap, 0.6))));
  // The swivel the chain hangs from.
  const s = chainEnd > 0 ? e + 2.3 : x - 3.6;
  out.push(rect(s, y - 1.1, 1.3, 2.2, c.lit(STEEL, 0.1)), rect(s, y - 1.1, 1.3, 0.5, c.lit(STEEL, 0.6)), rect(s, y + 0.6, 1.3, 0.5, dim(STEEL, 0.5)));
  return out.join('');
}
/** Light and shade on the chain's links. */
export const chainDetail = (c, links) => links.map(([x, y], i) => { const r = i % 2 ? 0.9 : 1.3; return line(`M${n(x - 0.2)} ${n(y - r)} A1.9 ${r} 0 0 1 ${n(x + 1.9)} ${n(y)}`, '#ffffff', 0.3, ' opacity="0.65"') + line(`M${n(x - 1.8)} ${n(y + 0.2)} A1.9 ${r} 0 0 0 ${n(x + 0.6)} ${n(y + r)}`, dim(STEEL, 0.7), 0.35); }).join('');

// --- drones ----------------------------------------------------------------------------------------------------------------------------
export function quadDetail(c, { body, dark, arm }) {
  const pack = c.pro ? '#262b34' : '#3a3f47';
  return [
    // Blades caught in the blur, the motors' cooling slots, the arms' bolts and undersides.
    many([18, 78], (x) => `<path d="M${x} 8.7 L${x - 10.5} 8 L${x - 10.5} 8.7 Z M${x} 9.1 L${x + 10.5} 9.2 L${x + 10.5} 9.9 Z" fill="${c.lit('#7c8592', 0.3)}" opacity="0.75"/>` + rect(x - 0.7, 7.9, 1.4, 0.6, c.lit(STEEL, 0.4)) + many([-1.5, -0.5, 0.5, 1.5], (d) => rect(x + d - 0.18, 10.6, 0.36, 1.5, BG)) + rect(x + 2.1, 10.2, 0.3, 2.2, c.lit(dark, 0.5))),
    line('M18.4 12.4 L30 16.8 M77.6 12.4 L66 16.8', dim(arm, 0.6), 0.35), screw(29.4, 15.6, 0.6, STEEL, c), screw(66.4, 15.4, 0.6, STEEL, c),
    // The battery: a strap, its end plate, the charge lights.
    rect(44.6, 9.4, 2.2, 3.3, dim(pack, 0.6)), rect(46.5, 9.4, 0.3, 3.3, c.lit(pack, 0.5)), buckle(44.4, 10.4, 2.6, 1.3, pack, c), seam(54.6, 10.4, 54.6, 12.3, pack, c), many([0, 1, 2], (i) => rect(39 + i * 1.3, 11, 0.8, 0.7, i < 2 ? '#5fe0a5' : dim(pack, 0.5))),
    // The pod: its top plane, the hatch, a nose seam, vents, screws.
    `<path d="M30.2 14.6 L66.8 14.4 L66.9 15.4 L30.1 15.8 Z" fill="${up(body, 0.1)}"/>`, seam(34.6, 14.6, 34.6, 19.5, body, c), seam(61.4, 14.4, 61.4, 19.5, body, c), many([0, 1, 2], (i) => rect(57 + i * 1.2, 17.6, 0.6, 1.6, BG) + rect(57.6 + i * 1.2, 17.6, 0.2, 1.6, c.lit(body, 0.5))), screw(32.4, 17.8, 0.5, STEEL, c), screw(63.4, 17.4, 0.5, STEEL, c), line('M66.2 14.8 Q66.8 16.6 66 18', c.lit(body, 0.5), 0.35),
    // The gimbal: its yoke, the lens's ring; braces and rubber feet on the legs.
    rect(53.4, 21, 3.2, 0.8, c.lit(dark, 0.4)), seam(56.6, 23, 56.6, 26.2, dark, c), screw(54.2, 24.8, 0.5, STEEL, c), lens(59.4, 24.5, 1.7, c),
    line('M36.7 24 L49 24', dark, 0.5), line('M36.7 23.8 L49 23.8', c.lit(dark, 0.4), 0.2), many([33, 48.2], (x) => rect(x, 27.9, 4.2, 0.35, dim(STEEL, 0.6)) + rect(x + 2.4, 27.1, 1.8, 0.25, c.lit(dark, 0.6))),
  ].join('');
}
export function kiteDetail(c, { wing, dark }) {
  return [
    line('M16 8.4 L24.4 8.1 M22 10.8 L32.8 10.2', dim(wing, 0.75), 0.28),
    // The body: a nose cone, a battery hatch, rivets, a shade line underneath.
    seam(79.6, 15.2, 79.6, 19, wing, c), line('M46 15.9 L62 15.4 L62 17.6 L46 18 Z', dim(wing, 0.55), 0.3), line('M46 18.3 L62.3 17.9', c.lit(wing, 0.45), 0.2), screw(47.2, 17, 0.4, STEEL, c), screw(60.8, 16.5, 0.4, STEEL, c), many([22, 27, 32, 37, 66, 70], (x) => screw(x, 17 - (x - 14) * 0.012, 0.32, STEEL, c)), line('M20 18.5 L70 19.2', dim(wing, 0.5), 0.35),
    // The near wing: ribs, the flap and its hinges.
    line('M35 20.6 L49 21.4 M29.8 23.6 L41 24.3', dim(wing, 0.5), 0.28), line('M34.8 20.9 L48.4 21.7 M29.6 23.9 L40.4 24.6', c.lit(wing, 0.35), 0.18), line('M27.6 27 L52.4 18.6', dim(wing, 0.65), 0.3), many([[32, 25.6], [40, 22.9], [48, 20.2]], ([x, y]) => rect(x, y - 0.5, 1.2, 1, c.lit(STEEL, 0.1)) + rect(x, y - 0.5, 1.2, 0.3, c.lit(STEEL, 0.6))),
    // Tail: the rudder's hinge, the motor's fins, a blade in the blur.
    line('M14 9.2 L18.2 15.4', c.lit(dark, 0.4), 0.28), ribs(9.4, 13.4, 15.8, 1.9, 4, dark, c), line('M7.6 10.8 V22.6', c.lit('#7c8592', 0.4), 0.4, ' opacity="0.8"'), rect(6.7, 16.1, 1.7, 1.2, c.lit(STEEL, 0.3)),
    lens(76.4, 20.4, 1.2, c),
  ].join('');
}
export function ductDetail(c, { shell, dark }) {
  const band = (t) => [23 + 50 * t, 14.4 + 7.2 * t * (1 - t)];
  return [
    // The grille's hub and rings, blades under it.
    many([[-15, 0.7], [-9, -0.6], [9, 0.6], [15, -0.7]], ([d, e]) => line(`M48 8.4 L${48 + d} ${n(8.4 + e)}`, c.lit('#7c8592', 0.3), 0.5, ' opacity="0.7"')), `<ellipse cx="48" cy="8.4" rx="12" ry="1.3" fill="none" stroke="${dark}" stroke-width="0.4"/><ellipse cx="48" cy="8.4" rx="3.4" ry="0.8" fill="${dark}"/>`, line('M46 7.9 Q48 7.4 50.6 8', c.lit(dark, 0.6), 0.3),
    // Shroud plates, bolts along the band, an intake.
    seam(37, 9.6, 36.6, 14.8, shell, c), seam(61, 9.8, 61.4, 14.6, shell, c), seam(37, 18.6, 37.2, 21.6, shell, c), seam(60.8, 18.4, 60.6, 21.4, shell, c), many([0.08, 0.24, 0.4, 0.58, 0.74, 0.88], (t) => { const [x, y] = band(t); return screw(x, y, 0.5, STEEL, c); }), many([0, 1, 2, 3], (i) => rect(50.4 + i * 1.9, 11 - i * 0.05, 1.1, 2.8, BG) + rect(51.5 + i * 1.9, 11 - i * 0.05, 0.22, 2.8, c.lit(shell, 0.5))),
    line('M72.4 11.4 L73.4 18.2', c.lit(shell, 0.5), 0.35),
    lens(76.4, 14.7, 1.8, c), seam(72.4, 13, 72.4, 16.8, dark, c),
    many([31, 63], (x) => rect(x, 21.2, 2.4, 1.2, c.lit(dark, 0.2)) + rect(x, 21.2, 2.4, 0.3, c.lit(dark, 0.6))), many([27, 63], (x) => rect(x + 3, 26.6, 4, 0.25, c.lit(dark, 0.6))),
  ].join('');
}

// --- decks -----------------------------------------------------------------------------------------------------------------------------
/** Key legends: one small mark a key, in one path. */
const legends = (pts, col) => line(pts.map(([x, y], i) => `M${n(x)} ${n(y)} h${[1.2, 0.7, 1.6][i % 3]}`).join(' '), col, 0.32, ' opacity="0.7"');
export function slabDetail(c, { shell, dark }) {
  const keys = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) keys.push([18.7 + r * 1.2 + k * 4.2, 20.2 + r * 2.6]);
  const glow = c.pro ? c.neon : '#5fe0a5';
  return [
    // The screen: more on it, a shine, a camera, its bezel's screws and hinges.
    line('M57 7.4 h6 M57 11.4 h9 M43 13 h20', glow, 0.4, ' opacity="0.5"'), rect(62, 8.9, 3.4, 1.4, glow, ' opacity="0.45"'), `<path d="M63 5.4 L66.6 5.4 L61.4 14.6 L57.8 14.6 Z" fill="#ffffff" opacity="0.06"/>`, `<circle cx="55" cy="4.7" r="0.35" fill="${c.lit(STEEL, 0.4)}"/>`, many([43, 63], (x) => rect(x, 15.4, 4, 1.8, c.lit(dark, 0.2)) + rect(x, 15.4, 4, 0.4, c.lit(dark, 0.6)) + screw(x + 2, 16.4, 0.42, STEEL, c)),
    legends(keys, c.pro ? '#aeb8c6' : '#d8cfba'),
    // A dial and two faders on the bare end, a grille, corner screws.
    `<circle cx="73" cy="22.4" r="2" fill="${dim(shell, 0.55)}"/><circle cx="73.1" cy="22.2" r="1.5" fill="${c.lit(dark, 0.25)}"/>`, line('M73.1 22.2 L74 21.1', c.lit(STEEL, 0.5), 0.4), many([0, 1], (i) => rect(77.4 + i * 2.2, 21.6, 0.5, 4, BG) + rect(76.9 + i * 2.2, 22.4 + i * 1.6, 1.5, 0.8, c.lit(STEEL, 0.25))), line('M68.6 25.6 h7', dim(shell, 0.6), 0.5, ' stroke-dasharray="0.5 0.5"'), screw(15.6, 18.8, 0.42, STEEL, c), screw(12.6, 26.3, 0.42, STEEL, c), screw(83, 26.3, 0.42, STEEL, c),
    // Ports in the front edge; the cable's coils and the jack's rings.
    many([[20, 3.4], [25, 3.4], [30, 1.4]], ([x, w]) => rect(x, 27.9, w, 1.4, BG) + rect(x, 29.3, w, 0.25, c.lit(shell, 0.45))),
    cable('M86 24 q5 -1 4 -5 q-1 -4 2 -6 q3 -2 2 -6', dark, c), rect(92.4, 5, 2.4, 0.3, dim(STEEL, 0.6)), rect(92.4, 6, 2.4, 0.3, dim(STEEL, 0.6)), rect(93.1, 2.8, 1, 0.25, dim(STEEL, 0.6)),
  ].join('');
}
export function caseDetail(c, { shell, dark }) {
  const keys = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) keys.push([21.7 + k * 4.1 + r * 0.6, 20.45 + r * 1.9]);
  const glow = c.pro ? c.neon : '#5fe0a5';
  return [
    // The lid: a rubber seal, corner caps, a shine and more on the screen, hinges.
    line('M23.6 4.4 H68.4 V15.8 H23.6 Z', dim(shell, 0.6), 0.35), many([[22, 1], [70, -1]], ([x, s]) => `<path d="M${x} 2.6 h${3 * s} l${-3 * s} 3 Z" fill="${c.lit(shell, 0.35)}"/>` + screw(x + 0.95 * s, 3.5, 0.35, STEEL, c)), line('M27 13.4 h18 M27 14.3 h7', glow, 0.35, ' opacity="0.5"'), '<path d="M46 5 L50 5 L44.6 15 L40.6 15 Z" fill="#ffffff" opacity="0.06"/>', many([28, 60], (x) => rect(x, 16.2, 5, 1.8, c.lit(dark, 0.2)) + rect(x, 16.2, 5, 0.4, c.lit(dark, 0.6)) + screw(x + 2.5, 17.2, 0.4, STEEL, c)),
    legends(keys, '#aeb8c6'),
    // The board: the chip's legs, solder, a small capacitor; screws and the latch.
    many([0, 1, 2, 3], (i) => rect(66.6 + i * 0.85, 20.6, 0.4, 0.6, BRASS) + rect(66.6 + i * 0.85, 23.8, 0.4, 0.6, BRASS)), many([[59, 24.4], [61, 24.4], [63, 24.4], [59, 21]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="0.35" fill="${c.lit(BRASS, 0.5)}"/>`), rect(70.4, 20, 1, 1.8, '#3d6fa8'), rect(71.1, 20, 0.25, 1.8, '#a9c6e8'), screw(18.4, 26.8, 0.42, STEEL, c), screw(74, 26.8, 0.42, STEEL, c), rect(44.4, 28.2, 3.2, 0.8, BG), rect(43, 27.6, 6, 0.35, c.lit(STEEL, 0.4)), many([20, 68], (x) => rect(x, 30, 4, 0.8, dim(dark, 0.4))),
    cable('M73 17 L81.6 3.7', dark, c, 0.5), rect(72, 16.2, 2.4, 1.4, c.lit(STEEL, 0.1)),
  ].join('');
}
export function brickDetail(c, { shell, dark }) {
  const keys = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) keys.push([48.4 + k * 4.6, 13.9 + r * 4.2]);
  const glow = c.pro ? c.neon : '#5fe0a5';
  return [
    // The screen in its bezel, more on it; the keys' legends; the shell's join, screws and speaker.
    line('M19.4 24.6 H44.6 V10.6', c.lit(shell, 0.4), 0.3), line('M19.4 24.6 V10.4 H44.6', dim(shell, 0.6), 0.35), rect(35.6, 13.2, 5, 2, glow, ' opacity="0.35"'), line('M36 19.6 l1.4 -1 l1.2 1.6 l1.4 -2.2 l1.6 1.4', glow, 0.4, ' opacity="0.7"'), '<path d="M37 11 L40.4 11 L33.6 24 L30.2 24 Z" fill="#ffffff" opacity="0.06"/>',
    legends(keys, c.pro ? '#aeb8c6' : '#d8cfba'), seam(46, 9.6, 46, 26.8, shell, c), many([[18, 10.2], [62, 10.2], [18, 25.8], [62, 25.8]], ([x, y]) => screw(x, y, 0.5, STEEL, c)), line('M48.6 25.2 h9.6', dim(shell, 0.7), 0.6, ' stroke-dasharray="0.6 0.6"'), line('M63.6 13 V23', c.lit(shell, 0.5), 0.35),
    rect(56.8, 7.2, 2.6, 1.2, c.lit(STEEL, 0.1)), rect(56.8, 7.2, 2.6, 0.3, c.lit(STEEL, 0.6)), cable('M58.6 7 L62 1.6', dark, c, 0.5),
    cable('M64 20 q8 0 9 4 q1 4 6 3 q5 -1 6 -6', dark, c), rect(63.6, 18.9, 1.6, 2.2, c.lit(STEEL, 0.1)), many([17.6, 18.7, 19.8], (y) => rect(83.6, y, 3, 0.3, dim(STEEL, 0.6))),
  ].join('');
}

// --- vests -----------------------------------------------------------------------------------------------------------------------------
export function carrierDetail(c, { cloth, dark }) {
  const pouch = (x, col) => cut(`M${x + 0.4} 47.6 H${x + 9.6}`, col, c, 0.5) + stitch(`M${x + 1.2} 52.6 H${x + 8.8}`, col, c, 0.35) + stud(x + 5, 46.2, 0.9, c);
  return [
    // Straps: buckles and stitches. The plate pocket: a stitched seam, corner bolts, the loop patch.
    many([20.6, 38.6], (x) => buckle(x, 9, 5, 2.6, cloth, c) + stitch(`M${x + 1} 12.4 h3`, cloth, c, 0.35)), stitch('M22.6 20.6 H41.4 V32.6 M22.6 20.6 V32.6', dark, c, 0.35), rect(25, 21.6, 14, 1, up(dark, 0.12)), rect(25, 21.6, 14, 0.35, c.lit(dark, 0.4)), many([[23.4, 33], [40.6, 33]], ([x, y]) => stud(x, y, 0.6, c)),
    // Webbing stitched down in loops, clear of the pouches.
    line(many([18, 22, 26, 30, 34, 38, 42, 46], (x) => `M${x} 37.8 v2.4 M${x} 41.2 v2.4 `) + 'M30 44.6 v2.4 M34 44.6 v2.4', c.lit(cloth, 0.35), 0.4), line('M16 38.4 H48 M16 41.8 H48', c.lit(cloth, 0.22), 0.3),
    pouch(17, c.pro ? '#363e4b' : '#6b5a3a'), pouch(37, c.pro ? '#363e4b' : '#4a5340'),
    stitch('M15.4 20 V54 M48.6 20 V54', cloth, c, 0.35), rect(29, 50, 6, 3.4, dim(cloth, 0.4)), line('M30 51.2 h4 M30 52.4 h2.6', c.lit(cloth, 0.5), 0.35),
  ].join('');
}
export function jacketDetail(c, { cloth, dark }) {
  return [
    many([24, 31, 38, 45, 52], (y) => stitch(`M19.4 ${y + 0.9} H30.6 M33.4 ${y + 0.9} H44.6`, cloth, c, 0.3)),
    // The zip's pull, the collar's stitching and studs, shoulder and cuff seams.
    rect(31, 19.6, 2, 3.4, c.lit(STEEL, 0.3)), rect(31.6, 21, 0.8, 1.4, dim(STEEL, 0.6)), stitch('M28.4 7.6 L30 12.6 M35.6 7.6 L34 12.6', dark, c, 0.35), stud(30, 14, 0.6, c), stud(34, 14, 0.6, c),
    cut('M18.4 27.6 L20.6 12.4', cloth, c), cut('M45.6 27.6 L43.4 12.4', cloth, c), cut('M7 43.6 L15.4 45.4', cloth, c, 0.5), cut('M57 43.6 L48.6 45.4', cloth, c, 0.5), stud(12.6, 47, 0.6, c), stud(51.4, 47, 0.6, c),
    // Padded elbow, slanted pockets, the hem.
    cut('M9.6 30 L16.6 31.6 M9 33.4 L16 35', cloth, c), cut('M21 48.4 L27.6 50', cloth, c, 0.6), cut('M43 48.4 L36.4 50', cloth, c, 0.6), rect(18, 56.4, 28, 0.4, dim(cloth, 0.6)), stitch('M18.6 57.3 H45.4', cloth, c, 0.3),
  ].join('');
}
export function weaveDetail(c, { cloth }) {
  let d = ''; for (let r = 0; r < 7; r++) for (let k = 0; k < 6 - (r % 2); k++) if (c.pro || r < 3 || r > 5 || k < 2) d += `M${n(19.9 + k * 5 + (r % 2) * 2.5)} ${n(20.2 + r * 4.6)} l1.8 1.1 v2 `;
  return [
    line(d, c.lit(cloth, 0.4), 0.3, ' opacity="0.8"'),
    // The neck's ribbing, sleeve seams, side seams, the hem's stitches and a care tag.
    line(many([27, 28.6, 30.2, 31.8, 33.4, 35, 36.6], (x) => `M${x} 6.8 v2.6 `), dim(cloth, 0.55), 0.4), cut('M25 10 Q32 12.6 39 10', cloth, c), stitch('M17.6 13.6 L16.8 55.6 M46.4 13.6 L47.8 55.6', cloth, c, 0.35), stitch('M15 55 H49', cloth, c, 0.35), rect(43.6, 51.4, 2.6, 3.4, '#e9e3cf', ' opacity="0.85"'), line('M44.1 52.6 h1.6 M44.1 53.6 h1.1', '#4a4f58', 0.3),
  ].join('');
}

// --- trauma kits -----------------------------------------------------------------------------------------------------------------------
const cross = (x, y, r, col) => `<path d="M${x} ${y - r} V${y + r} M${x - r} ${y} H${x + r}" stroke="${col}" stroke-width="0.5"/>`;
export function bagDetail(c, { cloth }) {
  return [
    // The handle's wrap and its rings; the zip's teeth and two pulls.
    many([-5, -3, -1, 1, 3, 5], (d) => line(`M${32 + d} ${n(12.4 + d * d * 0.045)} v3`, dim(cloth, 0.6), 0.5) + line(`M${32.5 + d} ${n(12.4 + d * d * 0.045)} v3`, c.lit(cloth, 0.4), 0.25)), many([15, 49], (x) => buckle(x - 2, 23.4, 4, 2.6, cloth, c)),
    line('M9 31 H55', c.lit(STEEL, 0.3), 0.6, ' stroke-dasharray="0.6 0.6"'), many([20, 45], (x) => rect(x, 30.4, 2, 1.4, c.lit(STEEL, 0.3)) + rect(x + 0.5, 31.8, 1, 2.4, MED)),
    // The patch stitched on, a mesh pocket, the seams.
    line('M25 35 H39 V47 H25 Z', c.pro ? c.lit('#262b33', 0.5) : '#a79f88', 0.35, ' stroke-dasharray="1.2 0.9"'),
    clip(c.id, 'M43.4 38 H53.4 V50 H43.4 Z', rect(43.4, 38, 10, 12, dim(cloth, 0.3)) + line(many([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (i) => `M${33 + i * 2} 38 l12 12 M${43 + i * 2} 38 l-12 12 `), c.lit(cloth, 0.25), 0.3)), rect(43.4, 38, 10, 1, c.lit(cloth, 0.35)), stitch('M10 28 V52 M54 28 V52', cloth, c, 0.35), stitch('M11 52.8 H53', cloth, c, 0.3), rect(12, 35, 7.4, 4, dim(cloth, 0.35)), line('M13 36.4 h5.4 M13 37.7 h3.6', c.lit(cloth, 0.5), 0.4),
  ].join('');
}
const MED = '#e8484f'; // as ui/art.js MED_RED
export function boxDetail(c, { shell, foam }) {
  const x0 = (i) => 12 + i * 5.4;
  return [
    // Lid: corner screws, ribs, the hinges. Case: foam cuts, screws, the latch.
    many([[12, 8], [52, 8], [12, 23.6], [52, 23.6]], ([x, y]) => screw(x, y, 0.7, STEEL, c)), line('M16.4 21.6 H47.6', c.lit(shell, 0.4), 0.4), many([13, 45], (x) => rect(x, 24.6, 6, 2.6, c.lit(STEEL, 0.05)) + rect(x, 24.6, 6, 0.6, c.lit(STEEL, 0.55)) + screw(x + 3, 26, 0.5, STEEL, c)),
    line('M10 29.6 H54.4', c.lit(foam, 0.3), 0.4), many([[7.6, 28.6], [56.4, 28.6], [56.4, 54]], ([x, y]) => screw(x, y, 0.6, STEEL, c)), rect(28, 53, 8, 3, c.lit(STEEL, 0.05)), rect(28, 53, 8, 0.6, c.lit(STEEL, 0.55)), rect(30, 54.4, 4, 0.8, dim(STEEL, 0.7)),
    // Ampoules: glass, labels, a line of liquid. The bandage's turns. The scissors' rivet and loops.
    many([0, 1, 2, 3], (i) => shine(x0(i) + 2.8, 36.4, 10.6) + rect(x0(i), 39.4, 3.6, 4, '#ffffff', ' opacity="0.75"') + line(`M${n(x0(i) + 0.6)} 40.8 h2.2 M${n(x0(i) + 0.6)} 42 h1.5`, '#5a616b', 0.3) + rect(x0(i), 45.6, 3.6, 0.4, dim('#cfd3d9', 0.45))),
    many([4.6, 3.6, 2.8], (r) => `<circle cx="42" cy="36" r="${r}" fill="none" stroke="#b9ae98" stroke-width="0.35"/>`), line('M46.6 38.6 l2.6 1.6 l-1 1.6 l-3 -1.8', '#efe8dc', 1),
    line('M36 43.4 L50 50.4', c.lit(STEEL, 0.5), 0.35), screw(43, 47.5, 0.9, STEEL, c), many([44.4, 50.8], (y) => `<circle cx="35.6" cy="${y}" r="1.5" fill="none" stroke="${MED}" stroke-width="0.9"/>`),
  ].join('');
}
export function rollDetail(c, { cloth }) {
  return [
    stitch('M7.4 12.6 V52.4 M56.6 12.6 V52.4', cloth, c, 0.4), stitch('M8 30.2 H56 M8 34 H56', cloth, c, 0.3),
    many([0, 1, 2, 3], (i) => stitch(`M${n(9.6 + i * 12.4)} 23 h9.8`, cloth, c, 0.35)),
    // Syringes: plungers, marks, glass. The tourniquet's edge, the bandage's turns.
    many([11, 16], (x) => shine(x + 2.3, 17, 9) + line(`M${x + 0.3} 19 h1.1 M${x + 0.3} 21 h1.1 M${x + 0.3} 23 h1.1 M${x + 0.3} 25 h1.1`, '#5a616b', 0.35)), line('M25 28 q3.4 -12 6.4 0', '#ffd0a0', 0.5), rect(26.6, 19.6, 3, 1.6, dim('#ff9a3d', 0.35)), many([4, 3], (r) => `<circle cx="44" cy="22" r="${r}" fill="none" stroke="#b5ac94" stroke-width="0.4"/>`), line('M48.6 24.2 l3.6 2.2', '#e9e2cf', 1.4),
    // The torch's grip, the scissors' rivet and loops, the packet's crimped edge.
    many([40.4, 42, 43.6, 45.2], (y) => rect(12, y, 3, 0.4, dim('#8a93a6', 0.6))), shine(14.4, 38, 11, 0.4), line('M22.8 36.2 L32.4 49.6', '#ffffff', 0.35, ' opacity="0.6"'), screw(27, 43, 0.9, STEEL, c), many([22, 32], (x) => `<circle cx="${x}" cy="50.6" r="1.5" fill="none" stroke="${MED}" stroke-width="0.9"/>`), line('M38.8 37.4 H51.2 M38.8 48.8 H51.2', '#a79f88', 0.6, ' stroke-dasharray="0.6 0.6"'),
    // The ties it rolls up with.
    rect(55, 20, 3, 1.8, dim(cloth, 0.55)), buckle(55.2, 19.4, 2.4, 3, cloth, c), rect(55, 42, 3, 1.8, dim(cloth, 0.55)), buckle(55.2, 41.4, 2.4, 3, cloth, c),
  ].join('');
}
export function medGunDetail(c, { shell, dark }) {
  const glow = c.pro ? c.neon : '#5fe0a5';
  return [
    rect(11, 34.6, 38, 1.4, dim(shell, 0.18)), seam(12, 35, 48.6, 35, shell, c), many([[12.8, 21.4], [47.8, 21.4], [12.8, 32.6]], ([x, y]) => screw(x, y, 0.7, STEEL, c)),
    line('M17 24.4 h16 M17 30.6 h16 M21 22.6 v9.8 M27 22.6 v9.8', glow, 0.2, ' opacity="0.35"'), '<path d="M27 22 L31 22 L25.6 33 L21.6 33 Z" fill="#ffffff" opacity="0.07"/>', line('M15.6 33.4 H34.4 V21.8', c.lit(shell, 0.4), 0.35),
    // The cartridge: its marks and clip. Vents, the nozzle's rings, the trigger.
    line('M38 27.2 h4 M38 28.6 h2.8', '#5a616b', 0.4), rect(37, 21.4, 8, 0.8, c.lit(STEEL, 0.2)), many([0, 1, 2, 3], (i) => rect(37 + i * 2.2, 31.6, 1.2, 2, dim(shell, 0.75))), rect(51.6, 24.6, 0.5, 6.8, c.lit(dark, 0.5)), rect(54, 25.2, 0.5, 5.6, c.lit(dark, 0.5)), rect(57.4, 26, 0.5, 4, c.lit(STEEL, 0.4)), line('M24 38 q1.4 1.8 0.4 3.6', c.lit(STEEL, 0.3), 0.9, ' stroke-linecap="round"'),
    many(c.pro ? [42, 44.4, 46.8, 49.2, 51.6] : [48, 53], (y) => line(`M${n(13.4 - (y - 36) * 0.18)} ${y} l6 0.7`, c.lit(dark, 0.35), 0.4)), rect(10.4, 54.2, 7.8, 0.5, c.lit(dark, 0.5)), line('M21.4 37 L17.6 55', c.lit(dark, 0.45), 0.4),
  ].join('');
}

// --- ghost kits ------------------------------------------------------------------------------------------------------------------------
export function pickRollDetail(c, { leather, steel }) {
  return [
    stitch('M7.6 10.6 V53.6 M56.4 10.6 V53.6', leather, c, 0.4), stitch('M8 30.6 H56 M8 34 H56', leather, c, 0.3), many([[9, 11.4], [55, 11.4], [9, 52.8]], ([x, y]) => stud(x, y, 0.8, c, BRASS)),
    // The elastic across the picks, their polished edges, ribbed handles.
    rect(9.6, 19.4, 42, 2, dim(leather, 0.5)), rect(9.6, 19.4, 42, 0.45, c.lit(leather, 0.35)), many([17, 25, 33, 41], (x) => stitch(`M${x} 19.6 v1.8`, leather, c, 0.4)), many([0, 1, 2, 3], (i) => line(`M${n(13.4 + i * 8)} 18.8 V14`, '#ffffff', 0.35, ' opacity="0.7"') + many([25.4, 26.8, 28.2], (y) => rect(11.2 + i * 8, y, 3.6, 0.4, c.lit('#2b2f36', 0.4)))),
    // Tension bars, the bypass board's chip, tracks and wires.
    many([0, 1, 2], (i) => line(`M${n(11.4 + i * 3)} 51.4 L${n(22.4 + i * 5)} 36.6`, '#ffffff', 0.35, ' opacity="0.55"')), rect(8.6, 44.6, 20, 1.8, dim(leather, 0.5), ' opacity="0.9"'), many([0, 1, 2, 3], (i) => rect(39 + i * 1.4, 39.6, 0.6, 0.8, steel) + rect(39 + i * 1.4, 44.4, 0.6, 0.8, steel)), line('M44.4 42.4 h3 v3.4 h4 M41 45.2 v1.4 h4', c.pro ? dim(c.neon, 0.4) : '#8fd0a8', 0.35), stud(52.2, 39.8, 0.6, c), stud(52.2, 45.6, 0.6, c), line('M36 45 q-3 1 -4 4', '#ff3d5f', 0.7), line('M36 47 q-2 1.4 -2.4 3.6', '#2b5fa8', 0.7),
  ].join('');
}
export function decoderDetail(c, { shell }) {
  const glow = c.pro ? c.neon : '#5fe0a5';
  return [
    // The padlock: a polished shackle, its maker's plate, rivets.
    line('M48 14.6 a8 8 0 0 1 7.4 7.4 v4', '#ffffff', 0.6, ' opacity="0.6"'), many([[36.6, 28], [57.4, 28], [57.4, 44.6]], ([x, y]) => screw(x, y, 0.8, STEEL, c)), rect(42.4, 27.7, 9.4, 2.4, dim('#5a5f68', 0.35)), line('M43.6 28.9 h7', c.lit(STEEL, 0.4), 0.4), `<circle cx="47" cy="35" r="3.8" fill="none" stroke="${c.lit(STEEL, 0.2)}" stroke-width="0.5"/>`,
    // The decoder: screws, more on the display, a notched dial, keys, the probe's collar.
    many([[6.4, 31], [29.6, 31]], ([x, y]) => screw(x, y, 0.7, STEEL, c)), line('M10 42 h4 M16 42 h9', glow, 0.6, ' opacity="0.5"'), '<path d="M20 32 L23.4 32 L18.4 44 L15 44 Z" fill="#ffffff" opacity="0.07"/>', line('M7.6 44.4 H28.4 V31.8', c.lit(shell, 0.4), 0.4),
    many([0, 1, 2, 3, 4, 5, 6, 7], (i) => { const t = (i * Math.PI) / 4 + 0.2; return line(`M${n(18 + Math.cos(t) * 3.1)} ${n(51 + Math.sin(t) * 3.1)} L${n(18 + Math.cos(t) * 3.9)} ${n(51 + Math.sin(t) * 3.9)}`, dim(shell, 0.75), 0.5); }), `<circle cx="18" cy="51" r="4" fill="none" stroke="${c.lit(shell, 0.3)}" stroke-width="0.4"/>`, many([[25, 48.4], [25, 51.8], [8, 48.4], [8, 51.8]], ([x, y]) => rect(x, y, 3, 2, dim(shell, 0.55)) + rect(x, y, 3, 0.5, c.lit(shell, 0.45))), rect(30.6, 40.8, 2.6, 2.4, c.lit(STEEL, 0.1)), rect(30.6, 40.8, 2.6, 0.6, c.lit(STEEL, 0.6)), rect(38, 41.4, 0.6, 1.2, dim(STEEL, 0.6)),
  ].join('');
}
export function veilDetail(c, { cloth }) {
  return [
    // Damping cells quilted through the cloth, faint; the folds' lit sides; the hood's hem and drawstring.
    clip(c.id, 'M20 38 Q32 43 45 38 L56 49 Q44 56 32 56 Q20 56 8 49 Z', line(many([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], (i) => `M${-6 + i * 5} 36 l22 22 M${8 + i * 5} 36 l-22 22 `), c.lit(cloth, 0.3), 0.3, ' opacity="0.55"')), c.pro ? '' : rect(40, 44, 8, 5, '#c69a48', ' transform="rotate(20 44 46)"'),
    many([16, 26, 38, 48], (x) => line(`M${x + 0.7} 36 Q${x + (x < 32 ? -1.3 : 2.7)} 46 ${x + (x < 32 ? -3.3 : 4.7)} 55`, c.lit(cloth, 0.3), 0.4)), stitch('M22.8 14 Q32 4.4 41.2 14 Q41.4 25 32 27.4 Q22.6 25 22.8 14', cloth, c, 0.4), line('M29.4 27 Q28 31 28.8 35 M34.6 27 Q36 31 35.2 35', c.lit(STEEL, 0.1), 0.5), rect(28, 34.6, 1.6, 2.4, c.lit(STEEL, 0.3)), rect(34.4, 34.6, 1.6, 2.4, c.lit(STEEL, 0.3)),
    stitch('M8 49.4 Q21 56.4 32 56.4 Q43 56.4 56 49.4', cloth, c, 0.4), cut('M21 17 Q15 29 9.4 45', cloth, c, 0.4),
  ].join('');
}
export function blinderDetail(c, { shell }) {
  const ring = (k, r, f, off = 0) => many(Array.from({ length: k }, (_, i) => (i / k) * Math.PI * 2 + off), (t) => f(38 + Math.cos(t) * r, 26 + Math.sin(t) * r, t));
  return [
    // The housing: a knurled edge, four screws, the reflector's rim; each diode's hot spot; the lens.
    ring(28, 13.4, (x, y, t) => line(`M${n(x)} ${n(y)} L${n(x - Math.cos(t))} ${n(y - Math.sin(t))}`, dim(shell, 0.7), 0.4)), ring(4, 11.4, (x, y) => screw(x, y, 0.8, STEEL, c), Math.PI / 4), `<circle cx="38" cy="26" r="9" fill="none" stroke="${c.lit(shell, 0.4)}" stroke-width="0.5"/>`, ring(8, 6.4, (x, y) => `<circle cx="${n(x + 0.25)}" cy="${n(y - 0.25)}" r="0.45" fill="#ffffff"/>`), ring(8, 6.4, (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.5" fill="none" stroke="${dim(STEEL, 0.5)}" stroke-width="0.3"/>`), lens(38, 26, 2.8, c),
    // The handle: ribs, a lit edge, the lanyard's hole.
    many(c.pro ? [0, 1, 3] : [3], (i) => line(`M${n(17 + i * 2.6)} ${n(41.6 + i * 2.6)} l7 -7`, c.lit(shell, 0.35), 0.5)), line('M35.4 42.4 L26 51.4', c.lit(shell, 0.5), 0.5), `<circle cx="25" cy="48.6" r="1.1" fill="${BG}"/>`,
  ].join('');
}

// --- breaching charges and implants ----------------------------------------------------------------------------------------------------
export function chargesDetail(c, { canvas, putty }) {
  return [
    many([[15.4, 22.6], [33.8, 22]], ([x, y]) => line(`M${x} ${y} h8 M${x} ${y + 1.4} h5.4`, dim(putty, 0.55), 0.4)), cut('M22 15.4 V19 M40.6 13.4 V18', putty, c, 0.3), many([11.8, 52.2], (x) => buckle(x - 2, 24.6, 4, 2.8, canvas, c)),
    stitch('M9.6 28.6 V52.4 M54.4 28.6 V52.4', canvas, c, 0.4), stitch('M10 34.4 H54', canvas, c, 0.35), stud(16, 30, 0.9, c, BRASS), stud(48, 30, 0.9, c, BRASS), rect(28, 28, 8, 4, dim(canvas, 0.35)), line('M29 29.4 h6 M29 30.7 h4', c.lit(canvas, 0.5), 0.4),
    // The cord's lit turns and its tie; the detonator's screws, guard and aerial.
    line('M21.6 37.2 A6.6 6.6 0 0 1 27.4 42.6 M21.4 40.4 A3.4 3.4 0 0 1 24.2 43', '#ffc08a', 0.45), rect(19.8, 35.8, 2.4, 3, dim(canvas, 0.55)), many([[37.4, 38.6], [48.6, 38.6], [37.4, 46.6], [48.6, 46.6]], ([x, y]) => screw(x, y, 0.6, STEEL, c)), `<circle cx="43" cy="42.5" r="2.9" fill="none" stroke="${c.lit(STEEL, 0.1)}" stroke-width="0.6"/>`, glint(43.9, 41.4, 0.9), rect(49, 33.6, 0.7, 3.6, c.lit(STEEL, 0.3)),
  ].join('');
}
export function harnessDetail(c, { node }) {
  return many([0, 1, 2, 3, 4, 5], (i) => { const y = 14 + i * 6.6; const x = 26 + Math.sin((i / 5) * Math.PI) * 3.2; return cut(`M${n(x - 1.8)} ${n(y - 1.6)} v3.4`, node, c, 0.35) + screw(x - 3.2, y + 0.2, 0.55, STEEL, c) + rect(x + 0.2, y - 0.8, 2.6, 1.6, BG) + rect(x + 0.6, y - 0.4, 0.8, 0.8, c.pro ? c.neon : '#5fe0a5') + rect(x + 3.9, y - 1.6, 0.4, 3.4, c.lit(node, 0.5)) + many([-7.2, 6.4], (d) => `<circle cx="${n(x + d + 0.4)}" cy="${n(y + 2.3)}" r="0.6" fill="${BRASS}"/>`); })
    + (c.pro ? '' : rect(24.4, 49.6, 3.4, 2.2, c.lit(STEEL, 0.05)) + rect(24.4, 49.6, 3.4, 0.6, c.lit(STEEL, 0.6)) + many([25, 26, 27], (x) => rect(x - 0.2, 51.8, 0.5, 1.4, BRASS))); // the plug at its foot (a pro one stands on its tray)
}
export function sleeveDetail(c, { mesh }) {
  return [
    clip(c.id, 'M15 17 L40 13 Q45 15 45 22 L43 41 Q39 45 34 43 L17 39 Q11 30 15 17 Z', line(many([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (i) => `M${12 + i * 3.6} 12 l-2 34 `), dim(mesh, 0.4), 0.3)),
    many([[20, 22], [30, 20], [24, 32], [36, 30]], ([x, y]) => rect(x, y, 5, 5, c.pro ? '#c9ccd3' : '#a8a294', ' rx="0.8"') + `<circle cx="${x + 2.5}" cy="${y + 2.5}" r="1.5" fill="none" stroke="#5a616b" stroke-width="0.4"/><circle cx="${x + 2.5}" cy="${y + 2.5}" r="0.5" fill="${BRASS}"/>` + rect(x + 0.6, y + 0.3, 3.8, 0.5, '#ffffff', ' opacity="0.7"') + rect(x + 0.4, y + 4.4, 4.2, 0.4, dim(STEEL, 0.6))),
    stitch('M15.4 18 L40 14 M17 38.4 L34 42.4 Q38.6 43.8 42.4 40.6', mesh, c, 0.4), cable('M44 36 Q52 38 52 45', mesh, c, 0.9), rect(50.4, 46.4, 3.6, 0.4, dim(STEEL, 0.6)), rect(50.4, 47.8, 3.6, 0.4, dim(STEEL, 0.6)),
  ].join('');
}
export function chipDetail(c, { body }) {
  const pins = [0, 1, 2, 3, 4];
  return [
    many(pins, (i) => rect(18 + i * 6, 10, 0.6, 3, '#f3dc9a') + rect(18 + i * 6, 43, 0.6, 3, '#f3dc9a') + rect(42.4, 17 + i * 6, 3.4, 0.5, '#f3dc9a') + rect(10.4, 17 + i * 6, 2.6, 0.5, '#f3dc9a')),
    // Tracks from the pins to the die, solder, small parts, the die's screws and its corner mark.
    line('M18 14.6 v2 l1.6 1.8 M24 14.6 v3.8 M36 14.6 v3.8 M14.8 24 h3.6 M14.8 36 h2 l1.6 -1.4 M41.6 24 h-4 M41.6 30 h-4 M24 41.6 v-4 M30 41.6 v-4', c.pro ? dim(c.neon, 0.45) : BRASS, 0.4), many([[16, 40], [40, 40], [40, 16]], ([x, y]) => stud(x, y, 0.8, c, BRASS)), rect(33.6, 39, 3, 1.4, '#8a5a3a'), rect(34.3, 39, 1.6, 1.4, '#d8cfba'), rect(15.2, 28.4, 1.4, 3, '#8a5a3a'), rect(15.2, 29.1, 1.4, 1.6, '#d8cfba'),
    many([[20.6, 21.6], [35.4, 21.6], [20.6, 35], [35.4, 35]].slice(0, c.pro ? 4 : 2), ([x, y]) => screw(x, y, 0.6, STEEL, c)), rect(36.4, 20, 0.4, 16, c.lit(c.pro ? '#3a414b' : '#8a929c', 0.6)), `<path d="M13.4 13.4 h3 l-3 3 Z" fill="${c.lit(body, 0.5)}"/>`,
  ].join('');
}
export function budDetail(c, { shell }) {
  return [
    cut('M16.4 38 Q13.8 26 18.4 20.4', shell, c, 0.45), many([0, 1, 2], (r) => many([0, 1, 2], (k) => `<circle cx="${n(33 + k * 1.8)}" cy="${n(29 + r * 1.8)}" r="0.5" fill="${dim(shell, 0.8)}"/>`)), screw(41, 25.4, 0.8, STEEL, c), screw(19, 34.6, 0.7, STEEL, c), many([0, 1, 2], (i) => rect(17.8 + i * 1.9, 39.2 - i * 0.6, 1.1, 2.2, BRASS)), 
    cable('M24 43 Q34 50 45.4 40.6', shell, c, 0.6), rect(45, 37.6, 4, 0.4, dim(STEEL, 0.6)), rect(45, 39.2, 4, 0.4, dim(STEEL, 0.6)),
  ].join('');
}
