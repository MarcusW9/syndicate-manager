// Small details on the weapons (2026-12-22, after the portraits' ui/facedetail.js; ART.md "Small details on weapons and gear"). The plain drawings
// in ui/art.js, gunparts.js, shotgunart.js, linerart.js and bowart.js stay as they are; with `c.detail` on, each calls in here for flat
// shapes laid over a part at its own depth: planes, seams, screws, ports, triggers, bores. Same hand as the guns: flat colour, the city's
// light from the right, navy shade, no outlines, no gradients. Looks only, and nothing here is random. Off for the figures in the
// building's side view, where a gun is a few pixels long.
import { mix } from './art.js';

const SHADOW = '#1b2340'; // as ui/art.js
export const BG = '#0d1016';
export const STEEL = '#9aa3b0';
export const BRASS = '#c9a04a';
export const n = (v) => Math.round(v * 100) / 100;
export const dim = (col, t = 0.45) => mix(col, SHADOW, t);
export const up = (col, t = 0.08) => mix(col, '#ffffff', t);

/** A near-black colour raised just clear of the frame's own dark, in order (the darkest most), so black guns keep their shape (much over 0.26 and they all come out one shade). */
export function lift(col) {
  if (!/^#[0-9a-f]{6}$/i.test(col ?? '')) return col;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  return l >= 52 ? col : mix(col, '#76839a', ((52 - l) / 52) * 0.26);
}
/** A finish with its near-blacks lifted (every colour in it; words and flags pass through). */
export const liftAll = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? lift(v) : v]));

// --- the pieces everything is made of ------------------------------------------------------------------------------------------------
export const rect = (x, y, w, h, fill, extra = '') => (w > 0 && h > 0 ? `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>` : '');
export const line = (d, col, w = 0.3, extra = '') => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"${extra}/>`;
/** A screw or pin: a dark seat, the head, its slot, a catch of light on the upper right. */
export const screw = (x, y, r, col, c) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${dim(col, 0.65)}"/><circle cx="${n(x + r * 0.12)}" cy="${n(y - r * 0.12)}" r="${n(r * 0.72)}" fill="${c.lit(col, 0.35)}"/>${line(`M${n(x - r * 0.42)} ${n(y + r * 0.3)} L${n(x + r * 0.5)} ${n(y - r * 0.5)}`, dim(col, 0.7), n(r * 0.26))}`;
/** A seam: where two plates meet. Dark, with the lower plate's edge catching the light. */
export const seam = (x0, y0, x1, y1, col, c) => line(`M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}`, dim(col, 0.7), 0.28)
  + line(x0 === x1 ? `M${n(x0 + 0.27)} ${n(y0)} V${n(y1)}` : `M${n(x0)} ${n(y0 + 0.27)} L${n(x1)} ${n(y1 + 0.27)}`, c.lit(col, 0.3), 0.2);
/** The lower lip of an opening, lit. */
const lip = (x, y, w, col, c) => rect(x, y, w, 0.28, c.lit(col, 0.5));
/** An ejection port: a dark opening, the bolt in it, a lit lower lip. */
const port = (x, y, w, h, col, c) => rect(x, y, w, h, BG) + rect(x + w * 0.12, y + h * 0.22, w * 0.8, h * 0.5, dim(STEEL, 0.3)) + rect(x + w * 0.12, y + h * 0.22, w * 0.8, h * 0.18, c.lit(STEEL, 0.35))
  + rect(x + w * 0.55, y + h * 0.22, 0.25, h * 0.5, dim(STEEL, 0.75)) + lip(x, y + h, w, col, c);
/** Fine ribs across a box: a dark cut and a lit edge each. */
export const ribs = (x0, x1, y, h, count, col, c, slant = 0) => Array.from({ length: count }, (_, i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
  return line(`M${n(x)} ${n(y)} l${n(slant)} ${n(h)}`, dim(col, 0.6), 0.32) + line(`M${n(x + 0.32)} ${n(y)} l${n(slant)} ${n(h)}`, c.lit(col, 0.3), 0.18); }).join('');
/** A toothed rail along a top edge. */
const rail = (x0, x1, y, col, c) => { let s = rect(x0, y - 0.35, x1 - x0, 0.45, col); for (let x = x0 + 0.3; x < x1 - 0.8; x += 1.6) s += rect(x, y - 0.85, 0.9, 0.55, col) + rect(x, y - 0.85, 0.9, 0.2, c.lit(col, 0.5)); return s; };
/** A trigger in its guard. */
const trigger = (x, y, col, c, h = 2) => line(`M${n(x)} ${n(y)} Q${n(x + 0.9)} ${n(y + h * 0.5)} ${n(x + 0.25)} ${n(y + h)}`, c.lit(col, 0.25), 0.6, ' stroke-linecap="round"');
/** A muzzle seen a little from the side: the crown's lit rim round a dark bore. */
const bore = (x, y, r, col, c) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.36)}" ry="${n(r)}" fill="${c.lit(col, 0.55)}"/><ellipse cx="${n(x + 0.08)}" cy="${n(y)}" rx="${n(r * 0.24)}" ry="${n(r * 0.66)}" fill="${BG}"/>`;
/** A lens: a hard glint across it. */
export const glint = (x, y, h) => line(`M${n(x)} ${n(y)} v${n(h)}`, '#ffffff', 0.3, ' opacity="0.75" stroke-linecap="round"');

/** The planes of a box-shaped part: a paler upper face, a darker lower one, a lit end toward the light and a shaded one away from it. */
export function planes(x, y, w, h, col, c) {
  if (w < 1.6 || h < 1.8) return '';
  const t = Math.min(0.9, h * 0.2);
  return rect(x + 0.1, y + t, w - 0.2, (h - t * 2) * 0.36, up(col)) + rect(x + 0.1, y + h - t - (h - t * 2) * 0.24, w - 0.2, (h - t * 2) * 0.24, dim(col, 0.22))
    + (w > 3 ? rect(x + w - 0.35, y + t, 0.3, h - t * 2, c.lit(col, 0.4)) + rect(x + 0.05, y + t, 0.35, h - t * 2, dim(col, 0.35)) : '');
}

/** Wood: a finer second grain and a knot, inside whatever clip it is drawn under. */
export const wood = (x0, y0, x1, y1, col, c) => { const h = y1 - y0; const w = x1 - x0; let s = '';
  for (let k = 0; k < 5; k++) { const y = y0 + h * (0.17 + k * 0.17); s += line(`M${n(x0)} ${n(y)} Q${n(x0 + w * (0.3 + (k % 3) * 0.12))} ${n(y - 0.5 + (k % 2) * 0.8)} ${n(x1)} ${n(y + 0.2)}`, k % 2 ? c.lit(col, 0.22) : dim(col, 0.35), 0.18, ` stroke-dasharray="${n(w * 0.3)} ${n(w * 0.07)} ${n(w * 0.5)} 1"`); }
  const kx = x0 + w * 0.36; const ky = y0 + h * 0.56;
  return `${s}<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="1" ry="0.42" fill="none" stroke="${dim(col, 0.5)}" stroke-width="0.2"/><ellipse cx="${n(kx)}" cy="${n(ky)}" rx="0.4" ry="0.16" fill="${dim(col, 0.5)}"/>`; };
/** Chequering cut into a grip: two sets of fine crossing lines. */
export const chequer = (x0, y0, x1, y1, col) => { let d = ''; const h = y1 - y0; for (let x = x0 - h; x < x1 + h; x += 1.1) d += `M${n(x)} ${n(y0)} l${n(h * 0.8)} ${n(h)} M${n(x)} ${n(y1)} l${n(h * 0.8)} ${n(-h)} `; return line(d, dim(col, 0.5), 0.16, ' opacity="0.8"'); };
export const clip = (id, d, inner) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;

