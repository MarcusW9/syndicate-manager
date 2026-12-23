// The shotgun, built from parts (2026-12-16; docs/mockups/2026-12-16-shotgun/; owner: "Make shotguns somewhat component based so there
// can be various combinations"). A shotgun's look (data/gearLooks.js SHOTGUN_LOOKS, SHOTGUN_PARTS) is { frame, finish, mod?, charm?, glow,
// parts }: eight slots back to front (stock, action, barrel, a magazine under it, a shroud over it, the muzzle, a top fitting, a panel on
// the action), the dress (a hanzi decal, chevrons, a barcode, tape) and numbers of its own (lengths, holes, shells). The finish colours
// it; the glow is its choke ring, readout and lights, dimmed on a street gun. Drawn like every gear drawing (ART.md "Gear"): flat colour,
// hard light from the right, no outlines, a lit band on top, a navy shadow under, in the 96×32 frame with the muzzle to the right.
import { blockDetail, drum, liftAll, lift, shotgunDetail } from './gundetail.js';
import { mix, GLOW_COLOURS, sidearmCharm } from './art.js';
import { shotgunParts } from '../core/looks.js';
import { makeRng } from '../core/rng.js';
import { SHOTGUN_LOOKS, LINER_PARTS } from '../data/gearLooks.js';

const SHADOW = '#1b2340'; // as ui/art.js
const BG = '#0d1016';
const TAPE = '#f2b544';
const BRASS = '#c9a04a';
const HULL = '#a8352e';
let uid = 0;
const n = (v) => Math.round(v * 100) / 100;
const shade = (c) => mix(c, SHADOW, 0.45);
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
const glowLine = (d, c, w = 0.5, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${n(w * 3.4)}" opacity="${n(0.2 * o)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${n(o)}" fill="none" stroke-linecap="round"/>`;

// The finishes' colours. body: the action and its plates; furn: stock, grip and pump (wood on the wood finishes); trim: bands, rails,
// the rib; metal: the barrel.
const FINISHES = {
  gunmetal: { body: '#4f5562', furn: '#2b3038', trim: '#b8963a', metal: '#7c838d' },
  ferry: { body: '#6d737c', furn: '#7a6a58', trim: '#c9bf9a', metal: '#7c838d' },
  walnut: { body: '#3a3f4c', furn: '#5a3a26', trim: '#b8963a', metal: '#4a505c' },
  rust: { body: '#5b5048', furn: '#4a3020', trim: '#9aa0a8', metal: '#6e6058' },
  polymer: { body: '#6a717c', furn: '#2b3038', trim: '#e9e3cf', metal: '#7c838d' },
  hazard: { body: '#e0b830', furn: '#2b3038', trim: '#1b1d22', metal: '#7c838d' },
  anodised: { body: '#2f343e', furn: '#1d2026', trim: '#9aa1ab', metal: '#4a505c' },
  ceramic: { body: '#d8dce2', furn: '#2b3038', trim: '#f2f4f7', metal: '#b8bec8' },
  blackgold: { body: '#25282f', furn: '#3a1416', trim: '#d4a640', metal: '#3a404b' },
  giltwood: { body: '#b8bec8', furn: '#6a3a22', trim: '#d4a640', metal: '#8a909a' },
  cinnabar: { body: '#9a2c22', furn: '#3a2a2c', trim: '#d4a640', metal: '#3a404b' },
  jade: { body: '#2f7a64', furn: '#2a4a40', trim: '#d4a640', metal: '#9a8650' },
  holo: { body: '#9fb6cc', furn: '#3a404b', trim: '#ff4fb8', metal: '#c9ced6' },
};

/** A box with a lit band on top and a shaded band underneath. */
function block(x, y, w, h, fill, c, rx = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${c.lit(fill, 0.5)}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y + h - b)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${shade(fill)}"/>${c.detail ? blockDetail(x, y, w, h, fill, c, rx) : ''}`;
}
const tube = (x, y, w, h, fill, c) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h * 0.3)}" fill="${c.lit(fill, 0.55)}"/><rect x="${n(x)}" y="${n(y + h * 0.75)}" width="${n(w)}" height="${n(h * 0.25)}" fill="${shade(fill)}"/>`;
/** A shell on its side (a carrier's): the hull and its brass head. */
const shellSide = (x, y, c) => block(x, y, 1.6, 3.4, HULL, c, 0.3) + `<rect x="${n(x)}" y="${n(y + 2.6)}" width="1.6" height="0.8" fill="${BRASS}"/>`;

