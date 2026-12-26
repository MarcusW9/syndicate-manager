// Who is out at 3am in Old Town, the Docks and Glass Heights (mockup, 2026-12-25), drawn with the Night Market crowd's figure.
import { folk, trolley, pet } from '../2026-12-25-night-market-picture/crowd.js';
const F = '#ff9a4a'; const W = '#ffd08a'; const P = '#ff8ac4'; const C = '#6ff0e6'; const Y = '#ffe070'; const R = '#ff6a7a'; const V = '#c0a0ff';

/** Old Town: neighbours. The tea shop's regulars on stools, someone at the shrine, joss paper for the dead, the ice café letting out. */
export function oldTown(mix, S) {
  const f = (o) => folk(mix, o); const A = S + 9; const B = S + 15; let far = ''; let mid = ''; let near = '';
  const stool = (x, y) => `<path d="M${x - 3} ${y - 8}h6v1.4h-6zM${x - 2.4} ${y - 7}h1v7h-1zM${x + 1.4} ${y - 7}h1v7h-1z" fill="#c0303c"/>`;
  // the fishball stall
  far += f({ x: 30, y: B, back: true, pose: 'lean', wear: 'jacket', top: '#4a7ab0', hat: 'cap', hair: '#2a3a5a', lit: P, skin: 1 }) + f({ x: 60, y: B, back: true, pose: 'stand', wear: 'coat', top: '#b05a4a', hat: 'bun', lit: P, dir: -1 }) + f({ x: 71, y: B, k: 0.62, back: true, pose: 'led', dir: -1, wear: 'rain', top: '#e8c040', hat: 'hood', lit: P }) + f({ x: 98, y: A, pose: 'eat', dir: -1, wear: 'vest', top: '#d8d0c0', legs: '#3a4a6a', hat: 'short', lit: P, skin: 2, from: -1 });
  // Fung Kee: two old regulars over tea at a low table, one more at the counter
  far += f({ x: 146, y: A, back: true, pose: 'lean', wear: 'coat', top: '#6a7a4a', hat: 'grey', lit: W, skin: 1 });
  far += stool(178, A + 1) + stool(204, A + 1) + `<path d="M184 ${A - 11}h14v1.8h-14zM190 ${A - 9.4}h2v10h-2z" fill="#8a5a34"/><path d="M187 ${A - 13}h3v2h-3zM193 ${A - 13}h3v2h-3z" fill="#f4ece0"/>` + f({ x: 178, y: A + 1, pose: 'sit', wear: 'vest', top: '#e4dccb', legs: '#4a4a5a', hat: 'bald', lit: W }) + f({ x: 204, y: A + 1, dir: -1, pose: 'sit', wear: 'jacket', top: '#3a6a7a', hat: 'grey', lit: W, skin: 3, chrome: 'arm' });
  // the shrine: one kneels with an offering, one waits
  far += f({ x: 262, y: A, pose: 'crouch', wear: 'jacket', top: '#8a4a6a', hat: 'bun', hair: '#c4c0cc', lit: R }) + f({ x: 248, y: A, pose: 'stand', wear: 'coat', top: '#5a5a8a', hat: 'long', lit: R, skin: 1 });
  // joss paper: feeding the fire, and a child kept well back
  far += f({ x: 347, y: A, pose: 'crouch', wear: 'coat', top: '#7a4a3a', hat: 'cap', hair: '#2a2a34', lit: F, skin: 2, k: 1.05 }) + f({ x: 398, y: A, dir: -1, pose: 'lead', wear: 'jacket', top: '#a04a5a', hat: 'tail', lit: F, from: -1 }) + f({ x: 407, y: A, dir: -1, k: 0.6, pose: 'led', wear: 'puffer', top: '#4a9ac0', hat: 'short', lit: F, from: -1 });
  // outside the ice café, and the roast-meat stall
  far += f({ x: 446, y: A, pose: 'talk', wear: 'dress', top: '#c86a9a', legs: '#4a3a5a', hat: 'long', lit: C }) + f({ x: 460, y: A, dir: -1, pose: 'phone', wear: 'puffer', top: '#4a9a8a', hat: 'crest', hair: '#ff8a4a', lit: C, skin: 1, chrome: 'collar' });
  far += f({ x: 500, y: B, back: true, pose: 'lean', wear: 'vest', top: '#c8702a', hat: 'short', wide: 1.2, lit: C, skin: 2 }) + f({ x: 524, y: B, back: true, pose: 'hip', wear: 'coat', top: '#5a4a8a', hat: 'cone', lit: C }) + f({ x: 556, y: A, pose: 'bags', wear: 'coat', top: '#8a5a4a', hat: 'grey', lit: C, from: -1, wide: 1.1 });
  // the corner store
  far += f({ x: 608, y: A, back: true, pose: 'point', wear: 'jacket', top: '#4a8a4a', hat: 'tail', lit: W, skin: 3 }) + f({ x: 636, y: A, dir: -1, pose: 'eat', wear: 'jacket', top: '#b8485a', hat: 'cap', hair: '#e8e0d0', lit: W, skin: 1 });
  far += f({ x: 760, y: A, pose: 'talk', wear: 'coat', top: '#7a6a9a', hat: 'grey', lit: P }) + f({ x: 773, y: A, dir: -1, pose: 'hip', wear: 'vest', top: '#c89a3a', hat: 'bun', lit: P, skin: 2 });
  // walking home, both ways
  mid += f({ x: -116, y: B, pose: 'walk', wear: 'jacket', top: '#8a5a3a', hat: 'cap', lit: Y, skin: 1 }) + f({ x: -58, y: B, pose: 'brolly', wear: 'coat', top: '#4a6a8a', hat: 'bun', lit: Y, umb: '#3a7a5a' }) + f({ x: -44, y: B, pose: 'walk', wear: 'coat', top: '#a0704a', hat: 'grey', lit: Y, skin: 3 }) + f({ x: -8, y: B, dir: -1, pose: 'bags', wear: 'puffer', top: '#a84a6a', hat: 'tail', lit: P });
  mid += f({ x: 122, y: B + 2, dir: -1, pose: 'push', wear: 'vest', top: '#d8d0c0', legs: '#4a5a7a', hat: 'cone', skin: 2, lit: W, from: -1 }) + trolley(mix, 108, B + 2, -1) + f({ x: 226, y: B, pose: 'brolly', wear: 'jacket', top: '#5a8a6a', hat: 'short', lit: W, umb: '#b83a3a', from: -1 });
  mid += f({ x: 584, y: B, dir: -1, pose: 'brolly', wear: 'coat', top: '#a05a7a', hat: 'long', lit: W, umb: '#2f6a9a', from: 1 }) + f({ x: 700, y: B, pose: 'walk', wear: 'rain', top: '#d8a03a', hat: 'hood', lit: P }) + f({ x: 714, y: B, pose: 'step', wear: 'jacket', top: '#4a5aa0', hat: 'short', lit: P, skin: 4, chrome: 'eye' });
  near += [[-28, 'walk', 1, 'cone', Y], [88, 'step', -1, 'bun', P], [548, 'step', -1, 'tail', C], [612, 'walk', 1, 'short', W]].map(([x, pose, dir, hat, lit]) => f({ x, y: S + 37, k: 1.36, pose, dir, hat, wear: 'coat', lit, top: '#4a4048', dark: 0.78, from: x % 4 ? 1 : -1 })).join('');
  return { far, mid, near };
}

