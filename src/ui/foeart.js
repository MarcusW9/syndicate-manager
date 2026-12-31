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

// --- the Harbour Police, 2057 (owner, 2026-12-10: "police look a bit too much like real ones … more cyberpunk touches"): the navy
// and the peaked cap stay so they still read as police, but the cap's chequered band is an LED strip with red and blue end lights,
// the badge a hologram, the peak edged in light; an AR eyepiece over the lit eye (or a jaw mic), a comm rig with a lit screen and a
// coiled lead to the ear, the precinct's 4 lit on the shoulder, and over it all the "Wet Sleeve" rain cape, clear plastic catching
// the neon.
const NAVY = '#1f2b48';
const LED = '#7df9ff', SIREN_R = '#ff3d5f', SIREN_B = '#3d7bff';
const glow = (d, colour, w) => `<path d="${d}" stroke="${colour}" stroke-width="${w * 3}" fill="none" opacity="0.22" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const policeKit = (f) => hash(`${f.skin}|${f.shirt}|${f.hair}|${f.chromeColor}|kit`) % 3; // 0, 1: the eyepiece; 2: the jaw mic
const police = {
  face: (f) => ({ ...plain(f), mask: null, visor: false, glasses: policeKit(f) === 2 && f.glasses, splitDye: null, chrome: f.chrome === 'port' ? 'circuit' : f.chrome, circuit: f.circuit === 'temple' ? 'jaw' : f.circuit }),
  hairClip: 'M0 19.2 H64 V64 H0 Z',
  // The frame stops at y 52 (ART.md crop), so what says "police" sits on the collar line: the cape, the shoulder light, the comm rig.
  body: (f, c, id) => `${torso(NAVY, c, id)}
    <path d="M15.6 50.6 L24.4 47.4 L25.2 48.9 L16.6 52.2 Z" fill="${mix(NAVY, '#05070c', 0.5)}"/>
    <path d="M48.4 50.6 L39.6 47.4 L38.8 48.9 L47.4 52.2 Z" fill="${mix(NAVY, '#05070c', 0.45)}"/>
    ${glow('M41.2 48.6 L46.6 50.6', LED, 0.5)}
    <text x="44.6" y="51.6" font-size="2.2" font-weight="700" fill="${LED}" text-anchor="middle" transform="rotate(20 44.6 51)">4</text>
    <path d="M37.6 49.2 L40.6 48.4 L41.4 51 L40 52.6 L38.2 51.6 Z" fill="none" stroke="${LED}" stroke-width="0.4" opacity="0.9"/>
    <path d="M38.6 49.4 L40.2 49 L40.6 50.6 L39.6 51.6 L38.8 51 Z" fill="${LED}" opacity="0.25"/>
    <rect x="19.8" y="46.8" width="4.6" height="5.6" rx="0.4" fill="#0b0e14" transform="rotate(-14 22.1 49.6)"/>
    <rect x="20.6" y="47.6" width="2.9" height="1.8" fill="${SIREN_B}" opacity="0.85" transform="rotate(-14 22.1 49.6)"/>
    <path d="M20.9 48.2 h2.1" stroke="#fff" stroke-width="0.25" opacity="0.7" transform="rotate(-14 22.1 49.6)"/>
    <circle cx="23.4" cy="50.9" r="0.45" fill="${SIREN_R}"/><circle cx="23.4" cy="50.9" r="1.3" fill="${SIREN_R}" opacity="0.25"/>
    <path d="M21 46.8 L20.6 44.4" stroke="#0b0e14" stroke-width="0.8" stroke-linecap="round"/>
    <path d="M7 55 C9 48 17 44.6 25.6 44.2 L32 46.2 L38.4 44.2 C47 44.6 55 48 57 55 V64 H7 Z" fill="${mix('#a8c8e8', c.light, 0.25)}" opacity="0.16"/>
    <path d="M9.4 52.6 C11.6 47.8 18 45.2 25.6 44.6" stroke="#dff4ff" stroke-width="0.4" fill="none" opacity="0.4"/>
    <path d="M40 45 C46 45.6 51.6 48 54.4 52.4" stroke="${c.light}" stroke-width="0.7" fill="none" opacity="0.75"/>
    <path d="M43 46.8 L45.6 51.8 M47.4 48.2 L49.4 52.6" stroke="#fff" stroke-width="0.3" opacity="0.35"/>`,
  collar: (f, c) => `<path d="M26.4 46.4 L31.4 50.8 L29.6 53.2 L24.8 48.4 Z" fill="${mix(NAVY, '#05070c', 0.25)}"/>
    <path d="M37.6 46.4 L32.6 50.8 L34.4 53.2 L39.2 48.4 Z" fill="${lit(NAVY, c, 0.25)}"/>
    ${glow('M26.6 46.8 L31 50.6 M37.4 46.8 L33 50.6', LED, 0.35)}`,
  head: (f, c, id, g, a) => {
    const crown = '#141c33', R = 32 + g.w;
    const band = [0, 1].map((row) => Array.from({ length: 16 }, (_, i) => (i + row) % 2 ? '' : `<rect x="${(18.8 + i * 1.65).toFixed(2)}" y="${16.6 + row * 1.6}" width="1.65" height="1.6"/>`).join('')).join('');
    const ey = a?.eyeY ?? 29, ex = 32 + (a?.eyeGap ?? 4.6);
    const kit = policeKit(f) < 2
      // An AR eyepiece down from the cap over the lit eye: a lens with its readout.
      ? `<path d="M${R - 0.4} 19.6 L${R + 0.6} 22 L${ex + 3.6} ${ey - 2.6}" stroke="#0b0e14" stroke-width="0.8" fill="none"/>
        <path d="M${ex - 3.2} ${ey - 2.8} H${ex + 3.6} L${ex + 3.2} ${ey + 2.2} H${ex - 2.8} Z" fill="${LED}" opacity="0.22"/>
        <path d="M${ex - 3.2} ${ey - 2.8} H${ex + 3.6} L${ex + 3.2} ${ey + 2.2} H${ex - 2.8} Z" fill="none" stroke="${LED}" stroke-width="0.4"/>
        <path d="M${ex - 2.2} ${ey - 1.6} h2.4 M${ex - 2.2} ${ey - 0.6} h1.4 M${ex + 1.4} ${ey + 0.8} h1.2" stroke="${LED}" stroke-width="0.3"/>
        <circle cx="${ex + 2.2}" cy="${ey - 1.4}" r="0.4" fill="${SIREN_R}"/>`
      // A jaw mic from the ear to the corner of the mouth, its tip lit.
      : `<path d="M${R} 31 Q${R - 1} 37 ${32 + g.c + 2.4} 39.4" stroke="#0b0e14" stroke-width="0.7" fill="none"/>
        <circle cx="${32 + g.c + 2.2}" cy="39.5" r="0.75" fill="#0b0e14"/><circle cx="${32 + g.c + 2.2}" cy="39.5" r="0.4" fill="${LED}"/>`;
    return `<path d="M17.2 12.4 Q32 5.6 46.8 12.4 L45.4 19.6 H18.6 Z" fill="${crown}"/>
      <path d="M32 7.2 Q41 7.6 46.8 12.4 L45.4 19.6 H34 Z" fill="${lit(crown, c, 0.28)}"/>
      <path d="M17.2 12.4 Q32 5.6 46.8 12.4" stroke="${lit(crown, c, 0.5)}" stroke-width="0.5" fill="none"/>
      <rect x="18.8" y="16.6" width="26.4" height="3.2" fill="${LED}" opacity="0.18"/>
      <rect x="18.8" y="16.6" width="26.4" height="3.2" fill="#0a0e18"/><g fill="${LED}">${band}</g>
      <rect x="18.8" y="16.6" width="26.4" height="3.2" fill="none" stroke="${LED}" stroke-width="0.3" opacity="0.6"/>
      <rect x="17.4" y="16.6" width="1.6" height="3.2" fill="${SIREN_R}"/><rect x="45" y="16.6" width="1.6" height="3.2" fill="${SIREN_B}"/>
      <circle cx="18.2" cy="18.2" r="2.4" fill="${SIREN_R}" opacity="0.25"/><circle cx="45.8" cy="18.2" r="2.4" fill="${SIREN_B}" opacity="0.25"/>
      <circle cx="32" cy="11.8" r="3.4" fill="${LED}" opacity="0.14"/>
      <path d="M32 9.4 L34 10.6 V13 L32 14.2 L30 13 V10.6 Z" fill="none" stroke="${LED}" stroke-width="0.45"/>
      <text x="32" y="13.1" font-size="2.6" font-weight="700" fill="${LED}" text-anchor="middle" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif">警</text>
      <path d="M18.4 19.6 Q32 25.6 45.6 19.6 L46.2 20.6 Q32 27.6 17.8 20.6 Z" fill="#06080c"/>
      ${glow('M17.8 20.6 Q32 27.6 46.2 20.6', SIREN_R, 0.35)}
      <path d="M34 21.8 Q41 21.2 45.2 20.1" stroke="${c.light}" stroke-width="0.45" fill="none" opacity="0.7"/>
      ${kit}`;
  },
};

// --- a riot officer (police variety, 2026-12-10; made more of the city the same day): a domed helmet lit with red and blue strips, a
// helmet camera and an aerial; the visor down, tinted, a HUD reticle on it; a filtered jaw guard; and the riot shield across the chest,
// a hex grid with a light bar along its top and 警察 ("police") in light.
const riot = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null, facialHair: null }),
  hairClip: 'M0 70 H1 V71 H0 Z',
  body: (f, c, id) => `${torso(NAVY, c, id)}
    <path d="M15 51 Q17 47.4 24.6 46.4 L26 48.4 L24 52 L17 53.4 Z" fill="#11172a"/><path d="M49 51 Q47 47.4 39.4 46.4 L38 48.4 L40 52 L47 53.4 Z" fill="${lit('#11172a', c, 0.35)}"/>
    ${glow('M17.6 50.4 L23.6 48.2', SIREN_R, 0.45)}${glow('M46.4 50.4 L40.4 48.2', SIREN_B, 0.45)}`,
  collar: (f, c) => `<path d="M25 43.6 Q32 46.2 39 43.6 L40.2 49.2 Q32 52 23.8 49.2 Z" fill="#11172a"/>
    <path d="M32 45.4 Q36.4 45.2 39 43.6 L40.2 49.2 Q36 50.8 32 51 Z" fill="${lit('#11172a', c, 0.25)}"/>
    ${glow('M25.6 47.6 Q32 50 38.4 47.6', LED, 0.35)}`,
  head: (f, c, id, g, a) => {
    const L = 32 - g.w, R = 32 + g.w, dome = '#141c33';
    const ey = a?.eyeY ?? 29;
    const hex = (x, y) => `<path d="M${x} ${y - 1.6} L${x + 1.4} ${y - 0.8} V${y + 0.8} L${x} ${y + 1.6} L${x - 1.4} ${y + 0.8} V${y - 0.8} Z"/>`;
    const grid = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) grid.push(hex(13.8 + i * 2.8 + (row % 2) * 1.4, 47.4 + row * 2.4));
    return `<path d="M${L - 2.4} 30 C${L - 3.4} 14 ${L + 1} 6.6 32 6.4 C${R - 1} 6.6 ${R + 3.4} 14 ${R + 2.4} 30 L${R - 0.2} 30.6 C${R} 24 ${R - 1} 20.6 ${R - 2} 19.4 H${L + 2} C${L + 1} 20.6 ${L} 24 ${L + 0.2} 30.6 Z" fill="${dome}"/>
      <path d="M32 6.4 C${R - 1} 6.6 ${R + 3.4} 14 ${R + 2.4} 30 L${R - 0.2} 30.6 C${R} 24 ${R - 1} 20.6 ${R - 2} 19.4 H32 Z" fill="${lit(dome, c, 0.3)}"/>
      <path d="M${L + 1.4} 11.4 Q32 7.6 ${R - 1.4} 11.4" stroke="${mix(dome, '#000', 0.4)}" stroke-width="0.6" fill="none"/>
      ${glow(`M${L - 2.2} 25 C${L - 2.6} 18 ${L - 1} 14 ${L + 2} 11.8`, SIREN_R, 0.5)}
      ${glow(`M${R + 2.2} 25 C${R + 2.6} 18 ${R + 1} 14 ${R - 2} 11.8`, SIREN_B, 0.5)}
      <path d="M${R + 1.6} 12.8 L${R + 3.8} 6.4" stroke="#0b0e14" stroke-width="0.6"/><circle cx="${R + 3.8}" cy="6.4" r="0.5" fill="${SIREN_R}"/>
      <rect x="${L - 4.6}" y="17.2" width="3.6" height="3.2" rx="0.4" fill="#0b0e14"/><circle cx="${L - 2.8}" cy="18.8" r="1" fill="${LED}"/><circle cx="${L - 2.8}" cy="18.8" r="2.2" fill="${LED}" opacity="0.2"/>
      <path d="M${L - 1.4} 19.6 Q32 16.4 ${R + 1.4} 19.6 L${R + 1} ${ey + 4.6} Q32 ${ey + 6.6} ${L - 1} ${ey + 4.6} Z" fill="#0a1a2a" opacity="0.62"/>
      <path d="M${L - 1.4} 19.6 Q32 16.4 ${R + 1.4} 19.6" stroke="#dff4ff" stroke-width="0.6" fill="none"/>
      <path d="M${L - 1} ${ey + 4.6} Q32 ${ey + 6.6} ${R + 1} ${ey + 4.6}" stroke="${LED}" stroke-width="0.35" fill="none" opacity="0.8"/>
      <g stroke="${LED}" stroke-width="0.35" fill="none" opacity="0.85"><circle cx="${32 - (a?.eyeGap ?? 4.6)}" cy="${ey}" r="2.6"/><path d="M${32 - (a?.eyeGap ?? 4.6) - 3.6} ${ey} h1.6 M${32 - (a?.eyeGap ?? 4.6) + 2} ${ey} h1.6"/>
        <path d="M${R - 5.6} 22 h4 M${R - 5.6} 23.2 h2.4"/></g>
      <path d="M${R - 5.6} 24.4 h3" stroke="${SIREN_R}" stroke-width="0.5"/>
      <path d="M${R - 4} 20.6 Q${R - 1} 21 ${R + 0.6} 23" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.55"/>
      <path d="M${L + 0.2} 30.6 L${32 - g.c - 1.4} ${g.chin - 1} Q32 ${g.chin + 1.6} ${32 + g.c + 1.4} ${g.chin - 1} L${R - 0.2} 30.6 L${32 + g.j} 36.4 Q32 34.4 ${32 - g.j} 36.4 Z" fill="#1b2236"/>
      <path d="M32 34.9 Q${32 + g.j * 0.7} 35.2 ${32 + g.j} 36.4 L${R - 0.2} 30.6 L${32 + g.c + 1.4} ${g.chin - 1} Q34 ${g.chin + 1} 32 ${g.chin + 1.2} Z" fill="${lit('#1b2236', c, 0.3)}"/>
      <circle cx="${32 - g.j * 0.55}" cy="${(36.4 + g.chin) / 2}" r="1.5" fill="#0b0e14"/><circle cx="${32 - g.j * 0.55}" cy="${(36.4 + g.chin) / 2}" r="0.7" fill="${LED}" opacity="0.8"/>
      <circle cx="${32 + g.j * 0.55}" cy="${(36.4 + g.chin) / 2}" r="1.5" fill="#0b0e14"/><circle cx="${32 + g.j * 0.55}" cy="${(36.4 + g.chin) / 2}" r="0.7" fill="${LED}" opacity="0.8"/>
      <path d="M30 ${(36.4 + g.chin) / 2 - 0.6} h4 M30.4 ${(36.4 + g.chin) / 2 + 0.6} h3.2" stroke="#0b0e14" stroke-width="0.5"/>
      <path d="M14 45.2 L50 43.6 L51 64 H13 Z" fill="${mix('#7fb4d8', c.light, 0.15)}" opacity="0.26"/>
      <g fill="none" stroke="${LED}" stroke-width="0.25" opacity="0.35">${grid.join('')}</g>
      <path d="M14 45.2 L50 43.6" stroke="#0b0e14" stroke-width="1.6"/>
      <path d="M14.4 45.2 L31.8 44.4" stroke="${SIREN_R}" stroke-width="0.9"/><path d="M32.2 44.4 L49.6 43.6" stroke="${SIREN_B}" stroke-width="0.9"/>
      <path d="M14.4 45.2 L31.8 44.4" stroke="${SIREN_R}" stroke-width="2.6" opacity="0.25"/><path d="M32.2 44.4 L49.6 43.6" stroke="${SIREN_B}" stroke-width="2.6" opacity="0.25"/>
      <path d="M36 47.8 L48.6 47.2" stroke="#fff" stroke-width="0.5" opacity="0.35"/>
      <text x="32" y="51.6" font-size="3.4" font-weight="700" fill="${LED}" stroke="${LED}" stroke-width="0.8" stroke-opacity="0.25" text-anchor="middle" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif">警察</text>`;
  },
};

