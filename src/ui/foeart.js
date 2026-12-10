// Faction portraits for human enemies (owner, 2026-12-10: "if we fight police their portraits look no different to other
// characters"). The face underneath is the crew's portrait (ui/art.js: the same anatomy, skin, light and grid), so an enemy is
// still a person; the uniform on top says who they work for: the Harbour Police's peaked cap and shoulder radio, corporate
// security's helmet and plates, a guard's suit and earpiece, an enforcer's leather and gold, a hired gun's hood or beanie.
// Picture only, like ui/machineart.js: nothing here is a rule, and every pick is a hash of the unit's id (ART.md rule 7).
import { portrait, mix, hash } from './art.js';

const SHADOW = '#1b2340';
const SHOULDERS = 'M6 64 C8 52 18 47 32 47 C46 47 56 52 58 64 Z';
const pickOf = (seed) => (xs) => xs[seed % xs.length];
const lit = (base, c, t = 0.38) => mix(base, c.light, t);

/** Shoulders in one colour, the lit side from the right (the crew's shirt recipe, ART.md). */
const torso = (base, c, id) => `<path d="${SHOULDERS}" fill="${base}"/>
  <g clip-path="url(#${id}s)"><path d="M64 44 L40 47 L46 64 L64 64 Z" fill="${lit(base, c)}"/><path d="M0 50 L22 47 L16 64 L0 64 Z" fill="${mix(base, SHADOW, 0.35)}"/></g>`;

/** No conical hats, robes or face-wide masks under a uniform; the rest of the face is the person's own. */
const plain = (f) => ({ ...f, monk: null, headwear: null, mask: ['respirator', 'jawplate', 'grille'].includes(f.mask) ? f.mask : null });

// --- the Harbour Police: navy shirt, epaulettes, a shoulder radio, the peaked cap with its chequered band --------------------
const NAVY = '#1f2b48';
const police = {
  face: (f) => ({ ...plain(f), mask: null, visor: false, splitDye: null, chrome: f.chrome === 'port' ? 'circuit' : f.chrome, circuit: f.circuit === 'temple' ? 'jaw' : f.circuit }),
  hairClip: 'M0 19.2 H64 V64 H0 Z',
  // The frame stops at y 52 (ART.md crop), so what says "police" sits on the collar line: epaulettes, the badge, the radio.
  body: (f, c, id) => `${torso(NAVY, c, id)}
    <path d="M15.6 50.6 L24.4 47.4 L25.2 48.9 L16.6 52.2 Z" fill="${mix(NAVY, '#05070c', 0.5)}"/>
    <path d="M48.4 50.6 L39.6 47.4 L38.8 48.9 L47.4 52.2 Z" fill="${mix(NAVY, '#05070c', 0.45)}"/>
    <path d="M42.4 49.2 h1.2 M44.6 50 h1.2" stroke="#d9dee7" stroke-width="0.45"/>
    <path d="M38.2 49.4 L41.4 48.8 L41.7 51.8 L39.9 52.8 L38.3 51.9 Z" fill="${lit('#aab3bf', c, 0.35)}"/>
    <path d="M39.9 49.6 V52" stroke="#5b6472" stroke-width="0.35"/>
    <rect x="20.6" y="47.6" width="3.6" height="5" rx="0.5" fill="#0d1015" transform="rotate(-14 22.4 50.1)"/>
    <path d="M21.2 47.8 L20.6 43.6" stroke="#0d1015" stroke-width="0.8" stroke-linecap="round"/>
    <circle cx="23" cy="48.6" r="0.5" fill="#ff3d5f"/><circle cx="23" cy="48.6" r="1.4" fill="#ff3d5f" opacity="0.25"/>`,
  collar: (f, c) => `<path d="M26.4 46.4 L31.4 50.8 L29.6 53.2 L24.8 48.4 Z" fill="${mix(NAVY, '#05070c', 0.25)}"/>
    <path d="M37.6 46.4 L32.6 50.8 L34.4 53.2 L39.2 48.4 Z" fill="${lit(NAVY, c, 0.25)}"/>`,
  head: (f, c) => {
    const crown = '#1a2440';
    const band = [0, 1].map((row) => Array.from({ length: 16 }, (_, i) => (i + row) % 2 ? '' : `<rect x="${(18.8 + i * 1.65).toFixed(2)}" y="${16.6 + row * 1.6}" width="1.65" height="1.6"/>`).join('')).join('');
    return `<path d="M17.2 12.4 Q32 5.6 46.8 12.4 L45.4 19.6 H18.6 Z" fill="${crown}"/>
      <path d="M32 7.2 Q41 7.6 46.8 12.4 L45.4 19.6 H34 Z" fill="${lit(crown, c, 0.28)}"/>
      <path d="M17.2 12.4 Q32 5.6 46.8 12.4" stroke="${lit(crown, c, 0.5)}" stroke-width="0.5" fill="none"/>
      <rect x="18.8" y="16.6" width="26.4" height="3.2" fill="#e8ebf0"/><g fill="#14171d">${band}</g>
      <path d="M32 9.6 L33.6 10.6 L33.3 12.8 L32 14 L30.7 12.8 L30.4 10.6 Z" fill="#c9ced6"/><path d="M32 9.6 L33.6 10.6 L33.3 12.8 L32 14 Z" fill="${lit('#c9ced6', c, 0.4)}"/>
      <path d="M18.4 19.6 Q32 25.6 45.6 19.6 L46.2 20.6 Q32 27.6 17.8 20.6 Z" fill="#090b10"/>
      <path d="M34 21.8 Q41 21.2 45.2 20.1" stroke="${c.light}" stroke-width="0.45" fill="none" opacity="0.7"/>`;
  },
};

