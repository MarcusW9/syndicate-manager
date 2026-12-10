// A hall's compound from above, as a picture (2026-12-09; the pictures are ui/compoundScenes.js): the baked image when the
// build made one (scripts/bake-art.mjs; CI and the deploy always do), else the SVG once loaded, else null (the plain plan
// is drawn meanwhile and the page redraws when the drawings land). Over the picture, on the plan's own 360 x 330: what
// isn't ours yet in shadow and hatched, the defences and posts built, the plan's labels. The hall page's overlay (the
// buildings to tap, Expand, the ways in) sits on top of this as before. Pure strings, no DOM.

import { PIECES, buildShapes } from '../data/hallBuild.js';
import { HALLS, siteHeight } from '../data/sites.js';
import { heldParts } from '../core/hallbuild.js';
import { hallIn } from '../core/halls.js';
import { shapeSvg } from './siteplan.js';

let BAKED = {}; let ALT = {};
try {
  BAKED = import.meta.glob('./art/baked/compound-*.webp', { eager: true, query: '?url', import: 'default' });
  ALT = import.meta.glob('./art/baked/compound-*.json', { eager: true, import: 'default' });
} catch { /* not under Vite: the tests, the bake script */ }

let scenes = null;
const drawn = new Map(); // district -> its SVG, drawn once
let loading = null;
let onReady = () => {};
/** Who to call when the SVG compounds finish loading (the page redraws so the picture appears). */
export const whenCompoundsLoad = (fn) => { onReady = fn; };
/** Load the SVG compounds now; resolves once they are in. */
export function loadCompounds() {
  loading ??= import('./compoundScenes.js').then((m) => { scenes = m; onReady(); return m; });
  return loading;
}

/** The picture's layer on the plan (an <image> or a nested <svg>), or null when there is neither yet. */
export function compoundPicture(district, baked = BAKED, alts = ALT) {
  const H = siteHeight(HALLS[district]);
  const src = baked[`./art/baked/compound-${district}.webp`];
  if (src) {
    const alt = alts[`./art/baked/compound-${district}.json`]?.alt ?? '';
    return `<image class="cp-pic" href="${src}" x="0" y="0" width="360" height="${H}" preserveAspectRatio="none"><title>${alt}</title></image>`;
  }
  if (scenes) {
    if (!drawn.has(district)) drawn.set(district, scenes.compoundScene(district));
    const svg = drawn.get(district);
    return svg ? svg.replace('<svg ', `<svg class="cp-pic" x="0" y="0" width="360" height="${H}" `) : null;
  }
  loadCompounds().catch(() => {});
  return null;
}

/** Is the compound's picture ready to draw (baked, or its drawings loaded)? */
export const hasCompoundArt = (district) => !!compoundPicture(district);

// Where each part stands on the plan, unmirrored (data/sites.js compound(): the buildings and the yard).
const AREAS = { flat: [206, 92, 128, 118], yard: [22, 30, 244, 62], kitchen: [266, 32, 90, 58] };

/**
 * The compound plan with its picture: an <svg class="siteplan siteplan--art"> on the 360 x 330 plan, or null when the
 * hall has no picture or it hasn't loaded yet (draw the plain plan then).
 */
export function compoundArtSvg(state, district, picture = compoundPicture) {
  const site = HALLS[district];
  if (!site?.parts) return null;
  const pic = picture(district);
  if (!pic) return null;
  const hall = hallIn(state, district);
  const H = siteHeight(site);
  const mirror = site.shapes.find((s) => s.cls === 'sp-sign')?.x !== 50;
  const held = new Set(heldParts(site, hall?.level ?? 1).map((p) => p.id));
  const locked = Object.entries(AREAS).filter(([id]) => !held.has(id)).map(([, [x, y, w, h]]) => {
    const lx = mirror ? 360 - x - w : x;
    return `<rect class="cp-locked" x="${lx}" y="${y}" width="${w}" height="${h}"/><rect class="cp-locked__hatch" x="${lx}" y="${y}" width="${w}" height="${h}" fill="url(#cp-hatch)"/>`;
  }).join('');
  const built = buildShapes((hall?.build ?? []).filter((b) => ['defence', 'post'].includes(PIECES[b.piece]?.kind))).map((s) => shapeSvg(s)).join('');
  const labels = site.labels.map((l) => `<text class="sp-label ${l.hi ? 'sp-label--hi' : ''}" x="${l.x}" y="${l.y}">${l.text}</text>`).join('');
  return `<svg class="siteplan siteplan--art" viewBox="0 0 360 ${H}" role="img" aria-label="${String(site.aria).replace(/"/g, '')}">
    <defs><pattern id="cp-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="4" fill="#000" fill-opacity=".45"/></pattern></defs>
    <rect width="360" height="${H}" fill="#0b0d11"/>${pic}${locked}<g class="cp-built">${built}</g>${labels}
  </svg>`;
}
