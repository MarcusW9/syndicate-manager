// What the Lucky Tide's special rooms give, and the thanks for seeing the whole ship (2027-01-02, drafts/PLAN-the-lucky-tide.md step 4; words and numbers in
// data/shipRooms.js). Pure logic; core/expeditions.js plays the days and core/luckyTide.js knows where the rooms are and which have been found.
//
// A room gives its thing once: the day it is found is the only day it gives anything. Rest and practice happen there and then. Cash and gear come home with the
// crew (`e.rooms`, settled by `shipHome`) and are never part of the haul, so a lost big fight doesn't halve them.

import { APEX_GEAR } from '../data/apexGear.js';
import { GEAR, LOOT } from '../data/gear.js';
import { BOW_LINES, SAFE_CASH, SPECIAL_ROOMS, WHOLE_SHIP } from '../data/shipRooms.js';
import { fillLine } from './advlog.js';
import { MAX_STAT } from './development.js';
import { itemName, makeApex, makeItem } from './gear.js';
import { aboard, shipSeen, specialSeen } from './luckyTide.js';
import { money, moveCash } from './money.js';
import { hashRng } from './rng.js';

/** What the gold dealer may give: any Premium piece that isn't a weapon, as often as a job would leave it. */
function notAWeapon(r) {
  const all = Object.entries(LOOT.pool.premium).filter(([type]) => GEAR[type].slot !== 'weapon');
  let at = r * all.reduce((n, [, w]) => n + w, 0);
  for (const [type, w] of all) if ((at -= w) < 0) return type;
  return all.at(-1)[0];
}

/** A special room is found. Returns the log's entry for it. Mutates. */
export function findRoom(state, e, day, crew, id) {
  const room = SPECIAL_ROOMS[id];
  let who = crew[day % crew.length], idle = false;
  if (id === 'birds') for (const op of crew) op.condition.fatigue = 0;
  if (id === 'arcade') {
    who = [...crew].sort((a, b) => (b.stats.piloting ?? 0) - (a.stats.piloting ?? 0)).find((o) => (o.stats.piloting ?? 0) < MAX_STAT) ?? who;
    const from = who.stats.piloting ?? 0;
    if (from >= MAX_STAT) idle = true;
    else { who.stats.piloting = from + 1; (who.growthLog ??= []).push({ stat: 'piloting', from, to: from + 1, day: state.day }); }
  }
  if (id === 'captain') { const { found, of } = specialSeen(state); idle = found === of; }
  (e.rooms ??= []).push({ id, who: who.handle, ...(idle ? { idle } : {}) });
  return { day, tone: 'good', text: fillLine(idle ? room.other : room.log, { who: who.handle, cash: money(SAFE_CASH) }), mark: 'lead', word: room.name };
}

/** The log's entry for a deck of the bow that has just opened. */
export const bowEntry = (day, deck) => ({ day, tone: 'good', text: BOW_LINES[deck], mark: 'lead', word: 'New rooms' });

/**
 * A journey aboard is over, however it went: what the rooms gave is the tong's, and the coat once every room has been seen. Returns
 * { results: lines for the report's list, ship: { rooms: [{ id, text, tier, perks }], bow, found, of, special: { found, of } } }, or null anywhere else. Mutates.
 */
export function shipHome(state, e) {
  if (!aboard(e)) return null;
  const results = [], rooms = [], stash = (item) => { (state.stash ??= []).push(item); return item; };
  for (const { id, who, idle } of e.rooms ?? []) {
    if (idle) { rooms.push({ id, text: '' }); continue; }
    let more = {}, item = '';
    if (id === 'purser') moveCash(state, SAFE_CASH, 'The purser’s safe');
    if (id === 'gold') { const it = stash(makeItem(state, notAWeapon(hashRng(state.seed, 'gold-dealer')()), 'premium')); item = itemName(it); more = { tier: it.tier, perks: [...it.perks] }; }
    rooms.push({ id, text: fillLine(SPECIAL_ROOMS[id].got, { who, item, cash: money(SAFE_CASH) }), ...more });
  }
  const seen = shipSeen(state), ship = state.luckyTide;
  if (ship && seen.found === seen.of && !ship.coat) {
    ship.coat = state.day;
    const it = stash(makeApex(state, WHOLE_SHIP.coat));
    results.push({ tone: 'good', text: fillLine(WHOLE_SHIP.got, { item: APEX_GEAR[it.apex].name }), tier: it.tier, apex: it.apex, perks: [`apex:${it.apex}`] });
  }
  return { results, ship: { rooms, bow: e.bow ?? null, ...seen, special: specialSeen(state) } };
}