// --- a riot officer (police variety, 2026-12-10): the police navy, a domed helmet with its face shield raised, and the top of the
// riot shield across the chest, stencilled 警察 ("police").
const riot = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null }),
  hairClip: 'M0 70 H1 V71 H0 Z',
  body: police.body,
  collar: police.collar,
  head: (f, c, id, g) => {
    const L = 32 - g.w, R = 32 + g.w, dome = '#1b2440';
    return `<path d="M${L - 2.4} 30 C${L - 3.4} 14 ${L + 1} 6.6 32 6.4 C${R - 1} 6.6 ${R + 3.4} 14 ${R + 2.4} 30 L${R - 0.2} 30.6 C${R} 24 ${R - 1} 20.6 ${R - 2} 19.4 H${L + 2} C${L + 1} 20.6 ${L} 24 ${L + 0.2} 30.6 Z" fill="${dome}"/>
      <path d="M32 6.4 C${R - 1} 6.6 ${R + 3.4} 14 ${R + 2.4} 30 L${R - 0.2} 30.6 C${R} 24 ${R - 1} 20.6 ${R - 2} 19.4 H32 Z" fill="${lit(dome, c, 0.3)}"/>
      <path d="M${L - 1.4} 13.6 Q32 9.8 ${R + 1.4} 13.6 L${R + 1.8} 17.6 Q32 14 ${L - 1.8} 17.6 Z" fill="${mix('#b9c9d8', c.light, 0.2)}" opacity="0.55"/>
      <path d="M${L - 1.8} 17.6 Q32 14 ${R + 1.8} 17.6" stroke="#e8ebf0" stroke-width="0.6" fill="none"/>
      <path d="M${R - 4} 12.2 Q${R - 1} 12.6 ${R + 0.8} 14" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.6"/>
      <path d="M${L - 2.2} 21 H${L + 1.6} M${R - 1.6} 21 H${R + 2.2}" stroke="#e8ebf0" stroke-width="1.1"/>
      <path d="M${L + 0.2} 30.6 L${32 - g.c - 1} ${g.chin - 1.5} M${R - 0.2} 30.6 L${32 + g.c + 1} ${g.chin - 1.5}" stroke="#0d1015" stroke-width="0.7"/>
    <path d="M14 45.2 L50 43.6 L51 64 H13 Z" fill="${mix('#9fb4c8', c.light, 0.15)}" opacity="0.28"/>
    <path d="M14 45.2 L50 43.6" stroke="${mix('#dfe8f0', c.light, 0.3)}" stroke-width="0.9"/>
    <path d="M14.4 46.8 L49.6 45.2" stroke="#0d1015" stroke-width="0.5" opacity="0.5"/>
    <path d="M36 47.8 L48.6 47.2" stroke="#fff" stroke-width="0.5" opacity="0.35"/>
    <text x="32" y="51.6" font-size="3.4" font-weight="700" fill="#e8ebf0" opacity="0.85" text-anchor="middle" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif">警察</text>`;
  },
};

