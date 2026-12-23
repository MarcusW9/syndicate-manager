// Fight spots (command fights, step 2, 2026-10-30): where everyone stands in a fight, read off the
// site map (data/sites.js), so the cover drawn on the map is the cover in the fight. Pure geometry
// on the site's shapes: the crew gathers where the zone ends, the guards come from their post, and
// each piece of cover between gives a spot on its far side from the other lot (full behind a
// container, half behind a crate or a desk). Where there isn't enough cover, the rest stand in the
// open. The same site and zone always give the same spots.
//
// Spots: { crew: [spot], guards: [spot], anchors: { crew, guards } }, spot { at: [x, y], cover: 'open' | 'half' | 'full', pane? }
// (pane: true where the cover is a glass room's pane on a tower floor, 2026-12-20).
// The crew's come best first (full cover, then half, then open; nearest first within each): they
// take the best cover going as the fight starts. The guards' come nearest their post first: they
// were caught where they stood, one of them on the post itself, in the open.

import { BATTLE } from '../data/battle.js';
import { pickSite, siteHeight } from '../data/sites.js';
import { runPlace, runSite } from './multimap.js';

const MAP = { x0: 6, y0: 6, x1: 354, y1: 232 }; // where anyone can stand (the road too); y1 is for the usual 240-high map: see mapOf
// What counts as cover on a site (data/sites.js classes): containers and crates, desks, market
// stalls, planters, cots, stable blocks. Cover and water are solid (nobody stands in them).
// sp-pane (2026-12-20, glass as cover, step 1): a hidden piece just inside a glass room's pane on a tower floor (core/towerfloor.js panes),
// shorter than FULL_AT, so half cover.
export const COVER = new Set(['sp-cover', 'sp-desk', 'sp-stall', 'sp-planter', 'sp-cot', 'sp-stable', 'sp-pane']);
export const BLOCK = new Set([...COVER, 'sp-water', 'sp-jetty', 'sp-block', 'sp-house', 'sp-drop']); // sp-drop: between two roofs (data/rooftops.js, 2026-12-23); sp-house: a compound's buildings, fought round, not in (2026-11-07)
// Walls drawn as lines (2026-12-19, phase 5 slice 2: an inside floor's partitions and glass walls; a hall's rooms): nobody stands
// on one, and a side's spot is never on the far side of one from where that side stands, unless the straight way runs through a
// gap in it (a doorway). Only on an inside floor (site.inside, core/towerfloor.js): every other site (the district plots, the
// halls, data/places.js stops) keeps its spots as they were, its walls drawn only (tests/fightspots.test.js proves it).
export const WALLS = new Set(['sp-wall', 'sp-glass']);
const WALL_CLEAR = 4; // a spot stands at least this far off a wall
const FULL_AT = 24; // a piece of cover this long or longer (a container) is full cover; smaller is half
const GAP = 6; // how far behind the cover a spot is
const APART = 16; // spots at least this far apart
const SIDE = 8; // two behind a container stand this far either side of its middle
const REACH = 72; // cover this far from a side's anchor counts
const RANK = { full: 0, half: 1, open: 2 };
const MIN_SPLIT = 60; // the guards stand at least this far from the crew

/** Where anyone can stand on this site: the usual box, with its floor where the map's floor is (a hall compound is taller); on the roofs, the
 *  one roof this zone's fight is on (site.grounds, data/rooftops.js). */
const mapOf = (site, zone) => { const g = site.grounds?.[zone]; return g ? { x0: g.x, y0: g.y, x1: g.x + g.w, y1: g.y + g.h } : { ...MAP, y1: siteHeight(site) - 8 }; };

/** Every rect on the site, rows expanded: [{ cls, x, y, w, h }]. */
export function siteRects(site) {
  const out = [];
  for (const s of site.shapes ?? []) {
    if (s.t === 'rect') out.push({ cls: s.cls, x: s.x, y: s.y, w: s.w, h: s.h });
    if (s.t === 'row') {
      for (let i = 0; i < s.n; i++) {
        if (s.skip?.includes(i)) continue;
        out.push({ cls: s.cls, x: s.axis === 'y' ? s.x : s.x + i * s.step, y: s.axis === 'y' ? s.y + i * s.step : s.y, w: s.w, h: s.h });
      }
    }
  }
  return out;
}

