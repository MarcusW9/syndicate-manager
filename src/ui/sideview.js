// A hall's building from the side, with the crew in it (2026-12-10; owner: "Add to game now I think settled ... then build it",
// then, picking this over the room pictures: "You go with yours"). Opening a building on a hall's page shows it here: its floors
// and rooms as core/hallrooms.js has them (two rooms a floor, the ground floor first; dorms are rooms too), each room drawn by
// ui/sideart.js, and the people who live in the hall drawn as the cool, taller chibi (ui/figure.js, build `sd`, style `cool`)
// doing what the game says: the badly hurt in the Clinic or their bunk, the tired asleep, the rest in the rooms (the work board,
// the canteen, the den...). Away crews are not drawn. Every room is a tap target (`room-pick`, as on main's building board):
// the side column says what it is and what can be done there (ui/hallinside.js buildingPanel); "+ Add a floor" is over the
// picture and builds it (asked once). On a raid's day the building goes to alarm (owner's pick "Side view alarm"): a red wash and a banner, everyone able in
// armour with their own weapon, heading out or up to their post, the badly hurt left in bed. UI only, as the rest: who stands
// where is read from state each draw, and the walking about is motion only (ui/figrig.js), never saved.

import { hallIn, residents, sleepersOf } from '../core/halls.js';
import { floorsOf, floorRange, roomAt } from '../core/hallrooms.js';
import { canAddFloor } from '../core/hallbuild.js';
import { raidOn, postAssignments } from '../core/raids.js';
import { GEAR } from '../data/gear.js';
import { isAway } from '../core/crew.js';
import { PIECES, DORM_TIERS, ROOMS } from '../data/hallBuild.js';
import { buildingsOf } from './hallbuild.js';
import { floorName, floorUp } from './hallinside.js';
import { shopUnder } from './sideskins.js';
import { money } from '../core/money.js';
import { sideScene, sideSpots, STAIR_TREADS } from './sideart.js';
import { figure, buildGeo } from './figure.js';
import { wornOf } from './fightkit.js';
import { mountFig, setPose, figOf, stillMotion } from './figrig.js';
import { hash } from './art.js';
import { esc, face } from './shared.js';

// ---- the layout: which room goes on which floor -------------------------------------------------------------------------

const ROOM_NAME = { spare: 'Empty room' };
/** A slot's tier is drawn 1 Bunks, 2 Capsules, 3 Pods (ui/sideart.js); a dorm's `tier` in the rules is 0-2 (data/hallBuild.js DORM_TIERS). */
const tierName = (n) => DORM_TIERS[n - 1]?.name ?? 'Bunks';
export const slotName = (slot) => (slot.kind === 'dorm' ? `Dorm ${slot.n}${slot.tier > 1 ? ` · ${tierName(slot.tier)}` : ''}` : ROOM_NAME[slot.kind] ?? PIECES[slot.kind]?.name ?? slot.kind);

/**
 * One building as the picture draws it: { floors (bottom first, each [left, right]), beds, dorms } from core/hallrooms.js. A slot
 * is { kind (a room's kind, 'dorm', or 'spare' for an empty one), bay (its slot), id (the room's), and a dorm's n (its number in
 * the building), tier (1-3) and beds }.
 */
export function sideLayout(state, district, partId) {
  const hall = hallIn(state, district);
  if (!hall) return { floors: [[{ kind: 'spare', bay: 0 }, { kind: 'spare', bay: 1 }]], beds: 0, dorms: 0 };
  const floors = [];
  let n = 0, beds = 0;
  for (let f = 0; f < floorsOf(hall, partId); f++) {
    floors.push([0, 1].map((side) => {
      const bay = f * ROOMS.perFloor + side;
      const r = roomAt(hall, partId, bay);
      if (!r) return { kind: 'spare', bay };
      if (r.kind === 'dorm') { beds += r.beds; return { kind: 'dorm', bay, id: r.id, n: ++n, beds: r.beds, tier: (r.tier ?? 0) + 1 }; }
      return { kind: r.kind, bay, id: r.id };
    }));
  }
  return { floors, beds, dorms: n };
}

/** A raid on this hall today, or being fought: the building's alarm (UI only). The raid, or null. */
export function raidAlarm(state, district) {
  const r = raidOn(state, district);
  return r && r.answer !== 'paid' && r.day <= state.day ? r : null;
}