/** The cloth sling: a stitched edge, and a buckle a quarter of the way along. */
export function slingDetail([x1, y1, x2, y2], col, c) {
  const cx = (x1 + x2) / 2; const cy = Math.max(y1, y2) + 9;
  const at = (t) => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * cy + t * t * y2];
  const [bx, by] = at(0.24); const [ex, ey] = at(0.29); const deg = n((Math.atan2(ey - by, ex - bx) * 180) / Math.PI);
  return line(`M${x1} ${n(y1 + 0.35)} Q${n(cx)} ${n(cy + 0.35)} ${x2} ${n(y2 + 0.35)}`, c.lit(col, 0.35), 0.16, ' stroke-dasharray="0.7 0.6"')
    + `<g transform="rotate(${deg} ${n(bx)} ${n(by)})">${rect(bx - 0.9, by - 1.05, 1.8, 2.1, c.lit(STEEL, 0.2))}${rect(bx - 0.4, by - 0.6, 0.8, 1.2, dim(col, 0.4))}</g>`
    + [[x1, y1], [x2, y2]].map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y - 0.2)}" r="0.75" fill="none" stroke="${c.lit(STEEL, 0.2)}" stroke-width="0.4"/>`).join('');
}

// --- rifles --------------------------------------------------------------------------------------------------------------------------
const RIFLE_TRIGGER = { marksman: [35.7, 19.1], carbine: [35.7, 19.2], bullpup: [42, 20.9], heavy: [35.7, 20], heritage: [33.2, 18.9] };
const RIFLE_SLOTS = { marksman: [[46, 49.5, 53, 56.5], 2.2, 16.7], carbine: [[46, 50, 54], 3, 16.5], heavy: [[48, 52, 56, 60], 2.4, 16.8] };

/** A rifle's own pieces, over the plain drawing and under its engraving, swapped parts and dress. `frame` names it; own(slot): not swapped. */
export function rifleDetail(frame, fr, c, own, id) {
  const { f } = c; const dark = c.dark; const metal = c.metal;
  const out = [];
  const guardCol = f[f.guard ?? 'dark'];
  const rcv = fr.parts.find((p) => p.receiver)?.box;
  const hg = fr.parts.find((p) => p.handguard)?.box;
  const grip = fr.parts.find((p) => p.grip);
  const stock = fr.parts.find((p) => p.role === 'stock');
  // Furniture: grain on wood, a moulded seam on anything else; the butt's rubber; screws.
  const [sx0, sy0, sx1, sy1] = stock.box;
  if (['marksman', 'heavy'].includes(frame) && !f.grain && !f.skeleton && !f.nodes) out.push(clip(`${id}ds`, stock.d, seam(sx0 + 3.2, sy0, sx0 + 3.2, sy1, f.stock, c) + seam(sx1 - 1.8, sy0, sx1 - 1.8, sy1, f.stock, c)));
  if (['marksman', 'heavy', 'bullpup'].includes(frame)) for (let y = sy0 + 1.6; y < sy1 - 0.8; y += 1.3) out.push(rect(frame === 'bullpup' ? 7.2 : sx0 - 0.8, y, 1.6, 0.35, dim(dark, 0.7)));
  if (['marksman', 'heavy'].includes(frame)) out.push(screw(sx1 - 3.6, sy0 + 5.6, 0.55, STEEL, c), screw(sx0 + 1.9, sy1 - 2, 0.45, STEEL, c));
  if (frame === 'carbine') out.push(ribs(12.4, 16.6, 13.4, 7.4, 3, f.stock, c), rect(16.8, 15.6, 9, 0.3, dim(metal, 0.7)), [19, 21, 23].map((x) => `<circle cx="${x}" cy="15.7" r="0.35" fill="${BG}"/>`).join(''));
  if (frame === 'bullpup') {
    out.push(clip(`${id}ds`, stock.d, `${line('M33 12 L35 14.4 L35 21.4 M35 16.8 H53', dim(f.stock, 0.6), 0.28)}${line('M33.3 12 L35.3 14.4 L35.3 21.4 M35.3 17.07 H53', c.lit(f.stock, 0.3), 0.18)}${[44.4, 46.8, 49.2, 51.6].map((x) => rect(x, 13.9, 1.4, 1.6, BG) + lip(x, 15.5, 1.4, f.stock, c)).join('')}`));
    out.push(screw(16, 14.6, 0.5, STEEL, c), screw(37.6, 18.8, 0.5, STEEL, c), screw(52, 18.4, 0.45, STEEL, c));
  }
  if (frame === 'heritage') {
    // A bolt-action's furniture: the bolt's bright body, the bands' screws, a butt plate, the rod under the barrel.
    out.push(rect(5, 13.6, 0.9, 8.6, dim(metal, 0.2)), rect(5.6, 13.6, 0.3, 8.6, c.lit(metal, 0.5)));
    out.push(rect(30, 14.1, 8.6, 0.9, dim(STEEL, 0.25)), rect(30, 14.1, 8.6, 0.3, c.lit(STEEL, 0.4)), screw(29.6, 16.2, 0.45, STEEL, c), screw(38.4, 16.2, 0.45, STEEL, c));
    out.push([52.7, 74.7].map((x) => screw(x, 17.6, 0.42, STEEL, c)).join(''), line('M41 17.5 H79', dim(f.stock, 0.6), 0.28), rect(80, 17.5, 11, 0.5, dim(metal, 0.45)));
  }
  // Receiver: the port and its bolt, the plates' seam, pins, a selector, the magazine catch.
  if (rcv && frame !== 'heritage') {
    const [x0, y0, x1, y1] = rcv;
    if (!f.neonLine) out.push(seam(x0 + 0.3, y1 - 1.7, x1 - 0.3, y1 - 1.7, metal, c));
    out.push(screw(x0 + 1.7, y1 - 0.9, 0.5, STEEL, c), screw(x1 - 1.6, y1 - 0.9, 0.5, STEEL, c));
    out.push(`<circle cx="${n(x0 + 5)}" cy="${n(y1 - 2.2)}" r="0.65" fill="${dim(metal, 0.6)}"/>${line(`M${n(x0 + 5)} ${n(y1 - 2.2)} l1.7 -0.5`, c.lit(STEEL, 0.3), 0.45, ' stroke-linecap="round"')}`);
    out.push(rect(x1 - 4.4, y1 - 1.5, 1.2, 0.8, dim(metal, 0.65)), lip(x1 - 4.4, y1 - 0.75, 1.2, metal, c));
  }
  // Handguard: a toothed rail on top, the vents' lit lips, a band and screw at its nose.
  if (hg && !['bullpup', 'heritage'].includes(frame)) {
    out.push(rail(hg[0] + 1, hg[2] - 1.2, hg[1], lift(mix(dark, metal, 0.4)), c));
    const [xs, w, y] = RIFLE_SLOTS[frame]; for (const x of xs) out.push(lip(x + 0.2, y, w - 0.4, guardCol, c));
    out.push(seam(hg[2] - 1.5, hg[1] + 0.8, hg[2] - 1.5, hg[3] - 0.4, guardCol, c), screw(hg[0] + 1.1, hg[3] - 1.1, 0.4, STEEL, c));
  }
  // Barrel: a gas block and a collar where the muzzle screws on.
  const [mx, my, mh] = fr.at.muzzle;
  if (frame !== 'heritage') {
    const bx = frame === 'bullpup' ? 58 : hg[2] + 2.4; const bh = frame === 'heavy' ? 2.4 : 1.8;
    out.push(rect(bx, my - bh / 2 - 0.6, 2.6, bh + 1.2, lift(dim(metal, 0.2))), rect(bx, my - bh / 2 - 0.6, 2.6, 0.4, c.lit(metal, 0.5)), rect(mx - 1.2, my - bh / 2 - 0.25, 0.9, bh + 0.5, c.lit(metal, 0.2)));
  }
  // The frame's own muzzle, magazine and optic.
  if (own('muzzle')) {
    const w = frame === 'heritage' ? 0 : fr.parts.find((p) => p.slot === 'muzzle').box[2];
    if (frame === 'marksman') out.push(ribs(83, 89, my - 0.9, 2, 5, dark, c));
    out.push(frame === 'heritage' ? bore(92.1, 16.4, 0.9, metal, c) : bore(w - 0.3, my, Math.min(1.5, mh * 0.34), dark, c));
  }
  const mag = own('mag') && fr.parts.find((p) => p.slot === 'mag');
  if (mag) { const [x0, y0, x1, y1] = mag.box; out.push(clip(`${id}dm`, mag.d, magLines(x0, y0, x1, y1, dark, c, 1))); }
  if (own('optic') && frame !== 'heritage') {
    const tube = fr.parts.filter((p) => p.slot === 'optic');
    if (frame === 'carbine') out.push(glint(35.4, 7.7, 1.6), seam(30.4, 12.2, 37.6, 12.2, dark, c), screw(32.2, 11.6, 0.4, STEEL, c));
    else { const [x0, y0, x1, y1] = tube[0].box; const bell = tube[1].box; const m = (x0 + x1) / 2;
      out.push(scopeLines(x0, y0, x1, y1, m, dark, c), glint(bell[2] - 0.15, bell[1] + 1, (bell[3] - bell[1]) * 0.42)); }
  }
  // Grip and trigger.
  if (grip) { const [x0, y0, x1, y1] = grip.box; out.push(clip(`${id}dg`, grip.d, chequer(x0, y0 + 1.2, x1, y1 - 0.8, dark) + rect(x0, y1 - 0.9, x1 - x0, 0.3, c.lit(dark, 0.3)))); }
  const [tx, ty] = RIFLE_TRIGGER[frame]; out.push(trigger(tx, ty, lift(metal), c));
  return out.join('');
}
/** A rifle's ejection port, apart: it goes over the engraving (2026-12-22: a circuit ran across it). */
export function riflePort(frame, fr, c) {
  if (frame === 'bullpup') return port(24, 14.3, 6, 1.7, c.f.stock, c);
  const rcv = fr.parts.find((p) => p.receiver)?.box;
  return rcv && frame !== 'heritage' ? port(rcv[0] + 8, rcv[1] + 1.5, 6.4, 1.8, c.metal, c) : '';
}
/** A magazine's pressed ribs, its witness holes and its floor plate. */
function magLines(x0, y0, x1, y1, col, c, pad = 0) { // pad: how far the plate's lines run past the box, where a clip trims them
  const w = x1 - x0; const h = y1 - y0;
  return [0.3, 0.5].map((t) => line(`M${n(x0 + w * 0.12)} ${n(y0 + h * t)} H${n(x1)}`, dim(col, 0.6), 0.3) + line(`M${n(x0 + w * 0.12)} ${n(y0 + h * t + 0.3)} H${n(x1)}`, c.lit(col, 0.3), 0.18)).join('')
    + rect(x0 - pad, y1 - 1.2, w + pad * 2, 0.3, dim(col, 0.7)) + rect(x0 - pad, y1 - 0.9, w + pad * 2, 0.25, c.lit(col, 0.35));
}
/** A scope's tube: the turret, the ring screws, the zoom ring. */
function scopeLines(x0, y0, x1, y1, m, col, c) {
  const t = lift(col);
  return rect(m - 1.1, y0 - 1.1, 2.2, 1.2, t) + rect(m - 1.1, y0 - 1.1, 2.2, 0.35, c.lit(t, 0.55)) + [0, 1, 2].map((i) => rect(m - 0.7 + i * 0.6, y0 - 0.7, 0.2, 0.7, dim(t, 0.6))).join('')
    + `<circle cx="${n(m)}" cy="${n((y0 + y1) / 2 + 0.2)}" r="0.95" fill="${dim(t, 0.5)}"/><circle cx="${n(m + 0.1)}" cy="${n((y0 + y1) / 2 + 0.1)}" r="0.65" fill="${c.lit(t, 0.3)}"/>`
    + ribs(x0 + 1.4, x0 + 4, y0 + 0.9, y1 - y0 - 1.2, 4, t, c) + seam(x1 - 2.4, y0 + 0.8, x1 - 2.4, y1 - 0.3, t, c);
}

