// Builds looks.html: the three inside floors (floors.mjs) as annotated plans, from the game's own parts: the site plan
// (ui/siteplan.js, Glass Heights at night) with the furniture pack, the staged fight's real layout (core/fightmap.js
// layoutFight on the floor's spots), the runners' portraits (ui/art.js), the drones' (ui/machineart.js) and security's
// (ui/foeart.js), and the game's stylesheet (.jx-panel, .jx-ph). Then captures each at 390 wide and at 844x390. Mockup only.
// Run from the repository root (needs `npm ci` once): node docs/mockups/2026-12-19-inside-fights/build.mjs
import { writeFileSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { sitePlanSvg } from '../../../src/ui/siteplan.js';
import { portrait } from '../../../src/ui/art.js';
import { machinePortrait } from '../../../src/ui/machineart.js';
import { foePortrait } from '../../../src/ui/foeart.js';
import { layoutFight, enemyUnit } from '../../../src/core/fightmap.js';
import { handFloor, genFloor, shellFloor } from './floors.mjs';
import { dugIn, onFloor } from './stage.mjs';

const dir = new URL('.', import.meta.url).pathname;
const base = dugIn();
const ops = new Map(base.crew.map((o) => [o.id, o]));
const helpers = base.activeMission.battle.reinforce.map((h) => ops.get(h.runner.id));

const face = (svg, x, y, r, cls) => `<g class="${cls}" transform="translate(${x} ${y})"><clipPath id="c${x}_${y}"><circle r="${r}"/></clipPath>
  <g clip-path="url(#c${x}_${y})">${svg.replace('<svg ', `<svg x="${-r}" y="${-r}" `)}</g><circle r="${r}" class="lk-ring"/></g>`;
const enemyFace = (e, size) => (['drone', 'houndDrone', 'gunDrone'].includes(e.kind) ? machinePortrait(`e${e.n}`, e.kind, { size }).svg : foePortrait(`e${e.n}`, e.kind, { name: 'Security', age: 30, size }));
const arrow = ([x1, y1], [x2, y2], cls) => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  const hx = x2 - ux * 6, hy = y2 - uy * 6;
  return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}"/><polygon points="${x2},${y2} ${hx - uy * 3.5},${hy + ux * 3.5} ${hx + uy * 3.5},${hy - ux * 3.5}"/></g>`;
};
const toward = (a, b, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [Math.round(a[0] + (b[0] - a[0]) / d * k), Math.round(a[1] + (b[1] - a[1]) / d * k)]; };
const tag = ([x0, y], text, cls) => { const x = Math.max(4, Math.min(x0, 354 - (text.length * 4.3 + 6))); return `<g class="lk-tag ${cls}"><rect x="${x}" y="${y - 7}" width="${text.length * 4.3 + 6}" height="9.5"/><text x="${x + 3}" y="${y}">${text}</text></g>`; };