/** The weapon someone would carry out in a raid, to draw: a rifle, else a pistol, a folding bow or nunchaku from their bag; or null. */
export function weaponToDraw(op) {
  const items = (op.gear?.bag ?? []).map((b) => b.item).filter((i) => GEAR[i?.type]?.slot === 'weapon');
  return ['rifle', 'pistol', 'bow', 'nunchaku'].map((t) => items.find((i) => i.type === t)).find(Boolean) ?? null;
}

// ---- the people: who is where ----------------------------------------------------------------------------------------------

/** What someone at a spot is doing, in a word or two (shown on their card). */
const DOING = {
  'workboard:terminal': 'on the terminal', 'workboard:board': 'going over the board', 'workboard:files': 'in the files', 'canteen:counter': 'at the counter',
  'clinic:chair': 'sitting with a patient', 'clinic:by': 'checking the stock', 'lookout:lens': 'watching the street', 'lookout:desk': 'on the scanner',
  'cyberdoc:chair': 'at the chair', 'cyberdoc:case': 'looking over the implants', 'stash:shelves': 'counting the stock', 'stash:safe': 'at the safe',
};
const doing = (kind, key) => DOING[`${kind}:${key}`] ?? { canteen: 'eating', den: 'unwinding', spare: 'looking around', dorm: 'in the dorm' }[kind] ?? '';
const badlyHurt = (op) => ['serious', 'critical'].includes(op.condition?.injury);

/**
 * Where everyone who lives in a hall is right now, read from state: { [id]: { part, spot, pose, left, state, where } } with
 * `state` one of hurt, asleep, settling, idle; and `out`: the away, as [{ op, where }]. Seeded by the day, so a redraw keeps
 * everyone where they were, and the next day they've moved. The badly hurt take the Clinic's bed (the worst first) or their
 * own bunk; the tired (fatigue over 60) sleep in their bunk; the rest are spread over the rooms' free places.
 */
