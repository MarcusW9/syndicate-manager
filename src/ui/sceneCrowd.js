// The people in the district pictures (owner, 2026-12-25: "Much better reflect the same on the other relevant pics"): one jointed figure,
// about 36 units tall, in many poses, builds and clothes (`folk`). Each is lit by what stands nearest: a copy of the whole figure in that
// light under the dark one, nudged towards it. Who stands where: `lane` here for the Night Market, ui/districtCrowds.js for the others.
// Pure strings, no DOM. Rules in ART.md "Scenes"; the rounds are in docs/mockups/2026-12-25-night-market-picture and -district-crowds.

import { mix as mixLong } from './art.js';

const long = (c) => (c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c);
/** The scenes' colour mixer: ui/art.js reads '#fff' as deep blue, so short colours are written out first. */
export const mix = (a, b, t) => mixLong(long(a), long(b), t);

const n1 = (v) => +v.toFixed(1);
const SKIN = ['#c08a68', '#a06a48', '#8a5a3c', '#d9a27a', '#6a4430'];
/** Where the joints go, facing right: legs [knee, foot] near then far, arms [elbow, hand] near then far, how far the body leans, where the hips are. */
const POSE = {
  walk: { legs: [[[3.2, -8.4], [5.6, 0]], [[-0.6, -8], [-6, -1.6]]], arms: [[[-3.6, -21], [-3.6, -15.6]], [[3.4, -21.4], [6.2, -17.6]]], lean: 1.2 },
  step: { legs: [[[1.8, -8.2], [1, 0]], [[1.6, -8.6], [-3, -3]]], arms: [[[-1.6, -20.6], [0.4, -15.4]], [[1.8, -20.8], [2.6, -15.6]]], lean: 0.8 },
  stand: { legs: [[[1.8, -8], [2.2, 0]], [[-1.4, -8], [-1.8, 0]]], arms: [[[-1.6, -20.6], [-0.8, -14.8]], [[3, -20.8], [2.8, -15]]], lean: 0 },
  hip: { legs: [[[2.6, -8], [3.6, 0]], [[-1, -8], [-1.4, 0]]], arms: [[[-5, -21.4], [-1.6, -17]], [[3.6, -21], [3.4, -15]]], lean: -0.6 },
  eat: { legs: [[[1.8, -8], [2.2, 0]], [[-1.4, -8], [-1.8, 0]]], arms: [[[1.4, -20], [5.6, -23]], [[4.6, -21.4], [5, -27.4]]], lean: 0.8, hold: 'bowl' },
  phone: { legs: [[[2.4, -8], [3.2, 0]], [[-1, -8], [-1.4, 0]]], arms: [[[0.6, -20.4], [5, -23.6]], [[3, -20.6], [4.4, -22.4]]], lean: 0.6, hold: 'phone', nod: 0.8 },
  point: { legs: [[[2.6, -8], [4, 0]], [[-1.4, -8], [-2.4, 0]]], arms: [[[4, -23.6], [9.4, -25.4]], [[-3, -21], [0.4, -17.6]]], lean: 1 },
  talk: { legs: [[[1.8, -8], [2.2, 0]], [[-1.4, -8], [-1.8, 0]]], arms: [[[2, -20.6], [6.4, -21.6]], [[3.6, -21.4], [6.6, -24.6]]], lean: 0.4 },
  lean: { legs: [[[1, -8], [0, 0]], [[-2.4, -8], [-4.4, 0]]], arms: [[[5, -20.4], [9, -20.8]], [[6.4, -21], [9.6, -21.4]]], lean: 4.2 },
  push: { legs: [[[2.4, -8], [3.4, 0]], [[-2.6, -8], [-7.6, -1.2]]], arms: [[[4.4, -20.4], [9, -18.6]], [[5.4, -20.8], [9.4, -19.4]]], lean: 3.4 },
  brolly: { legs: [[[3, -8.4], [5, 0]], [[-0.6, -8], [-5.4, -1.4]]], arms: [[[3.4, -20.6], [4, -26]], [[-2.4, -21], [-2.6, -15.4]]], lean: 0.8 },
  bags: { legs: [[[3, -8.4], [5, 0]], [[-0.6, -8], [-5.4, -1.4]]], arms: [[[-1.4, -20.6], [-1.6, -14.4]], [[3.4, -20.6], [4.4, -14.6]]], lean: 0.4, hold: 'bags' },
  lead: { legs: [[[3, -8.4], [4.6, 0]], [[-0.6, -8], [-4.6, -1.2]]], arms: [[[-3.6, -20.6], [-6.4, -15]], [[3, -20.8], [4, -15.8]]], lean: 0.4 },
  led: { legs: [[[3.2, -8.4], [5.4, 0]], [[-0.8, -8], [-5.6, -1.8]]], arms: [[[-2, -21], [-1, -16]], [[5, -27], [8, -33]]], lean: 1 },
  sit: { hip: -9.6, legs: [[[5.4, -9.4], [5, 0]], [[4.6, -9], [3.4, 0]]], arms: [[[1.8, -13.4], [6, -16.6]], [[5, -15], [5.4, -20.6]]], lean: 1.6, hold: 'bowl' },
  wok: { legs: [[[2.6, -8], [3.8, 0]], [[-1.4, -8], [-2.6, 0]]], arms: [[[4, -20.6], [9.4, -20.4]], [[5.6, -22], [11, -23.4]]], lean: 1.6 },
  crouch: { hip: -7.4, legs: [[[6.4, -8.6], [3.4, 0]], [[5, -7.4], [0.6, 0]]], arms: [[[5, -10], [8.6, -6.4]], [[6, -11], [9.4, -8]]], lean: 3 },
};
/**
 * One person. x, y: their feet. k: scale. dir: 1 faces right, -1 left. back: seen from behind.
 * wear: 'jacket' | 'coat' | 'rain' | 'puffer' | 'vest' | 'dress'. hat: 'short' | 'long' | 'bun' | 'tail' | 'hood' | 'cap' | 'cone' | 'crest' | 'bald' | 'grey'.
 * wide: build. lit: the colour of the light beside them, from: which side it is on. chrome: 'arm' | 'collar' | 'eye'. Umbrella: its colour.
 */