/** The swapped parts of a rifle (ui/gunparts.js), by slot. a: the numbers gunparts drew them with. */
export function rifleSwapDetail(slot, kind, a, c, id) {
  const dark = c.dark;
  if (slot === 'optic') {
    const [x0, x1, y] = a.at;
    if (kind === 'dot') { const x = (x0 + x1) / 2 - 2.5; return screw(x + 1.4, y - 1, 0.42, STEEL, c) + rect(x + 1.2, y - 5.3, 1.4, 0.6, c.lit(dark, 0.3)) + glint(x + 4.7, y - 3.9, 0.9); }
    if (kind === 'holo') { const x = (x0 + x1) / 2 - 3.5; return rect(x + 0.1, y - 6, 6.8, 0.35, c.lit(dark, 0.55)) + screw(x + 1.2, y - 0.6, 0.4, STEEL, c) + screw(x + 5.8, y - 0.6, 0.4, STEEL, c) + line(`M${n(x + 4.6)} ${n(y - 5)} l1.2 1.8`, '#ffffff', 0.3, ' opacity="0.5"'); }
    if (kind === 'long') { const xs = x0 + 1; const xe = xs + Math.min(a.N.scope, x1 - x0 + 4); return scopeLines(xs, y - 5.6, xe, y - 2.6, (xs + xe) / 2, dark, c) + glint(xe + 3.3, y - 5.6, 1.6); }
    return '';
  }
  if (slot === 'muzzle') { const [x, y, h] = a.at; const w = { brake: Math.min(6.4, a.room), can: Math.min(a.N.can, a.room), cone: Math.min(5, a.room) }[kind]; return w > 1 ? bore(x + w - 0.3, y, kind === 'cone' ? 1.6 : Math.min(1.3, Math.max(2.8, h) * 0.34), dark, c) + rect(x + 0.2, y - 1.2, 0.5, 2.4, c.lit(dark, 0.3)) : ''; }
  if (slot === 'mag') { const [x, y, w] = a.at;
    if (kind === 'box') return magLines(x, y, x + w, y + 6.4, dark, c);
    if (kind === 'casket') return magLines(x, y, x + w + 1.4, y + 8.2, dark, c);
    if (kind === 'curved') return clip(`${id}dc`, `M${n(x)} ${n(y)} L${n(x + w)} ${n(y)} Q${n(x + w + 1)} ${n(y + 3.8)} ${n(x + w + 3)} ${n(y + 7.2)} L${n(x + w - 1)} ${n(y + 8.2)} Q${n(x + 1.4)} ${n(y + 4.4)} ${n(x)} ${n(y)} Z`, [2, 3.8, 5.6].map((d) => line(`M${n(x - 1)} ${n(y + d + 0.6)} L${n(x + w + 4)} ${n(y + d - 0.8)}`, dim(dark, 0.6), 0.32) + line(`M${n(x - 1)} ${n(y + d + 0.9)} L${n(x + w + 4)} ${n(y + d - 0.5)}`, c.lit(dark, 0.3), 0.18)).join(''));
    if (kind === 'drum') { const r = a.N.drum; return drum(x + w / 2, Math.min(y + r + 1.4, 31.4 - r), r, dark, c); } }
  if (slot === 'under') { const [x, y] = a.at;
    if (kind === 'foregrip') return [1.4, 2.6, 3.8].map((d) => line(`M${n(x + 0.4)} ${n(y + d)} H${n(x + 2.5)}`, dim(dark, 0.6), 0.3) + line(`M${n(x + 0.4)} ${n(y + d + 0.3)} H${n(x + 2.5)}`, c.lit(dark, 0.3), 0.18)).join('');
    if (kind === 'bipod') return line(`M${n(x)} ${n(y - 0.2)} L${n(x + 10)} ${n(y + 1.2)}`, c.lit(dark, 0.4), 0.2) + rect(x + 9.2, y + 0.9, 1.3, 1.6, lift(dark));
    if (kind === 'light') return ribs(x + 0.6, x + 4.4, y + 0.8, 1.1, 4, dark, c); }
  return '';
}
/** A drum: pressed spokes, a rim, the hub's bolt. */
export function drum(cx, cy, r, col, c) {
  let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.78)}" fill="none" stroke="${dim(col, 0.55)}" stroke-width="0.3"/>`;
  for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4 + 0.3; s += line(`M${n(cx + Math.cos(t) * r * 0.42)} ${n(cy + Math.sin(t) * r * 0.42)} L${n(cx + Math.cos(t) * r * 0.7)} ${n(cy + Math.sin(t) * r * 0.7)}`, dim(col, 0.55), 0.45, ' stroke-linecap="round"'); }
  return s + line(`M${n(cx + r * 0.66)} ${n(cy - r * 0.62)} A${n(r * 0.9)} ${n(r * 0.9)} 0 0 1 ${n(cx + r * 0.72)} ${n(cy + r * 0.54)}`, c.lit(col, 0.45), 0.35) + screw(cx, cy, r * 0.2, STEEL, c);
}