/** The wall lines that block spots on this site: [{ x1, y1, x2, y2 }]; none but on an inside floor. */
export const siteWalls = (site) => (site.inside === true ? (site.shapes ?? []).filter((s) => s.t === 'line' && WALLS.has(s.cls)) : []);

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** Whether the straight way from a to p cuts through wall w (touching an end counts). */
function cuts(a, p, w) {
  const q1 = [w.x1, w.y1], q2 = [w.x2, w.y2];
  const d1 = cross(q1, q2, a), d2 = cross(q1, q2, p), d3 = cross(a, p, q1), d4 = cross(a, p, q2);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 >= 0 && d4 <= 0) || (d3 <= 0 && d4 >= 0));
}
/** How far p is from wall w. */
function offWall(p, w) {
  const v = [w.x2 - w.x1, w.y2 - w.y1];
  const L = v[0] * v[0] + v[1] * v[1] || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - w.x1) * v[0] + (p[1] - w.y1) * v[1]) / L));
  return Math.hypot(p[0] - w.x1 - v[0] * t, p[1] - w.y1 - v[1] * t);
}
const DOOR = [8, 30]; // a gap this wide between two lengths of the same wall is a doorway
const DOOR_NEAR = 40; // a side reaches round a doorway only this near where it stands (the runners at the server room's door)
/** The doorways in a site's walls: the middle of each gap between two lengths of one straight wall. */
export function doorways(walls) {
  const out = [];
  for (const a of walls) {
    for (const b of walls) {
      if (a === b) continue;
      const v = a.x1 === a.x2 && b.x1 === b.x2 && a.x1 === b.x1, h = a.y1 === a.y2 && b.y1 === b.y2 && a.y1 === b.y1;
      if (!v && !h) continue;
      const i = v ? 1 : 0;
      const aHi = Math.max(a[`${'xy'[i]}1`], a[`${'xy'[i]}2`]), bLo = Math.min(b[`${'xy'[i]}1`], b[`${'xy'[i]}2`]);
      const gap = bLo - aHi;
      if (gap >= DOOR[0] && gap <= DOOR[1]) out.push(v ? [a.x1, (aHi + bLo) / 2] : [(aHi + bLo) / 2, a.y1]);
    }
  }
  return out;
}
const clearWay = (walls, a, p) => walls.every((w) => !cuts(a, p, w));
/**
 * A spot p is on its side's side of the walls: not on a wall, and either in plain sight of the side's anchor or one doorway away
 * near it (straight to a doorway, then straight on to p). doors: doorways(walls).
 */
export const wallsAllow = (walls, anchor, p, doors = doorways(walls), near = DOOR_NEAR) => walls.every((w) => offWall(p, w) >= WALL_CLEAR)
  && (clearWay(walls, anchor, p) || doors.some((d) => len(sub(d, anchor)) <= near && clearWay(walls, anchor, d) && clearWay(walls, d, p)));
/** How near where a side stands the door of a glass room must be for that side to stand at its panes (glass as cover, step 1, the owner's
 *  pick 2026-12-21: "Reach 72 prefer glass"): REACH, farther than any other doorway (DOOR_NEAR), so a side steps into a glass room beside it
 *  to stand at the glass. Design log "Glass as cover, step 1". */
export const PANE_DOOR_NEAR = REACH;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const len = (a) => Math.hypot(a[0], a[1]);
const round = (p) => [Math.round(p[0]), Math.round(p[1])];
const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2];

/** A long piece of cover (a stable block, a row of desks) as container-length pieces, so each length gives its own spots. */
function chunks(r) {
  const along = r.w >= r.h ? 'w' : 'h';
  const n = Math.max(1, Math.round(r[along] / 27));
  if (n === 1) return [r];
  const size = r[along] / n;
  return Array.from({ length: n }, (_, i) => (along === 'w' ? { ...r, x: r.x + i * size, w: size } : { ...r, y: r.y + i * size, h: size }));
}

/** Where the crew is when a fight starts in this zone: the zone's end (for the target, just outside it). */
export function crewAnchor(site, zone) {
  const p = site.paths;
  if (zone === 'in') return p.in.at(-1);
  if (zone === 'target') return p.target.at(-2) ?? p.target.at(-1);
  return p.inside.at(-1);
}

/** Which way the crew was walking as they reached the zone's anchor (a unit vector). */
function travel(site, zone) {
  const path = zone === 'target' ? site.paths.target.slice(0, -1) : site.paths[zone];
  const all = [...(zone === 'in' ? [] : zone === 'inside' ? site.paths.in : [...site.paths.in, ...site.paths.inside]), ...path];
  for (let i = all.length - 1; i > 0; i--) {
    const v = sub(all[i], all[i - 1]);
    if (len(v) > 0.5) return [v[0] / len(v), v[1] / len(v)];
  }
  return [0, -1];
}

