// Glass Heights towers to fight inside (phase 5 of drafts/PLAN-map-variety.md; design log "Inside floors to fight on",
// 2026-12-19; mockups in docs/mockups/2026-12-19-inside-fights/, round 2). Each tower is a shell drawn by hand: its outline,
// its core (lifts, service lift, stairs) and its pillars, the same on every floor of that tower. core/towerfloor.js lays out
// each floor inside it from the floor's number. Content only: the shapes here are what the site plan draws.
//
// A shell: { id, name, F (the floor, wall to wall), solid (the core's boxes: nothing stands or is built there), outside (map
// strips beyond the glass), ways (every door onto the floor: { id, kind: lift | service | stair, at, face }), pillars ([x, y]),
// runs (the stretches of outside wall rooms may be built against: { side, a, b }), shapes, labels, and optionally outline (the
// glass as a closed list of corners, where the floor is not a plain box: the corner tower's cut corner) }.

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

const OUTSIDE = '#06080b';

/** Tower 3 (slice 4, 2026-12-19): an L, its north-east corner cut away. The core stands off-centre at the elbow: the passenger lifts
 *  face east into the wide wing, the service lift north, a stair on its west face; a second stair in the south-west corner. */
function cornerTower() {
  const F = box(6, 6, 348, 228);
  const notch = box(246, 6, 108, 84); // the cut corner: the city below, nobody stands there
  const core = box(140, 92, 76, 88);
  const stSW = box(6, 184, 46, 50);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + core.w, core.y + 54], face: 'e' },
    { id: 'svc', kind: 'service', at: [core.x + 38, core.y], face: 'n' },
    { id: 'stC', kind: 'stair', at: [core.x, core.y + 55], face: 'w' },
    { id: 'stSW', kind: 'stair', at: [stSW.x + stSW.w, stSW.y + 25], face: 'e' },
  ];
  const inner = (q) => box(q.x + 3, q.y + 3, q.w - 6, q.h - 6);
  return {
    id: 'corner', name: 'a Glass Heights corner tower', F, solid: [core, stSW], outside: [notch], ways,
    outline: [[F.x, F.y], [notch.x, F.y], [notch.x, notch.y + notch.h], [F.x + F.w, notch.y + notch.h], [F.x + F.w, F.y + F.h], [F.x, F.y + F.h]],
    pillars: [[80, 62], [80, 150], [186, 48], [300, 150]],
    runs: [{ side: 'n', a: F.x, b: notch.x }, { side: 'e', a: notch.y + notch.h, b: F.y + F.h }, { side: 's', a: stSW.x + stSW.w + 2, b: F.x + F.w }, { side: 'w', a: F.y, b: stSW.y - 2 }],
    shapes: [
      rect('sp-floor', notch.x, notch.y - 6, notch.w + 6, notch.h + 6, OUTSIDE),
      rect('sp-core', core.x, core.y, core.w, core.h),
      ...lift(box(core.x + 26, core.y + 4, 24, 22), 'n'), ...lift(box(core.x + 46, core.y + 30, 26, 22), 'e'), ...lift(box(core.x + 46, core.y + 56, 26, 22), 'e'),
      ...stairwell(box(core.x + 4, core.y + 30, 24, 50)), stairDoor(ways[2].at, 'w'),
      rect('sp-core', stSW.x, stSW.y, stSW.w, stSW.h), ...stairwell(inner(stSW)), stairDoor(ways[3].at, 'e'),
    ],
    labels: [{ x: core.x + core.w + 4, y: core.y + 44, text: 'LIFTS' }, { x: core.x + 4, y: core.y - 4, text: 'SERVICE LIFT' }, { x: stSW.x + 4, y: stSW.y - 4, text: 'STAIRS' }],
  };
}

/** Tower 4 (slice 4, 2026-12-19): a narrow tower, its core against the west glass. The passenger lifts face east across the floor, a
 *  stair opens south out of the core; the service lift stands in the north-east corner and the other stair in the south-east. */
function sideTower() {
  const F = box(36, 6, 288, 228);
  const core = box(36, 70, 62, 100);
  const svc = box(276, 6, 48, 40), stSE = box(276, 190, 48, 44);
  const ways = [
    { id: 'lift', kind: 'lift', at: [core.x + core.w, core.y + 40], face: 'e' },
    { id: 'svc', kind: 'service', at: [svc.x + 24, svc.y + svc.h], face: 's' },
    { id: 'stC', kind: 'stair', at: [core.x + 30, core.y + core.h], face: 's' },
    { id: 'stSE', kind: 'stair', at: [stSE.x, stSE.y + 22], face: 'w' },
  ];
  const inner = (q) => box(q.x + 3, q.y + 3, q.w - 6, q.h - 6);
  return {
    id: 'side', name: 'a narrow Glass Heights tower', F, solid: [core, svc, stSE], ways,
    outside: [box(0, 0, F.x, TOWER_H), box(F.x + F.w, 0, TOWER_W - F.x - F.w, TOWER_H)], // the city either side: nobody stands there
    pillars: [[164, 66], [164, 174], [250, 120]],
    runs: [{ side: 'n', a: F.x, b: svc.x - 2 }, { side: 's', a: F.x, b: stSE.x - 2 }, { side: 'w', a: F.y, b: core.y - 2 }, { side: 'w', a: core.y + core.h + 2, b: F.y + F.h },
      { side: 'e', a: svc.y + svc.h + 2, b: stSE.y - 2 }],
    shapes: [
      rect('sp-core', core.x, core.y, core.w, core.h),
      ...lift(box(core.x + 30, core.y + 8, 28, 24), 'e'), ...lift(box(core.x + 30, core.y + 36, 28, 24), 'e'),
      ...stairwell(box(core.x + 4, core.y + 64, 50, 32)), stairDoor(ways[2].at, 's'),
      rect('sp-core', svc.x, svc.y, svc.w, svc.h), ...lift(box(svc.x + 8, svc.y + 6, 32, 28), 's'),
      rect('sp-core', stSE.x, stSE.y, stSE.w, stSE.h), ...stairwell(inner(stSE)), stairDoor(ways[3].at, 'w'),
    ],
    labels: [{ x: core.x + core.w + 4, y: core.y + 6, text: 'LIFTS' }, { x: svc.x - 50, y: svc.y + svc.h + 10, text: 'SERVICE LIFT' },
      { x: stSE.x + 4, y: stSE.y - 4, text: 'STAIRS' }],
  };
}

