// Building up a hall (drafts/PROPOSAL-hall-building.md; DESIGN.md 2026-11-06): pieces placed on a grid
// over the hall's own map (data/sites.js HALLS). Content only: what each piece costs, how much floor
// it takes, and how it's drawn (shapes on the site, so a raid's fight uses them as cover). The rules
// are in core/hallbuild.js. Numbers are first guesses for the playtest.
import { RAID } from './raids.js';

export const HALL_BUILD = {
  cell: 30, cols: 12, rows: 8, // a 12 × 8 grid of 30-unit cells over the 360 × 240 plan
  floorBase: 6, floorPerLevel: 4, // cells a hall can build on: 6 at level 1, +4 for each Expand
  refund: 0.5, // removing a piece gives back this share of its cost
  keepClear: 18, // no cell this near the way in, the way out, or where either side starts
  perThreat: 3, // every this many defence pieces lower a raid's threat by 1, never below 1 (owner, 2026-11-06)
};

/** What the rooms do (slice 2a): for the people who live in that hall. */
export const ROOM_EFFECT = {
  baseRest: 8, // fatigue shed a day at home without a canteen (core/time.js)
  clinicHeal: 2, // injury days healed a day at home with a clinic (1 without)
  canteenRest: 12, // fatigue shed a day at home with a canteen (8 without, core/time.js)
  stashKeeps: 0.5, // walking out loses this share of what was kept there
  lookoutWarn: 4, // a raid is warned this many days ahead (3 without, data/raids.js)
  denJobs: 10, // a den counts as this many more jobs together for loyalty (core/loyalty.js): a raise about 10% smaller, still capped
  docShare: 0.75, // with a cyber doc in the tong, implants cost this share (core/gear.js)
};

/**
 * The work board (owner, 2026-11-06: "middle man jobs ... these rookies and solo guys would be coming
 * here to take on work that we give them"): each Sunday a hall with one brokers small outside work in
 * its district to street freelancers, never the jobs on the tong's own board, and takes a cut
 * (core/broker.js). Jobs a week: the hall's level.
 */
export const BROKER = {
  cut: 0.2, // the tong's share of what each brokered job pays
  wrong: 0.1, // the chance one goes wrong: no fee, and that client's trust falls
  wrongTrust: -2,
  lead: 0.15, // each week, the chance a freelancer who did well asks to join (a recruit lead)
};

/**
 * Rooms as slots on floors (owner, 2026-12-09, docs/mockups/2026-12-09-hall-rooms/: "a building opens in the side view"):
 * each of a hall's buildings (an inside part of its compound, data/sites.js `parts`) has floors, a floor two rooms side
 * by side, and every room fills one slot, whatever it is. What's built inside is `hall.rooms`; the floors a building has
 * are `hall.floors[part]` (its first number below until one is added). Sleeping is a room too: a dorm sleeps up to 4,
 * and a hall's beds are its dorms' beds. Dorms come with the buildings (the first with the hall, one more with each
 * Expand, as the beds did) and the one bought (`extraBeds`, the old bunk room); a dorm with 2 is made up to 4 by the next
 * beds, so the bed count is what it always was. The rules are in core/hallrooms.js and core/hallbuild.js.
 */
export const ROOMS = {
  perFloor: 2,
  floors: { room: [2, 3], flat: [2, 3], kitchen: [1, 2] }, // a building's floors: [it comes with, the most]
  floorCost: 20000, // another floor on a building: two more rooms, no more rent
  dormBeds: 4, // the most a dorm sleeps
  extraBeds: 2, extraCost: 15000, extraNeeds: 2, // the bunks bought once a hall (was the bunk room, a 3 × 2 piece)
};

/** A dorm: not built, it comes with a building (or the extra beds). */
export const DORM = {
  name: 'Dorm',
  about: 'Where our people sleep. A dorm comes with each building we take; one with two beds is made up to four by the next two.',
};

/**
 * A dorm's tiers (owner, 2026-12-09: "Can the bedrooms be upgraded? ... something maybe like a cyberpunk pod"; the numbers
 * as proposed, checked with scripts/sim-dorms.mjs). A dorm's `tier` is an index here (none: 0). `rest`: the fatigue its
 * sleepers shed a day at home is this many times the usual; `heal`: a share more injury days healed a day at home, paid in
 * whole days on a fixed rhythm (core/time.js). `cost`: to go up to this tier from the one below. Beds stay the same.
 * Capsules' healing share (an eighth: a day in eight) was added 2026-12-10 (owner: "Give capsules a small healing share")
 * after scripts/sim-dorms.mjs found faster rest alone changed nothing a careful crew feels.
 */
