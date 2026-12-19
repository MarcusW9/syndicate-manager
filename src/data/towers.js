// Glass Heights towers to fight inside (phase 5 of drafts/PLAN-map-variety.md; design log "Inside floors to fight on",
// 2026-12-19; mockups in docs/mockups/2026-12-19-inside-fights/, round 2). Each tower is a shell drawn by hand: its outline,
// its core (lifts, service lift, stairs) and its pillars, the same on every floor of that tower. core/towerfloor.js lays out
// each floor inside it from the floor's number. Content only: the shapes here are what the site plan draws.
//
// A shell: { id, name, F (the floor, wall to wall), solid (the core's boxes: nothing stands or is built there), outside (map
// strips beyond the glass), ways (every door onto the floor: { id, kind: lift | service | stair, at, face }), pillars ([x, y]),
// runs (the stretches of outside wall rooms may be built against: { side, a, b }), shapes, labels }.

export const TOWER_W = 360, TOWER_H = 240;
const STAIR = '#111317';

const box = (x, y, w, h) => ({ x, y, w, h });
const rect = (cls, x, y, w, h, fill) => ({ t: 'rect', cls, x, y, w, h, ...(fill ? { fill } : {}) });
/** A lift car with its doors on one face (n, s, e or w). */
const lift = ({ x, y, w, h }, face) => [rect('sp-lift', x, y, w, h), face === 'e' ? rect('sp-liftdoor', x + w - 1.5, y + 3, 3, h - 6)
  : face === 'w' ? rect('sp-liftdoor', x - 1.5, y + 3, 3, h - 6) : face === 's' ? rect('sp-liftdoor', x + 3, y + h - 1.5, w - 6, 3) : rect('sp-liftdoor', x + 3, y - 1.5, w - 6, 3)];
const steps = (q) => ({ t: 'row', cls: 'sp-step', x: q.x + 4, y: q.y + 6, w: q.w - 8, h: 1.5, step: 5, n: Math.floor((q.h - 10) / 5), axis: 'y' });
const stairDoor = ([x, y], face) => (face === 'e' || face === 'w' ? rect('sp-stairdoor', x - 1.5, y - 7, 3, 14) : rect('sp-stairdoor', x - 7, y - 1.5, 14, 3));
const stairwell = (q) => [rect('sp-floor', q.x, q.y, q.w, q.h, STAIR), steps(q)];

/** Tower 1: a square tower round a central core. Passenger lifts face north, the service lift south, a stair each side. */
function coreTower() {
  const F = box(6, 6, 348, 228);
  const core = box(136, 84, 88, 76);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + 44, core.y], face: 'n' },
    { id: 'svc', kind: 'service', at: [core.x + 44, core.y + core.h], face: 's' },
    { id: 'stW', kind: 'stair', at: [core.x, core.y + 52], face: 'w' },
    { id: 'stE', kind: 'stair', at: [core.x + core.w, core.y + 52], face: 'e' },
  ];
  return {
    id: 'core', name: 'a Glass Heights tower', F, solid: [core], outside: [], ways,
    pillars: [[72, 62], [72, 178], [288, 62], [288, 178]],
    runs: [{ side: 'n', a: F.x, b: F.x + F.w }, { side: 's', a: F.x, b: F.x + F.w }, { side: 'w', a: F.y, b: F.y + F.h }, { side: 'e', a: F.y, b: F.y + F.h }],
    shapes: [
      rect('sp-core', core.x, core.y, core.w, core.h),
      ...lift(box(core.x + 10, core.y + 4, 30, 22), 'n'), ...lift(box(core.x + 48, core.y + 4, 30, 22), 'n'), ...lift(box(core.x + 32, core.y + 46, 24, 26), 's'),
      ...stairwell(box(core.x + 4, core.y + 32, 24, 40)), ...stairwell(box(core.x + 60, core.y + 32, 24, 40)),
      stairDoor(ways[2].at, 'w'), stairDoor(ways[3].at, 'e'),
    ],
    labels: [{ x: core.x + 30, y: core.y - 4, text: 'LIFTS' }, { x: core.x + 14, y: core.y + core.h + 10, text: 'SERVICE LIFT' }],
  };
}