// --- corporate security (the standard force): a helmet with a dark visor, light plates over a dark suit, a high collar -----
const SHELL = '#c4cad3';
const secforce = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null }),
  hairClip: 'M0 70 H1 V71 H0 Z', // nothing: the hair is all under the helmet
  body: (f, c, id) => `${torso('#232831', c, id)}
    <path d="M24.4 48.2 Q32 46.2 39.6 48.2 L39 56 Q32 57.4 25 56 Z" fill="${SHELL}"/>
    <path d="M32 46.8 Q36.6 47 39.6 48.2 L39 56 Q35.6 56.9 32 57 Z" fill="${lit(SHELL, c, 0.3)}"/>
    <path d="M24.4 48.2 Q32 46.2 39.6 48.2" stroke="${c.light}" stroke-width="0.6" fill="none"/>
    <path d="M14.2 53.2 Q16 48.8 22.8 47.2 L24.6 48.6 L22.6 53.4 L16 55 Z" fill="${mix(SHELL, SHADOW, 0.4)}"/>
    <path d="M49.8 53.2 Q48 48.8 41.2 47.2 L39.4 48.6 L41.4 53.4 L48 55 Z" fill="${lit(SHELL, c, 0.35)}"/>
    <path d="M42.2 49.6 L46.6 50.8" stroke="${c.light}" stroke-width="0.6"/>`,
  collar: (f, c) => `<path d="M25.6 44 Q32 46.4 38.4 44 L39.6 49.4 Q32 52.2 24.4 49.4 Z" fill="#1a1e26"/>
    <path d="M32 45.6 Q36 45.4 38.4 44 L39.6 49.4 Q36 51 32 51.4 Z" fill="${lit('#1a1e26', c, 0.25)}"/>`,
  head: (f, c, id, g) => {
    const L = 32 - g.w, R = 32 + g.w;
    const shell = `M${L - 2.6} 31 C${L - 3.4} 15 ${L + 1} 7.4 32 7.2 C${R - 1} 7.4 ${R + 3.4} 15 ${R + 2.6} 31 L${R - 0.4} 32.6 L${R - 0.8} 24 L${L + 0.8} 24 L${L + 0.4} 32.6 Z`;
    return `<path d="${shell}" fill="${SHELL}"/>
      <path d="M32 7.2 C${R - 1} 7.4 ${R + 3.4} 15 ${R + 2.6} 31 L${R - 0.4} 32.6 L${R - 0.8} 24 L32 24 Z" fill="${lit(SHELL, c, 0.3)}"/>
      <path d="M${L - 2.6} 31 C${L - 3.4} 15 ${L + 1} 7.4 32 7.2 L29 24 L${L + 0.8} 24 L${L + 0.4} 32.6 Z" fill="${mix(SHELL, SHADOW, 0.45)}"/>
      <path d="M${L + 2} 12.6 Q32 9.4 ${R - 2} 12.6" stroke="${mix(SHELL, SHADOW, 0.3)}" stroke-width="0.5" fill="none"/>
      <path d="M${L - 0.8} 22.4 Q32 20.4 ${R + 0.8} 22.4 L${R + 0.4} 31.4 Q32 33 ${L - 0.4} 31.4 Z" fill="#07090d"/>
      <path d="M${L + 1} 26.6 Q32 25.4 ${R - 1} 26.6" stroke="${c.light}" stroke-width="0.7" fill="none" opacity="0.9"/>
      <path d="M${R - 5} 23.6 L${R - 1.4} 23.8 L${R - 1.8} 25" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.45"/>
      <path d="M30.4 13.4 L32 12.5 L33.6 13.4 V15.3 L32 16.2 L30.4 15.3 Z" fill="none" stroke="${mix(SHELL, SHADOW, 0.55)}" stroke-width="0.5"/>
      <path d="M${L + 0.4} 32.6 L${32 - g.c - 1} ${g.chin - 2} M${R - 0.4} 32.6 L${32 + g.c + 1} ${g.chin - 2}" stroke="#14171d" stroke-width="0.7"/>`;
  },
};

