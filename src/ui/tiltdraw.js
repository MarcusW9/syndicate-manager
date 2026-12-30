// Drawing helpers for the tilted maps (2026-12-22, slice 1 of drafts/PLAN-fight-look.md; after the job fight mockup's maps.js). The map is
// seen from a slight tilt: a thing's footprint (x, y, w, h) stays where the rules have it, and its height is drawn straight up the screen, `z`
// units. Pure strings, no DOM, no game state. Used by ui/tilt.js (the floor) and ui/tiltFurniture.js (the pieces).

export const R = (x, y, w, h, c, o = '') => (w > 0 && h > 0 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${o && ` ${o}`}/>` : '');
/** A rect with rounded corners. */
export const RR = (x, y, w, h, r, c, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${o && ` ${o}`}/>`;
export const P = (d, c, o = '') => `<path d="${d}" fill="${c}"${o && ` ${o}`}/>`;
export const L = (d, c, w = 0.6, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o && ` ${o}`}/>`;
export const C = (x, y, r, c, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${o && ` ${o}`}/>`;
export const E = (x, y, a, b, c, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${o && ` ${o}`}/>`;
export const op = (n) => `opacity="${n}"`;
export const times = (n, f) => Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => f(i)).join('');
export const choose = (r, list) => list[Math.floor(r() * list.length)];
/** A see-through shape as see-through paint: `opacity` on hundreds of small shapes makes the browser put each together on its own, every frame. */
export const paint = (s) => s.replace(/<(?:path|rect|circle|ellipse)\b[^>]*>/g, (t) => t.replace(/ opacity="([^"]*)"/, t.includes(' fill="none"') ? ' stroke-opacity="$1"' : t.includes(' stroke="') ? ' fill-opacity="$1" stroke-opacity="$1"' : ' fill-opacity="$1"')); // only what it is painted with
/** Numbers to two places: the strings are long, and a map is a few thousand of them. */
export const tidy = (s) => paint(s).replace(/-?\d+\.\d{3,}/g, (m) => String(Math.round(m * 100) / 100));

/** The shadow a box throws. One light for everything, high on the left: shadows fall to the right and a little down. */
export const cast = (x, y, w, h, z) => {
  const a = z * 0.55, b = z * 0.16;
  return `M${x} ${y + h}L${x + w} ${y + h}L${x + w + a} ${y + h + b}L${x + w + a} ${y + b}L${x + w} ${y}L${x} ${y}Z`;
};
/** A box standing on its footprint: its top, its front, a lit edge between them and a lit left side. */
export const box = (x, y, w, h, z, top, front, edge) => R(x, y - z, w, h, top) + R(x, y + h - z, w, z, front) + R(x, y + h - z, w, 0.7, edge)
  + R(x, y - z, 0.7, h + z, edge, op(0.35)) + R(x, y + h - 1.2, w, 1.2, '#000', op(0.3));