export function folk({ x, y, k = 1, dir = 1, pose = 'stand', back = false, wear = 'jacket', top = '#7a3a5a', legs = '#2a2a3c', skin = 0, hat = 'short', hair = '#17131a', wide = 1, lit = '#ff9ac8', from = 1, chrome = '', umb = null, dark = 0 }) {
  const P = POSE[pose]; const hipY = P.hip ?? -16; const sh = hipY - 11; const L = P.lean; const w = 4 * wide; const sk = SKIN[skin];
  const D = (c) => (dark ? mix(c, '#0c0716', dark) : c);
  const limb = (a, j, c, sw) => `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(j[0][0])} ${n1(j[0][1])}L${n1(j[1][0])} ${n1(j[1][1])}" stroke="${c}" stroke-width="${n1(sw)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const C = '#c9d6e6'; const hem = wear === 'coat' || wear === 'rain' ? hipY + 8 : wear === 'dress' ? hipY + 7 : hipY + 1; const flare = wear === 'dress' ? 2 : wear === 'coat' || wear === 'rain' ? 0.9 : 0;
  const sleeve = wear === 'vest' ? sk : wear === 'rain' ? mix(top, '#ffffff', 0.12) : top; const hx = L + 0.4 + (P.nod ?? 0); const hy = sh - 4.8;
  const torso = `M${n1(L - w * 0.95)} ${n1(sh + 0.8)}Q${n1(L)} ${n1(sh - 1.8)} ${n1(L + w * 0.95)} ${n1(sh + 0.8)}L${n1(w + flare)} ${n1(hem)}H${n1(-w - flare)}Z`;
  // the whole figure with every colour passed through `c`, so the same shapes make the light behind it
  const draw = (c) => { let o = '';
    o += limb([L * 0.9, sh + 1.6], P.arms[1], c(mix(sleeve, '#0c0716', 0.35)), 2.1 * wide);
    o += limb([-0.8, hipY], P.legs[1], c(mix(legs, '#0c0716', 0.4)), 3 * wide) + limb([0.8, hipY], P.legs[0], c(legs), 3.1 * wide);
    for (const [, ft] of P.legs) o += `<path d="M${n1(ft[0] - 1.6)} ${n1(ft[1] + 0.8)}h4.4q0-1.8-2-2h-2.4z" fill="${c(wear === 'puffer' ? '#e8e2f0' : '#15111c')}"/>`;
    o += `<path d="${torso}" fill="${c(top)}" stroke="${c(top)}" stroke-width="${wear === 'puffer' ? 1.8 : 0.8}" stroke-linejoin="round"/>`;
    o += `<path d="M${n1(L - 0.9)} ${n1(sh)}h2v-3h-2z" fill="${c(mix(sk, '#2a1020', 0.3))}"/><ellipse cx="${n1(hx)}" cy="${n1(hy)}" rx="2.7" ry="3.1" fill="${c(back ? hair : sk)}"/>` + (back ? '' : `<path d="M${n1(hx + 2.3)} ${n1(hy - 0.7)}l1.1 1.3-1.2.4z" fill="${c(sk)}"/>`);
    const H = { short: 'M-2.9 .3Q-3.6-3.7 .2-3.7 2.9-3.7 2.7-1.4 .6-2.3-1.2-1.5q-.3 1.4-1.7 1.8z', long: 'M-2.8 5.2Q-4.4-3.9 .3-3.8 3-3.7 2.7-1.4 .8-2.2-.8-1.4-.6 3-1.2 5.6z', bun: 'M-2.8 .8Q-3.4-3.6 .2-3.7 2.9-3.6 2.7-1.5 .6-2.3-1.2-1.3zM-3.6-3.2a1.7 1.7 0 1 0 2-2.4 1.7 1.7 0 0 0-2 2.4z', tail: 'M-2.8 .6Q-3.4-3.7 .2-3.7 2.9-3.6 2.7-1.5 .6-2.3-1.2-1.4zM-2.4-1.8q-3.4 1-2.8 6.4 1.2-2.8 3.4-4z', crest: 'M-2.6-1.6Q-2.4-6.8 2.6-6 3.4-4 2.6-2.2 0-3.4-2.6-1.6z', grey: 'M-2.9 .3Q-3.6-3.7 .2-3.7 2.9-3.7 2.7-1.4 .6-2.3-1.2-1.5q-.3 1.4-1.7 1.8z' }[hat];
    if (hat === 'hood') o += `<path transform="translate(${n1(hx)} ${n1(hy)})" d="M1.4 3.6Q-4.6 5-3.8-1.2-3.2-5 .8-4.6 3-4 2.9-2.2 .6-1.8 1.4 3.6z" fill="${c(mix(top, '#0c0716', 0.15))}"/>`;
    else if (hat === 'cap') o += `<path transform="translate(${n1(hx)} ${n1(hy)})" d="M-2.9 -.4Q-3.2-3.9 .1-3.9 2.8-3.9 2.8-1.8L5.2-1.4 5-.8 2.4-1.1z" fill="${c(hair)}"/>`;
    else if (hat === 'cone') o += `<path transform="translate(${n1(hx)} ${n1(hy)})" d="M-7.4-.6L0-6.2 7.4-.6Q0 .8-7.4-.6z" fill="${c('#c9a45e')}"/>`;
    else if (H) o += `<path transform="translate(${n1(hx)} ${n1(hy)})" d="${H}" fill="${c(hat === 'grey' ? '#c4c0cc' : hair)}"/>`;
    o += limb([L * 0.9 - 0.6, sh + 1.8], P.arms[0], c(chrome === 'arm' ? C : mix(sleeve, '#ffffff', 0.08)), 2.2 * wide);
    for (const a of P.arms) o += `<circle cx="${n1(a[1][0])}" cy="${n1(a[1][1])}" r="1.1" fill="${c(chrome === 'arm' && a === P.arms[0] ? C : sk)}"/>`;
    return o; };
  const h = P.arms[0][1]; const g = P.arms[1][1]; let e = '';
  if (wear === 'puffer') e += `<path d="M${n1(L - w * 0.9)} ${n1(sh + 3.4)}h${n1(w * 1.8)}M${n1(L * 0.6 - w * 0.95)} ${n1(sh + 6.4)}h${n1(w * 1.9)}M${n1(-w)} ${n1(sh + 9.2)}h${n1(w * 2)}" stroke="#000" stroke-width=".6" opacity=".32"/>`;
  if (wear === 'rain') e += `<path d="${torso}" fill="#fff" opacity=".14"/><path d="M${n1(-w - 0.6)} ${n1(hem)}h${n1(w * 2 + 1.2)}" stroke="${mix(top, '#ffffff', 0.7)}" stroke-width=".8"/>`;
  if (wear === 'jacket') e += `<path d="M${n1(-w)} ${n1(hem - 1.2)}h${n1(w * 2)}" stroke="#000" stroke-width="1" opacity=".3"/>`;
  if (wear === 'coat' && !back) e += `<path d="M${n1(L + 1)} ${n1(sh)}L1.4 ${n1(hem)}" stroke="#000" stroke-width=".6" opacity=".4"/>`;
  if (P.hold === 'bowl') e += `<path d="M${n1(h[0] - 1.8)} ${n1(h[1] - 1.8)}h5.2q-.4 3-2.6 3t-2.6-3z" fill="#f4ece0"/><path d="M${n1(g[0])} ${n1(g[1])}l-2.4 1.2M${n1(h[0] + 0.4)} ${n1(h[1] - 3)}q-1-2 .2-3.6" stroke="#f0d8b0" stroke-width=".6" fill="none"/>`;
  if (P.hold === 'phone') e += `<circle cx="${n1(h[0] + 0.6)}" cy="${n1(h[1] - 1.4)}" r="5" fill="#9affff" opacity=".18"/><path d="M${n1(h[0])} ${n1(h[1] - 3)}l1.6.3-.5 3.2-1.6-.3z" fill="#d8ffff"/>`;
  if (P.hold === 'bags') for (const [q, c] of [[h, '#ff6a7a'], [g, '#f0f0ff']]) e += `<path d="M${n1(q[0] - 2.4)} ${n1(q[1] + 2)}h4.8l.8 6h-6.4z" fill="${D(c)}" opacity=".85"/><path d="M${n1(q[0] - 1.6)} ${n1(q[1] + 2)}q1.6-3.4 3.2 0" stroke="${D(c)}" stroke-width=".6" fill="none"/>`;
  if (chrome === 'arm') e += `<circle cx="${n1(P.arms[0][0][0])}" cy="${n1(P.arms[0][0][1])}" r="1" fill="#3de8d8"/>`;
  if (chrome === 'collar') e += `<path d="M${n1(L - 2.4)} ${n1(sh + 0.2)}q2.4 1.4 5 0" stroke="#ff5fae" stroke-width="2.4" opacity=".35" fill="none"/><path d="M${n1(L - 2.4)} ${n1(sh + 0.2)}q2.4 1.4 5 0" stroke="#ffd0ea" stroke-width=".8" fill="none"/>`;
  if (chrome === 'eye' && !back) e += `<circle cx="${n1(hx + 1.7)}" cy="${n1(hy - 0.5)}" r="2.2" fill="#3de8d8" opacity=".35"/><circle cx="${n1(hx + 1.7)}" cy="${n1(hy - 0.5)}" r=".7" fill="#d8fffa"/>`;
  if (umb) { const u = D(umb); const [ux, uy] = P.arms[0][1]; e += `<path d="M${n1(ux)} ${n1(uy)}V-42" stroke="#1a1620" stroke-width=".8"/><path d="M${n1(ux - 13)} -38Q${n1(ux)} -52 ${n1(ux + 13)} -38Q${n1(ux + 8.6)} -40.6 ${n1(ux + 4.4)} -38Q${n1(ux)} -40.6 ${n1(ux - 4.4)} -38Q${n1(ux - 8.6)} -40.6 ${n1(ux - 13)} -38Z" fill="${u}"/><path d="M${n1(ux)} -45L${n1(ux + 4.4)} -38Q${n1(ux + 8.6)} -40.6 ${n1(ux + 13)} -38Q${n1(ux + 6)} -45.6 ${n1(ux)} -45Z" fill="#fff" opacity=".16"/><path d="M${n1(ux - 13)} -38Q${n1(ux)} -52 ${n1(ux + 13)} -38" stroke="${lit}" stroke-width=".8" fill="none" opacity=".85"/>`; }
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(k * dir * 100) / 100} ${k})"><ellipse cy=".6" rx="7" ry="1.3" fill="#000" opacity=".5"/><g transform="translate(${n1(0.9 * from * dir)} -.3)">${draw(() => lit)}</g>${draw(D)}${e}</g>`;
}