// --- a security guard (the district's own at Glass Heights and the Silt): a dark suit, white shirt and tie, an earpiece ------
const SUIT = '#16181e';
const corp = {
  face: (f) => {
    const g = plain(f);
    return { ...g, mask: null, splitDye: null, hair: ['long', 'locs', 'fiber', 'curls', 'undercut'].includes(g.hair) ? 'slick' : g.hair };
  },
  body: (f, c, id) => `${torso(SUIT, c, id)}
    <path d="M27 46 L32 55 L37 46 L38.6 47.4 L32 64 L25.4 47.4 Z" fill="#e8ebf0"/>
    <path d="M32 50.2 L33.4 52 L32.8 60 L32 61.4 L31.2 60 L30.6 52 Z" fill="${pickOf(hash(f.shirt))(['#2a2f3a', '#4a1820', '#1e3242'])}"/>
    <path d="M25.4 47.4 L32 64 L27 64 L22 49.4 Z" fill="${mix(SUIT, SHADOW, 0.2)}"/>
    <path d="M38.6 47.4 L32 64 L37 64 L42 49.4 Z" fill="${lit(SUIT, c, 0.3)}"/>
    <rect x="38.8" y="48.4" width="3" height="3.8" fill="${lit('#d9dee7', c, 0.2)}" transform="rotate(-12 40.3 50.3)"/>
    <rect x="39.2" y="49.1" width="2.2" height="0.9" fill="${c.light}" transform="rotate(-12 40.3 50.3)"/>`,
  collar: (f, c) => `<path d="M27.2 45.8 L31 50.2 L32 48.8 L29 45 Z M36.8 45.8 L33 50.2 L32 48.8 L35 45 Z" fill="#f4f6f9"/>
    <path d="M30.8 49 L33.2 49 L32.8 50.8 L31.2 50.8 Z" fill="${mix(pickOf(hash(f.shirt))(['#2a2f3a', '#4a1820', '#1e3242']), '#000', 0.2)}"/>`,
  head: (f, c, id, g) => {
    const R = 32 + g.w;
    return `<circle cx="${R + 0.4}" cy="30.6" r="1.1" fill="#0b0d12"/>
      <path d="M${R + 0.6} 31.6 q1.4 1.2 0 2.4 q-1.4 1.2 0 2.4 q1.4 1.2 0 2.4 q-1.4 1.2 0 2.4 Q${R + 1} 46 ${R - 1.4} 48" stroke="${mix('#c9d6e0', c.light, 0.3)}" stroke-width="0.4" fill="none" opacity="0.8"/>`;
  },
};