/** One look's plan: the floor, its cover outlined by grade, everyone where the engine stands them, the ways in and the help's door. */
function plan(f) {
  const st = onFloor(base, f);
  const b = st.activeMission.battle;
  const lay = layoutFight(b, b.spots);
  const g = f.ground;
  const covers = f.site.shapes.filter((s) => s.cls === 'sp-cover' && s.hidden);
  const fullOf = (r) => r.grade === 'full' || Math.max(r.w, r.h) >= 24;
  const enemiesMid = [b.enemies, (e) => lay.units[enemyUnit(e.n)].at].reduce((list, at) => list.map(at)).reduce((m, p, i, a) => [m[0] + p[0] / a.length, m[1] + p[1] / a.length], [0, 0]);
  const crewMid = b.runners.map((r) => lay.units[r.id].at).reduce((m, p, i, a) => [m[0] + p[0] / a.length, m[1] + p[1] / a.length], [0, 0]);
  const over = `<svg class="lk-over" viewBox="0 0 360 240" aria-hidden="true">
    <rect class="lk-room" x="${g.room.x}" y="${g.room.y}" width="${g.room.w}" height="${g.room.h}"/>
    ${covers.map((r) => `<rect class="lk-cover ${fullOf(r) ? 'is-full' : 'is-half'}" x="${r.x - 1}" y="${r.y - 1}" width="${r.w + 2}" height="${r.h + 2}"/>`).join('')}
    ${g.crew.map((s) => `<circle class="lk-spot lk-spot--crew is-${s.cover}" cx="${s.at[0]}" cy="${s.at[1]}" r="2"/>`).join('')}
    ${g.guards.map((s) => `<rect class="lk-spot lk-spot--foe is-${s.cover}" x="${s.at[0] - 1.8}" y="${s.at[1] - 1.8}" width="3.6" height="3.6"/>`).join('')}
    ${g.entrances.map((p) => arrow(p, toward(p, enemiesMid, 26), 'lk-in')).join('')}
    ${arrow(g.helpDoor, toward(g.helpDoor, crewMid, 26), 'lk-help')}
    ${b.enemies.map((e) => face(enemyFace(e, 18), ...lay.units[enemyUnit(e.n)].at, ['gunDrone', 'houndDrone'].includes(e.kind) ? 8 : 6.5, 'lk-tok lk-tok--foe')).join('')}
    ${b.runners.map((r) => face(portrait(ops.get(r.id), { size: 13 }), ...lay.units[r.id].at, 6.5, 'lk-tok lk-tok--crew')).join('')}
    ${tag([g.entrances[0][0] + 6, g.entrances[0][1] + (g.entrances[0][1] > 200 ? -12 : 16)], g.inWord, 'lk-tag--in')}
    ${tag([Math.min(300, Math.max(8, g.helpDoor[0] + (g.helpDoor[0] > 250 ? -64 : 6))), g.helpDoor[1] + (g.helpDoor[1] < 30 ? 18 : -10)], g.helpWord, 'lk-tag--help')}
  </svg>`;
  return `<div class="lk-map">${sitePlanSvg({ site: f.site, clean: true, mood: 'night', district: 'heights' })}${over}</div>`;
}

const legend = `<div class="lk-legend">
  <span><i class="k k--full"></i>Full cover</span><span><i class="k k--half"></i>Half cover</span>
  <span><i class="k k--crew"></i>Runners' spots</span><span><i class="k k--foe"></i>Enemies' spots</span>
  <span><i class="k k--in"></i>Their way in</span><span><i class="k k--help"></i>Help's way in</span><span><i class="k k--room"></i>The fight's room</span></div>`;