// --- sidearms ------------------------------------------------------------------------------------------------------------------------
/** A sidearm's own pieces, over the plain drawing and its finish, under the swapped parts, the mod and the charm. */
export function sidearmDetail(frame, fr, c, own, id) {
  const { slide, frame: body, dark, grip } = c.f;
  const out = [];
  const box = fr.parts.find((p) => p.slide).box;
  const gripPart = fr.parts.find((p) => p.role === 'grip'); const g = gripPart.box;
  const plain = own('grip') && !c.f.stipple && !c.f.wrap && !c.f.grain && !c.f.pearl && !c.f.veins && !c.f.medallion;
  // The grip: chequering on a plain one (wood's finer grain goes under its inlay, in sidearmBuild), its screw.
  if (plain) out.push(`<g clip-path="url(#${id}g)">${chequer(g[0], g[1] + 2.4, g[2], g[3] - 2, grip)}</g>`);
  const [fx, fy] = fr.face; const gs = (x, y) => screw(x, y, 0.6, c.f.trim ?? STEEL, c);
  if (own('grip')) out.push(gs(fx + (frame === 'revolver' || frame === 'heritage' ? 0.4 : 2.6), fy - (frame === 'machine' ? 3.2 : 4)));
  const serr = (x0, x1, y, h, k, col = slide) => ribs(x0, x1, y, h, k, col, c, -0.5);
  const [mx, my, mh] = fr.at?.muzzle ?? [0, 0, 0];
  switch (frame) {
    case 'compact':
      out.push([24.4, 25.8, 27.2, 28.6, 30].map((x) => rect(x + 0.25, 8.6, 0.22, 4, c.lit(slide, 0.35))).join(''), serr(60.6, 65.4, 8.6, 3.8, 4));
      out.push(seam(23, 13, 69.6, 13, slide, c), rect(42, 14.6, 4.6, 0.8, dim(body, 0.5)), rect(42, 14.6, 4.6, 0.25, c.lit(body, 0.4)), screw(50, 15.9, 0.5, STEEL, c), screw(39, 16.6, 0.45, STEEL, c), screw(29.4, 16.4, 0.45, STEEL, c));
      out.push(`<circle cx="40.4" cy="19.9" r="0.55" fill="${c.lit(STEEL, 0.2)}"/>`, trigger(42.6, 18.2, lift(dark), c, 3.2), [57, 59.6, 62.2].map((x) => rect(x, 16.5, 1.1, 0.9, dim(body, 0.65)) + rect(x + 1.1, 16.5, 0.25, 0.9, c.lit(body, 0.4))).join(''));
      if (own('muzzle')) out.push(bore(70.6, 11, 1.3, slide, c)); out.push(sights(24.2, 6.1, 68.2, 6.1));
      break;
    case 'revolver': {
      // The cylinder turned round: flutes cut into it, the notches behind them, the crane; the rib and the rod.
      out.push(rect(33.2, 9, 16.6, 1.6, up(slide, 0.12)), rect(33.2, 15.8, 16.6, 1.8, dim(slide, 0.25)));
      for (const [y, h] of [[9.5, 1.5], [12.4, 2], [15.7, 1.5]]) out.push(`<path d="M50 ${y} H40.6 Q38.8 ${y} 38.8 ${n(y + h / 2)} Q38.8 ${n(y + h)} 40.6 ${n(y + h)} H50 Z" fill="${dim(slide, 0.55)}"/>`, lip(40.4, y + h - 0.05, 9.6, slide, c));
      out.push([11.1, 14.7].map((y) => rect(35.2, y, 1.5, 0.8, BG)).join(''), rect(32.6, 8.2, 0.5, 10, dim(body, 0.6)), rect(50.1, 8.2, 0.4, 10, c.lit(body, 0.4)));
      out.push(seam(51, 12.6, 81.4, 12.6, slide, c), rect(56, 13.5, 17.4, 0.45, dim(STEEL, 0.4)), rect(56, 13.5, 17.4, 0.18, c.lit(STEEL, 0.4)), screw(28, 10.4, 0.55, STEEL, c), screw(29.4, 17.2, 0.55, STEEL, c), screw(46.6, 19.1, 0.4, STEEL, c));
      for (let x = 53; x < 79; x += 1.8) out.push(rect(x, 7.4, 0.5, 0.45, dim(slide, 0.6)));
      out.push(line('M21.4 4.9 L22.7 4.3 L25.6 6.9', c.lit(dark, 0.45), 0.4), trigger(38.6, 20.2, lift(dark), c, 2.8));
      if (own('muzzle')) out.push(bore(81.6, 10.6, 1.4, slide, c));
      break;
    }
    case 'machine':
      out.push(seam(19, 14.4, 63, 14.4, slide, c), ribs(21, 25.6, 10, 3.6, 4, slide, c), screw(28, 15.1, 0.45, STEEL, c), screw(52.4, 15.1, 0.45, STEEL, c), screw(60.4, 11.4, 0.5, STEEL, c));
      out.push(rect(29.4, 26.4, 7, 0.3, dim(dark, 0.6)), rect(29.2, 28, 7, 0.3, dim(dark, 0.6)), rect(28.4, 30.4, 8.2, 0.3, c.lit(dark, 0.35)), rect(6.8, 9.6, 1.2, 0.3, dim(dark, 0.7)), rect(6.8, 11.6, 1.2, 0.3, dim(dark, 0.7)), rect(6.8, 13.6, 1.2, 0.3, dim(dark, 0.7)));
      out.push([66.4, 69.6, 72.8].map((x) => line(`M${x - 0.7} 12.6 A0.9 0.9 0 0 0 ${x + 0.8} 12.4`, c.lit(dark, 0.45), 0.25)).join(''), ribs(54.8, 58, 17.4, 5.6, 1, grip, c), trigger(41, 16.2, lift(dark), c, 2.4));
      if (own('muzzle')) out.push(bore(79.7, 12, 0.8, dark, c));
      break;
    case 'heritage':
      out.push(seam(25, 13.8, 51.4, 13.8, slide, c), screw(28, 12, 0.6, STEEL, c), screw(48.6, 14.2, 0.45, STEEL, c), ribs(25, 29, 9, 2, 4, slide, c));
      out.push(rect(52, 9.1, 1.4, 3.6, c.lit(slide, 0.25)), rect(66, 9.1, 0.8, 3.6, dim(slide, 0.4)), rect(66.8, 9.1, 0.3, 3.6, c.lit(slide, 0.4)));
      out.push([17.6, 19.4].map((y) => line(`M38.6 ${y} H47.4`, dim(body, 0.6), 0.3) + line(`M38.6 ${n(y + 0.3)} H47.4`, c.lit(body, 0.3), 0.18)).join(''), trigger(34.2, 15.6, lift(dark), c, 2.6));
      if (own('muzzle')) out.push(bore(83.7, 10.9, 1.1, slide, c));
      break;
    case 'cannon':
      out.push([20.6, 22, 23.4, 24.8, 26.2].map((x) => rect(x + 0.25, 7, 0.24, 6, c.lit(slide, 0.35))).join(''), serr(70.4, 77, 8, 5, 5));
      out.push(seam(19.4, 13.6, 80.8, 13.6, slide, c), rail(25, 63, 3.8, lift(dark), c), rect(43, 15.8, 6, 0.9, dim(body, 0.5)), rect(43, 15.8, 6, 0.28, c.lit(body, 0.4)));
      out.push(screw(52.6, 17.3, 0.6, STEEL, c), screw(72.6, 17, 0.6, STEEL, c), screw(39.6, 18.4, 0.5, STEEL, c), screw(25.4, 18, 0.5, STEEL, c), [64, 68, 72, 76].map((x) => lip(x, 6.6, 2, slide, c)).join(''), trigger(45.2, 19.8, lift(dark), c, 3.6));
      out.push(rect(20.6, 30.2, 17, 0.3, c.lit(grip, 0.3))); if (own('muzzle')) out.push(bore(89.6, 10.3, 1.9, dark, c));
      break;
    case 'smart':
      out.push(seam(33.6, 8.6, 32.4, 14, slide, c), seam(60, 8.6, 61.2, 14, slide, c), serr(23.4, 28.4, 9.2, 2.6, 5), screw(44, 16, 0.5, STEEL, c), screw(61.4, 15.8, 0.45, STEEL, c), screw(29, 16.4, 0.45, STEEL, c));
      out.push(trigger(42.8, 18.2, lift(dark), c, 2.8), rect(25.2, 28.4, 12.6, 0.3, c.lit(grip, 0.35)), line('M41.4 6.3 l3 -4', '#ffffff', 0.3, ' opacity="0.45"')); if (own('muzzle')) out.push(bore(72.4, 11, 1.2, slide, c));
      break;
    case 'coil':
      out.push(seam(23, 14.4, 53, 14.4, slide, c), ribs(24, 29, 9.4, 3, 5, slide, c), screw(36, 9.8, 0.5, STEEL, c), screw(50.6, 9.8, 0.5, STEEL, c), screw(50.6, 13, 0.5, STEEL, c));
      out.push([58, 62, 66, 70, 74, 78].map((x) => rect(x + 1.3, 10.5, 0.3, 3.3, c.lit(body, 0.45)) + screw(x + 0.8, 9.4, 0.4, STEEL, c) + screw(x + 0.8, 15, 0.4, STEEL, c)).join(''), rect(85.4, 8.4, 0.5, 7.2, c.lit(dark, 0.5)));
      out.push(rect(15, 9.6, 0.7, 5.4, c.lit(dark, 0.3)), rect(21, 10.2, 0.5, 4.2, dim(STEEL, 0.3)), trigger(41.4, 16.2, lift(dark), c, 2.8));
      break;
    default: break;
  }
  // The magazine's floor plate shows under a closed grip.
  if (frame === 'compact') out.push(rect(24.4, 30.3, 13, 0.25, c.lit(dark, 0.35)));
  return out.join('');
  function sights(x0, y0, x1, y1) { return [[x0, y0], [x1, y1]].map(([x, y]) => `${rect(x - 0.8, y - 0.4, 1.7, 1.3, c.lit(dark, 0.25))}<circle cx="${n(x)}" cy="${n(y + 0.3)}" r="0.32" fill="#e8f6d8"/>`).join(''); }
}

