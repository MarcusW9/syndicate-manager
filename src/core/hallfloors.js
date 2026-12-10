// A compound's buildings as floors of rooms (2026-12-10; owner: "rooms as slots on floors in the rules", picks "Buy floors, beds
// as now" and "Rest, then rest + heal"). Each building a hall holds (data/sites.js `parts` with `inside`) is a stack of floors,
// two rooms a floor, numbered bottom first, left then right: room 0 and 1 are the ground floor, 2 and 3 the floor above...
// The ground floor is for rooms; the dorms come next, as many as the building's share of beds needs (four beds a dorm), then
// rooms again. A building starts with the ground floor and its dorm floors; Add a floor buys one more (FLOORS). Beds still come
// with the hall and Expand (core/halls.js) and fill the dorms on their own; a dorm not full yet shows its bare bunks.
//
// What's stored (save v113): a room built in a building is a `hall.build` entry with `part` (the building) and `bay` (its room
// number), no squares; `hall.floors[part]` the floors bought there; `hall.dorms[part][k]` dorm k's fit-out (DORM_TIERS, 1 when
// missing). Everything else is worked out here, never stored. Pure logic.

import { FLOORS, DORM_TIERS, PIECES } from '../data/hallBuild.js';
import { hallMap, heldParts, bedsOnFloor, partAt } from './hallbuild.js';
import { hallIn, residents, syncHalls } from './halls.js';
import { hallShut } from './raids.js';
import { moveCash, money } from './money.js';
import { copyState } from './copy.js';

const aName = (p) => `${/^[aeiou]/i.test(p.name) ? 'an' : 'a'} ${p.name.toLowerCase()}`;
/** Is this build entry a room in a building's floors (not on the grid)? */
export const inBay = (b) => b?.bay != null;
/** The fit-out of tier n (1 Bunks, 2 Capsules, 3 Pods). */
export const dormTier = (n) => DORM_TIERS.find((t) => t.tier === n) ?? DORM_TIERS[0];

/** The buildings a hall holds now, as parts. [] for a hall map without parts. */
export const buildingParts = (hall) => heldParts(hallMap(hall?.district), hall?.level ?? 1).filter((p) => p.inside);

/** How many of the hall's own beds stand in each building it holds: { [part]: n }. */
export function bedsByPart(hall) {
  const site = hallMap(hall?.district);
  const out = Object.fromEntries(buildingParts(hall).map((p) => [p.id, 0]));
  for (const b of bedsOnFloor(hall, site)) { const id = partAt(site, b.x, b.y)?.id; if (id in out) out[id] += 1; }
  return out;
}

/** How many dorms a building has: enough for its share of beds (data/sites.js `beds`), or for the beds in it if more. */
export const dormsIn = (part, beds) => Math.ceil(Math.max(part?.beds ?? 0, beds) / FLOORS.dormBeds);
/** The floors a building comes with: the ground floor, and the floors its dorms need. */
export const baseFloors = (dorms) => 1 + Math.ceil(dorms / FLOORS.rooms);

/**
 * One building of a hall, floor by floor: { part, name, beds, dorms, base, bought, floors, rooms: [slot] } with a slot for each
 * room, bottom first: { bay, floor, side: 'L' | 'R', kind: 'room' | 'dorm', built (the build entry, a room), dorm (its number,
 * 0 first), tier, beds (made up), share (its four, or fewer at the top) }. A room whose own number is taken (a dorm grew into it
 * when the hall expanded) goes to the next free room, up a floor if need be; it is never lost. null for a building not held.
 */
export function buildingOf(hall, partId) {
  const part = buildingParts(hall).find((p) => p.id === partId);
  if (!part) return null;
  const beds = bedsByPart(hall)[partId] ?? 0;
  const dorms = dormsIn(part, beds);
  const base = baseFloors(dorms);
  const bought = hall.floors?.[partId] ?? 0;
  const isDorm = (i) => i >= FLOORS.rooms && i < FLOORS.rooms + dorms;
  const share = Math.max(part.beds ?? 0, beds);
  const built = (hall.build ?? []).filter((b) => inBay(b) && b.part === partId && PIECES[b.piece]?.kind === 'room').sort((a, b) => a.bay - b.bay);
  const at = new Map();
  const later = [];
  for (const b of built) (isDorm(b.bay) || at.has(b.bay) ? later.push(b) : at.set(b.bay, b));
  for (const b of later) { let i = 0; while (isDorm(i) || at.has(i)) i += 1; at.set(i, b); }
  const floors = Math.max(base + bought, Math.ceil((Math.max(-1, ...at.keys()) + 1) / FLOORS.rooms));
  const tiers = hall.dorms?.[partId] ?? [];
  const rooms = Array.from({ length: floors * FLOORS.rooms }, (_, bay) => {
    const where = { bay, floor: Math.floor(bay / FLOORS.rooms), side: bay % FLOORS.rooms ? 'R' : 'L' };
    if (!isDorm(bay)) return { ...where, kind: 'room', built: at.get(bay) ?? null };
    const k = bay - FLOORS.rooms;
    return { ...where, kind: 'dorm', dorm: k, tier: tiers[k] ?? 1, beds: Math.max(0, Math.min(FLOORS.dormBeds, beds - k * FLOORS.dormBeds)), share: Math.min(FLOORS.dormBeds, share - k * FLOORS.dormBeds) };
  });
  return { part: partId, name: part.name, beds, dorms, base, bought, floors, rooms };
}

