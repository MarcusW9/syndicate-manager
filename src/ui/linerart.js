// The Liner, the laser blaster, built from parts (2026-12-10; docs/mockups/2026-12-10-laser-blaster/, round 3: kit.js; owner: "Build
// from parts, add the Spine, looks only"). A Liner's look (data/gearLooks.js LINER_LOOKS, LINER_PARTS) is { frame, finish, mod?, charm?,
// glow, parts }: the parts are six slots back to front (stock, body, barrel, emitter, with a cell and a top fitting), the dress (a hanzi
// decal, an LED readout, a neon cable, chevrons, a barcode, tape) and numbers of its own (lengths, rings, plates, fins). The finish
// colours it, the glow is the beam's colour; a street finish dims its lights and wears one salvaged part in another colour. Drawn like
// every gear drawing (ART.md "Gear"): flat colour, hard light from the right, no outlines, a lit band on top, a navy shadow under, in
// the 96×32 frame with the muzzle to the right.
import { blockDetail, lift, liftAll, linerDetail } from './gundetail.js';
import { mix, GLOW_COLOURS, sidearmCharm } from './art.js';
import { linerParts } from '../core/looks.js';
import { makeRng } from '../core/rng.js';
import { LINER_LOOKS, LINER_PARTS } from '../data/gearLooks.js';

const SHADOW = '#1b2340'; // as ui/art.js
const BG = '#0d1016';
const TAPE = '#f2b544';
let uid = 0;
const n = (v) => Math.round(v * 100) / 100;
const shade = (c) => mix(c, SHADOW, 0.45);
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
const glowLine = (d, c, w = 0.5, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${n(w * 3.4)}" opacity="${n(0.2 * o)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${n(o)}" fill="none" stroke-linecap="round"/>`;

// The finishes' colours. shell: the main plates; under: the body beneath them, grip and stock; trim: bands, rings and prongs; metal: barrels.
const FINISHES = {
  gunmetal: { shell: '#4f5562', under: '#2b3038', trim: '#b8963a', metal: '#7c838d' },
  yard: { shell: '#c8622a', under: '#3a3d44', trim: '#e0b830', metal: '#7c838d' },
  olive: { shell: '#5f6548', under: '#33362a', trim: '#c9bf9a', metal: '#6e6a5a' },
  polymer: { shell: '#6a717c', under: '#2b3038', trim: '#e9e3cf', metal: '#7c838d' },
  hazard: { shell: '#e0b830', under: '#2b3038', trim: '#1b1d22', metal: '#7c838d' },
  blueblack: { shell: '#34406a', under: '#2a3142', trim: '#c9ced6', metal: '#4a505c' },
  anodised: { shell: '#2f343e', under: '#4a505c', trim: '#9aa1ab', metal: '#5a616c' },
  ceramic: { shell: '#d8dce2', under: '#8a929e', trim: '#2b3038', metal: '#b8bec8' },
  blackgold: { shell: '#25282f', under: '#3a3d44', trim: '#d4a640', metal: '#3a404b' },
  cinnabar: { shell: '#9a2c22', under: '#3a2a2c', trim: '#d4a640', metal: '#3a404b' },
  violet: { shell: '#5a3a92', under: '#3b2a2e', trim: '#cbbf98', metal: '#8a9468' },
  jade: { shell: '#2f7a64', under: '#2a4a40', trim: '#d4a640', metal: '#9a8650' },
  holo: { shell: '#9fb6cc', under: '#3a404b', trim: '#ff4fb8', metal: '#c9ced6' },
};
const SALVAGE = { ...FINISHES.gunmetal, shell: '#7c838d' }; // a street Liner's one part off another gun

/** A box with a lit band on top and a shaded band underneath. */
function block(x, y, w, h, fill, c, rx = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${c.lit(fill, 0.5)}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y + h - b)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${shade(fill)}"/>${c.detail ? blockDetail(x, y, w, h, fill, c, rx) : ''}`;
}
const tube = (x, y, w, h, fill, c) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h * 0.3)}" fill="${c.lit(fill, 0.55)}"/><rect x="${n(x)}" y="${n(y + h * 0.75)}" width="${n(w)}" height="${n(h * 0.25)}" fill="${shade(fill)}"/>`;