// --- two more police looks (owner, 2026-12-10, with two reference pictures: "can we see a variety of cops like this too"). An officer
// is one of three, by a hash of the unit (policeLook): the patrol officer above (half of them), a tactical officer (three in ten) or a
// faceless officer (one in five).
// The tactical officer: a low ballistic helmet with ear comms and the precinct's 4, clear goggles, a segmented respirator with a grey
// snout, a plate carrier with a POLICE patch, a coiled radio lead up the neck guard, shoulder plates.
const TAC = '#1c1f25';
const tactical = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null, facialHair: null }),
  hairClip: 'M0 70 H1 V71 H0 Z',
  body: (f, c, id) => `${torso(TAC, c, id)}
    <path d="M12.4 52.6 Q12.8 46.6 19.8 45 L23.6 46.8 L22.2 52.8 Z" fill="#2b2f36"/><path d="M14 49 Q15.4 46.8 19.6 45.8" stroke="#4a505a" stroke-width="0.5" fill="none"/>
    <path d="M51.6 52.6 Q51.2 46.6 44.2 45 L40.4 46.8 L41.8 52.8 Z" fill="${lit('#2b2f36', c, 0.35)}"/><path d="M50 49 Q48.6 46.8 44.4 45.8" stroke="${lit('#4a505a', c, 0.5)}" stroke-width="0.5" fill="none"/>
    <path d="M23.4 48.4 H40.6 L40.2 53 H23.8 Z" fill="#202329"/><path d="M32 48.4 H40.6 L40.2 53 H32 Z" fill="${lit('#202329', c, 0.18)}"/>
    <rect x="26.6" y="49.4" width="10.8" height="2.7" fill="#e9ecef"/>
    <text x="32" y="51.45" font-size="2.15" font-weight="800" fill="#0b0d10" text-anchor="middle" font-family="Rajdhani, 'Arial Narrow', sans-serif" letter-spacing="0.1">POLICE</text>
    <path d="M23.6 48.6 H40.4" stroke="#c9d63f" stroke-width="0.45"/>
    <rect x="38.2" y="49.4" width="1.6" height="2.6" fill="#0b0d10"/><circle cx="39" cy="50.1" r="0.35" fill="${SIREN_R}"/>`,
  // A grey neck guard, the coiled lead from the radio up to the ear.
  collar: (f, c) => `<path d="M25.2 40.4 Q32 42.8 38.8 40.4 L39.8 48.4 Q32 51 24.2 48.4 Z" fill="#4e545d"/>
    <path d="M32 42 Q36 41.9 38.8 40.4 L39.8 48.4 Q36 50 32 50.4 Z" fill="${lit('#4e545d', c, 0.3)}"/>
    <path d="M25 44.2 Q32 46.4 39 44.2" stroke="#2a2e35" stroke-width="0.4" fill="none"/>
    <path d="M38.6 49.4 ${Array.from({ length: 7 }, (_, i) => `q1 -0.5 0 -1`).join(' ')}" stroke="#0b0d10" stroke-width="0.9" fill="none"/>`,
  head: (f, c, id, g, a) => {
    const L = 32 - g.w, R = 32 + g.w, ey = a?.eyeY ?? 29;
    const shell = `M${L - 2.2} 25 C${L - 3} 12 ${L + 2} 7.4 32 7.2 C${R - 2} 7.4 ${R + 3} 12 ${R + 2.2} 25 L${R} 25 L${R - 0.6} 20.6 Q32 18.6 ${L + 0.6} 20.6 L${L} 25 Z`;
    const ear = (x, litSide) => `<rect x="${x}" y="22.6" width="4" height="9.6" rx="1" fill="${litSide ? lit('#262a31', c, 0.3) : '#1a1d22'}"/>
      <text x="${x + 2}" y="28.2" font-size="2.6" font-weight="700" fill="#e9ecef" text-anchor="middle" font-family="Rajdhani, sans-serif">4</text>
      <circle cx="${x + 2}" cy="30.6" r="0.4" fill="${litSide ? SIREN_B : SIREN_R}"/>`;
    const goggles = `<path d="M${L - 2.4} ${ey - 1.2} H${L + 0.8} M${R - 0.8} ${ey - 1.2} H${R + 2.4}" stroke="#121418" stroke-width="1.6"/>
      <path d="M${L + 0.4} ${ey - 3.2} Q32 ${ey - 4.4} ${R - 0.4} ${ey - 3.2} L${R - 0.8} ${ey + 2} Q34.6 ${ey + 3} 32 ${ey + 1.2} Q29.4 ${ey + 3} ${L + 0.8} ${ey + 2} Z" fill="${mix('#0d1a22', c.light, 0.35)}" opacity="0.5"/>
      <path d="M${L + 0.4} ${ey - 3.2} Q32 ${ey - 4.4} ${R - 0.4} ${ey - 3.2} L${R - 0.8} ${ey + 2} Q34.6 ${ey + 3} 32 ${ey + 1.2} Q29.4 ${ey + 3} ${L + 0.8} ${ey + 2} Z" fill="none" stroke="#121418" stroke-width="0.9"/>
      <path d="M${R - 5} ${ey - 2.4} Q${R - 2.6} ${ey - 2.6} ${R - 1.6} ${ey - 1}" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.6"/>`;
    const y0 = ey + 3.4, mid = (y0 + g.chin) / 2;
    // The brow guard (owner, 2026-12-10: "close off the forehead maybe with some cameras"): a plate from the helmet's edge down to the
    // goggles, a camera pod in the middle with a lit lens, a small sensor camera either side.
    const top = ey - 3.6;
    const cam = (x, r, ring) => `<circle cx="${x}" cy="${top - 1.9}" r="${r + 0.55}" fill="#121418"/><circle cx="${x}" cy="${top - 1.9}" r="${r}" fill="#05070a" stroke="${ring}" stroke-width="0.3"/>
      <circle cx="${x}" cy="${top - 1.9}" r="${r * 0.45}" fill="${ring}"/><circle cx="${x + r * 0.35}" cy="${top - 1.9 - r * 0.35}" r="${r * 0.2}" fill="#fff" opacity="0.8"/>`;
    const brow = `<path d="M${L - 1} 19.8 Q32 17.4 ${R + 1} 19.8 L${R + 0.6} ${top} Q32 ${top - 1.6} ${L - 0.6} ${top} Z" fill="#23272e"/>
      <path d="M32 17.9 Q${R - 2} 18.4 ${R + 1} 19.8 L${R + 0.6} ${top} Q34 ${top - 1.2} 32 ${top - 1.4} Z" fill="${lit('#23272e', c, 0.3)}"/>
      <path d="M${L - 0.8} ${top} Q32 ${top - 1.6} ${R + 0.8} ${top}" stroke="#121418" stroke-width="0.6" fill="none"/>
      <path d="M${L + 1.2} 20.6 L${L + 3.2} ${top - 0.6} M${R - 1.2} 20.6 L${R - 3.2} ${top - 0.6}" stroke="#121418" stroke-width="0.4"/>
      <rect x="29.4" y="${top - 4.4}" width="5.2" height="4.4" rx="0.6" fill="#16191e" stroke="${lit('#3a3f48', c, 0.3)}" stroke-width="0.35"/>
      <circle cx="32" cy="${top - 1.9}" r="2.6" fill="${LED}" opacity="0.15"/>
      ${cam(32, 1.35, LED)}${cam(L + 4.2, 0.7, SIREN_R)}${cam(R - 4.2, 0.7, SIREN_B)}`;
    const mask = `<path d="M${L + 0.2} ${y0} Q32 ${ey + 1.8} ${R - 0.2} ${y0} L${32 + g.j + 1.2} 40.2 L${32 + g.c + 0.8} ${g.chin + 0.4} Q32 ${g.chin + 1.8} ${32 - g.c - 0.8} ${g.chin + 0.4} L${32 - g.j - 1.2} 40.2 Z" fill="#262a31"/>
      <path d="M32 ${ey + 2.6} Q${R - 3} ${ey + 2.8} ${R - 0.2} ${y0} L${32 + g.j + 1.2} 40.2 L${32 + g.c + 0.8} ${g.chin + 0.4} Q34 ${g.chin + 1.4} 32 ${g.chin + 1.6} Z" fill="${lit('#262a31', c, 0.25)}"/>
      <path d="M${L + 1.6} ${y0 + 2.4} L${L + 4} ${mid} M${R - 1.6} ${y0 + 2.4} L${R - 4} ${mid}" stroke="#121418" stroke-width="0.5"/>
      <path d="M28.6 ${y0 + 1} H35.4 L36.6 ${mid} L34.6 ${g.chin - 0.4} H29.4 L27.4 ${mid} Z" fill="#9da4ad"/>
      <path d="M32 ${y0 + 1} H35.4 L36.6 ${mid} L34.6 ${g.chin - 0.4} H32 Z" fill="${lit('#9da4ad', c, 0.3)}"/>
      <path d="M29.4 ${y0 + 2.6} h5.2 M29 ${y0 + 3.8} h6" stroke="#2a2e35" stroke-width="0.45"/>
      <circle cx="32" cy="${mid + 1.4}" r="1.6" fill="#2a2e35"/><circle cx="32" cy="${mid + 1.4}" r="0.8" fill="#121418"/>
      <circle cx="${R - 2.6}" cy="${y0 + 2}" r="0.45" fill="${SIREN_R}"/>`;
    return `<g class="cop-tactical">${ear(L - 3.4, false)}${ear(R - 0.6, true)}
      <path d="${shell}" fill="${TAC}"/>
      <path d="M32 7.2 C${R - 2} 7.4 ${R + 3} 12 ${R + 2.2} 25 L${R} 25 L${R - 0.6} 20.6 Q34 18.8 32 18.8 Z" fill="${lit(TAC, c, 0.28)}"/>
      <path d="M${L - 1.6} 17 Q32 13.8 ${R + 1.6} 17" stroke="#2f343c" stroke-width="0.8" fill="none"/>
      <path d="M${L + 2} 11 Q32 8.4 ${R - 2} 11" stroke="${lit('#2f343c', c, 0.4)}" stroke-width="0.4" fill="none"/>
      ${brow}
      ${goggles}${mask}</g>`;
  },
};

