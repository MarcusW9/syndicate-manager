// A hall's building from the side, with the crew in it (2026-12-10; owner: "Add to game now I think settled ... then build it";
// scope: "Side view + people, no rule change"). Opening a building on a hall's page shows it here: each room built in it a room
// on a floor, its beds as dorms (ui/sideart.js draws them), and the people who live in the hall drawn as the cool, taller chibi
// (ui/figure.js, build `sd`, style `cool`) doing what the game says: the badly hurt in the Clinic or their bunk, the tired
// asleep, the rest in the rooms (the work board, the canteen, the den...). Away crews are not drawn. Placing rooms stays on the
// grid (the Plan switch on the hall page). Nothing here changes the game: who stands where is read from state each draw, and
// the walking about between rooms and up the fire escape is UI-only motion (ui/figrig.js), never saved.

import { hallIn, residents } from '../core/halls.js';
import { hallMap, partAt } from '../core/hallbuild.js';
import { isAway } from '../core/crew.js';
import { PIECES } from '../data/hallBuild.js';
import { buildingsOf } from './hallbuild.js';
import { sideScene, sideSpots, STAIR_TREADS } from './sideart.js';
import { figure, buildGeo } from './figure.js';
import { mountFig, setPose, figOf, stillMotion } from './figrig.js';
import { hash } from './art.js';
import { esc, face } from './shared.js';

// ---- the layout: which room goes on which floor -------------------------------------------------------------------------

/** Rooms nearest the street first, the dorms in the middle, the rest at the top. The Bunk room's beds are in the dorms. */
const LOW = ['workboard', 'clinic', 'cyberdoc', 'stash'];
const HIGH = ['canteen', 'den', 'lookout'];
/** A dorm sleeps four (two bunks of two). */
export const DORM_BEDS = 4;
const ROOM_NAME = { spare: 'Spare room' };
export const slotName = (slot) => (slot.kind === 'dorm' ? `Dorm ${slot.n}` : ROOM_NAME[slot.kind] ?? PIECES[slot.kind]?.name ?? slot.kind);

/** The room pieces built in one building of a hall (their ids, the Bunk room left out: its beds are drawn as dorms). */
function roomsIn(state, district, partId) {
  const site = hallMap(district), hall = hallIn(state, district);
  return (hall?.build ?? []).filter((b) => PIECES[b.piece]?.kind === 'room' && b.piece !== 'bunks' && partAt(site, b.x, b.y)?.id === partId).map((b) => b.piece);
}

/**
 * One building as floors of two rooms, from what is built in it and its beds (no rule of its own: the grid decides what is
 * built, this only arranges it). Returns { floors (bottom first, each [left, right]), beds, dorms }. A dorm slot carries its
 * number `n` and its `beds` (up to four); an odd room out leaves a spare room at the top.
 */