/** The parts, drawn. Returns { svg, anchors } (anchors for the mods and the charm, as the sidearm's). */
function drawParts(k, S, c) {
  const N = k.nums;
  const street = !c.pro;
  const colOf = (part, key) => (street && N.salvage === part ? SALVAGE[key] : S[key]);
  const out = [];
  const cy = 13;
  const bh = N.depth;
  const top = cy - bh * 0.55; const bot = cy + bh * 0.45;
  const stockLen = k.stock === 'none' ? 2.5 : N.stock;
  const emitLen = { lens: 4, crystal: 7, fork: 6, crown: 5 }[k.emitter] ?? 4;
  const bodyLen = N.body;
  let barrelLen = N.barrel;
  const over = stockLen + bodyLen + barrelLen + emitLen - 88;
  if (over > 0) barrelLen = Math.max(5, barrelLen - over);
  const total = stockLen + bodyLen + barrelLen + emitLen;
  const sx = (96 - total) / 2; const bx = sx + stockLen; const rx = bx + bodyLen; const ex = rx + barrelLen; const end = ex + emitLen;
  const bullpup = k.cell === 'box';
  const gx = bx + bodyLen * (bullpup ? 0.58 : 0.3); // the grip's front top
  const beam = c.beam;

  // A hip-pack cable, behind everything.
  if (k.cell === 'pack') {
    const d = `M${n(gx + 5)} ${n(bot)} C ${n(gx + 4)} 30, ${n(sx)} 27, ${n(sx - 6)} 31`;
    out.push(glowLine(d, beam, 0.45, c.dim), `<path d="${d}" stroke="#1d2026" stroke-width="0.5" stroke-dasharray="0.6 1.2" fill="none"/>`);
  }

  // Stock.
  const stockCol = colOf('stock', 'under');
  if (k.stock === 'none') out.push(block(sx, top + 1, stockLen + 0.6, bh - 2, shade(S.under), c, 0.6));
  if (k.stock === 'solid') out.push(poly([[bx, top + 0.8], [sx + 1.5, cy - 2.4], [sx, cy - 2.2], [sx, bot + 4.2], [sx + 2, bot + 4.4], [bx, bot]], stockCol), poly([[bx, top + 0.8], [sx + 1.5, cy - 2.4], [sx + 1.5, cy - 1.6], [bx, top + 1.6]], c.lit(stockCol, 0.5)), `<rect x="${n(sx - 0.6)}" y="${n(cy - 2.4)}" width="1.6" height="${n(bot + 6.8 - cy)}" fill="${c.dark}"/>`);
  if (k.stock === 'skeletal') {
    const tc = colOf('stock', 'trim');
    out.push(`<path d="M${n(bx)} ${n(top + 1.4)} L${n(sx + 2)} ${n(top + 0.4)} L${n(sx + 1)} ${n(bot + 4)} L${n(bx - 3)} ${n(bot + 0.6)}" stroke="${tc}" stroke-width="1.2" fill="none" stroke-linejoin="round"/>`);
    for (let i = 1; i <= 3; i++) { const x = bx - (stockLen - 2) * (i / 4); out.push(`<path d="M${n(x)} ${n(top + 1.2)} Q${n(x - 1.4)} ${n(cy + 1)} ${n(x - 0.6)} ${n(bot + 2.6 * (i / 3))}" stroke="${tc}" stroke-width="0.6" fill="none"/>`); }
    out.push(poly([[sx + 2.6, top - 0.6], [sx + 0.4, top - 0.2], [sx - 0.6, bot + 4.6], [sx + 1.8, bot + 4.4]], S.shell), poly([[sx + 2.6, top - 0.6], [sx + 0.4, top - 0.2], [sx + 0.3, top + 0.6], [sx + 2.4, top + 0.3]], c.lit(S.shell, 0.5)));
  }
  if (k.stock === 'brace') {
    out.push(`<path d="M${n(bx)} ${n(top + 1.2)} L${n(sx + 1.4)} ${n(top + 1.8)} M${n(bx)} ${n(bot - 1)} L${n(sx + 1.4)} ${n(bot + 3)}" stroke="${stockCol}" stroke-width="0.9"/>`);
    out.push(block(sx, top + 0.6, 1.8, bot + 4 - top, c.dark, c, 0.6));
  }

  const g = { sx, bx, rx, ex, end, gx, cy, top, bot, stockLen, bodyLen, barrelLen, bodyEnd: rx + 0.4 };
  const own = (part) => (street && N.salvage === part ? { ...S, ...SALVAGE, trim: S.trim } : S);
  const more = (at) => { if (c.detail) out.push(linerDetail(at, k, own(at), c, g)); }; // the small details, at each part's depth (ui/gundetail.js)
  more('stock');

  // Barrel.
  const metal = colOf('barrel', 'metal');
  if (k.barrel === 'single') { out.push(tube(rx, cy - 1.5, barrelLen, 3, metal, c)); for (let i = 0; i < N.rings; i++) out.push(`<rect x="${n(rx + 1 + i * (barrelLen - 2) / N.rings)}" y="${n(cy - 2)}" width="1" height="4" fill="${S.under}"/>`); }
  if (k.barrel === 'twin') { out.push(tube(rx, cy - 2.6, barrelLen, 2.2, metal, c), tube(rx, cy + 0.4, barrelLen * 0.92, 2.2, metal, c)); for (let i = 0; i < N.rings; i++) out.push(`<rect x="${n(rx + 1.2 + i * (barrelLen - 3) / N.rings)}" y="${n(cy - 3)}" width="0.9" height="6" fill="${S.trim}"/>`); }
  if (k.barrel === 'triple') {
    out.push(tube(rx, cy - 3.2, barrelLen, 2, metal, c), tube(rx, cy - 1, barrelLen + 0.6, 2, mix(metal, beam, 0.15), c), tube(rx, cy + 1.2, barrelLen * 0.94, 2, metal, c));
    out.push(`<path d="M${n(rx)} ${n(cy)} H${n(rx + barrelLen)}" stroke="${beam}" stroke-width="0.35" opacity="${n(0.5 * c.dim)}"/>`);
    for (let i = 0; i < N.rings; i++) { const x = rx + 1.4 + i * (barrelLen - 3) / N.rings; out.push(`<rect x="${n(x)}" y="${n(cy - 3.7)}" width="1" height="8" rx="0.4" fill="${S.trim}"/><rect x="${n(x + 0.6)}" y="${n(cy - 3.7)}" width="0.4" height="8" fill="${c.lit(S.trim, 0.5)}"/>`); }
    out.push(`<path d="M${n(rx + 2)} ${n(cy - 3.6)} Q${n(rx + barrelLen * 0.45)} ${n(cy - 6)} ${n(rx + barrelLen * 0.8)} ${n(cy - 3.6)}" stroke="${S.under}" stroke-width="0.6" fill="none"/>`);
  }
  if (k.barrel === 'finned') {
    out.push(block(rx, cy - 2.8, barrelLen, 5.6, colOf('barrel', 'under'), c, 0.4));
    for (let i = 0; i < N.fins; i++) { const x = rx + 1 + i * (barrelLen - 2) / N.fins; out.push(`<rect x="${n(x)}" y="${n(cy - 2.8)}" width="${n(Math.min(1.1, (barrelLen - 2) / N.fins * 0.5))}" height="5.6" fill="${shade(S.under)}"/>${c.pro ? `<rect x="${n(x)}" y="${n(cy - 2.8)}" width="0.8" height="0.6" fill="${beam}" opacity="0.7"/>` : ''}`); }
  }
  if (k.barrel === 'coil') {
    out.push(`<rect x="${n(rx)}" y="${n(cy - 0.6)}" width="${n(barrelLen)}" height="1.2" fill="${metal}"/>`, glowLine(`M${n(rx)} ${n(cy)} H${n(rx + barrelLen)}`, beam, 0.3, 0.6 * c.dim));
    const rings = N.fins + 2;
    for (let i = 0; i < rings; i++) { const x = rx + 0.8 + i * (barrelLen - 1.6) / (rings - 1); out.push(`<ellipse cx="${n(x)}" cy="${cy}" rx="0.55" ry="3" fill="none" stroke="${S.trim}" stroke-width="0.55"/><path d="M${n(x + 0.4)} ${n(cy - 2.6)} v1.4" stroke="${c.lit(S.trim, 0.6)}" stroke-width="0.3"/>`); }
  }

  more('barrel');

  // Body.
  const bodyEnd = rx + 0.4;
  if (k.body === 'slab') {
    out.push(poly([[bx + 1.5, top], [bodyEnd - 2, top], [bodyEnd, top + 2], [bodyEnd, bot], [bx, bot], [bx, top + 1.5]], S.shell));
    out.push(poly([[bx + 1.5, top], [bodyEnd - 2, top], [bodyEnd - 1.4, top + 0.9], [bx + 1, top + 0.9]], c.lit(S.shell, 0.5)), `<rect x="${n(bx)}" y="${n(bot - 0.9)}" width="${n(bodyLen + 0.4)}" height="0.9" fill="${shade(S.shell)}"/>`);
    out.push(`<path d="M${n(bx + 3)} ${n(cy + 0.5)} H${n(bodyEnd - 3)}" stroke="${shade(S.shell)}" stroke-width="0.4"/>`);
  }
  if (k.body === 'shroud') {
    out.push(block(bx, top - 0.6, bodyLen + 0.4, bh + 1.2, S.shell, c, 2.4));
    const vx = bodyEnd - 8;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) out.push(`<circle cx="${n(vx + i * 1.6)}" cy="${n(top + 2 + j * 1.8)}" r="0.42" fill="${BG}"/>`);
    out.push(`<rect x="${n(bx + 3)}" y="${n(cy)}" width="${n(bodyLen * 0.4)}" height="0.5" fill="${shade(S.shell)}"/>`);
  }
  if (k.body === 'ribbed') {
    out.push(block(bx, top, bodyLen + 0.4, bh, S.under, c, 1.2));
    out.push(glowLine(`M${n(bx + 2)} ${n(cy + 0.6)} H${n(bodyEnd - 2)}`, beam, 0.3, 0.7 * c.dim));
    for (let i = 0; i < N.rings + 2; i++) { const x = bx + 3 + i * (bodyLen - 6) / (N.rings + 1); out.push(`<path d="M${n(x)} ${n(top - 0.2)} Q${n(x + 1.6)} ${n(cy)} ${n(x + 0.4)} ${n(bot + 0.2)}" stroke="${S.trim}" stroke-width="0.8" fill="none"/>`); }
  }
  if (k.body === 'spine') {
    // The under-body, bone bands round it, then the dorsal plates rising to the rear like scales (the owner's beam rifle).
    out.push(block(bx, top + 1.6, bodyLen + 0.4, bh - 1.6, S.under, c, 1.6));
    for (let i = 0; i < N.rings + 1; i++) { const x = bx + bodyLen * 0.45 + i * (bodyLen * 0.5) / (N.rings + 1); out.push(`<path d="M${n(x)} ${n(top + 1.8)} Q${n(x + 1.4)} ${n(cy + 1)} ${n(x + 0.3)} ${n(bot)}" stroke="${S.trim}" stroke-width="0.7" fill="none"/>`); }
    const P = N.plates; const span = bodyLen * 0.85;
    for (let i = 0; i < P; i++) {
      const x0 = bx + 1 + i * span / P; const w = span / P + 1.6; const rise = 2.4 * (1 - i / P) + 0.6;
      out.push(poly([[x0, top + 2], [x0 + 0.8, top + 1.6 - rise], [x0 + w, top + 1.8 - rise * 0.6], [x0 + w + 0.4, top + 2.4]], i % 2 ? S.shell : mix(S.shell, BG, 0.15)));
      out.push(`<path d="M${n(x0 + 0.8)} ${n(top + 1.6 - rise)} L${n(x0 + w)} ${n(top + 1.8 - rise * 0.6)}" stroke="${c.lit(S.shell, 0.6)}" stroke-width="0.4"/>`);
    }
  }

  more('body');

  // Grip and guard.
  out.push(poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 3.4, bot + 8.4], [gx - 1.2, bot + 7.9]], S.under), poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 4.8, bot + 0.6], [gx + 0.1, bot + 0.6]], c.lit(S.under, 0.5)));
  out.push(`<path d="M${n(gx + 5.4)} ${n(bot)} Q${n(gx + 6)} ${n(bot + 2.8)} ${n(gx + 8.8)} ${n(bot + 2.4)} L${n(gx + 9.2)} ${n(bot)}" stroke="${S.under}" stroke-width="0.7" fill="none"/>`);
  if (k.dress.includes('tape')) for (let i = 0; i < 3; i++) out.push(`<path d="M${n(gx - 0.2)} ${n(bot + 2 + i * 1.6)} l4.6 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.7"/>`);

  more('grip');

  // Cell.
  if (k.cell === 'box') out.push(block(bx + 1.4, bot - 0.4, gx - bx - 2, 5.2, colOf('cell', 'under'), c, 0.5), `<rect x="${n(bx + 3)}" y="${n(bot + 1.2)}" width="${n(gx - bx - 5)}" height="1.6" fill="${BG}"/><rect x="${n(bx + 3.3)}" y="${n(bot + 1.5)}" width="${n((gx - bx - 5.6) * 0.7)}" height="1" fill="${beam}" opacity="${n(0.8 * c.dim)}"/>`);
  if (k.cell === 'canister') {
    const ccx = gx + 10.5; const ccy = bot + 4.2;
    out.push(`<rect x="${n(ccx - 1)}" y="${n(bot - 0.4)}" width="2" height="1.6" fill="${S.under}"/>`);
    out.push(`<ellipse cx="${n(ccx)}" cy="${n(ccy)}" rx="3.4" ry="4.2" fill="${beam}" opacity="${n(0.14 * c.dim)}"/>`);
    out.push(`<ellipse cx="${n(ccx)}" cy="${n(ccy)}" rx="2.8" ry="3.6" fill="${mix(beam, BG, street ? 0.7 : 0.45)}"/>`);
    const vr = makeRng(N.veins); let d = '';
    for (let i = 0; i < 4; i++) {
      let x = ccx - 1.8 + vr() * 3.6; let y = ccy - 3; d += `M${n(x)} ${n(y)}`;
      for (let j = 0; j < 4; j++) { x = Math.max(ccx - 2.2, Math.min(ccx + 2.2, x - 1 + vr() * 2)); y += 1.5; d += ` L${n(x)} ${n(y)}`; }
    }
    out.push(`<path d="${d}" stroke="${mix(beam, '#ffffff', 0.3)}" stroke-width="0.25" fill="none" opacity="${n(0.9 * c.dim)}"/>`);
    out.push(`<rect x="${n(ccx - 2.9)}" y="${n(ccy - 1.2)}" width="5.8" height="0.9" fill="${colOf('cell', 'trim')}"/><rect x="${n(ccx - 2.9)}" y="${n(ccy + 1.6)}" width="5.8" height="0.9" fill="${colOf('cell', 'trim')}"/>`);
    out.push(`<path d="M${n(ccx + 1.2)} ${n(ccy - 3)} Q${n(ccx + 2.4)} ${n(ccy)} ${n(ccx + 1.2)} ${n(ccy + 3)}" stroke="#ffffff" stroke-width="0.3" opacity="0.35" fill="none"/>`);
  }
  if (k.cell === 'vials') {
    const vc = colOf('cell', 'shell');
    for (let i = 0; i < 2; i++) { const vx = bx + 3 + i * 3.2; out.push(`<rect x="${n(vx)}" y="${n(top - 3.6)}" width="2" height="4" rx="0.8" fill="${mix(vc, BG, 0.5)}"/><rect x="${n(vx + 0.3)}" y="${n(top - 2.4 + i * 0.6)}" width="1.4" height="${n(2.6 - i * 0.6)}" rx="0.5" fill="${beam}" opacity="${n(0.85 * c.dim)}"/><rect x="${n(vx - 0.2)}" y="${n(top - 4.2)}" width="2.4" height="0.8" fill="${S.trim}"/>`); }
  }

  more('cell');

  // Emitter.
  if (k.emitter === 'lens') out.push(block(ex, cy - 2.6, emitLen - 1, 5.2, S.under, c, 0.6), `<ellipse cx="${n(end - 1)}" cy="${cy}" rx="1.2" ry="3" fill="${beam}" opacity="${n(0.25 * c.dim)}"/><ellipse cx="${n(end - 1)}" cy="${cy}" rx="0.6" ry="2.2" fill="${mix(beam, '#ffffff', street ? 0.15 : 0.5)}" opacity="${n(c.dim)}"/>`);
  if (k.emitter === 'crown') {
    out.push(block(ex, cy - 2.4, emitLen - 1.4, 4.8, S.under, c, 0.5));
    for (let i = 0; i < 4; i++) out.push(poly([[end - 2.4, cy - 2.6 + i * 1.6], [end, cy - 2.3 + i * 1.6], [end - 2.4, cy - 1.8 + i * 1.6]], S.trim));
    out.push(`<ellipse cx="${n(end - 1.6)}" cy="${cy}" rx="0.5" ry="1.6" fill="${beam}" opacity="${n(c.dim)}"/>`);
  }
  if (k.emitter === 'fork') {
    out.push(block(ex, cy - 2.4, 2, 4.8, S.under, c, 0.4));
    out.push(poly([[ex + 2, cy - 2.4], [end, cy - 2.8], [end, cy - 1.8], [ex + 2, cy - 1.2]], S.trim), poly([[ex + 2, cy + 1.2], [end, cy + 1.8], [end, cy + 2.8], [ex + 2, cy + 2.4]], S.trim));
    out.push(glowLine(`M${n(end - 0.4)} ${n(cy - 1.7)} L${n(end - 1)} ${n(cy - 0.2)} L${n(end - 0.2)} ${n(cy + 0.4)} L${n(end - 0.6)} ${n(cy + 1.7)}`, beam, 0.3, c.dim));
  }
  if (k.emitter === 'crystal') {
    out.push(block(ex, cy - 2.2, 1.8, 4.4, S.trim, c, 0.4));
    out.push(`<ellipse cx="${n(end - 2)}" cy="${cy}" rx="4" ry="3.4" fill="${beam}" opacity="${n(0.13 * c.dim)}"/>`);
    out.push(poly([[ex + 1.8, cy - 1.6], [end - 2.4, cy - 1.4], [end, cy], [end - 2.4, cy + 1.4], [ex + 1.8, cy + 1.6]], mix(beam, '#ffffff', 0.35), ` opacity="${n(0.92 * c.dim)}"`));
    out.push(poly([[ex + 1.8, cy - 1.6], [end - 2.4, cy - 1.4], [end, cy], [ex + 1.8, cy - 0.2]], mix(beam, '#ffffff', 0.7), ` opacity="${n(0.8 * c.dim)}"`));
    out.push(`<path d="M${n(ex + 3)} ${n(cy + 0.6)} L${n(end - 2.6)} ${n(cy + 0.4)}" stroke="${mix(beam, BG, 0.4)}" stroke-width="0.25"/>`);
  }

  more('emitter');

  // Top.
  const tx = bx + bodyLen * 0.55; const tTop = k.body === 'spine' ? top - 0.2 : top;
  if (k.top === 'sight') out.push(`<rect x="${n(tx - 0.5)}" y="${n(tTop - 2.6)}" width="1" height="2.6" fill="${S.under}"/>`, poly([[tx - 3, tTop - 5], [tx + 3, tTop - 5], [tx + 3.8, tTop - 2.6], [tx - 2.2, tTop - 2.6]], S.under), poly([[tx - 1.8, tTop - 4.5], [tx + 2.4, tTop - 4.5], [tx + 2.9, tTop - 3.1], [tx - 1.3, tTop - 3.1]], beam, ` opacity="${n(0.75 * c.dim)}"`));
  if (k.top === 'handle') out.push(block(tx - 3, tTop - 3, 7, 2.4, S.trim, c, 0.4), `<rect x="${n(tx - 2.4)}" y="${n(tTop - 0.8)}" width="0.8" height="1.2" fill="${S.under}"/><rect x="${n(tx + 2.6)}" y="${n(tTop - 0.8)}" width="0.8" height="1.2" fill="${S.under}"/>`, `<rect x="${n(tx - 1.4)}" y="${n(tTop - 2.4)}" width="3" height="1.1" fill="${BG}"/><rect x="${n(tx - 1.1)}" y="${n(tTop - 2.1)}" width="${c.pro ? 2.2 : 1.2}" height="0.5" fill="${beam}" opacity="${n(c.dim)}"/>`);
  if (k.top === 'holo') {
    const hy = Math.max(4, tTop - 4.2); // inside the frame's top edge, even scaled up

    out.push(block(tx - 1.6, tTop - 1.6, 3.2, 1.6, S.under, c, 0.3), poly([[tx - 0.6, tTop - 1.6], [tx + 0.6, tTop - 1.6], [tx + 2.4, hy + 2], [tx - 2.4, hy + 2]], beam, ` opacity="${n(0.12 * c.dim)}"`));
    out.push(`<circle cx="${n(tx)}" cy="${n(hy)}" r="1.7" fill="none" stroke="${beam}" stroke-width="0.35" opacity="${n(0.85 * c.dim)}"/><path d="M${n(tx - 2.4)} ${n(hy)} h1.4 M${n(tx + 1)} ${n(hy)} h1.4 M${n(tx)} ${n(hy - 2.4)} v1.4" stroke="${beam}" stroke-width="0.3" opacity="${n(0.85 * c.dim)}"/><circle cx="${n(tx)}" cy="${n(hy)}" r="0.35" fill="${beam}"/>`);
  }
  if (k.top === 'fins') for (let i = 0; i < N.fins; i++) { const fx = bx + 4 + i * 1.9; if (fx > bodyEnd - 3) break; out.push(`<rect x="${n(fx)}" y="${n(top - 2)}" width="1.1" height="2" fill="${S.under}"/>${c.pro ? `<rect x="${n(fx)}" y="${n(top - 2)}" width="1.1" height="0.6" fill="#ff7a3d" opacity="0.85"/>` : ''}`); }

  // The dress: the city on it, kept apart so it goes over the mod (2026-12-22: a circuit or clouds ran across the labels).
  const body0 = out.splice(0).join('');
  const dx = bx + bodyLen * (bullpup ? 0.16 : 0.62); // a clear patch of body for a decal
  if (k.dress.includes('hanzi')) {
    const [glyph] = LINER_PARTS.hanzi[k.hanzi] ?? LINER_PARTS.hanzi[0];
    out.push(`<rect x="${n(dx - 0.2)}" y="${n(cy - 2.6)}" width="4.4" height="4.4" fill="${street ? '#e9e3cf' : BG}" opacity="${street ? 0.9 : 0.75}"/><text x="${n(dx + 2)}" y="${n(cy + 0.9)}" font-size="3.6" text-anchor="middle" fill="${street ? '#9a2c22' : beam}" font-family="'PingFang TC','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif" font-weight="700">${glyph}</text>`);
  }
  if (k.dress.includes('readout')) { const r0 = Math.min(bx + bodyLen * (bullpup ? 0.72 : 0.12), k.body === 'shroud' ? bodyEnd - 16.4 : 99); /* clear of the shroud's vents */ out.push(`<rect x="${n(r0)}" y="${n(cy - 1.8)}" width="5.6" height="3" fill="${BG}"/><text x="${n(r0 + 2.8)}" y="${n(cy + 0.75)}" font-size="2.6" text-anchor="middle" fill="${beam}" opacity="${n(c.dim)}" font-family="'Share Tech Mono','DejaVu Sans Mono',monospace">${k.readout}</text>`); }
  if (k.dress.includes('cable')) out.push(glowLine(`M${n(gx + 6)} ${n(bot - 0.4)} C ${n(gx + 14)} ${n(bot + 5)}, ${n(ex - 6)} ${n(cy + 7)}, ${n(ex + 0.6)} ${n(cy + 2.2)}`, beam, 0.35, 0.9 * c.dim));
  if (k.dress.includes('chevrons')) { const chx = k.barrel === 'coil' || k.barrel === 'triple' ? bx + 2 : rx + 1; for (let i = 0; i < 3; i++) out.push(`<path d="M${n(chx + i * 1.5)} ${n(cy - 1.8)} l1 1.6 l-1 1.6" stroke="${street ? '#1b1d22' : S.trim}" stroke-width="0.5" fill="none" opacity="0.9"/>`); }
  if (k.dress.includes('barcode')) {
    const bcx = k.stock === 'none' || k.stock === 'brace' ? bx + 2 : sx + stockLen * 0.35;
    out.push(`<rect x="${n(bcx - 0.3)}" y="${n(cy - 0.4)}" width="4.6" height="2.6" fill="#e9e3cf" opacity="0.9"/>`);
    [0, 0.6, 1, 1.8, 2.2, 3, 3.4].forEach((d, i) => out.push(`<rect x="${n(bcx + d)}" y="${n(cy - 0.1)}" width="${i % 3 ? 0.25 : 0.4}" height="2" fill="#1b1d22"/>`));
  }

  const bandX = bx + bodyLen * (bullpup ? 0.38 : 0.08);
  return { total, svg: body0, dress: out.join(''), anchors: { band: [bandX, top + 1, bandX + 7, bot - 0.6], grip: [gx, bot], lanyard: [k.stock === 'none' ? gx + 2 : sx + 1.6, k.stock === 'none' ? bot + 7.6 : bot + 4], face: [bx + bodyLen * 0.85, cy + 0.6] } };
}