/** The parts, drawn. Returns { total, svg, anchors } (anchors for the mods and the charm, as the Liner's). */
function drawParts(k, S, c) {
  const N = k.nums;
  const street = !c.pro;
  const glow = c.glow;
  const out = [];
  const cy = 13; // the bore's line
  // The action's box, by kind: [top, bottom] about the bore's line.
  const ACT = { pump: [-2.8, 4.8], break: [-3.6, 4.2], box: [-3.8, 4.6], shell: [-3.2, 4.4], block: [-5.4, 4.6] };
  const [ta, ba] = ACT[k.action] ?? ACT.pump;
  const top = cy + ta; const bot = cy + ba;
  const stockLen = k.action === 'shell' ? 16 : k.stock === 'none' ? (k.action === 'box' ? 3 : 0) : k.stock === 'sawn' ? 0 : N.stock;
  const muzLen = { plain: 1.2, choke: 3, duckbill: 9, halo: 3.4, ragged: 1, brake: 5 }[k.muzzle] ?? 1.2;
  const bodyLen = N.body;
  let barrelLen = N.barrel;
  const over = stockLen + bodyLen + barrelLen + muzLen - 88;
  if (over > 0) barrelLen = Math.max(8, barrelLen - over);
  const total = stockLen + bodyLen + barrelLen + muzLen + (k.stock === 'sawn' ? 8 : 0);
  const sx = (96 - total) / 2 + (k.stock === 'sawn' ? 8 : 0); const bx = sx + stockLen; const rx = bx + bodyLen; const ex = rx + barrelLen; const end = ex + muzLen;
  const bullpup = k.action === 'box';
  const gx = bx + bodyLen * (bullpup ? 0.55 : k.action === 'block' ? 0.2 : 0.32); // the grip's front top
  const BH = k.barrel === 'stub' ? 9 : k.barrel === 'twin' ? 7.2 : 3.2; // the barrel's height
  const bTop = cy - BH / 2; const bBot = cy + BH / 2;

  // Stock.
  const furn = S.furn;
  if (k.stock === 'full' || k.stock === 'folding') {
    const drop = k.stock === 'folding' ? 0.6 : 1;
    out.push(poly([[bx, top + 0.8], [sx + 1.2, top + 1.8 * drop], [sx, top + 1.8 * drop], [sx, bot + 3.6], [sx + 2, bot + 3.8], [bx, bot - 0.4]], furn));
    out.push(poly([[bx, top + 0.8], [sx + 1.2, top + 1.8 * drop], [sx + 1.2, top + 2.6 * drop], [bx, top + 1.6]], c.lit(furn, 0.45)));
    out.push(`<rect x="${n(sx - 0.8)}" y="${n(top + 1.6 * drop)}" width="1.8" height="${n(bot + 4 - top - 1.6 * drop)}" fill="${c.dark}"/>`); // the butt pad
    if (k.stock === 'folding') out.push(`<circle cx="${n(bx - 1.6)}" cy="${n(cy + 1)}" r="0.9" fill="${shade(furn)}"/><path d="M${n(sx + 3)} ${n(cy + 1.4)} H${n(bx - 3)}" stroke="${shade(furn)}" stroke-width="0.5"/>`);
  }
  if (k.stock === 'skeleton') {
    // A zigzag frame from the action to the butt (the owner's white slug gun), its pad solid.
    const tc = S.trim;
    out.push(`<path d="M${n(bx)} ${n(top + 1)} L${n(sx + 2)} ${n(top + 0.6)} M${n(bx)} ${n(bot - 0.6)} L${n(sx + 2)} ${n(bot + 3.4)}" stroke="${tc}" stroke-width="1.1" stroke-linecap="round"/>`);
    const z = 3; let d = `M${n(bx - 1)} ${n(top + 1)}`;
    for (let i = 1; i <= z; i++) { const x = bx - (stockLen - 3) * (i / z); d += ` L${n(x + (stockLen - 3) / (z * 2))} ${n(i % 2 ? bot + 1.6 * (i / z) : top + 1)} L${n(x)} ${n(i % 2 ? top + 1 : bot + 1.6 * (i / z))}`; }
    out.push(`<path d="${d}" stroke="${tc}" stroke-width="0.7" fill="none" stroke-linejoin="round"/>`);
    out.push(block(sx, top - 0.2, 2.4, bot + 4 - top, S.body, c, 0.6));
  }
  if (k.stock === 'none' && bullpup) out.push(block(sx, top + 0.6, stockLen + 0.6, bot - top + 0.4, shade(S.body), c, 0.8)); // the bullpup's butt end

  const portY = k.panel === 'readout' ? top + 3.5 : top + 1.6; // a pump's ejection port: under the shot counter when it has one (2026-12-22: it showed out from behind it)
  const g = { sx, bx, rx, ex, end, gx, cy, top, bot, bTop, bBot, stockLen, bodyLen, barrelLen, furn, bullpup, portY };
  const more = (at) => { if (c.detail) out.push(shotgunDetail(at, k, S, c, g)); }; // the small details, at each part's depth (ui/gundetail.js)
  more('stock');

  // Magazine under the barrel: a pump's tube always runs under it.
  const metal = S.metal;
  const tubeOn = k.action === 'pump' || k.mag === 'tube';
  if (tubeOn) out.push(block(rx - 0.4, bBot + 0.3, barrelLen * 0.72, 2.8, shade(metal), c, 1.2));

  // Barrel.
  if (k.barrel === 'single') out.push(tube(rx, bTop, barrelLen, BH, metal, c));
  if (k.barrel === 'twin') { out.push(tube(rx, bTop, barrelLen, 3.5, metal, c), tube(rx, cy + 0.1, barrelLen, 3.5, metal, c)); out.push(`<rect x="${n(rx)}" y="${n(bTop - 0.7)}" width="${n(barrelLen)}" height="0.7" fill="${S.trim}"/>`); }
  if (k.barrel === 'stub') {
    // The Pug's fat twin-bore housing: a rounded block, a rib of vents along it, the two bores at its mouth.
    out.push(block(rx - 1, bTop, barrelLen + 1, BH, S.body, c, 2));
    out.push(`<rect x="${n(rx + 1)}" y="${n(cy - 0.3)}" width="${n(barrelLen - 2)}" height="0.6" fill="${shade(S.body)}"/>`);
  }

  more('barrel');

  // Shroud over the barrel.
  const span = Math.max(6, barrelLen * (k.barrel === 'stub' ? 0.8 : 0.78));
  if (k.shroud === 'perforated' && k.barrel !== 'stub') {
    out.push(block(rx, bTop - 1, span, BH + 2, k.finish === 'giltwood' ? S.body : S.furn === '#5a3a26' ? S.body : shade(S.body), c, 0.8));
    for (let i = 0; i < N.holes; i++) out.push(`<circle cx="${n(rx + 2 + i * (span - 4) / Math.max(1, N.holes - 1))}" cy="${n(cy - 0.2)}" r="0.7" fill="${BG}"/>`);
  }
  if (k.shroud === 'vented') {
    const y0 = k.barrel === 'stub' ? bTop + 0.6 : bTop - 1; const h = k.barrel === 'stub' ? 2.2 : BH + 2;
    if (k.barrel !== 'stub') out.push(block(rx, y0, span, h, S.furn, c, 0.6));
    const cnt = Math.max(3, Math.round(span / 4));
    for (let i = 0; i < cnt; i++) out.push(`<rect x="${n(rx + 1.6 + i * (span - 3) / cnt)}" y="${n(y0 + 0.7)}" width="1.6" height="${n(Math.min(1.4, h - 1))}" fill="${BG}"/>`);
  }
  if (k.shroud === 'rail') {
    // A rail that leaves the action's top and loops forward over the barrel to the muzzle (the owner's white slug gun).
    const ry = top - 2.4;
    out.push(`<path d="M${n(bx + 2)} ${n(top + 0.2)} Q${n(bx + 3)} ${n(ry)} ${n(rx + 4)} ${n(ry)} L${n(ex - 4)} ${n(ry)} Q${n(ex - 0.6)} ${n(ry)} ${n(ex - 0.8)} ${n(bTop + 0.2)}" stroke="${S.trim}" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`);
    out.push(`<path d="M${n(rx + 4)} ${n(ry - 0.45)} L${n(ex - 4)} ${n(ry - 0.45)}" stroke="${c.lit(S.trim, 0.6)}" stroke-width="0.4"/>`);
    out.push(glowLine(`M${n(rx + 6)} ${n(ry + 0.7)} L${n(rx + 6 + Math.min(10, barrelLen * 0.3))} ${n(ry + 0.7)}`, glow, 0.3, c.dim));
  }
  if (k.shroud === 'chokes') for (let i = 0; i < 3; i++) { const x = rx + 4 + i * (barrelLen - 8) / 2.4; out.push(block(x, bTop - 0.9, 2.6, BH + 1.8, c.dark, c, 0.4), `<rect x="${n(x + 0.9)}" y="${n(bTop - 0.6)}" width="0.6" height="${n(BH + 1.2)}" fill="${glow}" opacity="${n(c.dim)}"/>`); }

  // The pump, on the tube.
  if (k.action === 'pump') {
    const px = rx + barrelLen * 0.16; const pw = Math.min(14, barrelLen * 0.36);
    out.push(block(px, bBot - 0.6, pw, 4.8, furn, c, 1));
    for (let i = 1; i < 5; i++) out.push(`<rect x="${n(px + i * pw / 5)}" y="${n(bBot + 0.2)}" width="0.7" height="3.2" fill="${shade(furn)}"/>`);
    more('pump');
  }

  // Action.
  const body = S.body;
  if (k.action === 'pump') out.push(block(bx, top, bodyLen + 0.4, bot - top, body, c, 0.6), `<rect x="${n(bx + bodyLen * 0.45)}" y="${n(portY)}" width="${n(bodyLen * 0.38)}" height="2" fill="${shade(body)}"/>`); // the ejection port
  if (k.action === 'break') {
    out.push(block(bx, top, bodyLen + 0.4, bot - top, body, c, 0.6));
    out.push(poly([[bx + 1, top], [bx + 4.6, top - 2.4], [bx + 6, top - 1.8], [bx + 3, top + 0.4]], shade(body))); // the lever
    out.push(`<circle cx="${n(rx - 1.2)}" cy="${n(bot - 1.6)}" r="0.9" fill="${shade(body)}"/>`); // the hinge pin
  }
  if (k.action === 'box') {
    out.push(block(bx, top, bodyLen + 0.4, bot - top, body, c, 0.8));
    if (street) out.push(`<path d="M${n(bx + 3)} ${n(top)} L${n(bx + 6)} ${n(bot)} M${n(bx + 8)} ${n(top)} L${n(bx + 11)} ${n(bot)}" stroke="${shade(body)}" stroke-width="0.6" opacity="0.5"/>`);
    out.push(block(bx + bodyLen * 0.2, top - 1.8, bodyLen * 0.6, 1.8, S.furn, c)); // the carry rail
  }
  if (k.action === 'shell') {
    // The clinic shell: one smooth piece from the butt to the barrel, stock and all.
    out.push(poly([[sx, top + 1.2], [rx - 6, top - 0.4], [rx + 0.4, top], [rx + 0.4, bot], [gx + 6, bot], [sx, bot + 3.4]], body));
    out.push(poly([[sx, top + 1.2], [rx - 6, top - 0.4], [rx + 0.4, top], [rx + 0.4, top + 0.8], [rx - 6, top + 0.4], [sx, top + 2]], c.lit(body, 0.5)));
    out.push(`<path d="M${n(bx - 2)} ${n(top + 0.6)} L${n(bx - 2)} ${n(bot + 1)}" stroke="${shade(body)}" stroke-width="0.4"/>`);
  }
  if (k.action === 'block') out.push(block(bx, top, bodyLen + 0.4, bot - top, body, c, 1.4), `<rect x="${n(bx + 1.6)}" y="${n(top + 1.4)}" width="${n(bodyLen - 3)}" height="0.8" fill="${shade(body)}"/>`);

  more('action');

  // Drum or box magazine (behind the grip on a bullpup, ahead of it otherwise).
  if (k.mag === 'drum') {
    const dx = bullpup ? bx + bodyLen * 0.28 : gx + 9; const dr = N.drum; const dy = bot + dr - 2.4;
    const dc = street ? (k.finish === 'hazard' ? '#3a3f47' : '#e0b830') : '#3a3f47';
    out.push(`<circle cx="${n(dx)}" cy="${n(dy)}" r="${dr}" fill="${dc}"/><path d="M${n(dx - dr)} ${n(dy - 0.6)} A${dr} ${dr} 0 0 1 ${n(dx + dr)} ${n(dy - 0.6)}" stroke="${c.lit(dc, 0.5)}" stroke-width="0.7" fill="none"/><circle cx="${n(dx)}" cy="${n(dy)}" r="${n(dr * 0.34)}" fill="${shade(dc)}"/>${c.detail ? drum(dx, dy, dr, dc, c) : ''}`);
    out.push(`<rect x="${n(dx + dr * 0.3)}" y="${n(dy + dr * 0.25)}" width="2.6" height="1.2" fill="${BG}"/><rect x="${n(dx + dr * 0.3 + 0.3)}" y="${n(dy + dr * 0.25 + 0.25)}" width="${n(Math.min(2, N.pips * 0.4))}" height="0.7" fill="${glow}" opacity="${n(c.dim)}"/>`);
  }
  if (k.mag === 'box') { const mx = bullpup ? bx + bodyLen * 0.18 : gx + 7; out.push(block(mx, bot - 0.4, 5, 6.4, S.furn, c, 0.5), `<rect x="${n(mx + 0.8)}" y="${n(bot + 1.2)}" width="3.4" height="0.6" fill="${shade(S.furn)}"/>`); }
  if (k.mag === 'carrier') {
    // Shells clipped along the stock (or the action, on a sawn-off).
    const cx0 = k.stock === 'full' || k.stock === 'folding' ? sx + stockLen * 0.25 : bx + 1;
    for (let i = 0; i < N.shells; i++) out.push(shellSide(cx0 + i * 2, cy - 1, c));
  }

  // Grip and trigger guard.
  if (k.action === 'block') {
    // The Pug's hand grip: curved back under the action, wood or the furniture colour.
    out.push(`<path d="M${n(gx)} ${n(bot - 0.4)} L${n(gx + 6)} ${n(bot - 0.4)} Q${n(gx + 5)} ${n(bot + 4)} ${n(gx + 2.6)} ${n(bot + 9.4)} L${n(gx - 2.4)} ${n(bot + 9)} Q${n(gx - 1.4)} ${n(bot + 3.6)} ${n(gx)} ${n(bot - 0.4)} Z" fill="${furn}"/>`);
    out.push(`<path d="M${n(gx + 1)} ${n(bot + 1.6)} Q${n(gx + 0.4)} ${n(bot + 4.6)} ${n(gx - 0.8)} ${n(bot + 7.6)}" stroke="${c.lit(furn, 0.4)}" stroke-width="0.5" fill="none"/>`);
  } else if (k.stock === 'sawn') {
    // One grip: the stock sawn off behind the action and rounded, swept down like a bird's head (2026-12-22: it was drawn beside a second, upright grip).
    out.push(`<path d="M${n(bx + 0.4)} ${n(top + 0.6)} L${n(bx - 3)} ${n(top + 1.6)} Q${n(bx - 7.6)} ${n(top + 4)} ${n(bx - 8.4)} ${n(bot + 4)} Q${n(bx - 8.4)} ${n(bot + 6)} ${n(bx - 6)} ${n(bot + 6)} L${n(bx - 3.6)} ${n(bot + 5)} Q${n(bx - 2.6)} ${n(bot + 1)} ${n(bx + 0.4)} ${n(bot - 0.2)} Z" fill="${furn}"/>`);
    out.push(`<path d="M${n(bx + 0.4)} ${n(top + 1)} L${n(bx - 3)} ${n(top + 2)} Q${n(bx - 7.1)} ${n(top + 4.4)} ${n(bx - 8)} ${n(bot + 3.6)}" stroke="${c.lit(furn, 0.45)}" stroke-width="0.7" fill="none"/>`);
    if (c.detail) out.push(`<path d="M${n(bx - 1)} ${n(cy + 0.4)} Q${n(bx - 5)} ${n(cy + 2.4)} ${n(bx - 6)} ${n(bot + 4.6)} M${n(bx - 1)} ${n(cy + 2.4)} Q${n(bx - 3.6)} ${n(bot + 0.6)} ${n(bx - 4.4)} ${n(bot + 4.4)}" stroke="${shade(furn)}" stroke-width="0.3" fill="none"/>`, `<circle cx="${n(bx - 6.2)}" cy="${n(bot + 3.6)}" r="0.7" fill="${BRASS}"/>`);
  } else if (k.action !== 'shell') {
    out.push(poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 3.4, bot + 8.2], [gx - 1.2, bot + 7.7]], S.furn === '#5a3a26' || k.finish === 'giltwood' ? furn : shade(S.furn)));
  } else {
    out.push(poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 3.4, bot + 8.2], [gx - 1.2, bot + 7.7]], body));
  }
  out.push(`<path d="M${n(gx + 5.4)} ${n(bot)} Q${n(gx + 6)} ${n(bot + 2.8)} ${n(gx + 8.8)} ${n(bot + 2.4)} L${n(gx + 9.2)} ${n(bot)}" stroke="${shade(S.furn)}" stroke-width="0.7" fill="none"/>`);
  if (k.dress.includes('tape') && k.stock !== 'sawn') for (let i = 0; i < 3; i++) out.push(`<path d="M${n(gx - 0.2)} ${n(bot + 2 + i * 1.6)} l4.6 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.7"/>`);
  if (k.dress.includes('tape') && k.stock === 'sawn') for (let i = 0; i < 3; i++) out.push(`<path d="M${n(bx - 7.6 - i * 0.3)} ${n(bot - 0.4 + i * 1.5)} L${n(bx - 2.3 - i * 0.4)} ${n(bot + 0.9 + i * 1.5)}" stroke="${TAPE}" stroke-width="0.6" opacity="0.7"/>`);

  more('grip');

  // Muzzle.
  const my = cy; const mh = BH;
  if (k.muzzle === 'plain') out.push(`<rect x="${n(ex)}" y="${n(bTop)}" width="1.2" height="${n(mh)}" fill="${c.lit(metal, 0.5)}"/>`);
  if (k.barrel === 'stub') out.push(`<circle cx="${n(ex - 0.6)}" cy="${n(cy - 2.1)}" r="1.5" fill="${BG}"/><circle cx="${n(ex - 0.6)}" cy="${n(cy + 2.1)}" r="1.5" fill="${BG}"/>`);
  if (k.muzzle === 'choke') out.push(block(ex, my - mh / 2 - 0.8, 3, mh + 1.6, c.dark, c, 0.4), `<rect x="${n(ex + 0.9)}" y="${n(my - mh / 2 - 0.5)}" width="0.6" height="${n(mh + 1)}" fill="${glow}" opacity="${n(c.dim)}"/><rect x="${n(ex + 0.6)}" y="${n(my - mh / 2 - 1.2)}" width="1.2" height="${n(mh + 2.4)}" fill="${glow}" opacity="${n(0.16 * c.dim)}"/>`);
  if (k.muzzle === 'brake') { out.push(block(ex, my - mh / 2 - 0.8, muzLen, mh + 1.6, S.furn, c, 0.4)); for (let i = 0; i < 2; i++) out.push(`<rect x="${n(ex + 1 + i * 2)}" y="${n(my - mh / 2 - 0.2)}" width="1" height="${n(mh + 0.4)}" fill="${BG}"/>`); }
  if (k.muzzle === 'ragged') { const pts = [[ex - 1, bTop], [ex, bTop]]; for (let y = bTop + 1; y < bBot; y += 1.2) pts.push([ex + ((y * 7) % 3 > 1.4 ? 0.8 : -0.2), y]); pts.push([ex, bBot], [ex - 1, bBot]); out.push(poly(pts, shade(metal))); }
  if (k.muzzle === 'duckbill') {
    const fc = c.pro && k.finish === 'ceramic' ? '#c7ccd4' : '#24282f';
    out.push(poly([[ex, my - 1.6], [end, my - 4.4], [end, my + 4.4], [ex, my + 1.6]], fc), poly([[ex, my - 1.6], [end, my - 4.4], [end, my - 3.6], [ex, my - 0.8]], c.lit(fc, 0.55)));
    out.push(`<rect x="${n(end - 0.6)}" y="${n(my - 4.4)}" width="0.8" height="8.8" fill="${glow}" opacity="${n(0.8 * c.dim)}"/>`);
  }
  if (k.muzzle === 'halo') {
    // A big lit ring round the mouth (the owner's energy shotgun): the glow wide and faint, the ring bright, the bore dark in it.
    const R = Math.max(4.2, mh / 2 + 1.6);
    out.push(block(ex, my - R + 0.6, 1.8, (R - 0.6) * 2, S.furn, c, 0.4));
    out.push(`<ellipse cx="${n(end - 0.8)}" cy="${my}" rx="${n(1.8)}" ry="${n(R + 1.6)}" fill="${glow}" opacity="${n(0.18 * c.dim)}"/><ellipse cx="${n(end - 0.8)}" cy="${my}" rx="1.1" ry="${n(R)}" fill="none" stroke="${glow}" stroke-width="0.8" opacity="${n(c.dim)}"/><ellipse cx="${n(end - 0.8)}" cy="${my}" rx="0.5" ry="${n(R * 0.5)}" fill="${BG}"/>`);
  }

  more('muzzle');

  // Top fittings.
  const tx = bx + bodyLen * 0.55; const tTop = k.shroud === 'rail' ? top - 3.4 : top;
  if (k.shroud === 'rail' && ['dot', 'scope'].includes(k.top)) out.push(`<path d="M${n(tx - 1.6)} ${n(tTop - 0.2)} H${n(tx + 1.8)} L${n(tx + 1.2)} ${n(top + 0.2)} H${n(tx - 1)} Z" fill="${c.dark}"/>`); // its riser: the rail is still low here (2026-12-22: the sight floated)
  if (k.top === 'bead') out.push(`<rect x="${n(ex - 1.6)}" y="${n(bTop - 0.9)}" width="1" height="0.9" fill="${c.lit(metal, 0.7)}"/>`);
  if (k.top === 'dot') out.push(block(tx - 2.6, tTop - 2.8, 5.2, 2.8, c.dark, c, 0.4), `<circle cx="${n(tx + 2)}" cy="${n(tTop - 1.4)}" r="0.55" fill="#ff3d5f"/><circle cx="${n(tx + 2)}" cy="${n(tTop - 1.4)}" r="1.2" fill="#ff3d5f" opacity="0.2"/>`);
  if (k.top === 'scope') out.push(`<rect x="${n(tx - 1)}" y="${n(tTop - 1.2)}" width="1.2" height="1.2" fill="${c.dark}"/><rect x="${n(tx + 2)}" y="${n(tTop - 1.2)}" width="1.2" height="1.2" fill="${c.dark}"/>`, tube(tx - 3, tTop - 4, 9, 2.8, '#2b3038', c), `<ellipse cx="${n(tx + 6)}" cy="${n(tTop - 2.6)}" rx="0.6" ry="1.3" fill="${glow}" opacity="${n(0.9 * c.dim)}"/>`);
  if (k.top === 'fin') out.push(poly([[bx + bodyLen * 0.3, top], [bx + bodyLen * 0.5, top - 4.6], [bx + bodyLen * 0.62, top - 4.2], [bx + bodyLen * 0.75, top]], S.trim), `<path d="M${n(bx + bodyLen * 0.5)} ${n(top - 4.6)} L${n(bx + bodyLen * 0.62)} ${n(top - 4.2)}" stroke="${c.lit(S.trim, 0.6)}" stroke-width="0.4"/>`);

  // The dress: the city on it, kept apart so it goes over the mod (2026-12-22: a circuit or clouds ran across the labels).
  const body0 = out.splice(0).join('');
  more('port');
  // The panel on the action.
  const panX = bx + bodyLen * (bullpup ? 0.62 : 0.1); const panW = Math.min(10, bodyLen * (bullpup ? 0.3 : 0.4));
  if (k.panel === 'lattice') {
    // A lattice of small triangles lit from behind (the owner's heirloom pump), in the glow or a warm orange on a street gun.
    const lc = street ? '#ff8a3d' : glow;
    out.push(`<rect x="${n(panX)}" y="${n(top + 1)}" width="${n(panW)}" height="${n(bot - top - 2)}" fill="${mix(lc, BG, 0.55)}"/>`);
    for (let i = 0; i < Math.floor(panW / 1.6); i++) for (let j = 0; j < 3; j++) { const x = panX + 0.4 + i * 1.6; const y = top + 1.4 + j * ((bot - top - 3) / 3); out.push(poly(j % 2 === i % 2 ? [[x, y + 1.6], [x + 0.7, y + 0.2], [x + 1.4, y + 1.6]] : [[x, y + 0.2], [x + 1.4, y + 0.2], [x + 0.7, y + 1.6]], lc, ` opacity="${n(0.85 * c.dim)}"`)); }
  }
  if (k.panel === 'readout') { const ry = top + 1.8; out.push(`<rect x="${n(panX - 0.4)}" y="${n(ry - 0.5)}" width="${n(6 * 1.5 + 0.4)}" height="1.8" fill="${BG}"/>`); for (let i = 0; i < 6; i++) out.push(`<rect x="${n(panX + i * 1.5)}" y="${n(ry)}" width="1" height="0.8" fill="${i < N.pips ? glow : '#2b3038'}" opacity="${n(i < N.pips ? c.dim : 1)}"/>`); }
  const dx = bx + bodyLen * (bullpup ? 0.12 : 0.55);
  if (k.dress.includes('hanzi') && k.panel !== 'lattice') {
    const [glyph] = LINER_PARTS.hanzi[k.hanzi] ?? LINER_PARTS.hanzi[0];
    out.push(`<rect x="${n(dx - 0.2)}" y="${n(cy - 1.4)}" width="4.4" height="4.4" fill="${street ? '#e9e3cf' : BG}" opacity="${street ? 0.9 : 0.75}"/><text x="${n(dx + 2)}" y="${n(cy + 2.1)}" font-size="3.6" text-anchor="middle" fill="${street ? '#9a2c22' : glow}" font-family="'PingFang TC','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif" font-weight="700">${glyph}</text>`);
  }
  if (k.dress.includes('chevrons')) { const chx = rx + barrelLen * (tubeOn ? 0.46 : 0.6); /* clear of the tube's clamp */ for (let i = 0; i < 3; i++) out.push(`<path d="M${n(chx + i * 1.5)} ${n(bTop + 0.2)} l1 ${n(BH / 2 - 0.2)} l-1 ${n(BH / 2 - 0.2)}" stroke="${street ? '#1b1d22' : S.trim}" stroke-width="0.5" fill="none" opacity="0.8"/>`); }
  if (k.dress.includes('barcode')) {
    const bcx = stockLen > 6 ? sx + stockLen * 0.4 : bx + 1;
    out.push(`<rect x="${n(bcx - 0.3)}" y="${n(cy + 0.6)}" width="4.6" height="2.6" fill="#e9e3cf" opacity="0.9"/>`);
    [0, 0.6, 1, 1.8, 2.2, 3, 3.4].forEach((d, i) => out.push(`<rect x="${n(bcx + d)}" y="${n(cy + 0.9)}" width="${i % 3 ? 0.25 : 0.4}" height="2" fill="#1b1d22"/>`));
  }

  const bandX = bx + bodyLen * (bullpup ? 0.3 : 0.12);
  return { total, svg: body0, dress: out.join(''), anchors: { band: [bandX, k.panel === 'readout' ? top + 3.4 : top + 1, bandX + Math.min(7, bodyLen * 0.6), bot - 0.6], grip: k.stock === 'sawn' ? [bx - 7, bot - 1.6] : [gx, bot], lanyard: k.stock === 'sawn' ? [bx - 5.6, bot + 5.8] : [stockLen > 6 ? sx + 1.6 : gx + 1, stockLen > 6 ? bot + 3.4 : bot + 7.6], face: k.dress.includes('hanzi') && !bullpup && k.action !== 'shell' ? [rx + barrelLen * 0.26, cy] : [bx + bodyLen * 0.85, cy + 1] } };
}

