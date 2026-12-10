// Round 3 (2026-12-10): a Liner built from parts. Owner: "Can I see the weapon varieties and can we again consider like before, some
// procedural generation", then a beam-rifle picture: "something like this is also cool with some more cyberpunk influence".
// A Liner is six parts, back to front: stock, body, barrel, emitter, with a cell and a top fitting. Each part has numbers of its own
// (lengths, how many rings or plates or fins), all drawn from one seed, plus a colour scheme and up to two pieces of street dress
// (a hanzi decal, an LED readout, a neon cable, chevrons, a barcode, tape). A frame (the stall name) is a family: odds over the parts,
// so a Torch still reads as a Torch while no two are the same. Pure SVG strings in the 96×32 gear frame, the game's hand: flat
// colour, hard light from the right, no outlines, a lit band on top and a navy shadow under.

export function rngOf(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const between = (r, a, b) => a + r() * (b - a);
const int = (r, a, b) => Math.floor(between(r, a, b + 1));
const weighted = (r, odds) => { const e = Object.entries(odds); let at = r() * e.reduce((s, [, w]) => s + w, 0); for (const [k, w] of e) if ((at -= w) < 0) return k; return e[0][0]; };

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => `#${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
const SHADOW = '#1b2340';
const BG = '#0d1016';
const TAPE = '#f2b544';
const n = (v) => Math.round(v * 100) / 100;
const shade = (c) => mix(c, SHADOW, 0.45);
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z" fill="${fill}"${extra}/>`;
const glowLine = (d, c, w = 0.5, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${n(w * 3.4)}" opacity="${n(0.2 * o)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round"/>`;

// --- Colour schemes. shell: the main plates; under: the body under them; trim: bone, gold or tape bands; metal: barrels; glow: the
// beam's colour. A street scheme fires red and its lights are dim.
export const SCHEMES = {
  // pro
  spine: { name: 'violet and bone', shell: '#5a3a92', under: '#3b2a2e', trim: '#cbbf98', metal: '#8a9468', glow: '#8dff3d', words: ['Bone', 'Venom', 'Orchid'] },
  clinic: { name: 'clinic white', shell: '#d8dce2', under: '#8a929e', trim: '#2b3038', metal: '#b8bec8', glow: '#3de8d8', words: ['Clinic', 'Ice', 'Scalpel'] },
  jade: { name: 'jade and gold', shell: '#2f7a64', under: '#2a4a40', trim: '#d4a640', metal: '#9a8650', glow: '#ffc23d', words: ['Jade', 'Emperor', 'Golden'] },
  lacquer: { name: 'cinnabar lacquer', shell: '#9a2c22', under: '#3a2a2c', trim: '#d4a640', metal: '#3a404b', glow: '#ff4fb8', words: ['Vermilion', 'Temple', 'Lantern'] },
  midnight: { name: 'blue-black', shell: '#34406a', under: '#2a3142', trim: '#3de8d8', metal: '#4a505c', glow: '#b26bff', words: ['Midnight', 'Harbour', 'Ghost'] },
  holo: { name: 'holo chrome', shell: '#9fb6cc', under: '#3a404b', trim: '#ff4fb8', metal: '#c9ced6', glow: '#ff4fb8', words: ['Chrome', 'Mirror', 'Arcade'] },
  // street
  yard: { name: 'yard orange', shell: '#c8622a', under: '#3a3d44', trim: '#e0b830', metal: '#7c838d', glow: '#ff3d5f', street: true, words: ['Breaker', 'Dockside', 'Yard'] },
  gunmetal: { name: 'gunmetal', shell: '#4f5562', under: '#2b3038', trim: '#b8963a', metal: '#7c838d', glow: '#ff3d5f', street: true, words: ['Workshop', 'Grey', 'Iron'] },
  surplus: { name: 'surplus olive', shell: '#5f6548', under: '#33362a', trim: '#c9bf9a', metal: '#6e6a5a', glow: '#ff3d5f', street: true, words: ['Surplus', 'Survey', 'Army'] },
  printed: { name: 'printed polymer', shell: '#6a717c', under: '#2b3038', trim: '#e9e3cf', metal: '#7c838d', glow: '#ff3d5f', street: true, words: ['Printed', 'Counter', 'Night Market'] },
  hazard: { name: 'hazard yellow', shell: '#e0b830', under: '#2b3038', trim: '#1b1d22', metal: '#7c838d', glow: '#ff3d5f', street: true, words: ['Hazard', 'Caution', 'Taped'] },
};
const PRO = Object.keys(SCHEMES).filter((k) => !SCHEMES[k].street);
const STREET = Object.keys(SCHEMES).filter((k) => SCHEMES[k].street);

// --- Families: the stall names, as odds over the parts. Lengths in gear-frame units.
export const FAMILIES = {
  lighthouse: { name: 'Lighthouse', kind: 'bullpup blaster', nouns: ['Lighthouse', 'Beacon', 'Lamp', 'Signal'],
    stock: { none: 4, solid: 1 }, body: { shroud: 4, slab: 1 }, cell: { box: 4, vials: 1 }, barrel: { single: 2, finned: 2, twin: 1 },
    emitter: { lens: 3, crown: 1 }, top: { handle: 2, sight: 2, holo: 1 }, body_len: [30, 36], barrel_len: [8, 14] },
  torch: { name: 'Torch', kind: 'breaker-yard cutter', nouns: ['Torch', 'Cutter', 'Hot Knife', 'Welder'],
    stock: { solid: 2, none: 2 }, body: { slab: 3, ribbed: 2 }, cell: { canister: 3, pack: 2 }, barrel: { coil: 2, finned: 2, single: 1 },
    emitter: { lens: 2, fork: 2 }, top: { fins: 3, none: 1 }, body_len: [26, 32], barrel_len: [8, 14] },
  strobe: { name: 'Strobe', kind: 'slab blaster', nouns: ['Strobe', 'Flicker', 'Blink', 'Night Bus'],
    stock: { none: 5 }, body: { slab: 4, shroud: 1 }, cell: { box: 2, vials: 2 }, barrel: { single: 3, twin: 1 },
    emitter: { lens: 3, crown: 1 }, top: { fins: 2, sight: 1, none: 2 }, body_len: [28, 34], barrel_len: [6, 10] },
  longline: { name: 'Longline', kind: 'survey carbine', nouns: ['Longline', 'Theodolite', 'Plumb Line', 'Sightline'],
    stock: { brace: 3, skeletal: 2 }, body: { slab: 2, ribbed: 2 }, cell: { canister: 2, box: 1, pack: 1 }, barrel: { finned: 3, single: 2, coil: 1 },
    emitter: { lens: 2, crown: 2 }, top: { sight: 3, holo: 1 }, body_len: [24, 28], barrel_len: [18, 24] },
  prism: { name: 'Prism', kind: 'lens-stack blaster', pro: true, nouns: ['Prism', 'Facet', 'Glass Heart', 'Halo'],
    stock: { none: 2, skeletal: 2 }, body: { shroud: 2, spine: 1, slab: 1 }, cell: { vials: 3, canister: 1 }, barrel: { coil: 3, triple: 1 },
    emitter: { crystal: 3, fork: 2 }, top: { holo: 3, none: 1 }, body_len: [26, 32], barrel_len: [10, 16] },
  spine: { name: 'Spine', kind: 'beam rifle', nouns: ['Spine', 'Dragon Bone', 'Centipede', 'Backbone', 'Eel'],
    stock: { skeletal: 4, solid: 1 }, body: { spine: 5, ribbed: 1 }, cell: { canister: 4, vials: 1 }, barrel: { triple: 4, twin: 2 },
    emitter: { crystal: 4, crown: 1 }, top: { handle: 3, holo: 1 }, body_len: [28, 34], barrel_len: [12, 18] },
};
export const PART_NAMES = {
  stock: { none: 'no stock', solid: 'a solid stock', skeletal: 'a skeleton stock', brace: 'a wire brace' },
  body: { slab: 'slab body', shroud: 'shroud body', spine: 'spined body', ribbed: 'ribbed body' },
  cell: { box: 'a cell behind the grip', canister: 'a canister cell', vials: 'twin vials', pack: 'a hip-pack cable' },
  barrel: { single: 'one barrel', twin: 'twin barrels', triple: 'three barrels bound', finned: 'a finned jacket', coil: 'an open coil' },
  emitter: { lens: 'a lens', crystal: 'a crystal tip', fork: 'a fork', crown: 'a cooling crown' },
  top: { none: 'nothing on top', sight: 'a bank sight', holo: 'a holo reticle', handle: 'a carry handle', fins: 'heat fins' },
};
export const DRESS = ['hanzi', 'readout', 'cable', 'chevrons', 'barcode'];
const HANZI = [['光', 'light'], ['線', 'line'], ['龍', 'dragon'], ['雷', 'thunder'], ['鬼', 'ghost'], ['福', 'luck'], ['夜', 'night'], ['電', 'current']];

/** Roll a Liner's parts from a seed: { family, scheme, stock, body, cell, barrel, emitter, top, dress, nums, name }. Pin any of them. */
export function rollKit(seed, { family, tier = 'pro', pin = {} } = {}) {
  const r = rngOf(seed);
  const famId = family ?? pick(r, Object.keys(FAMILIES).filter((k) => tier === 'pro' || !FAMILIES[k].pro));
  const F = FAMILIES[famId];
  const k = {
    family: famId,
    scheme: pick(r, tier === 'pro' ? PRO : STREET),
    stock: weighted(r, F.stock), body: weighted(r, F.body), cell: weighted(r, F.cell), barrel: weighted(r, F.barrel),
    emitter: weighted(r, F.emitter), top: weighted(r, F.top),
    nums: { body: between(r, ...F.body_len), barrel: between(r, ...F.barrel_len), stock: between(r, 10, 15), rings: int(r, 2, 5),
      plates: int(r, 4, 7), fins: int(r, 4, 8), bh: between(r, 7.4, 10), veins: Math.floor(r() * 1e6), salvage: pick(r, ['barrel', 'stock', 'cell']) },
    dress: [],
  };
  const dressCount = tier === 'pro' ? int(r, 1, 2) : int(r, 0, 2);
  const pool = [...DRESS];
  for (let i = 0; i < dressCount; i++) k.dress.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  if (tier !== 'pro') k.dress.push('tape');
  k.hanzi = pick(r, HANZI);
  k.readout = String(int(r, 7, 99)).padStart(2, '0');
  Object.assign(k, pin);
  const standout = { triple: 'Triple', crystal: 'Crystal', coil: 'Coil', fork: 'Forked', spine: 'Scaled', skeletal: 'Bare', canister: 'Bottled' };
  const words = [...SCHEMES[k.scheme].words, ...[k.barrel, k.emitter, k.body, k.stock, k.cell].map((p) => standout[p]).filter(Boolean), ...(k.dress.includes('hanzi') ? [k.hanzi[1][0].toUpperCase() + k.hanzi[1].slice(1)] : [])];
  k.name = pin.name ?? `${pick(r, words)} ${pick(r, F.nouns)}`;
  return k;
}

/** The kit in words, as a sheet would show it. */
export const kitText = (k) => `${FAMILIES[k.family].kind[0].toUpperCase()}${FAMILIES[k.family].kind.slice(1)} in ${SCHEMES[k.scheme].name}: ${PART_NAMES.body[k.body]}, ${PART_NAMES.barrel[k.barrel]}, ${PART_NAMES.emitter[k.emitter]}, ${PART_NAMES.cell[k.cell]}, ${PART_NAMES.stock[k.stock]}${k.top !== 'none' ? `, ${PART_NAMES.top[k.top]}` : ''}`;

// --- Drawing.
function block(x, y, w, h, fill, c, rx = 0) {
  const b = Math.max(0.5, Math.min(1, h * 0.16));
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${c.lit(fill, 0.5)}"/>`
    + `<rect x="${n(x + rx * 0.4)}" y="${n(y + h - b)}" width="${n(Math.max(0, w - rx * 0.8))}" height="${n(b)}" fill="${shade(fill)}"/>`;
}
const tube = (x, y, w, h, fill, c) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h * 0.3)}" fill="${c.lit(fill, 0.55)}"/><rect x="${n(x)}" y="${n(y + h * 0.75)}" width="${n(w)}" height="${n(h * 0.25)}" fill="${shade(fill)}"/>`;

/** One Liner from its kit, in the 96×32 frame. light: the room's light colour. */
export function drawKit(k, { light = '#f2b544' } = {}) {
  const S = SCHEMES[k.scheme];
  const street = !!S.street;
  const alt = SCHEMES[k.scheme === 'gunmetal' ? 'yard' : 'gunmetal'];
  const c = { lit: (col, t = 0.45) => mix(col, light, t), glow: S.glow, dim: street ? 0.55 : 1, pro: !street };
  const N = k.nums;
  const colOf = (part, key) => (street && N.salvage === part ? alt[key] : S[key]); // a street Liner wears one salvaged part
  const out = [];
  const cy = 13;
  const bh = N.bh;
  const top = cy - bh * 0.55; const bot = cy + bh * 0.45;
  // Lengths, back to front, fitted into the frame.
  const stockLen = k.stock === 'none' ? 2.5 : N.stock;
  const emitLen = { lens: 4, crystal: 7, fork: 6, crown: 5 }[k.emitter];
  let bodyLen = N.body; let barrelLen = N.barrel;
  const over = stockLen + bodyLen + barrelLen + emitLen - 88;
  if (over > 0) barrelLen = Math.max(5, barrelLen - over);
  const total = stockLen + bodyLen + barrelLen + emitLen;
  const sx = (96 - total) / 2; const bx = sx + stockLen; const rx = bx + bodyLen; const ex = rx + barrelLen; const end = ex + emitLen;
  const bullpup = k.cell === 'box';
  const gx = bx + bodyLen * (bullpup ? 0.58 : 0.3); // the grip's front top

  // Cable to a hip pack: drawn first, behind everything.
  if (k.cell === 'pack') out.push(glowLine(`M${n(gx + 5)} ${n(bot)} C ${n(gx + 4)} 30, ${n(sx)} 27, ${n(sx - 6)} 31`, S.glow, 0.45, c.dim), `<path d="M${n(gx + 5)} ${n(bot)} C ${n(gx + 4)} 30, ${n(sx)} 27, ${n(sx - 6)} 31" stroke="#1d2026" stroke-width="0.5" stroke-dasharray="0.6 1.2" fill="none"/>`);

  // Stock.
  const stockCol = colOf('stock', 'under');
  if (k.stock === 'none') out.push(block(sx, top + 1, stockLen + 0.6, bh - 2, shade(S.under), c, 0.6));
  if (k.stock === 'solid') out.push(poly([[bx, top + 0.8], [sx + 1.5, cy - 2.4], [sx, cy - 2.2], [sx, bot + 4.2], [sx + 2, bot + 4.4], [bx, bot]], stockCol), poly([[bx, top + 0.8], [sx + 1.5, cy - 2.4], [sx + 1.5, cy - 1.6], [bx, top + 1.6]], c.lit(stockCol, 0.5)), `<rect x="${n(sx - 0.6)}" y="${n(cy - 2.4)}" width="1.6" height="${n(bot + 6.8 - cy)}" fill="#1d2026"/>`);
  if (k.stock === 'skeletal') {
    const tc = colOf('stock', 'trim');
    out.push(`<path d="M${n(bx)} ${n(top + 1.4)} L${n(sx + 2)} ${n(top + 0.4)} L${n(sx + 1)} ${n(bot + 4)} L${n(bx - 3)} ${n(bot + 0.6)}" stroke="${tc}" stroke-width="1.2" fill="none" stroke-linejoin="round"/>`);
    for (let i = 1; i <= 3; i++) { const x = bx - (stockLen - 2) * (i / 4); out.push(`<path d="M${n(x)} ${n(top + 1.2)} Q${n(x - 1.4)} ${n(cy + 1)} ${n(x - 0.6)} ${n(bot + 2.6 * (i / 3))}" stroke="${tc}" stroke-width="0.6" fill="none"/>`); }
    out.push(poly([[sx + 2.6, top - 0.6], [sx + 0.4, top - 0.2], [sx - 0.6, bot + 4.6], [sx + 1.8, bot + 4.4]], S.shell), poly([[sx + 2.6, top - 0.6], [sx + 0.4, top - 0.2], [sx + 0.3, top + 0.6], [sx + 2.4, top + 0.3]], c.lit(S.shell, 0.5)));
  }
  if (k.stock === 'brace') {
    out.push(`<path d="M${n(bx)} ${n(top + 1.2)} L${n(sx + 1.4)} ${n(top + 1.8)} M${n(bx)} ${n(bot - 1)} L${n(sx + 1.4)} ${n(bot + 3)}" stroke="${stockCol}" stroke-width="0.9"/>`);
    out.push(block(sx, top + 0.6, 1.8, bot + 4 - top, '#1d2026', c, 0.6));
  }

  // Barrel.
  const metal = colOf('barrel', 'metal');
  if (k.barrel === 'single') { out.push(tube(rx, cy - 1.5, barrelLen, 3, metal, c)); for (let i = 0; i < N.rings; i++) out.push(`<rect x="${n(rx + 1 + i * (barrelLen - 2) / N.rings)}" y="${n(cy - 2)}" width="1" height="4" fill="${S.under}"/>`); }
  if (k.barrel === 'twin') { out.push(tube(rx, cy - 2.6, barrelLen, 2.2, metal, c), tube(rx, cy + 0.4, barrelLen * 0.92, 2.2, metal, c)); for (let i = 0; i < N.rings; i++) out.push(`<rect x="${n(rx + 1.2 + i * (barrelLen - 3) / N.rings)}" y="${n(cy - 3)}" width="0.9" height="6" fill="${S.trim}"/>`); }
  if (k.barrel === 'triple') {
    out.push(tube(rx, cy - 3.2, barrelLen, 2, metal, c), tube(rx, cy - 1, barrelLen + 0.6, 2, mix(metal, S.glow, 0.15), c), tube(rx, cy + 1.2, barrelLen * 0.94, 2, metal, c));
    out.push(`<path d="M${n(rx)} ${n(cy)} H${n(rx + barrelLen)}" stroke="${S.glow}" stroke-width="0.35" opacity="${0.5 * c.dim}"/>`);
    for (let i = 0; i < N.rings; i++) { const x = rx + 1.4 + i * (barrelLen - 3) / N.rings; out.push(`<rect x="${n(x)}" y="${n(cy - 3.7)}" width="1" height="8" rx="0.4" fill="${S.trim}"/><rect x="${n(x + 0.6)}" y="${n(cy - 3.7)}" width="0.4" height="8" fill="${c.lit(S.trim, 0.5)}"/>`); }
    out.push(`<path d="M${n(rx + 2)} ${n(cy - 3.6)} Q${n(rx + barrelLen * 0.45)} ${n(cy - 6)} ${n(rx + barrelLen * 0.8)} ${n(cy - 3.6)}" stroke="${S.under}" stroke-width="0.6" fill="none"/>`);
  }
  if (k.barrel === 'finned') { out.push(block(rx, cy - 2.8, barrelLen, 5.6, colOf('barrel', 'under'), c, 0.4)); for (let i = 0; i < N.fins; i++) { const x = rx + 1 + i * (barrelLen - 2) / N.fins; out.push(`<rect x="${n(x)}" y="${n(cy - 2.8)}" width="${n(Math.min(1.1, (barrelLen - 2) / N.fins * 0.5))}" height="5.6" fill="${shade(S.under)}"/>${c.pro ? `<rect x="${n(x)}" y="${n(cy - 2.8)}" width="0.8" height="0.6" fill="${S.glow}" opacity="0.7"/>` : ''}`); } }
  if (k.barrel === 'coil') { out.push(`<rect x="${n(rx)}" y="${n(cy - 0.6)}" width="${n(barrelLen)}" height="1.2" fill="${metal}"/>`, glowLine(`M${n(rx)} ${n(cy)} H${n(rx + barrelLen)}`, S.glow, 0.3, 0.6 * c.dim)); const rings = N.fins + 2; for (let i = 0; i < rings; i++) { const x = rx + 0.8 + i * (barrelLen - 1.6) / (rings - 1); out.push(`<ellipse cx="${n(x)}" cy="${cy}" rx="0.55" ry="3" fill="none" stroke="${S.trim}" stroke-width="0.55"/><path d="M${n(x + 0.4)} ${n(cy - 2.6)} v1.4" stroke="${c.lit(S.trim, 0.6)}" stroke-width="0.3"/>`); } }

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
    out.push(glowLine(`M${n(bx + 2)} ${n(cy + 0.6)} H${n(bodyEnd - 2)}`, S.glow, 0.3, 0.7 * c.dim));
    for (let i = 0; i < N.rings + 2; i++) { const x = bx + 3 + i * (bodyLen - 6) / (N.rings + 1); out.push(`<path d="M${n(x)} ${n(top - 0.2)} Q${n(x + 1.6)} ${n(cy)} ${n(x + 0.4)} ${n(bot + 0.2)}" stroke="${S.trim}" stroke-width="0.8" fill="none"/>`); }
  }
  if (k.body === 'spine') {
    // The under-body in its dark colour, bone bands round it, then the dorsal plates in the shell colour, rising to the rear.
    out.push(block(bx, top + 1.6, bodyLen + 0.4, bh - 1.6, S.under, c, 1.6));
    for (let i = 0; i < N.rings + 1; i++) { const x = bx + bodyLen * 0.45 + i * (bodyLen * 0.5) / (N.rings + 1); out.push(`<path d="M${n(x)} ${n(top + 1.8)} Q${n(x + 1.4)} ${n(cy + 1)} ${n(x + 0.3)} ${n(bot)}" stroke="${S.trim}" stroke-width="0.7" fill="none"/>`); }
    const P = N.plates; const span = bodyLen * 0.85;
    for (let i = 0; i < P; i++) {
      const x0 = bx + 1 + i * span / P; const w = span / P + 1.6; const rise = 2.4 * (1 - i / P) + 0.6;
      out.push(poly([[x0, top + 2], [x0 + 0.8, top + 1.6 - rise], [x0 + w, top + 1.8 - rise * 0.6], [x0 + w + 0.4, top + 2.4]], i % 2 ? S.shell : mix(S.shell, BG, 0.15)));
      out.push(`<path d="M${n(x0 + 0.8)} ${n(top + 1.6 - rise)} L${n(x0 + w)} ${n(top + 1.8 - rise * 0.6)}" stroke="${c.lit(S.shell, 0.6)}" stroke-width="0.4"/>`);
    }
  }

  // Grip and guard.
  const gripCol = S.under;
  out.push(poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 3.4, bot + 8.4], [gx - 1.2, bot + 7.9]], gripCol), poly([[gx, bot - 0.2], [gx + 5, bot - 0.2], [gx + 4.8, bot + 0.6], [gx + 0.1, bot + 0.6]], c.lit(gripCol, 0.5)));
  out.push(`<path d="M${n(gx + 5.4)} ${n(bot)} Q${n(gx + 6)} ${n(bot + 2.8)} ${n(gx + 8.8)} ${n(bot + 2.4)} L${n(gx + 9.2)} ${n(bot)}" stroke="${gripCol}" stroke-width="0.7" fill="none"/>`);
  if (k.dress.includes('tape')) for (let i = 0; i < 3; i++) out.push(`<path d="M${n(gx - 0.2)} ${n(bot + 2 + i * 1.6)} l4.6 0.2" stroke="${TAPE}" stroke-width="0.6" opacity="0.7"/>`);

  // Cell.
  const cellCol = colOf('cell', 'shell');
  if (k.cell === 'box') { out.push(block(bx + 1.4, bot - 0.4, gx - bx - 2, 5.2, colOf('cell', 'under'), c, 0.5), `<rect x="${n(bx + 3)}" y="${n(bot + 1.2)}" width="${n(gx - bx - 5)}" height="1.6" fill="${BG}"/><rect x="${n(bx + 3.3)}" y="${n(bot + 1.5)}" width="${n((gx - bx - 5.6) * 0.7)}" height="1" fill="${S.glow}" opacity="${0.8 * c.dim}"/>`); }
  if (k.cell === 'canister') {
    const ccx = gx + 10.5; const ccy = bot + 4.2;
    out.push(`<rect x="${n(ccx - 1)}" y="${n(bot - 0.4)}" width="2" height="1.6" fill="${S.under}"/>`);
    out.push(`<ellipse cx="${n(ccx)}" cy="${n(ccy)}" rx="3.4" ry="4.2" fill="${S.glow}" opacity="${0.14 * c.dim}"/>`);
    out.push(`<ellipse cx="${n(ccx)}" cy="${n(ccy)}" rx="2.8" ry="3.6" fill="${mix(S.glow, BG, street ? 0.7 : 0.45)}"/>`);
    const vr = rngOf(N.veins); let d = '';
    for (let i = 0; i < 4; i++) { let x = ccx + between(vr, -1.8, 1.8); let y = ccy - 3; d += `M${n(x)} ${n(y)}`; for (let j = 0; j < 4; j++) { x = Math.max(ccx - 2.2, Math.min(ccx + 2.2, x + between(vr, -1, 1))); y += 1.5; d += ` L${n(x)} ${n(y)}`; } }
    out.push(`<path d="${d}" stroke="${mix(S.glow, '#ffffff', 0.3)}" stroke-width="0.25" fill="none" opacity="${0.9 * c.dim}"/>`);
    out.push(`<rect x="${n(ccx - 2.9)}" y="${n(ccy - 1.2)}" width="5.8" height="0.9" fill="${S.trim}"/><rect x="${n(ccx - 2.9)}" y="${n(ccy + 1.6)}" width="5.8" height="0.9" fill="${S.trim}"/>`);
    out.push(`<path d="M${n(ccx + 1.2)} ${n(ccy - 3)} Q${n(ccx + 2.4)} ${n(ccy)} ${n(ccx + 1.2)} ${n(ccy + 3)}" stroke="#ffffff" stroke-width="0.3" opacity="0.35" fill="none"/>`);
  }
  if (k.cell === 'vials') {
    for (let i = 0; i < 2; i++) { const vx = bx + 3 + i * 3.2; out.push(`<rect x="${n(vx)}" y="${n(top - 3.6)}" width="2" height="4" rx="0.8" fill="${mix(cellCol, BG, 0.5)}"/><rect x="${n(vx + 0.3)}" y="${n(top - 3.6 + 1.2 + i * 0.6)}" width="1.4" height="${n(2.6 - i * 0.6)}" rx="0.5" fill="${S.glow}" opacity="${0.85 * c.dim}"/><rect x="${n(vx - 0.2)}" y="${n(top - 4.2)}" width="2.4" height="0.8" fill="${S.trim}"/>`); }
  }

  // Emitter.
  const ec = S.under;
  if (k.emitter === 'lens') {
    out.push(block(ex, cy - 2.6, emitLen - 1, 5.2, ec, c, 0.6), `<ellipse cx="${n(end - 1)}" cy="${cy}" rx="1.2" ry="3" fill="${S.glow}" opacity="${0.25 * c.dim}"/><ellipse cx="${n(end - 1)}" cy="${cy}" rx="0.6" ry="2.2" fill="${mix(S.glow, '#ffffff', street ? 0.15 : 0.5)}" opacity="${c.dim}"/>`);
  }
  if (k.emitter === 'crown') {
    out.push(block(ex, cy - 2.4, emitLen - 1.4, 4.8, ec, c, 0.5));
    for (let i = 0; i < 4; i++) out.push(poly([[end - 2.4, cy - 2.6 + i * 1.6], [end, cy - 2.3 + i * 1.6], [end - 2.4, cy - 1.8 + i * 1.6]], S.trim));
    out.push(`<ellipse cx="${n(end - 1.6)}" cy="${cy}" rx="0.5" ry="1.6" fill="${S.glow}" opacity="${c.dim}"/>`);
  }
  if (k.emitter === 'fork') {
    out.push(block(ex, cy - 2.4, 2, 4.8, ec, c, 0.4));
    out.push(poly([[ex + 2, cy - 2.4], [end, cy - 2.8], [end, cy - 1.8], [ex + 2, cy - 1.2]], S.trim), poly([[ex + 2, cy + 1.2], [end, cy + 1.8], [end, cy + 2.8], [ex + 2, cy + 2.4]], S.trim));
    out.push(glowLine(`M${n(end - 0.4)} ${n(cy - 1.7)} L${n(end - 1)} ${n(cy - 0.2)} L${n(end - 0.2)} ${n(cy + 0.4)} L${n(end - 0.6)} ${n(cy + 1.7)}`, S.glow, 0.3, c.dim));
  }
  if (k.emitter === 'crystal') {
    out.push(block(ex, cy - 2.2, 1.8, 4.4, S.trim, c, 0.4));
    out.push(`<ellipse cx="${n(end - 2)}" cy="${cy}" rx="4" ry="3.4" fill="${S.glow}" opacity="${0.13 * c.dim}"/>`);
    out.push(poly([[ex + 1.8, cy - 1.6], [end - 2.4, cy - 1.4], [end, cy], [end - 2.4, cy + 1.4], [ex + 1.8, cy + 1.6]], mix(S.glow, '#ffffff', 0.35), ` opacity="${0.92 * c.dim}"`));
    out.push(poly([[ex + 1.8, cy - 1.6], [end - 2.4, cy - 1.4], [end, cy], [ex + 1.8, cy - 0.2]], mix(S.glow, '#ffffff', 0.7), ` opacity="${0.8 * c.dim}"`));
    out.push(`<path d="M${n(ex + 3)} ${n(cy + 0.6)} L${n(end - 2.6)} ${n(cy + 0.4)}" stroke="${mix(S.glow, BG, 0.4)}" stroke-width="0.25"/>`);
  }

  // Top.
  const tx = bx + bodyLen * 0.55; const tTop = k.body === 'spine' ? top - 0.2 : top;
  if (k.top === 'sight') out.push(`<rect x="${n(tx - 0.5)}" y="${n(tTop - 2.6)}" width="1" height="2.6" fill="${S.under}"/>`, poly([[tx - 3, tTop - 5], [tx + 3, tTop - 5], [tx + 3.8, tTop - 2.6], [tx - 2.2, tTop - 2.6]], S.under), poly([[tx - 1.8, tTop - 4.5], [tx + 2.4, tTop - 4.5], [tx + 2.9, tTop - 3.1], [tx - 1.3, tTop - 3.1]], S.glow, ` opacity="${0.75 * c.dim}"`));
  if (k.top === 'handle') out.push(block(tx - 3, tTop - 3, 7, 2.4, S.trim, c, 0.4), `<rect x="${n(tx - 2.4)}" y="${n(tTop - 0.8)}" width="0.8" height="1.2" fill="${S.under}"/><rect x="${n(tx + 2.6)}" y="${n(tTop - 0.8)}" width="0.8" height="1.2" fill="${S.under}"/>`, `<rect x="${n(tx - 1.4)}" y="${n(tTop - 2.4)}" width="3" height="1.1" fill="${BG}"/><rect x="${n(tx - 1.1)}" y="${n(tTop - 2.1)}" width="${c.pro ? 2.2 : 1.2}" height="0.5" fill="${S.glow}" opacity="${c.dim}"/>`);
  if (k.top === 'holo') {
    const hy = tTop - 6.4;
    out.push(block(tx - 1.6, tTop - 1.6, 3.2, 1.6, S.under, c, 0.3), poly([[tx - 0.6, tTop - 1.6], [tx + 0.6, tTop - 1.6], [tx + 3, hy + 2.4], [tx - 3, hy + 2.4]], S.glow, ` opacity="${0.12 * c.dim}"`));
    out.push(`<circle cx="${n(tx)}" cy="${n(hy)}" r="2.4" fill="none" stroke="${S.glow}" stroke-width="0.35" opacity="${0.85 * c.dim}"/><path d="M${n(tx - 3.2)} ${n(hy)} h1.8 M${n(tx + 1.4)} ${n(hy)} h1.8 M${n(tx)} ${n(hy - 3.2)} v1.8" stroke="${S.glow}" stroke-width="0.3" opacity="${0.85 * c.dim}"/><circle cx="${n(tx)}" cy="${n(hy)}" r="0.35" fill="${S.glow}"/>`);
  }
  if (k.top === 'fins') for (let i = 0; i < N.fins; i++) { const fx = bx + 4 + i * 1.9; if (fx > bodyEnd - 3) break; out.push(`<rect x="${n(fx)}" y="${n(top - 2)}" width="1.1" height="2" fill="${S.under}"/>${c.pro ? `<rect x="${n(fx)}" y="${n(top - 2)}" width="1.1" height="0.6" fill="#ff7a3d" opacity="0.85"/>` : ''}`); }

  // Dress: the cyberpunk layer.
  const dx = bx + bodyLen * (bullpup ? 0.16 : 0.62); // a clear patch of body for a decal
  if (k.dress.includes('hanzi')) out.push(`<rect x="${n(dx - 0.2)}" y="${n(cy - 2.6)}" width="4.4" height="4.4" fill="${street ? '#e9e3cf' : BG}" opacity="${street ? 0.9 : 0.75}"/><text x="${n(dx + 2)}" y="${n(cy + 0.9)}" font-size="3.6" text-anchor="middle" fill="${street ? '#9a2c22' : S.glow}" font-family="'Noto Sans CJK TC','Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-weight="700">${k.hanzi[0]}</text>`);
  if (k.dress.includes('readout')) { const rx0 = bx + bodyLen * (bullpup ? 0.72 : 0.12); out.push(`<rect x="${n(rx0)}" y="${n(cy - 1.8)}" width="5.6" height="3" fill="${BG}"/><text x="${n(rx0 + 2.8)}" y="${n(cy + 0.75)}" font-size="2.6" text-anchor="middle" fill="${S.glow}" opacity="${c.dim}" font-family="'Share Tech Mono','DejaVu Sans Mono',monospace">${k.readout}</text>`); }
  if (k.dress.includes('cable')) out.push(glowLine(`M${n(gx + 6)} ${n(bot - 0.4)} C ${n(gx + 14)} ${n(bot + 5)}, ${n(ex - 6)} ${n(cy + 7)}, ${n(ex + 0.6)} ${n(cy + 2.2)}`, S.glow, 0.35, 0.9 * c.dim));
  if (k.dress.includes('chevrons')) { const chx = k.barrel === 'coil' || k.barrel === 'triple' ? bx + 2 : rx + 1; for (let i = 0; i < 3; i++) out.push(`<path d="M${n(chx + i * 1.5)} ${n(cy - 1.8)} l1 1.6 l-1 1.6" stroke="${street ? '#1b1d22' : S.trim}" stroke-width="0.5" fill="none" opacity="0.9"/>`); }
  if (k.dress.includes('barcode')) { const bcx = k.stock === 'none' || k.stock === 'brace' ? bx + 2 : sx + stockLen * 0.35; out.push(`<rect x="${n(bcx - 0.3)}" y="${n(cy - 0.4)}" width="4.6" height="2.6" fill="#e9e3cf" opacity="0.9"/>`); [0, 0.6, 1, 1.8, 2.2, 3, 3.4].forEach((d, i) => out.push(`<rect x="${n(bcx + d)}" y="${n(cy - 0.1)}" width="${i % 3 ? 0.25 : 0.4}" height="2" fill="#1b1d22"/>`)); }

  return out.join('');
}
