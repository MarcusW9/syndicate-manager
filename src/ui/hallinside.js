// A building of a hall in building mode (owner, 2026-12-09: "once you click on a building you can build it up with the
// sideview (no icons / crew) just a building mode"; docs/mockups/2026-12-09-hall-rooms/ T). The building's floors, two
// rooms a floor, each slot a tap target with a chip that says what it is and who uses it, in words; "+ Add a floor" over
// the roof. Beside it, the picked slot: what can be built there, or the room in it and what it does. Rooms are slots
// since save v117 (core/hallrooms.js); the rules and prices are core/hallbuild.js. Markup only.

import { PIECES, ROOMS, DORM, DORM_TIERS } from '../data/hallBuild.js';
import { buildingParts, floorsOf, floorRange, roomAt, slotFloor, roomsIn, dormsOf } from '../core/hallrooms.js';
import { canBuildRoom, canRemoveRoom, canAddFloor, canAddBeds, canUpgradeDorm, refundOf, hallMap } from '../core/hallbuild.js';
import { hallIn, residents, sleepersOf } from '../core/halls.js';
import { isAway } from '../core/crew.js';
import { money } from '../core/money.js';
import { esc } from './shared.js';
import { shopUnder } from './sideskins.js';
import { roomKey } from './roomArt.js';

const FLOOR_NAMES = ['Ground floor', 'First floor', 'Second floor', 'Third floor'];
export const floorName = (k) => FLOOR_NAMES[k] ?? `Floor ${k}`;
/** How many floors up a building's rooms start: 1 over a shop (the shop is the ground floor), else 0. */
export const floorUp = (district, part) => (shopUnder({ district, part }) ? 1 : 0);
/** Room kinds a building can take, in the palette's order (dorms come with the buildings, not here). */
const ROOM_KINDS = () => Object.entries(PIECES).filter(([, p]) => p.kind === 'room').map(([id]) => id);

/** Who a room is for, in a few words: a dorm's sleepers, the clinic's hurt, what a room does. */
export function roomLine(state, hall, room, sleepers = sleepersOf(state, hall)) {
  if (!room) return 'Tap to build';
  if (room.kind === 'dorm') {
    const who = sleepers.get(room.id) ?? [];
    return `${room.beds} ${room.beds === 1 ? 'bed' : 'beds'} · ${who.length ? who.map((o) => o.handle).join(', ') : 'nobody in'}`;
  }
  if (room.kind === 'clinic') {
    const hurt = residents(state, hall.district).filter((o) => (o.condition?.injuryDays ?? 0) > 0);
    return hurt.length ? `${hurt.map((o) => `${o.handle} · ${o.condition.injuryDays} ${o.condition.injuryDays === 1 ? 'day' : 'days'}`).join(', ')}` : `${PIECES.clinic.what} · nobody hurt`;
  }
  return PIECES[room.kind]?.what ?? '';
}
/** A dorm says its tier past bunks (Capsules, Pods: data/hallBuild.js DORM_TIERS). */
export const roomName = (room) => (room ? (room.kind === 'dorm' ? (room.tier ? `${DORM.name} · ${DORM_TIERS[room.tier].name}` : DORM.name) : PIECES[room.kind]?.name ?? room.kind) : 'Empty');

/** The slots of a building, top floor first: [{ floor, slots: [{ slot, room }] }]. */
export function floorsTopDown(hall, part) {
  const n = floorsOf(hall, part);
  return [...Array(n).keys()].reverse().map((f) => ({ floor: f, slots: [...Array(ROOMS.perFloor).keys()].map((i) => { const slot = f * ROOMS.perFloor + i; return { slot, room: roomAt(hall, part, slot) }; }) }));
}

/**
 * The building board: a row a floor (top first), a tile a slot, "+ Add a floor" over the roof. `pick`: { part, slot } or
 * 'floor'. `art`: a room key to its picture (ui/roomArt.js); left out, the tiles are words only (the tests).
 */