/** The mods that aren't parts: stripes, a neon circuit or gold clouds across the action, grip tape. */
function shotgunMod(kind, a, S, c) {
  const [x0, y0, x1, y1] = a.band; const [gx, gy] = a.grip;
  switch (kind) {
    case 'stripes': return [0, 1.6].map((d) => poly([[x0 + d, y0], [x0 + d + 0.9, y0], [x0 + d + 1.9, y1], [x0 + d + 1, y1]], S.trim)).join('');
    case 'circuit': return glowLine(`M${n(x0)} ${n((y0 + y1) / 2)} H${n((x0 + x1) / 2)} L${n((x0 + x1) / 2 + 1.2)} ${n(y0 + 1)} H${n(x1)}`, c.glow, 0.3, c.dim);
    case 'clouds': { const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
      return `<path d="M${n(cx - 3)} ${n(cy + 0.6)} q1 -1.6 2 0 q1 -1.6 2 0 q1 -1.6 2 0" stroke="#d4a640" stroke-width="0.45" fill="none"/><circle cx="${n(cx - 2)}" cy="${n(cy - 0.8)}" r="0.5" fill="none" stroke="#d4a640" stroke-width="0.35"/>`; }
    case 'tape': return [0, 1.6, 3.2].map((d) => `<path d="M${n(gx - 0.4)} ${n(gy + 1.2 + d)} l5 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.65"/>`).join('');
    default: return '';
  }
}

