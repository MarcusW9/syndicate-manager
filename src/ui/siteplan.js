// The site plan on the watch screen (PLAN-CORE-LOOP.md, slices 2 and 4): the job's district site
// (data/sites.js) drawn as SVG, the crew as tokens that walk zone to zone, and short effects for
// what happens there (guards, patrols, cameras, saves). Decoration only: everything shown here is
// also in the feed as text.

import { SITES, pickSite, siteHeight } from '../data/sites.js';
import { portrait } from './art.js';
import { gridSite } from './route.js';
import { DRAWN, GROUND, LOOKS, SITE_LIGHT, glowSvg, litSvg, pavingSvg, rectsOf, shadowsSvg, textureSvg } from './siteart.js';
import { propsSvg } from './siteprops.js';
import { furnitureLayer } from './furniture.js';
import { moodSvg } from './sitemood.js';
import { createStage } from './fightstage.js';
import { playSound } from './sound.js';
import { TOWER_ROOMS } from '../data/towers.js';
import { FEET, tiltSite } from './tilt.js';
import { tiltNines } from './tiltNines.js';
import { tiltTide } from './tiltTide.js';
import { STREETS, tiltStreet } from './tiltStreet.js';
import { tiltRoof } from './tiltRoof.js';
import { createBodies, hides, WALK } from './fightbodies.js';
import { createScenes } from './runscenes.js';
import { planOf, walkOf, walkStops, postFor, along, lengthOf } from './runplaces.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const W = 360;
const H = 240;
const FULL = [0, 0, W, H];
const pts = (list) => list.map((p) => p.join(',')).join(' ');
/** How far a token reaches from its spot in a fight: the face ring, the health bar under it and
 *  the armour mark, drawn 1.2 times bigger while a fight is on (styles.css .is-fight). */
export const TOKEN_REACH = 16;
/** How far past the site's edge a fight camera may look (the map's dark ground goes on). */
export const EDGE_PAD = 16;
const CLOSE_MIN = 84; // a close-up's narrower side, in site units
const CLOSE_PAST = 60; // how far a close-up may run past the site's edge to keep its subject centred

/**
 * The fight camera: a box round every spot in the fight, as wide as the map is drawn (ar, width
 * over height), at least 150 x 100, with room for the tokens. It may run up to EDGE_PAD past the
 * site's edge so a token standing near it is never cut in half (owner's capture, 2026-11-03).
 * On an inside floor (phase 5 slice 3, 2026-12-19): ground, the fight's span (site.fight.ground), is framed whole with the tokens,
 * never the whole floor; top, the share of the map's height the pills over it cover (ui/watch.js: the status, the alert, the
 * floor tag), is kept clear: the fight is framed in the rest, and the band under the pills may look past the floor's edge.
 * bottom: the same under the map, for the letterbox bars of a headshot. keep, [x0, y0, x1, y1]: a box that must be wholly in frame however
 * far past the site it lies (perchBox: the sniper's window in the next tower, 2026-12-21).
 * The close-up (the help's shot) takes none of these.
 * On a tilted map (2026-12-22): back, how much further back the camera stands; area, [x, y, w, h], what is drawn there (ui/tilt.js `box`: the
 * city past the far glass rises above the floor), in place of the site's own 360 by 240.
 */
export function frameFight(pts, ar = 1.5, H = 240, { close = false, ground = null, top = 0, bottom = 0, keep = null, back = 1, area = null } = {}) {
  if (!pts.length) return null;
  if (!close && ground) pts = [...pts, [ground.x + 22, ground.y + 24], [ground.x + ground.w - 22, ground.y + ground.h - 22]]; // the box's own margins put back the ground's edge
  if (!close && (top > 0 || bottom > 0)) {
    const open = 1 - top - bottom;
    const [x, y, w, h] = frameFight(pts, ar / open, H, { keep, back, area });
    const all = h / open;
    return [x, y - all * top, w, all];
  }
  const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  let [x0, y0, x1, y1] = [Math.min(...xs) - 22, Math.min(...ys) - 24, Math.max(...xs) + 22, Math.max(...ys) + 22];
  const [kx0, ky0, kx1, ky1] = (!close && keep) || [Infinity, Infinity, -Infinity, -Infinity];
  [x0, y0, x1, y1] = [Math.min(x0, kx0), Math.min(y0, ky0), Math.max(x1, kx1), Math.max(y1, ky1)];
  // A close-up (the help's shot, 2026-12-19): a smaller box, centred on its subject even at the site's edge.
  let w = Math.max(x1 - x0, close ? CLOSE_MIN : 150); let h = Math.max(y1 - y0, close ? CLOSE_MIN * 2 / 3 : 100);
  if (!close) { w *= back; h *= back; }
  if (w / h > ar) h = w / ar; else w = h * ar;
  const [ax, ay, aw, ah] = area ?? [0, 0, W, H];
  // The furthest the box may reach: EDGE_PAD past the site, further only for what it must keep.
  const [left, up, right, down] = [Math.min(ax - EDGE_PAD, kx0), Math.min(ay - EDGE_PAD, ky0), Math.max(ax + aw + EDGE_PAD, kx1), Math.max(ay + ah + EDGE_PAD, ky1)];
  w = Math.min(w, right - left); h = Math.min(h, down - up);
  const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
  // On the site where it can be; then far enough to hold every token whole; never more than
  // EDGE_PAD past the edge (keep aside).
  const place = (c, size, start, span, lo, hi, from, to, kl, kh) => {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let v = clamp(c - size / 2, start + Math.min(0, span - size), start + Math.max(0, span - size));
    v = clamp(v, hi + TOKEN_REACH - size, lo - TOKEN_REACH);
    if (kh > kl) v = clamp(v, kh - size, kl);
    return clamp(v, from, to - size);
  };
  if (close) { const c = (v, size, span) => Math.max(-CLOSE_PAST, Math.min(span + CLOSE_PAST - size, v - size / 2)); return [c(cx, w, W), c(cy, h, H), w, h]; }
  x0 = place(cx, w, ax, aw, Math.min(...xs), Math.max(...xs), left, right, kx0, kx1);
  y0 = place(cy, h, ay, ah, Math.min(...ys), Math.max(...ys), up, down, ky0, ky1);
  return [x0, y0, w, h];
}