const A = handFloor(); A.ground.inWord = 'LIFTS · SERVICE STAIRS'; A.ground.helpWord = 'HELP · FIRE STAIRS';
const B = genFloor('floor31'); B.ground.inWord = 'DOOR FROM THE LOBBY'; B.ground.helpWord = 'HELP · FIRE STAIRS';
const C = shellFloor('floor31'); C.ground.inWord = 'SERVICE LIFT · STAIRS'; C.ground.helpWord = 'HELP · LIFT';
const LOOKS = [
  { id: 'a', f: A, t: 'By hand', sub: 'One floor drawn and placed in full',
    made: 'Every wall, piece of furniture and fight spot is written down, the way a district\'s parts are in <code>data/sites.js</code>. The spots are chosen by hand: the crew round the server room\'s door, the drones out among the desks.',
    core: '<code>fightmap.js</code> takes the floor\'s own spots instead of working them out: <code>stageSpots</code> returns them as written, with the ways in and the help\'s door named on the floor (<code>entrances</code>, <code>helpDoor</code>). Nothing new to compute; a test checks each floor\'s spots stand clear of walls and pieces.',
    cost: 'Best fights, most work: one floor is an afternoon. Every Glass Heights job that fights inside plays one of a handful of floors, so it repeats.' },
  { id: 'b', f: B, t: 'Generated rooms', sub: 'Rooms split from the floor\'s key, spots from the furniture',
    made: '<code>data/places.js</code>\'s split into rooms with an office kit (lift lobby, offices, a lab, the server room as the deepest room), furnished by <code>furnishRoom</code>. The spots come from the furniture marked as cover, through <code>fightspots.js</code>, as <code>placeSite</code> gives Kidnap Rescue\'s stops today.',
    core: '<code>fightspots.js</code> reads rects and ignores walls (they are lines), so a spot can sit through a wall in the next room. It needs walls that block: spots kept to the fight\'s room and its doorways (done here by hand with blocked rects, <code>roomSpots</code>). A dead-end room also needs a second door for help (a fire stair door on its outside wall), or help and drones share one door.',
    cost: 'Endless floors for no drawing, but the rooms are small (about 100×110), so the fight is cramped: often no cover on the drones\' side, and spots in the open.' },
  { id: 'c', f: C, t: 'Fixed shell', sub: 'The tower\'s core, lifts and pillars drawn once; each floor\'s rooms and furniture generated from its key',
    made: 'The tower\'s shell is drawn once: the core in the middle (passenger lifts north, the service lift and stairs south), four pillars, the glass. Each floor\'s key picks which side the server room is on and what fills the other bay (desks in rows, a glass meeting room or an office), furnished from the pack.',
    core: '<code>stageSpots</code> as today on the furnished floor, plus two small changes: a piece or pillar can say its own grade (<code>grade: \'full\'</code>; today anything 24 long or more is full, so a 26-wide desk is full and a pillar half), and the floor names its ways in and the help\'s door (the service lift and stairs, the passenger lift).',
    cost: 'Floors vary but the building stays the same, so players learn it (the lifts are always in the middle). The open bays give room to fight.' },
];

const card = (L, i) => `
<section class="jx-panel lk" id="look-${L.id}">
  <div class="jx-ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">Look ${'ABC'[i]} // </span>${L.t}</h3><span class="jx-ph__r">Floor 31</span></div>
  <p class="lk-sub">${L.sub}</p>
  <div class="lk-body">${plan(L.f)}
    <div class="lk-text">${legend}
      <h4>How it's made</h4><p>${L.made}</p>
      <h4>What it means for <code>core/fightmap.js</code></h4><p>${L.core}</p>
      <h4>Trade-off</h4><p>${L.cost}</p></div></div>
</section>`;