export function sideLayout(state, district, partId) {
  const b = buildingsOf(state, district).find((x) => x.id === partId);
  const beds = b?.beds ?? 0;
  const rooms = roomsIn(state, district, partId);
  const rank = (k) => (LOW.includes(k) ? LOW.indexOf(k) : HIGH.includes(k) ? 100 + HIGH.indexOf(k) : 50);
  const dorms = Array.from({ length: Math.ceil(beds / DORM_BEDS) }, (_, k) => ({ kind: 'dorm', n: k + 1, beds: Math.min(DORM_BEDS, beds - k * DORM_BEDS) }));
  const low = rooms.filter((k) => rank(k) < 50).sort((a, c) => rank(a) - rank(c)).map((kind) => ({ kind }));
  const high = rooms.filter((k) => rank(k) >= 50).sort((a, c) => rank(a) - rank(c)).map((kind) => ({ kind }));
  const slots = [...low, ...dorms, ...high];
  if (!slots.length || slots.length % 2) slots.push({ kind: 'spare' });
  const floors = [];
  for (let k = 0; k < slots.length; k += 2) floors.push([slots[k], slots[k + 1]]);
  return { floors, beds, dorms: dorms.length };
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
  const lay = Object.fromEntries(buildings.map((b) => { const L = sideLayout(state, district, b.id); return [b.id, { ...L, spots: sideSpots(L.floors) }]; }));
  const slotAt = (part, room) => { const [, f, side] = room.match(/^f(\d+)([LR])$/); return lay[part].floors[+f][side === 'L' ? 0 : 1]; };
  const taken = new Set(), out = [], at = {};
  const take = (part, key) => { taken.add(`${part}|${key}`); };
  const free = (part, key) => !taken.has(`${part}|${key}`);
  // each sleeper's berth: bed i of a building is dorm floor(i / 4)'s berth i % 4
  const berth = {};
  for (const b of buildings) b.who.forEach((op, i) => {
    const n = Math.floor(i / DORM_BEDS) + 1, k = i % DORM_BEDS;
    const key = Object.keys(lay[b.id].spots).find((s) => lay[b.id].spots[s].bed === k && /:bed\d$/.test(s) && slotAt(b.id, lay[b.id].spots[s].room).n === n);
    if (key) berth[op.id] = { part: b.id, key, floor: `${lay[b.id].spots[key].room}:floor` };
  });
  const place = (op, part, key, st, where) => {
    const sp = lay[part].spots[key];
    take(part, key);
    at[op.id] = { part, spot: key, pose: sp.pose ?? 'stand', left: !!sp.left, seat: sp.seat ?? null, state: st, where };
  };
  const who = residents(state, district).filter((op) => !op.freelance);
  const home = [];
  for (const op of who) {
    if (isAway(state, op)) out.push({ op, where: `Out · back day ${op.condition.awayUntil}` });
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
  return { at, out, lay };
}

// ---- the picture ---------------------------------------------------------------------------------------------------------

const BUILD = 'sd';
const FT = buildGeo(BUILD).top;
const BLANKETS = ['#55407a', '#2f5a8a', '#8a3046', '#2f6a50', '#7a6430', '#2a6070'];
const sceneCache = new Map();
/** The building's picture, kept by its layout (the drawing is large; it only changes when a room or a bed does). */
function sceneOf(floors) {
  const key = JSON.stringify(floors);
  if (!sceneCache.has(key)) { if (sceneCache.size > 12) sceneCache.clear(); sceneCache.set(key, sideScene(floors, 'sv')); }
  return sceneCache.get(key);
}

const pct = (v, of) => +(v / of * 100).toFixed(3);

/**
 * The side view of one building of a hall: the picture, a label on each room, the people in it (each a tap target that opens
 * a card: who, what they're doing, Open), and the list of who is here and who is out, for the side column.
 * Returns { scene, who } as HTML strings.
 */
export function renderSideView(state, district, partId) {
  const life = hallLife(state, district);
  const L = life.lay[partId] ?? { ...sideLayout(state, district, partId), spots: {} };
  const art = sceneOf(L.floors);
  const ops = Object.fromEntries(state.crew.map((o) => [o.id, o]));
  const here = Object.entries(life.at).filter(([, a]) => a.part === partId).map(([id, a]) => ({ op: ops[id], ...a }));
  const labels = art.rooms.map((r) => {
    const [x, y] = r.box, beds = r.slot.kind === 'dorm' ? ` · ${r.slot.beds} ${r.slot.beds === 1 ? 'bed' : 'beds'}` : '';
    return `<span class="sv-room" style="left:${pct(x + 10, art.w)}%;top:${pct(y + 28, art.h)}%">${esc(slotName(r.slot))}${beds}</span>`;
  }).join('');
  const nF = L.floors.length;
  const floorsTags = art.rooms.filter((r) => r.side === 'L').map((r) => `<span class="sv-fl" style="left:${pct(r.box[0] + 10, art.w)}%;top:${pct(r.box[1] + r.box[3] - 34, art.h)}%">${r.f === 0 ? 'GF' : `${r.f}F`}</span>`).join('');
  const fig = ({ op, spot, pose, left, seat, state: st, where }, k) => {
    const [x, y] = L.spots[spot].at;
    const svg = figure(op, { id: `sv${k}`, hurt: st === 'hurt', blanket: st === 'hurt' && /^Clinic/.test(where) ? '#9fc3d6' : BLANKETS[hash(op.id) % BLANKETS.length], build: BUILD, style: 'cool' });
    const lie = pose === 'lie';
    return `<span class="pf is-${st}${left ? ' is-left' : ''}${lie ? ' is-lie is-shut' : ''}" data-op="${esc(op.id)}" data-spot="${esc(spot)}" data-pose="${esc(pose)}" data-seat="${seat ?? ''}" data-free="${st === 'idle' ? 1 : 0}" style="left:${pct(x, art.w)}%;top:${pct(y, art.h)}%">${svg}${st === 'asleep' ? '<i class="pf-z">z</i><i class="pf-z">z</i>' : ''}
      <button class="pf-hit" data-sv="pick" aria-label="${esc(`${op.handle}: ${where}`)}"></button>
      <span class="pf-card" hidden>${face(op, 'sm')}<span class="pf-card__t"><b>${esc(op.handle)}</b><small data-where>${esc(where)}</small></span><button class="tx-btn" data-action="open-op" data-id="${esc(op.id)}">Open ›</button></span></span>`;
  };
  // the places someone can walk to (not beds), for the walking about (UI only)
  const walkable = Object.fromEntries(Object.entries(L.spots).map(([k, sp]) => [k, { at: sp.at, pose: sp.pose, seat: sp.seat, left: sp.left, f: sp.f, room: !!sp.room && sp.bed == null && !/:middle$/.test(k), kind: sp.room ? (L.floors[+sp.room[1]]?.[sp.room[2] === 'L' ? 0 : 1]?.kind ?? '') : '' }]));
  const scene = `<div class="sv-wrap"><div class="sv-scene" style="--ar:${art.w / art.h};--ft:${FT}" data-floors="${nF}" data-w="${art.w}" data-h="${art.h}" data-treads="${STAIR_TREADS}" data-spots="${esc(JSON.stringify(walkable))}">
      <svg class="sv-art" viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${floorsTags}${labels}${here.map(fig).join('')}</div></div>`;
  const all = [...here.map((h) => ({ op: h.op, where: h.where, hurt: h.state === 'hurt' })),
    ...Object.entries(life.at).filter(([, a]) => a.part !== partId).map(([id, a]) => ({ op: ops[id], where: `${buildingsOf(state, district).find((b) => b.id === a.part)?.name ?? 'Elsewhere'} · ${a.where}`, hurt: a.state === 'hurt', other: true })),
    ...life.out.map((o) => ({ op: o.op, where: o.where, out: true }))];
  const who = all.length ? `<ul class="sv-who">${all.map((w) => `<li class="${w.hurt ? 'is-hurt' : ''}${w.out || w.other ? ' is-away' : ''}"><button class="sv-who__b" data-action="open-op" data-id="${esc(w.op.id)}">${face(w.op, 'sm')}<span><b>${esc(w.op.handle)}</b><small>${esc(w.where)}</small></span></button></li>`).join('')}</ul>` : '<p class="tx-intro">Nobody lives in this hall yet.</p>';
  return { scene, who, here: here.length };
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
    const x = parseFloat(el.style.left) || 50; // keep the card inside the picture near its edges
    card.style.setProperty('--cx', x < 18 ? '-12%' : x > 82 ? '-88%' : '-50%');
    card.hidden = !open; el.classList.toggle('is-picked', open);
  });
  if (stillMotion()) return;
  // ---- walking about (UI only)
  const svgOf = (el) => el.querySelector('svg');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pos = ([x, y]) => ({ left: `${x / W * 100}%`, top: `${y / H * 100}%` });
  const flight = (a, b) => (/^half\d/.test(a) && /^land\d/.test(b)) || (/^land\d/.test(a) && /^half\d/.test(b));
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
        }
        el.style.transitionTimingFunction = '';
        if (!(keys[k + 1] && flight(keys[k], keys[k + 1]))) setPose(svg, 'walk', { speed });
        continue;
      }
      const s = Math.max(0.25, Math.hypot(b[0] - a[0], b[1] - a[1]) / speed);
      el.style.setProperty('--d', `${s}s`); Object.assign(el.style, pos(b));
      await sleep(s * 1000);
    }
  };
  const taken = new Set(els.map((el) => el.dataset.spot));
  const WORDS = { dorm: 'In the dorm', workboard: 'Work board', canteen: 'Canteen', den: 'Den', clinic: 'Clinic', lookout: 'Lookout', stash: 'Stash', cyberdoc: 'Cyber doc' };
  const loop = async () => {
    await sleep(4000 + Math.random() * 4000);
    while (sc.isConnected) {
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
