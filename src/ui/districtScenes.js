// The district pictures as SVG (2026-12-09: split from ui/districtArt.js so the game's download leaves them out). Each scene
// lives in its own module (heightsArt, basinArt, docksArt, oldTownArt, nightMarketArt, siltArt; rules in ART.md "Scenes"). The built
// game shows the baked images (scripts/bake-art.mjs) and loads this file only when a picture was not baked (the dev server,
// a build that skipped the bake); the bake script, the previews and the tests import it directly. Pure strings, no DOM.

import { heightsScene } from './heightsArt.js';
import { basinScene } from './basinArt.js';
import { docksScene } from './docksArt.js';
import { oldTownScene } from './oldTownArt.js';
import { nightMarketScene } from './nightMarketArt.js';
import { siltScene } from './siltArt.js';

export { heightsScene, basinScene, docksScene, oldTownScene, nightMarketScene, siltScene };

/** The scenes by district key. */
export const SCENES = { docks: docksScene, oldTown: oldTownScene, nightMarket: nightMarketScene, heights: heightsScene, basin: basinScene, silt: siltScene };

/** A district's picture as SVG, or null for a district with none yet. */
export const sceneSvg = (key) => (SCENES[key] ? SCENES[key]() : null);