// The faceless officer: a full black helmet over the whole head, a dark faceplate, the siren built in as two light bars (blue on the
// left, red on the right), a serial in bars on the brow, cyan lights at the cheeks; segmented armour at the neck, a chest plate with 警.
const SENT = '#0f1218';
const sentinel = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null, facialHair: null, earring: false }),
  hairClip: 'M0 70 H1 V71 H0 Z',
  body: (f, c, id) => `${torso('#111318', c, id)}
    <path d="M13.4 52.4 Q14 47.2 21 45.6 L24.4 47.4 L23 52.8 Z" fill="#1d2128"/><path d="M50.6 52.4 Q50 47.2 43 45.6 L39.6 47.4 L41 52.8 Z" fill="${lit('#1d2128', c, 0.3)}"/>
    <path d="M24 47.6 Q32 45.6 40 47.6 L39.2 53 H24.8 Z" fill="#262b33"/>
    <path d="M25.6 50.4 L29.4 52.4 M38.4 50.4 L34.6 52.4 M27.4 49 L30.2 50.4 M36.6 49 L33.8 50.4" stroke="#8d949e" stroke-width="0.7"/>
    <path d="M19.6 48.4 L24.2 47.6 L24.4 51.2 L20 52 Z" fill="#14171d" stroke="${lit('#3a404a', c, 0.3)}" stroke-width="0.35"/>
    <text x="22.1" y="50.9" font-size="2.4" font-weight="700" fill="${LED}" text-anchor="middle" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif">警</text>`,
  collar: (f, c) => `<path d="M26.4 40.4 Q32 42.6 37.6 40.4 L38.8 49.4 Q32 52.4 25.2 49.4 Z" fill="#3a3f48"/>
    <path d="M32 41.9 Q35.4 41.8 37.6 40.4 L38.8 49.4 Q35.4 51.4 32 51.8 Z" fill="${lit('#3a3f48', c, 0.3)}"/>
    <path d="M26 42.8 Q32 44.8 38 42.8 M25.8 45 Q32 47 38.2 45 M25.6 47.2 Q32 49.4 38.4 47.2" stroke="#1a1d23" stroke-width="0.5" fill="none"/>`,
  // An angular shell (owner, 2026-12-10: "less round and more robust shaped on the outline"): a flat crown with chamfered corners and a
  // centre fin, a raised brow ridge, cheek guards that flare past the ears with vents, a squared chin.
  head: (f, c, id, g) => {
    // The jaw kept inside the shoulders (owner, 2026-12-11: "jaw slightly narrower"): the guards flare at the ears, then taper.
    const L = 32 - g.w, R = 32 + g.w, jx = g.j + 1.8, cx = g.c + 1.8, chin = g.chin, ear = g.w + 3.8, jaw = g.w + 2.8;
    const pts = (side) => [[32 + side * 4.4, 6.2], [32 + side * (g.w - 0.6), 8.6], [32 + side * (g.w + 3.8), 14.4], [32 + side * ear, 25],
      [32 + side * jaw, 33.4], [32 + side * jx, 41], [32 + side * cx, chin + 1.2]];
    const right = pts(1), left = pts(-1);
    const shell = `M${[...left, [32 - cx + 0.6, chin + 2.4], [32 + cx - 0.6, chin + 2.4], ...right.slice().reverse()].map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} Z`;
    const litSide = `M32 6.2 L${right.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} L${(32 + cx - 0.6).toFixed(2)} ${chin + 2.4} L32 ${chin + 2.4} Z`;
    // The cheek guards: a raised plate each side from the ear down to the jaw.
    const guard = (side) => `M${32 + side * (g.w - 0.4)} 22 L${32 + side * ear} 25 L${32 + side * jaw} 33.4 L${32 + side * jx} 41 L${32 + side * (g.j + 0.2)} 37.6 L${32 + side * (g.w - 0.8)} 30 Z`;
    const vents = (side) => [0, 1, 2].map((i) => `<path d="M${32 + side * (g.w + 1.2)} ${30.6 + i * 1.5} l${side * 1.6} 0.5" stroke="#05070a" stroke-width="0.55"/>`).join('');
    const plate = `M${L + 1} 19.6 L${R - 1} 19.6 L${R - 0.6} 29 L${32 + g.j - 0.6} 36.4 L32 39.4 L${32 - g.j + 0.6} 36.4 L${L + 0.6} 29 Z`;
    const bars = Array.from({ length: 11 }, (_, i) => `<rect x="${(28.6 + i * 0.62).toFixed(2)}" y="12.2" width="${[0.3, 0.18, 0.4, 0.18, 0.3][i % 5]}" height="1.7"/>`).join('');
    const bolt = (x, y) => `<circle cx="${x}" cy="${y}" r="0.5" fill="#05070a"/><circle cx="${x + 0.15}" cy="${y - 0.15}" r="0.2" fill="${lit('#3a4250', c, 0.4)}"/>`;
    // The faceplate is glossy, like black glass (owner, 2026-12-10: "can the black be shinier like glass … just the glass not the
    // outer part"): a smoked-glass gradient, white streaks clipped to it, the city light along its lit edge. The shell stays matte.
    return `<defs><linearGradient id="${id}fp" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#26324a"/><stop offset="0.35" stop-color="#080b12"/><stop offset="1" stop-color="#010203"/></linearGradient>
      <clipPath id="${id}fc"><path d="${plate}"/></clipPath></defs>
      <g class="cop-faceless"><path d="${shell}" fill="${SENT}"/>
      <path d="${litSide}" fill="${lit(SENT, c, 0.22)}"/>
      <path d="M${L + 0.4} 9.2 L32 7.4 L${R - 0.4} 9.2" stroke="${lit('#2a3140', c, 0.3)}" stroke-width="0.4" fill="none"/>
      <path d="M30.6 6.4 H33.4 L33 10.6 H31 Z" fill="#1a1f28"/><path d="M32 6.4 H33.4 L33 10.6 H32 Z" fill="${lit('#1a1f28', c, 0.35)}"/>
      <path d="M${L - 3} 16.6 L32 14.8 L${R + 3} 16.6 L${R + 3.2} 19 L32 17.2 L${L - 3.2} 19 Z" fill="#1b2029"/>
      <path d="M32 14.8 L${R + 3} 16.6 L${R + 3.2} 19 L32 17.2 Z" fill="${lit('#1b2029', c, 0.3)}"/>
      <path d="${guard(-1)}" fill="#161a21"/><path d="${guard(1)}" fill="${lit('#161a21', c, 0.3)}"/>
      ${vents(-1)}${vents(1)}${bolt(L - 1.6, 24.4)}${bolt(R + 1.6, 24.4)}${bolt(32 - g.j - 1.4, 38.2)}${bolt(32 + g.j + 1.4, 38.2)}
      <path d="M${32 - cx + 1} ${chin - 0.4} H${32 + cx - 1}" stroke="#05070a" stroke-width="0.5"/>
      <path d="${plate}" fill="url(#${id}fp)" stroke="#3a4560" stroke-width="0.4"/>
      <g clip-path="url(#${id}fc)">
        <path d="M${L - 2} 27 L${L + 6} 19 L${L + 9.4} 19 L${L + 1.4} 27 Z" fill="#fff" opacity="0.32"/>
        <path d="M${L + 2.6} 26 L${L + 10.6} 18 L${L + 11.8} 18 L${L + 3.8} 26 Z" fill="#fff" opacity="0.2"/>
        <path d="M${R - 6} 40 L${R + 2} 28 L${R + 2} 40 Z" fill="${c.light}" opacity="0.16"/>
        <path d="M${L} 21.2 H${R}" stroke="${SIREN_R}" stroke-width="0.35" opacity="0.35"/>
      </g>
      <path d="M32 19.6 V39.2" stroke="#161b24" stroke-width="0.4"/>
      <path d="M${R - 1.2} 21 L${R - 1} 28.8 L${32 + g.j - 0.8} 35.8" stroke="${c.light}" stroke-width="0.8" fill="none" opacity="0.8"/>
      <circle cx="${L + 3.4}" cy="21.6" r="0.45" fill="#fff"/>
      ${glow(`M${L + 1.6} 10 L${L + 2.8} 16`, SIREN_B, 0.9)}${glow(`M${R - 1.6} 10 L${R - 2.8} 16`, SIREN_R, 0.9)}
      <g fill="#c9d0da" opacity="0.8">${bars}</g>
      <circle cx="${L + 2.4}" cy="30.4" r="0.5" fill="${LED}"/><circle cx="${L + 2.6}" cy="32" r="0.5" fill="${LED}"/>
      <circle cx="${R - 2.4}" cy="30.4" r="0.5" fill="${LED}"/><circle cx="${R - 2.6}" cy="32" r="0.5" fill="${LED}"/>
      <circle cx="${L + 2.5}" cy="31.2" r="1.8" fill="${LED}" opacity="0.18"/><circle cx="${R - 2.5}" cy="31.2" r="1.8" fill="${LED}" opacity="0.18"/></g>`;
  },
};
/** Which of the three an officer wears: a hash of the unit, so each officer keeps theirs. */
export const POLICE_LOOKS = ['patrol', 'tactical', 'faceless'];
export const policeLook = (id) => { const h = hash(`${id}|police`) % 10; return h < 5 ? 'patrol' : h < 8 ? 'tactical' : 'faceless'; };
const POLICE_OUTFITS = { patrol: police, tactical, faceless: sentinel };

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

