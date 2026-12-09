// Mockup art (2026-12-09): the Old Town hall's Room drawn three ways, each to the finish of the game's scene pictures (ART.md
// "Scenes": warm against cold, light spill, materials, a soft grade, grain, a vignette). Mockup only: nothing here is in the game.
//   plan     A1: straight down, as the game's hall plan is (ui/hallart.js), polished
//   cutaway  A2: three-quarter, the back wall standing with its windows, the inner walls cut low, furniture with height
//   section  A3: a front cross-section, each room a lit box
// The Room is two Dorms (4 places each), the Work board and a free 2×2. Each function returns { w, h, svg, tags }: tags are where
// a sleeper's name chip goes, in percent of the picture ({ x, y, i } a sleeper by index, { x, y, free } a free place).

/** Hair (or a hat) a sleeper shows on the pillow, picked by hand from their portraits for the mockup. */
export const LOOKS = [
  { hair: '#5fc9d6', skin: '#e0b89a' }, // Spool, teal hair
  { hair: '#c9874a', skin: '#e8c4a6' }, // Hex
  { hair: '#3a2416', skin: '#8a5a3a', curls: true }, // Mist
  { hair: '#1c1612', skin: '#e6c2a0', hat: '#c9a46a' }, // Valve, the straw hat
  { hair: '#7a4a30', skin: '#7a4a30', bald: true }, // Gale
  { hair: '#2a1a10', skin: '#6a4028', curls: true }, // Brass
  { hair: '#22180f', skin: '#9a6a44' }, // Static
];
const BLANKETS = ['#31507a', '#7a3148', '#2f5a46', '#6b5a2a', '#4a3a6a', '#5a3a2a', '#2a5560', '#614a7a'];

const finish = (id, w, h) => `<rect x="0" y="0" width="${w}" height="${h}" filter="url(#${id}-grain)" opacity=".9" style="mix-blend-mode:overlay"/>
  <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${id}-vig)"/>`;
const defs = (id, extra = '') => `<defs>
  <filter id="${id}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="${id}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="${id}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .22 0"/></filter>
  <radialGradient id="${id}-vig" cx="50%" cy="50%" r="75%"><stop offset=".5" stop-color="#05060a" stop-opacity="0"/><stop offset="1" stop-color="#05060a" stop-opacity=".62"/></radialGradient>
  <radialGradient id="${id}-gold"><stop offset="0" stop-color="#ffd38a" stop-opacity=".5"/><stop offset=".45" stop-color="#f2a541" stop-opacity=".16"/><stop offset="1" stop-color="#f2a541" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-cyan"><stop offset="0" stop-color="#3de8d8" stop-opacity=".45"/><stop offset="1" stop-color="#3de8d8" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-pink"><stop offset="0" stop-color="#ff5fae" stop-opacity=".45"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id}-spillP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5fae" stop-opacity=".34"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-spillC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3de8d8" stop-opacity=".3"/><stop offset="1" stop-color="#3de8d8" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd38a" stop-opacity=".32"/><stop offset="1" stop-color="#ffd38a" stop-opacity="0"/></linearGradient>
  <pattern id="${id}-boards" width="120" height="26" patternUnits="userSpaceOnUse"><rect width="120" height="13" fill="#2e2520"/><rect y="13" width="120" height="13" fill="#2a221d"/><path d="M0 .5H120M0 13.5H120" stroke="#140f0c" stroke-width="1"/><path d="M0 1.6H120M0 14.6H120" stroke="#fff" stroke-opacity=".05" stroke-width="1"/><path d="M44 0V13M100 13V26M8 13V26" stroke="#140f0c" stroke-width=".9"/><path d="M20 6h14M70 19h18" stroke="#3a2f28" stroke-width="1.4" stroke-linecap="round"/></pattern>
  <pattern id="${id}-cork" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#7a5532"/><circle cx="2" cy="3" r=".9" fill="#5e3f22"/><circle cx="7" cy="7" r="1" fill="#8e6840"/><circle cx="6" cy="2" r=".6" fill="#5e3f22"/></pattern>
  <pattern id="${id}-paper" width="14" height="40" patternUnits="userSpaceOnUse"><rect width="14" height="40" fill="#263239"/><rect width="7" height="40" fill="#2a363e"/></pattern>
  ${extra}
</defs>`;

// ------------------------------------------------------------------------------------------------------------------------------
// A1 · the plan, straight down
// ------------------------------------------------------------------------------------------------------------------------------
const slabP = (id, x, y, w, h, fill, r = 2) => `<rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" rx="${r}" fill="#000" opacity=".5" filter="url(#${id}-soft)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="#0b0d11" stroke-width="1"/>
  <path d="M${x + 1} ${y + h - 1}V${y + 1}H${x + w - 1}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.2"/>`;