/**
 * The spots for a fight in this zone of this site, or null if the site can't give any (no post for
 * the zone). need: how many spots each side wants at least ({ crew, guards }); open ground fills
 * what cover can't.
 */
export function fightSpots(site, zone, need = { crew: 6, guards: 4 }) {
  const MAP = mapOf(site, zone);
  const post = site.posts?.[zone];
  const C0 = crewAnchor(site, zone);
  if (!C0 || !post) return null;
  // The guards hold their post. The crew faces them from where the zone ends; if that's right on
  // top of the post, the fight starts with the crew backed off to MIN_SPLIT: straight back from the
  // post if that's open ground (not inside a building), else back the way they came.
  const E = post;
  const dist0 = len(sub(post, C0));
  let d = dist0 ? [(post[0] - C0[0]) / dist0, (post[1] - C0[1]) / dist0] : travel(site, zone);
  let C = C0;
  const clampC = (p) => round(p).map((v, i) => Math.max(i ? MAP.y0 + 10 : MAP.x0 + 10, Math.min(i ? MAP.y1 - 4 : MAP.x1 - 10, v)));
  if (dist0 < MIN_SPLIT) {
    const u = travel(site, zone);
    const back = clampC([post[0] - d[0] * MIN_SPLIT, post[1] - d[1] * MIN_SPLIT]);
    const solid = siteRects(site).filter((r) => BLOCK.has(r.cls) || r.cls === 'sp-building' || r.cls === 'sp-room');
    const clear = (p) => !solid.some((r) => p[0] > r.x - 4 && p[0] < r.x + r.w + 4 && p[1] > r.y - 4 && p[1] < r.y + r.h + 4);
    if (dist0 && clear(back)) C = back;
    else { d = u; C = clampC([post[0] - u[0] * MIN_SPLIT, post[1] - u[1] * MIN_SPLIT]); }
  }
  // The line of fire as it ends up (the map's edge can hold the crew closer than MIN_SPLIT).
  const dist = len(sub(E, C)) || 1;
  d = [(E[0] - C[0]) / dist, (E[1] - C[1]) / dist];
  const rects = siteRects(site);
  const blocks = rects.filter((r) => BLOCK.has(r.cls));
  const walls = siteWalls(site);
  const doors = doorways(walls);
  const taken = [];
  const free = (p) => p[0] >= MAP.x0 && p[0] <= MAP.x1 && p[1] >= MAP.y0 && p[1] <= MAP.y1
    && !blocks.some((r) => p[0] > r.x - 4 && p[0] < r.x + r.w + 4 && p[1] > r.y - 4 && p[1] < r.y + r.h + 4)
    && taken.every((q) => len(sub(p, q)) >= APART);

  // A side's spots: behind each piece of cover near its anchor (towards its own side of the fight),
  // nearest first, then open ground around the anchor until there are enough.
  // Which side of the middle line a point is on: the crew's half, or the guards'.
  const along = (p) => dot(sub(p, C), d);
  const ours = (p) => along(p) <= dist / 2 - 8;
  const theirs = (p) => along(p) >= dist / 2 + 8;

  // A side's spots: behind each piece of cover near its anchor, on the far side from the other
  // lot's anchor and in its own half; the best cover first, then open ground round the anchor.
  // A tower floor laid out for a whole job (lay 3, 2026-12-20) keeps the enemies off the crew's lift: no spot of theirs within keepOff.r of
  // its doors (site.fight.keepOff, core/towerfloor.js). Every other site has none.
  const off = site.fight?.keepOff;
  const clear = (p) => !off || len(sub(p, off.at)) >= off.r;
  function side(anchor, foe, n, half, best) {
    const half2 = best ? half : (p) => half(p) && clear(p);
    const mine = walls.length ? (p) => half2(p) && wallsAllow(walls, anchor, p, doors) : half2;
    const spots = [];
    // The guards: whoever is on the post stands on it, in the open.
    if (!best && free(anchor) && mine(anchor)) { spots.push({ at: anchor, cover: 'open' }); taken.push(anchor); }
    const cands = rects.filter((r) => COVER.has(r.cls)).flatMap(chunks).flatMap((r) => {
      const c = centre(r);
      const v = sub(c, foe);
      const away = [v[0] / (len(v) || 1), v[1] / (len(v) || 1)];
      // How far from the centre to the edge along the line of fire.
      const t = Math.min(Math.abs(away[0]) > 0.01 ? r.w / 2 / Math.abs(away[0]) : Infinity, Math.abs(away[1]) > 0.01 ? r.h / 2 / Math.abs(away[1]) : Infinity);
      const at = [c[0] + away[0] * (t + GAP), c[1] + away[1] * (t + GAP)];
      // A container (or a container's length of something longer) hides two, side by side; a crate
      // or a desk one. Seen at an angle, only the spots still up against it count.
      const full = Math.max(r.w, r.h) >= FULL_AT;
      const across = [-away[1] * SIDE, away[0] * SIDE];
      const hug = (p) => Math.hypot(Math.max(r.x - p[0], 0, p[0] - r.x - r.w), Math.max(r.y - p[1], 0, p[1] - r.y - r.h)) <= GAP + 4;
      return (full ? [[at[0] + across[0], at[1] + across[1]], [at[0] - across[0], at[1] - across[1]]] : [at]).filter(hug)
        .map((p) => ({ at: round(p), cover: full ? 'full' : 'half', off: len(sub(p, anchor)), ...(r.cls === 'sp-pane' ? { pane: true } : {}) }));
    }).filter((x) => x.off <= REACH && (x.pane && walls.length ? half2(x.at) && wallsAllow(walls, anchor, x.at, doors, PANE_DOOR_NEAR) : mine(x.at))).sort((x, y) => x.off - y.off);
    for (const x of cands) {
      if (spots.length >= n + 2) break;
      if (free(x.at)) { spots.push({ at: x.at, cover: x.cover, ...(x.pane ? { pane: true } : {}) }); taken.push(x.at); } // pane: at a glass room's pane
    }
    if (best) spots.sort((x, y) => RANK[x.cover] - RANK[y.cover]);
    // Open ground: a fan round the anchor, across the line of fire first, then back from it.
    const f = sub(anchor, foe);
    const away = [f[0] / (len(f) || 1), f[1] / (len(f) || 1)];
    const across = [-away[1], away[0]];
    for (const ring of [0, 1, 2, -1, 3, 4, 5, 6]) {
      if (spots.length >= n) break;
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
        if (spots.length >= n) break;
        const p = round([anchor[0] + across[0] * k * 15 + away[0] * ring * 14, anchor[1] + across[1] * k * 15 + away[1] * ring * 14]);
        if (free(p) && mine(p)) { spots.push({ at: p, cover: 'open' }); taken.push(p); }
      }
    }
    // A small furnished room may crowd out the fan. Look farther on the same side for spare spots.
    if (site.furniture && spots.length < n) {
      const spare = [];
      for (let x = MAP.x0; x <= MAP.x1; x += APART) for (let y = MAP.y0; y <= MAP.y1; y += APART) {
        const p = [x, y];
        if (mine(p) && free(p)) spare.push(p);
      }
      spare.sort((a, b) => len(sub(a, anchor)) - len(sub(b, anchor)));
      for (const p of spare) {
        if (spots.length >= n) break;
        if (free(p)) { spots.push({ at: p, cover: 'open' }); taken.push(p); }
      }
    }
    return spots;
  }

  const crew = side(C, E, need.crew, ours, true);
  const guards = side(E, C, need.guards, theirs, false);
  return { crew, guards, anchors: { crew: C, guards: E } };
}

/**
 * A job's fight spots for a zone: its site (data/sites.js pickSite, from the job's id) where the
 * district stands its fights on the map (data/battle.js spotsIn), else null (everyone in half
 * cover). One function for the run (core/runbattle.js) and the planning read (core/squad.js
 * coverage), so the odds shown are worked out on the spots the fight will use. crew: how many
 * inside (two spots spare to move to).
 */
export function spotsForJob(district, jobId, templateId, zone, crew, build = null) {
  if (!BATTLE.spotsIn.includes(district)) return null;
  return fightSpots(pickSite(district, jobId, templateId, build), zone, { crew: crew + 2, guards: BATTLE.maxGuards });
}

export function spotsForRun(am, tpl, zone, crew) {
  const { district, kind } = runPlace(am, tpl);
  if (!kind && !BATTLE.spotsIn.includes(district)) return null;
  return fightSpots(runSite(am, tpl), zone, { crew: crew + 2, guards: BATTLE.maxGuards });
}