// --- a security officer (corp: the district's own at Glass Heights and the Silt): a dark suit, white shirt and tie, an earpiece ------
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

// --- a big raid's bosses and the Silver Fan's own raiders (2026-12-15; the owner's picks from docs/mockups/2026-12-15-gang-bosses/;
// WORLD.md, power map).
// --- The Red Pole (紅棍), the Red Lanterns' fighter. The enforcer's red and gold, worn heavier: a red silk jacket with black frog
// buttons and a high collar, a dragon inked up the neck, the hilt of a broad blade (a dao, its grip wrapped in red cord) over the left
// shoulder, and a gold lantern pin. Scarred, shaved at the sides, no shades: the Red Pole wants to be seen.
const RED = '#7a1420', GOLD = '#f2b544', LANTERN = '#e0303e', SILVER = '#c9d2dc';
const redPole = {
  face: (f) => ({ ...plain(f), hair: ['buzz', 'undercut', 'bald'][hash(`${f.skin}|${f.hair}|rp`) % 3], marking: 'tattoo', stubble: true, glasses: false, splitDye: null }),
  body: (f, c, id) => `${torso(RED, c, id)}
    <path d="M30.6 47 L32 64 H33.4 L34.8 47 Z" fill="${mix(RED, '#000', 0.45)}"/>
    ${[50.4, 54.2, 58].map((y) => `<path d="M28.8 ${y} H36.6" stroke="#0b0c10" stroke-width="0.9" stroke-linecap="round"/><circle cx="28.8" cy="${y}" r="0.55" fill="#0b0c10"/><circle cx="36.6" cy="${y}" r="0.55" fill="#0b0c10"/>`).join('')}
    <path d="M41 48 Q45.6 49.6 49 53.4" stroke="${lit(RED, c, 0.65)}" stroke-width="0.6" fill="none" opacity="0.85"/>
    <path d="M14 52.6 Q18.6 49.2 24 48" stroke="${mix(RED, '#e8c27a', 0.35)}" stroke-width="0.35" fill="none" opacity="0.6"/>
    <g transform="translate(15.4 39) rotate(-22)">
      <rect x="-1.15" y="0" width="2.3" height="9.6" rx="0.5" fill="#1a1012"/>
      ${[1.2, 3, 4.8, 6.6, 8.4].map((y) => `<path d="M-1.15 ${y} L1.15 ${y + 1.1}" stroke="${LANTERN}" stroke-width="0.75"/>`).join('')}
      <path d="M-2.6 9.6 H2.6 L2.2 11 H-2.2 Z" fill="${GOLD}"/><path d="M-2.6 9.6 H2.6" stroke="#fff3c4" stroke-width="0.25"/>
      <circle cy="-0.9" r="1.1" fill="${GOLD}"/><path d="M0 -2 Q1.6 -4 0.4 -6" stroke="${LANTERN}" stroke-width="0.5" fill="none"/>
    </g>
    <g transform="translate(43.4 51.4)"><path d="M0 -1.3 Q1.3 -1.3 1.3 0 Q1.3 1.4 0 1.4 Q-1.3 1.4 -1.3 0 Q-1.3 -1.3 0 -1.3 Z" fill="${LANTERN}"/><path d="M-0.5 -1.8 h1 M-0.5 1.9 h1" stroke="${GOLD}" stroke-width="0.45"/><circle r="2.6" fill="#ff3d5f" opacity="0.2"/></g>`,
  // The mandarin collar standing open, and the dragon's coils climbing out of it up the shadow side of the neck.
  collar: (f, c) => `<path d="M25.6 44 L27.8 47.6 L24.6 50 L22.4 47.2 Z" fill="${mix(RED, SHADOW, 0.25)}"/>
    <path d="M38.4 44 L36.2 47.6 L39.4 50 L41.6 47.2 Z" fill="${lit(RED, c, 0.45)}"/>
    <path d="M38.4 44 L36.2 47.6" stroke="${GOLD}" stroke-width="0.35"/><path d="M25.6 44 L27.8 47.6" stroke="${mix(GOLD, SHADOW, 0.4)}" stroke-width="0.35"/>
    <path d="M28.6 47.4 C27.4 44.6 30.2 43.4 29 40.6 C28.2 38.8 29.8 37.8 29.4 36.4" stroke="#1d4a5a" stroke-width="0.9" fill="none" opacity="0.85"/>
    <path d="M28.6 47.4 C27.4 44.6 30.2 43.4 29 40.6" stroke="${mix('#1d4a5a', '#ff3d5f', 0.4)}" stroke-width="0.3" fill="none" stroke-dasharray="0.5 0.6"/>
    <path d="M29.4 36.4 l-0.9 -0.7 M29.4 36.4 l0.8 -0.9" stroke="#1d4a5a" stroke-width="0.5"/>`,
  head: (f, c, id, g, a) => {
    const ey = a?.eyeY ?? 29, gap = a?.eyeGap ?? 4.6;
    // A scar through the shadow-side brow, and a red cord tied round the head.
    return `<path d="M${32 - gap - 2.4} ${ey - 5.4} L${32 - gap + 1.2} ${ey + 2.6}" stroke="${mix('#c48a7a', SHADOW, 0.2)}" stroke-width="0.6" opacity="0.85"/>
      <path d="M${32 - g.w - 0.6} 20.6 Q32 18.2 ${32 + g.w + 0.6} 20.6" stroke="${LANTERN}" stroke-width="0.9" fill="none"/>
      <path d="M${32 + g.w + 0.2} 20.4 l2 2.6 M${32 + g.w + 0.2} 20.4 l2.6 1.2" stroke="${LANTERN}" stroke-width="0.6"/>`;
  },
};