/** The Docks: the night shift. A noodle cart under the lamp, checkers and porters by the stacks, the Red Lanterns' collectors by their lanterns. */
export function docks(mix, Q) {
  const f = (o) => folk(mix, { k: 0.6, ...o }); let o = ''; const HV = '#f07a2a'; const HL = '#c8e040'; const hard = { hat: 'cap', hair: '#f0c030' };
  // small, along the stacks
  for (const p of [{ x: 262, pose: 'point', top: HL, ...hard, lit: W, from: -1 }, { x: 270, dir: -1, pose: 'phone', top: HV, ...hard, hair: '#f0f0f0', lit: W, skin: 1 }, { x: 322, pose: 'walk', top: HV, ...hard, lit: W, skin: 2 }, { x: 428, pose: 'phone', wear: 'coat', top: '#3a5a8a', hat: 'short', lit: R }, { x: 436, dir: -1, pose: 'point', top: HL, ...hard, lit: R, skin: 3 }, { x: 508, dir: -1, pose: 'push', top: HV, ...hard, lit: R, wide: 1.2, chrome: 'arm' }, { x: 632, pose: 'step', top: HL, ...hard, lit: C }]) o += folk(mix, { y: Q + 31, k: 0.44, wear: 'vest', legs: '#2a3a5a', ...p });
  o += `<g transform="translate(501 ${Q + 31}) scale(.44)">${trolley(mix, 0, 0, -1)}</g>`;
  // the quay's edge: two on a break, one fishing off the bollard
  o += folk(mix, { x: 48, y: Q + 5, k: 0.44, dir: -1, pose: 'lean', back: true, wear: 'coat', top: '#5a4a5a', hat: 'cone', lit: R }) + `<path d="M44 ${Q - 4}L22 ${Q - 16}Q18 ${Q - 6} 18 ${Q + 1}" stroke="#c9a46a" stroke-width=".5" fill="none"/>` + folk(mix, { x: 104, y: Q + 6, k: 0.44, pose: 'talk', wear: 'vest', top: HV, ...hard, lit: V, skin: 1 }) + folk(mix, { x: 111, y: Q + 6, k: 0.44, dir: -1, pose: 'hip', wear: 'vest', top: HL, hat: 'tail', lit: V });
  // the noodle cart: a lit roof, steam, a cook, a line of workers and two eating
  { const x = 206; const y = Q + 60; o += `<radialGradient id="dk-cart"><stop offset="0" stop-color="#ffb060" stop-opacity=".34"/><stop offset=".5" stop-color="#ffb060" stop-opacity=".1"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient><ellipse cx="${x + 14}" cy="${y - 8}" rx="78" ry="36" fill="url(#dk-cart)"/>`;
    o += `<path d="M${x + 1} ${y - 27}h1v27h-1zM${x + 28} ${y - 27}h1v27h-1z" fill="#3a3038"/>` + f({ x: x + 12, y: y - 1, pose: 'wok', wear: 'vest', top: '#f0e8d8', hat: 'cap', hair: '#c03048', lit: W, skin: 1, wide: 1.1 });
    o += `<path d="M${x} ${y - 11}h30v9h-30z" fill="#7a2a34"/><path d="M${x} ${y - 11}h30v1.4h-30z" fill="#e0a060"/><circle cx="${x + 5}" cy="${y - 1}" r="2.6" fill="#0c0d12"/><circle cx="${x + 25}" cy="${y - 1}" r="2.6" fill="#0c0d12"/><path d="M${x + 17} ${y - 15}h9v4h-9z" fill="#8a90a4"/><path d="M${x + 21} ${y - 16}q-3-6 1-10t0-11" stroke="#fff4dc" stroke-width="2.6" fill="none" opacity=".22"/>`;
    o += `<path d="M${x - 4} ${y - 26}l4-6h30l4 6z" fill="#b83048"/><path d="M${x - 4} ${y - 26}h38" stroke="#ffd08a" stroke-width="1.2"/><path d="M${x + 6} ${y - 40}h18v8h-18z" fill="#140c10" stroke="#ff9a4a" stroke-width=".7"/><text x="${x + 15}" y="${y - 33.8}" class="da-neon" fill="#ffe6c0" font-size="6.4" text-anchor="middle">雲吞</text>`;
    [[41, 'stand', HV, 1, ''], [51, 'phone', HL, 0, ''], [61, 'hip', '#4a6a9a', 2, 'arm'], [72, 'talk', HV, 3, '']].forEach(([d, pose, top, skin, chrome], i) => { o += f({ x: x + d, y: y + (i % 2), dir: -1, pose, wear: i === 2 ? 'jacket' : 'vest', top, legs: '#2a3a5a', hat: i === 2 ? 'crest' : 'cap', hair: i === 2 ? '#3de8d8' : '#f0c030', skin, chrome, lit: W }); });
    o += f({ x: x - 12, y: y + 1, pose: 'eat', wear: 'vest', top: HL, legs: '#2a3a5a', hat: 'short', lit: W, skin: 2, wide: 1.2 }) + f({ x: x - 24, y, dir: 1, pose: 'eat', wear: 'puffer', top: '#8a5ac0', hat: 'bun', lit: W }); }
  // the Red Lanterns: three in dark coats with red collars, a porter paying up
  o += f({ x: 626, y: Q + 60, k: 0.66, dir: -1, pose: 'hip', wear: 'coat', top: '#5a1c28', legs: '#1c1620', hat: 'short', lit: R, chrome: 'collar', wide: 1.15 }) + f({ x: 640, y: Q + 59, k: 0.62, dir: -1, pose: 'phone', wear: 'coat', top: '#3a2430', legs: '#1c1620', hat: 'bald', lit: R, skin: 1, chrome: 'eye' }) + f({ x: 654, y: Q + 61, k: 0.64, dir: -1, pose: 'stand', wear: 'jacket', top: '#6a2030', legs: '#1c1620', hat: 'tail', lit: R, skin: 2, chrome: 'arm' });
  o += f({ x: 610, y: Q + 60, pose: 'point', wear: 'vest', top: HV, legs: '#2a3a5a', ...hard, lit: R }) + `<g transform="translate(596 ${Q + 60}) scale(.6)">${trolley(mix, 0, 0, 1)}</g>`;
  o += f({ x: 500, y: Q + 58, pose: 'walk', wear: 'rain', top: '#4a8ab0', hat: 'hood', lit: R }) + f({ x: 512, y: Q + 59, pose: 'step', wear: 'vest', top: HL, legs: '#2a3a5a', ...hard, lit: R, skin: 4 }) + pet(mix, 0, -90).replace('translate(0 -90)', `translate(524 ${Q + 24}) scale(.6)`);
  return o;
}

