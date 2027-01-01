// The live battle view's staging (drafts/PROPOSAL-live-battle-view.md 5.1, 2026-11-12): where each unit of an
// engine-2 fight stands on the site map. Pure. The rules (core/fight.js) have cover ('open', 'half', 'full') and no
// coordinates; this maps the rules' state onto the site's real fight spots (core/fightspots.js) so the cover drawn
// is the cover used. It never draws a roll and never writes to the fight: positions are staging only.
//
// Two steps:
//   stageSpots(site, zone, need)  at the fight's start (core/runfight.js startFight; the save migration for a fight
//                                 already going): the site's fight spots, plus half-cover spots made from the site's
//                                 own cover (a container's end), the van, the overwatch perch, the target, and the
//                                 enemies' ways in. Stored on the fight as b.spots, so the layout needs no site.
//   layoutFight(b, spots)         any time: { units: { [unitId]: Place }, points }. Deterministic; leaves b deep-equal.
//
// When the site has no spot left with the cover the rules give someone, they stand on open ground and the place
// carries `mark` (the cover the rules give): the stage draws a low barrier there, so the picture still shows the
// rules' cover (owner, 2026-11-12: "derive, then mark"). The rules are never changed to fit the picture.
//
// Place { at: [x, y], spot: index | null, side: 'crew' | 'guards' | null, cover, mark: 'half' | 'full' | null,
//         derived: bool, stance, entrance?: [x, y] }
// stance: 'up' | 'hunker' | 'boarding' | 'down' | 'dead' | 'aboard' | 'gone' (runners);
//         'up' | 'approaching' | 'down' | 'fled' (enemies).
// Unit ids: a runner's own id; an enemy's is enemyUnit(n), 'e:<n>'.

import { fightSpots, siteRects, siteWalls, wallsAllow, doorways, BLOCK } from './fightspots.js';
import { siteHeight } from '../data/sites.js';
import { carried } from './gear.js';
import { SPECIAL_LOOK_RULES, SPECIAL_LOOK_DEFAULT, COUNTER_LOOK_RULES, COUNTER_LOOK_DEFAULT, CLOSE_WEAPON_LOOKS } from '../data/fightLooks.js';
import { TIERS, BASE_TIER } from '../data/gear.js';
import { hash01 } from './rng.js';
import { FIGHT } from '../data/fights.js';

/**
 * How the stage draws this runner's special move (data/fightLooks.js SPECIAL_LOOK_RULES: their gear's archetype first,
 * then their role): 'ricochet', 'slash' or 'ping'. Picture only; read once as they enter a fight (core/fight.js runnerOf).
 */
export function specialLook(op) {
  const items = carried(op);
  const has = (r) => (r.gear && items.some((i) => i.type === r.gear))
    || (r.frame && items.some((i) => i.type === 'pistol' && i.look?.frame === r.frame))
    || (r.spec && op?.spec?.id === r.spec)
    || (r.role && op?.role === r.role);
  return SPECIAL_LOOK_RULES.find(has)?.look ?? SPECIAL_LOOK_DEFAULT;
}

/** How a runner's Counter is drawn on a roof (data/fightLooks.js COUNTER_LOOK_RULES): 'blink', 'spin' or 'under'. Picture only. */
export function counterLook(op) {
  const items = carried(op); const s = op?.stats ?? {};
  return COUNTER_LOOK_RULES.find((r) => (r.role && op?.role === r.role) || (r.spec && op?.spec?.id === r.spec) || (r.gear && items.some((i) => i.type === r.gear)) || (r.stat && (s[r.stat] ?? 0) > (s[r.over] ?? 0)))?.look ?? COUNTER_LOOK_DEFAULT;
}

/**
 * How the stage draws a close blow with the weapon this runner fights up close with (data/fightLooks.js CLOSE_WEAPON_LOOKS):
 * { look: 'rods', lit: the tier's colour key or null for Standard }, or null (bare hands, a gun, a close weapon with no look of its own:
 * the plain close blow). `melee`: the runner fights up close (core/fight.js runnerOf), so a carried close weapon is the one in hand.
 * Picture only; read once as they enter a fight.
 */