// --- The White Paper Fan (白紙扇), the Silver Fan Circle's strategist. A pale silver changshan with a high collar and knotted buttons,
// round wire glasses with a ledger running on the lit lens, and a folded paper fan held up at the chest, its silver ribs catching the
// light. Neat hair, no tattoo: the books are the weapon.
const PALE = '#d9dde3';
const whiteFan = {
  face: (f) => ({ ...plain(f), marking: 'none', stubble: false, glasses: false, splitDye: null, chrome: null, circuit: null, hair: ['short', 'slick', 'side'].includes(f.hair) ? f.hair : 'slick' }),
  body: (f, c, id) => `${torso(PALE, c, id)}
    <path d="M32.6 47.4 C36 50 38.2 52.6 39.6 56" stroke="${mix(PALE, SHADOW, 0.35)}" stroke-width="0.4" fill="none"/>
    ${[[35.4, 50.4], [37.6, 53.2]].map(([x, y]) => `<path d="M${x - 1.2} ${y} h2.4" stroke="#5c6470" stroke-width="0.5"/><circle cx="${x - 1.4}" cy="${y}" r="0.45" fill="#5c6470"/>`).join('')}
    <g transform="translate(24.4 50.6) rotate(-14)">
      <path d="M-1.6 7 L-5.6 -4.4 Q0 -7 5.6 -4.4 L1.6 7 Z" fill="#f4f1ea"/>
      ${[-4, -2, 0, 2, 4].map((x) => `<path d="M0 7 L${x * 1.3} -5.2" stroke="${mix(SILVER, c.light, 0.3)}" stroke-width="0.32"/>`).join('')}
      <path d="M-5.6 -4.4 Q0 -7 5.6 -4.4" stroke="${lit(SILVER, c, 0.5)}" stroke-width="0.45" fill="none"/>
      <path d="M-1.2 -1.6 Q0 -2.6 1.2 -1.6 M-0.6 0.4 h1.2" stroke="#2b2f38" stroke-width="0.35" fill="none" opacity="0.7"/>
      <circle cy="7" r="0.8" fill="${SILVER}"/>
    </g>
    <g transform="translate(43.6 51)"><path d="M0 1.6 L-1.8 -1.2 Q0 -2.2 1.8 -1.2 Z" fill="${SILVER}"/><path d="M0 1.6 L0 -1.8 M0 1.6 L-1 -1.6 M0 1.6 L1 -1.6" stroke="#8a95a3" stroke-width="0.2"/><circle cx="0" cy="-0.4" r="2.6" fill="${c.light}" opacity="0.15"/></g>`,
  collar: (f, c) => `<path d="M26.4 42.6 H37.6 L37.4 46.6 Q32 48.4 26.6 46.6 Z" fill="${mix(PALE, SHADOW, 0.12)}"/>
    <path d="M32 42.6 H37.6 L37.4 46.6 Q34.6 47.6 32 47.6 Z" fill="${lit(PALE, c, 0.3)}"/>
    <path d="M26.4 42.6 H37.6" stroke="${SILVER}" stroke-width="0.4"/>`,
  head: (f, c, id, g, a) => {
    const ey = a?.eyeY ?? 29, gap = a?.eyeGap ?? 4.6;
    const rim = (x) => `<circle cx="${x}" cy="${ey}" r="2.9" fill="none" stroke="#b9c2cc" stroke-width="0.45"/>`;
    return `${rim(32 - gap)}${rim(32 + gap)}<path d="M${32 - gap + 2.9} ${ey} Q32 ${ey - 1} ${32 + gap - 2.9} ${ey}" stroke="#b9c2cc" stroke-width="0.4" fill="none"/>
      <path d="M${32 - gap - 2.9} ${ey - 0.4} L${32 - g.w} ${ey - 1}" stroke="#b9c2cc" stroke-width="0.4"/><path d="M${32 + gap + 2.9} ${ey - 0.4} L${32 + g.w} ${ey - 1}" stroke="#b9c2cc" stroke-width="0.4"/>
      <circle cx="${32 + gap}" cy="${ey}" r="2.6" fill="${c.light}" opacity="0.16"/>
      ${[-1.2, 0, 1.2].map((dy, i) => `<path d="M${32 + gap - 1.6} ${ey + dy} h${[2.4, 1.6, 2][i]}" stroke="${c.light}" stroke-width="0.28" opacity="0.85"/>`).join('')}`;
  },
};

