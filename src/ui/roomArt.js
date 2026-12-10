// A room's picture on its slot in building mode (ui/hallinside.js). The pictures are ui/roomScenes.js; this file picks the
// baked image when the build made one (scripts/bake-art.mjs; CI and the deploy always do), and otherwise loads the
// scenes on first use and redraws once they are in, the way ui/districtArt.js does for the district pictures. Pure
// strings, no DOM.

/**
 * Which picture a slot shows: a dorm by its tier (data/hallBuild.js DORM_TIERS; bunks by its side of the floor) and its
 * beds, another room by its kind, or the empty room.
 */
export function roomKey(room, slot = 0) {
  if (!room) return 'empty';
  if (room.kind === 'dorm') {
    const beds = (room.beds ?? 0) > 2 ? 4 : 2;
    const tier = ['', 'capsules', 'pods'][room.tier ?? 0];
    return tier ? `dorm-${tier}-${beds}` : `dorm-${slot % 2 ? 'b' : 'a'}-${beds}`;
  }
  return room.kind;
}

let BAKED = {}; let ALT = {};
try {
  BAKED = import.meta.glob('./art/baked/room-*.webp', { eager: true, query: '?url', import: 'default' });
  ALT = import.meta.glob('./art/baked/room-*.json', { eager: true, import: 'default' });
} catch { /* not under Vite: the tests, the bake script */ }

/** The baked image for a room key as an <img>, or null if it was not baked. */
export function bakedRoom(key, baked = BAKED, alts = ALT) {
  const src = baked[`./art/baked/room-${key}.webp`];
  if (!src) return null;
  const alt = alts[`./art/baked/room-${key}.json`]?.alt ?? '';
  return `<img src="${src}" width="620" height="340" alt="${alt}" loading="lazy" decoding="async" />`;
}

let scenes = null;
let loading = null;
let onReady = () => {};
/** Who to call when the SVG rooms finish loading (the page redraws so a waiting picture appears). */
export const whenRoomsLoad = (fn) => { onReady = fn; };
/** Load the SVG rooms now; resolves once they are in. */
export function loadRooms() {
  loading ??= import('./roomScenes.js').then((m) => { scenes = m; onReady(); return m; });
  return loading;
}

/** A slot's picture: the baked image, else the SVG once loaded (asking for it, '' until it lands). */
export function roomArt(key) {
  const baked = bakedRoom(key);
  if (baked) return baked;
  if (scenes) return scenes.roomScene(key);
  loadRooms().catch(() => {});
  return '';
}