/** A cot seen from above, lying left-right, its head at `head`. */
function cotP(id, x, y, w, h, head, blanket, look) {
  const hx = head === 'left' ? x : x + w;
  const dir = head === 'left' ? 1 : -1;
  const pil = { x: head === 'left' ? x + 5 : x + w - 5 - w * 0.2, w: w * 0.2 };
  const bx = head === 'left' ? x + w * 0.3 : x + 4;
  const bw = w * 0.7 - 4;
  let s = `${slabP(id, x, y, w, h, '#2f3642', 3)}<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2" fill="#aeb9c4"/>
    <path d="M${x + 6} ${y + 10}H${x + w - 6}M${x + 6} ${y + h / 2}H${x + w - 6}M${x + 6} ${y + h - 10}H${x + w - 6}" stroke="#97a3af" stroke-width="1"/>
    <rect x="${pil.x}" y="${y + 7}" width="${pil.w}" height="${h - 14}" rx="5" fill="#e9eef2" stroke="#b9c3cc" stroke-width="1"/>
    <path d="M${pil.x + pil.w / 2} ${y + 10}v${h - 20}" stroke="#c9d2da" stroke-width="1"/>`;
  if (look) {
    // someone asleep: the blanket over a body, a lighter ridge down it, the head on the pillow
    s += `<rect x="${bx}" y="${y + 4}" width="${bw}" height="${h - 8}" rx="4" fill="${blanket}"/>
      <path d="M${bx + 4} ${y + h / 2 + 3}Q${bx + bw / 2} ${y + h / 2 - 8} ${bx + bw - 4} ${y + h / 2 + 1}" stroke="#fff" stroke-opacity=".18" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M${bx + 6} ${y + 9}l14 10M${bx + bw - 20} ${y + h - 10}l12 -8M${bx + bw * 0.45} ${y + h - 6}l10 -12" stroke="#000" stroke-opacity=".25" stroke-width="1.4" fill="none"/>
      <rect x="${head === 'left' ? bx : bx + bw - 9}" y="${y + 4}" width="9" height="${h - 8}" fill="#fff" opacity=".14"/>
      <ellipse cx="${head === 'left' ? bx + 6 : bx + bw - 6}" cy="${y + h / 2}" rx="7" ry="${h * 0.32}" fill="${blanket}" stroke="#000" stroke-opacity=".25"/>`;
    const cx = pil.x + pil.w / 2 + dir * 2, cy = y + h / 2;
    if (look.hat) s += `<circle cx="${cx}" cy="${cy}" r="${h * 0.36}" fill="#000" opacity=".35" transform="translate(3 4)"/><circle cx="${cx}" cy="${cy}" r="${h * 0.36}" fill="${look.hat}" stroke="#6e5530" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${h * 0.24}" fill="none" stroke="#a6844c" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${h * 0.12}" fill="none" stroke="#a6844c" stroke-width="1"/><circle cx="${cx - 2}" cy="${cy - 2}" r="2" fill="#f0d9a8"/>`;
    else s += `<ellipse cx="${cx}" cy="${cy}" rx="${h * 0.24}" ry="${h * 0.27}" fill="${look.bald ? look.skin : look.hair}" stroke="#000" stroke-opacity=".4"/>
      ${look.curls ? [[-4, -5], [3, -6], [5, 2], [-3, 5], [-6, 0]].map(([a, b]) => `<circle cx="${cx + a}" cy="${cy + b}" r="3.2" fill="${look.hair}" stroke="#000" stroke-opacity=".25"/>`).join('') : ''}
      <ellipse cx="${cx - 2}" cy="${cy - 3}" rx="${h * 0.1}" ry="${h * 0.12}" fill="#fff" opacity="${look.bald ? .22 : .16}"/>`;
  } else {
    // a free place: bare ticking, the blanket folded at the foot
    const fx = head === 'left' ? x + w - 30 : x + 6;
    s += `<rect x="${fx}" y="${y + 6}" width="24" height="${h - 12}" rx="2" fill="${blanket}"/><path d="M${fx} ${y + 14}h24M${fx} ${y + h - 14}h24" stroke="#000" stroke-opacity=".3"/><path d="M${fx + 1} ${y + 7}h22" stroke="#fff" stroke-opacity=".25"/>`;
  }
  return s;
}
const lockerP = (id, x, y, w = 28, h = 34, tint = '#45515f') => `${slabP(id, x, y, w, h, tint, 1)}<path d="M${x + w / 2} ${y + 3}v${h - 6}" stroke="#0b0d11" stroke-width="1"/><path d="M${x + 4} ${y + 6}h8M${x + 4} ${y + 9}h8M${x + w - 12} ${y + 6}h8M${x + w - 12} ${y + 9}h8" stroke="#2a313b" stroke-width="1"/><rect x="${x + w / 2 - 6}" y="${y + h / 2 - 1}" width="3" height="6" fill="#c9d2da"/>`;
const bagP = (id, x, y, c = '#3b302a') => `<ellipse cx="${x + 14}" cy="${y + 12}" rx="14" ry="9" fill="#000" opacity=".4" transform="translate(3 3)"/><rect x="${x}" y="${y + 3}" width="28" height="18" rx="7" fill="${c}" stroke="#0b0d11"/><path d="M${x + 6} ${y + 4}q8 -8 16 0" stroke="#1d1714" stroke-width="2" fill="none"/><rect x="${x + 4}" y="${y + 10}" width="20" height="2" fill="#fff" opacity=".12"/>`;
const shoesP = (x, y, c = '#e9eef2', d = '#ff3d5f') => `<ellipse cx="${x}" cy="${y}" rx="4" ry="8" fill="${c}" stroke="#0b0d11" stroke-width=".8"/><ellipse cx="${x + 10}" cy="${y + 2}" rx="4" ry="8" fill="${c}" stroke="#0b0d11" stroke-width=".8"/><path d="M${x - 3} ${y + 4}h6M${x + 7} ${y + 6}h6" stroke="${d}" stroke-width="1.5"/>`;
const mugP = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#d8e2ea" stroke="#0b0d11" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="3.2" fill="#4a2c1a"/><rect x="${x + 4}" y="${y - 1.5}" width="3" height="3" fill="#d8e2ea"/>`;
const phoneP = (id, x, y, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 3}" y="${y - 6}" width="6" height="12" rx="1" fill="#0d1116"/><rect x="${x - 2.2}" y="${y - 5}" width="4.4" height="9" fill="#3de8d8" opacity=".85"/></g><circle cx="${x}" cy="${y}" r="14" fill="url(#${id}-cyan)" opacity=".7"/>`;

