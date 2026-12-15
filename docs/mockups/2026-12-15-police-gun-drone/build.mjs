// Mockup (2026-12-15): the police gun drone, the boss of a big police raid, in three looks; and the people's lighting tried on
// every machine. Owner: "give police their own version" of the gun drone; "the riot officer and patrol both look very detailed in
// a better way whereas the hound, gun drone and police [spotter] seem more blocky".
//
//   node docs/mockups/2026-12-15-police-gun-drone/build.mjs   (writes index.html and sheet.png beside this file)
//
// A: today's machine style, in police livery (a repaint).
// B: the same shapes lit like a person (ART.md "Lighting recipe"): the left in navy shadow, a rim of the city light down the right,
//    a halo on every light. Done as one layer over the drawing, so the same pass can go over every machine (shown below).
// C: B, redrawn with curved armour and more detail: panel seams, bolts, the chequered band and light bar, rain on the shell, scuffs.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { machinePortrait } from '../../../src/ui/machineart.js';
import { foePortrait } from '../../../src/ui/foeart.js';

const here = new URL('.', import.meta.url).pathname;
const NAVY = '#1b2340';
const SIREN_R = '#ff3d5f', SIREN_B = '#3d7bff';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
let uid = 0;
const stencil = (x, y, text, size, fill) => `<text x="${x}" y="${y}" font-size="${size}" font-family="'Noto Sans TC','PingFang HK',sans-serif" font-weight="700" fill="${fill}" text-anchor="middle">${text}</text>`;
const glow = (d, colour, w, halo = 3) => `<path d="${d}" stroke="${colour}" stroke-width="${w * halo}" fill="none" opacity=".22" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const frame = (light, id, inner, size) => `<svg viewBox="9 6 46 46" width="${size}" height="${size}" aria-hidden="true">
  <defs><linearGradient id="${id}bg" x1="1" x2="0"><stop offset="0" stop-color="${light}" stop-opacity=".28"/><stop offset=".65" stop-color="${light}" stop-opacity="0"/></linearGradient></defs>
  <rect width="64" height="64" fill="#0d1016"/><rect width="64" height="64" fill="url(#${id}bg)"/>${inner}</svg>`;

/** The people's light over any drawing: navy shadow on the left, the city light as a rim on the right, masked to the drawing. */
function lit(inner, light, id) {
  return `<defs>
    <filter id="${id}white"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><g filter="url(#${id}white)">${inner}</g></mask>
    <linearGradient id="${id}shade" x1="0" x2="1"><stop offset="0" stop-color="${NAVY}" stop-opacity=".78"/><stop offset=".55" stop-color="${NAVY}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}rim" x1="0" x2="1"><stop offset=".6" stop-color="${light}" stop-opacity="0"/><stop offset="1" stop-color="${light}" stop-opacity=".9"/></linearGradient>
    <radialGradient id="${id}top" cx=".62" cy=".18" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  ${inner}
  <g mask="url(#${id}m)">
    <rect width="64" height="64" fill="url(#${id}shade)"/>
    <rect width="64" height="64" fill="url(#${id}rim)" style="mix-blend-mode:screen"/>
    <rect width="64" height="64" fill="url(#${id}top)" style="mix-blend-mode:screen"/>
  </g>`;
}

/** The gun drone's shapes (ui/machineart.js gunDrone), in police livery: navy shell, the chequered band, the light bar, 警察. */
function policeGunDrone(light, id, { curved = false, detail = false } = {}) {
  const shell = '#1e2a46';
  const steel = mix(shell, '#9fb2c8', .42);
  const rim = mix(steel, curved ? light : '#dfe6ee', curved ? .5 : .55);
  const shade = mix(shell, NAVY, .42);
  const armor = `url(#${id}armor)`;
  const leg = `<path d="M16 27.5 21 28.6 21.5 32.7 17.7 37.6 18.2 42.2 17.1 44 12.6 43.5 13.3 39.5 11.7 36.4 12.8 30.5Z" fill="#3a4a62"/>
    <path d="${curved ? 'M20.8 28.8C18.5 27.6 15.6 27.4 13.2 30.4 11.8 32.4 11.6 35.4 13.55 39.1 15 39.6 16.6 38.6 17.5 37.5 19.6 35.4 21.6 33.2 20.8 28.8Z' : 'M20.8 28.8 16.1 27.7 13 30.6 11.9 36.2 13.55 39.1 17.5 37.5 21.2 32.7Z'}" fill="${armor}"/>
    <path d="M16.1 27.9 20.7 29 19.3 30.1 16.3 29.2 13 32.8V30.7Z" fill="${rim}"/>
    ${detail ? `<path d="M13.4 33.2 Q16.4 31.4 19.6 32.2" fill="none" stroke="#0d1220" stroke-width=".35"/><circle cx="19.2" cy="30.9" r=".36" fill="#0d1220"/><circle cx="14" cy="35.6" r=".36" fill="#0d1220"/>` : ''}
    ${glow('M14.1 33.7 15.7 32.1 17.8 32.5', SIREN_B, .5, curved ? 3 : 1)}
    <circle cx="16.1" cy="38" r="2.4" fill="#4d5f78"/><circle cx="16.1" cy="38" r="1.55" fill="#1a2436"/>
    <path d="M14.8 37.6a1.4 1.4 0 0 1 1.6-1" fill="none" stroke="${rim}" stroke-width=".39"/>
    <path d="M13.65 39.95 17.05 40.1 17.8 42.15 16.4 43.6H12.95Z" fill="${steel}"/>
    <path d="M13.2 43h4.5l.9 1.3-1.3.8h-6.2l.5-1.3Z" fill="#62728c"/>`;
  const checks = Array.from({ length: 16 }, (_, i) => `<rect x="${17.6 + i * 1.8}" y="${25.9 + (i % 2) * 1.1}" width="1.8" height="1.1" fill="#e8ebf0"/>`).join('');
  const shellTop = curved
    ? 'M13.5 20.6C15.4 17.6 18.6 16 22 15.2 25.4 14.5 28.6 14.3 32 14.3S38.6 14.5 42 15.2C45.4 16 48.6 17.6 50.5 20.6 50.4 23 49.8 24.6 49 25.9 47.8 27.6 46.6 28.4 45.5 29H18.5C17.4 28.4 16.2 27.6 15 25.9 14.2 24.6 13.6 23 13.5 20.6Z'
    : 'M13.5 20Q15.9 17.3 19.7 16.1 24.6 14.35 32 14.35T44.3 16.1Q48.1 17.3 50.5 20L49 25.9 45.5 29H18.5L15 25.9Z';
  return `
  <defs>
    <linearGradient id="${id}armor" x1="22%" y1="100%" x2="75%" y2="0%"><stop stop-color="${shade}"/><stop offset=".64" stop-color="${steel}"/><stop offset="1" stop-color="${rim}"/></linearGradient>
    <clipPath id="${id}band"><path d="M17 25.8H47L46.2 28H17.8Z"/></clipPath>
    <radialGradient id="${id}halo"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <g>
    <ellipse cx="32" cy="44.5" rx="21" ry="2.6" fill="#080d14" opacity=".8"/>
    <g opacity=".73"><g transform="translate(14.5 4.4) scale(.78)">${leg}</g><g transform="translate(49.5 4.4) scale(-.78 .78)">${leg}</g></g>
    <path d="M16 29 22 24H42L48 29 45 34 39 36H25L19 34Z" fill="#1a2232"/>
    <path d="M20 29 24 27H40L44 29 41 32H23Z" fill="#3c4c66"/>
    <path d="M25.5 30H38.5L37.5 33.1H26.5Z" fill="#101826"/>
    ${stencil(32, 32.6, '警察', 2.2, '#e8ebf0')}
    ${leg}<g transform="translate(64 0) scale(-1 1)">${leg}</g>
    <path d="${shellTop}" fill="${armor}"/>
    <path d="M13.5 20Q15.9 17.3 19.7 16.1 24.6 14.35 32 14.35T44.3 16.1Q48.1 17.3 50.5 20L44 20.1Q39.5 17.55 32 17.55T20 20.1Z" fill="${rim}" opacity="${curved ? .75 : 1}"/>
    <path d="M19.6 21.6 24 19.7H40L44.4 21.6 43 25.7 39.9 27.4H24.1L21 25.7Z" fill="${shade}"/>
    <path d="M17 25.8H47L46.2 28H17.8Z" fill="#11151d"/><g clip-path="url(#${id}band)">${checks}</g>
    <path d="M26.5 21.3H37.5L39 22.7 37.8 25.1H26.2L25 22.7Z" fill="#0d0f18"/>
    ${glow('M27.3 23.2H36.7', '#ff7aaa', 1.1, curved ? 3 : 1)}
    ${stencil(22, 24.6, '4', 2.4, '#e8ebf0')}${stencil(42, 24.6, '4', 2.4, '#e8ebf0')}
    ${detail ? `
      <path d="M15.4 22.6 C20 21.2 24 20.4 26 20.2 M48.6 22.6 C44 21.2 40 20.4 38 20.2" fill="none" stroke="#0a0e18" stroke-width=".55"/>
      <path d="M19.4 18 C24 16.4 28 16 32 16 S40 16.4 44.6 18" fill="none" stroke="${mix(rim, '#ffffff', .5)}" stroke-width=".5" opacity=".85"/>
      ${[[18.6, 19.6], [45.4, 19.6], [21.2, 27.1], [42.8, 27.1], [24.8, 18.6], [39.2, 18.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".62" fill="#0a0e18"/><circle cx="${x + .16}" cy="${y - .16}" r=".24" fill="${rim}"/>`).join('')}
      <path d="M36.6 15.6 l1.6 .9 M40.8 16.8 l.9 1.3 M23.4 16.6 l-1.2 1" stroke="#e8ebf0" stroke-width=".4" opacity=".6"/>
      ${[[22.6, 17.4], [30.4, 15.6], [41.4, 17.1], [46.8, 21.6], [35.2, 16.2], [27, 16.2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".5" ry=".7" fill="${light}" opacity=".7"/><circle cx="${x + .14}" cy="${y - .2}" r=".2" fill="#fff" opacity=".8"/>`).join('')}
    ` : ''}
    <g>
      <path d="M25 17.7 26.2 13.5 29.2 12H34.8L37.8 13.5 39 17.7 36 19.1H28Z" fill="#33415a"/>
      <path d="M25 17.7 27.3 16.4H36.7L39 17.7 36 19.1H28Z" fill="#161f2e"/>
      <path d="M27.1 12.1Q28.6 8.9 32 8.9T36.9 12.1V15.8L35 17.3H29L27.1 15.8Z" fill="${armor}"/>
      <path d="M28.1 9.4H31.8V10.5H27.6Z" fill="${SIREN_R}"/><path d="M32.2 9.4H35.9L36.4 10.5H32.2Z" fill="${SIREN_B}"/>
      ${curved ? `<ellipse cx="29.9" cy="9.9" rx="4.4" ry="1.9" fill="${SIREN_R}" opacity=".32"/><ellipse cx="34.1" cy="9.9" rx="4.4" ry="1.9" fill="${SIREN_B}" opacity=".32"/>
        <ellipse cx="29.9" cy="10" rx="1.6" ry=".45" fill="url(#${id}halo)"/><ellipse cx="34.1" cy="10" rx="1.6" ry=".45" fill="url(#${id}halo)"/>` : ''}
      <path d="M29.2 11.9 30.1 10.9H33.9L34.8 11.9V15.1L33.9 16H30.1L29.2 15.1Z" fill="#18202e"/>
      <circle cx="32" cy="13.45" r="2.22" fill="#6c7f96"/><circle cx="32" cy="13.45" r="1.58" fill="#070c14"/>
      ${curved ? `<circle cx="32" cy="13.45" r="1" fill="${light}" opacity=".5"/>` : ''}
      <path d="M30.7 13.1a1.4 1.4 0 0 1 1.6-1" fill="none" stroke="#b9c9d0" stroke-width=".38"/>
    </g>
  </g>`;
}

const LOOKS = [
  { id: 'A', name: 'A · Today\'s style, repainted', note: 'The gun drone as it is drawn now, in police navy with the chequered band, the light bar, 警察 and the precinct\'s 4. Cheapest: a palette and three details. Still as blocky as the other machines.', draw: (light, k) => policeGunDrone(light, k) },
  { id: 'B', name: 'B · Lit like the people', note: 'The same shapes, lit the way every person is: navy shadow down the left, a rim of the city light down the right, a soft halo on every light. It is one layer over the drawing, so the same pass goes over every machine at once (below).', draw: (light, k) => lit(policeGunDrone(light, `${k}i`, { curved: true }), light, k) },
  { id: 'C', name: 'C · Lit, curved and detailed', note: 'B, with the armour drawn in curves and more on it: panel seams, bolts with a glint, scuffs, rain on the shell catching the light. Closest to the riot officer\'s level of detail; each machine would be redrawn by hand.', draw: (light, k) => lit(policeGunDrone(light, `${k}i`, { curved: true, detail: true }), light, k) },
];
const LIGHTS = ['#3de8d8', '#ff3d5f', '#f2b544', '#9b8cff'];

const big = LOOKS.map((l) => `<figure class="look"><div class="pair">${[LIGHTS[0], LIGHTS[3]].map((light) => frame(light, `g${++uid}`, l.draw(light, `g${uid}`), 200)).join('')}</div>
  <div class="sizes">${[104, 48, 32].map((s) => frame(LIGHTS[2], `g${++uid}`, l.draw(LIGHTS[2], `g${uid}`), s)).join('')}</div>
  <figcaption><strong>${l.name}</strong><p>${l.note}</p></figcaption></figure>`).join('');

// Every machine as it is today, then with the same lighting pass (B), beside the two police officers for the level of finish.
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const strip = ['policeDrone', 'gunDrone', 'houndDrone', 'drone'].map((kind) => {
  const { svg, c } = machinePortrait(`m-${kind}`, kind, { size: 140 });
  const k = `p${++uid}`;
  const body = inner(svg).replace(/<defs><linearGradient id="[^"]*bg"[\s\S]*?<\/defs>\s*<rect[^>]*\/><rect[^>]*\/>/, '');
  return `<figure class="cmp"><div class="pair">${svg}${frame(c.light, k, lit(body, c.light, k), 140)}</div><figcaption>${kind}: today, then lit like the people</figcaption></figure>`;
}).join('');
const people = ['police', 'riotPolice'].map((kind) => { const p = foePortrait(`m-${kind}`, kind, { name: 'x', age: 30, size: 140 }); return `<figure class="cmp"><div class="pair">${typeof p === 'string' ? p : p.svg}</div><figcaption>${kind} (for the level of finish)</figcaption></figure>`; }).join('');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Police gun drone: three looks</title>
<style>
:root{--bg:#0a0c11;--panel:#12161e;--line:#263040;--ink:#d9dee7;--dim:#8a93a3;--cyan:#3de8d8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif;padding:16px max(16px,env(safe-area-inset-left))}
h1,h2{font-family:Rajdhani,sans-serif;letter-spacing:.04em;margin:0 0 8px}h2{color:var(--cyan);margin-top:28px}
p{color:var(--dim);max-width:70ch;margin:4px 0 12px}
figure{margin:0 0 16px;padding:12px;background:var(--panel);border:1px solid var(--line);clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)}
.looks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr));gap:12px}
.pair,.sizes{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.sizes{margin-top:8px}
.pair svg,.sizes svg{max-width:100%;height:auto;background:#0d1016}
.cmps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}
figcaption{font-size:13px;color:var(--dim)}figcaption strong{color:var(--ink);font-family:Rajdhani,sans-serif;font-size:18px}
</style></head><body>
<h1>Police gun drone: three looks</h1>
<p>Mockup, 2026-12-15. The boss of a big police raid: the gun drone in police livery. Each look in two city lights at 200px, then at the game's sizes (104, 48, 32).</p>
<div class="looks">${big}</div>
<h2>The same lighting on every machine</h2>
<p>Look B's pass is one layer, so it can go over all four machines without redrawing them. Today's drawing first, then lit; the two officers last, for the finish the machines are being brought up to.</p>
<div class="cmps">${strip}${people}</div>
</body></html>`;
writeFileSync(`${here}index.html`, html);

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
for (const [w, name] of [[1280, 'sheet'], [390, 'sheet-phone']]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`file://${here}index.html`);
  await page.screenshot({ path: `${here}${name}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log('written', here);
