// District pictures (DESIGN.md, 2026-10-28/29; option C of the City map session): a scene per district, leading its
// lore on City › Districts, in Today's feed and on a job's briefing. Since the atmosphere passes (2026-11-29 to 12-02)
// each lives in its own module (heightsArt, basinArt, docksArt, oldTownArt, nightMarketArt; rules in ART.md "Scenes");
// this file re-exports them and picks the baked image over the SVG when the build made one. Pure strings, no DOM.

import { heightsScene } from './heightsArt.js';
import { basinScene } from './basinArt.js';
import { docksScene } from './docksArt.js';
import { oldTownScene } from './oldTownArt.js';
import { nightMarketScene } from './nightMarketArt.js';


// --- Glass Heights · Veridian-Apex cyan: its own module since the atmosphere pass (2026-11-29) ------------------
export { heightsScene } from './heightsArt.js';

// --- The Night Market · Silver Fan violet: its own module since the atmosphere pass (2026-12-02) ------------------
export { nightMarketScene } from './nightMarketArt.js';

// --- Old Town · Brass Anchor sodium: its own module since the atmosphere pass (2026-12-02) -----------------------
export { oldTownScene } from './oldTownArt.js';

// --- The Docks · Red Lantern red: its own module since the atmosphere pass (2026-12-02) ---------------------------
export { docksScene } from './docksArt.js';

// --- The Basin · Racing Association floodlight orange: its own module since the atmosphere pass (2026-12-02) -------
export { basinScene } from './basinArt.js';

const SCENES = { docks: docksScene, oldTown: oldTownScene, nightMarket: nightMarketScene, heights: heightsScene, basin: basinScene };

// Baked pictures (DESIGN.md, 2026-12-02; scripts/bake-art.mjs): CI and the deploy draw each picture once and save it as
// WebP at two widths in ui/art/baked/ (not committed). When they are there, the game shows the image (about 45 ms on a
// slow phone) instead of painting the SVG (up to about 300 ms). Under Vite the glob lists them; anywhere else (the tests,
// the bake script itself) import.meta.glob does not exist and the SVG is drawn, as it is when nothing was baked.
let BAKED = {}; let ALT = {};
try {
  BAKED = import.meta.glob('./art/baked/*.webp', { eager: true, query: '?url', import: 'default' });
  ALT = import.meta.glob('./art/baked/*.json', { eager: true, import: 'default' });
} catch { /* not under Vite: draw the SVG */ }

/** The baked image for a district as an <img>, or null if it was not baked. */
export function bakedArt(key, baked = BAKED, alts = ALT) {
  const small = baked[`./art/baked/${key}-860.webp`]; const big = baked[`./art/baked/${key}-1600.webp`];
  if (!small || !big) return null;
  const alt = alts[`./art/baked/${key}.json`]?.alt ?? '';
  return `<img class="scene" src="${small}" srcset="${small} 860w, ${big} 1600w" sizes="(min-width: 760px) 720px, 100vw" width="1600" height="800" alt="${alt}" decoding="async" />`;
}

/** The picture for a district (the baked image if there is one, else the SVG), or null if it hasn't been drawn yet. */
export const districtArt = (key) => (SCENES[key] ? bakedArt(key) ?? SCENES[key]() : null);