/** A sidearm's ejection port, apart: it goes over the mod (a circuit or scales ran across it). None beside lit vents or a windowed slide, which take its place. */
const SIDEARM_PORTS = { compact: [46, 8.2, 8, 2], machine: [42, 9, 8, 2], heritage: [34, 8.8, 8.4, 1.8], cannon: [48, 7, 9, 2.4], smart: [48, 8.9, 7.6, 1.5] };
export const sidearmPortAt = (frame, look) => (look.mod === 'vents' || look.parts?.slide === 'windows' ? null : SIDEARM_PORTS[frame] ?? null);
export const sidearmPort = (c) => (c.port ? port(...c.port, c.f.slide, c) : '');

// --- shotguns and Liners: called part by part from their drawParts -------------------------------------------------------------------
/** A box's detail where it is drawn: its planes. rx: its corner, which the planes keep clear of. */
export const blockDetail = (x, y, w, h, fill, c, rx = 0) => planes(x + rx * 0.35, y, w - rx * 0.7, h, fill, c);

/** The shotgun: g holds drawParts' own measurements. at: 'stock', 'barrel', 'pump', 'action', 'grip', 'muzzle', 'port'. */
export function shotgunDetail(at, k, S, c, g) {
  const { sx, bx, rx, ex, end, gx, cy, top, bot, bTop, bBot, stockLen, bodyLen, barrelLen, furn, bullpup } = g;
  const metal = S.metal; const body = S.body; const out = [];
  const isWood = ['ferry', 'walnut', 'rust', 'giltwood'].includes(k.finish);
  const flat = c.pro ? S.trim : STEEL;
  switch (at) {
    case 'stock':
      if (k.stock === 'full' || k.stock === 'folding') {
        const d = `M${n(bx)} ${n(top + 1.6)} L${n(sx + 1)} ${n(top + 2.6)} L${n(sx + 1)} ${n(bot + 3.6)} L${n(sx + 2)} ${n(bot + 3.8)} L${n(bx)} ${n(bot - 0.4)} Z`;
        out.push(clip(`${c.id}st`, d, (isWood ? wood(sx + 1, top + 2.4, bx, bot + 2, furn, c) : `${rect(sx, top + 2, stockLen, 2, up(furn))}${line(`M${n(sx + 4)} ${n(cy + 1.2)} L${n(bx - 3)} ${n(cy + 0.2)} L${n(bx - 3)} ${n(cy + 2)} L${n(sx + 4)} ${n(cy + 4.8)} Z`, dim(furn, 0.55), 0.3)}`)
          + line(`M${n(sx + 2)} ${n(bot + 3.4)} L${n(bx)} ${n(bot - 0.8)}`, dim(furn, 0.4), 0.8)));
        for (let y = top + 3; y < bot + 3.4; y += 1.3) out.push(rect(sx - 0.8, y, 1.8, 0.35, BG));
        out.push(screw(bx - 2.2, bot - 2, 0.5, STEEL, c), `<circle cx="${n(sx + 3.6)}" cy="${n(bot + 3.3)}" r="0.7" fill="none" stroke="${c.lit(STEEL, 0.2)}" stroke-width="0.35"/>`);
      }
      if (k.stock === 'skeleton') out.push(line(`M${n(bx)} ${n(top + 0.7)} L${n(sx + 2)} ${n(top + 0.3)}`, c.lit(S.trim, 0.55), 0.3), screw(bx - 0.6, top + 1, 0.55, STEEL, c), screw(bx - 0.6, bot - 0.6, 0.55, STEEL, c));
      break;
    case 'barrel':
      if (k.barrel !== 'stub') {
        if (k.action === 'pump' || k.mag === 'tube') { const te = rx - 0.4 + barrelLen * 0.72; out.push(rect(te - 1.6, bBot + 0.3, 0.3, 2.8, BG), rect(te - 0.4, bBot + 0.8, 0.3, 1.8, c.lit(metal, 0.4)), rect(te - 3.6, bTop - 0.3, 1.5, BH() + 3.6, lift(dim(metal, 0.35))), rect(te - 2.4, bTop - 0.3, 0.3, BH() + 3.6, c.lit(metal, 0.45)), screw(te - 2.9, bBot + 0.1, 0.45, STEEL, c)); }
        out.push(rect(rx + 0.4, bTop, 1, BH(), dim(metal, 0.3)), rect(rx + 1.4, bTop, 0.25, BH(), c.lit(metal, 0.5)));
        if (k.barrel === 'twin') for (let x = rx + 2; x < ex - 1; x += 1.7) out.push(rect(x, bTop - 0.7, 0.45, 0.7, dim(S.trim, 0.5)));
      } else out.push(screw(rx + 2, cy + 3, 0.5, STEEL, c), screw(ex - 4, cy + 3, 0.5, STEEL, c), lip(rx + 1, cy + 0.3, barrelLen - 2, body, c));
      break;
    case 'pump': { const px = rx + barrelLen * 0.16; const pw = Math.min(14, barrelLen * 0.36);
      for (let i = 1; i < 5; i++) out.push(rect(px + i * pw / 5 + 0.7, bBot + 0.2, 0.25, 3.2, c.lit(furn, 0.4)));
      break; }
    case 'action': {
      if (k.action === 'pump') out.push(rect(bx + bodyLen * 0.3, bot - 1.2, bodyLen * 0.4, 0.45, BG));
      if (k.action === 'break') out.push(seam(rx - 0.4, top + 0.8, rx - 0.4, bot - 0.6, body, c), screw(rx - 1.2, bot - 1.6, 0.8, STEEL, c), line(`M${n(bx + 1.6)} ${n(top - 0.3)} L${n(bx + 4.7)} ${n(top - 2.3)}`, c.lit(body, 0.5), 0.35));
      if (k.action === 'box') { out.push(seam(bx + 0.4, cy + 2.1, rx, cy + 2.1, body, c), screw(bx + 1.8, bot - 1.4, 0.55, STEEL, c), screw(rx - 1.6, bot - 1.4, 0.55, STEEL, c), screw(rx - 1.6, top + 2, 0.55, STEEL, c), rail(bx + bodyLen * 0.22, bx + bodyLen * 0.78, top - 1.6, lift(S.furn), c)); }
      if (k.action === 'shell') {
        out.push(`<path d="M${n(sx)} ${n(cy + 3)} L${n(bx)} ${n(cy + 2)} L${n(rx + 0.4)} ${n(cy + 2)} L${n(rx + 0.4)} ${n(bot)} L${n(gx + 6)} ${n(bot)} L${n(sx)} ${n(bot + 3.4)} Z" fill="${dim(body, 0.2)}"/>`);
        out.push(seam(bx + 1, cy + 2, rx, cy + 2, body, c), rect(sx, top + 1.8, 0.8, bot + 1.2 - top, lift('#1d2026')), screw(bx + bodyLen * 0.75, bot - 1.2, 0.5, STEEL, c), screw(sx + 3.4, cy + 1, 0.5, STEEL, c));
        for (let i = 0; i < 4; i++) out.push(rect(rx - 7 + i * 1.6, top + 1.7, 0.8, 1.8, BG), rect(rx - 6.2 + i * 1.6, top + 1.7, 0.2, 1.8, c.lit(body, 0.5)));
        out.push(line(`M${n(sx + 3)} ${n(cy + 3.6)} L${n(bx - 4)} ${n(cy + 2.8)} L${n(bx - 4)} ${n(bot)} L${n(sx + 3)} ${n(bot + 1.6)} Z`, dim(body, 0.55), 0.28));
      }
      if (k.action === 'block') out.push(screw(bx + 1.7, bot - 1.6, 0.55, STEEL, c), screw(rx - 1.6, bot - 1.6, 0.55, STEEL, c), seam(rx - 0.8, top + 1.6, rx - 0.8, bot - 1, body, c), rect(bx + bodyLen * 0.4, top + 3.2, bodyLen * 0.4, 1.4, BG), lip(bx + bodyLen * 0.4, top + 4.6, bodyLen * 0.4, body, c));
      if (['pump', 'break'].includes(k.action)) out.push(screw(bx + 1.5, bot - 1.6, 0.5, flat, c), screw(bx + bodyLen * 0.86, bot - 1.6, 0.45, flat, c));
      break; }
    case 'port': // over the mod
      if (k.action === 'pump') out.push(port(bx + bodyLen * 0.45, g.portY, bodyLen * 0.38, 2, body, c), rect(bx + bodyLen * 0.45 + 0.5, g.portY + 1, 1.6, 0.7, BRASS));
      if (k.action === 'box') out.push(port(bx + bodyLen * 0.32, top + 1.7, 7, 1.8, body, c));
      break;
    case 'grip':
      if (k.action === 'block') out.push([2.6, 4.6, 6.6].map((d) => line(`M${n(gx + 0.6 - d * 0.32)} ${n(bot + d)} L${n(gx + 4.8 - d * 0.28)} ${n(bot + d + 0.4)}`, dim(furn, 0.55), 0.3)).join(''));
      else if (k.stock !== 'sawn') { const col = k.action === 'shell' ? body : dim(S.furn, 0.3); out.push(clip(`${c.id}gp`, `M${n(gx)} ${n(bot)} L${n(gx + 5)} ${n(bot)} L${n(gx + 3.4)} ${n(bot + 8.2)} L${n(gx - 1.2)} ${n(bot + 7.7)} Z`, (k.dress.includes('tape') ? '' : chequer(gx - 2, bot + 1.6, gx + 5, bot + 6.8, col)) + rect(gx - 2, bot + 7.2, 8, 0.3, c.lit(col, 0.35)) + line(`M${n(gx + 4.8)} ${n(bot + 0.4)} L${n(gx + 3.2)} ${n(bot + 8)}`, c.lit(col, 0.35), 0.35))); }
      out.push(trigger(gx + 6.6, bot, lift(metal), c, 2));
      break;
    case 'muzzle': { const m = S.metal;
      if (k.barrel === 'single' && ['plain', 'choke', 'brake'].includes(k.muzzle)) out.push(bore(end - 0.2, cy, 1.25, m, c));
      if (k.barrel === 'twin' && k.muzzle !== 'halo' && k.muzzle !== 'duckbill') { const x = k.muzzle === 'ragged' ? ex - 0.3 : end - 0.2; out.push(bore(x, cy - 1.85, 1.35, m, c), bore(x, cy + 1.85, 1.35, m, c)); }
      if (k.barrel === 'stub') out.push([-2.1, 2.1].map((d) => line(`M${n(ex - 0.9)} ${n(cy + d + 1.45)} A1.5 1.5 0 0 0 ${n(ex + 0.75)} ${n(cy + d + 0.6)}`, c.lit(body, 0.5), 0.35)).join(''));
      if (k.muzzle === 'duckbill') out.push([0.35, 0.65].map((t) => line(`M${n(ex + 9 * t)} ${n(cy - 1.2 - 2.4 * t)} V${n(cy + 1.2 + 2.4 * t)}`, dim('#58606b', 0.4), 0.3)).join(''), screw(ex + 1.4, cy, 0.5, STEEL, c));
      if (k.muzzle === 'halo') out.push(line(`M${n(end + 0.1)} ${n(cy - 3.2)} Q${n(end + 0.6)} ${n(cy - 1.4)} ${n(end + 0.4)} ${n(cy + 0.6)}`, '#ffffff', 0.3, ' opacity="0.6"'));
      break; }
    default: break;
  }
  return out.join('');
  function BH() { return bBot - bTop; }
}