/** The towers by id. */
export const TOWERS = { core: coreTower(), slab: slabTower(), corner: cornerTower(), side: sideTower() };

/** The rooms a floor can have, with their labels (writer-reviewed, 2026-12-19). The target is always the server room for now. */
export const TOWER_ROOMS = {
  server: { label: 'SERVER ROOM', glass: false },
  meeting: { label: 'MEETING ROOM', glass: true },
  office: { label: 'OFFICE', glass: true },
  pantry: { label: 'PANTRY', glass: false },
  store: { label: 'STORE ROOM', glass: false },
  // Targets a job can name in INSIDE_FIGHTS (`room`; 2026-12-20, the owner's pick from docs/mockups/2026-12-20-inside-next/ part a):
  // never one of the other rooms. The fight's goal names them ('inside.room.*' in data/fightText.js).
  study: { label: 'STUDY', glass: false }, // Penthouse Heist: the vault behind the scroll painting in the study
  records: { label: 'RECORDS ROOM', glass: false }, // A Clean Record: the records room behind the nurses' station
  // A penthouse's rooms (2026-12-20, Penthouse Heist's floor 71: a home, not an office; INSIDE_FIGHTS `home`).
  bedroom: { label: 'BEDROOM', glass: false },
  dining: { label: 'DINING ROOM', glass: true },
  kitchen: { label: 'KITCHEN', glass: false },
};
/** What fills the rooms that aren't the target (a pick from this list per room). */
export const TOWER_OTHER_ROOMS = ['meeting', 'office', 'meeting', 'pantry', 'store', 'office'];
/** What fills the rooms of a penthouse (a home floor) that aren't the target; it always has a bedroom. */
export const TOWER_HOME_ROOMS = ['bedroom', 'dining', 'bedroom', 'kitchen', 'bedroom'];

/**
 * The jobs played on a tower floor (core/towerfloor.js insideFloorFor). { [templateId]: { tower | towers, floors: [lowest, highest] | floor } }:
 * `tower` names the building; without it, one of `towers` (default: every tower) is picked from the job's id. `floors` is a range picked
 * from the job's id; `floor` a floor the brief names, and `layouts` how many ways that floor can be laid out in each tower, picked from the
 * job's id (2026-12-29: without it the same job met the same four floors for ever). `room`: the target's kind in TOWER_ROOMS (default the server room; 2026-12-20). `home`: the
 * floor is a home (a penthouse: sofas, rugs, a dining table, bedrooms; no desks), not an office (2026-12-20).
 * Slice 2 (2026-12-19): Relay Courier, the pilot, in the core tower. Slice 4 (2026-12-19, the owner's list): Glass Heights jobs whose
 * target is plausibly a server room up a tower. Run and gun stays outside (its van would be a lift: unsettled). 2026-12-20: Penthouse Heist and
 * A Clean Record name their own room. 2026-12-20 (the owner's picks from the mockup's parts b and c): the floor is the job's, shown from
 * the walk inside on; every fight from there on is fought on it, Run and gun to the lift included (`mode` is gone).
 */
export const INSIDE_FIGHTS = {
  relay_courier: { tower: 'core', floors: [8, 60] }, // the pilot: its floors stay where slice 2 put them
  data_pull: { floors: [8, 60] }, // a firm's payroll on a server that isn't on any network
  data_scrub: { floors: [8, 60] }, // a Veridian-Apex lab's open terminal among the racks
  keep_one_copy: { floors: [8, 60] }, // the records office ("her pass still opens both floors")
  still_clocked_in: { floors: [8, 60] }, // the access records ("the records room is two floors above")
  a_clean_record: { floor: 42, layouts: 24, room: 'records' }, // the private ward "on the forty-second floor", its records room
  penthouse: { floor: 71, layouts: 24, room: 'study', home: true }, // the vault "71 floors up", behind the scroll painting in the study; a home, not an office
};

/**
 * The words of a job's floor (2026-12-20, the inside-next mockup's part c; writer-reviewed): the stamp over the map as the watch moves onto
 * the floor and back to the street (ui/watch.js), and the feed's heading and line as the crew reaches the zone inside (core/mission.js
 * enterZone; the heading is a multi-map stop's, `wf-stop`).
 */
export const FLOOR_WORDS = {
  up: 'UP TO FLOOR {floor}',
  down: 'DOWN TO THE STREET',
  heading: 'Floor {floor}',
  arrive: 'The passenger lift opens and the crew steps out.',
};