/** The mods that aren't parts: stripes, a neon circuit or gold clouds across the band, grip tape. (A bank sight is the top part.) */
function linerMod(kind, a, S, c) {
  const [x0, y0, x1, y1] = a.band; const [gx, gy] = a.grip;
  switch (kind) {
    case 'stripes': return [0, 1.6].map((d) => poly([[x0 + d, y0], [x0 + d + 0.9, y0], [x0 + d + 1.9, y1], [x0 + d + 1, y1]], S.trim)).join('');
    case 'circuit': return glowLine(`M${n(x0)} ${n((y0 + y1) / 2)} H${n((x0 + x1) / 2)} L${n((x0 + x1) / 2 + 1.2)} ${n(y0 + 1)} H${n(x1)}`, c.beam, 0.3);
    case 'clouds': { const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
      return `<path d="M${n(cx - 3)} ${n(cy + 0.6)} q1 -1.6 2 0 q1 -1.6 2 0 q1 -1.6 2 0" stroke="#d4a640" stroke-width="0.45" fill="none"/><circle cx="${n(cx - 2)}" cy="${n(cy - 0.8)}" r="0.5" fill="none" stroke="#d4a640" stroke-width="0.35"/>`; }
    case 'tape': return [0, 1.6, 3.2].map((d) => `<path d="M${n(gx - 0.4)} ${n(gy + 1.2 + d)} l5 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.65"/>`).join('');
    default: return '';
  }
}

