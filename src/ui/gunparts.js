// Rifles and sidearms built from parts (2026-12-10; owner: "Do the same parts idea for rifles and sidearms"). A gun's frame stays as
// ui/art.js draws it; each slot of its look.parts (core/looks.js gunParts, data/gearLooks.js RIFLE_PARTS, SIDEARM_PARTS) is the frame's
// own piece ('own', drawn by art.js) or one drawn here at the frame's anchor for that slot (`at`). Then the dress, the Liners' street
// layer: a hanzi decal, an LED readout, a neon cable, chevrons, a barcode, tape. Looks only. Same hand as the guns: flat colour, a lit
// band on top, a shaded band under, no outlines; a glow is a wide faint stroke under a bright thin one.
import { LINER_PARTS } from '../data/gearLooks.js';
import { planes, rifleSwapDetail } from './gundetail.js';

const BG = '#0d1016';
const n = (v) => Math.round(v * 100) / 100;
const WRAPS = ['#8a2222', '#d4a640', '#2f7a64', '#ff4fb8']; // cord colours for a wrapped grip
const glow = (d, col, w = 0.4, o = 1) => `<path d="${d}" stroke="${col}" stroke-width="${n(w * 3.4)}" opacity="${n(0.2 * o)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" opacity="${n(o)}" fill="none" stroke-linecap="round"/>`;
/** A box in colour col with a lit band on top and a shaded band under. */
const box = (x, y, w, h, col, c, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${col}"/><rect x="${n(x + rx * 0.4)}" y="${n(y)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(Math.min(0.8, h * 0.25))}" fill="${c.lit(col, 0.5)}"/><rect x="${n(x + rx * 0.4)}" y="${n(y + h - Math.min(0.8, h * 0.25))}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(Math.min(0.8, h * 0.25))}" fill="${c.shade(col)}"/>${c.detail ? planes(x + rx * 0.4, y, w - rx * 0.8, h, col, c) : ''}`;
const room = (x) => Math.max(0, 95.6 - x); // to the frame's right edge