/** The Liner: g holds drawParts' own measurements. at: 'stock', 'barrel', 'body', 'grip', 'cell', 'emitter'. */
export function linerDetail(at, k, S, c, g) {
  const { sx, bx, rx, ex, end, gx, cy, top, bot, stockLen, bodyLen, barrelLen, bodyEnd } = g;
  const out = [];
  switch (at) {
    case 'stock':
      if (k.stock === 'solid') { for (let y = cy - 1.4; y < bot + 3.6; y += 1.3) out.push(rect(sx - 0.6, y, 1.6, 0.35, BG)); out.push(line(`M${n(sx + 4)} ${n(cy)} L${n(bx - 2.4)} ${n(cy - 1.4)} L${n(bx - 2.4)} ${n(cy + 1.6)} L${n(sx + 4)} ${n(cy + 4)} Z`, dim(S.under, 0.55), 0.3), screw(bx - 1.2, cy + 2, 0.45, STEEL, c)); }
      if (k.stock === 'skeletal') out.push(line(`M${n(bx)} ${n(top + 1)} L${n(sx + 2.4)} ${n(top)}`, c.lit(S.trim, 0.55), 0.3), screw(bx - 0.8, top + 1.4, 0.55, STEEL, c), screw(sx + 0.8, cy + 1, 0.5, STEEL, c));
      if (k.stock === 'brace') out.push([sx + stockLen * 0.45].map((x) => rect(x, top + 0.9, 2.2, 1.5, lift(S.under)) + screw(x + 1.1, top + 1.7, 0.4, STEEL, c)).join(''));
      break;
    case 'barrel':
      if (k.barrel === 'single') for (let i = 0; i < k.nums.rings; i++) out.push(rect(rx + 2 + i * (barrelLen - 2) / k.nums.rings - 0.25, cy - 2, 0.25, 4, c.lit(S.under, 0.5)));
      if (k.barrel === 'twin') for (let i = 0; i < k.nums.rings; i++) { const x = rx + 1.2 + i * (barrelLen - 3) / k.nums.rings; out.push(rect(x + 0.65, cy - 3, 0.25, 6, c.lit(S.trim, 0.55)), screw(x + 0.45, cy, 0.32, STEEL, c)); }
      if (k.barrel === 'finned') for (let i = 0; i < k.nums.fins; i++) { const s = (barrelLen - 2) / k.nums.fins; out.push(rect(rx + 1 + i * s + Math.min(1.1, s * 0.5), cy - 2, 0.25, 4, c.lit(S.under, 0.4))); }
      out.push(rect(rx + 0.2, cy - 2.4, 0.9, 4.8, dim(S.metal, 0.55)));
      break;
    case 'body': {
      const col = S.shell;
      if (k.body === 'slab') {
        // Two access panels, a row of vents by the nose, the corner screws.
        const m = bx + bodyLen * 0.56;
        out.push(rect(bx + 0.2, top + 1, bodyLen - 1.6, (bot - top) * 0.3, up(col)), rect(bx + 0.2, bot - 2.4, bodyLen, 1.5, dim(col, 0.2)), seam(m, top + 1, m, bot - 0.9, col, c), rect(bodyEnd - 0.35, top + 2.1, 0.3, bot - top - 3, c.lit(col, 0.4)));
        for (let i = 0; i < 4; i++) out.push(rect(bodyEnd - 7.4 + i * 1.5, top + 2.1, 0.8, 1.9, BG), rect(bodyEnd - 6.6 + i * 1.5, top + 2.1, 0.2, 1.9, c.lit(col, 0.5)));
        out.push(line(`M${n(bx + 3)} ${n(cy + 0.77)} H${n(bodyEnd - 3)}`, c.lit(col, 0.3), 0.2), screw(bx + 1.8, top + 2.2, 0.5, STEEL, c), screw(bx + 1.8, bot - 1.8, 0.5, STEEL, c), screw(bodyEnd - 1.6, bot - 1.8, 0.5, STEEL, c));
      }
      if (k.body === 'shroud') {
        const vx = bodyEnd - 8;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) out.push(line(`M${n(vx + i * 1.6 - 0.3)} ${n(top + 2 + j * 1.8 + 0.42)} A0.45 0.45 0 0 0 ${n(vx + i * 1.6 + 0.45)} ${n(top + 2 + j * 1.8 + 0.1)}`, c.lit(col, 0.5), 0.2));
        out.push(seam(bx + 0.4, bot - 1.8, bodyEnd - 0.6, bot - 1.8, col, c), seam(vx - 2, top + 0.8, vx - 2, bot - 1.8, col, c), screw(bx + 2, top + 1.6, 0.5, STEEL, c), screw(vx - 3.4, top + 1.6, 0.5, STEEL, c), screw(bodyEnd - 2, bot - 0.7, 0.45, STEEL, c), lip(bx + 3, cy + 0.5, bodyLen * 0.4, col, c));
      }
      if (k.body === 'ribbed') for (let i = 0; i < k.nums.rings + 2; i++) { const x = bx + 3 + i * (bodyLen - 6) / (k.nums.rings + 1); out.push(line(`M${n(x + 0.45)} ${n(top + 0.2)} Q${n(x + 2)} ${n(cy)} ${n(x + 0.8)} ${n(bot)}`, c.lit(S.trim, 0.6), 0.22), screw(x + 0.9, cy + 2, 0.36, STEEL, c)); }
      if (k.body === 'spine') { const P = k.nums.plates; const span = bodyLen * 0.85;
        for (let i = 0; i < P; i++) { const x0 = bx + 1 + i * span / P; const rise = 2.4 * (1 - i / P) + 0.6; out.push(line(`M${n(x0 + 0.5)} ${n(top + 1.9)} L${n(x0 + 1.1)} ${n(top + 2 - rise)}`, dim(col, 0.6), 0.35), screw(x0 + 2, top + 1.4, 0.32, STEEL, c)); }
        for (let i = 0; i < k.nums.rings + 1; i++) { const x = bx + bodyLen * 0.45 + i * (bodyLen * 0.5) / (k.nums.rings + 1); out.push(line(`M${n(x + 0.4)} ${n(top + 2.2)} Q${n(x + 1.8)} ${n(cy + 1)} ${n(x + 0.7)} ${n(bot - 0.2)}`, c.lit(S.trim, 0.6), 0.2)); }
        out.push(seam(bx + 1.4, bot - 1.6, bx + bodyLen * 0.42, bot - 1.6, S.under, c), screw(bx + 2.4, cy + 1.2, 0.45, STEEL, c)); }
      break; }
    case 'grip': out.push(clip(`${c.id}gp`, `M${n(gx)} ${n(bot)} L${n(gx + 5)} ${n(bot)} L${n(gx + 3.4)} ${n(bot + 8.4)} L${n(gx - 1.2)} ${n(bot + 7.9)} Z`, (k.dress.includes('tape') ? '' : chequer(gx - 2, bot + 1.6, gx + 5, bot + 7, S.under)) + rect(gx - 2, bot + 7.4, 8, 0.3, c.lit(S.under, 0.35)) + line(`M${n(gx + 4.8)} ${n(bot + 0.6)} L${n(gx + 3.2)} ${n(bot + 8.2)}`, c.lit(S.under, 0.35), 0.35)), trigger(gx + 6.6, bot, lift(S.metal), c, 2));
      break;
    case 'cell':
      if (k.cell === 'box') out.push(screw(bx + 2.2, bot + 4, 0.4, STEEL, c), screw(gx - 1.4, bot + 4, 0.4, STEEL, c), [0.25, 0.5].map((t) => rect(bx + 3.3 + (gx - bx - 5.6) * t, bot + 1.5, 0.25, 1, BG)).join(''), line(`M${n(bx + 3)} ${n(bot + 2.95)} H${n(gx - 2)}`, c.lit(S.under, 0.4), 0.25));
      if (k.cell === 'canister') { const x = gx + 10.5; const y = bot + 4.2; out.push([y - 1.2, y + 1.6].map((b) => rect(x - 2.9, b, 5.8, 0.25, c.lit(S.trim, 0.6)) + screw(x - 1.9, b + 0.5, 0.28, STEEL, c) + screw(x + 1.9, b + 0.5, 0.28, STEEL, c)).join(''), rect(x - 1.1, y + 3.3, 2.2, 0.7, lift(S.under))); }
      if (k.cell === 'vials') for (let i = 0; i < 2; i++) { const x = bx + 3 + i * 3.2; out.push(line(`M${n(x + 1.5)} ${n(top - 3)} v2.4`, '#ffffff', 0.25, ' opacity="0.6"'), rect(x - 0.2, top - 4.2, 2.4, 0.25, c.lit(S.trim, 0.6)), rect(x - 0.3, top - 0.3, 2.6, 0.7, lift(S.under))); }
      break;
    case 'emitter':
      if (k.emitter === 'lens') out.push(rect(ex + 0.9, cy - 2, 0.3, 4, dim(S.under, 0.7)), rect(ex + 1.2, cy - 2, 0.25, 4, c.lit(S.under, 0.4)), line(`M${n(end - 0.9)} ${n(cy - 1.5)} v1.1`, '#ffffff', 0.35, ' opacity="0.85" stroke-linecap="round"'));
      if (k.emitter === 'crown') out.push(screw(ex + 1.2, cy - 1.1, 0.35, STEEL, c), screw(ex + 1.2, cy + 1.1, 0.35, STEEL, c));
      if (k.emitter === 'fork') out.push(line(`M${n(ex + 2)} ${n(cy - 2.3)} L${n(end)} ${n(cy - 2.7)} M${n(ex + 2)} ${n(cy + 1.3)} L${n(end)} ${n(cy + 1.9)}`, c.lit(S.trim, 0.6), 0.25), screw(ex + 1, cy, 0.5, STEEL, c));
      if (k.emitter === 'crystal') out.push(line(`M${n(ex + 2.2)} ${n(cy - 0.1)} L${n(end - 2.4)} ${n(cy - 0.2)} L${n(end - 2.4)} ${n(cy - 1.3)} M${n(end - 2.4)} ${n(cy - 0.2)} L${n(end - 0.2)} ${n(cy)}`, '#ffffff', 0.2, ' opacity="0.7"'), rect(ex + 1.4, cy - 2.2, 0.3, 4.4, c.lit(S.trim, 0.6)));
      break;
    default: break;
  }
  return out.join('');
}

