// Deterministic machine portraits on the same grid as crew portraits.
const LIGHTS = ['#3de8d8', '#ff3d5f', '#f2b544', '#9b8cff'];
const NAVY = '#1b2340';
const SHELLS = [['matte black', '#2b2e35'], ['gunmetal', '#4b5361'], ['corp white', '#c4c9d1'], ['lacquer red', '#5e1d22']];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
let uid = 0;
// Decals: a unit number, and a stencilled word (Hong Kong signage: security, patrol, heavy).
const WORDS = { drone: ['保安', '巡邏', '警戒'], gunDrone: ['重裝', '火力', '防衛'], houndDrone: ['巡', '追', '守'], policeDrone: ['警察', '巡邏', '監察'] };

function paletteOf(id, kind, opts) {
  const h = hash(`${id}|${kind}`);
  const light = opts.light ?? LIGHTS[h % 4];
  const [shellName, shell] = opts.shell ? SHELLS.find((s) => s[0] === opts.shell) : SHELLS[(h >>> 3) % SHELLS.length];
  return { h, light, shellName, shell, shade: mix(shell, NAVY, 0.42), mid: mix(shell, NAVY, 0.2), lit: mix(shell, light, 0.38), dark: mix(shell, '#05070a', 0.55), glass: '#07090c', unit: String(100 + (h >>> 7) % 900).padStart(3, '0'), word: WORDS[kind][(h >>> 11) % 3] };
}
// The finish (2026-12-15, owner: the machines "seem more blocky" than the riot officer and the patrol): every machine is lit the way a
// person is (ART.md "Lighting recipe"), as one layer over its drawing, masked to it: the left in navy shadow, a rim of the city light
// down the right, a soft sheen from the top right. The drawing itself is unchanged. The shadow multiplies and the light is soft light,
// so blacks stay black (owner, 2026-12-15: a plain overlay greyed them).
const lightPass = (c, id, inner) => `<defs>
    <filter id="${id}solid" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
    <mask id="${id}body" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><g filter="url(#${id}solid)">${inner}</g></mask>
    <linearGradient id="${id}shade" x1="0" x2="1"><stop offset="0" stop-color="#5a6a9a" stop-opacity=".8"/><stop offset=".55" stop-color="${NAVY}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}rim" x1="0" x2="1"><stop offset=".68" stop-color="${c.light}" stop-opacity="0"/><stop offset="1" stop-color="${c.light}" stop-opacity=".75"/></linearGradient>
    <radialGradient id="${id}sheen" cx=".62" cy=".18" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>${inner}
  <g mask="url(#${id}body)" class="machine-shade" style="mix-blend-mode:multiply"><rect width="64" height="64" fill="url(#${id}shade)"/></g>
  <g mask="url(#${id}body)" class="machine-light" style="mix-blend-mode:soft-light"><rect width="64" height="64" fill="url(#${id}rim)"/><rect width="64" height="64" fill="url(#${id}sheen)"/></g>`;
const frame = (c, id, inner) => `<svg class="art portrait" viewBox="9 6 46 46" width="SIZE" height="SIZE" aria-hidden="true" focusable="false">
  <defs><linearGradient id="${id}bg" x1="1" x2="0"><stop offset="0" stop-color="${c.light}" stop-opacity="0.28"/><stop offset="0.65" stop-color="${c.light}" stop-opacity="0"/></linearGradient></defs>
  <rect x="0" y="0" width="64" height="64" fill="#0d1016"/><rect x="0" y="0" width="64" height="64" fill="url(#${id}bg)"/>${lightPass(c, id, inner)}</svg>`;
// A light with the people's halo (ui/foeart.js glow): a wide faint stroke under the line itself.
const halo = (d, colour, w) => `<path d="${d}" stroke="${colour}" stroke-width="${w * 3}" fill="none" opacity=".22" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const stencil = (x, y, text, size, fill, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif" font-weight="700" fill="${fill}" text-anchor="${anchor}">${text}</text>`;