/** A shotgun in the 96×32 frame. look: { frame, finish, mod?, charm?, glow?, parts? } (no parts: drawn from its frame, the same every time). */
export function shotgunBuild({ light, neon, look, detail = true }) {
  const pro = SHOTGUN_LOOKS.finishes[look.finish]?.tier === 'verified';
  const S0 = FINISHES[look.finish] ?? FINISHES.gunmetal;
  const S = detail ? liftAll(S0) : S0;
  const c = { detail, dark: detail ? lift('#1d2026') : '#1d2026', id: `sg${++uid}`, pro, dim: pro ? 1 : 0.55, glow: GLOW_COLOURS[look.glow] ?? neon, lit: (col, t = 0.45) => mix(col, light, t) };
  const parts = { ...(look.parts ?? shotgunParts(look, makeRng(7))), finish: look.finish };
  const { total, svg, dress, anchors } = drawParts(parts, S, c);
  const inner = svg + (look.mod ? shotgunMod(look.mod, anchors, S, c) : '') + dress + (look.charm ? sidearmCharm(look.charm, { lanyard: anchors.lanyard, face: anchors.face }, { light, neon: c.glow }) : '');
  // A short shotgun (a Pug, a sawn-off) is drawn a little bigger so every one fills the frame about as much (at most 1.2 times).
  const k = Math.min(1.2, 86 / total);
  return k > 1.01 ? `<g transform="translate(48 14) scale(${n(k)}) translate(-48 -14)">${inner}</g>` : inner;
}