export function blowLook(op, melee) {
  if (!melee) return null;
  const item = carried(op).find((i) => CLOSE_WEAPON_LOOKS[i.type]);
  if (!item) return null;
  const tier = item.tier && item.tier !== BASE_TIER ? TIERS[item.tier] : null;
  return { look: CLOSE_WEAPON_LOOKS[item.type], lit: tier?.colour ?? null };
}

/**
 * How the stage draws a bow shot (2026-12-07, the owner's pick in the Ability Lab: "Draw, loose, lint", docs/mockups/ability-lab/abilities/bowshot.js):
 * { glow: the bow's glow key (data/gearLooks.js; ui/art.js GLOW_COLOURS), street: a salvaged string that only just lights }, or null when the
 * runner does not loose arrows. Picture only; read once as they enter a fight (core/fight.js runnerOf).
 */
export function bowLook(op, bow) {
  if (!bow) return null;
  const item = carried(op).find((i) => i.type === 'bow');
  return { glow: item?.look?.glow ?? 'cyan', street: !item?.tier || item.tier === BASE_TIER };
}

/** The Liner's beam on the stage (2026-12-10): its glow colour (a street Liner's red diode), and whether it is street. Picture only. */
export function beamLook(op, liner) {
  if (!liner) return null;
  const item = carried(op).find((i) => i.type === 'liner');
  const street = !item?.tier || item.tier === BASE_TIER;
  return { glow: item?.look?.glow ?? (street ? 'red' : 'cyan'), street };
}

export const enemyUnit = (n) => `e:${n}`;

const EDGE = 4; // how far inside the map's edge a way in sits
const END = 12; // a derived half spot: this far along the cover from a full spot, past the container's end
const NEAR = 12; // a derived spot at least this far from any other