export function hallLife(state, district) {
  const buildings = buildingsOf(state, district);
  const lay = Object.fromEntries(buildings.map((b) => { const L = sideLayout(state, district, b.id); return [b.id, { ...L, spots: sideSpots(L.floors, { district, part: b.id }) }]; }));
  const slotAt = (part, room) => { const [, f, side] = room.match(/^f(\d+)([LR])$/); return lay[part].floors[+f][side === 'L' ? 0 : 1]; };
  const taken = new Set(), out0 = [], at = {};
  const take = (part, key) => { taken.add(`${part}|${key}`); };
  const free = (part, key) => !taken.has(`${part}|${key}`);
  // each sleeper's berth: their dorm (core/halls.js sleepersOf) and their place in its list, the berth with that number
  const berth = {};
  const roomOfId = {};
  for (const b of buildings) for (const fl of lay[b.id].floors) for (const sl of fl) if (sl.id) roomOfId[sl.id] = { part: b.id, sl };
  for (const [roomId, ops] of sleepersOf(state, hallIn(state, district))) {
    const where = roomOfId[roomId];
    if (!where) continue;
    const L = lay[where.part];
    ops.forEach((op, k) => {
      const key = Object.keys(L.spots).find((x) => L.spots[x].bed === k && /:bed\d$/.test(x) && slotAt(where.part, L.spots[x].room) === where.sl);
      if (key) berth[op.id] = { part: where.part, key, floor: `${L.spots[key].room}:floor` };
    });
  }
  const place = (op, part, key, st, where) => {
    const sp = lay[part].spots[key];
    take(part, key);
    at[op.id] = { part, spot: key, pose: sp.pose ?? 'stand', left: !!sp.left, seat: sp.seat ?? null, state: st, where };
  };
  const who = residents(state, district).filter((op) => !op.freelance);
  const home = [];
  for (const op of who) {
    if (isAway(state, op)) out0.push({ op, where: state.nines?.crewIds.includes(op.id) ? 'Out · in the Nines' : `Out · back day ${op.condition.awayUntil}` });
    else home.push(op);
  }
  // the badly hurt first, the worst first: the Clinic's bed, else their own bunk
  const clinic = buildings.map((b) => ({ part: b.id, key: Object.keys(lay[b.id].spots).find((s) => /:bed$/.test(s) && slotAt(b.id, lay[b.id].spots[s].room).kind === 'clinic') })).find((c) => c.key);
  const hurt = home.filter(badlyHurt).sort((a, c) => (c.condition.injuryDays ?? 0) - (a.condition.injuryDays ?? 0) || (a.id < c.id ? -1 : 1));
  for (const op of hurt) {
    const days = op.condition.injuryDays ?? 0, left = `${op.condition.injury} injury · ${days} ${days === 1 ? 'day' : 'days'}`;
    if (clinic && free(clinic.part, clinic.key)) place(op, clinic.part, clinic.key, 'hurt', `Clinic · ${left}`);
    else if (berth[op.id]) place(op, berth[op.id].part, berth[op.id].key, 'hurt', `In their bunk · ${left}`);
  }
  // a raid today: everyone else able kits up and goes, to their post if it is on this building (its roof or its front window),
  // else out to the street to hold the gate; drawn at where they are going, and walked there from their room (mountSideView)
  const raid = raidAlarm(state, district);
  if (raid) {
    const posts = Object.fromEntries(postAssignments(state, district, raid).filter((a) => a.op).map((a) => [a.op.id, a]));
    const out = {};
    for (const op of home.filter((o) => !at[o.id])) {
      const part = berth[op.id]?.part ?? buildings[0]?.id;
      if (!part) continue;
      const post = posts[op.id];
      const mine = post && post.slot.startsWith(`${part}-`);
      const go = mine && /-roof$/.test(post.slot) ? 'roof' : mine && /-window$/.test(post.slot) ? 'window' : `out${out[part] = (out[part] ?? -1) + 1}`;
      const from = berth[op.id]?.floor ?? 'front';
      const where = post ? `At their post · ${post.name} · ${PIECES[post.piece].name.toLowerCase()}` : 'Heading out to hold the hall';
      take(part, go);
      at[op.id] = { part, spot: go, from, pose: post ? 'aim' : 'alert', left: true, seat: null, state: 'raid', where };
    }
    return { at, out: out0, lay, raid };
  }
  for (const op of home.filter((o) => !at[o.id] && !badlyHurt(o) && (o.condition.fatigue ?? 0) > 60 && berth[o.id])) place(op, berth[op.id].part, berth[op.id].key, 'asleep', 'Asleep in their bunk · worn out');
  // the rest: settling in by their bunk; everyone else somewhere in the rooms, a seeded pick of the free places
  const rooms = buildings.flatMap((b) => Object.entries(lay[b.id].spots).filter(([k, sp]) => sp.room && sp.bed == null && !/:floor$/.test(k)).map(([k, sp]) => ({ part: b.id, key: k, kind: slotAt(b.id, sp.room).kind })));
  for (const op of home.filter((o) => !at[o.id])) {
    const own = berth[op.id];
    if (op.settlingDay === state.day && own && free(own.part, own.floor)) { place(op, own.part, own.floor, 'settling', 'Settling in · free tomorrow'); continue; }
    const open = rooms.filter((r) => free(r.part, r.key) && r.kind !== 'spare');
    const pick = open.length ? open[hash(`${op.id}|${state.day}|where`) % open.length] : null;
    if (pick) { place(op, pick.part, pick.key, 'idle', `${slotName({ kind: pick.kind })} · ${doing(pick.kind, pick.key.split(':')[1])}`); continue; }
    // nowhere left in the rooms: by their bunk, or about the building
    const spare = own && free(own.part, own.floor) ? [own.part, own.floor] : (() => { for (const b of buildings) for (const k of Object.keys(lay[b.id].spots)) if (/^(mid\d|front|f\d[LR]:(floor|middle))/.test(k) && free(b.id, k)) return [b.id, k]; return null; })();
    if (spare) place(op, spare[0], spare[1], 'idle', 'About the hall');
  }
  return { at, out: out0, lay, raid: null };
}

// ---- the picture ---------------------------------------------------------------------------------------------------------

const BUILD = 'sd';
const FT = buildGeo(BUILD).top;
const BLANKETS = ['#55407a', '#2f5a8a', '#8a3046', '#2f6a50', '#7a6430', '#2a6070'];
const sceneCache = new Map();
/** The building's picture, kept by its layout (the drawing is large; it only changes when a room or a bed does). */
function sceneOf(floors, place) {
  const key = JSON.stringify([place, floors]);
  if (!sceneCache.has(key)) { if (sceneCache.size > 12) sceneCache.clear(); sceneCache.set(key, sideScene(floors, 'sv', place)); }
  return sceneCache.get(key);
}