function android(c, id) {
  const steel = mix(c.shell, '#a8bbc6', .52);
  const edge = mix(steel, '#edf4f6', .56);
  const plate = `url(#${id}plate)`;
  const housing = '#17212d';
  const bolt = (x, y) => `<circle cx="${x}" cy="${y}" r=".66" fill="${housing}"/>
    <path d="M${x-.26} ${y+.2}l.52-.4" stroke="${steel}" stroke-width=".3"/>`;
  const shoulder = `<path d="M10.7 48Q11 41 16.5 39.1L21.4 37.8 24.4 40.2 23.1 46.2 19.8 48.8 12.5 49.7Z" fill="${plate}"/>
    <path d="M12.2 44Q13.1 41.2 17.2 40L21.4 38.8" fill="none" stroke="${edge}" stroke-width=".45" opacity=".75"/>
    <path d="M12 47.7 19.7 46 22.4 43.6 21.8 46.2 19.5 48.3 12.9 49.1Z" fill="${c.shade}" opacity=".68"/>
    <path d="M21.7 39.5 23 40.6 21.9 44.8 19.4 46.7 14.3 47.7" fill="none" stroke="${housing}" stroke-width="1.05" stroke-linejoin="round"/>
    <path d="M22.6 41.2 21.7 44.5 19.2 46.3 16.6 46.8" fill="none" stroke="#6ee7e0" stroke-width=".63" stroke-linecap="round" stroke-linejoin="round"/>
    ${bolt(20.4, 43.5)}`;
  return `
  <defs>
    <linearGradient id="${id}plate" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop stop-color="${c.shell}"/><stop offset=".8" stop-color="${steel}"/><stop offset="1" stop-color="${edge}"/>
    </linearGradient>
    <linearGradient id="${id}crown" x1="0%" y1="10%" x2="100%" y2="72%">
      <stop stop-color="${c.shade}"/><stop offset=".33" stop-color="${steel}"/>
      <stop offset=".62" stop-color="${edge}"/><stop offset=".83" stop-color="${steel}"/>
      <stop offset="1" stop-color="${mix(steel, c.light, .19)}"/>
    </linearGradient>
  </defs>
  <g class="android-portrait">
    <path d="M9 55Q10 44 17 40L26 36H38L47 40Q54 44 55 55V64H9Z" fill="${housing}"/>
    <path d="M21 44Q24.5 42 26 37H38Q39.5 42 43 44L40.8 49.3 39 54H25L23.2 49.3Z" fill="${plate}"/>
    <path d="M24.8 44.7Q32 47.8 39.2 44.7L37.8 52H26.2Z" fill="${c.shade}"/>
    <path d="M27.5 47.2H36.5" stroke="${steel}" stroke-width=".44"/>
    ${stencil(32, 50.7, '保安', 2.6, '#cbd9e1')}
    ${shoulder}<g transform="translate(64 0) scale(-1 1)">${shoulder}</g>
    <path d="M24.5 43.8 27 42.4H29.1 M39.5 43.8 37 42.4H34.9" fill="none" stroke="${housing}" stroke-width="1" stroke-linecap="round"/>
    <path d="M25.2 43.5 27 42.5H28.6 M38.8 43.5 37 42.5H35.4" fill="none" stroke="#ff75ad" stroke-width=".53" stroke-linecap="round"/>
    <path d="M26.4 29.6H37.6L38 35.8 40 38.7Q32 43 24 38.7L26 35.8Z" fill="${housing}"/>
    <path d="M27.9 30.8H29L29.8 36.8 27.5 38.4 26.2 37.9 28.1 35.8Z M36.1 30.8H35L34.2 36.8 36.5 38.4 37.8 37.9 35.9 35.8Z" fill="${steel}"/>
    <path d="M29.5 38.6Q32 39.4 34.5 38.6" stroke="${edge}" stroke-width=".48" fill="none"/>

    <path d="M37.15 15.6V13.35L37.45 13.05H38.75L39.05 13.35V15.6Z" fill="${steel}"/>
    <path d="M38.1 13.5V8.8" stroke="${edge}" stroke-width=".75" stroke-linecap="round"/>
    <circle cx="38.1" cy="8.8" r=".55" fill="#ff75ad"/>
    <path d="M21.8 23Q21.7 18.2 24.6 14.8Q27.4 11.8 32 11.8Q36.6 11.8 39.4 14.8Q42.3 18.2 42.2 23L40.8 29.5 38.2 33.3 36.1 34.8H27.9L25.8 33.3 23.2 29.5Z" fill="url(#${id}crown)"/>
    <path d="M22.1 22.2Q32 24.6 41.9 22.2L40.9 26.3 38.5 27.5Q32 29 25.5 27.5L23.1 26.3Z" fill="#101824"/>
    <path d="M23.3 23.5Q32 25.4 40.7 23.5" fill="none" stroke="#778e9f" stroke-width=".48"/>
    <path d="M24.6 25.2Q32 27 39.4 25.2" fill="none" stroke="#38e9dc" stroke-width="2.1" stroke-linecap="round" opacity=".22"/>
    <path d="M24.6 25.2Q32 27 39.4 25.2" fill="none" stroke="#9afff1" stroke-width="1.15" stroke-linecap="round"/>
    <path d="M23.5 26.9 26.8 28.3 30.1 29H33.9L37.2 28.3 40.5 26.9 39.5 30.2 37.4 33.1 36 34.25H28L26.6 33.1 24.5 30.2Z" fill="#1c2633"/>
    <path d="M24.5 27.65 27.6 29.15 27.35 31.5 28.7 33.65 26.9 33.05 24.9 30.1Z M39.5 27.65 36.4 29.15 36.65 31.5 35.3 33.65 37.1 33.05 39.1 30.1Z" fill="${steel}"/>
    <path d="M24.8 18.6Q26.8 13.9 31.7 13.25M39.2 18.6Q37.2 13.9 32.3 13.25" fill="none" stroke="${edge}" stroke-width=".55" opacity=".7"/>
    <path d="M25.1 19.3Q24.4 20.4 24.3 21.4M38.9 19.3Q39.6 20.4 39.7 21.4" fill="none" stroke="${c.shade}" stroke-width=".35"/>
  </g>`;
}