/** Tower 2: a long, thin slab. The lifts in the middle of the north wall, a stair in each end, the service lift north-east. */
function slabTower() {
  const F = box(6, 36, 348, 168);
  const core = box(136, 36, 88, 46);
  const stW = box(6, 36, 42, 58), stE = box(312, 146, 42, 58), svc = box(312, 36, 42, 40);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + 44, core.y + core.h], face: 's' },
    { id: 'svc', kind: 'service', at: [svc.x + 21, svc.y + svc.h], face: 's' },
    { id: 'stW', kind: 'stair', at: [stW.x + 21, stW.y + stW.h], face: 's' },
    { id: 'stE', kind: 'stair', at: [stE.x, stE.y + 24], face: 'w' },
  ];
  const inner = (q) => box(q.x + 3, q.y + 3, q.w - 6, q.h - 6);
  return {
    id: 'slab', name: 'a Glass Heights slab', F, solid: [core, stW, stE, svc], ways,
    outside: [box(0, 0, TOWER_W, F.y), box(0, F.y + F.h, TOWER_W, TOWER_H - F.y - F.h)], // the city below: nobody stands there
    pillars: [[94, 120], [180, 128], [266, 120]],
    runs: [{ side: 'n', a: stW.x + stW.w + 2, b: core.x - 2 }, { side: 'n', a: core.x + core.w + 2, b: svc.x - 2 }, { side: 's', a: F.x, b: stE.x },
      { side: 'w', a: stW.y + stW.h, b: F.y + F.h }, { side: 'e', a: svc.y + svc.h, b: stE.y }],
    shapes: [
      rect('sp-core', core.x, core.y, core.w, core.h), ...lift(box(core.x + 8, core.y + 6, 34, 34), 's'), ...lift(box(core.x + 46, core.y + 6, 34, 34), 's'),
      rect('sp-core', svc.x, svc.y, svc.w, svc.h), ...lift(box(svc.x + 6, svc.y + 6, 30, 28), 's'),
      rect('sp-core', stW.x, stW.y, stW.w, stW.h), ...stairwell(inner(stW)), stairDoor(ways[2].at, 's'),
      rect('sp-core', stE.x, stE.y, stE.w, stE.h), ...stairwell(inner(stE)), stairDoor(ways[3].at, 'w'),
    ],
    labels: [{ x: core.x + 30, y: core.y + core.h + 10, text: 'LIFTS' }, { x: svc.x - 2, y: svc.y + svc.h + 10, text: 'SERVICE LIFT' },
      { x: stW.x + 4, y: stW.y + stW.h + 12, text: 'STAIRS' }, { x: stE.x + 4, y: stE.y - 4, text: 'STAIRS' }],
  };
}

/** The towers by id. */
export const TOWERS = { core: coreTower(), slab: slabTower() };

/** The rooms a floor can have, with their labels (writer-reviewed, 2026-12-19). The target is always the server room for now. */
export const TOWER_ROOMS = {
  server: { label: 'SERVER ROOM', glass: false },
  meeting: { label: 'MEETING ROOM', glass: true },
  office: { label: 'OFFICE', glass: true },
  pantry: { label: 'PANTRY', glass: false },
  store: { label: 'STORE ROOM', glass: false },
};
/** What fills the rooms that aren't the target (a pick from this list per room). */
export const TOWER_OTHER_ROOMS = ['meeting', 'office', 'meeting', 'pantry', 'store', 'office'];

/**
 * The fights fought on a tower floor (phase 5 slice 2, 2026-12-19): one job for now, the pilot. Which jobs fight inside, and when,
 * is slice 4. { [templateId]: { tower, mode, floors: [lowest, highest] } }: the fight that the way-out call's `mode` starts ('hold':
 * Dig in and send for backup) is fought on a floor of `tower`, picked from the job's id (core/towerfloor.js insideFloorFor).
 */
export const INSIDE_FIGHTS = {
  relay_courier: { tower: 'core', mode: 'hold', floors: [8, 60] },
};
