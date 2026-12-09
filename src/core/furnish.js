// Furnishing a room (2026-11-23; moved out of ui/furniture.js 2026-12-09): pure placement over data/furniture.js,
// with a seeded random from the caller. No DOM, no game state.
import { FURNITURE, ROOM_KITS } from '../data/furniture.js';

const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

/**
 * Furnish a room: rng() 0..1 (seeded by the caller), room { x, y, w, h }, kind a ROOM_KITS key,
 * blocked: boxes to keep clear (the route, the doors). Returns the placed pieces [{ id, x, y, w, h }];
 * a piece that doesn't fit after a few tries is left out. Pieces marked `turns` run along a side wall.
 */
export function furnishRoom(rng, room, kind, blocked = []) {
  const kit = ROOM_KITS[kind] ?? { must: ['shelving'], may: ['crate', 'crate', 'pallet'] };
  const want = Math.min(10, Math.max(3, Math.round((room.w * room.h) / 1500)));
  const ids = [...kit.must];
  const count = (id) => ids.filter((x) => x === id).length;
  for (let tries = 0; ids.length < want && kit.may.length && tries < 60; tries++) {
    const id = kit.may[Math.floor(rng() * kit.may.length)];
    if (count(id) < (FURNITURE[id]?.max ?? 2)) ids.push(id);
  }
  const placed = [];
  for (const id of ids) {
    const f = FURNITURE[id];
    if (!f) continue;
    for (let k = 0; k < 30; k++) {
      const side = f.sides[Math.floor(rng() * f.sides.length)];
      // a long piece against a side wall turns to run along it
      const turn = f.turns && (side === 'w' || side === 'e') && f.w > f.h * 1.5;
      const w = turn ? f.h : f.w, h = turn ? f.w : f.h;
      let x = room.x + 4 + rng() * Math.max(0, room.w - w - 8), y = room.y + 4 + rng() * Math.max(0, room.h - h - 8);
      if (side === 'n') y = room.y + 4; if (side === 's') y = room.y + room.h - h - 4;
      if (side === 'w') x = room.x + 4; if (side === 'e') x = room.x + room.w - w - 4;
      const b = { x: Math.round(x), y: Math.round(y), w, h };
      if (b.x < room.x + 3 || b.y < room.y + 3 || b.x + w > room.x + room.w - 3 || b.y + h > room.y + room.h - 3) continue;
      if (blocked.some((q) => overlap(b, q)) || placed.some((q) => (f.flat || FURNITURE[q.id].flat ? false : overlap(b, q, 3)))) continue;
      placed.push({ id, ...b });
      break;
    }
  }
  // flat pieces (rugs) under the rest
  return placed.sort((a, b) => (FURNITURE[b.id].flat ? 1 : 0) - (FURNITURE[a.id].flat ? 1 : 0));
}