const TILT_BACK = 1.2; // the fight camera on a tilted map stands a fifth further back (the job fight mockup, round four)
const LETTERBOX = 40; // px, each of a spotlight's bars (styles.css .watch__map.fs-letterbox)
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const initials = (op) => (op.handle ?? '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const escAttr = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** The site for a job: its district's place, put together from parts picked by the job's id (data/sites.js pickSite). */
export const siteFor = (district, jobId, templateId, build = null) => pickSite(district, jobId, templateId, build);

/** One shape from a site's data as SVG, lit from the right (ui/siteart.js). light: the site's city
 *  light; look: its district's own drawings (LOOKS). map() passes an index and the array here, so
 *  anything but a string means the default. */
export function shapeSvg(s, light = SITE_LIGHT, look = null) {
  if (typeof light !== 'string') light = SITE_LIGHT;
  const own = typeof look === 'string' ? LOOKS[look]?.[s.cls] : null;
  const cls = `class="${escAttr(s.cls ?? '')}"`;
  const fill = s.fill ? ` fill="${escAttr(s.fill)}"` : '';
  if (s.t === 'rect' || s.t === 'row') {
    const draw = own ?? DRAWN[s.cls];
    return rectsOf(s).map((r) => {
      if (draw) return draw(r, light);
      const rx = s.t === 'rect' ? (s.rx ?? 1.5) : Math.min(1.5, s.w / 3, s.h / 3);
      const tone = r.fill ? ` fill="${escAttr(r.fill)}"` : '';
      return `<rect ${cls} x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${rx}"${tone}/>${litSvg(s.cls, r, light)}`;
    }).join('');
  }
  if (own) return own(s, light);
  if (s.t === 'line') return `<line ${cls} x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}"/>`;
  if (s.t === 'poly') return s.closed ? `<polygon ${cls} points="${pts(s.points)}"${fill}/>` : `<polyline ${cls} points="${pts(s.points)}"/>`;
  if (s.t === 'circle') return `<circle ${cls} cx="${s.cx}" cy="${s.cy}" r="${s.r}"${fill}/>`;
  if (s.t === 'ellipse') return `<ellipse ${cls} cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}"${fill}/>`;
  return '';
}

/** About how wide a map label is drawn (styles.css .sp-label: 7.4px display caps, 0.13em spacing). */
export const labelWidth = (text) => String(text).length * 5.6;
/** A drawn map's label nodes, one for each of its labels in order. A tilted map draws the next tower, with its own name on it, before the
 *  labels, so only the ones in `.tm-labels` count there (2026-12-22); the flat map draws it after them. */
export const labelNodesOf = (svg, tilt = false) => [...svg.querySelectorAll(tilt ? '.tm-labels .sp-label' : '.sp-label')];
/** A label's box, [x, y, w, h] (text starts at x, sits on y). */
export const labelBox = (l) => [l.x, l.y - 6.5, labelWidth(l.text), 8.5];

/**
 * Map labels moved clear of the numbered stops and the perch, and kept on the map (owner, 2026-12-05:
 * a label "shouldn't sit on" a stop). Each label tries its own place, then along its line, then down,
 * then up, and takes the first that touches no stop and no label already placed. Picture only.
 * marks: [x, y, r] circles to keep clear of. view: [x, y, w, h], the part of the map in frame (a fight on an inside floor, 2026-12-19):
 * a label half or more in it slides fully in, and a label in it stays in it as it steps aside; null for the whole map.
 * home (a tilted floor, 2026-12-22): a label with any part in view slides fully in, so none is left cut, and it steps up or down off
 * someone before it steps along, so a room's name stays in its room.
 * A label with its own `minX` never goes left of it (a room on a boat, data/places.js: its name stays off the water).
 * low: the highest a label may sit (a tilted street's roofs rise past the site's top edge, 2026-12-22).
 */
export function placeLabels(labels, marks, H = 240, view = null, home = false, low = 8) {
  const hits = ([x, y, w, h], [cx, cy, r]) => {
    const dx = Math.max(x - cx, 0, cx - (x + w)); const dy = Math.max(y - cy, 0, cy - (y + h));
    return dx * dx + dy * dy < (r + 1.5) ** 2;
  };
  const over = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const clampX = (x, { text, minX = 3 }) => Math.max(minX, Math.min(W - 3 - labelWidth(text), x));
  const clampY = (y) => Math.max(low, Math.min(H - 2, y));
  const placed = [];
  const inView = (b) => !view || (b[0] >= view[0] && b[1] >= view[1] && b[0] + b[2] <= view[0] + view[2] && b[1] + b[3] <= view[1] + view[3]);
  // A label cut by the frame's edge with at least half of it in frame (across and down) slides fully in, along its line or up or down.
  const slide = (l) => {
    if (!view) return l;
    const [x, y, w, h] = labelBox(l);
    const [vx, vy, vw, vh] = view;
    const outX = Math.max(0, vx - x) + Math.max(0, x + w - vx - vw); const outY = Math.max(0, vy - y) + Math.max(0, y + h - vy - vh);
    if (home ? outX >= w || outY >= h : outX > w / 2 || outY > h / 2) return l;
    const dx = x < vx + 3 ? vx + 3 - x : x + w > vx + vw - 3 ? vx + vw - 3 - (x + w) : 0;
    const dy = y < vy + 2 ? vy + 2 - y : y + h > vy + vh - 2 ? vy + vh - 2 - (y + h) : 0;
    return { ...l, x: l.x + dx, y: l.y + dy };
  };
  return labels.map((given) => {
    const l = slide(given);
    const keep = view && inView(labelBox(l)); // in frame: every try must stay in frame
    const w = labelWidth(l.text);
    const side = w / 2 + 10;
    // along its own line first, then down: a room's name sits at its top, so this keeps it in its room
    const tries = home ? [[0, 0], [0, 10], [0, -10], [0, 18], [0, -18], [side, 0], [-side, 0], [side, 10], [-side, 10], [side, -10], [-side, -10]]
      : [[0, 0], [side, 0], [0, 10], [-side, 0], [side, 10], [0, 18], [-side, 10], [0, -10], [side, -10], [-side, -10], [0, -18]];
    let best = null;
    for (const [dx, dy] of tries) {
      const c = { ...l, x: clampX(l.x + dx, l), y: clampY(l.y + dy) };
      const b = labelBox(c);
      if (marks.some((m) => hits(b, m)) || placed.some((p) => over(b, p)) || (keep && !inView(b))) continue;
      best = c; break;
    }
    best ??= { ...l, x: clampX(l.x, l), y: clampY(l.y) };
    placed.push(labelBox(best));
    return best;
  });
}

/**
 * What the fight camera holds on an inside floor besides the tokens (frameFight's ground), for a map drawn ar wide (width over height).
 * A tall map (a phone upright) holds the fight's whole ground, which fits at a good size there. A wide map (a phone on its side, a
 * tablet, a desktop) holds only the target room (owner, 2026-12-19, on the landscape comparison): the whole ground left the faces
 * small. Everyone in the fight is framed either way. Null off a floor.
 * 2026-12-20 (the floor is the job's): on a floor laid out for the whole job the ground reaches the lift; a dig-in still holds the old
 * ground (`fight.hold`: the target and the floor in front of its door), and `wide` (the walk, a run to the lift) holds the whole ground.
 */
export function fightSpan(site, ar, wide = false) {
  const ground = site?.inside ? site.fight?.ground ?? null : null;
  if (!ground || wide) return ground;
  if (!(ar > 1)) return site.fight.hold ?? ground;
  const room = site.rooms?.find((q) => q.id === site.fight.target);
  return room ? { x: room.x, y: room.y, w: room.w, h: room.h } : site.fight.hold ?? ground;
}

/** The floor tag (phase 5 slice 3): which floor the fight is on and the room it is round, "FLOOR 24 · SERVER ROOM" (worded in the
 *  inside-fights mockup, writer-reviewed). Null off a tower floor. */
export function floorTag(site) {
  if (!site?.inside || site.floor == null) return null;
  const room = TOWER_ROOMS[site.rooms?.find((q) => q.id === site.fight?.target)?.kind]?.label;
  return room ? `FLOOR ${site.floor} · ${room}` : `FLOOR ${site.floor}`;
}

/**
 * The dark on an inside floor (phase 5 slice 3; the inside-fights mockup's darkSvg): the floor beyond the fight's ground black, with a
 * soft edge, and a little light leaking from each way in and the help's door. Drawn under the tokens, so everyone in the fight is
 * seen wherever they stand. Picture only: no rule reads it, nothing is stored; it is part of the map's markup, so a redraw keeps it.
 */
export function darkSvg(site, H = 240) {
  const inner = darkInner(site, H);
  return inner ? `<g class="sp-darkwrap" aria-hidden="true">${inner}</g>` : '';
}
const DARK_BOX = (H) => [-120, -120, W + 240, H + 240]; // past the edge, as far as any camera looks
const darkMask = (id, H, holes) => {
  const [x, y, w, h] = DARK_BOX(H);
  return `<defs><filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>
    <g filter="url(#${id}-soft)" fill="#000">${holes}</g></mask></defs>
    <rect class="sp-dark" x="${x}" y="${y}" width="${w}" height="${h}" mask="url(#${id})"/>`;
};
/** The fight's dark (inside the .sp-darkwrap group): its ground lit, a little light at each way in and the help's door. */
function darkInner(site, H) {
  const g = site?.inside ? site.fight?.ground : null;
  if (!g || site.fight.lit) return '';
  const doors = [...(site.fight.entrances ?? []), ...(site.fight.helpDoor ? [site.fight.helpDoor] : [])];
  return darkMask(`sp-lit-${site.tower ?? 'floor'}-${site.floor ?? 0}`, H,
    `<rect x="${g.x + 2}" y="${g.y + 2}" width="${g.w - 4}" height="${g.h - 4}"/>${doors.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="13" opacity="0.7"/>`).join('')}`);
}

/**
 * The dark on the walk (2026-12-20, the owner's pick of docs/mockups/2026-12-20-inside-after-lift/ part a; design log "The dark before a
 * fight"): on a floor laid out for the whole job (lay 2 on), before any fight, the floor is dark but for what the crew has seen. Picture
 * only: worked out from how far along the walk the crew has come (`reach`, 0 at the lift's doors to the end of the walk into the target
 * room), nothing stored. walkRoute: the walk in, the lift's doors to the middle of the target room.
 */
export const walkRoute = (site) => [...site.paths.inside, ...site.paths.target.slice(1)];
const LIT = { lobby: 22, band: 24, pool: 22, pass: 24 };
const segOff = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1; const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy); };
/** How far along the walk (walkRoute) a point is: the distance from the lift's doors to where it meets the route, the nearest leg. */
export function walkReach(site, pt) {
  const r = walkRoute(site);
  let best = Infinity, at = 0, run = 0;
  for (let i = 1; i < r.length; i++) {
    const [a, b] = [r[i - 1], r[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = Math.max(0, Math.min(1, ((pt[0] - a[0]) * (b[0] - a[0]) + (pt[1] - a[1]) * (b[1] - a[1])) / (l * l)));
    const d = Math.hypot(pt[0] - a[0] - k * (b[0] - a[0]), pt[1] - a[1] - k * (b[1] - a[1]));
    if (d < best - 0.01) { best = d; at = run + k * l; }
    run += l;
  }
  return at;
}
/** What the crew has seen with `reach` walked: the stretch walked (points), where they are, the rooms they stand in (lit), and the rooms
 *  glimpsed: a solid room through a door they passed (a wedge through it), a glass room (TOWER_ROOMS glass) whole as they pass its glass. */
export function walkSeen(site, reach) {
  const r = walkRoute(site);
  const walked = [r[0]]; let left = reach; let at = r[0];
  for (let i = 1; i < r.length && left > 0; i++) {
    const [a, b] = [r[i - 1], r[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const k = Math.min(1, left / l);
    at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; walked.push(at); left -= l;
  }
  const near = (p, d) => walked.length < 2 ? Math.hypot(p[0] - walked[0][0], p[1] - walked[0][1]) <= d : walked.slice(1).some((b, i) => segOff(p, walked[i], b) <= d);
  const inRoom = (q, p) => p[0] > q.x + 4 && p[0] < q.x + q.w - 4 && p[1] > q.y + 4 && p[1] < q.y + q.h - 4;
  const lit = site.rooms.filter((q) => walked.some((p) => inRoom(q, p))).map((q) => q.id);
  const byGlass = (q) => TOWER_ROOMS[q.kind]?.glass && [[q.x, q.y], [q.x + q.w, q.y], [q.x, q.y + q.h], [q.x + q.w, q.y + q.h], q.door].some((c, i, cs) => near(c, LIT.pass) || (i < 4 && near([(c[0] + cs[(i + 1) % 4][0]) / 2, (c[1] + cs[(i + 1) % 4][1]) / 2], LIT.pass)));
  const glimpsed = site.rooms.filter((q) => !lit.includes(q.id) && (near(q.door, LIT.pass) || byGlass(q))).map((q) => ({ id: q.id, whole: !!TOWER_ROOMS[q.kind]?.glass }));
  return { walked, at, lit, glimpsed };
}
/** The walk's dark (inside the .sp-darkwrap group): the lift's lobby, a band along the stretch walked, a pool round the crew and any room
 *  they stand in lit; the rooms glimpsed at about half dark; the rest as dark as beyond a fight's ground. */
export function walkDarkInner(site, seen, H = 240, tilt = false) {
  const rooms = new Map(site.rooms.map((q) => [q.id, q]));
  const wedge = (q) => {
    const [dx, dy] = q.door; const across = q.side === 'n' || q.side === 's';
    const inward = across ? [0, Math.sign(q.y + q.h / 2 - dy)] : [Math.sign(q.x + q.w / 2 - dx), 0];
    const side = across ? [1, 0] : [0, 1]; const depth = across ? q.h : q.w; const far = Math.min(across ? q.w : q.h, 60) / 3;
    const P = (u, v) => `${dx + side[0] * u + inward[0] * v},${dy + side[1] * u + inward[1] * v}`;
    return `<polygon points="${P(-5, -2)} ${P(5, -2)} ${P(far, depth)} ${P(-far, depth)}"/>`;
  };
  // On a tilted map this lies over the walls and the people, so the light reaches up as far as they stand.
  const rise = tilt ? 15 : 0, up = tilt ? 7 : 0;
  const box = (q) => `<rect x="${q.x}" y="${q.y - rise}" width="${q.w}" height="${q.h + rise}"/>`;
  const [l0] = seen.walked;
  const holes = `<circle cx="${l0[0]}" cy="${l0[1] - up}" r="${LIT.lobby + up}"/>`
    + (seen.walked.length > 1 ? `<polyline points="${seen.walked.map((p) => `${p[0]},${p[1] - up}`).join(' ')}" fill="none" stroke="#000" stroke-width="${LIT.band + up * 2}" stroke-linecap="round" stroke-linejoin="round"/>` : '')
    + `<circle cx="${seen.at[0]}" cy="${seen.at[1] - up}" r="${LIT.pool + up}"/>`
    + seen.lit.map((id) => box(rooms.get(id))).join('')
    + `<g opacity="0.55">${seen.glimpsed.map((g) => (g.whole ? box(rooms.get(g.id)) : wedge(rooms.get(g.id)))).join('')}</g>`;
  return darkMask(`sp-walk-${site.tower ?? 'floor'}-${site.floor ?? 0}`, H, holes);
}

/** Where NEXT TOWER sits by the window: beside it where the glass runs across the map, else above it. */
function towerLabel(site) {
  const [x, y] = site.points.perch; const [[, y1], [, y2]] = site.fight.glass;
  const flat = Math.abs(y1 - y2) < 1;
  return { x: flat ? x + 13 : x, y: flat ? y + 2.5 : y - 12, anchor: flat ? 'start' : 'middle', text: 'NEXT TOWER' };
}

/** The window and its label as one box, [x0, y0, x1, y1], for the camera to keep while the sniper's perch is in the shot. Null without them. */
export function perchBox(site, tilt = false) {
  if (!site?.inside || !site.fight?.glass || !site.points?.perch) return null;
  const [x, y] = site.points.perch; if (tilt) return [x - 32, y - 34, x + 32, y + 12];
  const l = towerLabel(site);
  const w = labelWidth(l.text); const lx = l.anchor === 'start' ? l.x : l.x - w / 2;
  return [Math.min(x - 11, lx) - 2, Math.min(y - 11, l.y - 7) - 2, Math.max(x + 11, lx + w) + 2, Math.max(y + 11, l.y + 2) + 2];
}

/** The sniper's window in the next tower on a job's floor (lay 3, 2026-12-20, design log "A sniper through the glass"): a lit window
 *  frame at the perch and its label, over the dark beyond the glass (core/towerfloor.js nextTower). Picture only. */
export function nextTowerSvg(site) {
  if (!site?.inside || !site.fight?.glass || !site.points?.perch) return '';
  const [x, y] = site.points.perch; const l = towerLabel(site);
  return `<g class="sp-nexttower" aria-hidden="true"><rect class="sp-nexttower__window" x="${x - 8}" y="${y - 8}" width="16" height="16"/>
    <text class="sp-label sp-nexttower__label" x="${l.x}" y="${l.y}" text-anchor="${l.anchor}">${l.text}</text></g>`;
}

/**
 * The same on a tilted map (2026-12-22): the front of the next tower with its name over a lit window, and the sniper in it (`.tm-perch`, where
 * ui/fightbodies.js puts them; the sill hides their legs). Everything is drawn 6 above the perch, as the shots are (styles.css `.sp-fx`).
 */
export function tiltedTowerSvg(site) {
  if (!site?.inside || !site.fight?.glass || !site.points?.perch) return '';
  const [x, py] = site.points.perch, y = py - 6, near = Math.min(...site.fight.glass.map((q) => q[1])), foot = near > py ? near - 3 : y + 46; // north of us it goes down behind the glass
  const lit = [[-26, 0], [18, 1], [-26, 2], [18, 2], [-26, 3], [18, 4], [-26, 5], [18, 5]].filter(([, k]) => y - 12 + k * 9 + 5 < foot).map(([dx, k], i) => `<rect x="${x + dx}" y="${y - 12 + k * 9}" width="8" height="5" fill="${['#1f3a48', '#0c121c', '#4a3f22'][i % 3]}"/>`).join('');
  return `<g class="sp-nexttower" aria-hidden="true"><path d="M${x - 32} ${foot}V${y - 27}H${x + 32}V${foot}Z" fill="#141b28"/><path d="M${x - 32} ${foot}V${y - 27}H${x + 32}V${foot}" fill="none" stroke="#3a4a63" stroke-width=".8"/><path d="M${x - 32} ${y - 14}H${x + 32}" stroke="#27324a" stroke-width=".7"/>${lit}
    <rect class="sp-nexttower__window" x="${x - 14}" y="${y - 12}" width="28" height="21"/><path d="M${x - 14} ${y + 9}l9 -21h6l-9 21Z" fill="#7fd9ff" opacity=".07"/>
    <clipPath id="tm-perch-clip"><rect x="${x - 60}" y="${y - 60}" width="120" height="69"/></clipPath><g clip-path="url(#tm-perch-clip)"><g class="tm-perch" transform="translate(${x} ${y + 9})"></g></g>
    <rect x="${x - 16}" y="${y + 9}" width="32" height="2.4" fill="#4b5d7a"/><text class="sp-label sp-nexttower__label" x="${x}" y="${y - 18}" text-anchor="middle">NEXT TOWER</text></g>`;
}

/** The new fight look (2026-12-22, `tilt`: ui/fightlook.js, the standard since 2026-12-28) covers the tower floors and the streets of the districts drawn so far
 *  (ui/tiltStreet.js STREETS); any other site keeps today's map. */
const onRoof = (site) => site?.look === 'rooftop'; // data/rooftops.js, drawn by ui/tiltRoof.js in a street's layers
const onStreet = (site) => !site?.inside && !!site?.parts && (STREETS.has(site.look) || onRoof(site));
export const canTilt = (site) => (!!site?.inside && !!site.fight?.ground) || onStreet(site);
/** The streets where a run's moments are acted out (2026-12-29), beside every tower floor; the other districts keep the face-off card. */
const ACTED = new Set(['docks', 'oldTown', 'rooftop']);
const tilted = new WeakMap(); // one site object, one drawing a mood
const tiltOf = (site, mood = 'plain', district = site.look, city = 'low') => {
  if (!tilted.has(site)) tilted.set(site, new Map());
  const by = tilted.get(site), key = `${mood}|${district}|${city}`;
  if (!by.has(key)) by.set(key, onRoof(site) ? tiltRoof(site, { mood, city: city === 'low' ? 'towers' : city }) : onStreet(site) ? tiltStreet(site, { mood, district: district ?? site.look, city }) : site.look === 'nines' ? tiltNines() : site.look === 'tide' ? tiltTide() : tiltSite(site));
  return by.get(key);
};

/**
 * A tower floor's plan from a slight tilt, for small people (ui/tilt.js). In the order drawn: the flat floor, the dark, the next tower, the
 * fight's marks on the floor, what stands (`.tm-stand`: the map's things, and the bodies ui/fightbodies.js puts among them), the labels, the
 * tokens (a bar, a number and the statuses each), the effects. On the walk the dark lies over what stands (bindSitePlan drawDark).
 */
function tiltedPlanSvg(site, H) {
  const map = tiltOf(site), q = site.fight.ground, lit = (l) => l.x + labelWidth(l.text) / 2 > q.x && l.x + labelWidth(l.text) / 2 < q.x + q.w && l.y > q.y && l.y < q.y + q.h;
  return `<svg class="siteplan siteplan--tilt" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(site.aria)}">
    <g class="tm-ground">${map.ground}</g>
    <g class="sp-darkwrap" aria-hidden="true">${map.dark}</g>
    ${tiltedTowerSvg(site)}
    <circle class="sp-alarm" cx="0" cy="0" r="6"/>
    <g class="tm-rules">${site.shapes.filter((x) => x.t === 'line' && x.cls === 'sp-glass').map((x) => shapeSvg(x)).join('')}</g>
    <defs><clipPath id="sp-face-clip"><circle r="6.5"/></clipPath><clipPath id="sp-heavy-face-clip"><circle r="8"/></clipPath></defs>
    <g class="fs-panes"></g><g class="fs-glass"></g><g class="fs-ground"></g>
    <g class="tm-stand">${map.things.map((t) => `<g class="tm-thing${t.dim ? ' is-dim' : ''}">${t.svg}</g>`).join('')}</g>
    <g class="fs-glassup"></g>
    <g class="tm-labels">${map.labels.map((l) => `<text class="sp-label ${l.hi ? 'sp-label--hi' : ''}${lit(l) ? '' : ' is-off'}" x="${l.x}" y="${l.y}">${escAttr(l.text)}</text>`).join('')}</g>
    <g class="sp-cmd"></g><g class="sp-tokens"></g><g class="sp-fx"></g>
  </svg>`;
}

/**
 * A street of the new fight look (2026-12-22, slice 4; ui/tiltStreet.js), in the same layers: what lies on the ground (the overwatch's sight and
 * the route's numbered stops too), what stands, the tokens, the effects, and the rain over it all.
 */
function tiltedStreetSvg(given, H, { kit, mood, district, clean, city }) {
  const map = tiltOf(given, mood, district ?? given.look, city), site = gridSite(given), P = site.points, stops = [P.van, site.paths.in.at(-1), site.paths.inside.at(-1), P.target], sight = kit && site.sight[kit === 'drone' ? 'drone' : 'rifle'];
  const stop = ([x, y], i) => `<g class="sp-stop${i === stops.length - 1 ? ' sp-stop--target' : ''}" transform="translate(${x} ${y + FEET}) scale(1 .56)"><circle r="${i === stops.length - 1 ? 8.5 : 7.5}"/><text y="2.6">${i + 1}</text></g>`;
  const behind = stops.map((p, i) => (map.things.some((q) => q.fades && hides(q, p[0], p[1] + FEET)) ? stop(p, i) : '')).join(''); // a stop behind a container shows through it, faintly
  return `<svg class="siteplan siteplan--tilt siteplan--street" data-city="${city}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(site.aria)}">
    <g class="tm-ground">${map.ground}${!sight ? '' : `<polygon class="sp-sight ${kit === 'drone' ? 'sp-sight--drone' : ''}" points="${pts(sight)}"/>`}${clean ? '' : `<g class="sp-stops">${stops.map(stop).join('')}</g>`}</g>
    <circle class="sp-alarm" cx="0" cy="0" r="6"/>
    <defs><clipPath id="sp-face-clip"><circle r="6.5"/></clipPath><clipPath id="sp-heavy-face-clip"><circle r="8"/></clipPath></defs>
    <g class="fs-panes"></g><g class="fs-glass"></g><g class="fs-ground"></g>
    <g class="tm-stand">${map.things.map((t) => `<g class="tm-thing">${t.svg}</g>`).join('')}</g>
    <g class="fs-glassup"></g>
    ${clean || !behind ? '' : `<g class="sp-stops sp-stops--behind">${behind}</g>`}
    ${map.over}
    <g class="tm-labels">${map.labels.map((l) => `<text class="sp-label ${l.hi ? 'sp-label--hi' : ''}" x="${l.x}" y="${l.y}">${escAttr(l.text)}</text>`).join('')}</g>
    <g class="sp-cmd"></g><g class="sp-tokens"></g><g class="sp-fx"></g>
  </svg>`;
}

/**
 * The plan's markup for a site. kit: the overwatch kit (its sight is drawn) or null. mood: 'plain',
 * 'night' or 'rain' (ui/sitemood.js; the watch picks it from the place's key), with district for its
 * palette. city: what stands and flies round a tilted street (ui/tiltCity.js cityFor). A site's `furniture` ([{ id, x, y, w, h }], ui/furniture.js) is drawn over its shapes,
 * under the props and the route. tilt: the new fight look, where the site has it (canTilt).
 */
export function sitePlanSvg({ kit = null, site: given = SITES.generic, clean = false, mood = 'plain', district = null, tilt = false, city = 'low' } = {}) {
  if (tilt && onStreet(given)) return tiltedStreetSvg(given, siteHeight(given), { kit, mood, district, clean, city });
  if (tilt && canTilt(given)) return tiltedPlanSvg(given, siteHeight(given));
  const site = gridSite(given); // the route across and up/down, corners cut (ui/route.js, 2026-11-07)
  const H = siteHeight(site);
  const shapes = site.shapes.filter((x) => !x.hidden);
  const P = site.points;
  // The route as its stops, numbered in order (owner, 2026-12-05, look B of docs/mockups/2026-12-05-route-stops/):
  // the van, the way in, the middle, the target in red. No line between them; the crew still walk it.
  // None on a tower floor (phase 5 slice 3): the crew never walk its route, they are there for the fight, and the camera is on it.
  const marked = !clean && !site.inside;
  const stops = [P.van, site.paths.in.at(-1), site.paths.inside.at(-1), P.target];
  const light = site.light ?? SITE_LIGHT;
  const sight = !kit ? '' : `<polygon class="sp-sight ${kit === 'drone' ? 'sp-sight--drone' : ''}" points="${pts(site.sight[kit === 'drone' ? 'drone' : 'rifle'])}"/>`;
  const lit = mood === 'night' || mood === 'rain' ? ` siteplan--${mood}` : '';
  return `<svg class="siteplan${lit}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(site.aria)}">
    <rect width="${W}" height="${H}" fill="#0b0d11"/>
    ${pavingSvg(site, H)}
    ${shapes.filter((x) => GROUND.has(x.cls)).map((x) => shapeSvg(x, light, site.look)).join('')}
    ${textureSvg(site)}
    ${glowSvg(site)}
    ${shadowsSvg(shapes)}
    ${shapes.filter((x) => !GROUND.has(x.cls)).map((x) => shapeSvg(x, light, site.look)).join('')}
    ${furnitureLayer(site.furniture ?? [])}
    ${propsSvg(site)}
    ${sight}
    ${moodSvg(site, mood, district, H)}
    ${!marked ? '' : `<g class="sp-stops">${stops.map(([x, y], i) => {
      const last = i === stops.length - 1;
      return `<g class="sp-stop${last ? ' sp-stop--target' : ''}"><circle cx="${x}" cy="${y}" r="${last ? 6.5 : 5.5}"/><text x="${x}" y="${y + 2.3}">${i + 1}</text></g>`;
    }).join('')}</g>
    <circle class="sp-node sp-node--perch" cx="${P.perch[0]}" cy="${P.perch[1]}" r="4"/>`}
    ${placeLabels(site.labels, !marked ? [] : [...stops.map(([x, y], i) => [x, y, i === stops.length - 1 ? 6.5 : 5.5]), [P.perch[0], P.perch[1], 4]], H).map((l) => `<text class="sp-label ${l.hi ? 'sp-label--hi' : ''}" x="${l.x}" y="${l.y}">${escAttr(l.text)}</text>`).join('')}
    ${darkSvg(site, H)}
    ${nextTowerSvg(site)}
    <circle class="sp-alarm" cx="0" cy="0" r="6"/>
    <defs><clipPath id="sp-face-clip"><circle r="6.5"/></clipPath><clipPath id="sp-heavy-face-clip"><circle r="8"/></clipPath></defs>
    <g class="sp-fx"></g><g class="sp-cmd"></g><g class="sp-tokens"></g>
  </svg>`;
}

const el = (tag, attrs = {}, text = '') => {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
};
const place = (node, [x, y]) => { node.style.transform = `translate(${x}px, ${y}px)`; };
const near = (pt, dx = 22, dy = -16) => [pt[0] + dx, pt[1] + dy];
const later = (ms) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms));


/**
 * A live plan bound to an <svg> from sitePlanSvg. team: the inside crew [{ id, handle, color }];
 * overwatch: { op, kit } or null; wheels and standby: operatives waiting at the van (slice 3);
 * out: people already back at the van hurt. speed: a function giving the current pace (1 normal, lower faster).
 * site: the district's site plan (data/sites.js). foes: who guards the street (ui/runscenes.js foesOf).
 */
export function bindSitePlan(svg, { team: inside, overwatch = null, wheels = null, standby = null, out = [], zone = 'start', speed = () => 1, site: given = SITES.generic, pace = () => 'watch', caption = null, banner = null, say = null, sides = null, crew = null, foes: guards = null }) {
  const site = gridSite(given); // walk the line as drawn
  const team = [...inside];
  const tilt = svg.classList.contains('siteplan--tilt') ? tiltOf(given, 'plain', given.look, svg.dataset.city) : null; // the new fight look (2026-12-22): small people on a tilted floor
  const street = !!tilt?.perch; // a street of it (slice 4): the overwatch stands up on the crane or a roof, and whoever the crew meets on the way is a small person too
  const ops = new Map(); // everyone with a token, by id
  const P = street ? { ...site.points, perch: tilt.perch } : site.points;
  const PATHS = site.paths;
  const ZONE_END = { start: P.van, in: PATHS.in.at(-1), inside: PATHS.inside.at(-1), target: P.target, out: P.van };
  const H = siteHeight(site); // a hall compound is taller than the usual map
  const AREA = street ? tilt.box : [0, 0, W, H]; // what is drawn of the place: a tilted street's heights rise past the site's top edge
  const FULL = street ? [0, -34, W, H + 48] : AREA;
  const VB = { full: FULL, ...site.views, out: FULL };
  // Beside the van, clear of the group, towards the middle of the map.
  const side = P.van[0] < W / 2 ? 1 : -1;
  const VAN_SPOT = { wheels: [P.van[0] + 22 * side, P.van[1] + 8], standby: [P.van[0] + 34 * side, P.van[1] + 8], out: [P.van[0] + 46 * side, P.van[1] + 8] };
  const fx = svg.querySelector('.sp-fx');
  const tokens = svg.querySelector('.sp-tokens');
  const alarm = svg.querySelector('.sp-alarm');
  let here = ZONE_END[zone] ?? P.van;
  let zoneNow = zone;
  /**
   * A camera box reshaped to the map as it's drawn (2026-11-03: a taller map on wide screens):
   * grown about its centre, within the site, so the extra room shows more of the place instead
   * of empty bands. The full map can't grow past the site, so it keeps its bands.
   */
  function fit(box) {
    const ar = svg.clientWidth > 0 && svg.clientHeight > 0 ? svg.clientWidth / svg.clientHeight : 1.5;
    let [x, y, w, h] = box;
    if (w / h > ar) { const nh = Math.min(AREA[3], w / ar); y -= (nh - h) / 2; h = nh; } else { const nw = Math.min(W, h * ar); x -= (nw - w) / 2; w = nw; }
    return [Math.max(0, Math.min(W - w, x)), Math.max(AREA[1], Math.min(AREA[1] + AREA[3] - h, y)), w, h];
  }
  let view = fit(VB[zone] ?? VB.full);
  svg.setAttribute('viewBox', view.join(' '));
  const wait = (ms) => later(ms * speed());
  const slot = (i, pt) => [pt[0] + (i % 2) * 11 - 5, pt[1] + Math.floor(i / 2) * 11 - 5];
  const tok = (id) => tokens.querySelector(`[data-op="${CSS.escape(id)}"]`);
  // A wound is a status badge on the token's top right, clear of the face: a small square with a cut corner and a cross (never a bright ring:
  // that read as a power-up). A serious injury also gets the red ring (`is-down`).
  const markHurt = (t, severity) => {
    if (!t) return;
    t.classList.add(severity === 'serious' ? 'is-down' : 'is-hit');
    t.querySelector('.sp-status')?.remove();
    const g = el('g', { class: `sp-status ${severity === 'serious' ? 'is-serious' : ''}`, transform: 'translate(5 -5)' });
    g.append(el('path', { class: 'sp-status__box', d: 'M-3 -3H1.5L3 -1.5V3H-3Z' }), el('path', { class: 'sp-status__cross', d: 'M-1.4 0h2.8M0 -1.4v2.8' }));
    t.append(g);
  };
  const addToken = (op, at) => {
    ops.set(op.id, op);
    const g = el('g', { class: 'sp-token', 'data-op': op.id });
    g.append(el('circle', { r: 6.5, fill: op.color ?? '#8b93a7' }), el('text', {}, initials(op)));
    // Their face, the whole run (the initials stay only for anyone drawn without stats).
    if (op.stats) {
      g.classList.add('has-face');
      const face = el('g', { class: 'sp-face', 'clip-path': 'url(#sp-face-clip)' });
      face.innerHTML = portrait(op, { size: 13 }).replace('<svg ', '<svg x="-6.5" y="-6.5" ');
      g.append(face, el('circle', { r: 6.5, class: 'sp-face__ring' }));
    }
    place(g, at);
    tokens.append(g);
  };
  team.forEach((op, i) => addToken(op, slot(i, here)));
  if (overwatch?.op) addToken(overwatch.op, P.perch);
  if (wheels) addToken(wheels, VAN_SPOT.wheels);
  if (standby) addToken(standby, VAN_SPOT.standby);
  for (const op of out) { addToken(op, VAN_SPOT.out); tok(op.id)?.classList.add('is-down'); }
  // In a fight on the map's spots (core/fightspots.js), where everyone stands: an op's id, or 'g1' for a guard.
  const fightAt = new Map();
  const posOf = (id) => fightAt.get(id) ?? slot(Math.max(0, team.findIndex((o) => o.id === id)), here);

  // The dark on the walk (2026-12-20, design log "The dark before a fight"): on a floor laid out for the whole job, before any fight, only
  // what the crew has seen is lit (walkSeen), following them as they walk; while a fight is on, the fight's dark (its ground lit), then the
  // walk's again. Worked out from how far along the walk they have come (`reach`, never back), nothing stored: a page mounted mid-walk
  // lights the walk up to where the crew stands, and from the target on all of it.
  const darkwrap = site.inside && (site.fight?.lay ?? 1) >= 2 ? svg.querySelector('.sp-darkwrap') : null;
  const fullReach = darkwrap ? walkReach(site, walkRoute(site).at(-1)) + 1 : 0;
  let reach = !darkwrap ? 0 : ['target', 'out'].includes(zone) ? fullReach : walkReach(site, here);
  let shownReach = -1; let shownFight = null; let tween = 0;
  const holes = new Map(); let litNow = 0, drawnLit = 0; // what a scene lights beyond the walk (ui/runscenes.js)
  const lit = (key, svgText) => { if (svgText) holes.set(key, svgText); else if (!holes.delete(key)) return; litNow++; drawDark(); };
  const drawDark = (r = reach) => {
    if (!darkwrap) return;
    const fight = svg.classList.contains('is-fight');
    if (litNow === drawnLit && fight === shownFight && (fight || Math.abs(r - shownReach) < 0.5)) return;
    shownFight = fight; shownReach = r; drawnLit = litNow;
    if (tilt) svg.insertBefore(darkwrap, svg.querySelector(fight ? '.sp-nexttower, .sp-alarm' : '.sp-cmd')); // in a fight the dark is on the floor; on the walk it is over the walls too
    darkwrap.innerHTML = fight ? tilt?.dark ?? darkInner(site, H) : walkDarkInner(site, walkSeen(site, r), H, !!tilt).replace('</g></mask>', `${[...holes.values()].join('')}</g></mask>`);
  };
  const walkTo = (pt, took = 450) => {
    if (!darkwrap) return;
    const to = Math.max(reach, walkReach(site, pt));
    if (to <= reach) return drawDark();
    const from = reach; reach = to;
    const ms = took * speed();
    if (!(ms > 0) || typeof requestAnimationFrame !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return drawDark(to);
    const t0 = performance.now(); const me = ++tween;
    const step = (now) => { if (me !== tween) return; const k = Math.min(1, (now - t0) / ms); drawDark(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const roofs = tilt ? site.shapes.filter((q) => q.cls === 'sp-roof') : []; // two roofs have the street between them
  const bodies = tilt ? createBodies(svg, {
    things: tilt.things, pits: roofs.length > 1 ? [{ x: roofs[0].x + roofs[0].w, y: -200, w: roofs[1].x - roofs[0].x - roofs[0].w, h: 900 }] : [], op: (id) => ops.get(id) ?? null, team: () => team.map((o) => o.id), perch: overwatch?.op?.id ?? null, reduced, pace: speed,
    walked: () => {
      if (street) { const way = zoneNow === 'out' ? [] : [...PATHS.in, ...PATHS.inside.slice(1), ...PATHS.target.slice(1)], i = way.findIndex((p) => Math.hypot(p[0] - here[0], p[1] - here[1]) < 1); return i < 0 ? [here] : way.slice(0, i + 1); }
      const seen = walkSeen(site, walkReach(site, here)); return seen.walked.length ? seen.walked : [here];
    },
  }) : null;
  if (darkwrap) {
    drawDark();
    new MutationObserver(() => drawDark()).observe(svg, { attributes: true, attributeFilter: ['class'] }); // a fight's start and end (here and ui/fightstage.js)
  }

  // Small people walk at one steady pace, so a stretch takes as long as it is (ui/fightbodies.js WALK); tokens glide each one in the same time.
  const legMs = (a, b) => (Math.hypot(b[0] - a[0], b[1] - a[1]) / WALK) * 1000;
  let walking = false, hurry = false; // a tap ends the walk: straight to where it was going
  const stride = async (ms) => { if (reduced()) return; const end = performance.now() + ms * speed() - 16; for (let left; !hurry && (left = end - performance.now()) > 0;) await new Promise((r) => setTimeout(r, Math.min(60, left))); };
  function moveGroup(pt, ms = null) {
    here = pt;
    if (darkwrap && !svg.classList.contains('is-fight')) walkTo(pt, ms ?? 450);
    // In a fight, whoever has a fight spot stays on it, and the camera keeps everyone in view.
    team.forEach((op, i) => { const t = tok(op.id); if (!t) return; t.style.transitionDuration = ms == null ? '' : `${Math.round(ms * speed())}ms, 0.5s`; place(t, fightAt.get(op.id) ?? slot(i, pt)); });
    if (svg.classList.contains('is-fight')) { const box = fightBox(); if (box) panTo(box); }
  }

  let panning = 0; // the newest pan wins: an older one still easing (the round's opening frame) stops when a beat points the camera (2026-12-09)
  function panTo(name, ms = 700) {
    const to = Array.isArray(name) ? name : (ground && name !== 'full' && walkBox(ZONE_END[name] ?? here)) || fit(VB[name] ?? VB.full);
    if (street && !svg.classList.contains('is-fight')) nameWalk(to);
    const from = [...view];
    const id = ++panning;
    if (reduced() || ms <= 0) { view = [...to]; svg.setAttribute('viewBox', to.join(' ')); return; }
    const t0 = performance.now();
    const dur = ms * speed();
    const step = (t) => {
      if (id !== panning) return;
      const k = Math.min(1, Math.max(0, (t - t0) / dur));
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      view = from.map((v, i) => v + (to[i] - v) * e);
      svg.setAttribute('viewBox', view.join(' '));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** A hit lands on a guard: the token shakes and flashes white for a moment (styles.css .is-struck). Decoration; the feed has the numbers. */
  const struck = (node) => {
    if (!node) return;
    node.classList.remove('is-struck');
    void node.getBoundingClientRect(); // restart the animation if it is hit again straight away
    node.classList.add('is-struck');
    setTimeout(() => node.classList.remove('is-struck'), 420);
  };
  const flash = async (at, tone = 'hit') => { const c = el('circle', { class: `sp-flash sp-flash--${tone}`, cx: at[0], cy: at[1], r: 5 }); fx.append(c); await wait(450); c.remove(); };
  const ring = async (at, ok) => { const c = el('circle', { class: `sp-ring ${ok ? 'sp-ring--ok' : 'sp-ring--bad'}`, cx: at[0], cy: at[1], r: 9 }); fx.append(c); await wait(700); c.remove(); };
  let met = 0;
  const spawn = (at, cls, mark, { kind = null, act = null } = {}) => { const g = el('g', { class: cls }); if (kind) g.dataset.kind = kind; if (act) g.dataset.act = act; if (tilt && /sp-(enemy|npc)/.test(cls)) { g.dataset.met = `m:${++met}`; if (mark) g.append(el('text', { class: 'sp-met', y: -21 }, mark)); place(g, at); tokens.append(g); return g; } g.append(el('circle', { r: 6 }), el('text', {}, mark)); place(g, at); fx.append(g); return g; };
  const pulse = async (at, ms = 1600) => { alarm.setAttribute('cx', at[0]); alarm.setAttribute('cy', at[1]); alarm.classList.add('is-on'); await wait(ms); alarm.classList.remove('is-on'); };

  async function shot(to, hit, victim = null) {
    const end = hit ? to : [to[0] + 9, to[1] - 7];
    const l = el('line', { class: 'sp-shot', x1: P.perch[0], y1: P.perch[1], x2: end[0], y2: end[1] });
    fx.append(l); await wait(350); if (hit) struck(victim); await flash(end, hit ? 'hit' : 'miss'); l.remove();
  }
  async function drone(to, hit, victim = null) {
    const d = el('g', { class: 'sp-drone' });
    d.append(el('circle', { r: 3.5 }), el('circle', { r: 7, class: 'sp-drone__rotor' }));
    place(d, P.perch); fx.append(d);
    await wait(60); place(d, hit ? to : [to[0] + 14, to[1] - 12]); await wait(700);
    if (hit) struck(victim);
    await flash(to, hit ? 'zap' : 'miss');
    place(d, P.perch); await wait(500); d.remove();
  }
  async function lunge(by, to, hit) {
    const t = tok(by);
    const home = posOf(by);
    if (t) place(t, hit ? near(to, -6, 4) : near(to, -16, 10));
    await wait(600);
    await flash(to, hit ? 'hit' : 'miss');
    if (t) place(t, home);
  }

  // --- fights (PLAN-CORE-LOOP.md, slice 6b) ---------------------------------------------------
  // The guards stand across from the crew, everyone carries a three-segment health bar, and each
  // moment of a round plays in the order the feed reports it. Decoration like the rest of the plan:
  // the feed has every number. hpNow holds what's drawn ('g1' for a guard, an operative's id).
  const SEG = 3;
  const foes = new Map();
  const hpNow = new Map();
  const foePos = (n) => fightAt.get(`g${n}`) ?? [here[0] + 28 + ((n - 1) % 2) * 8, here[1] - 14 + (n - 1) * 12];
  // On an inside floor (phase 5 slice 3, 2026-12-19): the camera holds the fight's ground and the tokens, clear of the pills over the
  // map's top, and the labels step off whoever stands on them (placeLabels with the tokens as marks). Every other site as before.
  const ground = site.inside ? site.fight?.ground ?? null : null;
  const labelNodes = ground || street ? labelNodesOf(svg, !!tilt) : [];
  const labels = tilt?.labels ?? site.labels;
  const labelsAt = tilt ? labels : ground ? placeLabels(labels, [], H) : [];
  /** The share of the map's height the pills over its top cover (ui/watch.js: the status, the alert, the floor tag). */
  function hudTop() {
    const map = svg.closest('.watch__map');
    const r = svg.getBoundingClientRect();
    if (!(ground || street) || !map || !(r.height > 0)) return 0;
    const low = Math.max(0, ...[...map.querySelectorAll('.watch__phase, .watch__alert, .watch__floortag')].map((e) => e.getBoundingClientRect()).filter((b) => b.height > 0 && b.width > 0).map((b) => b.bottom - r.top));
    return low > 0 ? Math.min(0.4, (low + 4) / r.height) : 0;
  }
  /** The labels off the tokens (a token's face and its bar under it) and inside the frame, below the pills (view). */
  function relabel(list, view) {
    const placed = placeLabels(labels, list.map(([x, y]) => (tilt ? [x, y - 5, 13] : [x, y + 2, 11])), H, view, !!tilt && !street, street ? AREA[1] + 8 : 8);
    placed.forEach((l, i) => {
      const n = labelNodes[i];
      if (!n) return;
      if (street) { const [x, y, w, h] = labelBox(l); n.classList.toggle('is-out', x < view[0] || y < view[1] || x + w > view[0] + view[2] || y + h > view[1] + view[3]); } // whole in the frame, clear of the pills, or not at all
      const dx = l.x - labelsAt[i].x; const dy = l.y - labelsAt[i].y;
      n.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : '';
    });
  }
  /** The names on a street's walk: whole in the frame the camera goes to, clear of the pills over the map's top. */
  function nameWalk(box) { const top = hudTop(); relabel([], [box[0], box[1] + box[3] * top, box[2], box[3] * (1 - top)]); }
  // The newest fight frame, so a map that changes size mid-fight (taller while fighting, shorter while a call-in waits: styles.css
  // .watch.is-fighting) is framed again at once, in its new shape, instead of showing the old box letterboxed (2026-12-19).
  let framed = null;
  let runOn = false; // a run to the lift on a floor (stage.run): the camera holds the whole ground, the lift's doors in it
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      if (ground && !svg.classList.contains('is-fight')) { const box = walkBox(); if (box) panTo(box, 0); return; } // the walk on a floor
      if (!framed || !svg.classList.contains('is-fight')) return;
      const box = frameOn(framed.list, framed);
      if (box) panTo(box, 0);
    }).observe(svg);
  }
  /** The fight camera's box for these points (frameFight), as the map is drawn. wide: the whole ground (the walk, a run to the lift). tight: a run's moment (ui/runscenes.js), as near as it goes, the sniper's window or not. */
  function frameOn(list, { close = false, wide = runOn, perch = false, bars = false, tight = false } = {}) {
    const ar = svg.clientWidth > 0 && svg.clientHeight > 0 ? svg.clientWidth / svg.clientHeight : 1.5;
    framed = { list, close, perch, bars };
    const bar = bars && !close && svg.clientHeight > 0 ? Math.min(0.2, LETTERBOX / svg.clientHeight) : 0;
    const top = close ? 0 : Math.max(hudTop(), bar);
    const box = frameFight(list, ar, H, { close, ground: tight ? null : fightSpan(site, ar, wide), top, bottom: bar, keep: perch || (tilt && !close && !bars && !wide && !tight && overwatch?.op) ? perchBox(site, !!tilt) : null, ...(tilt ? { area: tilt.box, back: wide || tight ? 1 : TILT_BACK } : {}) }); // wide: the whole ground is far enough back
    if (box && (ground || street) && !close) relabel(list, [box[0], box[1] + box[3] * top, box[2], box[3] * (1 - top - bar)]);
    return box;
  }
  /** A camera box round every spot in the fight, with room for the tokens (frameFight). */
  function fightBox() {
    // Everyone where they're drawn: the crew (someone without a fight spot stays where the walk
    // ended) and the guards still standing.
    const at = (node) => { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(node?.style.transform ?? ''); return m ? [Number(m[1]), Number(m[2])] : null; };
    const drawn = [...tokens.querySelectorAll('[data-op]'), ...foes.values()].filter((n) => !n.classList.contains('is-dead')).map(at).filter(Boolean);
    return frameOn([...fightAt.values(), ...drawn]);
  }
  /** The walk on a floor (2026-12-20, the floor is the job's): the camera holds the floor's lit ground and the crew, clear of the pills over
   *  the map's top, as a fight on it does, so the floor tag never sits on a room's label. Null off a floor. */
  function walkBox(to = here) {
    if (!ground) return null;
    const box = frameOn([to, here], { wide: true });
    framed = null;
    return box;
  }
  const hostOf = (key) => (key.startsWith('g') ? foes.get(Number(key.slice(1))) : tok(key));
  function setHp(key, hp, max) {
    const host = hostOf(key);
    if (!host) return;
    hpNow.set(key, [hp, max]);
    let bar = host.querySelector('.sp-hp');
    if (!bar) {
      bar = el('g', { class: 'sp-hp' });
      for (let i = 0; i < SEG; i++) bar.append(el('rect', { x: -7 + i * 5, y: 9, width: 4, height: 2 }));
      host.append(bar);
    }
    const lit = hp <= 0 ? 0 : Math.ceil((SEG * hp) / max);
    [...bar.children].forEach((r, i) => r.classList.toggle('is-on', i < lit));
    bar.classList.toggle('is-low', hp / max < 0.5);
    bar.classList.toggle('is-crit', hp / max < 0.25);
  }
  const hurtBy = (key, d) => { const [hp, max] = hpNow.get(key) ?? [0, 1]; setHp(key, Math.max(0, Math.min(max, hp - d)), max); return hpNow.get(key)[0]; };
  /** Put the fight on the plan as the state has it: guards, bars, anyone down. */
  function showFight({ guards, runners, spots = null }) {
    // On the map's spots: everyone to their place, and the camera on the fight. A feed cue carries
    // where each stands (at); the battle itself (a page mounting mid-fight) carries spots and indexes.
    const atOf = (x, side) => x.at ?? (spots && x.spot != null ? spots[side]?.[x.spot]?.at : null) ?? null;
    const onMap = runners.some((r) => atOf(r, 'crew')) || guards.some((g) => atOf(g, 'guards'));
    if (onMap) {
      for (const r of runners) { const at = atOf(r, 'crew'); if (at) { fightAt.set(r.id, at); const t = tok(r.id); if (t) place(t, at); } }
      for (const g of guards) { const at = atOf(g, 'guards'); if (at) { fightAt.set(`g${g.n}`, at); const node = foes.get(g.n); if (node) place(node, at); } }
      svg.classList.add('is-fight');
      const box = fightBox();
      if (box) panTo(box);
    }
    for (const g of guards) {
      if (!foes.has(g.n)) { const node = spawn(foePos(g.n), 'sp-enemy sp-enemy--guard', String(g.n)); foes.set(g.n, node); }
      const node = foes.get(g.n);
      setHp(`g${g.n}`, g.hp, g.max);
      if (g.out && !node.classList.contains('is-gone')) node.classList.add('is-dead');
    }
    for (const r of runners) { setHp(r.id, r.hp, r.max); tok(r.id)?.classList.toggle('is-down', r.down); }
  }
  function clearFight() {
    for (const node of foes.values()) node.remove();
    foes.clear();
    hpNow.clear();
    tokens.querySelectorAll('.sp-hp').forEach((b) => b.remove());
    command(null);
    framed = null;
    runOn = false;
    for (const n of labelNodes) n.style.transform = ''; // the labels back where they were drawn
    if (fightAt.size || svg.classList.contains('is-fight')) { fightAt.clear(); svg.classList.remove('is-fight'); moveGroup(here); panTo(zoneNow); }
  }
  async function bolt(from, to, hit, victim = null) {
    const l = el('line', { class: 'sp-shot', x1: from[0], y1: from[1], x2: to[0] + (hit ? 0 : 8), y2: to[1] + (hit ? 0 : -6) });
    fx.append(l);
    await wait(260);
    if (hit) struck(victim);
    await flash(to, hit ? 'hit' : 'miss');
    l.remove();
  }
  /** One moment of a round (core/feed.js cue.battle.lines). */
  async function moment(l) {
    const foeAt = l.guard ? foePos(l.guard) : here;
    const key = `g${l.guard}`;
    if (l.kind === 'turret') {
      await (l.at ? bolt(l.at, foeAt, l.success, foes.get(l.guard)) : shot(foeAt, l.success, foes.get(l.guard)));
      if (l.success && hurtBy(key, l.damage) <= 0) foes.get(l.guard)?.classList.add('is-dead');
    } else if (l.kind === 'overwatch') {
      await (l.kit === 'drone' ? drone(foeAt, l.success, foes.get(l.guard)) : shot(foeAt, l.success, foes.get(l.guard)));
      if (l.success && hurtBy(key, l.damage) <= 0) foes.get(l.guard)?.classList.add('is-dead');
    } else if (l.kind === 'shoot') {
      await bolt(posOf(l.actor), foeAt, l.success, foes.get(l.guard));
      if (l.success && hurtBy(key, l.damage) <= 0) foes.get(l.guard)?.classList.add('is-dead');
    } else if (l.kind === 'guard') {
      const to = posOf(l.targetId);
      await bolt(foeAt, to, l.success && l.damage > 0);
      if (l.damage && hurtBy(l.targetId, l.damage) <= 0) tok(l.targetId)?.classList.add('is-down');
    } else if (l.kind === 'talk') {
      ring(foeAt, l.success);
      await wait(500);
      if (l.success) foes.get(l.guard)?.classList.add('is-gone');
    } else if (l.kind === 'flee') {
      const node = foes.get(l.guard);
      if (node) { place(node, [foeAt[0] + 40, foeAt[1] - 20]); node.classList.add('is-gone'); }
      await wait(500);
    } else if (l.kind === 'lights') {
      await flash(here, l.success ? 'zap' : 'miss');
    } else if (l.kind === 'stabilise' || l.kind === 'patch') {
      ring(posOf(l.targetId), l.success);
      if (l.success && l.heal) hurtBy(l.targetId, -l.heal);
      if (l.success && l.kind === 'stabilise') tok(l.targetId)?.classList.remove('is-down');
      await wait(500);
    } else if (l.kind === 'move' && l.to) {
      fightAt.set(l.actor, l.to);
      const t = tok(l.actor);
      if (t) place(t, l.to);
      const box = fightBox();
      if (box) panTo(box); // keep whoever moved in view
      await wait(500);
    } else if (l.kind === 'van') {
      ring(tok(l.actor) ? posOf(l.actor) : P.van, l.success);
      await wait(500);
    } else if (l.kind === 'ambush') {
      ring(here, true);
      await wait(500);
    }
  }

  // --- engine 2: the live battle view (ui/fightstage.js) ------------------------------------------
  // An engine-2 event carries its stage (everyone's place on the fight spots); the stage plays it. Engine 1 keeps the
  // moments above.
  let stage = null;
  // Someone who joins mid-fight and was not on the job when the map was drawn (a big raid's help, 2026-12-15) gets a token as they come in.
  const late = (id) => { const op = crew?.(id); if (!op) return null; addToken(op, P.van); return tok(id); };
  const staged = () => stage ??= createStage(svg, {
    tok: (id) => tok(id) ?? (id.startsWith('e:') ? null : late(id)),
    at: (id) => { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(tok(id)?.style.transform ?? ''); return m ? [Number(m[1]), Number(m[2])] : null; },
    pin: (id, at) => { if (at) fightAt.set(id, at); else fightAt.delete(id); },
    // The fight box round everyone; pushed in (tight) round a few for a spotlight or a special move, a quicker move.
    frame: (list, { tight = false, close = false, perch = false, bars = false } = {}) => { const box = frameOn(list, { close, perch, bars }); if (box) panTo(box, reduced() || pace() === 'resolve' ? 0 : tight ? 420 : 700); },
    bodies, perch: street ? P.perch : null, pace, reduced, caption: (text, tier) => caption?.(text, tier), banner: (x) => banner?.(x), say: (entry) => say?.(entry),
    speed, sound: (id, o) => playSound(id, { ...o, pace: pace() }), onUnits: (cue) => sides?.units(cue), onHp: (id, f) => sides?.hp(id, f), onAct: (id, w) => sides?.act(id, w),
  });
  // Run and gun (2026-12-19): letterbox bars over the map from the run's first picture to its last, as the stage plays it (not as the rules
  // finish, which is rounds ahead of the picture).
  const runBars = (c) => svg.closest('.watch__map')?.classList.toggle('fs-run', !!c?.stage?.run && c.phase !== 'end' && c.phase !== 'retreat' && pace() !== 'resolve');
  async function stagedFight(c) {
    runBars(c);
    runOn = !!c.stage?.run;
    const st = staged();
    await st.play(c);
    if (c.phase === 'end' || c.phase === 'retreat') {
      await wait(300);
      st.reset();
      sides?.hide();
      clearFight();
      for (const [id, u] of Object.entries(c.stage?.units ?? {})) if (u.guest) tok(id)?.remove(); // nobody sent for them: they go home, not on with the crew
      // Everyone aboard (a fight out to the van: Run and gun, 2026-12-19, or any boarding fight that ends with all in): they are at the van, so
      // the map leaves them there and the walk out after it (enter 'out') has nothing left to walk, not a jump back to where they went in.
      const crew = Object.entries(c.stage?.units ?? {}).filter(([id]) => !id.startsWith('e:'));
      if (crew.length && crew.every(([, u]) => u.stance === 'aboard' || u.stance === 'gone')) { moveGroup(ZONE_END.out); panTo('out'); }
    }
  }

  // --- command fights (2026-10-30): the orders overlay ------------------------------------------
  // While a fight waits for orders: a cover mark on everyone (XCOM's shields: full, half, or OPEN),
  // a dashed red line from each guard to who they mean to shoot with the chance, the orders given
  // so far in cyan, the picked runner ringed, and the free spots they could move to. Tokens and
  // spots are tappable (the same data-actions as the orders panel, which has every choice too).
  const cmd = svg.querySelector('.sp-cmd');
  const SHIELD = 'M6 0 L12 2.5 V7 C12 10.5 9 13 6 14 C3 13 0 10.5 0 7 V2.5 Z';
  function coverMark(at, cover, foe) {
    const g = el('g', { class: `sp-cover-mark sp-cover-mark--${cover} ${foe ? 'is-foe' : ''}`, transform: `translate(${at[0] + 4} ${at[1] - 12}) scale(0.42)` });
    if (cover === 'open') g.append(el('rect', { x: -2, y: 2, width: 22, height: 10 }), el('text', { x: 9, y: 9.5 }, 'OPEN'));
    else {
      g.append(el('path', { d: SHIELD, class: 'sp-cover-mark__edge' }));
      if (cover === 'full') g.append(el('path', { d: SHIELD }));
      else g.append(el('path', { d: 'M0 7 H12 C12 10.5 9 13 6 14 C3 13 0 10.5 0 7 Z' }));
    }
    cmd.append(g);
  }
  const pctOf = (c) => `${Math.round(c * 100)}%`;
  function tag(at, text, cls) {
    const g = el('g', { class: `sp-tag ${cls}`, transform: `translate(${at[0]} ${at[1]})` });
    g.append(el('rect', { x: -9, y: -4.5, width: 18, height: 9 }), el('text', { y: 0.4 }, text));
    cmd.append(g);
  }
  function command(v) {
    cmd.replaceChildren();
    svg.classList.toggle('is-command', !!v);
    for (const n of svg.querySelectorAll('[data-action^="fight-"]')) { n.removeAttribute('data-action'); n.removeAttribute('data-id'); }
    if (!v) return;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (const i of v.intents) {
      const a = foePos(i.guard); const b = posOf(i.target);
      cmd.append(el('line', { class: 'sp-aim', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
      tag(mid(a, b), pctOf(i.chance), 'sp-tag--foe');
    }
    // Tap areas: an invisible ring round every token, at least 44px across wherever the camera is
    // (a token alone is often too small to hit on a phone). Under the free spots, which go on top.
    const m = svg.getScreenCTM?.();
    const hitR = Math.min(14, Math.max(9, 22 / (m ? Math.hypot(m.a, m.b) || 1 : 1)));
    for (const r of v.runners) if (!r.down) { const at = posOf(r.id); cmd.append(el('circle', { class: 'sp-hit', cx: at[0], cy: at[1], r: hitR, 'data-action': 'fight-sel', 'data-id': r.id })); }
    for (const g of v.guards) if (!g.out) { const at = foePos(g.n); cmd.append(el('circle', { class: 'sp-hit', cx: at[0], cy: at[1], r: hitR, 'data-action': 'fight-target', 'data-id': String(g.n) })); }
    for (const r of v.runners) {
      const from = posOf(r.id);
      const call = !r.order && r.call;
      const o = r.order ?? r.call;
      if (o && (o.kind === 'shoot' || o.kind === 'flank' || o.kind === 'talk')) {
        const to = foePos(o.target);
        cmd.append(el('line', { class: `sp-order sp-order--${o.kind}${call ? ' is-call' : ''}`, x1: from[0], y1: from[1], x2: to[0], y2: to[1] }));
      } else if (o?.kind === 'move' && v.spots[o.target]) {
        const to = v.spots[o.target].at;
        cmd.append(el('line', { class: 'sp-order sp-order--move', x1: from[0], y1: from[1], x2: to[0], y2: to[1] }), el('circle', { class: 'sp-spot is-picked', cx: to[0], cy: to[1], r: 6.5 }));
      } else if (o && (o.kind === 'patch' || o.kind === 'stabilise')) {
        const to = posOf(o.target);
        cmd.append(el('line', { class: `sp-order sp-order--heal${call ? ' is-call' : ''}`, x1: from[0], y1: from[1], x2: to[0], y2: to[1] }));
      } else if (o?.kind === 'hunker') cmd.append(el('circle', { class: `sp-hunker${call ? ' is-call' : ''}`, cx: from[0], cy: from[1], r: 9 }));
      if (!r.down) coverMark(from, r.cover, false);
      if (r.sel) cmd.append(el('circle', { class: 'sp-sel', cx: from[0], cy: from[1], r: 9.5 }));
      const t = tok(r.id);
      if (t && !r.down) { t.setAttribute('data-action', 'fight-sel'); t.setAttribute('data-id', r.id); }
    }
    for (const g of v.guards) {
      if (g.out) continue;
      coverMark(foePos(g.n), g.cover, true);
      if (g.target) cmd.append(el('circle', { class: 'sp-sel sp-sel--foe', cx: foePos(g.n)[0], cy: foePos(g.n)[1], r: 9 }));
      const node = foes.get(g.n);
      if (node) { node.setAttribute('data-action', 'fight-target'); node.setAttribute('data-id', String(g.n)); }
    }
    for (const f of v.free) {
      const c = el('circle', { class: `sp-spot sp-spot--${f.cover}`, cx: f.at[0], cy: f.at[1], r: 5.5, 'data-action': 'fight-order', 'data-kind': 'move', 'data-target': String(f.i) });
      cmd.append(c);
    }
  }

  // Guards on their posts: the guards the run will meet (core/battle.js guardPosts), waiting in their
  // zone with how many there are, until the crew comes to them. One token per incident, keyed by its
  // step in the queue; a post whose moment has come fades out (the incident or the fight takes over).
  // On a floor of small people, and on the streets of ACTED (2026-12-29), the run's moments are acted out where the crew stands (ui/runscenes.js), and whoever waits on a post has a torch.
  // A street has no dark to open: while a scene is on, its ground dims a little under the people, so a torch and a lamp read.
  const dusk = street && ACTED.has(site.look) ? el('rect', { class: 'rs-dusk', x: -200, y: -200, width: 760, height: 720, 'aria-hidden': 'true' }) : null, dim = new Set();
  if (dusk) svg.insertBefore(dusk, svg.querySelector('.fs-panes'));
  const shade = (key, on) => { if (key.startsWith('post')) return; if (on) dim.add(key); else dim.delete(key); dusk.classList.toggle('is-on', dim.size > 0); };
  const scenes = tilt && ((site.inside && ground) || dusk) ? createScenes(svg, {
    foes: guards, site, tilt, bodies, tok, lit: dusk ? shade : lit, shot, drone, pulse, speed, reduced, hurt: (id, severity) => markHurt(tok(id), severity),
    crew: () => team.map((o) => o.id).filter((id) => bodies.spot(id) && !tok(id)?.classList.contains('is-down')), here: () => here,
    spawn: (at, cls, kind) => spawn(at, cls, '', { kind }),
    frame: (points) => { const box = frameOn(points.flatMap(([x, y]) => [[x, y], [x, y - 22]]), { tight: true }); framed = null; if (box) panTo(box, 500); }, wide: () => panTo(zoneNow, 500),
  }) : null;
  // The walk to the target's door, with a stop for each moment on it (2026-12-29, ui/runplaces.js walkStops): the crew walks on to the next one
  // when its moment comes, and the rest of the way before anything else. Picture only. walkedTo runs ahead of the picture: how far they will
  // have come once everything already lined up has played. On a street the walk starts at the van (walkOf).
  const { way: WALKED, ends: LEGS } = walkOf(site), walkLen = lengthOf(WALKED);
  let stops = null, nextUp = 0, walkedTo = zone === 'start' ? 0 : zone === 'in' ? LEGS.in ?? 0 : 1e9, there = zone === 'target' || zone === 'out';
  /** The stretch of the walk from where they will be to `d` along it, as points. */
  function onward(d) {
    const from = walkedTo, to = Math.min(d, walkLen); if (to <= from + 1) return [];
    walkedTo = to >= walkLen - 1 ? 1e9 : to;
    let at = 0; const out = [];
    for (let i = 1; i < WALKED.length; i++) { at += Math.hypot(WALKED[i][0] - WALKED[i - 1][0], WALKED[i][1] - WALKED[i - 1][1]); if (at > from + 1 && at < to - 1) out.push(WALKED[i]); }
    out.push(to >= walkLen - 1 ? WALKED.at(-1) : along(WALKED, to));
    return out;
  }
  /** Back to the van from partway: the way they came. */
  function homeward() {
    const from = Math.min(walkedTo, walkLen); let at = walkLen; const out = [];
    for (let i = WALKED.length - 1; i >= 0; i--) { if (at < from - 1) out.push(WALKED[i]); if (i) at -= Math.hypot(WALKED[i][0] - WALKED[i - 1][0], WALKED[i][1] - WALKED[i - 1][1]); else if (!out.length) out.push(WALKED[0]); }
    return out;
  }
  const lengthMs = (pts, from) => pts.reduce((t, p, i) => t + legMs(i ? pts[i - 1] : from, p), 0);
  async function stroll(pts) {
    if (!pts.length) return;
    if (!tilt || svg.classList.contains('is-fight')) { for (const pt of pts) { moveGroup(pt); await wait(420); } return; }
    hurry = false; walking = true;
    for (const pt of pts) { const ms = hurry ? 0 : legMs(here, pt); moveGroup(pt, ms); await stride(ms); }
    if (hurry) moveGroup(here, 0);
    walking = false; hurry = false;
  }
  const postLights = new Map(); let lastPost = null;
  const postNodes = new Map();
  function setPosts(list) {
    const want = new Set(list.map((p) => p.step));
    for (const [step, node] of postNodes) {
      if (want.has(step)) continue;
      node.classList.add('is-gone');
      setTimeout(() => node.remove(), 600);
      postNodes.delete(step);
      if (scenes) { postLights.get(step)?.(); postLights.delete(step); lastPost = node.rsAt; }
    }
    const nth = {};
    for (const p of list) {
      const i = (nth[p.zone] = (nth[p.zone] ?? -1) + 1);
      const spot = site.posts?.[p.zone];
      if (!spot || postNodes.has(p.step)) continue;
      const plan = scenes ? planOf(site, tilt) : null, own = scenes && LEGS[p.zone] != null && stops?.[p.step] != null, want = own ? postFor(site, stops, p.step, tilt) : [spot[0] + i * (tilt ? 18 : 15), spot[1] - (street ? 9 : 0)], at = plan ? plan.at(plan.cell(want)) : want; // on a floor, never in the furniture
      const node = spawn(at, 'sp-enemy sp-enemy--post', String(p.guards), scenes ? { kind: guards?.[0] ?? 'corp', act: 'torch' } : {});
      if (scenes) { node.rsAt = at; postLights.set(p.step, scenes.post(node.dataset.met, at)); }
      node.setAttribute('aria-hidden', 'true');
      postNodes.set(p.step, node);
    }
  }

  // On a floor the walk is framed like a fight on it from the first draw (2026-12-20): the lit ground and the crew, under the pills.
  if (street) nameWalk(view);
  if (ground) { const box = walkBox(); if (box) { view = box; svg.setAttribute('viewBox', box.join(' ')); } }

  return {
    /** The guards waiting on their posts (core/battle.js guardPosts). */
    posts: setPosts,
    /** A fight on the plan: the guards appear (start), a round plays out, pulling back or the end clears it. */
    async fight(c) {
      if (c.stage) return stagedFight(c);
      if (c.phase === 'start') { clearFight(); showFight(c); await wait(500); return; }
      if (c.phase === 'end') { await wait(250); clearFight(); return; }
      for (const l of c.lines ?? []) await moment(l);
      showFight(c); // whatever the moments left out, as the state has it
      if (c.phase === 'retreat') { await wait(300); clearFight(); }
    },
    /** The orders overlay while a fight waits for the player (ui/fightorders.js commandView), or null to clear it. */
    command: (v) => command(v),
    /** The fight as it stands, drawn at once (a page that mounts mid-fight). */
    syncFight: (c) => (c?.stage ? (runBars(c), staged().snap(c)) : c ? showFight(c) : (stage?.reset(), clearFight())),
    /** Walk the group into a zone and pan the camera there. */
    async enter(zone, way = null) {
      zoneNow = zone;
      panTo(zone);
      const path = PATHS[zone];
      if (!path) return;
      if (here === ZONE_END[zone]) return; // already there (all aboard after a fight out to the van)
      if (!way && zone === 'out' && street && scenes && !there) way = homeward(); // the job ended on the way in
      if (way) return stroll(way);
      await stroll(path.slice(1));
    },
    /** The moments ahead on the walk, [{ step, incident, zone }] (told once, before the walk): where each will happen. salt: the job's id. */
    moments(list, salt) { if (scenes && !stops) stops = walkStops(site, list, salt); },
    /** The next walk, worked out now and played later: into a zone (to its first moment from step `at` on), or with no zone on to
     *  where the next moment on the walk happens. Gives { way: the points for enter or stroll, ms: how long at normal speed }, or null when
     *  there is nothing of ours to plan. */
    next({ zone: to = null, at = 0 } = {}) {
      if (!scenes || !stops) return null;
      const was = there ? P.target : walkedTo >= 1e9 ? WALKED.at(-1) : along(WALKED, walkedTo);
      let way;
      const order = Object.keys(stops).map(Number).sort((a, b) => a - b);
      if (!to) { const s = order[nextUp++]; way = s == null ? [] : onward(stops[s]); }
      else if (LEGS[to] != null) { nextUp = order.filter((s) => s < at).length; const s = stops[order[nextUp]] ?? 1e9; way = onward(s > LEGS[to] + 0.5 ? LEGS[to] : s); } // the next one may be in the zone after
      else if (to === 'target') { way = [...onward(1e9), ...PATHS.target.slice(1)]; there = true; }
      else if (to === 'out') way = street && !there ? homeward() : [...onward(1e9), ...PATHS.out.slice(1)]; // called off on the way in: back the way they came
      else return null;
      return { way, ms: lengthMs(way, was) };
    },
    /** On to where the next moment happens. */
    stroll,
    /** Is this card's roll acted out here, with the dice over the runner, instead of the face-off? */
    acts: (cue) => !!scenes && !!(cue?.incident || cue?.crisis) && !!tok(cue.actor),
    /** Act it out. False when it can't be (whoever rolled is being carried): the face-off then, as everywhere else. */
    async act(cue, duel, own = '') { const from = lastPost; lastPost = null; return scenes.play(cue, duel, from, own); },
    /** A tap: the scene or the walk that is on ends now. */
    skip: () => { if (walking) hurry = true; return scenes?.skip() ?? false; },
    /** How long the walk into a zone takes (ms at normal speed), so the next step waits for it. */
    walkMs: (zone) => { const path = PATHS[zone] ?? []; return tilt ? path.slice(1).reduce((t, p, i) => t + legMs(path[i], p), 0) : Math.max(0, path.length - 1) * 420; },
    /** Play one feed card's moment (core/feed.js cue). */
    async play(cue) {
      if (!cue) return;
      if (cue.battle) return this.fight(cue.battle);
      if (cue.standby) { if (cue.rescued) await this.leave(cue.rescued); await this.join(cue.standbyOp); return; }
      if (cue.crisis || cue.decision || cue.critical) { const at = here; if (cue.actor) ring(posOf(cue.actor), cue.success !== false); await pulse(at); return; }
      if (!cue.incident) return;
      const me = cue.actor ? posOf(cue.actor) : here;
      const id = cue.incident;
      let foe = null; let npc = null; let torch = null;
      const by = tilt ? 17 : 8; // small people need room to stand face to face
      if (['guard', 'backup', 'hold', 'response', 'blown'].includes(id)) { foe = spawn(near(me), 'sp-enemy', '!'); await wait(80); place(foe, near(me, by, -5)); }
      else if (id === 'patrol') {
        const g = near(me, 30, -20);
        foe = spawn(g, 'sp-enemy sp-enemy--patrol', '•');
        const a = Math.atan2(me[1] - g[1], me[0] - g[0]) * 180 / Math.PI;
        torch = el('g', { class: 'sp-torch' }); torch.append(el('path', { d: 'M0 0 L34 -9 L34 9 Z' }));
        torch.style.transform = `translate(${g[0]}px, ${g[1]}px) rotate(${a + 35}deg)`;
        fx.append(torch);
        torch.dataset.aim = `translate(${g[0]}px, ${g[1]}px) rotate(${a}deg)`;
      } else if (['checkpoint', 'staff', 'mark'].includes(id)) npc = spawn(near(me, 16, -10), 'sp-npc', '?');
      else if (id === 'camera') npc = spawn(near(me, 26, -18), 'sp-cam', '◉');
      else if (id === 'sweep') { npc = spawn(near(me, 30, -22), 'sp-cam', '✦'); await wait(60); place(npc, near(me, 14, -12)); }
      await wait(500);
      const cleanup = () => setTimeout(() => { foe?.remove(); npc?.remove(); torch?.remove(); }, 900);
      if (cue.success) {
        if (foe && id === 'patrol') { place(foe, near(me, 60, -40)); foe.classList.add('is-gone'); } else if (foe) { await flash(near(me, 4, -2)); foe.classList.add('is-dead'); }
        torch?.classList.add('is-gone'); npc?.classList.add('is-gone');
        if (!foe) ring(me, true);
        cleanup();
        return;
      }
      if (torch) { torch.style.transform = torch.dataset.aim; torch.classList.add('is-caught'); }
      npc?.classList.add('is-alarmed');
      if (!foe) ring(me, false);
      const t = tok(cue.actor);
      t?.classList.add('is-cornered');
      if (cue.save) {
        if (foe && id === 'patrol') place(foe, near(me, by, -5));
        await wait(400);
        const target = foe ? near(me, by, -5) : me;
        if (cue.save.via === 'overwatch') await (cue.save.kit === 'drone' ? drone(target, cue.save.success) : shot(target, cue.save.success));
        else if (cue.save.by) await lunge(cue.save.by, target, cue.save.success);
        if (cue.save.success) foe?.classList.add('is-dead');
      } else if (foe) await flash(near(me, 4, -2));
      t?.classList.remove('is-cornered');
      if (cue.hurt) markHurt(t, cue.hurt);
      else if (!cue.save?.success && cue.danger) await pulse(here, 900);
      cleanup();
    },
    /** Standby comes in from the van and joins the group (slice 3). */
    async join(op) {
      if (!op || team.some((o) => o.id === op.id)) return;
      if (!tok(op.id)) addToken(op, VAN_SPOT.standby);
      team.push(op);
      await wait(60);
      moveGroup(here);
      await wait(500);
    },
    /** Someone is taken back to the van (a rescue). */
    async leave(id) {
      const i = team.findIndex((o) => o.id === id);
      if (i < 0) return;
      team.splice(i, 1);
      const t = tok(id);
      if (t) place(t, VAN_SPOT.out);
      moveGroup(here);
      await wait(500);
    },
    /** Mark someone hurt (drawn on mount from the state). */
    hurt(id, severity) { markHurt(tok(id), severity); },
    alarm: (on) => { alarm.setAttribute('cx', here[0]); alarm.setAttribute('cy', here[1]); alarm.classList.toggle('is-on', on); },
    full: () => panTo('full'),
  };
}