export const DORM_TIERS = [
  { name: 'Bunks', about: 'Steel bunks, a curtain each if you are lucky. Rest and healing as usual.', rest: 1, heal: 0, effect: 'Rest and healing as usual' },
  { name: 'Capsules', about: 'Plywood capsules fitted into the room, a blind and a reading light each. Whoever sleeps here rests a quarter faster, and heals a little faster.', rest: 1.25, heal: 0.125, cost: 3000, effect: 'Rest +25% · injuries heal +12.5% · its sleepers, at home' },
  { name: 'Pods', about: 'Moulded sleep pods with frosted doors and their own air. Whoever sleeps here rests half again as fast, and injuries heal a quarter faster.', rest: 1.5, heal: 0.25, cost: 7500, effect: 'Rest +50% · injuries heal +25% · its sleepers, at home' },
];

/** The auto turret (slice 3, owner 2026-11-06: no crew, can't be knocked out): it fires each round of a raid on its own. */
export const TURRET = { aim: 8, damage: 5, shots: 6 };

const plate = '#5d6b7a';

/**
 * The pieces. size: [w, h] in cells as placed unturned; turns: whether it can be turned 90°.
 * shapes(x, y, rot): site shapes in plan units, (x, y) the top-left of its cells, rot 0 or 1.
 */
export const PIECES = {
  barricade: {
    name: 'Barricade', kind: 'defence', cost: 2000, size: [1, 1], turns: false, what: 'half cover',
    about: 'Crates and a table on its side. Half cover in a raid.',
    shapes: (x, y) => [{ t: 'rect', cls: 'sp-cover', x: x + 8, y: y + 10, w: 14, h: 10, fill: '#6b5a2a' }],
  },
  plate: {
    name: 'Steel plate', kind: 'defence', cost: 4000, size: [1, 1], turns: true, what: 'full cover',
    about: 'A steel plate on legs. Full cover in a raid: two of ours can stand behind it.',
    shapes: (x, y, rot) => [rot ? { t: 'rect', cls: 'sp-cover', x: x + 12, y: y + 2, w: 6, h: 26, fill: plate } : { t: 'rect', cls: 'sp-cover', x: x + 2, y: y + 12, w: 26, h: 6, fill: plate }],
  },
  wall: {
    name: 'Inner wall', kind: 'defence', cost: 3000, size: [1, 1], turns: true, what: 'solid',
    about: 'A wall section. Nobody stands in it in a raid.',
    shapes: (x, y, rot) => [rot ? { t: 'rect', cls: 'sp-block', x: x + 13, y, w: 4, h: 30 } : { t: 'rect', cls: 'sp-block', x, y: y + 13, w: 30, h: 4 }],
  },
};

// Rooms (slice 2a): a room of the hall's own, its walls drawn on the plan with a door, its fittings
// inside. Fittings are 'sp-fit' (no fight cover), so a raid is fought the same with or without it.
// w, h in plan units; the room is drawn at (x, y), turned rooms already swapped.
const room = (x, y, w, h, fit) => [
  { t: 'rect', cls: 'sp-hallroom', x: x + 2, y: y + 2, w: w - 4, h: h - 4 },
  { t: 'rect', cls: 'sp-door', x: x + 2, y: y + h / 2 - 6, w: 3, h: 12 },
  ...fit(x + 2, y + 2, w - 4, h - 4),
];
const fit = (x, y, w, h, fill) => ({ t: 'rect', cls: 'sp-fit', x, y, w, h, fill });
/** A room's size in plan units at its turn: [w, h]. */
const span = (size, rot) => (rot ? [size[1] * 30, size[0] * 30] : [size[0] * 30, size[1] * 30]);

/** The bunk room's fittings: three cots in the beds' own look (a pillow, a blanket on a frame), the frame a little taller
 *  than a bed for the bunk above, set in a row along the long side. */
const bunkFits = (rx, ry, iw, ih) => {
  const long = iw > ih, n = 3, gap = 4;
  const run = ((long ? iw : ih) - 12 - gap * (n - 1)) / n, depth = (long ? ih : iw) - 12;
  return [...Array(n).keys()].flatMap((i) => {
    const a = 6 + i * (run + gap);
    const bx = long ? rx + a : rx + 6, by = long ? ry + 6 : ry + a, bw = long ? run : depth, bh = long ? depth : run;
    return long
      ? [fit(bx, by, bw, bh, '#3a4352'), fit(bx + 1.5, by + 1.5, bw - 3, 9, '#8b9aab'), fit(bx + 1.5, by + 12, bw - 3, bh - 13.5, '#4a5566')]
      : [fit(bx, by, bw, bh, '#3a4352'), fit(bx + 1.5, by + 1.5, 9, bh - 3, '#8b9aab'), fit(bx + 12, by + 1.5, bw - 13.5, bh - 3, '#4a5566')];
  });
};