// --- A Silver Fan collector: the Circle's own raider (instead of borrowing the Red Lanterns' enforcers). A charcoal suit jacket over a
// black high neck, the silver fan pin on the lapel, a card reader on a lanyard with a debt total lit on its screen, an earpiece.
const CHARCOAL = '#2a2d34';
const collector = {
  face: (f) => ({ ...plain(f), glasses: false, splitDye: null }),
  body: (f, c, id) => `${torso(CHARCOAL, c, id)}
    <path d="M26.6 46 L32 54 L37.4 46 L36.4 64 H27.6 Z" fill="#0e0f13"/>
    <path d="M26.6 46 L22.4 50 L27.6 64 H29 Z" fill="${mix(CHARCOAL, SHADOW, 0.3)}"/><path d="M37.4 46 L41.6 50 L36.4 64 H35 Z" fill="${lit(CHARCOAL, c, 0.3)}"/>
    <g transform="translate(39.6 50.4)"><path d="M0 1.3 L-1.5 -1 Q0 -1.8 1.5 -1 Z" fill="${SILVER}"/><circle cy="-0.2" r="2.2" fill="${c.light}" opacity="0.14"/></g>
    <path d="M28.6 47 L30.4 56.6 M35.4 47 L33.6 56.6" stroke="#c9b27a" stroke-width="0.35"/>
    <rect x="29.4" y="55.8" width="5.2" height="3.6" rx="0.4" fill="#14161b"/><rect x="30" y="56.4" width="4" height="1.6" fill="${GOLD}" opacity="0.85"/>
    <path d="M30.4 57.2 h2.8" stroke="#2a1a05" stroke-width="0.3"/>`,
  collar: (f, c) => `<path d="M27.2 43.4 H36.8 L36.6 47.2 Q32 48.4 27.4 47.2 Z" fill="#0e0f13"/><path d="M32 43.4 H36.8 L36.6 47.2 Q34.4 48 32 48 Z" fill="${lit('#0e0f13', c, 0.18)}"/>`,
  head: (f, c, id, g) => `<path d="M${32 + g.w + 0.4} 28 q1.4 1.4 0.2 3.4" stroke="#14161b" stroke-width="1" fill="none"/>${glow(`M${32 + g.w + 0.9} 29.2 v0.4`, c.light, 0.5)}`,
};