/** A Liner in the 96×32 frame. look: { frame, finish, mod?, charm?, glow?, parts? } (no parts: drawn from its frame, the same every time). */
export function linerBuild({ light, neon, look, detail = true }) {
  const pro = LINER_LOOKS.finishes[look.finish]?.tier === 'verified';
  const S0 = FINISHES[look.finish] ?? FINISHES.gunmetal;
  const S = detail ? liftAll(S0) : S0;
  const c = { detail, dark: detail ? lift('#1d2026') : '#1d2026', id: `lg${++uid}`, pro, dim: pro ? 1 : 0.6, beam: GLOW_COLOURS[look.glow] ?? (pro ? neon : GLOW_COLOURS.red), lit: (col, t = 0.45) => mix(col, light, t) };
  const parts = look.parts ?? linerParts(look, makeRng(7));
  const { total, svg, dress, anchors } = drawParts(parts, S, c);
  const inner = svg + (look.mod ? linerMod(look.mod, anchors, S, c) : '') + dress + (look.charm ? sidearmCharm(look.charm, { lanyard: anchors.lanyard, face: anchors.face }, { light, neon: c.beam }) : '');
  // A short Liner is drawn a little bigger so every one fills the frame about as much (at most 1.15 times: the height has to fit).
  const k = Math.min(1.15, 86 / total);
  return k > 1.01 ? `<g transform="translate(48 14) scale(${n(k)}) translate(-48 -14)">${inner}</g>` : inner;
}