Object.assign(PIECES, {
  clinic: {
    effect: `Injuries heal ×${ROOM_EFFECT.clinicHeal} · this hall's crew, at home`,
    name: 'Clinic', kind: 'room', cost: 18000, size: [2, 2], turns: false, needs: 2, one: true, what: 'heals ×2',
    about: 'Two beds, a drug cabinet and a lamp. Injuries heal twice as fast for whoever lives here, while they\'re home.',
    shapes: (x, y) => room(x, y, 60, 60, (rx, ry, w, h) => [fit(rx + 6, ry + 6, 22, 8, '#8b9aab'), fit(rx + 6, ry + h - 14, 22, 8, '#8b9aab'), fit(rx + w - 12, ry + 6, 8, 16, '#d8e2ea'), fit(rx + w - 17, ry + h - 22, 12, 3, '#3de8d8'), fit(rx + w - 12.5, ry + h - 26.5, 3, 12, '#3de8d8')]),
  },
  canteen: {
    effect: `Rest +${Math.round((ROOM_EFFECT.canteenRest / ROOM_EFFECT.baseRest - 1) * 100)}% · this hall's crew, at home`,
    name: 'Canteen', kind: 'room', cost: 10000, size: [3, 2], turns: true, needs: 2, one: true, what: 'rest faster',
    about: 'A long table, a rice cooker that never goes off. Whoever lives here shakes off fatigue faster at home.',
    shapes: (x, y, rot) => { const [w, h] = span([3, 2], rot); return room(x, y, w, h, (rx, ry, iw, ih) => (iw > ih ? [fit(rx + 10, ry + ih / 2 - 5, iw - 20, 10, '#6b5a2a'), fit(rx + iw - 14, ry + 4, 10, 8, '#f2d541')] : [fit(rx + iw / 2 - 5, ry + 10, 10, ih - 20, '#6b5a2a'), fit(rx + 4, ry + ih - 14, 8, 10, '#f2d541')])); },
  },
  stash: {
    effect: `Raid walk-out losses −${Math.round((1 - ROOM_EFFECT.stashKeeps) * 100)}%`,
    name: 'Stash', kind: 'room', cost: 10000, size: [2, 2], turns: false, one: true, what: 'walk out: lose half',
    about: 'A safe bolted to the floor under a false board. Walk out of a raid and we lose half as much.',
    shapes: (x, y) => room(x, y, 60, 60, (rx, ry, w, h) => [fit(rx + w / 2 - 11, ry + h / 2 - 11, 22, 22, '#5d6b7a'), fit(rx + w / 2 - 3, ry + h / 2 - 3, 6, 6, '#f2d541')]),
  },
  lookout: {
    effect: `Raid warning ${RAID.warnDays} → ${ROOM_EFFECT.lookoutWarn} days · this hall`,
    name: 'Lookout', kind: 'room', cost: 12000, size: [2, 2], turns: false, one: true, what: 'warned 4 days',
    about: 'A stool at a window that sees the street both ways. We hear of a raid on this hall a day sooner.',
    shapes: (x, y) => room(x, y, 60, 60, (rx, ry, w) => [fit(rx + 4, ry + 2, w - 8, 4, '#3de8d8'), fit(rx + w / 2 - 5, ry + 14, 10, 10, '#6b5a2a')]),
  },
  workboard: {
    effect: `Brokers 1 job a week per hall level · ${Math.round(BROKER.cut * 100)}% cut · ${Math.round(BROKER.lead * 100)}% a week, a recruit lead`,
    name: 'Work board', kind: 'room', cost: 8000, size: [2, 2], turns: false, one: true, what: 'brokers work',
    about: 'A cork board, a kettle and a bench by the door. Street freelancers come in for the small work we broker, and the tong keeps a fifth of the fee. Now and then one asks to join.',
    shapes: (x, y) => room(x, y, 60, 60, (rx, ry, w, h) => [fit(rx + 4, ry + 4, w - 8, 14, '#6b5a2a'), fit(rx + 8, ry + 7, 8, 6, '#e8e2d0'), fit(rx + 20, ry + 8, 8, 5, '#e8e2d0'), fit(rx + 32, ry + 6, 8, 7, '#e8e2d0'), fit(rx + 6, ry + h - 12, w - 12, 6, '#4a5566')]),
  },
  den: {
    effect: "Pay rises asked about 10% smaller · this hall's crew",
    name: 'Den', kind: 'room', cost: 14000, size: [3, 2], turns: true, needs: 2, one: true, what: 'loyalty',
    about: 'A mahjong table and a karaoke screen. Whoever lives here sticks with us: they ask a little less when they want a new deal.',
    shapes: (x, y, rot) => { const [w, h] = span([3, 2], rot); return room(x, y, w, h, (rx, ry, iw, ih) => [fit(rx + iw / 2 - 9, ry + ih / 2 - 9, 18, 18, '#2a5a3a'), fit(rx + 4, ry + 4, iw > ih ? 20 : 4, iw > ih ? 4 : 20, '#ff5fae')]); },
  },
  cyberdoc: {
    effect: `Implants −${Math.round((1 - ROOM_EFFECT.docShare) * 100)}% · the whole tong · one per tong`,
    name: 'Cyber doc', kind: 'room', cost: 25000, size: [2, 2], turns: false, needs: 3, one: true, tongOne: true, what: 'implants −25%',
    about: 'A chair, a lamp and a doc who doesn\'t ask. While the tong has one, implants cost a quarter less. One in the whole tong.',
    shapes: (x, y) => room(x, y, 60, 60, (rx, ry, w, h) => [fit(rx + w / 2 - 8, ry + h / 2 - 12, 16, 24, '#4a5566'), fit(rx + w / 2 - 3, ry + 6, 6, 6, '#b48cff'), fit(rx + w - 12, ry + h - 14, 8, 10, '#b48cff')]),
  },
});