export function buildingBoard(state, district, part, pick, { art = null } = {}) {
  const hall = hallIn(state, district);
  if (!hall) return '';
  const sleepers = sleepersOf(state, hall);
  const more = floorsOf(hall, part) < floorRange(part)[1];
  const add = more ? `<button class="hi-grow ${pick === 'floor' ? 'is-on' : ''}" data-action="room-pick" data-id="${esc(`${part}|floor`)}" aria-pressed="${pick === 'floor'}">+ Add a floor<small>${esc(floorName(floorsOf(hall, part) + floorUp(district, part)))} · two rooms · ${esc(money(ROOMS.floorCost))}</small></button>`
    : '<p class="hi-roof">As high as it goes</p>';
  const rows = floorsTopDown(hall, part).map(({ floor, slots }) => `<li class="hi-floor"><span class="hi-floor__n" aria-hidden="true">${floor ? `${floor}F` : 'GF'}</span><ul class="hi-slots" aria-label="${esc(floorName(floor))}">${slots.map(({ slot, room }) => {
    const on = pick && pick !== 'floor' && pick.slot === slot;
    const cls = room ? `is-${room.kind} ${room.kind === 'dorm' ? `is-tier${room.tier ?? 0}` : ''}` : 'is-empty';
    const pic = art ? art(roomKey(room, slot)) : '';
    return `<li><button class="hi-slot ${cls} ${on ? 'is-on' : ''}" data-action="room-pick" data-id="${esc(`${part}|${slot}`)}" aria-pressed="${on}">${pic ? `<span class="hi-slot__art" aria-hidden="true">${pic}</span>` : ''}<span class="hi-chip"><b>${esc(roomName(room))}</b><small>${esc(roomLine(state, hall, room, sleepers))}</small></span></button></li>`;
  }).join('')}</ul></li>`).join('');
  return `<div class="hi-board ${art ? 'has-art' : ''}"><div class="hi-over">${add}<ol class="hi-floors">${rows}</ol>${art ? '<span class="hi-street" aria-hidden="true"></span>' : ''}</div></div>`;
}

/** Who a clinic or a canteen is working on today: everyone at home in the hall who is hurt, or tired, the worst first. */
function helping(state, district, kind) {
  const home = residents(state, district).filter((o) => !o.freelance && !isAway(state, o));
  const by = (key) => home.filter((o) => (o.condition?.[key] ?? 0) > 0).sort((a, b) => b.condition[key] - a.condition[key]);
  const names = (list) => list.map((o) => `<b>${esc(o.handle)}</b>`).join(', ');
  if (kind === 'clinic') {
    const hurt = by('injuryDays');
    return hurt.length ? `Healing twice as fast: ${names(hurt)}.` : 'Nobody at home in this hall is hurt right now.';
  }
  if (kind === 'canteen') { const tired = by('fatigue'); return tired.length ? `Resting faster: ${names(tired)}.` : 'Nobody at home in this hall is tired right now.'; }
  return '';
}