const G = '#ffc070'; const PK = '#ff8ac4'; const CY = '#6ff0e6'; const VI = '#c0a0ff'; const FI = '#ff9a4a'; const GR = '#8affb8';
/** Everyone on the lane, far row first. Knots at each stall with their backs to us, a stream both ways past them, and dark shapes close to our roof. */
export function lane(S) {
  const f = (o) => folk(o); const A = S + 9; const B = S + 15; const N = S + 23; let far = ''; let mid = ''; let near = '';
  // at the chestnut stall and the phone-case stall, waiting, choosing, eating
  far += f({ x: -72, y: A, pose: 'eat', dir: -1, wear: 'puffer', top: '#d8a02a', hat: 'bun', lit: G, from: -1 }) + f({ x: -58, y: A, pose: 'talk', dir: -1, wear: 'coat', top: '#3a5a8a', skin: 1, lit: G, from: -1 });
  far += f({ x: 34, y: B, k: 0.98, back: true, pose: 'lean', wear: 'jacket', top: '#c03a5a', hat: 'tail', hair: '#5a2a7a', lit: PK, skin: 3 }) + f({ x: 62, y: B, back: true, pose: 'stand', wear: 'vest', top: '#2a6a7a', skin: 2, wide: 1.2, hat: 'short', chrome: 'arm', lit: PK, dir: -1 });
  far += f({ x: 98, y: A, pose: 'phone', dir: -1, wear: 'rain', top: '#2aa8a8', hat: 'hood', lit: PK, from: -1 });
  // Madam Rao's: a customer pointing at the silk, her friend, someone who has already bought
  far += f({ x: 134, y: A, pose: 'point', wear: 'dress', top: '#d84a7a', legs: '#5a2a3a', hat: 'long', skin: 1, lit: G }) + f({ x: 154, y: A, back: true, pose: 'hip', wear: 'jacket', top: '#4a5ab8', hat: 'cap', hair: '#c03048', lit: G, skin: 2 }) + f({ x: 214, y: A, pose: 'bags', wear: 'coat', top: '#a8485a', hat: 'grey', wide: 1.1, lit: G, from: -1, skin: 3 });
  // the queue for the dragon stall, and two eating on their feet
  far += [[322, 'stand', 'jacket', '#d86a2a', 'short', 1, ''], [309, 'phone', 'puffer', '#7a4ac8', 'bun', 0, ''], [297, 'hip', 'coat', '#2a7a6a', 'cone', 3, ''], [285, 'stand', 'vest', '#c03a4a', 'crest', 2, 'collar']].map(([x, pose, wear, top, hat, skin, chrome], i) => f({ x, y: A + (i % 2), k: [1, 0.95, 1.02, 1.05][i], pose, wear, top, hat, skin, chrome, hair: i === 3 ? '#3de8d8' : '#17131a', lit: FI })).join('');
  far += f({ x: 493, y: A + 1, pose: 'eat', dir: -1, wear: 'jacket', top: '#3a8ab8', hat: 'cap', hair: '#e8c040', skin: 1, lit: GR, from: -1 }) + f({ x: 505, y: A, pose: 'eat', dir: -1, wear: 'dress', top: '#8a4ac0', legs: '#3a2050', hat: 'tail', lit: GR, from: -1 });
  // the chip stall, the clinic, the fish balls
  far += f({ x: 522, y: B, back: true, pose: 'lean', wear: 'rain', top: '#c85a9a', hat: 'hood', lit: CY }) + f({ x: 548, y: B, pose: 'talk', dir: -1, wear: 'vest', top: '#d8902a', hat: 'bald', skin: 4, wide: 1.25, chrome: 'arm', lit: CY, from: -1 });
  far += f({ x: 592, y: A, pose: 'talk', wear: 'jacket', top: '#c04a3a', hat: 'crest', hair: '#ff5fae', chrome: 'eye', lit: CY }) + f({ x: 606, y: A, pose: 'hip', dir: -1, wear: 'coat', top: '#4a4a9a', hat: 'long', lit: CY, skin: 2 });
  far += f({ x: 752, y: B, back: true, pose: 'stand', wear: 'puffer', top: '#d83a5a', hat: 'bun', lit: PK, skin: 3 }) + f({ x: 766, y: B, k: 0.62, back: true, pose: 'led', dir: -1, wear: 'rain', top: '#e8c040', hat: 'hood', lit: PK }) + f({ x: 726, y: A, pose: 'eat', wear: 'jacket', top: '#2a8a7a', hat: 'short', lit: PK, skin: 1 }) + f({ x: 818, y: A, pose: 'phone', dir: -1, wear: 'coat', top: '#7a4a9a', hat: 'long', lit: PK, from: -1 });
  // the stream down the middle, both ways: couples, a parent and child, porters, bags, umbrellas
  mid += f({ x: -112, y: B, pose: 'walk', wear: 'coat', top: '#5a3a7a', hat: 'cap', lit: G, skin: 1 }) + f({ x: -34, y: B, pose: 'brolly', wear: 'jacket', top: '#b83a6a', hat: 'long', lit: PK, umb: '#7a2a8a' }) + f({ x: -44, y: B, k: 1.05, pose: 'walk', wear: 'jacket', top: '#2a5a7a', hat: 'short', lit: PK, skin: 2 });
  mid += f({ x: 4, y: B + 2, pose: 'lead', dir: -1, wear: 'puffer', top: '#3a7ac0', hat: 'tail', lit: PK }) + f({ x: 13, y: B + 2, k: 0.6, pose: 'led', dir: -1, wear: 'rain', top: '#f0c030', hat: 'hood', lit: PK });
  mid += f({ x: 112, y: B + 2, pose: 'push', wear: 'vest', top: '#d8682a', hat: 'cone', skin: 2, wide: 1.15, lit: G }) + trolley(126, B + 2, 1);
  mid += f({ x: 226, y: B, pose: 'brolly', dir: -1, wear: 'coat', top: '#2a7a8a', hat: 'bun', lit: G, umb: '#b82a4a', from: -1 }) + f({ x: 240, y: B + 1, k: 1.04, pose: 'step', dir: -1, wear: 'jacket', top: '#7a7a2a', hat: 'short', lit: G, skin: 4, from: -1 }) + f({ x: 250, y: A, k: 0.96, pose: 'walk', dir: 1, wear: 'dress', top: '#e05a8a', legs: '#6a3a4a', hat: 'long', hair: '#d8d0f0', lit: FI, chrome: 'collar' });
  mid += f({ x: 566, y: B + 2, pose: 'bags', wear: 'puffer', top: '#30a890', hat: 'grey', wide: 1.1, lit: CY, skin: 3 }) + f({ x: 582, y: B + 3, k: 1.02, pose: 'step', wear: 'rain', top: '#7a6af0', hat: 'hood', lit: CY });
  mid += f({ x: 628, y: B + 1, pose: 'brolly', dir: -1, wear: 'jacket', top: '#c84a2a', hat: 'short', lit: CY, umb: '#1f6a9a', skin: 1, from: -1 }) + f({ x: 640, y: B + 1, k: 0.95, pose: 'walk', dir: -1, wear: 'dress', top: '#b84ad0', legs: '#4a2a5a', hat: 'tail', lit: CY, from: -1 });
  mid += f({ x: 694, y: B, pose: 'walk', wear: 'coat', top: '#c8a040', hat: 'crest', hair: '#8affb8', lit: PK, chrome: 'eye' }) + f({ x: 708, y: B + 1, pose: 'point', dir: -1, wear: 'jacket', top: '#3a6ac8', hat: 'cap', lit: PK, skin: 2 });
  mid += pet(712, B - 45);
  // close to our roof: big and dark, only their edges lit, their feet hidden behind the parapet
  near += [[-20, 'walk', 1, 'hood', 'coat', VI], [96, 'step', -1, 'cone', 'coat', G], [284, 'step', -1, 'tail', 'coat', PK], [540, 'walk', -1, 'crest', 'jacket', CY], [612, 'walk', 1, 'tail', 'coat', CY]].map(([x, pose, dir, hat, wear, lit]) => f({ x, y: N + 14, k: 1.36, pose, dir, hat, wear, lit, top: '#4a3060', dark: 0.78, from: x % 4 ? 1 : -1 })).join('');
  near += f({ x: 266, y: N + 14, k: 1.36, pose: 'brolly', wear: 'coat', top: '#4a3060', hat: 'long', lit: G, dir: -1, dark: 0.75, umb: '#6a2a7a' });
  return { far, mid, near };
}
export function trolley(x, y, d) { return `<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M-5 -19V-2H12" stroke="#8a90a4" stroke-width="1.2" fill="none"/><circle cx="-3" cy="-.6" r="1.8" fill="#15111c"/><circle cx="9" cy="-.6" r="1.8" fill="#15111c"/><path d="M-3.6 -10h13v7.4h-13z" fill="#b8683a"/><path d="M-2.6 -18h11v7.4h-11z" fill="#3a8a9a"/><path d="M8 -18h1.2v7.4H8zM9 -10h1.2v7.4H9z" fill="#ffc070"/><path d="M-3.6 -6.4h13M-2.6 -14.4h11" stroke="#000" stroke-width=".7" opacity=".35"/></g>`; }
/** A small drone that keeps to one person's shoulder. */
export function pet(x, y) { return `<g transform="translate(${x} ${y})"><circle r="7" fill="#ff5fae" opacity=".2"/><ellipse rx="3.2" ry="2.4" fill="#e8e2f4"/><circle cx="1" r="1.1" fill="#ff5fae"/><path d="M-5 -2.4h10" stroke="#8a86a0" stroke-width=".8"/></g>`; }