// --- rifles ---------------------------------------------------------------------------------------------------------------------------
function rifleOptic(kind, [x0, x1, y], N, c) {
  const dark = c.dark;
  switch (kind) {
    case 'dot': { const x = (x0 + x1) / 2 - 2.5;
      return box(x, y - 1.2, 5, 1.2, dark, c) + box(x + 0.4, y - 4.8, 4.2, 3.6, dark, c, 0.6) + `<ellipse cx="${n(x + 4.6)}" cy="${n(y - 3)}" rx="0.5" ry="1.3" fill="${c.neon}" opacity="0.85"/><circle cx="${n(x + 2.4)}" cy="${n(y - 3)}" r="0.35" fill="#ff3d5f"/>`; }
    case 'holo': { const x = (x0 + x1) / 2 - 3.5;
      return box(x, y - 1.2, 7, 1.2, dark, c) + `<rect x="${n(x + 0.5)}" y="${n(y - 5.6)}" width="6" height="4.4" fill="${c.neon}" opacity="0.12"/><rect x="${n(x + 0.5)}" y="${n(y - 5.6)}" width="6" height="4.4" fill="none" stroke="${dark}" stroke-width="0.9"/><circle cx="${n(x + 3.5)}" cy="${n(y - 3.4)}" r="1" fill="none" stroke="${c.neon}" stroke-width="0.3"/><circle cx="${n(x + 3.5)}" cy="${n(y - 3.4)}" r="0.25" fill="${c.neon}"/>`; }
    case 'long': { const L = Math.min(N.scope, x1 - x0 + 4); const xs = x0 + 1; const xe = xs + L;
      return `<rect x="${n(xs + 3)}" y="${n(y - 2.6)}" width="1.4" height="2.6" fill="${dark}"/><rect x="${n(xe - 4.4)}" y="${n(y - 2.6)}" width="1.4" height="2.6" fill="${dark}"/>`
        + box(xs, y - 5.6, L, 3, dark, c, 0.4) + `<path d="M${n(xe)} ${n(y - 5.8)} L${n(xe + 3.4)} ${n(y - 6.8)} L${n(xe + 3.4)} ${n(y - 1.8)} L${n(xe)} ${n(y - 2.4)} Z" fill="${dark}"/>`
        + `<rect x="${n(xs - 2)}" y="${n(y - 5.4)}" width="2" height="2.6" fill="${dark}"/><rect x="${n(xe + 2.8)}" y="${n(y - 6.4)}" width="0.8" height="4.2" rx="0.4" fill="${c.light}"/>`; }
    case 'iron': return `<path d="M${n(x0 + 2)} ${n(y)} v-1.8 h2.6 v1.8 M${n(x0 + 2.9)} ${n(y - 1.8)} v0.8 h0.8 v-0.8" fill="${dark}" stroke="${dark}" stroke-width="0.3"/><rect x="${n(x1 - 1)}" y="${n(y - 2.2)}" width="0.9" height="2.2" fill="${dark}"/>`;
    default: return '';
  }
}
function rifleMuzzle(kind, [x, y, h], N, c) {
  const dark = c.dark;
  switch (kind) {
    case 'brake': { const w = Math.min(6.4, room(x)); const hh = Math.max(2.8, h * 0.85);
      return box(x, y - hh / 2, w, hh, dark, c, 0.3) + Array.from({ length: N.ports }, (_, i) => `<rect x="${n(x + 1 + i * (w - 2) / N.ports)}" y="${n(y - hh / 2 + 0.6)}" width="0.8" height="${n(hh - 1.2)}" fill="${BG}"/>`).join(''); }
    case 'can': { const L = Math.min(N.can, room(x));
      return box(x, y - 2, L, 4, dark, c, 0.8) + Array.from({ length: Math.floor(L / 2.4) }, (_, i) => `<path d="M${n(x + 1.6 + i * 2.4)} ${n(y - 1.6)} v3.2" stroke="${c.shade(dark)}" stroke-width="0.35"/>`).join(''); }
    case 'cone': { const w = Math.min(5, room(x));
      return `<path d="M${n(x)} ${n(y - 1.1)} L${n(x + w)} ${n(y - 2.4)} L${n(x + w)} ${n(y + 2.4)} L${n(x)} ${n(y + 1.1)} Z" fill="${dark}"/><path d="M${n(x)} ${n(y - 1.1)} L${n(x + w)} ${n(y - 2.4)}" stroke="${c.lit(dark, 0.5)}" stroke-width="0.5"/>${[0.4, 0.7].map((t) => `<path d="M${n(x + w * t)} ${n(y - 1)} v2" stroke="${BG}" stroke-width="0.45"/>`).join('')}`; }
    default: return '';
  }
}
function rifleMag(kind, [x, y, w], N, c) {
  const dark = c.dark;
  switch (kind) {
    case 'box': return box(x, y, w, 6.4, dark, c, 0.3);
    case 'curved': return `<path d="M${n(x)} ${n(y)} L${n(x + w)} ${n(y)} Q${n(x + w + 1)} ${n(y + 3.8)} ${n(x + w + 3)} ${n(y + 7.2)} L${n(x + w - 1)} ${n(y + 8.2)} Q${n(x + 1.4)} ${n(y + 4.4)} ${n(x)} ${n(y)} Z" fill="${dark}"/><path d="M${n(x + w)} ${n(y)} Q${n(x + w + 1)} ${n(y + 3.8)} ${n(x + w + 3)} ${n(y + 7.2)}" stroke="${c.lit(dark, 0.5)}" stroke-width="0.4" fill="none"/>`;
    case 'drum': { const r = N.drum; const cx = x + w / 2; const cy = Math.min(y + r + 1.4, 31.4 - r);
      return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="2" fill="${dark}"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${dark}"/><path d="M${n(cx - r * 0.8)} ${n(cy - r * 0.6)} A${n(r)} ${n(r)} 0 0 1 ${n(cx + r * 0.8)} ${n(cy - r * 0.6)}" stroke="${c.lit(dark, 0.5)}" stroke-width="0.5" fill="none"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.3)}" fill="${c.metal}"/>`; }
    case 'casket': return box(x, y, w + 1.4, 8.2, dark, c, 0.3) + `<path d="M${n(x + (w + 1.4) / 2)} ${n(y + 1)} v6.4" stroke="${c.shade(dark)}" stroke-width="0.4"/>`;
    default: return '';
  }
}
function rifleUnder(kind, [x, y], c) {
  const dark = c.dark;
  switch (kind) {
    case 'foregrip': return `<path d="M${n(x)} ${n(y)} L${n(x + 3)} ${n(y)} L${n(x + 2.6)} ${n(y + 5.4)} L${n(x + 0.4)} ${n(y + 5.4)} Z" fill="${dark}"/><path d="M${n(x + 2.4)} ${n(y + 0.4)} L${n(x + 2.2)} ${n(y + 5)}" stroke="${c.lit(dark, 0.5)}" stroke-width="0.4"/>`;
    case 'bipod': return `<path d="M${n(x)} ${n(y)} L${n(x + 10)} ${n(y + 1.4)} M${n(x)} ${n(y + 0.6)} L${n(x + 9.4)} ${n(y + 2.2)}" stroke="${dark}" stroke-width="0.7"/><circle cx="${n(x)}" cy="${n(y + 0.3)}" r="0.7" fill="${c.metal}"/>`;
    case 'light': return box(x, y, 6, 2.4, dark, c, 0.4) + `<rect x="${n(x + 1.6)}" y="${n(y - 0.6)}" width="2.4" height="0.8" fill="${dark}"/><ellipse cx="${n(x + 6)}" cy="${n(y + 1.2)}" rx="0.5" ry="1" fill="#f6f1d8"/><ellipse cx="${n(x + 6.4)}" cy="${n(y + 1.2)}" rx="1.6" ry="1.8" fill="#f6f1d8" opacity="0.15"/>`;
    default: return '';
  }
}

/** The dress at its places: decal [x, y] (centre), readout [x, y] (top left), cable [x0, y0, x1, y1], chevrons [x, y], barcode [x, y], grip box. */
function dress(p, a, c, street) {
  const out = [];
  const d = p.dress ?? [];
  if (d.includes('hanzi') && a.decal) { const [x, y] = a.decal; const [glyph] = LINER_PARTS.hanzi[p.hanzi] ?? LINER_PARTS.hanzi[0];
    out.push(`<rect x="${n(x - 2)}" y="${n(y - 2)}" width="4" height="4" fill="${street ? '#e9e3cf' : BG}" opacity="${street ? 0.9 : 0.75}"/><text x="${n(x)}" y="${n(y + 1.2)}" font-size="3.2" text-anchor="middle" fill="${street ? '#9a2c22' : c.neon}" font-family="'PingFang TC','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif" font-weight="700">${glyph}</text>`); }
  if (d.includes('readout') && a.readout) { const [x, y] = a.readout; out.push(`<rect x="${n(x)}" y="${n(y)}" width="5" height="2.6" fill="${BG}"/><text x="${n(x + 2.5)}" y="${n(y + 2.1)}" font-size="2.3" text-anchor="middle" fill="${c.neon}" font-family="'Share Tech Mono','DejaVu Sans Mono',monospace">${p.readout}</text>`); }
  if (d.includes('cable') && a.cable) { const [x0, y0, x1, y1] = a.cable; out.push(glow(`M${n(x0)} ${n(y0)} C ${n(x0 + 6)} ${n(Math.min(31, y0 + 6))}, ${n(x1 - 8)} ${n(Math.min(31, y1 + 6))}, ${n(x1)} ${n(y1)}`, c.neon, 0.35, 0.9)); }
  if (d.includes('chevrons') && a.chevrons) { const [x, y] = a.chevrons; for (let i = 0; i < 3; i++) out.push(`<path d="M${n(x + i * 1.4)} ${n(y - 1.4)} l0.9 1.4 l-0.9 1.4" stroke="${street ? '#1b1d22' : c.trim}" stroke-width="0.45" fill="none" opacity="0.9"/>`); }
  if (d.includes('barcode') && a.barcode) { const [x, y] = a.barcode; out.push(`<rect x="${n(x - 0.3)}" y="${n(y - 0.3)}" width="4.4" height="2.4" fill="#e9e3cf" opacity="0.9"/>`); [0, 0.6, 1, 1.8, 2.2, 3, 3.4].forEach((dx, i) => out.push(`<rect x="${n(x + dx)}" y="${n(y)}" width="${i % 3 ? 0.25 : 0.4}" height="1.8" fill="#1b1d22"/>`)); }
  if (d.includes('tape') && a.grip) { // wound round the grip, clipped to its shape
    const [x0, y0, x1] = a.grip.box;
    out.push(`<clipPath id="${a.id}tp"><path d="${a.grip.d}"/></clipPath><g clip-path="url(#${a.id}tp)">${[0, 1, 2].map((i) => `<path d="M${n(x0 - 1)} ${n(y0 + 2 + i * 1.6)} L${n(x1 + 1)} ${n(y0 + 2.2 + i * 1.6)}" stroke="#f2b544" stroke-width="0.6" opacity="0.75"/>`).join('')}</g>`);
  }
  return out.join('');
}

/** A rifle's swapped parts and its dress. fr: RIFLE_FRAMES[frame]; c: rifleBuild's colours ({ dark, metal, neon, light, lit, shade, f }). */
export function rifleParts(p, fr, c, id = 'rp') {
  const at = fr.at ?? {};
  const N = p.nums ?? {};
  const own = (slot) => !p[slot] || p[slot] === 'own';
  const street = !c.f.trim && !c.f.gloss;
  const rcv = fr.parts.find((x) => x.receiver)?.box ?? [26, 13, 44, 19];
  const gripPart = fr.parts.find((x) => x.grip);
  const grip = gripPart?.box;
  const hg = fr.parts.find((x) => x.handguard)?.box;
  const [fx, fy] = fr.anchors.face; const [tx, ty] = fr.anchors.tail;
  const more = (slot) => (c.detail ? rifleSwapDetail(slot, p[slot], { at: at[slot], N, room: at.muzzle ? room(at.muzzle[0]) : 0 }, c, id) : '');
  const out = [
    !own('mag') && at.mag ? rifleMag(p.mag, at.mag, N, c) + more('mag') : '',
    !own('under') && at.under ? rifleUnder(p.under, at.under, c) + more('under') : '',
    !own('optic') && at.optic ? rifleOptic(p.optic, at.optic, N, c) + more('optic') : '',
    !own('muzzle') && at.muzzle ? rifleMuzzle(p.muzzle, at.muzzle, N, c) + more('muzzle') : '',
  ];
  out.push(dress(p, { decal: [fx + 1, fy], readout: [rcv[0] + 1.2, rcv[1] + 1.4], chevrons: hg ? [hg[0] + 1.6, (hg[1] + hg[3]) / 2] : null,
    barcode: [tx + 2.4, ty - 4.6], cable: grip && at.muzzle ? [grip[2] - 1, grip[1] + 1.6, at.muzzle[0] - 4, at.muzzle[1] + 1] : null, grip: gripPart, id }, { ...c, trim: c.f.trim ?? '#c9ced6' }, street));
  return out.join('');
}

// --- sidearms -------------------------------------------------------------------------------------------------------------------------
function sidearmMuzzle(kind, [x, y, h], N, c) {
  switch (kind) {
    case 'comp': { const w = Math.min(6, room(x));
      return box(x, y - h / 2, w, h, c.f.slide, c, 0.4) + Array.from({ length: N.ports }, (_, i) => `<rect x="${n(x + 1 + i * (w - 2) / N.ports)}" y="${n(y - h / 2)}" width="0.8" height="${n(Math.min(1.6, h * 0.3))}" fill="${BG}"/>`).join(''); }
    case 'can': { const L = Math.min(N.can, room(x)); const hh = Math.min(h + 1.2, 6.4);
      return box(x, y - hh / 2, L, hh, c.f.dark, c, 0.8) + Array.from({ length: Math.floor(L / 2.4) }, (_, i) => `<path d="M${n(x + 1.6 + i * 2.4)} ${n(y - hh / 2 + 0.6)} v${n(hh - 1.2)}" stroke="${c.shade(c.f.dark)}" stroke-width="0.35"/>`).join(''); }
    case 'ring': return box(x, y - h / 2 - 0.3, 1.8, h + 0.6, c.f.dark, c, 0.3) + glow(`M${n(x + 0.9)} ${n(y - h / 2)} V${n(y + h / 2)}`, c.neon, 0.4);
    default: return '';
  }
}

/** A sidearm's swapped parts and its dress. fr: SIDEARM_FRAMES[frame]; c: sidearmBuild's colours ({ f, neon, lit, shade }); id: its clip id. */
export function sidearmParts(p, fr, c, id) {
  const at = fr.at ?? {};
  const N = p.nums ?? {};
  const own = (slot) => !p[slot] || p[slot] === 'own';
  const gripPart = fr.parts.find((x) => x.role === 'grip');
  const slide = fr.parts.find((x) => x.slide)?.box;
  const out = [];
  if (!own('grip') && gripPart) {
    const [x0, y0, x1, y1] = gripPart.box;
    const inner = p.grip === 'wrap'
      ? Array.from({ length: Math.ceil((y1 - y0) / 2) + 2 }, (_, i) => `<path d="M${n(x0 - 2)} ${n(y0 + i * 2)} L${n(x1 + 2)} ${n(y0 + i * 2 - 2.4)}" stroke="${WRAPS[N.wrap % WRAPS.length]}" stroke-width="0.9"/>`).join('')
      : [0.32, 0.6].map((t) => `<ellipse cx="${n((x0 + x1) / 2 - (t - 0.3) * 2)}" cy="${n(y0 + (y1 - y0) * t)}" rx="${n((x1 - x0) * 0.16)}" ry="${n((y1 - y0) * 0.1)}" fill="${BG}" opacity="0.85"/>`).join('');
    out.push(`<clipPath id="${id}gp"><path d="${gripPart.d}"/></clipPath><g clip-path="url(#${id}gp)">${inner}</g>`);
  }
  if (!own('slide') && slide) {
    const [x0, y0, x1, y1] = slide; const h = y1 - y0;
    if (p.slide === 'windows') for (let i = 0; i < N.windows; i++) { const x = x1 - 6 - i * 5.4; if (x < x0 + 8) break; out.push(`<rect x="${n(x - 3.4)}" y="${n(y0 + h * 0.22)}" width="3.4" height="${n(h * 0.34)}" rx="0.4" fill="${BG}"/><rect x="${n(x - 3.4)}" y="${n(y0 + h * 0.36)}" width="3.4" height="0.6" fill="${c.lit('#8e96a1', 0.4)}"/>`); }
    if (p.slide === 'vents') for (let i = 0; i < N.vents; i++) out.push(`<rect x="${n(x1 - 4 - i * 2)}" y="${n(y0 + 0.3)}" width="1" height="0.8" fill="${BG}"/>`);
  }
  if (!own('muzzle') && at.muzzle) out.push(sidearmMuzzle(p.muzzle, at.muzzle, N, c));
  return out.join('');
}
/** A sidearm's dress, drawn after its mod (2026-12-22: a circuit or clouds ran across the labels and the readout). */
export function sidearmDress(p, fr, c, id) {
  const street = !c.f.gloss && !c.f.trim && !c.f.holo && !c.f.pearl;
  const gripPart = fr.parts.find((x) => x.role === 'grip');
  const [bx0, by, bx1] = fr.body; const [lx, ly] = fr.lanyard; const [rx, ry] = fr.rail;
  // Chevrons and the barcode go either side of the ejection port (2026-12-22: they ran across it), or on the barrel where the slide is short.
  const port = c.port; const end = port && port[0] + port[2]; const short = port && bx1 - end < 10;
  const chevX = !port ? bx0 + (bx1 - bx0) * 0.5 : short ? bx1 + 6 : end + 0.8; const barX = !port ? bx0 + (bx1 - bx0) * 0.3 : short ? bx1 + 10 : Math.min(bx0 + (bx1 - bx0) * 0.3, port[0] - 4.8);
  return dress(p, { decal: [bx0 + 3, by], readout: [bx1 - 7, by - 1.3], chevrons: [chevX, by],
    barcode: [barX, by - 1], cable: [lx + 1, ly - 1, rx, ry], grip: gripPart, id }, { ...c, trim: c.f.trim ?? '#c9ced6' }, street);
}