// --- bows ----------------------------------------------------------------------------------------------------------------------------
/** A bow's riser: a paler face, a machined groove, screws, and the grip's cut. box: the riser's bar; grip: [x0, y0, x1, y1] below it. */
export function riserDetail(c, [x0, y0, x1, y1], grip, { screws = [], groove = true } = {}) {
  const col = c.f.riser; const out = [];
  if (groove) out.push(seam(x0 + 1.4, y1 - 1.1, x1 - 1.4, y1 - 1.1, col, c));
  if (grip) { const [a, b, d, e] = grip; if (!c.f.tape) for (let y = b; y < e; y += 1.15) out.push(line(`M${n(a)} ${n(y)} H${n(d)}`, dim(col, 0.5), 0.28), line(`M${n(a)} ${n(y + 0.28)} H${n(d)}`, c.lit(col, 0.28), 0.16)); out.push(rect(d - 0.1, b - 0.4, 0.3, e - b + 0.4, c.lit(col, 0.4))); }
  return out.join('') + screws.map(([x, y]) => screw(x, y, 0.5, STEEL, c)).join('');
}
/** Laminations down a curved limb. */
export const laminate = (d, w, col, c) => line(d, c.lit(col, 0.25), 0.18, ` transform="translate(0 ${n(w * 0.05)})"`) + line(d, dim(col, 0.6), 0.16, ` transform="translate(0 ${n(w * 0.2)})"`);
/** The string's serving: thread wound where the arrow sits, and at each end. y: the string's height. */
export const serving = (y, xs, c) => xs.map(([x, w]) => rect(x - w / 2, y - 0.42, w, 0.84, c.pro ? '#3a414d' : '#5b5648') + Array.from({ length: Math.floor(w / 0.6) }, (_, i) => rect(x - w / 2 + 0.2 + i * 0.6, y - 0.42, 0.2, 0.84, c.pro ? '#6d7787' : '#8d866f')).join('')).join('');
/** A knuckle or a limb's bolt, turned. */
export const knuckle = (x, y, r, c) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.74)}" fill="none" stroke="${dim('#454c57', 0.6)}" stroke-width="0.3"/>${line(`M${n(x + r * 0.3)} ${n(y - r * 0.85)} A${n(r * 0.92)} ${n(r * 0.92)} 0 0 1 ${n(x + r * 0.88)} ${n(y + r * 0.2)}`, c.lit(STEEL, 0.45), 0.35)}`;
/** A limb's facet: its bolt near the riser and a wrap near the tip. (x1,y1) by the riser, (x2,y2) by the cam. */
export function limbDetail(x1, y1, x2, y2, w, col, c) {
  const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; const deg = n((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  const [a, b] = at(0.82); const wrap = `<g transform="rotate(${deg} ${n(a)} ${n(b)})">${rect(a - 0.9, b - w, 1.8, w * 2, dim(col, 0.6))}${rect(a - 0.3, b - w, 0.25, w * 2, c.lit(col, 0.4))}</g>`;
  const [e, f] = at(0.3); const [g, h] = at(0.68);
  return line(`M${n(e)} ${n(f)} L${n(g)} ${n(h)}`, dim(col, 0.65), 0.3) + wrap;
}