function gunDrone(c, id) {
  const steel = mix(c.shell, '#a9b4bf', .64);
  const rim = mix(mix(steel, '#e5d8bf', .55), c.light, .12); // the lit edge leans to the city light, as a person's rim does
  const armor = `url(#${id}armor)`;
  const leg = `<path d="M16 27.5 21 28.6 21.5 32.7 17.7 37.6 18.2 42.2 17.1 44 12.6 43.5 13.3 39.5 11.7 36.4 12.8 30.5Z" fill="#526573"/>
    <path d="M20.8 28.8C18.5 27.6 15.6 27.4 13.2 30.4 11.8 32.4 11.6 35.4 13.55 39.1 15 39.6 16.6 38.6 17.5 37.5 19.6 35.4 21.6 33.2 20.8 28.8Z" fill="${armor}"/>
    <path d="M16.1 27.9 20.7 29 19.3 30.1 16.3 29.2 13 32.8V30.7Z" fill="${rim}"/>
    <path d="M13.6 33.6 15.5 31.6 18.7 32.3 16.9 35.3 13.1 36Z" fill="${c.shade}" opacity=".65"/>
    ${halo('M14.1 33.7 15.7 32.1 17.8 32.5', '#e8bb76', .54)}
    <circle cx="16.1" cy="38" r="2.4" fill="#657888"/>
    <circle cx="16.1" cy="38" r="1.55" fill="#263440"/>
    <path d="M14.8 37.6a1.4 1.4 0 0 1 1.6-1" fill="none" stroke="${rim}" stroke-width=".39"/>
    <path d="M13.65 39.95 17.05 40.1 17.8 42.15 16.4 43.6H12.95Z" fill="${steel}"/>
    <path d="M13.2 43h4.5l.9 1.3-1.3.8h-6.2l.5-1.3Z" fill="#778a99"/>
    <path d="M11.6 43.8h5.6" stroke="${rim}" stroke-width=".5"/>`;
  return `
  <defs><linearGradient id="${id}armor" x1="22%" y1="100%" x2="75%" y2="0%">
    <stop stop-color="${c.shade}"/><stop offset=".64" stop-color="${steel}"/><stop offset="1" stop-color="${rim}"/>
  </linearGradient></defs>
  <g class="gun-drone-portrait">
    <ellipse cx="32" cy="44.5" rx="21" ry="2.6" fill="#080d14" opacity=".8"/>
    <g opacity=".73">
      <g transform="translate(14.5 4.4) scale(.78)">${leg}</g>
      <g transform="translate(49.5 4.4) scale(-.78 .78)">${leg}</g>
    </g>
    <path d="M16 29 22 24H42L48 29 45 34 39 36H25L19 34Z" fill="#26303a"/>
    <path d="M20 29 24 27H40L44 29 41 32H23Z" fill="#536575"/>
    <path d="M19.8 30.6 23 32.4 25 34.9M44.2 30.6 41 32.4 39 34.9" fill="none" stroke="#7b919e" stroke-width=".65"/>
    <path d="M25.5 30H38.5L37.5 33.1H26.5Z" fill="#172330"/>
    <path d="M28 30.8v1.4m2.7-1.4v1.4m2.6-1.4v1.4m2.7-1.4v1.4" stroke="${steel}" stroke-width=".64"/>
    ${leg}<g transform="translate(64 0) scale(-1 1)">${leg}</g>
    <path d="M13.5 20.6C15.4 17.6 18.6 16 22 15.2 25.4 14.5 28.6 14.3 32 14.3S38.6 14.5 42 15.2C45.4 16 48.6 17.6 50.5 20.6 50.4 23 49.8 24.6 49 25.9 47.8 27.6 46.6 28.4 45.5 29H18.5C17.4 28.4 16.2 27.6 15 25.9 14.2 24.6 13.6 23 13.5 20.6Z" fill="${armor}"/>
    <path d="M13.5 20Q15.9 17.3 19.7 16.1 24.6 14.35 32 14.35T44.3 16.1Q48.1 17.3 50.5 20L44 20.1Q39.5 17.55 32 17.55T20 20.1Z" fill="${rim}"/>
    <path d="M19.6 21.6 24 19.7H40L44.4 21.6 43 25.7 39.9 27.4H24.1L21 25.7Z" fill="${c.shade}"/>
    <path d="M16 20.8 20 20.7 23.5 18.9M48 20.8 44 20.7 40.5 18.9" fill="none" stroke="${steel}" stroke-width=".58"/>
    <path d="M20.8 22 23.6 20.9H25L23.6 23 24.4 25.8 22.6 25Z M43.2 22 40.4 20.9H39L40.4 23 39.6 25.8 41.4 25Z" fill="#667986"/>
    <path d="M26.5 21.3H37.5L39 22.7 37.8 25.1H26.2L25 22.7Z" fill="#15131d"/>
    ${halo('M27.3 23.2H36.7', '#ff7aaa', 1.28)}
    <path d="M17.3 22.1 19.2 21.3 20.7 24 18.6 24.8Z M46.7 22.1 44.8 21.3 43.3 24 45.4 24.8Z" fill="#e8bb76"/>
    <path d="M23.5 27.8H40.5" stroke="${steel}" stroke-width=".42"/>
    <path d="M15.4 22.6C20 21.2 24 20.4 26 20.2M48.6 22.6C44 21.2 40 20.4 38 20.2" fill="none" stroke="${c.dark}" stroke-width=".4" opacity=".8"/>
    ${[[18.6, 19.6], [45.4, 19.6], [24.8, 18.6], [39.2, 18.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".5" fill="${c.dark}"/><circle cx="${x + .14}" cy="${y - .14}" r=".18" fill="${rim}"/>`).join('')}
    ${stencil(32, 28.2, c.unit, 1.65, '#e3edf1')}
    <g class="gun-drone-cannon">
      <path d="M25 17.7 26.2 13.5 29.2 12H34.8L37.8 13.5 39 17.7 36 19.1H28Z" fill="#475764"/>
      <path d="M25 17.7 27.3 16.4H36.7L39 17.7 36 19.1H28Z" fill="#202e3b"/>
      <path d="M27.1 12.1Q28.6 8.9 32 8.9T36.9 12.1V15.8L35 17.3H29L27.1 15.8Z" fill="${armor}"/>
      <path d="M28.55 10.25Q29.9 8.9 32 8.9T35.45 10.25L34.4 10.9H29.6Z" fill="${rim}"/>
      <path d="M29.2 11.9 30.1 10.9H33.9L34.8 11.9V15.1L33.9 16H30.1L29.2 15.1Z" fill="#202b38"/>
      <circle cx="32" cy="13.45" r="2.22" fill="#8294a0"/>
      <circle cx="32" cy="13.45" r="1.58" fill="#070c14"/>
      <path d="M30.7 13.1a1.4 1.4 0 0 1 1.6-1" fill="none" stroke="#b9c9d0" stroke-width=".38"/>
      ${halo('M27.5 13.6v1.45m9-1.45v1.45', '#ff7aaa', .65)}
    </g>
  </g>`;
}

function hound(c, id, variant = 'patrol') {
  const steel = mix(c.shell, '#a6b2c2', 0.4);
  const edge = mix(steel, c.light, 0.24);
  const optic = '#b7fff4';
  const metal = `url(#${id}metal)`;
  const lens = (y, scale = 1) => `<g transform="translate(32 ${y}) scale(${scale})">
    <circle r="7.4" fill="${c.glass}"/>
    <circle r="6.3" fill="${metal}"/>
    <circle r="5.2" fill="#0a1520"/>
    <circle r="3.7" fill="#2b777d"/>
    <circle r="4.4" fill="${optic}" opacity=".18"/>
    <path d="M-2 -1.7 -0.6 -2.8 1.9 -2.5 3 -.8 2.5 1.8 .5 2.6 -1.9 1.5Z" fill="${optic}"/>
    <path d="M1.1 -3.4 3.4 -2.4 3.9 -.7 1.9 -1.8Z" fill="#e4fffb"/>
    <path d="M-4.6 3A5.5 5.5 0 0 0 3.2 4.5" stroke="${edge}" stroke-width=".45" fill="none"/>
  </g>`;
  const bolts = (points) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${c.dark}"/><path d="M${x-.35} ${y+.1}l.7-.2" stroke="${edge}" stroke-width=".32"/>`).join('');
  const heads = {
    patrol: `<path d="M24 15H40L45 19V23L48 25V34L44 38H41L38 43H26L23 38H20L16 34V25L19 23V19Z" fill="${c.dark}"/>
      <path d="M24 15H40L45 19H19Z" fill="${metal}"/>
      <path d="M19 19H45L43 34 38 40H26L21 34Z" fill="${c.shell}"/>
      <path d="M19 19H25L24 29 26 40 21 34Z" fill="${c.shade}"/>
      <path d="M40 19H45L43 34 38 40 40 33Z" fill="${c.lit}"/>
      <path d="M25 21H39L42 27 39 35H25L22 27Z" fill="#101720"/>
      <path d="M17 26H21V34H18L17 32Z M43 26H47V32L46 34H43Z" fill="${metal}"/>
      <path d="M18 27V32M46 27V32" stroke="${c.dark}" stroke-width="1"/>
      ${lens(28)}
      <path d="M27 37H37L36 40H28Z" fill="${c.glass}"/>
      ${halo('M29 38.4H32', c.light, .8)}
      ${bolts([[22,21],[42,21],[24,36],[40,36]])}`,
    survey: `<path d="M25 18V15L28 12H36L39 15V18L44 22V35L40 41 36 44H28L24 41 20 35V22Z" fill="${c.dark}"/>
      <path d="M24 17 28 12H36L40 17Z" fill="${metal}"/>
      <path d="M24 17H40L44 22 42 35 37 41H27L22 35 20 22Z" fill="${c.shell}"/>
      <path d="M20 22 24 17H26L25 35 27 41 22 35Z" fill="${c.shade}"/>
      <path d="M38 17H40L44 22 42 35 37 41 39 34Z" fill="${c.lit}"/>
      <path d="M24.5 18.5H39.5L41 21.2 39.2 24H24.8L23 21.2Z" fill="${c.glass}"/>
      ${halo('M25 21.2H39', optic, 1.2)}
      <path d="M28 25H36L40 29V35L36 39H28L24 35V29Z" fill="#101720"/>
      ${lens(32, .81)}
      <path d="M29 40H35L34 42H30Z" fill="${steel}"/>
      ${bolts([[25,26],[39,26],[25,37],[39,37]])}`,
    heavy: `<path d="M22 16H42L48 21 50 29 48 35 43 37 40 41 36 43H28L24 41 21 37 16 35 14 29 16 21Z" fill="${c.dark}"/>
      <path d="M22 16H42L48 21 40 23H24L16 21Z" fill="${metal}"/>
      <path d="M16 21 24 22.5 25 34 22 37 16 35 14 29Z" fill="${c.shade}"/>
      <path d="M40 22.5 48 21 50 29 48 35 42 37 39 34Z" fill="${c.lit}"/>
      <path d="M24 22H40L44 29 42 36 37 41H27L22 36 20 29Z" fill="${c.shell}"/>
      <path d="M26 22.5H38L42 27V33L38 37H26L22 33V27Z" fill="#101720"/>
      <path d="M17 24 21 25 19 29 20 34 17 33 16 29Z M43 25 47 24 48 29 47 33 44 34 45 29Z" fill="${metal}"/>
      <path d="M17.5 28.5 19 28.9M17.7 31 19.2 31.4M45 28.9 46.5 28.5M44.8 31.4 46.3 31" stroke="${c.dark}" stroke-width=".8"/>
      ${lens(29.5, 1.07)}
      <path d="M26 37H38L36 40H28Z" fill="${c.dark}"/>
      <path d="M29 38.2H35" stroke="${edge}" stroke-width=".55"/>
      ${bolts([[23,19.5],[41,19.5],[24,35],[40,35]])}`,
  };
  return `<defs><linearGradient id="${id}metal" x1="0%" y1="100%" x2="85%" y2="0%">
    <stop stop-color="${c.shade}"/><stop offset=".68" stop-color="${steel}"/><stop offset="1" stop-color="${edge}"/>
  </linearGradient></defs>
  <g class="hound-chassis">
    <path d="M5 54 8 46 14 40 23 38H41L50 40 56 46 59 54V62H5Z" fill="${c.dark}"/>
    <path d="M12 44 16 40 24 39H40L48 40 52 44 47 48H17Z" fill="${metal}"/>
    <path d="M16 44 24 41H40L48 44 46 64H18Z" fill="${c.shell}"/>
    <path d="M16 44 24 41 25 64H18Z" fill="${c.shade}"/>
    <path d="M40 41 48 44 46 64H39Z" fill="${c.lit}"/>
    <path d="M10 44 18 43 22 47 20 53 16 56 8 54 6 50Z M46 43 54 44 58 50 56 54 48 56 44 53 42 47Z" fill="${c.dark}"/>
    <path d="M10 45 17 44 20 47 18 51 14 52 8 50Z" fill="${c.shade}"/>
    <path d="M47 44 54 45 56 50 50 52 46 51 44 47Z" fill="${metal}"/>
    <path d="M22 47 26 45H38L42 47 40 55H24Z" fill="#18212d"/>
    <path d="M25 37H39L37 44 35 47H29L27 44Z" fill="${c.dark}"/>
    <path d="M27 40H37L36 44 34.5 46H29.5L28 44Z" fill="${metal}"/>
    <path d="M28.5 44.1H35.5M30 48H34M26 49.5H28M36 49.5H38" stroke="${edge}" stroke-width=".55" opacity=".65"/>
    ${bolts([[17,47],[47,47],[25,47],[39,47]])}
  </g>
  <g class="hound-head hound-head--${variant}">${heads[variant]}</g>`;
}