// --- The wreckers (2026-12-31), the Lucky Tide's own enemies: a hard hat with a lamp and a respirator over orange overalls with bright braces; a
// cutter's face is behind a welding mask; the Shipbreaker is their boss, in a helmet of ship's steel with two lamps and a grille to breathe through.
const ORANGE = '#c2561c', HIDE = '#4a3428', HULL = '#8a3324';
const braces = (col) => `<path d="M21 48.6 L25 47.6 L26.4 64 H22 Z M39 47.6 L43 48.6 L42 64 H37.6 Z" fill="${col}"/>`;
const wrecker = {
  face: (f) => ({ ...plain(f), mask: null, splitDye: null, glasses: false, facialHair: null }), hairClip: 'M0 19 H64 V64 H0 Z',
  body: (f, c, id) => `${torso(ORANGE, c, id)}${braces('#e8ff6a')}<path d="M14 58 H50 V61 H14 Z" fill="#e8ff6a" opacity="0.9"/>`,
  collar: (f, c) => `<path d="M25.6 44.4 L31.4 50 L29 53 L23 47.4 Z" fill="${mix(ORANGE, SHADOW, 0.3)}"/><path d="M38.4 44.4 L32.6 50 L35 53 L41 47.4 Z" fill="${lit(ORANGE, c, 0.3)}"/>`,
  head: (f, c, id, g) => { const L = 32 - g.w, R = 32 + g.w; return `<path d="M${L + 1} 34 Q32 31 ${R - 1} 34 L${R - 2} ${g.chin - 1} Q32 ${g.chin + 3} ${L + 2} ${g.chin - 1} Z" fill="#2b2f38"/><path d="M32 32.4 Q${R - 4} 32.6 ${R - 1} 34 L${R - 2} ${g.chin - 1} Q${R - 5} ${g.chin + 1} 32 ${g.chin + 1.4} Z" fill="${lit('#2b2f38', c, 0.3)}"/>
    ${[L + 2.6, R - 2.6].map((x) => `<circle cx="${x}" cy="38" r="2.9" fill="#59616f"/><circle cx="${x}" cy="38" r="1.5" fill="#ff8a4a"/>`).join('')}
    <path d="M${L - 2} 19.6 C${L - 2} 8 ${L + 4} 5 32 5 C${R - 4} 5 ${R + 2} 8 ${R + 2} 19.6 Z" fill="#ffc53d"/><path d="M32 5 C${R - 4} 5 ${R + 2} 8 ${R + 2} 19.6 H34 Z" fill="${lit('#ffc53d', c, 0.4)}"/><path d="M29.6 5 H34.4 V18 H29.6 Z" fill="#e0a42a"/>
    <path d="M${L - 4} 18.6 Q32 15.4 ${R + 4} 18.6 L${R + 3.4} 21 Q32 18.4 ${L - 3.4} 21 Z" fill="#c98a1e"/><rect x="28.6" y="9.6" width="6.8" height="5" fill="#1c2028"/><circle cx="32" cy="12.1" r="2" fill="#fffbe0"/><circle cx="32" cy="12.1" r="4.4" fill="#ffe08a" opacity="0.28"/>`; },
};
const cutter = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null, facialHair: null, earring: false, hair: 'bald' }),
  body: (f, c, id) => `${torso(HIDE, c, id)}<path d="M23 47 H41 L43 64 H21 Z" fill="#6b4632"/><path d="M32 47 H41 L43 64 H32 Z" fill="${lit('#6b4632', c, 0.25)}"/><path d="M23.4 50 H40.8 M22.4 57 H42" stroke="#b8794a" stroke-width="0.5" stroke-dasharray="1.2 0.8"/>`,
  collar: () => '<path d="M25 44 H39 L40 48.6 Q32 51 24 48.6 Z" fill="#211a16"/>',
  head: (f, c, id, g) => { const L = 32 - g.w - 1.6, R = 32 + g.w + 1.6, y = g.chin; return `<path d="M${L - 1} 26 C${L - 1} 9 ${L + 4} 6 32 6 C${R - 4} 6 ${R + 1} 9 ${R + 1} 26 Z" fill="#5a3a2a"/><path d="M${L} 17 Q32 13 ${R} 17 L${R - 0.6} 33 L${R - 5} ${y + 2} Q32 ${y + 4.6} ${L + 5} ${y + 2} L${L + 0.6} 33 Z" fill="#8a5238"/><path d="M32 15 Q${R - 4} 15.4 ${R} 17 L${R - 0.6} 33 L${R - 5} ${y + 2} Q${R - 8} ${y + 3.6} 32 ${y + 3.4} Z" fill="${lit('#8a5238', c, 0.35)}"/>
    <rect x="${L + 3}" y="23" width="${R - L - 6}" height="8" rx="0.8" fill="#06110c"/>${glow(`M${L + 5} 27 H${R - 5}`, '#7dffb0', 1.1)}<path d="M${L + 6} 38 H${R - 6} M${L + 7} 40.6 H${R - 7}" stroke="#4a2a1c" stroke-width="0.8"/>${[L + 0.6, R - 0.6].map((x) => `<circle cx="${x}" cy="22" r="2" fill="#c9a45e"/>`).join('')}`; },
};
const breaker = {
  face: (f) => ({ ...plain(f), mask: null, glasses: false, visor: false, chrome: 'none', halfFace: false, splitDye: null, facialHair: null, earring: false, hair: 'bald' }),
  body: (f, c, id) => `${torso(HULL, c, id)}<path d="M4 64 C5 51 13 45.6 23 46 L21 64 Z" fill="#b8492f"/><path d="M60 64 C59 51 51 45.6 41 46 L43 64 Z" fill="${lit('#b8492f', c, 0.35)}"/><path d="M21 56 H43 V61 H21 Z" fill="#ffc53d"/><path d="M22 56h4l-3 5h-2v-2ZM29 56h4l-3 5h-4ZM36 56h4l-3 5h-4Z" fill="#1a1412"/><path d="M8 54 L20 49 M56 54 L44 49" stroke="#ff8a5a" stroke-width="0.6"/>`,
  collar: () => '<path d="M23 43 H41 L43 49 Q32 53 21 49 Z" fill="#2b2f38"/><path d="M24 46.4 Q32 49.4 40 46.4" stroke="#59616f" stroke-width="0.8" fill="none"/>',
  head: (f, c, id, g) => { const L = 32 - g.w - 2.4, R = 32 + g.w + 2.4, y = g.chin; return `<path d="M${L} ${y - 2} C${L - 2} 12 ${L + 4} 7 32 7 C${R - 4} 7 ${R + 2} 12 ${R} ${y - 2} L${R - 5} ${y + 4} H${L + 5} Z" fill="#7a2e20"/><path d="M32 7 C${R - 4} 7 ${R + 2} 12 ${R} ${y - 2} L${R - 5} ${y + 4} H32 Z" fill="${lit('#7a2e20', c, 0.32)}"/><path d="M30.6 7 H33.4 V22 H30.6 Z" fill="#b8492f"/>
    <path d="M${L + 2} 24 L${R - 2} 24 L${R - 4} 32 H${L + 4} Z" fill="#0c0706"/>${glow(`M${L + 5} 28 H${R - 5}`, '#ff6a3d', 1.3)}<path d="M${L + 6} 34.6 H${R - 6} L${R - 8} ${y + 2} H${L + 8} Z" fill="#2b2f38"/>${[-4, -1.4, 1.4, 4].map((x) => `<path d="M${32 + x} 36 V${y + 0.6}" stroke="#8a94a6" stroke-width="0.9"/>`).join('')}
    ${[L + 3.4, R - 3.4].map((x) => `<rect x="${x - 3}" y="6" width="6" height="6.4" rx="0.8" fill="#2b2f38"/><circle cx="${x}" cy="9.2" r="2.3" fill="#fff6cf"/><circle cx="${x}" cy="9.2" r="5.4" fill="#ffe08a" opacity="0.28"/>`).join('')}`; },
};

/** The outfit a human enemy of this kind wears, or null (a kind with no uniform keeps the plain portrait). */
export function foeOutfit(kind, id) {
  switch (kind) {
    case 'police': return POLICE_OUTFITS[policeLook(id)];
    case 'riotPolice': return riot;
    case 'secforce': return secforce;
    case 'corp': return corp;
    case 'enforcer': return enforcer;
    case 'collector': return collector;
    case 'wrecker': return wrecker;
    case 'cutter': return cutter;
    case 'breaker': return breaker;
    case 'redPole': return redPole;
    case 'whiteFan': return whiteFan;
    case 'hired': return hired(hash(`${id}|outfit`));
    default: return null;
  }
}
export const UNIFORMED = ['police', 'riotPolice', 'secforce', 'corp', 'enforcer', 'hired', 'collector', 'wrecker', 'cutter', 'breaker', 'redPole', 'whiteFan'];

/** A human enemy's portrait in their side's uniform (the crew's face, ui/art.js portrait, under it). */
export function foePortrait(id, kind, { name, age, size }) {
  return portrait({ id, name, age }, { size, outfit: foeOutfit(kind, id) });
}