/** Every building of a hall, as buildingOf has them. */
export const buildingsIn = (hall) => buildingParts(hall).map((p) => buildingOf(hall, p.id));

/** The building a room piece stands in, or null. */
export const roomPart = (hall, pieceId) => (hall?.build ?? []).find((b) => inBay(b) && b.piece === pieceId)?.part ?? null;

// ---- buying a floor -----------------------------------------------------------------------------------------------------

/** The floors the hall has bought, in all its buildings. */
export const floorsBought = (hall) => Object.values(hall?.floors ?? {}).reduce((n, k) => n + k, 0);
/** What the hall's next floor costs, wherever it goes. */
export const floorCost = (hall) => FLOORS.costs[Math.min(floorsBought(hall), FLOORS.costs.length - 1)];

/** Can the tong add a floor to this building? { ok, reason, cost }. */
export function canAddFloor(state, district, partId) {
  const hall = hallIn(state, district);
  const b = hall && buildingOf(hall, partId);
  if (!b) return { ok: false, reason: 'No such building' };
  const cost = floorCost(hall);
  if (hallShut(state, district)) return { ok: false, reason: 'The hall is shut after a raid', cost };
  if (b.floors >= FLOORS.max) return { ok: false, reason: `${b.name} is as tall as it goes (${FLOORS.max} floors)`, cost };
  if (state.cash < cost) return { ok: false, reason: `Needs ${money(cost)}`, cost };
  return { ok: true, reason: 'ready', cost };
}

/** Add a floor to a building: two more rooms. Returns the new state, or prev. */
export function addFloor(prev, district, partId) {
  const can = canAddFloor(prev, district, partId);
  if (!can.ok) return prev;
  const state = copyState(prev);
  const hall = hallIn(state, district);
  hall.floors = { ...(hall.floors ?? {}), [partId]: (hall.floors?.[partId] ?? 0) + 1 };
  moveCash(state, -can.cost, `Built: a floor on ${buildingOf(hall, partId).name.replace(/^The /, 'the ')}`);
  return state;
}

// ---- building a room in a building ----------------------------------------------------------------------------------------

/** Can this room go in this building's room `bay`? { ok, reason }. The same rules as on the grid: level, one a hall, one a tong. */
export function canPlaceRoom(state, district, pieceId, partId, bay) {
  const hall = hallIn(state, district);
  const p = PIECES[pieceId];
  if (!hall || p?.kind !== 'room') return { ok: false, reason: 'No such hall or room' };
  if (hallShut(state, district)) return { ok: false, reason: 'The hall is shut after a raid' };
  const b = buildingOf(hall, partId);
  if (!b) return { ok: false, reason: 'No such building' };
  const slot = b.rooms[bay];
  if (!slot) return { ok: false, reason: 'No such room' };
  if (slot.kind === 'dorm') return { ok: false, reason: 'That floor is a dorm: beds come with the hall' };
  if (slot.built) return { ok: false, reason: `${PIECES[slot.built.piece].name} is there` };
  if (p.needs && hall.level < p.needs) return { ok: false, reason: `Needs a level ${p.needs} hall` };
  if (p.one && (hall.build ?? []).some((x) => x.piece === pieceId)) return { ok: false, reason: `This hall already has ${aName(p)}` };
  if (p.tongOne && (state.halls ?? []).some((h) => (h.build ?? []).some((x) => x.piece === pieceId))) return { ok: false, reason: `The tong already has ${aName(p)}` };
  if (state.cash < p.cost) return { ok: false, reason: `Needs ${money(p.cost)}` };
  return { ok: true, reason: 'ready' };
}