// The police spotter (police variety, 2026-12-10): a quadcopter in police livery, straight on. A light bar on the roof (red and blue),
// a chequered band round the hull, a camera ball slung underneath, four rotor discs.
function spotter(c, id) {
  const hull = '#1b2440', lit = mix(hull, c.light, 0.35), dark = mix(hull, '#05070a', 0.5);
  const rotor = (x, y, rx, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.2}" fill="#9fb4c8" opacity="${o}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.2}" fill="none" stroke="#dfe8f0" stroke-width=".35" opacity="${o + .15}"/>
    <path d="M${x} ${y} v2.4" stroke="#0b0e14" stroke-width="1.3"/>`;
  const checks = Array.from({ length: 12 }, (_, i) => `<rect x="${21.2 + i * 1.8}" y="${29.4 + (i % 2) * 1.3}" width="1.8" height="1.3" fill="#e8ebf0"/>`).join('');
  return `<defs><linearGradient id="${id}hull" x1="0" x2="1"><stop stop-color="${dark}"/><stop offset=".55" stop-color="${hull}"/><stop offset="1" stop-color="${lit}"/></linearGradient>
    <radialGradient id="${id}bar"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g class="spotter-portrait" transform="translate(32 30) scale(1.16) translate(-32 -30)">
    ${rotor(19, 15.4, 6.2, .22)}${rotor(45, 15.4, 6.2, .22)}
    <path d="M22 22 L15 18.4 M42 22 L49 18.4" stroke="${dark}" stroke-width="1.6"/>
    <path d="M23 27 L12.6 24.6 M41 27 L51.4 24.6" stroke="${hull}" stroke-width="2"/><path d="M41 26.4 L51.4 24" stroke="${lit}" stroke-width=".6"/>
    ${rotor(12, 24, 7.6, .3)}${rotor(52, 24, 7.6, .3)}
    <path d="M21 23 Q21.4 19.6 25 19.2 H39 Q42.6 19.6 43 23 L42.2 33.6 Q41.6 36 38.6 36.4 H25.4 Q22.4 36 21.8 33.6 Z" fill="url(#${id}hull)"/>
    <path d="M21.2 29.4 H42.8 V32 H21.2 Z" fill="#14171d"/><g clip-path="url(#${id}band)">${checks}</g>
    <clipPath id="${id}band"><path d="M21.4 29.4 H42.6 L42.4 32 H21.6 Z"/></clipPath>
    <path d="M25.4 16.6 H38.6 L39.4 19.2 H24.6 Z" fill="#0b0e14"/>
    <path d="M25.8 17 H31.8 V18.8 H25.4 Z" fill="#ff3d5f"/><path d="M32.2 17 H38.2 L38.6 18.8 H32.2 Z" fill="#3d7bff"/>
    <ellipse cx="28.6" cy="17.6" rx="5" ry="2.2" fill="#ff3d5f" opacity=".3"/><ellipse cx="35.4" cy="17.6" rx="5" ry="2.2" fill="#3d7bff" opacity=".3"/>
    <ellipse cx="28.6" cy="17.8" rx="2" ry=".6" fill="url(#${id}bar)"/><ellipse cx="35.4" cy="17.8" rx="2" ry=".6" fill="url(#${id}bar)"/>
    <path d="M24 22.2 H40 L39.4 27.4 H24.6 Z" fill="#07090d"/>
    ${halo('M25 24.4 H39', c.light, .55)}
    ${stencil(32, 35, c.unit, 1.7, '#c9d4de')}
    ${stencil(26.6, 26.9, c.word, 1.9, '#e8ebf0')}
    <path d="M29.4 36.2 H34.6 L34 38.4 H30 Z" fill="${dark}"/>
    <circle cx="32" cy="41.6" r="4.6" fill="${hull}"/><path d="M32 37 A4.6 4.6 0 0 1 36.6 41.6 L32 41.6 Z" fill="${lit}"/>
    <circle cx="32" cy="42" r="2.6" fill="#07090d"/><circle cx="32" cy="42" r="1.5" fill="${c.light}" opacity=".85"/><circle cx="32.7" cy="41.3" r=".5" fill="#fff"/>
    <path d="M23.6 36.4 L22 46.6 H26 M40.4 36.4 L42 46.6 H38" stroke="${dark}" stroke-width="1" fill="none"/>
  </g>`;
}

const DRAW = { drone: android, gunDrone, houndDrone: hound, policeDrone: spotter };
export function machinePortrait(id, kind, opts = {}) {
  const c = paletteOf(id, kind, opts);
  const k = `mp${++uid}`;
  return { svg: frame(c, k, DRAW[kind](c, k, opts.variant)).replaceAll('SIZE', opts.size ?? 104), c };
}

export function houndMapMarker(size) {
  const c = paletteOf('hound-map', 'houndDrone', { shell: 'matte black', light: '#3de8d8' });
  const id = `mp${++uid}`;
  const armor = `url(#${id}armor)`;
  // All four legs share the same rearward knee and forward-swept shin in the left-facing pose.
  const limb = (x, y, scale, far = false) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M4.3 7.2 8.3 9.3C5.6 11.6 2.3 13.8 .8 16.8L0 18.6-3 18.6-3.8 17.5-2.5 15.8C-.7 12.5 2 10.5 4.3 7.2Z" fill="${far ? '#536579' : '#334353'}"/>
    <path d="M5.6 9.6C2.5 12 .7 13.5-.7 16.9L-2.6 17C-.8 13.2 1.8 10.9 4.1 9Z" fill="${far ? '#869aab' : '#b8c9cf'}"/>
    <path d="M-3 16.8-.1 17.3.5 18.6-.7 19.6-3.5 19.5-4.2 18.6Z" fill="${far ? '#75899b' : '#a4b6c2'}"/>
    <path d="M-2.6-3.3C-.3-4.4 2.1-3.2 3.5-1.3L8.6 6.1Q10 8.2 8.1 9.7 6.6 10.7 5 9.2L-1.6 3.7C-4 2-4.7-1.5-2.6-3.3Z" fill="${far ? '#617587' : armor}"/>
    <path d="M-1.7 1.9 1 1.8 7 7.5 6.4 8.1Z" fill="#526879" opacity=".76"/>
    <circle r="3.25" fill="${far ? '#788d9e' : '#d0dbdb'}"/>
    <path d="M-2.2 1.2A2.5 2.5 0 0 0 1.9 1.8" stroke="#607483" stroke-width=".6" fill="none"/>
    <circle cx="7.2" cy="8" r=".9" fill="#22313e"/>
  </g>`;
  return frame(c, id, `<defs><linearGradient id="${id}armor" x1="64%" y1="0%" x2="42%" y2="100%">
    <stop stop-color="#e0e8e5"/><stop offset=".46" stop-color="#aabac3"/><stop offset="1" stop-color="#677e92"/>
  </linearGradient></defs><g class="hound-map-marker" transform="translate(32 29) scale(.81) translate(-32 -29)">
    ${limb(18, 23, .78, true)}${limb(36.5, 21, .76, true)}
    <path d="M15 23 18 19 40 17 47 20 47 25 44 28 23 32 17 29Z" fill="#283747"/>
    <path d="M16 22 20 18.4 39.5 17 46.5 19.4 42.5 22 22 24Z" fill="#c2d1d5"/>
    <path d="M22 24 42.5 22 46.5 19.4 46 24.4 41.9 27.3 23 30.4 20 28Z" fill="${armor}"/>
    <path d="M22 29.4 41.9 26.4 45.2 24.6 44 27.5 23.3 31.4Z" fill="#516475"/>
    <path d="M27 24.5v3.4m1.4-3.6v3.4m1.4-3.6v3.4m5.6-4.2v3.4m1.4-3.6v3.4m1.4-3.6v3.4" stroke="#415564" stroke-width=".64"/>
    <path d="M24 19.2 26.3 17.4 34.3 16.8 36.1 18.2 34.5 19.5 26 20.3Z" fill="#52677a"/>
    <path d="M26.3 17.4 34.3 16.8 36.1 18.2 27.7 18.9Z" fill="#a7b9c1"/>
    <path d="M40 17.4 41.4 13.8 42.2 13.7 42 17.8Z" fill="#8ea3b2"/>
    <g class="hound-roof-gun">
      <path d="M27 17.7 28.4 14.4 33.8 13.8 35.3 17.9 30.6 19Z" fill="#283245"/>
      <path d="M30.1 14.8 33.5 14.1 34.7 17.6 31 18.1Z" fill="#69768f"/>
      <path d="M18.5 12.1 22 11.9 23.6 10.5 33.4 9.5 36.4 11.1 36.6 13.8 34.8 15.4 24.3 15.8 22 14.5 18.5 14.7Z" fill="#1a2333"/>
      <path d="M22 11.9 23.6 10.5 33.4 9.5 36.4 11.1 25.2 12.3Z" fill="#8fa0ae"/>
      <path d="M18.5 12.1 22 11.9 23.2 12.7 18.6 13.2Z" fill="#a7b9c1"/>
      <path d="M24.8 13.9 32.4 13.2" stroke="#ff6cae" stroke-width="1.3"/>
      <path d="M33.5 13.1 35.1 13" stroke="#ffd0e6" stroke-width="1"/>
    </g>
    <path d="M13.4 20.5 16.2 18.7 20.4 19.1 22 21.3 21.2 26.3 17.9 28.4 13.6 27 12.6 24.8Z" fill="${armor}"/>
    <path d="M13.4 20.5 16.2 18.7 20.4 19.1 21.7 20.7 17.8 21.8Z" fill="#e0e8e5"/>
    <path d="M13.2 22 17.5 23 17.2 26.5 13.4 25.6 12.9 24.2Z" fill="#152331"/>
    <path d="M13.6 22.8 16.4 23.5 16.2 24.9 13.7 24.4Z" fill="#b7fff4"/>
    <path d="M31 26.6 34.4 26.1" stroke="#43cecc" stroke-width=".85"/>
    ${limb(22, 27, 1)}${limb(42, 23.6, .94)}
  </g>`).replaceAll('SIZE', size);
}