/** One room close up: the units across the frame, and the wall left round the room (ui/sideart.js: a room is 620 × 340). */
const ZOOM = { w: 660, pad: 20 };
let lastIn = null; // the room last shown close up, so a redraw of the same room doesn't move in again
const pct = (v, of) => +(v / of * 100).toFixed(3);

/**
 * The side view of one building of a hall: the picture, a button on each room (an empty one to build in, a built one or a dorm
 * for its card: `pick` is the room picked, its bay), the people in it (each a tap target that opens a card: who, what they're
 * doing, Open), and the list of who is here and who is out, for the side column. On a raid's day, the alarm. Returns
 * { scene, who, here, raid } as HTML strings (raid: the raid or null).
 */
export function renderSideView(state, district, partId, { pick = null } = {}) {
  const life = hallLife(state, district);
  const L = life.lay[partId] ?? { ...sideLayout(state, district, partId), spots: {} };
  const art = sceneOf(L.floors, { district, part: partId, ...(life.raid && shopUnder({ district, part: partId }) ? { shut: true } : {}) }), up = floorUp(district, partId);
  const ops = Object.fromEntries(state.crew.map((o) => [o.id, o]));
  const here = Object.entries(life.at).filter(([, a]) => a.part === partId).map(([id, a]) => ({ op: ops[id], ...a }));
  const labels = art.rooms.map((r) => {
    const [x, y, w, h] = r.box, sl = r.slot, on = pick === sl.bay;
    const beds = sl.kind === 'dorm' || sl.kind === 'bunks' ? ` · ${sl.beds} ${sl.beds === 1 ? 'bed' : 'beds'}` : '';
    const word = sl.kind === 'spare' ? '+ Build a room' : `${slotName(sl)}${beds}`;
    const said = sl.kind === 'spare' ? `Empty room, ${floorName(r.f + up).toLowerCase()}: build a room here` : `${slotName(sl)}${beds}: open`;
    const short = sl.kind === 'spare' ? '+ Build' : sl.kind === 'dorm' ? (sl.tier > 1 ? tierName(sl.tier) : `Dorm ${sl.n}`) : slotName(sl); // on a phone the building is small: a short name, and the whole room is the button
    const box = `--rx:${pct(x, art.w)}%;--ry:${pct(y, art.h)}%;--rw:${pct(w, art.w)}%;--rh:${pct(h, art.h)}%`;
    return `${on ? `<span class="sv-pick" style="left:${pct(x, art.w)}%;top:${pct(y, art.h)}%;width:${pct(w, art.w)}%;height:${pct(h, art.h)}%" aria-hidden="true"></span>` : ''}<button class="sv-room ${sl.kind === 'spare' ? 'is-empty' : ''} ${on ? 'is-on' : ''}" data-action="room-pick" data-id="${esc(`${partId}|${sl.bay}`)}" aria-pressed="${on}" aria-label="${esc(said)}" data-short="${esc(short)}" style="${box};left:${pct(x + 10, art.w)}%;top:${pct(y + 28, art.h)}%">${esc(word)}${sl.kind === 'spare' ? '' : ' <span aria-hidden="true">›</span>'}</button>`;
  }).join('');
  const nF = L.floors.length;
  const floorsTags = art.rooms.filter((r) => r.side === 'L').map((r) => `<span class="sv-fl" style="left:${pct(r.box[0] + 10, art.w)}%;top:${pct(r.box[1] + r.box[3] - 34, art.h)}%">${r.f + up === 0 ? 'GF' : `${r.f + up}F`}</span>`).join('');
  const fig = ({ op, spot, from, pose, left, seat, state: st, where }, k) => {
    const [x, y] = L.spots[spot].at;
    const inside = pose === 'lie' && L.spots[spot].inside ? ` style="${pocket(L.spots[spot].inside)}"` : '';
    const raid = st === 'raid';
    const svg0 = figure(op, { id: `sv${k}`, hurt: st === 'hurt', blanket: st === 'hurt' && /^Clinic/.test(where) ? '#9fc3d6' : BLANKETS[hash(op.id) % BLANKETS.length], build: BUILD, style: 'cool', worn: wornOf(op, { kit: raid, asleep: pose === 'lie', hurt: st === 'hurt', plated: raid }), ...(raid ? { kit: 'armour', weapon: weaponToDraw(op) } : {}) });
    const svg = inside ? svg0.replace(/^<svg /, `<svg${inside} `) : svg0;
    const lie = pose === 'lie';
    return `<span class="pf is-${st}${left ? ' is-left' : ''}${lie ? ' is-lie is-shut' : ''}${room && L.spots[spot].room !== `f${room.f}${room.side}` ? ' is-else' : ''}" data-op="${esc(op.id)}" data-spot="${esc(spot)}"${from ? ` data-from="${esc(from)}"` : ''} data-pose="${esc(pose)}" data-seat="${seat ?? ''}" data-free="${st === 'idle' ? 1 : 0}" style="left:${pct(x, art.w)}%;top:${pct(y, art.h)}%">${svg}${st === 'asleep' ? '<i class="pf-z">z</i><i class="pf-z">z</i>' : ''}${raid ? '<i class="pf-alert" aria-hidden="true"></i>' : ''}
      <button class="pf-hit" data-sv="pick" aria-label="${esc(`${op.handle}: ${where}`)}"></button>
      <span class="pf-card" hidden>${face(op, 'sm')}<span class="pf-card__t"><b>${esc(op.handle)}</b><small data-where>${esc(where)}</small></span><button class="tx-btn" data-action="open-op" data-id="${esc(op.id)}">Open ›</button></span></span>`;
  };
  // the places someone can walk to (not beds), for the walking about (UI only)
  const walkable = Object.fromEntries(Object.entries(L.spots).map(([k, sp]) => [k, { at: sp.at, pose: sp.pose, seat: sp.seat, left: sp.left, f: sp.f, room: !!sp.room && sp.bed == null && !/:middle$/.test(k), kind: sp.room ? (L.floors[+sp.room[1]]?.[sp.room[2] === 'L' ? 0 : 1]?.kind ?? '') : '' }]));
  const raid = life.raid;
  const alarm = raid ? '<span class="sv-wash" aria-hidden="true"></span>' : '';
  const banner = raid ? '<p class="sv-banner" role="status"><b>Raid today</b> <span>Everyone able is kitted up and out to hold the hall. The badly hurt stay in bed.</span></p>' : '';
  // the picked room, close up on a small screen (2026-12-27; styles.css "One room, close up"): the scene is drawn ZOOM units wide to
  // the frame, moved so the room fills it, with the way back out over it (the same room-pick, which lets the room go)
  const room = pick == null ? null : art.rooms.find((r) => r.slot.bay === pick);
  const [zx, zy] = room ? [room.box[0] - ZOOM.pad, room.box[1] - ZOOM.pad] : [0, 0];
  const close = room ? ` is-in" data-in="${esc(`${partId}|${pick}`)}" style="--zw:${pct(art.w, ZOOM.w)}%;--zl:${pct(-zx, ZOOM.w)}%;--zt:${pct(-zy, ZOOM.w)}%;--fx:${pct(zx, art.w)}%;--fy:${pct(zy, art.h)}%;--fs:${+(ZOOM.w / art.w).toFixed(4)}` : '';
  const out = room ? `<button class="sv-out" data-action="room-pick" data-id="${esc(`${partId}|${pick}`)}">‹ Whole building</button>` : '';
  const scene = `${banner}<div class="sv-wrap${close}">${out}<div class="sv-scene ${raid ? 'is-alarm' : ''}" style="--ar:${art.w / art.h};--ft:${FT}" data-floors="${nF}" data-w="${art.w}" data-h="${art.h}" data-treads="${STAIR_TREADS}" data-spots="${esc(JSON.stringify(walkable))}">
      <svg class="sv-art" viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${alarm}${floorsTags}${labels}${here.map(fig).join('')}</div></div>`;
  const all = [...here.map((h) => ({ op: h.op, where: h.where, hurt: h.state === 'hurt' })),
    ...Object.entries(life.at).filter(([, a]) => a.part !== partId).map(([id, a]) => ({ op: ops[id], where: `${buildingsOf(state, district).find((b) => b.id === a.part)?.name ?? 'Elsewhere'} · ${a.where}`, hurt: a.state === 'hurt', other: true })),
    ...life.out.map((o) => ({ op: o.op, where: o.where, out: true }))];
  const who = all.length ? `<ul class="sv-who">${all.map((w) => `<li class="${w.hurt ? 'is-hurt' : ''}${w.out || w.other ? ' is-away' : ''}"><button class="sv-who__b" data-action="open-op" data-id="${esc(w.op.id)}">${face(w.op, 'sm')}<span><b>${esc(w.op.handle)}</b><small>${esc(w.where)}</small></span></button></li>`).join('')}</ul>` : '<p class="tx-intro">Nobody lives in this hall yet.</p>';
  return { scene, who, here: here.length, raid };
}