/** The side panel: the picked slot or floor, or the building as a whole. */
export function buildingPanel(state, district, part, pick) {
  const hall = hallIn(state, district);
  if (!hall) return '';
  const name = hallMap(district).parts?.find((p) => p.id === part)?.name ?? 'The building';
  const why = (c) => `<span class="tx-why"><span aria-hidden="true">▲ </span>${esc(c.reason)}</span>`;
  if (pick === 'floor') {
    const c = canAddFloor(state, district, part);
    return `<p class="tx-intro">${esc(floorName(floorsOf(hall, part) + floorUp(district, part)))} on ${esc(name.replace(/^The /, 'the '))}: two more rooms, and the rent stays the same.</p>
      <div class="hi-act">${c.ok ? `<button class="tx-btn" data-action="floor-add" data-id="${esc(part)}">Add a floor · ${esc(money(ROOMS.floorCost))}</button>` : why(c)}</div>`;
  }
  if (!pick) {
    const n = roomsIn(hall, part).length;
    return `<p class="tx-intro">${esc(name)}: ${floorsOf(hall, part)} ${floorsOf(hall, part) === 1 ? 'floor' : 'floors'}, ${n} of ${floorsOf(hall, part) * ROOMS.perFloor} rooms used. Tap a room to see it, or an empty one to build.</p>`;
  }
  const room = roomAt(hall, part, pick.slot);
  const where = `${floorName(slotFloor(pick.slot) + floorUp(district, part))}, ${pick.slot % ROOMS.perFloor ? 'right' : 'left'}`;
  if (!room) {
    // what can be built now first, then what can't yet and why; what the hall already has is one line at the end (2026-12-27)
    const has = (k) => (hall.rooms ?? []).some((r) => r.kind === k);
    const kinds = ROOM_KINDS().filter((k) => !has(k)).map((k) => ({ k, c: canBuildRoom(state, district, k, part, pick.slot) }));
    const built = ROOM_KINDS().filter(has).map((k) => PIECES[k].name.toLowerCase());
    // the hall's two extra bunks, once (2026-12-28; they were on the Grow tab): a small dorm takes them first, else they start one here
    const bunk = hall.extraBeds ? null : canAddBeds(state, district), small = buildingParts(hall).flatMap((b) => dormsOf(hall).filter((r) => r.part === b.id)).find((r) => r.beds < ROOMS.dormBeds);
    const bunks = !bunk ? '' : `<li class="hi-opt"><span><span class="tx-cap">Bunks</span><span class="tx-sub hi-eff">+${ROOMS.extraBeds} beds, once per hall · ${small ? `${ROOMS.dormBeds - small.beds < ROOMS.extraBeds ? 'one here, one in' : 'added to'} the ${small.beds}-bed dorm in ${esc((hallMap(district).parts?.find((x) => x.id === small.part)?.name ?? 'this hall').replace(/^The /, 'the '))}` : 'a new dorm in this room'}</span></span>${bunk.ok ? `<button class="tx-btn" data-action="beds-add" data-id="${esc(district)}" aria-label="${esc(`Add ${ROOMS.extraBeds} beds, ${money(ROOMS.extraCost)}`)}">${esc(money(ROOMS.extraCost))}</button>` : why(bunk)}</li>`;
    const list = [...kinds.filter((x) => x.c.ok), ...kinds.filter((x) => !x.c.ok)].map(({ k, c }) => {
      const p = PIECES[k];
      return `<li class="hi-opt"><span><span class="tx-cap">${esc(p.name)}</span><span class="tx-sub hi-eff">${esc(p.effect ?? p.about)}</span></span>${c.ok ? `<button class="tx-btn" data-action="room-build" data-id="${esc(k)}" aria-label="${esc(`Build ${p.name}, ${money(p.cost)}`)}">${esc(money(p.cost))}</button>` : why(c)}</li>`;
    });
    const nOk = kinds.filter((x) => x.c.ok).length;
    const rows = [...list.slice(0, nOk), ...(bunk?.ok ? [bunks] : []), ...list.slice(nOk), ...(bunk && !bunk.ok ? [bunks] : [])].join('');
    return `<p class="tx-intro">Empty · ${esc(where)}. Each hall can have one of each room. A room helps whoever lives in this hall, on days they're home; the cyber doc helps the whole tong.</p>${rows ? `<ul class="hi-opts">${rows}</ul>` : ''}${built.length ? `<p class="tx-intro hi-built">Already in this hall: ${esc(built.join(', '))}.</p>` : ''}`;
  }
  if (room.kind === 'dorm') {
    const who = sleepersOf(state, hall).get(room.id) ?? [];
    const extra = canAddBeds(state, district);
    const bunks = !hall.extraBeds && room.beds < ROOMS.dormBeds ? `<div class="hi-act">${extra.ok ? `<button class="tx-btn" data-action="beds-add" data-id="${esc(district)}">+${ROOMS.extraBeds} beds · ${esc(money(ROOMS.extraCost))}</button>` : why(extra)}</div>` : '';
    // Its tier, and the next one up (Bunks, Capsules, Pods): what it does for whoever sleeps here, at home.
    const tier = DORM_TIERS[room.tier ?? 0];
    const up = canUpgradeDorm(state, district, room.id);
    const next = up.next ? `<p class="tx-intro"><b>${esc(up.next.name)}</b>: <span class="hi-eff">${esc(up.next.effect)}</span></p>
      <div class="hi-act">${up.ok ? `<button class="tx-btn" data-action="dorm-up" data-id="${esc(room.id)}">Fit ${esc(up.next.name.toLowerCase())} · ${esc(money(up.next.cost))}</button>` : why(up)}</div>` : '';
    return `<p class="tx-intro"><b>${esc(DORM.name)} · ${esc(tier.name)}</b> · ${esc(where)} · ${room.beds} ${room.beds === 1 ? 'bed' : 'beds'}</p>
      <p class="tx-intro hi-eff">${esc(tier.effect)}</p>
      <p class="tx-intro">A dorm's fit-out helps whoever sleeps in it, on days they're home.</p>
      <p class="tx-intro">${who.length ? `Sleeping here: ${who.map((o) => `<b>${esc(o.handle)}</b>`).join(', ')}.` : 'Nobody sleeps here yet.'}</p>${bunks}${next}`;
  }
  const p = PIECES[room.kind];
  const rm = canRemoveRoom(state, district, room.id);
  const helps = helping(state, district, room.kind);
  return `<p class="tx-intro"><b>${esc(p.name)}</b> · ${esc(where)}${room.day ? ` · built day ${room.day}` : ''}</p><p class="tx-intro hi-eff">${esc(p.effect ?? p.about)}</p>${helps ? `<p class="tx-intro">${helps}</p>` : ''}
    <div class="hi-act">${rm.ok ? `<button class="tx-btn tx-btn--ghost" data-action="room-remove" data-id="${esc(room.id)}">Take it out · ${esc(money(refundOf(room.kind)))} back</button>` : why(rm)}</div>`;
}

/** The buildings a hall holds, for a switcher inside one. */
export const heldBuildings = (state, district) => buildingParts(hallIn(state, district));