const css = `
@font-face { font-family: 'Rajdhani'; font-weight: 500; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-500-normal.woff2') format('woff2'); }
@font-face { font-family: 'Rajdhani'; font-weight: 600; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-600-normal.woff2') format('woff2'); }
@font-face { font-family: 'Rajdhani'; font-weight: 700; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff2') format('woff2'); }
${readFileSync(`${dir}inside.css`, 'utf8')}
body { background: #050607 !important; padding: 12px !important; margin: 0; display: flex; flex-direction: column; gap: 18px; align-items: flex-start; min-height: 0 !important; }
.lk { width: 366px; box-sizing: border-box; padding-bottom: 12px; }
.lk-sub { margin: 8px 14px 10px; color: var(--muted); font-size: 14px; }
.lk-map { position: relative; margin: 0 10px; aspect-ratio: 3 / 2; border: 1px solid #2a303b; background: #0b0d11; }
.lk-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.lk-text { padding: 0 14px; } .lk-text h4 { margin: 14px 0 4px; font: 700 13px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: var(--accent-2); }
.lk-text p { margin: 0; font-size: 14px; line-height: 1.45; color: #cfd4dd; } .lk-text code { font-size: 12px; color: #9fe9e2; }
.lk-legend { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 10px; font: 600 11px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.lk-legend span { display: inline-flex; align-items: center; gap: 5px; }
.k { display: inline-block; width: 12px; height: 9px; } .k--full { border: 1.5px solid #3de8d8; } .k--half { border: 1.5px dashed #3de8d8; opacity: .7; }
.k--crew { width: 7px; height: 7px; border-radius: 50%; background: #3de8d8; } .k--foe { width: 7px; height: 7px; background: #ff3d5f; }
.k--in { height: 3px; background: #f2b544; } .k--help { height: 3px; background: #fff; } .k--room { border: 1.5px dashed #b48cff; }
.lk-room { fill: none; stroke: #b48cff; stroke-width: 1; stroke-dasharray: 3 2; opacity: .8; }
.lk-cover { fill: none; stroke: #3de8d8; stroke-width: .8; opacity: .75; } .lk-cover.is-half { stroke-dasharray: 2 1.5; opacity: .55; }
.lk-spot--crew { fill: #3de8d8; opacity: .55; } .lk-spot--crew.is-open { fill: none; stroke: #3de8d8; stroke-width: .6; }
.lk-spot--foe { fill: #ff3d5f; opacity: .55; } .lk-spot--foe.is-open { fill: none; stroke: #ff3d5f; stroke-width: .6; }
.lk-in line { stroke: #f2b544; stroke-width: 1.6; } .lk-in polygon { fill: #f2b544; }
.lk-help line { stroke: #fff; stroke-width: 1.6; stroke-dasharray: 3 1.5; } .lk-help polygon { fill: #fff; }
.lk-ring { fill: none; stroke-width: 1.2; } .lk-tok--crew .lk-ring { stroke: #3de8d8; } .lk-tok--foe .lk-ring { stroke: #ff3d5f; }
.lk-tag rect { fill: rgba(5,6,8,.85); } .lk-tag text { font: 700 6.4px Rajdhani, sans-serif; letter-spacing: .1em; }
.lk-tag--in rect { stroke: #f2b544; stroke-width: .5; } .lk-tag--in text { fill: #f2b544; } .lk-tag--help rect { stroke: #fff; stroke-width: .5; } .lk-tag--help text { fill: #fff; }
body.land { flex-direction: row; } body.land .lk { width: 820px; } body.land .lk-body { display: grid; grid-template-columns: 430px 1fr; gap: 4px; align-items: start; }
body.land .lk-map { margin: 0 0 0 10px; } body.land .lk-sub { margin: 6px 14px 8px; } body.land .lk-text p { font-size: 13px; } body.land .lk-legend { margin-top: 0; }
`;

const page = (cls) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Mockup: fights inside a Glass Heights floor</title>
<!-- Built by build.mjs; do not edit by hand. Mockup only. -->
<link rel="stylesheet" href="../../../src/ui/styles.css"><style>${css}</style></head>
<body class="${cls}"><div class="jx">${LOOKS.map(card).join('')}</div></body></html>`;
// The plan and its stylesheet are also used by build-towers.mjs (round 2); the sheet below only builds when this file is run.
export { plan, css };
if (process.argv[1]?.endsWith('build.mjs')) {
writeFileSync(`${dir}looks.html`, page(''));
writeFileSync(`${dir}looks-land.html`, page('land'));
console.log('wrote looks.html, looks-land.html; helpers', helpers.map((o) => o.handle).join(', '));

const b = await chromium.launch();
try {
  for (const [file, vp, suffix] of [['looks.html', { width: 390, height: 844 }, ''], ['looks-land.html', { width: 844, height: 390 }, '-land']]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error(e.message));
    await p.goto(`file://${dir}${file}`); await p.waitForTimeout(600);
    for (const [i, L] of LOOKS.entries()) await p.locator(`#look-${L.id}`).screenshot({ path: `${dir}${String(i + 1 + (suffix ? 3 : 0)).padStart(2, '0')}-look-${L.id}${suffix}.png` });
    await p.close();
  }
} finally { await b.close(); }
}
