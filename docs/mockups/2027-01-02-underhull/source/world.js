// The underhull's rules for the mockup: what lies below, who is there, and how a check or a fight goes. Pure; every number is a placeholder.
import { hashRng } from '../../../../src/core/rng.js';
import { ratedStat } from '../../../../src/core/crew.js';

/** The first row of each layer; the last goes on for ever. */
export const TOP = { 1: 0, 2: 2, 3: 5, 4: 8 }, HP = 4;
export const layerOf = (s) => (s >= TOP[4] ? 4 : s >= TOP[3] ? 3 : s >= TOP[2] ? 2 : 1);
const ROOMS = { 1: ['noodles', 'barber', 'repair', 'tailor', 'store', 'toys', 'printer', 'chrome', 'fishballs', 'metal'], 2: ['shacks', 'stall', 'kitchen', 'bunks', 'barricade', 'charging'], 3: ['sliced', 'press', 'tanks', 'cars', 'winch', 'camp'], 4: ['packed', 'cables', 'nest', 'drones', 'boxes'] };
/** id: [the stat, what a failure brings, the room it happens in]. */
export const CHECKS = { lock: ['tech', 'none'], deal: ['social', 'none'], wade: ['agility', 'hurt'], toll: ['social', 'gang', 'barricade'], sick: ['medical', 'none', 'bunks'], camp: ['stealth', 'scrappers', 'camp'], plate: ['strength', 'hurt', 'sliced'], gas: ['demolitions', 'hurt', 'tanks'], still: ['stealth', 'stray', 'nest'], wire: ['tech', 'hurt', 'cables'], noise: ['cool', 'ripper'], hounds: ['stealth', 'hounds'], puppets: ['tech', 'puppets', 'cables'] };
const DECK = {
  1: [['check', 'lock'], ['find'], ['check', 'deal'], ['talk']],
  2: [['check', 'toll'], ['fight', 'cutters'], ['find'], ['check', 'wade'], ['fight', 'eels'], ['check', 'sick'], ['talk']],
  3: [['fight', 'scrappers'], ['check', 'hounds'], ['check', 'plate'], ['find'], ['check', 'camp'], ['fight', 'ripper'], ['check', 'gas']],
  4: [['check', 'still'], ['check', 'puppets'], ['find'], ['fight', 'stray'], ['check', 'wire'], ['fight', 'hounds'], ['check', 'noise'], ['fight', 'puppets'], ['fight', 'ripper'], ['find']],
};
/** The way down from `top`: row(s) → { s, layer, dir, water, cells: [{ c, room, event, hole, ladder }] }. Each row starts under the last one's hole. */
/** `meet`: one of MEET to run into first, for a look at it. */
export const MEET = { eels: 2, hounds: 3, puppets: 4 };
export function makeWay(seed, top, meet = null) {
  const rows = new Map(), roll = (...k) => hashRng('underhull', seed, ...k)(), pick = (a, ...k) => a[Math.floor(roll(...k) * a.length)];
  const shuffle = (a, ...k) => a.map((x, i) => [roll('deal', ...k, i), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), nth = (a, n, ...k) => shuffle(a, ...k, Math.floor(n / a.length))[n % a.length];
  let met = 0, seen = 0; const count = {};
  return function row(s) {
    if (rows.has(s)) return rows.get(s);
    const over = s > top ? row(s - 1) : null, layer = layerOf(s), c0 = over ? over.cells.at(-1).c : 0, dir = roll('dir', s) < 0.5 ? -1 : 1, n = 1 + Math.floor(roll('n', s) * 2), cells = [], water = layer !== 2 ? 0 : meet === 'eels' && s === top ? 52 : pick([0, 34, 52], 'water', s);
    if (count.layer !== layer) { count.layer = layer; met = 0; }
    for (let i = 0; i <= n + 1; i++) {
      let event = null, room = nth(ROOMS[layer], seen++, 'room', layer);
      if (i && i <= n) {
        event = s === TOP[2] + 0 && i === 1 ? ['standoff'] : s === TOP[4] + 1 && i === 1 ? ['door'] : s > TOP[4] + 1 && s % 4 === 0 && i === 1 ? ['fight', 'patchwork'] : nth(DECK[layer], met++, 'event', layer);
        if (meet && s === top && i === 1) event = ['fight', meet]; else if (event[1] === 'eels' && !water) event = ['fight', 'cutters']; // eels need water
        room = event[0] === 'door' ? 'door' : event[0] === 'standoff' ? 'shacks' : CHECKS[event[1]]?.[2] ?? room;
      }
      if (room === cells.at(-1)?.room) room = ROOMS[layer].find((r) => r !== room);
      cells.push({ c: c0 + dir * i, s, layer, room, event, hole: i === n + 1, ladder: !i && !!over, seed: roll('cell', s, i) });
    }
    const r = { s, layer, dir, cells, water }; rows.set(s, r); return r;
  };
}
export const cashAt = (s, roll) => Math.round((50 + 35 * Math.min(s, 9)) * (0.7 + 0.6 * roll) / 10) * 10; // it stops growing at the ninth row
export const chance = (op, stat, s) => Math.round(Math.max(0.15, Math.min(0.95, 0.4 + 0.04 * ratedStat(op, stat) - 0.013 * s)) * 100);
/** Who stands in the way: [kind, hits to put down, chance to hit, how many it takes off, whom it goes for: 'weak' is whoever is worst hurt]. */
const FOES = { cutters: [['wrecker', 2, 0.3, 1], ['cutter', 3, 0.3, 1]], gang: [['hired', 2, 0.26, 1]], scrappers: [['cutter', 2, 0.3, 1], ['wrecker', 2, 0.3, 1]], stray: [['stray', 2, 0.26, 1]], hounds: [['hound', 1, 0.34, 1, 'weak']], eels: [['eel', 2, 0.32, 1]], puppets: [['puppet', 3, 0.24, 1]], ripper: [['ripper', 6, 0.42, 1]], patchwork: [['patchwork', 8, 0.42, 1]] };
export function foesFor(who, s) {
  const list = FOES[who], alone = who === 'ripper' || who === 'patchwork', n = alone ? 1 : who === 'hounds' ? 3 + (s >= 9 ? 1 : 0) : 2 + (s >= 5 ? 1 : 0) + (s >= 14 ? 1 : 0);
  return Array.from({ length: n }, (_, i) => { const [kind, hp, hit, dmg, goes] = list[i % list.length]; return { kind, hp: hp + Math.floor(Math.max(0, s - 8) / (alone ? 2 : 5)), hit: Math.min(0.75, hit + 0.012 * s), dmg, goes }; });
}
/** The fight, blow by blow: { won, blows: [[seconds, 'us' or 'them', who, at whom, 0 missed, 1 hit, 2 down]] }. crew: [{ op, hp }]; changes their hp. */
export function fight(crew, foes, roll) {
  const them = foes.map((f) => ({ ...f })), blows = []; let t = 0.4, turn = 0;
  const up = (a) => a.map((x, i) => i).filter((i) => a[i].hp > 0);
  while (up(crew).length && up(them).length && blows.length < 90) {
    const us = turn % 2 === 0, a = us ? crew : them, b = us ? them : crew, ai = up(a), bi = up(b), i = ai[Math.floor(turn / 2) % ai.length], j = us ? bi[0] : them[i].goes === 'weak' ? bi.reduce((m, x) => (b[x].hp < b[m].hp ? x : m), bi[0]) : bi[Math.floor(roll() * bi.length)];
    const p = us ? 0.42 + 0.02 * ratedStat(crew[i].op, 'combat') : them[i].hit * Math.min(1, 0.55 + 0.2 * ai.length), hit = roll() < p; let how = 0;
    if (hit) { b[j].hp = Math.max(0, b[j].hp - (us ? 1 : them[i].dmg)); how = b[j].hp ? 1 : 2; }
    blows.push([t, us ? 'us' : 'them', i, j, how]); t += us ? 0.34 : 0.46; turn += 1;
  }
  return { won: up(crew).length > 0, blows, length: t };
}