const len = (v) => Math.hypot(v[0], v[1]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const round = (p) => [Math.round(p[0]), Math.round(p[1])];

/** Where the line from p going way v leaves the map (360 wide, the site's height), pulled EDGE inside. */
function edgeFrom(p, v, w, h) {
  const ts = [];
  if (v[0] > 0.001) ts.push((w - EDGE - p[0]) / v[0]);
  if (v[0] < -0.001) ts.push((EDGE - p[0]) / v[0]);
  if (v[1] > 0.001) ts.push((h - EDGE - p[1]) / v[1]);
  if (v[1] < -0.001) ts.push((EDGE - p[1]) / v[1]);
  const t = Math.max(0, Math.min(...ts));
  return round([p[0] + v[0] * t, p[1] + v[1] * t]);
}

/**
 * The fight's spots on this site and zone, for staging: fightSpots plus half spots made at the ends of full cover,
 * and the map's points (van, perch, target, the enemies' two ways in). null where the site gives no spots.
 * need: { crew, guards }, how many spots each side wants at least.
 */
export function stageSpots(site, zone, need = { crew: 8, guards: 12 }) {
  const s = fightSpots(site, zone, need);
  if (!s) return null;
  const W = 360;
  const H = siteHeight(site);
  const blocks = siteRects(site).filter((r) => BLOCK.has(r.cls));
  const walls = siteWalls(site); // an inside floor's walls (core/fightspots.js): a derived spot stays on its side of them
  const doors = doorways(walls);
  const C = s.anchors.crew;
  const E = s.anchors.guards;
  const d = unit(sub(E, C));
  const across = [-d[1], d[0]];
  const all = () => [...s.crew, ...s.guards].map((x) => x.at);
  const G = site.grounds?.[zone]; // the roof this fight is on (data/rooftops.js): nobody is placed off it
  const free = (p) => p[0] >= EDGE && p[0] <= W - EDGE && p[1] >= EDGE && p[1] <= H - EDGE
    && (!G || (p[0] >= G.x && p[0] <= G.x + G.w && p[1] >= G.y && p[1] <= G.y + G.h))
    && !blocks.some((r) => p[0] > r.x - 4 && p[0] < r.x + r.w + 4 && p[1] > r.y - 4 && p[1] < r.y + r.h + 4)
    && all().every((q) => len(sub(p, q)) >= NEAR);
  // A container's end: from each full spot, a step further along the cover. Standing there, half of you shows.
  const off = site.fight?.keepOff; // a job's floor (lay 3): no enemy spot by the crew's lift (core/fightspots.js), derived ones included
  const derive = (list, anchor, keep = () => true) => {
    const out = [];
    for (const x of list.filter((y) => y.cover === 'full')) {
      for (const k of [1, -1]) {
        const p = round([x.at[0] + across[0] * END * k, x.at[1] + across[1] * END * k]);
        if (free(p) && keep(p) && wallsAllow(walls, anchor, p, doors)) { const spot = { at: p, cover: 'half', derived: true }; out.push(spot); list.push(spot); }
      }
    }
    return out;
  };
  const crew = s.crew.map((x) => ({ ...x }));
  const guards = s.guards.map((x) => ({ ...x }));
  s.crew = crew; s.guards = guards; // free() reads the lists as they grow
  derive(crew, C);
  derive(guards, E, (p) => !off || len(sub(p, off.at)) >= off.r);
  // The enemies come in from beyond their post (straight on from the line of fire) and from the nearer side. On an inside floor
  // (core/towerfloor.js, site.fight) they come by the floor's own ways in (the service lift and a stair), and the runner sent for
  // comes by the floor's help door (core/runfight.js stageOf), not from the map's edge.
  const side = across[0] * (E[0] - W / 2) + across[1] * (E[1] - H / 2) >= 0 ? across : [-across[0], -across[1]];
  const F = site.fight;
  const own = F?.entrances?.length ? F.entrances : G?.ways;
  const entrances = own ? own.map((p) => [...p]) : [edgeFrom(E, d, W, H), edgeFrom(E, side, W, H)];
  const pts = site.points ?? {};
  return {
    zone, crew, guards, anchors: s.anchors, entrances,
    van: G?.van ?? pts.van ?? site.paths?.in?.[0] ?? C, perch: pts.perch ?? null, target: pts.target ?? null,
    ...(F?.helpDoor ? { helpDoor: [...F.helpDoor] } : {}),
    ...(F?.glass ? { glass: F.glass.map((p) => [...p]) } : {}), // a job's floor (lay 3): the pane the sniper fires through (ui/fightstage.js)
  };
}

/** The spots for a job's fight (core/runfight.js startFight): the inside team plus the standby, two to spare, and room for arrivals. */
export const stageNeed = (crew) => ({ crew: crew + 3, guards: 12 });

const ORDER = ['full', 'half', 'open'];

const samePlace = (p, q) => !!p && !!q && p[0] === q[0] && p[1] === q[1];

/** The panes of these spots (core/fightspots.js `pane`: a spot just inside a glass room's glass), each once: [[x, y], ...]. */
export function paneSpots(spots) {
  const out = [];
  for (const x of [...(spots?.crew ?? []), ...(spots?.guards ?? [])]) if (x.pane && !out.some((p) => samePlace(p, x.at))) out.push(x.at);
  return out;
}
/** Has the pane at this place been shot out (core/fight.js b.panes)? Its spot gives no cover for the rest of the fight. */
export const paneBroken = (b, at) => (b?.panes ?? []).some((p) => samePlace(p, at));

/**
 * Where everyone stands now: a pure read of the fight. spots: b.spots (stageSpots). Runners by seat, then enemies by
 * number; each keeps the same spot while their cover holds (a fixed first choice per unit, so one change does not
 * shuffle the rest). Returns null when the fight has no spots.
 *
 * bound (the live battle view only, core/runfight.js stageOf; 2026-12-12): everyone standing bounds to another spot with
 * the same cover each round, a pure roll of the fight's seed, the round and the unit (hash01), so the picture is a team
 * moving, not portraits standing still. The cover stays the rules'. Bodies, the runner being protected, a hall's post and
 * enemies still coming in keep their place and are placed first, so a body never moves. The rules (the turret's nearest
 * raider) read the layout without it.
 *
 * Glass (2026-12-21, core/fight.js): a broken pane's spot (b.panes) takes nobody. Whoever was behind it (`glass`, the spot) stands
 * there in the open until they take cover again. Where the floor has panes, the places the round's rules read them from are kept
 * (b.places, this round only) and drawn as they were, so the picture and the pane that breaks never disagree.
 */
export function layoutFight(b, spots = b?.spots, { bound = false } = {}) {
  if (!spots) return null;
  const units = {};
  const taken = { crew: new Set(), guards: new Set() };
  const overflow = { crew: 0, guards: 0 };
  const points = { van: spots.van, perch: spots.perch, target: spots.target, entrances: spots.entrances, anchors: spots.anchors };
  // A unit's spot: the list's spots with this cover, starting from its own first choice; else open ground with a mark.
  const place = (sideName, cover, pref, shift = 0) => {
    const list = spots[sideName];
    const tryCover = (c) => {
      const idx = list.map((x, i) => i).filter((i) => list[i].cover === c && !(list[i].pane && paneBroken(b, list[i].at)));
      if (!idx.length) return null;
      for (let k = 0; k < idx.length; k++) { const i = idx[(pref + shift + k) % idx.length]; if (!taken[sideName].has(i)) return i; }
      return null;
    };
    let i = tryCover(cover);
    let mark = null;
    if (i == null && cover !== 'open') { i = tryCover('open'); mark = cover; }
    if (i == null && cover !== 'open') {
      // More people than the site has spots: anyone free, by cover (the mark keeps the rules' cover on screen).
      for (const c of ORDER) { i = tryCover(c); if (i != null) break; }
      if (i != null && list[i].cover !== cover) mark = cover;
    }
    if (i == null) {
      // Still none: a fan round the side's anchor, in the open, marked with the rules' cover.
      const a = spots.anchors[sideName === 'crew' ? 'crew' : 'guards'];
      const k = taken[sideName].size + overflow[sideName]++;
      return { at: [a[0] + ((k % 5) - 2) * 14, a[1] + Math.floor(k / 5) * 14], spot: null, side: sideName, cover, mark: cover === 'open' ? null : cover, derived: false };
    }
    taken[sideName].add(i);
    return { at: list[i].at, spot: i, side: sideName, cover, mark, derived: !!list[i].derived };
  };
  const lerp = (p, q, t) => round([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  // Kept places (b.places, this round): reserved before anyone else is placed. Theirs while their cover is what it was.
  const kept = {};
  const inOpenAtGlass = (f) => !!f.glass && f.cover === 'open';
  if (bound && b.places?.round === b.round) {
    for (const [id, f] of [...b.runners.map((r) => [r.id, r]), ...b.enemies.map((e) => [enemyUnit(e.n), e])]) {
      const at = b.places.units[id];
      if (!at || f.cover !== at[2] || f.fled || f.aboard || (f.withdrawn && !f.dead) || inOpenAtGlass(f)) continue;
      const [side, i] = at;
      const x = spots[side]?.[i];
      if (!x || taken[side].has(i) || (x.pane && paneBroken(b, x.at))) continue;
      taken[side].add(i);
      kept[id] = { at: x.at, spot: i, side, cover: f.cover, mark: x.cover !== f.cover && f.cover !== 'open' ? f.cover : null, derived: !!x.derived };
    }
  }
  const atGlass = (side, f) => ({ at: [...f.glass], spot: null, side, cover: 'open', mark: null, derived: false });

  // The protected runner first (the tech holds the best spot for the work), then by seat.
  // Bounding: who moves this round, and how far along their cover's spots.
  const shiftOf = (id) => Math.floor(hash01(b.showcaseSeed ?? 0, 'bound', b.round ?? 0, id) * 1e6);
  const boundsR = (r) => bound && !r.dead && !r.down && !r.boarding && !r.hunker && !r.aboard && !r.withdrawn && !r.post && r.id !== b.goal?.protect;
  const runners = [...b.runners].sort((x, y) => boundsR(x) - boundsR(y) || (y.id === b.goal?.protect) - (x.id === b.goal?.protect) || x.seat - y.seat);
  for (const r of runners) {
    if (r.withdrawn && !r.dead) { units[r.id] = { at: spots.van, spot: null, side: null, cover: 'open', mark: null, derived: false, stance: 'gone' }; continue; }
    if (r.aboard) { units[r.id] = { at: spots.van, spot: null, side: null, cover: 'open', mark: null, derived: false, stance: 'aboard' }; continue; }
    // A runner on a hall's post (a raid, core/raids.js) holds that very spot while their cover is the post's.
    const post = r.post && r.spot != null && spots.crew[r.spot]?.cover === r.cover && !taken.crew.has(r.spot) ? r.spot : null;
    if (post != null && !inOpenAtGlass(r)) taken.crew.add(post);
    const p = inOpenAtGlass(r) ? atGlass('crew', r) : kept[r.id] ?? (post != null ? { at: spots.crew[post].at, spot: post, side: 'crew', cover: r.cover, mark: null, derived: false } : place('crew', r.cover, r.seat, boundsR(r) ? shiftOf(r.id) : 0));
    const stance = r.dead ? 'dead' : r.down ? 'down' : r.boarding ? 'boarding' : r.hunker ? 'hunker' : 'up';
    // Running for the van: out in the open, between their cover and the van (the rules: board and carry are shot at in the open).
    if (stance === 'boarding') units[r.id] = { ...p, at: lerp(p.at, spots.van, 0.5), cover: 'open', mark: null, stance, from: p.at };
    else units[r.id] = { ...p, stance };
  }
  const ways = spots.entrances ?? [spots.anchors.guards];
  const boundsE = (e) => bound && !e.out && !e.fled && !e.approaching;
  for (const e of [...b.enemies].sort((x, y) => boundsE(x) - boundsE(y) || x.n - y.n)) {
    const entrance = ways[(e.n - 1) % ways.length];
    const id = enemyUnit(e.n);
    if (e.fled) { units[id] = { at: entrance, spot: null, side: null, cover: e.cover, mark: null, derived: false, stance: 'fled', entrance }; continue; }
    const p = inOpenAtGlass(e) ? atGlass('guards', e) : kept[id] ?? place('guards', e.cover, e.n - 1, boundsE(e) ? shiftOf(enemyUnit(e.n)) : 0);
    units[id] = { ...p, stance: e.out ? 'down' : e.approaching ? 'approaching' : 'up', entrance };
  }
  // Run and gun (2026-12-19, the owner's pick "Bounding" in docs/mockups/2026-12-19-run-and-gun): each leg a runner has run takes them a
  // step nearer the van, onto a real spot (either side's, not one an enemy still up stands on), so nobody crosses a container; the
  // carried ride beside whoever has them. Picture only: the rules' cover is unchanged.
  if (b.run && spots.van) runLayout(b, spots, units);
  // In close (2026-12-01, the owner's pick in the Ability Lab, "Step in and swing", docs/mockups/ability-lab/abilities/closeblow.js): a bare-handed
  // runner in among an enemy group (core/fight.js r.close) stands beside it, CLOSE_STAND short of the group's middle on the side they came from,
  // the next one CLOSE_FAN to either side. The rules still give them their cover: this is the picture only (`close: true`, `from`: their spot).
  // With nobody of the group left up they are drawn back on their spot.
  const fan = {};
  for (const r of runners) {
    const u = units[r.id];
    if (!r.melee || r.close == null || !u || !['up', 'hunker'].includes(u.stance)) continue;
    const foes = b.enemies.filter((e) => (e.group ?? 0) === r.close && !e.out && !e.fled).map((e) => units[enemyUnit(e.n)]?.at).filter(Boolean);
    if (!foes.length) continue;
    const c = [foes.reduce((n, q) => n + q[0], 0) / foes.length, foes.reduce((n, q) => n + q[1], 0) / foes.length];
    const d = Math.hypot(u.at[0] - c[0], u.at[1] - c[1]) || 1;
    const dir = [(u.at[0] - c[0]) / d, (u.at[1] - c[1]) / d];
    const k = (fan[r.close] = (fan[r.close] ?? -1) + 1);
    const side = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * CLOSE_FAN;
    const at = round([c[0] + dir[0] * CLOSE_STAND - dir[1] * side, c[1] + dir[1] * CLOSE_STAND + dir[0] * side]);
    units[r.id] = { ...u, at, mark: null, close: true, from: u.at };
  }
  // Stepped out with a shotgun (2026-12-16, the owner's rule; core/fight.js r.stepOut): FIGHT.shotgun.outShort short of the group's middle on
  // the side they came from, in the open, the next one CLOSE_FAN to either side. Unlike close, this is the rules' place too: the cone is fired
  // from it (shotgunCone). Already nearer than that: they stay where they are. Nobody of the group up: back on their spot.
  const outFan = {};
  for (const r of runners) {
    const u = units[r.id];
    if (!r.shotgun || r.stepOut == null || !u || !['up', 'hunker'].includes(u.stance)) continue;
    const c = groupMiddle(b, units, r.stepOut);
    if (!c) continue;
    const d = Math.hypot(u.at[0] - c[0], u.at[1] - c[1]);
    const S = FIGHT.shotgun.outShort;
    if (d <= S) { units[r.id] = { ...u, cover: 'open', mark: null, out: true, from: u.at }; continue; }
    const dir = [(u.at[0] - c[0]) / d, (u.at[1] - c[1]) / d];
    const k = (outFan[r.stepOut] = (outFan[r.stepOut] ?? -1) + 1);
    const side = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * CLOSE_FAN;
    units[r.id] = { ...u, at: round([c[0] + dir[0] * S - dir[1] * side, c[1] + dir[1] * S + dir[0] * side]), cover: 'open', mark: null, out: true, from: u.at };
  }
  return { units, points };
}

export const CARRY_AT = [12, 7]; // where a carried runner is drawn from whoever carries them: slung at their side, half behind them, both faces seen
const RUN_SNAP = 0.5; // how much a spot's distance from the straight line to the van counts against it, beside its distance from the leg's mark

function runLayout(b, spots, units) {
  const van = spots.van;
  const dv = (p) => len(sub(p, van));
  const legs = Math.ceil((b.goal?.vanRound ?? 3) / 2) + 1;
  const held = Object.entries(units).filter(([id, u]) => id.startsWith('e:') && u.stance === 'up').map(([, u]) => u.at);
  const free = spots.crew.filter((x) => !(x.pane && paneBroken(b, x.at))).map((x) => x.at).filter((p) => held.every((q) => len(sub(p, q)) >= NEAR)); // their own side's cover: the guards' spots are in among them
  const atPane = (r) => !!r.glass && r.cover === 'open'; // shot out from behind a pane: drawn at it until they take cover again
  const used = b.runners.filter((r) => (atPane(r) || (!r.runSteps && !r.runFrom)) && !r.carriedBy && !r.dead && ['up', 'hunker', 'down'].includes(units[r.id]?.stance)).map((r) => units[r.id].at); // nobody runs onto someone who has not set off
  const left = (steps) => 1 - Math.min(0.9, steps / legs); // the share of the way still to go after so many legs
  const still = (r) => !!r.runAt || (!!r.runFrom && r.runWas === (r.runSteps ?? 0)); // already placed this round, covering it, or down: they choose first, then whoever is nearest the van
  for (const r of [...b.runners].sort((x, y) => still(y) - still(x) || (x.runFrom && y.runFrom ? dv(x.runFrom) - dv(y.runFrom) : 0) || x.seat - y.seat)) {
    const u = units[r.id];
    if (!u || r.carriedBy || atPane(r) || (!r.runSteps && !r.runFrom) || !['up', 'hunker', 'boarding', 'down'].includes(u.stance)) continue; // the downed lie where they fell; the carried take no spot
    // From where they had got to (runFrom, and runAt once this round has placed them, 2026-12-28), not from where the round would stand them; a fight saved mid-run before that has none.
    const start = r.runFrom ?? u.from ?? u.at;
    const p = 1 - left(r.runSteps ?? 0) / (r.runFrom ? left(r.runWas) : 1);
    const mark = [start[0] + (van[0] - start[0]) * p, start[1] + (van[1] - start[1]) * p];
    const want = dv(start) * (1 - p);
    const open = free.filter((q) => used.every((w) => len(sub(q, w)) >= NEAR)), on = open.filter((q) => dv(q) <= dv(start)); // never back the way they came
    const pick = on.find((q) => r.runAt && len(sub(q, r.runAt)) < 1) ?? (on.length ? on : open)
      .map((q) => ({ q, cost: Math.abs(dv(q) - want) + RUN_SNAP * len(sub(q, mark)) }))
      .sort((x, y) => x.cost - y.cost)[0]?.q;
    if (!pick) continue;
    used.push(pick);
    units[r.id] = u.stance === 'boarding' ? { ...u, at: round([pick[0] + (van[0] - pick[0]) * 0.5, pick[1] + (van[1] - pick[1]) * 0.5]), from: pick } : { ...u, at: pick, mark: u.cover === 'open' ? null : u.cover, run: !!r.runSteps };
  }
  for (const r of b.runners.filter((x) => x.carriedBy && !x.dead)) {
    const c = units[r.carriedBy];
    if (!c || !units[r.id]) continue;
    // Aboard: in the van with everyone (the stage carries them in at their carrier's side, ui/fightstage.js); else slung at the carrier's side.
    units[r.id] = r.aboard ? { ...units[r.id], carried: r.carriedBy } : { ...units[r.id], at: round([c.at[0] + CARRY_AT[0], c.at[1] + CARRY_AT[1]]), run: false, carried: r.carriedBy };
  }
}

/** The middle of an enemy group's bodies still up and in the fight (not coming in), on a layout; null when none. */
function groupMiddle(b, units, group) {
  const at = b.enemies.filter((e) => (e.group ?? 0) === group && !e.out && !e.fled && !e.approaching).map((e) => units[enemyUnit(e.n)]?.at).filter(Boolean);
  if (!at.length) return null;
  return [at.reduce((n, q) => n + q[0], 0) / at.length, at.reduce((n, q) => n + q[1], 0) / at.length];
}

/** The share of a shotgun's hit at distance d (FIGHT.shotgun): whole within `full`, down in a straight line to `edge` at `reach`, 0 past it. */
export function coneShare(d, S = FIGHT.shotgun) {
  if (d <= S.full) return 1;
  if (d > S.reach) return 0;
  return 1 - (1 - S.edge) * ((d - S.full) / (S.reach - S.full));
}

/**
 * A shotgun's cone (2026-12-16; docs/BATTLES.md "The shotgun's cone"): where runner r fires at enemy n from, on the layout `lay` (the round's,
 * layoutFight with bound: what the live view draws). From cover: aimed at the target, FIGHT.shotgun.half either side. Stepped out at the target's
 * group (r.stepOut, the layout stands them there): aimed at the group's middle, outHalf either side. Every enemy up and in the fight inside the
 * reach and angle is in it, nearest first, with its distance and share of the hit; the target is always in it (past the reach: fired at anyway,
 * at the edge share; outside the angle when stepped out: the share at its distance). Pure. null when r or the target has no place on the map.
 * { from, aim, half, reach, out, bodies: [{ n, d, share }] }
 */
export function shotgunCone(b, lay, r, n, S = FIGHT.shotgun) {
  const me = lay?.units?.[r.id]; const t = b.enemies.find((e) => e.n === n); const tu = t && lay?.units?.[enemyUnit(n)];
  if (!me || !tu) return null;
  const out = !!me.out && r.stepOut === (t.group ?? 0);
  const aim = (out && groupMiddle(b, lay.units, r.stepOut)) || tu.at;
  const half = out ? S.outHalf : S.half;
  const from = me.at;
  const ax = Math.atan2(aim[1] - from[1], aim[0] - from[0]);
  const bodies = [];
  for (const e of b.enemies) {
    if (e.out || e.fled || (e.approaching && e.n !== n)) continue;
    const at = lay.units[enemyUnit(e.n)]?.at;
    if (!at) continue;
    const d = Math.hypot(at[0] - from[0], at[1] - from[1]);
    let off = Math.abs(Math.atan2(at[1] - from[1], at[0] - from[0]) - ax) * 180 / Math.PI;
    if (off > 180) off = 360 - off;
    const inside = d <= S.reach && (d < 1 || off <= half);
    if (e.n === n) bodies.push({ n: e.n, d: Math.round(d), share: Math.max(S.edge, coneShare(d, S)), aimed: true });
    else if (inside) bodies.push({ n: e.n, d: Math.round(d), share: coneShare(d, S) });
  }
  bodies.sort((x, y) => x.d - y.d || x.n - y.n);
  return { from, aim: round(aim), half, reach: S.reach, out, bodies };
}
export const CLOSE_STAND = 26; // how far short of its group's middle a runner in close stands (map units)
export const CLOSE_FAN = 30; // how far apart two runners in close with one group stand (wider than two tokens, 2026-12-01)
