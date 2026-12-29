// A hall's rooms as slots on floors (owner, 2026-12-09; data/hallBuild.js ROOMS; docs/mockups/2026-12-09-hall-rooms/).
// Each building the hall holds (an inside part of its compound) has floors, two rooms a floor; every room fills one
// slot. `hall.rooms` is what's in them: [{ id, kind, part, slot, beds?, tier? }] (slot 0 and 1 the ground floor, 2 and
// 3 the floor above, ...); `hall.floors[part]` a building's floors once one is added. Dorms are rooms too: a hall's beds
// are its dorms' beds. Pure, hall-level helpers with no state; the actions that cost money are in core/hallbuild.js.

import { ROOMS } from '../data/hallBuild.js';
import { HALLS } from '../data/sites.js';

const siteOf = (hall) => HALLS[hall?.district] ?? null;

/** The buildings a hall holds at its level, in the compound's order: its inside parts. */
export const buildingParts = (hall) => (siteOf(hall)?.parts ?? []).filter((p) => p.inside && p.lvl <= (hall?.level ?? 1));
/** A building's floors: [it comes with, the most]. */
export const floorRange = (part) => ROOMS.floors[part] ?? [1, 2];
/** How many floors a building of the hall has now. */
export const floorsOf = (hall, part) => Math.max(hall?.floors?.[part] ?? 0, floorRange(part)[0]);
/** How many rooms a building has room for. */
export const slotCount = (hall, part) => floorsOf(hall, part) * ROOMS.perFloor;
/** The rooms in one building. */
export const roomsIn = (hall, part) => (hall?.rooms ?? []).filter((r) => r.part === part);
/** The room in a slot, or null. */
export const roomAt = (hall, part, slot) => (hall?.rooms ?? []).find((r) => r.part === part && r.slot === slot) ?? null;
/** The empty slots of a building, lowest first. */
export const freeSlots = (hall, part) => [...Array(slotCount(hall, part)).keys()].filter((k) => !roomAt(hall, part, k));
/** A slot's floor (0 the ground floor) and side (0 left, 1 right). */
export const slotFloor = (slot) => Math.floor(slot / ROOMS.perFloor);
/** The hall's dorms. */
export const dormsOf = (hall) => (hall?.rooms ?? []).filter((r) => r.kind === 'dorm');
/** A hall's beds: its dorms' (an old hall object without rooms, mid-migration, still has `beds`). */
export const bedsIn = (hall) => (hall?.rooms ? dormsOf(hall).reduce((n, r) => n + (r.beds ?? 0), 0) : hall?.beds ?? 0);
/** Is there a room of this kind in the hall? */
export const roomOf = (hall, kind) => (hall?.rooms ?? []).find((r) => r.kind === kind) ?? null;

const nextId = (hall) => `${hall.district}-r${(hall.rooms ?? []).reduce((m, r) => Math.max(m, Number(String(r.id).split('-r').at(-1)) || 0), 0) + 1}`;

/** Put a room in a slot (no checks: core/hallbuild.js buildRoom checks and pays). Mutates the hall; returns the room. */
export function putRoom(hall, kind, part, slot, extra = {}) {
  hall.rooms = hall.rooms ?? [];
  const room = { id: nextId(hall), kind, part, slot, ...extra };
  hall.rooms.push(room);
  return room;
}

/**
 * Lay beds in a hall (mutates it): into a dorm with fewer than 4 first, else a new dorm in a free slot. With `prefer`
 * (a building just taken), that building first, a new dorm there before a small one elsewhere is made up, so a building
 * comes with its own place to sleep. A new dorm goes in the slot `want` ({ part, slot }) while it is free. Returns the beds that found no room (none unless every slot is taken).
 */
export function layBeds(hall, n, prefer = null, want = null) {
  hall.rooms = hall.rooms ?? [];
  const parts = buildingParts(hall).map((p) => p.id);
  const small = (list) => list.flatMap((p) => roomsIn(hall, p)).find((r) => r.kind === 'dorm' && r.beds < ROOMS.dormBeds);
  const slotIn = (list) => { for (const p of list) { const f = freeSlots(hall, p); if (f.length) return [p, f[0]]; } return null; };
  const here = prefer && parts.includes(prefer) ? [prefer] : [];
  let left = n;
  while (left > 0) {
    const dorm = small(here);
    const fresh = !dorm && slotIn(here);
    const into = dorm ?? (fresh ? null : small(parts));
    if (into) { const add = Math.min(left, ROOMS.dormBeds - into.beds); into.beds += add; left -= add; continue; }
    const at = fresh || (want && freeSlots(hall, want.part).includes(want.slot) ? [want.part, want.slot] : slotIn(parts));
    if (!at) break;
    const add = Math.min(left, ROOMS.dormBeds);
    putRoom(hall, 'dorm', at[0], at[1], { beds: add, tier: 0 });
    left -= add;
  }
  return left;
}

/**
 * The rooms of an old hall (save v117, from `hall.beds` and the rooms placed on its floor squares, `hall.build`): each
 * building's share of the beds as dorms in it (data/sites.js `beds`, the same shares the floor's beds were laid by),
 * any past the shares where there's room, the bunk room as the extra beds, and every other room in the building it
 * stood in. A building that runs out of slots is given another floor, so nothing is lost. Mutates the hall; returns it.
 * `partOf(b)`: the part id a placed piece stood in (core/hallbuild.js partAt), passed in to keep this module pure.
 */
export function roomsFromFloor(hall, isRoom, partOf) {
  const parts = buildingParts(hall);
  const beds = hall.beds ?? 0;
  const built = hall.build ?? [];
  hall.rooms = [];
  hall.floors = { ...(hall.floors ?? {}) };
  const grow = (part) => { hall.floors[part] = floorsOf(hall, part) + 1; };
  const lay = (n, prefer) => { let left = layBeds(hall, n, prefer); while (left > 0 && parts.length) { grow(prefer ?? parts[0].id); left = layBeds(hall, left, prefer); } };
  let left = beds;
  for (const p of parts) { const n = Math.min(left, p.beds ?? 0); if (n) lay(n, p.id); left -= n; }
  if (left > 0) lay(left, null);
  if (built.some((b) => b.piece === 'bunks')) { lay(ROOMS.extraBeds, null); hall.extraBeds = true; }
  for (const b of built.filter((x) => x.piece !== 'bunks' && isRoom(x.piece))) {
    const own = partOf(b);
    const part = parts.some((p) => p.id === own) ? own : parts.find((p) => freeSlots(hall, p.id).length)?.id ?? parts[0]?.id;
    if (!part) continue;
    if (!freeSlots(hall, part).length) grow(part);
    putRoom(hall, b.piece, part, freeSlots(hall, part)[0], { day: b.day });
  }
  hall.build = built.filter((x) => x.piece !== 'bunks' && !isRoom(x.piece));
  delete hall.beds;
  return hall;
}

/** Lay a hall's beds anew, n in all (its dorms replaced; a building given floors if they don't fit). Tests and tools. */
export function setBeds(hall, n) {
  hall.rooms = (hall.rooms ?? []).filter((r) => r.kind !== 'dorm');
  delete hall.beds;
  let left = layBeds(hall, n);
  const first = buildingParts(hall)[0]?.id;
  while (left > 0 && first) { hall.floors = { ...(hall.floors ?? {}), [first]: floorsOf(hall, first) + 1 }; left = layBeds(hall, left); }
  return hall;
}