PIECES.turret = {
  name: 'Auto turret', kind: 'defence', cost: 12000, size: [1, 1], turns: false, needs: 2, one: true, what: 'fires on its own',
  about: `A gun on a post with a motion sensor. In a raid it fires at the nearest raider every round, ${TURRET.shots} bursts a fight, with nobody on it. It counts as a defence piece.`,
  shapes: (x, y) => [
    { t: 'rect', cls: 'sp-turret', x: x + 12, y: y + 12, w: 6, h: 6, fill: '#8b9aab' },
    { t: 'rect', cls: 'sp-turret', x: x + 17, y: y + 14, w: 9, h: 2, fill: '#ff3d5f' },
  ],
};

// Posts (2026-11-12, the hall as a fortress): where our people stand when they hold the front gate, in
// fixed slots on the compound (data/sites.js `stands`): windows on the buildings' fronts, a nest on a
// roof, the gate. Built like a piece (hall.build, with `slot`), no squares of floor; they count as
// defences for lowering a raid's threat; a raid by the front gate stands whoever we put on them
// there (core/raids.js postAssignments). `where`: the kind of slot it goes in; cover and `high` are
// what the person standing there gets in the fight (core/battle.js: high shoots easier, is harder to hit).
const post = (x, y, w, h, fill) => ({ t: 'rect', cls: 'sp-post', x: x - w / 2, y: y - h / 2, w, h, ...(fill ? { fill } : {}) });
Object.assign(PIECES, {
  window: {
    name: 'Window post', kind: 'post', cost: 2500, size: [0, 0], turns: false, where: 'window', cover: 'full', high: false, what: 'full cover',
    about: 'A window on a building\'s front with sandbags on the sill. Whoever stands here fights from full cover.',
    shapes: (x, y) => [post(x, y, 18, 8)],
  },
  nest: {
    name: 'Rooftop nest', kind: 'post', cost: 6000, size: [0, 0], turns: false, where: 'roof', needs: 2, cover: 'full', high: true, what: 'full cover, from above',
    about: 'A sandbagged corner on a roof, looking down on the forecourt. Whoever stands here fights from full cover and from height: shoots a little easier, is a little harder to hit.',
    shapes: (x, y) => [post(x, y, 16, 16)],
  },
  gate: {
    name: 'Gate post', kind: 'post', cost: 3000, size: [0, 0], turns: false, where: 'gate', cover: 'half', high: false, what: 'half cover, at the gate',
    about: 'A guard post beside the front gate. Whoever stands here fights from half cover, close to the raiders as they come in.',
    shapes: (x, y) => [post(x, y, 10, 14)],
  },
});

/** The site shapes for a hall's pieces (defences and posts; rooms are inside, never on the raid's map): [{ piece, x, y, rot }], x and y in cells. */
export function buildShapes(build = []) {
  const c = HALL_BUILD.cell;
  // A post stands in a slot, at the slot's own point on the plan (`px`, `py`), not on a square.
  return build.flatMap((b) => (b.slot ? PIECES[b.piece]?.shapes(b.px, b.py) : PIECES[b.piece]?.shapes(b.x * c, b.y * c, b.rot ?? 0)) ?? []);
}