/** People on a deck or a footbridge between a and b, spaced in ones, twos and threes. */
export function strollers(a, b, y, k, lit, r, many) {
  const pick = (l) => l[Math.floor(r() * l.length)]; let o = ''; let x = a + 8 + r() * 14;
  for (let n = 0; n < many && x < b - 8; n++) { const dir = r() < 0.5 ? 1 : -1; const team = r() < 0.4 ? 2 : r() < 0.15 ? 3 : 1;
    for (let j = 0; j < team; j++, x += 9 * k + 1) o += folk({ x, y, k: k * (0.92 + r() * 0.12), dir, pose: team > 1 && r() < 0.4 ? 'talk' : pick(['walk', 'step', 'walk', 'phone', 'bags', 'hip']), wear: pick(['jacket', 'coat', 'puffer', 'dress', 'rain']), top: pick(['#d84a6a', '#3a8ac0', '#d8a03a', '#7a5ad0', '#2aa090', '#c86a3a', '#c8c0d8']), legs: pick(['#2a2a3c', '#3a2a4a', '#4a3a3a']), skin: Math.floor(r() * 5), hat: pick(['short', 'long', 'bun', 'tail', 'cap', 'grey', 'hood', 'cone']), lit, from: r() < 0.5 ? 1 : -1 });
    x += 12 + r() * ((b - a) / many) * 1.3; }
  return o;
}
