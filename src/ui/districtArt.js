// District pictures (DESIGN.md, 2026-10-28/29; option C of the City map session): a scene per district, leading its
// lore on City › Districts, in Today's feed and on a job's briefing. The SVG scenes live in ui/districtScenes.js; this
// file picks the baked image when the build made one (CI and the deploy always do), and otherwise loads the scenes on
// first use and redraws once they are in (2026-12-09: so the built game's download leaves out about 250 KB of drawing
// code it never runs). Pure strings, no DOM.

/** The districts that have a picture (the keys of ui/districtScenes.js SCENES). */
export const ART_KEYS = Object.freeze(['docks', 'oldTown', 'nightMarket', 'heights', 'basin', 'silt']);

// Baked pictures (DESIGN.md, 2026-12-02; scripts/bake-art.mjs): CI and the deploy draw each picture once and save it as
// WebP at two widths in ui/art/baked/ (not committed). When they are there, the game shows the image (about 45 ms on a
// slow phone) instead of painting the SVG (up to about 300 ms). Under Vite the glob lists them; anywhere else (the tests,
// the bake script itself) import.meta.glob does not exist.
let BAKED = {}; let ALT = {};
try {
  BAKED = import.meta.glob('./art/baked/*.webp', { eager: true, query: '?url', import: 'default' });
  ALT = import.meta.glob('./art/baked/*.json', { eager: true, import: 'default' });
} catch { /* not under Vite */ }

/** The baked image for a district as an <img>, or null if it was not baked. */
export function bakedArt(key, baked = BAKED, alts = ALT) {
  const small = baked[`./art/baked/${key}-860.webp`]; const big = baked[`./art/baked/${key}-1600.webp`];
  if (!small || !big) return null;
  const alt = alts[`./art/baked/${key}.json`]?.alt ?? '';
  return `<img class="scene" src="${small}" srcset="${small} 860w, ${big} 1600w" sizes="(min-width: 760px) 720px, 100vw" width="1600" height="800" alt="${alt}" decoding="async" />`;
}

// The SVG scenes, once loaded; who to tell when they arrive (ui/app.js redraws).
let scenes = null;
let loading = null;
let onReady = () => {};
/** Who to call when the SVG scenes finish loading (the page redraws so a waiting picture appears). */
export const whenScenesLoad = (fn) => { onReady = fn; };
/** Load the SVG scenes now; resolves once they are in. */
export function loadScenes() {
  loading ??= import('./districtScenes.js').then((m) => { scenes = m; onReady(); return m; });
  return loading;
}

/**
 * The picture for a district: the baked image if there is one, else the SVG once the scenes are loaded (asking for them,
 * and null until they land), or null for a district with no picture.
 */
export function districtArt(key) {
  if (!ART_KEYS.includes(key)) return null;
  const baked = bakedArt(key);
  if (baked) return baked;
  if (scenes) return scenes.sceneSvg(key);
  loadScenes().catch(() => {});
  return null;
}

/** The same picture to fill a box and be cropped to it (an SVG keeps its whole 2:1 picture inside the box unless told to slice). */
export const districtBackdrop = (key) => districtArt(key)?.replace(/^<svg(?![^>]*preserveAspectRatio)/, '<svg preserveAspectRatio="xMidYMid slice"') ?? null;