/**
 * A sleeper's figure clipped to the capsule or pod they lie in (ui/sideart.js ROOM_SPOTS `inside`): a polygon round the opening,
 * in the figure's own box (120 × 210 picture units, its spot at 60, 200), so a left-facing figure's flip mirrors it too.
 */
function pocket([x0, y0, x1, y1, r]) {
  const pts = []; const u = (n) => `calc(${Math.round(n * 10) / 10} * var(--u))`;
  const arc = (cx, cy, from) => { for (let i = 0; i <= 6; i++) { const t = ((from + i * 15) * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
  arc(x1 - r, y0 + r, -90); arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, 90); arc(x0 + r, y0 + r, 180);
  return `clip-path:polygon(${pts.map(([px, py]) => `${u(px + 60)} ${u(py + 200)}`).join(',')})`;
}

/**
 * "+ Add a floor" in the building's head: it builds the floor (ui/actions.js floor-add asks once, as Expand does), the price on the
 * button (2026-12-11; it used to pick the floor and the side column held a second button that built it), with how many floors there
 * are. Can't be built now: the button is off and says why. As high as it goes: says so.
 */
export function floorButton(state, district, partId) {
  const hall = hallIn(state, district);
  if (!hall) return '';
  const n = floorsOf(hall, partId), most = floorRange(partId)[1];
  if (n >= most) return `<span class="sv-floor">${n} ${n === 1 ? 'floor' : 'floors'} · as high as it goes</span>`;
  const c = canAddFloor(state, district, partId);
  return `<span class="sv-floor">${n} of ${most} floors</span><button class="tx-btn sv-floor__b" data-action="floor-add" data-id="${esc(partId)}" aria-label="${esc(`Add a floor: ${floorName(n + floorUp(district, partId)).toLowerCase()}, two rooms, ${money(ROOMS.floorCost)}`)}"${c.ok ? '' : ' disabled'}>+ Add a floor · ${esc(money(ROOMS.floorCost))}</button>${c.ok ? '' : `<span class="tx-why"><span aria-hidden="true">▲ </span>${esc(c.reason)}</span>`}`;
}

// ---- in the page: the rig, taps, and walking about -----------------------------------------------------------------------

/**
 * Wake a side view after the page is drawn (app.js render): every figure takes its pose; tapping someone opens their card
 * (tap again or elsewhere to close); and now and then someone idle gets up and walks to another free place in the building,
 * across the floor or up and down the fire escape a tread a footstep. A no-op without a side view on screen. With reduced
 * motion, everyone holds still and nobody walks.
 */
export function mountSideView(root) {
  const sc = root?.querySelector?.('.sv-scene');
  if (!sc || sc.dataset.awake) return;
  sc.dataset.awake = '1';
  const wrap = sc.closest('.sv-wrap'), inside = wrap?.dataset.in ?? null;
  if (inside && inside !== lastIn) wrap.classList.add('is-moving');
  lastIn = inside;
  const W = +sc.dataset.w, H = +sc.dataset.h, nF = +sc.dataset.floors, TREADS = +sc.dataset.treads;
  const SP = JSON.parse(sc.dataset.spots);
  const els = [...sc.querySelectorAll('.pf')];
  els.forEach((el, k) => { const svg = el.querySelector('svg'); mountFig(svg, k * 1.7); setPose(svg, el.dataset.pose, { seat: +el.dataset.seat || 48 }); });
  // a tap on someone: their card, alone
  sc.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-sv="pick"]');
    if (!hit) return;
    const el = hit.closest('.pf'), card = el.querySelector('.pf-card'), open = card.hidden;
    sc.querySelectorAll('.pf-card').forEach((c) => { c.hidden = true; c.closest('.pf').classList.remove('is-picked'); });
    card.hidden = !open; el.classList.toggle('is-picked', open);
    if (!open) return;
    // keep the card inside what shows of the picture: the whole building, or one room close up
    const f = (wrap ?? sc).getBoundingClientRect();
    card.style.margin = '0'; card.style.maxWidth = `${Math.floor(f.width - 12)}px`;
    const c = card.getBoundingClientRect();
    const dx = Math.max(f.left + 6 - c.left, Math.min(0, f.right - 6 - c.right)), dy = inside && getComputedStyle(wrap.querySelector('.sv-out')).display !== 'none' ? f.bottom - 6 - c.bottom : Math.max(0, f.top + 6 - c.top); // close up: along the foot, clear of the way back
    card.style.margin = `0 0 ${-Math.round(dy)}px ${Math.round(dx)}px`;
  });
  if (stillMotion()) return;
  // ---- walking about (UI only)
  const svgOf = (el) => el.querySelector('svg');
  // A tab out of sight (2026-12-12, owner: "it happens when i am on a tab then i move off and come back ... he slides to where he
  // went"): the browser slows its timers and stops drawing, so a walk would finish as a glide when the tab came back. Out of
  // sight, every wait ends at once and anyone walking is put where they were going; nobody sets off until the tab is back.
  const waits = new Set();
  const sleep = (ms) => new Promise((r) => { const done = () => { clearTimeout(id); waits.delete(done); r(); }; const id = setTimeout(done, ms); waits.add(done); });
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  const onHide = () => { if (!sc.isConnected) { document.removeEventListener('visibilitychange', onHide); return; } if (hidden()) [...waits].forEach((w) => w()); };
  document.addEventListener('visibilitychange', onHide);
  const shown = () => new Promise((r) => { const on = () => { if (!hidden() || !sc.isConnected) { document.removeEventListener('visibilitychange', on); r(); } }; document.addEventListener('visibilitychange', on); on(); });
  const snap = (el, keys) => { // straight to the end of the walk, no transition
    el.style.setProperty('--d', '0s'); el.style.transitionTimingFunction = '';
    const a = SP[keys[keys.length - 2]]?.at, b = SP[keys[keys.length - 1]].at;
    if (a && Math.abs(b[0] - a[0]) > 2) el.classList.toggle('is-left', b[0] < a[0]);
    Object.assign(el.style, pos(b));
  };
  const pos = ([x, y]) => ({ left: `${x / W * 100}%`, top: `${y / H * 100}%` });
  const flight = (a, b) => (a === 'drop' && b === 'kerb') || (/^half\d/.test(a) && /^land\d/.test(b)) || (/^land\d/.test(a) && /^half\d/.test(b));
  const lvl = (f) => nF - f; // floor f's landing on the fire escape, counted from the roof
  const fe = (from, to) => { const r = []; if (from < to) { for (let k = from; k < to; k++) r.push(`land${k}`, `half${k}`); r.push(`land${to}`); } else { for (let k = from; k > to; k--) r.push(`land${k}`, `half${k - 1}`); r.push(`land${to}`); } return r; };
  const route = (a, b) => {
    const fa = SP[a].f, fb = SP[b].f;
    if (fa === fb) return (a[2] !== b[2] && /^f\d[LR]/.test(a) && /^f\d[LR]/.test(b)) ? [a, `mid${fa}`, b] : [a, b];
    const outA = a[2] === 'L' ? [`mid${fa}`] : [], inB = b[2] === 'L' ? [`mid${fb}`] : [];
    return [a, ...outA, `door${fa}`, `landIn${lvl(fa)}`, ...fe(lvl(fa), lvl(fb)), `landIn${lvl(fb)}`, `door${fb}`, ...inB, b];
  };
  const walk = async (el, keys, speed = 165) => {
    const svg = svgOf(el);
    setPose(svg, 'walk', { speed });
    for (let k = 1; k < keys.length; k++) {
      if (!sc.isConnected) return;
      if (hidden()) return snap(el, keys);
      const a = SP[keys[k - 1]].at, b = SP[keys[k]].at;
      if (Math.abs(b[0] - a[0]) > 2) el.classList.toggle('is-left', b[0] < a[0]);
      if (flight(keys[k - 1], keys[k])) {
        // the fire escape a tread a footstep: the body eases tread to tread while the legs step in time
        const up = b[1] < a[1], step = up ? 0.38 : 0.3;
        setPose(svg, 'climb', { up, runStairs: false, rate: 1 / (2 * step), phase: 0 });
        el.style.transitionTimingFunction = up ? 'cubic-bezier(.5,0,.25,1), cubic-bezier(.55,0,.2,1)' : 'cubic-bezier(.4,0,.4,1), cubic-bezier(.6,0,.75,.55)';
        el.style.setProperty('--d', `${step}s`);
        for (let j = 1; j <= TREADS; j++) {
          figOf(svg).phase = (j - 1) * Math.PI;
          Object.assign(el.style, pos([a[0] + (b[0] - a[0]) * j / TREADS, a[1] + (b[1] - a[1]) * j / TREADS]));
          await sleep(step * 1000);
          if (hidden()) return snap(el, keys);
        }
        el.style.transitionTimingFunction = '';
        if (!(keys[k + 1] && flight(keys[k], keys[k + 1]))) setPose(svg, 'walk', { speed });
        continue;
      }
      const s = Math.max(0.25, Math.hypot(b[0] - a[0], b[1] - a[1]) / speed);
      el.style.setProperty('--d', `${s}s`); Object.assign(el.style, pos(b));
      await sleep(s * 1000 + (k === keys.length - 1 ? 80 : 0)); // the last leg lands before they sit or stand (no glide into the pose)
    }
  };
  // a raid's day: each one kitted up sets off from their bunk, a moment apart, down the fire escape and out the front door, or up
  // to the roof's nest, or to the front window; there they take aim (or stand ready). Drawn at the end already, so with reduced
  // motion they are simply there.
  if (sc.classList.contains('is-alarm')) {
    const fromRoof = (from) => { const fa = SP[from].f; return [from, ...(from[2] === 'L' ? [`mid${fa}`] : []), `door${fa}`, `landIn${lvl(fa)}`, ...fe(lvl(fa), 0), 'landIn0', 'roof']; };
    // over a shop, the way out is the fire escape and the ladder down past the shopfront
    const toStreet = (from, to) => { if (!SP.kerb) return [...route(from, 'front'), to]; const fa = SP[from].f; return [from, ...(from[2] === 'L' ? [`mid${fa}`] : []), `door${fa}`, `landIn${lvl(fa)}`, ...fe(lvl(fa), lvl(0)), 'drop', 'kerb', to]; };
    els.filter((el) => el.dataset.from && SP[el.dataset.from] && SP[el.dataset.spot]).forEach(async (el, k) => {
      const svg = svgOf(el), to = el.dataset.spot, from = el.dataset.from;
      el.style.setProperty('--d', '0s'); Object.assign(el.style, pos(SP[from].at)); el.classList.remove('is-left');
      setPose(svg, 'alert');
      await sleep(500 + k * 700);
      const keys = to === 'roof' ? fromRoof(from) : to === 'window' ? route(from, 'window') : toStreet(from, to);
      await walk(el, keys, 230);
      if (!sc.isConnected) return;
      el.classList.add('is-left');
      setPose(svg, el.dataset.pose);
    });
    return;
  }
  const taken = new Set(els.map((el) => el.dataset.spot));
  const WORDS = { dorm: 'In the dorm', workboard: 'Work board', canteen: 'Canteen', den: 'Den', clinic: 'Clinic', lookout: 'Lookout', stash: 'Stash', cyberdoc: 'Cyber doc' };
  const loop = async () => {
    await sleep(4000 + Math.random() * 4000);
    while (sc.isConnected) {
      if (hidden()) { await shown(); await sleep(2500); continue; }
      const idle = els.filter((el) => el.dataset.free === '1' && !el.classList.contains('is-picked'));
      const open = Object.keys(SP).filter((k) => SP[k].room && !taken.has(k));
      if (idle.length && open.length) {
        const el = idle[Math.floor(Math.random() * idle.length)], to = open[Math.floor(Math.random() * open.length)], from = el.dataset.spot;
        el.dataset.free = '0';
        const svg = svgOf(el), say = el.querySelector('[data-where]');
        setPose(svg, 'stand'); await sleep(450);
        taken.delete(from); taken.add(to);
        if (say) say.textContent = SP[from].f === SP[to].f ? 'Walking over' : 'On the fire escape';
        await walk(el, route(from, to));
        if (!sc.isConnected) return;
        el.dataset.spot = to;
        el.classList.toggle('is-left', !!SP[to].left);
        setPose(svg, SP[to].pose ?? 'stand', { seat: SP[to].seat || 48 });
        if (say) say.textContent = WORDS[SP[to].kind] ?? 'About the hall';
        el.dataset.free = '1';
      }
      await sleep(7000 + Math.random() * 7000);
    }
  };
  loop();
}