/** Glass Heights: few people, well dressed, and the ones who clean up after them. Each has a faint reflection in the wet stone. */
export function heights(mix, r) {
  const put = []; const suit = ['#3a4a68', '#5a5a70', '#2f5a66', '#6a5a4a', '#8a92a4', '#4a3a5a']; const pick = (l) => l[Math.floor(r() * l.length)];
  const add = (o) => put.push({ k: 0.25, wear: 'coat', legs: '#20242e', lit: C, ...o });
  // back row, by the lobbies
  for (const [c, n] of [[58, 2], [122, 2], [176, 2], [342, 3], [396, 2], [500, 2], [548, 3], [690, 2]]) for (let i = 0; i < n; i++) add({ x: c + i * (5 + r() * 2), y: 304 + r() * 1.5, k: 0.23, dir: i % 2 ? -1 : 1, pose: pick(['talk', 'stand', 'phone', 'walk', 'hip']), top: pick(suit), hat: pick(['short', 'long', 'bun', 'grey', 'tail']), skin: Math.floor(r() * 5), umb: null });
  // an umbrella each, and a drone that carries someone's case
  add({ x: 92, y: 315, k: 0.32, pose: 'brolly', top: '#8a92a4', hat: 'long', umb: '#2a8a9a' }); add({ x: 98, y: 316, k: 0.32, pose: 'walk', top: '#3a4a68', hat: 'short', skin: 2 });
  add({ x: 160, y: 318, k: 0.34, dir: -1, pose: 'brolly', top: '#6a4a5a', hat: 'bun', umb: '#6a4a9a', skin: 1 });
  add({ x: 202, y: 313, k: 0.3, pose: 'phone', top: '#5a5a70', hat: 'grey', chrome: 'eye' });
  // corporate security, a pair in pale armour
  add({ x: 296, y: 316, k: 0.34, pose: 'stand', wear: 'puffer', top: '#b8c4d0', hat: 'cap', hair: '#1a2630', wide: 1.2, chrome: 'eye' }); add({ x: 304, y: 317, k: 0.34, dir: -1, pose: 'hip', wear: 'puffer', top: '#b8c4d0', hat: 'cap', hair: '#1a2630', wide: 1.2, skin: 2 });
  // the cleaner, a courier, the late shift going home in bright coats
  add({ x: 344, y: 315, k: 0.32, pose: 'push', wear: 'vest', top: '#f0a030', hat: 'bun', skin: 3, cart: 1 });
  add({ x: 412, y: 318, k: 0.34, dir: -1, pose: 'bags', wear: 'rain', top: '#e84a7a', hat: 'hood', lit: '#ffd08a' }); add({ x: 436, y: 314, k: 0.31, pose: 'brolly', wear: 'coat', top: '#4a6a9a', hat: 'short', umb: '#c83a6a', skin: 1, lit: '#ffd08a' }); add({ x: 442, y: 315, k: 0.31, pose: 'walk', wear: 'dress', top: '#d8d0e0', hat: 'long' });
  add({ x: 524, y: 318, k: 0.34, pose: 'step', wear: 'jacket', top: '#e8a030', hat: 'cap', hair: '#2a2a34', chrome: 'arm', lit: '#ffd08a' }); add({ x: 612, y: 316, k: 0.32, dir: -1, pose: 'talk', top: '#8a5a4a', hat: 'grey', lit: '#ffd08a' }); add({ x: 605, y: 316, k: 0.32, pose: 'hip', top: '#5a5a70', hat: 'long', skin: 1, lit: '#ffd08a' }); add({ x: 672, y: 318, k: 0.34, dir: -1, pose: 'brolly', top: '#3a5a6a', hat: 'tail', umb: '#2a8a9a' });
  put.sort((a, b) => a.y - b.y);
  return put.map((o) => { const g = folk(mix, o) + (o.cart ? `<g transform="translate(${o.x + 4.6} ${o.y}) scale(${o.k})">${trolley(mix, 0, 0, 1)}</g>` : ''); return `<g transform="translate(0 ${2 * o.y + 0.6}) scale(1 -1)" opacity=".2">${g}</g>` + g; }).join('') + pet(mix, 0, 0).replace('translate(0 0)', 'translate(166 303) scale(.4)');
}