// --- an enforcer (a gang's muscle: the Docks' Red Lanterns, a gang's raid): leather, a red shirt, a gold chain -------------
const LEATHER = '#121318';
const enforcer = {
  face: (f) => ({ ...plain(f), marking: f.marking === 'none' ? 'tattoo' : f.marking, stubble: true, glasses: false }),
  body: (f, c, id) => `${torso(LEATHER, c, id)}
    <path d="M25.6 46 L32 52.6 L38.4 46 L37 64 H27 Z" fill="#8a1826"/>
    <path d="M32 52.6 L38.4 46 L37 64 H32 Z" fill="${lit('#8a1826', c, 0.3)}"/>
    <path d="M41.8 48.2 Q45 49.6 47.6 52" stroke="${lit(LEATHER, c, 0.6)}" stroke-width="0.6" fill="none" opacity="0.8"/>
    <g transform="translate(43.2 50.4)"><path d="M0 -1.3 Q1.3 -1.3 1.3 0 Q1.3 1.4 0 1.4 Q-1.3 1.4 -1.3 0 Q-1.3 -1.3 0 -1.3 Z" fill="#e0303e"/><path d="M-0.5 -1.8 h1 M-0.5 1.9 h1" stroke="#f2b544" stroke-width="0.45"/><circle r="2.4" fill="#ff3d5f" opacity="0.18"/></g>`,
  // A popped leather collar either side of the neck, and a gold chain over the shirt.
  collar: (f, c) => `<path d="M26.8 42.4 L28.4 47.4 L25 51.6 L20.6 48.4 L23 45.6 Z" fill="${mix(LEATHER, SHADOW, 0.15)}"/>
    <path d="M37.2 42.4 L35.6 47.4 L39 51.6 L43.4 48.4 L41 45.6 Z" fill="${lit(LEATHER, c, 0.4)}"/>
    <path d="M37.2 42.4 L35.6 47.4" stroke="${lit(LEATHER, c, 0.7)}" stroke-width="0.45"/>
    <path d="M28 46.4 Q32 52 36 46.4" stroke="#b8862f" stroke-width="1.1" fill="none"/>
    <path d="M28 46.4 Q32 52 36 46.4" stroke="#ffd877" stroke-width="0.5" fill="none" stroke-dasharray="0.7 0.5"/>`,
  // Shades on half of them (a hash of the face, so a unit keeps them).
  head: (f, c, id, g, a) => {
    if (hash(`${f.skin}|${f.shirt}|${f.hair}|${f.chromeColor}|shades`) % 2) return '';
    const y = (a?.eyeY ?? 29) - 1.8, gap = a?.eyeGap ?? 4.6, L = 32 - g.w, R = 32 + g.w;
    const lens = (x) => `<path d="M${x - 3.3} ${y} H${x + 3.3} L${x + 2.8} ${y + 3.4} Q${x} ${y + 4.4} ${x - 2.8} ${y + 3.4} Z" fill="#06080b"/>`;
    return `<path d="M${L - 0.4} ${y + 0.6} H${R + 0.4}" stroke="#06080b" stroke-width="0.8"/>${lens(32 - gap)}${lens(32 + gap)}
      <path d="M${32 + gap - 1.8} ${y + 1.2} L${32 + gap + 1.8} ${y + 0.8}" stroke="${c.light}" stroke-width="0.6" opacity="0.8"/>
      <path d="M${32 - gap + 0.6} ${y + 1} L${32 - gap + 2} ${y + 0.9}" stroke="${c.light}" stroke-width="0.4" opacity="0.4"/>`;
  },
};