/** Build a room in a building's room `bay`: pay for it and put it on the hall. Returns the new state, or prev. */
export function placeRoom(prev, district, pieceId, partId, bay) {
  if (!canPlaceRoom(prev, district, pieceId, partId, bay).ok) return prev;
  const state = copyState(prev);
  const hall = hallIn(state, district);
  hall.build = hall.build ?? [];
  const n = hall.build.reduce((m, b) => Math.max(m, Number(String(b.id).split('-').at(-1)) || 0), 0) + 1;
  hall.build.push({ id: `${district}-${n}`, piece: pieceId, part: partId, bay, day: state.day });
  moveCash(state, -PIECES[pieceId].cost, `Built: ${PIECES[pieceId].name}`);
  syncHalls(state); // a bunk room's beds count in the roster limit
  return state;
}

// ---- a dorm's fit-out ---------------------------------------------------------------------------------------------------------

/** The next fit-out for dorm k of a building, and whether it can be bought now: { ok, reason, next }. */
export function canUpgradeDorm(state, district, partId, k) {
  const hall = hallIn(state, district);
  const slot = hall && buildingOf(hall, partId)?.rooms.find((r) => r.kind === 'dorm' && r.dorm === k);
  if (!slot) return { ok: false, reason: 'No such dorm', next: null };
  const next = DORM_TIERS.find((t) => t.tier === slot.tier + 1) ?? null;
  if (!next) return { ok: false, reason: `Already ${dormTier(slot.tier).name}`, next };
  if (hallShut(state, district)) return { ok: false, reason: 'The hall is shut after a raid', next };
  if (next.needs && hall.level < next.needs) return { ok: false, reason: `Needs a level ${next.needs} hall`, next };
  if (state.cash < next.cost) return { ok: false, reason: `Needs ${money(next.cost)}`, next };
  return { ok: true, reason: 'ready', next };
}

/** Fit out dorm k of a building one step up. Returns the new state, or prev. */
export function upgradeDorm(prev, district, partId, k) {
  const can = canUpgradeDorm(prev, district, partId, k);
  if (!can.ok) return prev;
  const state = copyState(prev);
  const hall = hallIn(state, district);
  const tiers = [...(hall.dorms?.[partId] ?? [])];
  while (tiers.length <= k) tiers.push(1);
  tiers[k] = can.next.tier;
  hall.dorms = { ...(hall.dorms ?? {}), [partId]: tiers };
  moveCash(state, -can.next.cost, `Built: ${can.next.name.toLowerCase()} in a dorm`);
  return state;
}

// ---- who sleeps where ---------------------------------------------------------------------------------------------------------

/**
 * Who sleeps where in a hall: { [opId]: { part, dorm, berth, tier } }. The hall's residents take its beds in order (as
 * bedsOnFloor lays them, building by building); a building's beds fill its dorms four at a time. Anyone past the hall's own beds
 * sleeps in the Bunk room (`dorm: null`, `bunks: true`, tier 1), in the building it was built in.
 */
export function sleepersIn(state, district) {
  const hall = hallIn(state, district);
  if (!hall) return {};
  const site = hallMap(district);
  const beds = bedsOnFloor(hall, site);
  const ids = new Set(buildingParts(hall).map((p) => p.id));
  const count = {};
  const out = {};
  residents(state, district).forEach((op, i) => {
    const bed = beds[i];
    if (!bed) { const part = roomPart(hall, 'bunks'); if (part) out[op.id] = { part, dorm: null, berth: i - beds.length, tier: 1, bunks: true }; return; }
    const part = partAt(site, bed.x, bed.y)?.id;
    if (!ids.has(part)) return;
    const n = count[part] ?? 0;
    count[part] = n + 1;
    const dorm = Math.floor(n / FLOORS.dormBeds);
    out[op.id] = { part, dorm, berth: n % FLOORS.dormBeds, tier: hall.dorms?.[part]?.[dorm] ?? 1 };
  });
  return out;
}

/**
 * The dorm fit-outs at work today, for the day tick (core/time.js): { [opId]: tier } for everyone who sleeps in a Capsules or Pods
 * dorm. Empty, and cheap, while no hall has fitted one out.
 */
export function dormFitOuts(state) {
  const out = {};
  for (const hall of state.halls ?? []) {
    if (!Object.values(hall.dorms ?? {}).some((t) => t.some((n) => n > 1))) continue;
    for (const [id, s] of Object.entries(sleepersIn(state, hall.district))) if (s.tier > 1) out[id] = dormTier(s.tier);
  }
  return out;
}