export function planArt(id = 'ra1') {
  const W = 540, H = 540, o = 30; // the Room is 480 × 480 at (30, 30); the alley round it
  const X = (v) => o + v, Y = (v) => o + v;
  const t = 16; // the outer wall
  let s = defs(id);
  // outside: the wet alley, a puddle catching the neon
  s += `<rect width="${W}" height="${H}" fill="#0e1116"/><rect width="${W}" height="${H}" fill="url(#${id}-paper)" opacity=".15"/>
    <ellipse cx="120" cy="14" rx="90" ry="10" fill="#ff5fae" opacity=".12" filter="url(#${id}-glow)"/><ellipse cx="400" cy="14" rx="80" ry="9" fill="#3de8d8" opacity=".12" filter="url(#${id}-glow)"/>
    <rect x="${X(10)}" y="${Y(10)}" width="480" height="480" fill="#000" opacity=".6" filter="url(#${id}-glow)"/>`;
  // floor
  s += `<rect x="${X(0)}" y="${Y(0)}" width="480" height="480" fill="url(#${id}-boards)"/>
    <rect x="${X(240)}" y="${Y(240)}" width="240" height="240" fill="#0b0d11" opacity=".38"/>
    ${Array.from({ length: 26 }, (_, i) => `<circle cx="${X(250 + ((i * 53) % 220))}" cy="${Y(250 + ((i * 97) % 220))}" r="${0.8 + (i % 3) * 0.5}" fill="#8a7a66" opacity=".35"/>`).join('')}
    <ellipse cx="${X(120)}" cy="${Y(130)}" rx="60" ry="90" fill="#fff" opacity=".035"/><ellipse cx="${X(360)}" cy="${Y(130)}" rx="60" ry="90" fill="#fff" opacity=".035"/>`;
  // light through the windows on the north wall: pink over Dorm 1, cyan over Dorm 2
  s += `<polygon points="${X(70)},${Y(t)} ${X(170)},${Y(t)} ${X(200)},${Y(170)} ${X(40)},${Y(170)}" fill="url(#${id}-spillP)"/>
    <polygon points="${X(310)},${Y(t)} ${X(410)},${Y(t)} ${X(440)},${Y(170)} ${X(280)},${Y(170)}" fill="url(#${id}-spillC)"/>`;
  // rugs in the dorm aisles
  s += `<rect x="${X(96)}" y="${Y(84)}" width="48" height="96" fill="#5a2a32" opacity=".85"/><rect x="${X(100)}" y="${Y(88)}" width="40" height="88" fill="none" stroke="#c9a46a" stroke-opacity=".4" stroke-dasharray="3 3"/>
    <rect x="${X(336)}" y="${Y(84)}" width="48" height="96" fill="#2a3a5a" opacity=".85"/><rect x="${X(340)}" y="${Y(88)}" width="40" height="88" fill="none" stroke="#9fb3d6" stroke-opacity=".35" stroke-dasharray="3 3"/>`;
  // Dorm 1: four cots, heads to the side walls
  const tags = [];
  const cots = [
    [26, 34, 'left', 0, 0], [134, 34, 'right', 1, 1], [26, 176, 'left', 2, 2], [134, 176, 'right', 3, 3],
    [266, 34, 'left', 4, 4], [374, 34, 'right', 5, 5], [266, 176, 'left', 6, 6], [374, 176, 'right', null, 7],
  ];
  for (const [cx, cy, head, i, b] of cots) {
    s += cotP(id, X(cx), Y(cy), 80, 46, head, BLANKETS[b], i == null ? null : LOOKS[i]);
    tags.push(i == null ? { x: (X(cx + 40) / W) * 100, y: (Y(cy + 52) / H) * 100, free: true } : { x: (X(cx + 40) / W) * 100, y: (Y(cy + 52) / H) * 100, i });
  }
  // lockers between the cots, kit on the floor
  s += lockerP(id, X(22), Y(104)) + lockerP(id, X(190), Y(104), 28, 34, '#4b4a5e') + lockerP(id, X(262), Y(104), 28, 34, '#3e5560') + lockerP(id, X(430), Y(104));
  s += bagP(id, X(62), Y(140)) + bagP(id, X(392), Y(142), '#2a3a30') + shoesP(X(160), Y(146)) + shoesP(X(300), Y(150), '#2a2f38', '#3de8d8') + mugP(X(60), Y(110)) + mugP(X(410), Y(112)) + phoneP(id, X(176), Y(98), 20);
  // a fan on its stand in Dorm 2
  s += `<circle cx="${X(330)}" cy="${Y(150)}" r="13" fill="#000" opacity=".4" transform="translate(3 3)"/><circle cx="${X(330)}" cy="${Y(150)}" r="13" fill="#2f3642" stroke="#0b0d11"/>${[0, 120, 240].map((a) => `<ellipse cx="${X(330)}" cy="${Y(143)}" rx="4" ry="7" fill="#8b9aab" transform="rotate(${a} ${X(330)} ${Y(150)})"/>`).join('')}<circle cx="${X(330)}" cy="${Y(150)}" r="2.5" fill="#d8e2ea"/>`;
  // the Work board: cork along the west wall, notes and red string; the table with the map and a terminal; chairs; a cabinet
  s += `<rect x="${X(t)}" y="${Y(262)}" width="14" height="196" fill="url(#${id}-cork)" stroke="#3a2814"/>
    ${[[0, 270], [2, 300], [-1, 334], [1, 366], [0, 402], [2, 432]].map(([d, yy], k) => `<rect x="${X(t + 1 + d)}" y="${Y(yy)}" width="11" height="${k % 2 ? 14 : 18}" fill="${k === 3 ? '#2a3038' : '#e8e2d0'}" transform="rotate(${k % 2 ? -6 : 5} ${X(t + 6)} ${Y(yy + 8)})"/>`).join('')}
    <polyline points="${X(t + 7)},${Y(276)} ${X(t + 6)},${Y(338)} ${X(t + 8)},${Y(370)} ${X(t + 6)},${Y(438)}" fill="none" stroke="#ff3d5f" stroke-width="1.2"/>
    ${[276, 338, 370, 438].map((yy) => `<circle cx="${X(t + 7)}" cy="${Y(yy)}" r="1.8" fill="#ff3d5f"/>`).join('')}`;
  s += `${slabP(id, X(72), Y(312), 132, 80, '#4a3a28', 3)}<rect x="${X(72)}" y="${Y(312)}" width="132" height="4" fill="#7a6040" opacity=".7"/>
    <rect x="${X(86)}" y="${Y(324)}" width="64" height="44" fill="#16222a" stroke="#0b0d11"/><path d="M${X(90)} ${Y(334)}l18 8 12 -6 24 14M${X(96)} ${Y(360)}l20 -10 26 4" stroke="#3de8d8" stroke-opacity=".7" stroke-width="1" fill="none"/>
    <circle cx="${X(118)}" cy="${Y(342)}" r="3" fill="none" stroke="#ff3d5f" stroke-width="1.2"/>
    <rect x="${X(160)}" y="${Y(322)}" width="34" height="22" fill="#0d1116" stroke="#0b0d11"/><rect x="${X(163)}" y="${Y(325)}" width="28" height="15" fill="#3de8d8" opacity=".85"/><path d="M${X(166)} ${Y(330)}h14M${X(166)} ${Y(334)}h20" stroke="#0b2a2a" stroke-width="1.2"/>
    <rect x="${X(150)}" y="${Y(316)}" width="60" height="40" fill="url(#${id}-cyan)" opacity=".8" filter="url(#${id}-glow)"/>
    ${mugP(X(186), Y(372))}<rect x="${X(158)}" y="${Y(354)}" width="18" height="24" fill="#e8e2d0" transform="rotate(-8 ${X(167)} ${Y(366)})"/>
    ${[[96, 404], [150, 404], [218, 352]].map(([a, b]) => `<circle cx="${X(a) + 3}" cy="${Y(b) + 3}" r="11" fill="#000" opacity=".45"/><circle cx="${X(a)}" cy="${Y(b)}" r="11" fill="#2f3642" stroke="#0b0d11"/><circle cx="${X(a) - 2}" cy="${Y(b) - 2}" r="6" fill="#3a4352"/>`).join('')}
    ${lockerP(id, X(190), Y(430), 40, 30, '#3a4150')}`;
  // the free 2×2: dusty boards, crates and a tarp, the outline to build in
  s += `${slabP(id, X(400), Y(400), 34, 30, '#5a4a2a', 1)}<path d="M${X(400)} ${Y(400)}l34 30M${X(434)} ${Y(400)}l-34 30" stroke="#3a2f14" stroke-width="1.2"/>
    ${slabP(id, X(424), Y(372), 30, 26, '#6b5a2a', 1)}<path d="M${X(424)} ${Y(385)}h30" stroke="#3a2f14" stroke-width="1.2"/>
    <polygon points="${X(270)},${Y(420)} ${X(330)},${Y(408)} ${X(344)},${Y(450)} ${X(282)},${Y(462)}" fill="#2a4256" opacity=".85" stroke="#0b0d11"/><path d="M${X(280)} ${Y(430)}l50 -10M${X(286)} ${Y(446)}l50 -12" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>
    <rect x="${X(256)}" y="${Y(256)}" width="208" height="208" fill="none" stroke="#3de8d8" stroke-opacity=".7" stroke-width="2" stroke-dasharray="10 7"/>
    <circle cx="${X(360)}" cy="${Y(345)}" r="26" fill="#3de8d8" opacity=".08"/><circle cx="${X(360)}" cy="${Y(345)}" r="22" fill="none" stroke="#3de8d8" stroke-width="2"/><path d="M${X(360)} ${Y(333)}v24M${X(348)} ${Y(345)}h24" stroke="#3de8d8" stroke-width="3"/>`;
  // walls: the outer wall, the partitions, doors as light slits
  const wall = (x, y, w, h) => `<rect x="${X(x)}" y="${Y(y)}" width="${w}" height="${h}" fill="#2b3240"/><path d="M${X(x) + .6} ${Y(y) + h}V${Y(y) + .6}H${X(x) + w}" fill="none" stroke="#8798b4" stroke-opacity=".5" stroke-width="1.2"/><path d="M${X(x) + w - .8} ${Y(y)}V${Y(y) + h - .8}H${X(x)}" fill="none" stroke="#05060a" stroke-opacity=".8" stroke-width="1.6"/>`;
  s += wall(0, 0, 480, t) + wall(0, 480 - t, 480, t) + wall(0, 0, t, 480) + wall(480 - t, 0, t, 480);
  s += wall(234, t, 12, 224) + wall(t, 234, 84, 12) + wall(140, 234, 100, 12) + wall(246, 234, 84, 12) + wall(380, 234, 84, 12) + wall(234, 246, 12, 40) + wall(234, 340, 12, 124);
  s += `<rect x="${X(100)}" y="${Y(238)}" width="40" height="4" fill="#3de8d8" opacity=".75"/><rect x="${X(330)}" y="${Y(238)}" width="50" height="4" fill="#3de8d8" opacity=".75"/><rect x="${X(238)}" y="${Y(286)}" width="4" height="54" fill="#3de8d8" opacity=".5"/>
    <rect x="${X(200)}" y="${Y(480 - t)}" width="80" height="${t}" fill="#11151b"/><rect x="${X(200)}" y="${Y(480 - 4)}" width="80" height="4" fill="#f2d541" opacity=".8"/>`;
  // windows in the north wall, the neon outside them
  s += `<rect x="${X(70)}" y="${Y(4)}" width="100" height="8" fill="#ff8fc6" opacity=".9"/><rect x="${X(70)}" y="${Y(4)}" width="100" height="8" fill="#ff5fae" filter="url(#${id}-glow)"/>
    <rect x="${X(310)}" y="${Y(4)}" width="100" height="8" fill="#8ff4ea" opacity=".9"/><rect x="${X(310)}" y="${Y(4)}" width="100" height="8" fill="#3de8d8" filter="url(#${id}-glow)"/>`;
  // lamps: warm pools from bulbs overhead
  s += [[120, 130], [360, 130], [138, 352]].map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="110" fill="url(#${id}-gold)" style="mix-blend-mode:screen"/><circle cx="${X(a)}" cy="${Y(b)}" r="4" fill="#fff4d6"/><circle cx="${X(a)}" cy="${Y(b)}" r="12" fill="#ffd38a" opacity=".5" filter="url(#${id}-glow)"/>`).join('');
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, tags, free: { x: (X(360) / W) * 100, y: (Y(392) / H) * 100 } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// A2 · the cutaway, three-quarter
// ------------------------------------------------------------------------------------------------------------------------------
export function cutawayArt(id = 'ra2') {
  const K = 0.62, TOP = 150, LX = 40; // floor depth squashed by K; the back wall stands 120 tall above the floor's north edge
  const W = 560, H = TOP + 480 * K + 34;
  const X = (v) => LX + v, Y = (v) => TOP + v * K;
  let s = defs(id, `<pattern id="${id}-boardsK" width="120" height="26" patternUnits="userSpaceOnUse" patternTransform="scale(1 ${K})"><rect width="120" height="13" fill="#30271f"/><rect y="13" width="120" height="13" fill="#2b231c"/><path d="M0 .5H120M0 13.5H120" stroke="#140f0c"/><path d="M44 0V13M100 13V26M8 13V26" stroke="#140f0c" stroke-width=".9"/></pattern>
    <pattern id="${id}-paperW" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#26323a"/><rect width="8" height="16" fill="#2a3740"/><circle cx="4" cy="8" r="1" fill="#3a4a54"/></pattern>
    <linearGradient id="${id}-wallshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="${id}-city" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f1e"/><stop offset="1" stop-color="#2a1a3a"/></linearGradient>`);
  s += `<rect width="${W}" height="${H}" fill="#0c0e13"/>`;
  // ground shadow of the building
  s += `<rect x="${X(12)}" y="${Y(8)}" width="480" height="${480 * K}" fill="#000" opacity=".6" filter="url(#${id}-glow)"/>`;
  // floors
  s += `<rect x="${X(0)}" y="${Y(0)}" width="480" height="${480 * K}" fill="url(#${id}-boardsK)"/><rect x="${X(240)}" y="${Y(240)}" width="240" height="${240 * K}" fill="#0b0d11" opacity=".4"/>`;
  // the back wall: wallpaper, a dado, windows onto the city with neon, a poster, a clock; its cut top
  const wallTop = TOP - 120;
  s += `<rect x="${X(0)}" y="${wallTop}" width="480" height="120" fill="url(#${id}-paperW)"/><rect x="${X(0)}" y="${wallTop}" width="480" height="120" fill="url(#${id}-wallshade)"/>
    <rect x="${X(0)}" y="${TOP - 34}" width="480" height="34" fill="#232a33"/><rect x="${X(0)}" y="${TOP - 34}" width="480" height="2" fill="#4a5664"/>
    <rect x="${X(0)}" y="${wallTop - 10}" width="480" height="10" fill="#4a5466"/><rect x="${X(0)}" y="${wallTop - 10}" width="480" height="2" fill="#8798b4" opacity=".6"/>`;
  const win = (x, neon, glow) => `<rect x="${X(x)}" y="${wallTop + 18}" width="96" height="60" fill="url(#${id}-city)" stroke="#0b0d11" stroke-width="3"/>
    ${Array.from({ length: 18 }, (_, i) => `<rect x="${X(x) + 6 + (i % 6) * 15}" y="${wallTop + 26 + Math.floor(i / 6) * 14}" width="5" height="6" fill="${i % 4 ? '#f2d58a' : '#3de8d8'}" opacity="${[.5, .2, .7, .15, .4, .6][i % 6]}"/>`).join('')}
    <rect x="${X(x) + 52}" y="${wallTop + 24}" width="30" height="12" rx="2" fill="${neon}"/><rect x="${X(x) + 52}" y="${wallTop + 24}" width="30" height="12" rx="2" fill="${neon}" filter="url(#${id}-glow)"/>
    <path d="M${X(x) + 48} ${wallTop + 18}v60M${X(x)} ${wallTop + 48}h96" stroke="#0b0d11" stroke-width="3"/>
    <polygon points="${X(x)},${TOP} ${X(x) + 96},${TOP} ${X(x) + 130},${Y(150)} ${X(x) - 30},${Y(150)}" fill="url(#${id}-spill${glow})"/>`;
  s += win(60, '#ff5fae', 'P') + win(300, '#3de8d8', 'C');
  s += `<rect x="${X(180)}" y="${wallTop + 22}" width="34" height="48" fill="#7a3148"/><rect x="${X(184)}" y="${wallTop + 26}" width="26" height="18" fill="#f2d541" opacity=".85"/><path d="M${X(186)} ${wallTop + 52}h22M${X(186)} ${wallTop + 58}h16" stroke="#e8e2d0" stroke-width="2"/>
    <circle cx="${X(430)}" cy="${wallTop + 40}" r="12" fill="#e8e2d0" stroke="#0b0d11" stroke-width="2"/><path d="M${X(430)} ${wallTop + 40}v-8M${X(430)} ${wallTop + 40}h6" stroke="#0b0d11" stroke-width="1.5"/>`;
  // a box with height: top face, front face, shadow on the floor to the right
  const items = [];
  const box = (x, y, w, d, h, top, front, extra = '') => items.push({ z: y + d, svg: `<polygon points="${X(x + 6)},${Y(y + d) + 2} ${X(x + w + 10)},${Y(y + d) + 2} ${X(x + w + 10)},${Y(y + 4)} ${X(x + w)},${Y(y)}" fill="#000" opacity=".4" filter="url(#${id}-soft)"/>
    <rect x="${X(x)}" y="${Y(y + d) - h}" width="${w}" height="${h}" fill="${front}" stroke="#0b0d11" stroke-width=".8"/>
    <rect x="${X(x)}" y="${Y(y) - h}" width="${w}" height="${d * K}" fill="${top}" stroke="#0b0d11" stroke-width=".8"/>
    <path d="M${X(x) + 1} ${Y(y + d) - h}V${Y(y) - h + 1}H${X(x + w) - 1}" fill="none" stroke="#fff" stroke-opacity=".2"/>${extra}` });
  const tags = [];
  // cots: a frame, a mattress top, a blanket over a sleeper, the head on a pillow
  const cot = (x, y, head, b, look) => {
    const w = 80, d = 46, h = 12, hx = head === 'left' ? x + 9 : x + w - 9;
    const T = Y(y) - h;
    let e = `<rect x="${head === 'left' ? X(x + 4) : X(x + w - 22)}" y="${T + 4}" width="18" height="${d * K - 8}" rx="4" fill="#e9eef2"/>`;
    if (look) {
      e += `<rect x="${head === 'left' ? X(x + 22) : X(x + 4)}" y="${T + 2}" width="54" height="${d * K - 2}" rx="4" fill="${BLANKETS[b]}"/><rect x="${head === 'left' ? X(x + 22) : X(x + 4)}" y="${Y(y + d) - h - 3}" width="54" height="7" fill="${BLANKETS[b]}" opacity=".85"/>
        <path d="M${head === 'left' ? X(x + 26) : X(x + 8)} ${T + d * K / 2}q24 -9 46 0" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      const cy = T + d * K / 2 - 2;
      if (look.hat) e += `<ellipse cx="${X(hx)}" cy="${cy}" rx="14" ry="9" fill="${look.hat}" stroke="#6e5530"/><path d="M${X(hx) - 6} ${cy}l6 -7 6 7" fill="#d8b47a" stroke="#6e5530" stroke-width=".8"/>`;
      else e += `<ellipse cx="${X(hx)}" cy="${cy + 1}" rx="8" ry="7" fill="${look.skin}"/><path d="M${X(hx) - 8} ${cy}a8 7 0 0 1 16 0" fill="${look.bald ? look.skin : look.hair}"/>${look.curls ? `<circle cx="${X(hx) - 5}" cy="${cy - 4}" r="3.5" fill="${look.hair}"/><circle cx="${X(hx) + 4}" cy="${cy - 5}" r="3.5" fill="${look.hair}"/>` : ''}`;
    } else e += `<rect x="${head === 'left' ? X(x + w - 28) : X(x + 6)}" y="${T + 3}" width="22" height="${d * K - 6}" rx="2" fill="${BLANKETS[b]}"/><path d="M${head === 'left' ? X(x + w - 28) : X(x + 6)} ${T + 8}h22" stroke="#000" stroke-opacity=".3"/>`;
    box(x, y, w, d, h, '#aeb9c4', '#2f3642', e);
    tags.push(look ? { x: (X(x + w / 2) / W) * 100, y: ((Y(y + d) + 12) / H) * 100, i: LOOKS.indexOf(look) } : { x: (X(x + w / 2) / W) * 100, y: ((Y(y + d) + 12) / H) * 100, free: true });
  };
  const L = LOOKS;
  cot(26, 30, 'left', 0, L[0]); cot(134, 30, 'right', 1, L[1]); cot(26, 168, 'left', 2, L[2]); cot(134, 168, 'right', 3, L[3]);
  cot(266, 30, 'left', 4, L[4]); cot(374, 30, 'right', 5, L[5]); cot(266, 168, 'left', 6, L[6]); cot(374, 168, 'right', 7, null);
  // lockers stand tall between the cots
  for (const [x, y, c] of [[22, 100, '#45515f'], [192, 100, '#4b4a5e'], [262, 100, '#3e5560'], [432, 100, '#45515f']]) box(x, y, 26, 26, 54, '#56626f', c, `<path d="M${X(x + 13)} ${Y(y + 26) - 52}v50" stroke="#0b0d11"/><path d="M${X(x + 3)} ${Y(y + 26) - 46}h8M${X(x + 15)} ${Y(y + 26) - 46}h8M${X(x + 3)} ${Y(y + 26) - 42}h8M${X(x + 15)} ${Y(y + 26) - 42}h8" stroke="#2a313b"/>`);
  // the work board: a cork board on its stand, the table with the map and the terminal, chairs, a cabinet
  // the cork board on its easel in the front corner, facing us: notes, photos, red string
  { const ex = 150, ey = 462, bw = 74, bh = 48, lift = 30;
    items.push({ z: ey, svg: `<path d="M${X(ex + 8)} ${Y(ey)}l6 -${lift + 6}M${X(ex + bw - 8)} ${Y(ey)}l-6 -${lift + 6}" stroke="#3a2c1e" stroke-width="3"/><rect x="${X(ex)}" y="${Y(ey) - lift - bh}" width="${bw}" height="${bh}" fill="url(#${id}-cork)" stroke="#3a2814" stroke-width="3"/>
    ${[[5, 6, '#e8e2d0', -4], [24, 4, '#2a3038', 3], [46, 8, '#e8e2d0', 2], [12, 26, '#f2d541', -3], [36, 28, '#e8e2d0', 4], [56, 24, '#2a3038', -2]].map(([x, y, c, r]) => `<rect x="${X(ex + x)}" y="${Y(ey) - lift - bh + y}" width="12" height="10" fill="${c}" transform="rotate(${r} ${X(ex + x + 6)} ${Y(ey) - lift - bh + y + 5})"/>`).join('')}
    <polyline points="${X(ex + 10)},${Y(ey) - lift - bh + 10} ${X(ex + 30)},${Y(ey) - lift - bh + 8} ${X(ex + 52)},${Y(ey) - lift - bh + 12} ${X(ex + 42)},${Y(ey) - lift - bh + 32} ${X(ex + 18)},${Y(ey) - lift - bh + 30}" fill="none" stroke="#ff3d5f" stroke-width="1.2"/>` }); }
  box(76, 300, 132, 80, 26, '#4a3a28', '#3a2c1e', `<rect x="${X(88)}" y="${Y(306) - 26}" width="64" height="${36 * K}" fill="#16222a"/><path d="M${X(92)} ${Y(316) - 26}l18 4 12 -3 24 7" stroke="#3de8d8" stroke-opacity=".7" fill="none"/>
    <rect x="${X(162)}" y="${Y(320) - 50}" width="34" height="24" fill="#0d1116" stroke="#0b0d11"/><rect x="${X(165)}" y="${Y(320) - 47}" width="28" height="17" fill="#3de8d8" opacity=".9"/><rect x="${X(150)}" y="${Y(320) - 64}" width="60" height="50" fill="url(#${id}-cyan)" filter="url(#${id}-glow)"/>`);
  for (const [x, y] of [[96, 392], [150, 392], [216, 336]]) box(x - 10, y - 10, 20, 20, 16, '#3a4352', '#262c36');
  box(28, 420, 40, 30, 40, '#4a5160', '#3a4150', `<path d="M${X(30)} ${Y(450) - 26}h36M${X(30)} ${Y(450) - 13}h36" stroke="#0b0d11"/>`);
  // the free 2×2: crates, a tarp, the outline to build in
  box(400, 396, 34, 30, 28, '#6b5a2a', '#5a4a2a', `<path d="M${X(400)} ${Y(426) - 28}l34 28M${X(434)} ${Y(426) - 28}l-34 28" stroke="#3a2f14"/>`);
  box(424, 366, 30, 26, 26, '#7a6838', '#6b5a2a');
  items.sort((a, b) => a.z - b.z);
  // the inner walls, cut low: a stub with a hatched cut top
  const cut = (x, y, w, d) => `<rect x="${X(x)}" y="${Y(y + d) - 16}" width="${w}" height="16" fill="#232a36"/><rect x="${X(x)}" y="${Y(y) - 16}" width="${w}" height="${Math.max(3, d * K)}" fill="#5a6476"/>
    <rect x="${X(x)}" y="${Y(y) - 16}" width="${w}" height="${Math.max(3, d * K)}" fill="url(#${id}-paper)" opacity=".25"/>`;
  s += `<polygon points="${X(256)},${Y(256)} ${X(464)},${Y(256)} ${X(464)},${Y(464)} ${X(256)},${Y(464)}" fill="none" stroke="#3de8d8" stroke-opacity=".7" stroke-width="2" stroke-dasharray="10 7"/>
    <ellipse cx="${X(360)}" cy="${Y(345)}" rx="24" ry="${24 * K}" fill="none" stroke="#3de8d8" stroke-width="2"/><path d="M${X(360)} ${Y(345) - 9}v18M${X(348)} ${Y(345)}h24" stroke="#3de8d8" stroke-width="3"/>`;
  const walls = [[234, 0, 12, 234], [0, 234, 100, 12], [140, 234, 100, 12], [246, 234, 84, 12], [380, 234, 100, 12], [234, 246, 12, 40], [234, 340, 12, 140], [0, 0, 14, 480], [466, 0, 14, 480]];
  // draw walls and items by depth so stubs sit in front of what is behind them
  const all = [...items, ...walls.map(([x, y, w, d]) => ({ z: y + d + 0.5, svg: cut(x, y, w, d) }))].sort((a, b) => a.z - b.z);
  s += all.map((a) => a.svg).join('');
  // the front wall, cut to a stub, and its lit doorway
  s += `<rect x="${X(0)}" y="${Y(480) - 16}" width="480" height="16" fill="#1b2029"/><rect x="${X(0)}" y="${Y(480) - 20}" width="480" height="5" fill="#5a6476"/>
    <rect x="${X(200)}" y="${Y(480) - 20}" width="80" height="20" fill="#0c0e13"/><rect x="${X(200)}" y="${Y(480) - 4}" width="80" height="4" fill="#f2d541" opacity=".85"/>`;
  // pendant lamps: a cord from the cut ceiling, a bulb, a warm pool on the floor
  s += [[120, 120], [360, 120], [140, 350]].map(([a, b]) => `<path d="M${X(a)} ${Y(b) - 110}V${Y(b) - 70}" stroke="#0b0d11" stroke-width="1.2"/><path d="M${X(a) - 10} ${Y(b) - 70}h20l-5 -8h-10z" fill="#2f3642"/><circle cx="${X(a)}" cy="${Y(b) - 66}" r="4" fill="#fff4d6"/><circle cx="${X(a)}" cy="${Y(b) - 66}" r="14" fill="#ffd38a" opacity=".45" filter="url(#${id}-glow)"/>
    <ellipse cx="${X(a)}" cy="${Y(b)}" rx="120" ry="${120 * K}" fill="url(#${id}-gold)" style="mix-blend-mode:screen"/>`).join('');
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, tags, free: { x: (X(360) / W) * 100, y: ((Y(345) + 26) / H) * 100 } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// A3 · the cross-section, from the front
// ------------------------------------------------------------------------------------------------------------------------------
export function sectionArt(id = 'ra3') {
  const W = 1000, H = 660, L = 40, R = 960, MID = 500, TOP = 60, FLOOR1 = 320, SLAB = 22, FLOOR2 = FLOOR1 + SLAB + 260, ROOMW = 460;
  let s = defs(id, `<linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090c18"/><stop offset="1" stop-color="#241632"/></linearGradient>
    <pattern id="${id}-wpA" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#243039"/><rect width="11" height="22" fill="#27343e"/><circle cx="5.5" cy="11" r="1.2" fill="#33434e"/></pattern>
    <pattern id="${id}-wpB" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#2c2620"/><path d="M0 13h26" stroke="#352d25" stroke-width="2"/></pattern>
    <pattern id="${id}-conc" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#1a1c21"/><path d="M4 9l6 4M22 30l7-3M30 8l3 5" stroke="#23262d" stroke-width="1"/></pattern>
    <pattern id="${id}-rain" width="30" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><path d="M6 0v14M20 26v18M12 44v10" stroke="#9fb3d6" stroke-opacity=".18" stroke-width="1"/></pattern>
    <linearGradient id="${id}-shadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
    <linearGradient id="${id}-shadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`);
  // outside: a wet night, rain, the next blocks dark behind
  s += `<rect width="${W}" height="${H}" fill="url(#${id}-sky)"/>
    ${[[0, 120, 60], [70, 60, 40], [900, 90, 70], [960, 40, 50]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="#0d1018"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${x + 6 + (i % 3) * 14}" y="${y + 14 + Math.floor(i / 3) * 22}" width="6" height="8" fill="#f2d58a" opacity="${[.35, .08, .2, .5][i % 4]}"/>`).join('')}`).join('')}
    <rect width="${W}" height="${H}" fill="url(#${id}-rain)"/>`;
  // the building: concrete shell, a roof parapet, the street below
  s += `<rect x="${L - 22}" y="${TOP - 26}" width="${R - L + 44}" height="${FLOOR2 - TOP + 60}" fill="url(#${id}-conc)"/><rect x="${L - 22}" y="${TOP - 26}" width="${R - L + 44}" height="4" fill="#4a5466"/>
    <rect x="${L - 22}" y="${FLOOR2 + 12}" width="${R - L + 44}" height="${H - FLOOR2}" fill="#101217"/><rect x="0" y="${FLOOR2 + 34}" width="${W}" height="${H}" fill="#0c0e12"/>
    <rect x="0" y="${FLOOR2 + 34}" width="${W}" height="2" fill="#3a4252"/>
    <rect x="120" y="${FLOOR2 + 40}" width="6" height="30" fill="#ff5fae" opacity=".25" filter="url(#${id}-glow)"/><rect x="820" y="${FLOOR2 + 40}" width="6" height="26" fill="#3de8d8" opacity=".25" filter="url(#${id}-glow)"/>`;
  // a vertical sign down the outside of the block, an air-con box, a pipe
  s += `<rect x="${R + 26}" y="120" width="22" height="150" fill="#1a0f18" stroke="#ff5fae" stroke-width="2"/>${[140, 172, 204, 236].map((y) => `<rect x="${R + 31}" y="${y}" width="12" height="18" fill="#ff8fc6"/>`).join('')}<rect x="${R + 20}" y="114" width="34" height="162" fill="#ff5fae" opacity=".35" filter="url(#${id}-glow)"/>
    <rect x="${L - 54}" y="200" width="30" height="24" fill="#4a5160" stroke="#0b0d11"/><circle cx="${L - 39}" cy="212" r="8" fill="#2a303b" stroke="#8b9aab"/>
    <rect x="${L - 14}" y="${TOP}" width="6" height="${FLOOR2 - TOP}" fill="#3a4150"/>`;
  const tags = [];
  const room = (x, y, w, h, paper) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paper}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}-shadeL)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}-shadeV)"/>
    <rect x="${x}" y="${y + h - 12}" width="${w}" height="12" fill="#3a2c22"/><rect x="${x}" y="${y + h - 12}" width="${w}" height="2" fill="#6a5440"/>`;
  const windowS = (x, y, neon) => `<rect x="${x}" y="${y}" width="96" height="70" fill="url(#${id}-sky)" stroke="#0b0d11" stroke-width="4"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${x + 8 + (i % 4) * 22}" y="${y + 10 + Math.floor(i / 4) * 18}" width="7" height="9" fill="#f2d58a" opacity="${[.45, .1, .3, .6][i % 4]}"/>`).join('')}
    <rect x="${x}" y="${y}" width="96" height="70" fill="url(#${id}-rain)"/><rect x="${x + 60}" y="${y + 6}" width="28" height="14" rx="2" fill="${neon}"/><rect x="${x + 60}" y="${y + 6}" width="28" height="14" rx="2" fill="${neon}" filter="url(#${id}-glow)"/>
    <path d="M${x + 48} ${y}v70M${x} ${y + 35}h96" stroke="#0b0d11" stroke-width="3"/><rect x="${x - 6}" y="${y + 70}" width="108" height="6" fill="#4a5160"/>`;
  const bulb = (x, y, top, warm = true) => `<path d="M${x} ${top}V${y}" stroke="#0b0d11" stroke-width="1.5"/><path d="M${x - 12} ${y}h24l-6 -9h-12z" fill="#2f3642"/><circle cx="${x}" cy="${y + 4}" r="5" fill="${warm ? '#fff4d6' : '#9aa3a8'}"/>
    ${warm ? `<circle cx="${x}" cy="${y + 4}" r="18" fill="#ffd38a" opacity=".5" filter="url(#${id}-glow)"/><polygon points="${x - 12},${y + 4} ${x + 12},${y + 4} ${x + 150},${y + 230} ${x - 150},${y + 230}" fill="url(#${id}-cone)"/>` : ''}`;
  /** A bunk bed: two berths, a ladder; each berth a sleeper (look), or a free place. */
  const bunk = (x, floorY, looks, blankets, idx, ladderRight) => {
    const w = 180, berth = [floorY - 112, floorY - 44];
    let e = `<rect x="${x}" y="${floorY - 150}" width="8" height="150" fill="#3a4352"/><rect x="${x + w - 8}" y="${floorY - 150}" width="8" height="150" fill="#3a4352"/><rect x="${x + 1}" y="${floorY - 150}" width="2" height="150" fill="#8798b4" opacity=".5"/>`;
    berth.forEach((by, k) => {
      const look = looks[k];
      e += `<rect x="${x + 4}" y="${by + 22}" width="${w - 8}" height="10" fill="#2f3642"/><rect x="${x + 8}" y="${by + 12}" width="${w - 16}" height="12" rx="3" fill="#aeb9c4"/>
        <rect x="${x + 12}" y="${by + 2}" width="34" height="14" rx="6" fill="#e9eef2"/>`;
      if (look) {
        e += `<path d="M${x + 44} ${by + 16}C${x + 60} ${by - 2} ${x + 100} ${by + 2} ${x + 120} ${by + 6}S${x + w - 14} ${by + 8} ${x + w - 10} ${by + 16}V${by + 26}H${x + 40}z" fill="${blankets[k]}" stroke="#000" stroke-opacity=".3"/>
          <path d="M${x + 56} ${by + 9}C${x + 80} ${by + 1} ${x + 110} ${by + 4} ${x + 140} ${by + 9}" stroke="#fff" stroke-opacity=".2" stroke-width="3" fill="none"/>`;
        const hx = x + 34, hy = by + 6;
        if (look.hat) e += `<circle cx="${hx}" cy="${hy + 2}" r="9" fill="${look.skin}"/><path d="M${hx - 20} ${hy + 2}L${hx - 2} ${hy - 14}L${hx + 18} ${hy + 2}z" fill="${look.hat}" stroke="#6e5530"/>`;
        else e += `<circle cx="${hx}" cy="${hy + 2}" r="10" fill="${look.skin}"/><path d="M${hx - 10} ${hy + 1}a10 10 0 0 1 20 0q-4 -3 -10 -2t-10 2z" fill="${look.bald ? look.skin : look.hair}"/>${look.curls ? `<circle cx="${hx - 7}" cy="${hy - 3}" r="5" fill="${look.hair}"/><circle cx="${hx + 2}" cy="${hy - 6}" r="5" fill="${look.hair}"/><circle cx="${hx + 9}" cy="${hy - 1}" r="4" fill="${look.hair}"/>` : ''}
          <circle cx="${hx + 4}" cy="${hy + 3}" r="1.3" fill="#1a1412"/>`;
      } else e += `<rect x="${x + w - 64}" y="${by + 4}" width="52" height="12" rx="2" fill="${blankets[k]}"/><rect x="${x + w - 64}" y="${by + 4}" width="52" height="3" fill="#fff" opacity=".2"/>`;
      tags.push(look ? { x: ((x + w / 2) / W) * 100, y: ((by + 46) / H) * 100, i: idx[k] } : { x: ((x + w / 2) / W) * 100, y: ((by + 46) / H) * 100, free: true });
    });
    const lx = ladderRight ? x + w - 30 : x + 14;
    e += `<path d="M${lx} ${floorY - 150}V${floorY}M${lx + 16} ${floorY - 150}V${floorY}" stroke="#5d6b7a" stroke-width="2"/>${[30, 60, 90, 120].map((d) => `<path d="M${lx} ${floorY - d}h16" stroke="#5d6b7a" stroke-width="2"/>`).join('')}`;
    // shoes and a bag under the bunk
    e += `<rect x="${x + 70}" y="${floorY - 22}" width="34" height="18" rx="6" fill="#3b302a"/><path d="M${x + 116} ${floorY - 4}h14v-6h-8zM${x + 132} ${floorY - 4}h14v-6h-8z" fill="#e9eef2"/>`;
    return e;
  };
  // ---- top floor: Dorm 1 | Dorm 2
  const y1 = TOP, h1 = FLOOR1 - TOP;
  s += room(L, y1, ROOMW, h1, `url(#${id}-wpA)`) + room(MID, y1, ROOMW, h1, `url(#${id}-wpA)`);
  s += windowS(L + 182, y1 + 30, '#ff5fae') + windowS(MID + 182, y1 + 30, '#3de8d8');
  s += `<polygon points="${L + 182},${y1 + 100} ${L + 278},${y1 + 100} ${L + 330},${FLOOR1} ${L + 130},${FLOOR1}" fill="url(#${id}-spillP)"/><polygon points="${MID + 182},${y1 + 100} ${MID + 278},${y1 + 100} ${MID + 330},${FLOOR1} ${MID + 130},${FLOOR1}" fill="url(#${id}-spillC)"/>`;
  s += bunk(L + 12, FLOOR1 - 12, [LOOKS[0], LOOKS[2]], [BLANKETS[0], BLANKETS[2]], [0, 2], true) + bunk(L + 268, FLOOR1 - 12, [LOOKS[1], LOOKS[3]], [BLANKETS[1], BLANKETS[3]], [1, 3], false);
  s += bunk(MID + 12, FLOOR1 - 12, [LOOKS[4], LOOKS[6]], [BLANKETS[4], BLANKETS[6]], [4, 6], true) + bunk(MID + 268, FLOOR1 - 12, [null, LOOKS[5]], [BLANKETS[7], BLANKETS[5]], [null, 5], false);
  // a washing line of shirts across Dorm 2, a poster in Dorm 1
  s += `<path d="M${MID + 20} ${y1 + 22}Q${MID + 230} ${y1 + 40} ${MID + 440} ${y1 + 22}" stroke="#8b9aab" stroke-width="1" fill="none"/>${[[MID + 60, '#c94a5a'], [MID + 110, '#e8e2d0'], [MID + 330, '#3a6a8a'], [MID + 390, '#f2d541']].map(([x, c]) => `<path d="M${x} ${y1 + 28}h22l4 8-6 2v18h-18v-18l-6-2z" fill="${c}" opacity=".9"/>`).join('')}
    <rect x="${L + 30}" y="${y1 + 24}" width="40" height="56" fill="#7a3148"/><rect x="${L + 34}" y="${y1 + 28}" width="32" height="22" fill="#f2d541" opacity=".85"/><path d="M${L + 36} ${y1 + 60}h28M${L + 36} ${y1 + 68}h20" stroke="#e8e2d0" stroke-width="2"/>`;
  s += bulb(L + 230, y1 + 120, y1) + bulb(MID + 230, y1 + 120, y1);
  // ---- the slab between floors
  s += `<rect x="${L}" y="${FLOOR1}" width="${R - L}" height="${SLAB}" fill="#3a4150"/><rect x="${L}" y="${FLOOR1}" width="${R - L}" height="3" fill="#8798b4" opacity=".55"/><path d="M${L} ${FLOOR1 + 14}H${R}" stroke="#2a303b" stroke-width="2"/>`;
  // ---- bottom floor: the Work board | free
  const y2 = FLOOR1 + SLAB, h2 = FLOOR2 - y2;
  s += room(L, y2, ROOMW, h2, `url(#${id}-wpB)`) + `<rect x="${MID}" y="${y2}" width="${ROOMW}" height="${h2}" fill="url(#${id}-conc)"/><rect x="${MID}" y="${y2}" width="${ROOMW}" height="${h2}" fill="url(#${id}-shadeV)"/><rect x="${MID}" y="${FLOOR2 - 10}" width="${ROOMW}" height="10" fill="#22252b"/>`;
  // the work board: cork, notes, photos, red string; the desk, the terminal, a lamp, a chair, a cabinet
  s += `<rect x="${L + 36}" y="${y2 + 28}" width="250" height="130" fill="url(#${id}-cork)" stroke="#3a2814" stroke-width="5"/>
    ${[[56, 44, 30, 22, '#e8e2d0', -4], [100, 60, 26, 34, '#2a3038', 3], [146, 40, 34, 24, '#e8e2d0', 2], [196, 70, 30, 20, '#f2d541', -3], [238, 46, 30, 40, '#2a3038', 4], [70, 104, 36, 26, '#e8e2d0', 3], [150, 110, 30, 30, '#e8e2d0', -5], [212, 116, 40, 22, '#c9d2da', 2]].map(([x, y, w, h, c, r]) => `<rect x="${L + x}" y="${y2 + y}" width="${w}" height="${h}" fill="${c}" transform="rotate(${r} ${L + x + w / 2} ${y2 + y + h / 2})"/>`).join('')}
    <polyline points="${L + 70},${y2 + 50} ${L + 112},${y2 + 66} ${L + 162},${y2 + 46} ${L + 210},${y2 + 78} ${L + 252},${y2 + 54} ${L + 230},${y2 + 122} ${L + 166},${y2 + 118} ${L + 88},${y2 + 112}" fill="none" stroke="#ff3d5f" stroke-width="1.6"/>
    ${[[70, 50], [112, 66], [162, 46], [210, 78], [252, 54], [230, 122], [166, 118], [88, 112]].map(([x, y]) => `<circle cx="${L + x}" cy="${y2 + y}" r="3" fill="#ff3d5f"/>`).join('')}
    <rect x="${L + 40}" y="${FLOOR2 - 82}" width="230" height="10" fill="#5a4630"/><rect x="${L + 40}" y="${FLOOR2 - 82}" width="230" height="3" fill="#8a6e4a"/><rect x="${L + 50}" y="${FLOOR2 - 72}" width="8" height="60" fill="#3a2c1e"/><rect x="${L + 252}" y="${FLOOR2 - 72}" width="8" height="60" fill="#3a2c1e"/>
    <rect x="${L + 150}" y="${FLOOR2 - 132}" width="74" height="50" fill="#0d1116" stroke="#2a303b" stroke-width="3"/><rect x="${L + 155}" y="${FLOOR2 - 127}" width="64" height="40" fill="#0f2a2a"/><path d="M${L + 160} ${FLOOR2 - 118}h30M${L + 160} ${FLOOR2 - 110}h46M${L + 160} ${FLOOR2 - 102}h22" stroke="#3de8d8" stroke-width="2.5"/>
    <rect x="${L + 120}" y="${FLOOR2 - 160}" width="140" height="110" fill="url(#${id}-cyan)" filter="url(#${id}-glow)"/>
    <path d="M${L + 84} ${FLOOR2 - 82}l10 -40 20 -8" stroke="#3a4352" stroke-width="3" fill="none"/><path d="M${L + 108} ${FLOOR2 - 136}l18 4-6 12-18 -4z" fill="#2f3642"/><circle cx="${L + 116}" cy="${FLOOR2 - 122}" r="16" fill="#ffd38a" opacity=".5" filter="url(#${id}-glow)"/>
    <polygon points="${L + 110},${FLOOR2 - 124} ${L + 124},${FLOOR2 - 118} ${L + 150},${FLOOR2 - 82} ${L + 70},${FLOOR2 - 82}" fill="url(#${id}-cone)"/>
    <rect x="${L + 300}" y="${FLOOR2 - 70}" width="50" height="8" fill="#2f3642"/><rect x="${L + 322}" y="${FLOOR2 - 62}" width="6" height="40" fill="#2f3642"/><rect x="${L + 300}" y="${FLOOR2 - 120}" width="8" height="58" fill="#2f3642"/>
    <rect x="${L + 380}" y="${FLOOR2 - 140}" width="60" height="128" fill="#3a4150" stroke="#0b0d11"/><path d="M${L + 384} ${FLOOR2 - 98}h52M${L + 384} ${FLOOR2 - 56}h52" stroke="#0b0d11" stroke-width="2"/>${[120, 78, 36].map((d) => `<rect x="${L + 404}" y="${FLOOR2 - d}" width="12" height="4" fill="#c9d2da"/>`).join('')}`;
  s += bulb(L + 330, y2 + 40, y2);
  // free: a bare bulb, crates, a hanging plastic sheet, the outline to build in
  s += bulb(MID + 230, y2 + 60, y2, false) + `<circle cx="${MID + 230}" cy="${y2 + 64}" r="40" fill="#9aa3a8" opacity=".06"/>
    <rect x="${MID + 330}" y="${FLOOR2 - 66}" width="60" height="56" fill="#5a4a2a" stroke="#0b0d11"/><path d="M${MID + 330} ${FLOOR2 - 66}l60 56M${MID + 390} ${FLOOR2 - 66}l-60 56" stroke="#3a2f14" stroke-width="2"/><rect x="${MID + 352}" y="${FLOOR2 - 110}" width="50" height="44" fill="#6b5a2a" stroke="#0b0d11"/>
    <path d="M${MID + 40} ${y2 + 10}h70l-6 200q-30 10 -60 0z" fill="#9fb3d6" opacity=".1" stroke="#9fb3d6" stroke-opacity=".2"/>
    <rect x="${MID + 20}" y="${y2 + 20}" width="${ROOMW - 40}" height="${h2 - 40}" fill="none" stroke="#3de8d8" stroke-opacity=".7" stroke-width="2.5" stroke-dasharray="12 8"/>
    <circle cx="${MID + 230}" cy="${y2 + 130}" r="30" fill="#3de8d8" opacity=".08"/><circle cx="${MID + 230}" cy="${y2 + 130}" r="26" fill="none" stroke="#3de8d8" stroke-width="2.5"/><path d="M${MID + 230} ${y2 + 116}v28M${MID + 216} ${y2 + 130}h28" stroke="#3de8d8" stroke-width="3.5"/>`;
  // the walls between rooms, and the outer walls, cut
  s += `<rect x="${MID - 6}" y="${TOP}" width="12" height="${FLOOR2 - TOP}" fill="#3a4150"/><rect x="${MID - 6}" y="${TOP}" width="3" height="${FLOOR2 - TOP}" fill="#8798b4" opacity=".5"/>
    <rect x="${L - 8}" y="${TOP - 8}" width="8" height="${FLOOR2 - TOP + 8}" fill="#3a4150"/><rect x="${R}" y="${TOP - 8}" width="8" height="${FLOOR2 - TOP + 8}" fill="#3a4150"/><rect x="${L - 8}" y="${TOP - 8}" width="${R - L + 16}" height="8" fill="#3a4150"/>
    <rect x="${L}" y="${FLOOR2}" width="${R - L}" height="12" fill="#3a4150"/><rect x="${L}" y="${FLOOR2}" width="${R - L}" height="2" fill="#8798b4" opacity=".55"/>`;
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, tags, free: { x: ((MID + 230) / W) * 100, y: ((y2 + 182) / H) * 100 } };
}