// --- a hired gun (street muscle for hire: collectors, looters, a crew for the night): a hood up or a beanie, a gaiter, a rig strap
const DRAB = ['#3b3f36', '#3a3530', '#2c3138', '#463a2e', '#2f2a38'];
const hired = (seed) => {
  const cloth = DRAB[seed % DRAB.length];
  const hood = (seed >>> 4) % 2 === 0;
  const gaiter = (seed >>> 6) % 3 === 0;
  const pattern = (seed >>> 8) % 2 === 0;
  return {
    face: (f) => ({ ...plain(f), mask: gaiter ? null : plain(f).mask, splitDye: hood ? null : f.splitDye }),
    hairClip: hood ? 'M0 17 H64 V64 H0 Z' : 'M0 17.6 H64 V64 H0 Z',
    body: (f, c, id) => `${torso(cloth, c, id)}
      ${hood ? `<path d="M18 50 C14 36 16 9 32 8 C48 9 50 36 46 50 L40 47 C43 36 42 17 32 16 C22 17 21 36 24 47 Z" fill="${mix(cloth, SHADOW, 0.25)}"/>
        <path d="M32 8 C48 9 50 36 46 50 L40 47 C43 36 42 17 32 16 Z" fill="${lit(cloth, c, 0.3)}"/>` : ''}
      <path d="M20.6 47.6 L40.6 55 L40 56.6 L19.8 49.2 Z" fill="#14161b"/><rect x="27.4" y="49.2" width="4.2" height="2.8" fill="#23262e" transform="rotate(20 29.5 50.6)"/>
      <path d="M27.8 49.6 h3.4" stroke="${c.light}" stroke-width="0.3" opacity="0.6" transform="rotate(20 29.5 50.6)"/>
      <path d="M29.6 46.6 L28.6 54 M34.4 46.6 L35.4 54" stroke="${mix(cloth, '#e8e1d2', 0.5)}" stroke-width="0.45"/>`,
    head: (f, c, id, g) => {
      const L = 32 - g.w, R = 32 + g.w;
      const top = hood
        ? `<path d="M${L - 2.6} 26 C${L - 3.2} 12 ${L + 2} 8.6 32 8.4 C${R - 2} 8.6 ${R + 3.2} 12 ${R + 2.6} 26 L${R} 25 C${R - 0.6} 17 ${R - 3} 14.8 32 14.6 C${L + 3} 14.8 ${L + 0.6} 17 ${L} 25 Z" fill="${cloth}"/>
           <path d="M32 8.4 C${R - 2} 8.6 ${R + 3.2} 12 ${R + 2.6} 26 L${R} 25 C${R - 0.6} 17 ${R - 3} 14.8 32 14.6 Z" fill="${lit(cloth, c, 0.32)}"/>
           <path d="M${L} 25 C${L + 0.6} 17 ${L + 3} 14.8 32 14.6 C${R - 3} 14.8 ${R - 0.6} 17 ${R} 25" stroke="${mix(cloth, '#000', 0.4)}" stroke-width="0.6" fill="none"/>`
        : `<path d="M${L - 1.2} 19.4 C${L - 1.6} 10 ${L + 3} 7.4 32 7.2 C${R - 3} 7.4 ${R + 1.6} 10 ${R + 1.2} 19.4 Z" fill="${cloth}"/>
           <path d="M32 7.2 C${R - 3} 7.4 ${R + 1.6} 10 ${R + 1.2} 19.4 H33 Z" fill="${lit(cloth, c, 0.3)}"/>
           <path d="M${L - 1.4} 16.4 Q32 15 ${R + 1.4} 16.4 L${R + 1.2} 20.2 Q32 18.8 ${L - 1.2} 20.2 Z" fill="${mix(cloth, '#000', 0.25)}"/>
           ${[0.2, 0.4, 0.6, 0.8].map((t) => `<path d="M${(L + (R - L) * t).toFixed(1)} 9.6 V15.4" stroke="${mix(cloth, '#000', 0.3)}" stroke-width="0.35"/>`).join('')}`;
      const cover = gaiter ? `<path d="M${L - 0.4} 33.2 Q32 31.2 ${R + 0.4} 33.2 L${32 + g.j + 1.2} 40 L${32 + g.c + 0.6} ${g.chin + 0.6} Q32 ${g.chin + 2} ${32 - g.c - 0.6} ${g.chin + 0.6} L${32 - g.j - 1.2} 40 Z" fill="${pattern ? '#2a2d33' : mix(cloth, '#000', 0.15)}"/>
        <path d="M32 31.9 Q${R - 2} 32 ${R + 0.4} 33.2 L${32 + g.j + 1.2} 40 L${32 + g.c + 0.6} ${g.chin + 0.6} L32 ${g.chin + 1.2} Z" fill="${lit(pattern ? '#2a2d33' : cloth, c, 0.3)}"/>
        ${pattern ? `<g stroke="#c42a35" stroke-width="0.45" fill="none" opacity="0.85"><path d="M${L + 2} 36 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2"/></g>` : ''}` : '';
      return top + cover;
    },
  };
};

/** The outfit a human enemy of this kind wears, or null (a kind with no uniform keeps the plain portrait). */
export function foeOutfit(kind, id) {
  switch (kind) {
    case 'police': return police;
    case 'riotPolice': return riot;
    case 'secforce': return secforce;
    case 'corp': return corp;
    case 'enforcer': return enforcer;
    case 'hired': return hired(hash(`${id}|outfit`));
    default: return null;
  }
}
export const UNIFORMED = ['police', 'riotPolice', 'secforce', 'corp', 'enforcer', 'hired'];

/** A human enemy's portrait in their side's uniform (the crew's face, ui/art.js portrait, under it). */
export function foePortrait(id, kind, { name, age, size }) {
  return portrait({ id, name, age }, { size, outfit: foeOutfit(kind, id) });
}
