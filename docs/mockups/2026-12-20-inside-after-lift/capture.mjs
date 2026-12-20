// Inside floors after the lift, mocked up (2026-12-20; README.md here). Real frames: the game served by Vite, a real job stepped in node to the
// moment shown (as scripts/screenshots.mjs --inside does), then, in the page, the proposal staged over the game's own modules and markup:
//   a. the dark before a fight: the floor's dark redrawn from where the crew has walked (the hallway behind them, the rooms they passed
//      glimpsed through the door, the room they are in), in place of today's (the fight's ground lit, the rest dark)
//   b. a sniper through the glass: the overwatch on a floor fight moved from the lift's doors (today's perch on a floor) to a window in the
//      next tower, the line of sight through the curtain glass, a crack where the shot went through, and the scope
//   c. glass as breakable cover: a meeting room's glass partition as half cover, then broken by a hit
// Nothing here changes the game's files. Run from the repository root: node docs/mockups/2026-12-20-inside-after-lift/capture.mjs [a|b|c]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';

const repo = resolve(new URL('../../..', import.meta.url).pathname);
const out = join(repo, 'docs', 'mockups', '2026-12-20-inside-after-lift');
const only = process.argv[2] ?? null;

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../../../src/core/state.js');
const { addOffer } = await import('../../../src/core/jobs.js');
const M = await import('../../../src/core/mission.js');
const { autoStep } = await import('../../../src/core/autorun.js');

const fresh = (job, seed, approach = 'stealth', opts = {}) => {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), approach, opts);
};
/** A job just stepped onto its floor (the zone inside: the lift has opened), for a. */
function onTheFloor(job, seed) {
  let s = fresh(job, seed);
  const inside = s.activeMission.queue.findIndex((q) => q.type === 'zone' && q.zone === 'inside');
  for (let g = 0; g < 200 && s.activeMission.step < inside; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.done) throw new Error(`${job} stopped on the way in`);
    s = autoStep(s, { force: true });
  }
  return M.enterZone(s);
}
/** A job at its way-out call (gone loud past the target), as scripts/screenshots.mjs --inside; b and c answer it Dig in. */
function atWayOut(job, seed, opts = {}) {
  let s = fresh(job, seed, 'stealth', opts);
  const am = s.activeMission;
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') throw new Error(`${job} did not reach the way-out call`);
  return s;
}

/** atWayOut with a sniper: the fourth runner carries a long rifle and sits on overwatch (b). */
function sniperAtWayOut(job, seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s.crew[3].gear.weapon = { uid: 'gMock', type: 'rifle', tier: 'standard' };
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { overwatch: { id: s.crew[3].id, kit: 'rifle' } });
  const am = s.activeMission;
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') throw new Error(`${job} did not reach the way-out call`);
  return s;
}

const port = 5900 + Math.floor(Math.random() * 400);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
await page.addInitScript(() => { let s = 20261220; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; });
await page.goto(`http://localhost:${port}/`);

const shot = async (name) => { await page.waitForTimeout(300); await page.screenshot({ path: join(out, `${name}.png`) }); console.log(name); };
const toMap = () => page.evaluate(() => { const el = document.querySelector('.watch__map'); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0; if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 6); });
async function load(state, size = [390, 844]) {
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.evaluate((st) => {
    localStorage.clear();
    localStorage.setItem('syndicate-active-slot', '1');
    localStorage.setItem('syndicate-slot-1', st);
    localStorage.setItem('syndicate-pref-fight-watch', '1');
  }, JSON.stringify(state));
  await page.reload();
}
const stage = (fn, arg) => page.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);

// ---------------------------------------------------------------------------------------------------------------------------------
// a. The dark before a fight. Staged in the page: the floor (the game's own towerFloor), the crew put at a point along the walk, and
// the map's dark (.sp-darkwrap, ui/siteplan.js darkSvg) redrawn from what the crew has seen. Picture only, nothing stored: the plan's
// rule, "drawn by ui/siteplan.js from the crew's position as the watch plays".
async function walkDark({ floor, t, enter = 0 }) {
  const F = await import('/src/core/towerfloor.js');
  const site = F.floorSite(floor);
  const path = [...site.paths.inside, ...(enter ? site.paths.target.slice(1) : [])];
  const seg = path.slice(1).map((b, i) => [path[i], b, Math.hypot(b[0] - path[i][0], b[1] - path[i][1])]);
  const total = seg.reduce((n, s) => n + s[2], 0);
  // Where the crew is: t along the walk inside (0 the lift's doors, 1 the target's door); `enter` goes on into the target room.
  let left = total * (enter ? 1 : t) - 0.001; const walked = [path[0]]; let at = path[0];
  for (const [a, b, l] of seg) { if (left <= 0) break; const k = Math.min(1, left / l); at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; walked.push(at); left -= l; }
  // The crew in file behind that point, along the way they came (11 apart, as the walk spaces them).
  const back = (d) => { let p = walked.length - 1, q = at, need = d; while (p > 0) { const a = walked[p - 1]; const l = Math.hypot(q[0] - a[0], q[1] - a[1]); if (l >= need) return [q[0] + (a[0] - q[0]) * need / l, q[1] + (a[1] - q[1]) * need / l]; need -= l; q = a; p--; } return walked[0]; };
  [...document.querySelectorAll('.watch__map .sp-tokens > g.sp-token')].slice(0, 3).forEach((g, i) => { const [x, y] = back(i * 12); g.style.transform = `translate(${x}px, ${y}px)`; });
  // What is lit: the lift's lobby, the hallway they walked (a band along their way), a pool round them, any room they are in.
  // Glimpsed (half dark): a room whose door they passed, as a wedge through the door. The rest: dark, as today beyond the fight's ground.
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1; const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy); };
  const passed = (r) => walked.slice(1).some((b, i) => segD(r.door, walked[i], b) < 24);
  const inRoom = (r, p) => p[0] > r.x + 4 && p[0] < r.x + r.w - 4 && p[1] > r.y + 4 && p[1] < r.y + r.h - 4;
  const wedge = (r) => {
    const [dx, dy] = r.door; const c = [r.x + r.w / 2, r.y + r.h / 2];
    const across = r.side === 'n' || r.side === 's';
    const depth = across ? r.h : r.w; const inward = across ? [0, Math.sign(c[1] - dy)] : [Math.sign(c[0] - dx), 0];
    const side = across ? [1, 0] : [0, 1]; const half = 5, far = Math.min(across ? r.w : r.h, 60) / 3;
    const P = (s, d) => `${dx + side[0] * s + inward[0] * d},${dy + side[1] * s + inward[1] * d}`;
    return `<polygon points="${P(-half, -2)} ${P(half, -2)} ${P(far, depth)} ${P(-far, depth)}"/>`;
  };
  const target = site.rooms.find((r) => r.id === site.fight.target);
  const H = 400, W = 360, id = 'mock-walkdark';
  const lit = [
    `<circle cx="${path[0][0]}" cy="${path[0][1]}" r="22"/>`,
    `<polyline points="${walked.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#000" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<circle cx="${at[0]}" cy="${at[1]}" r="22"/>`,
    ...site.rooms.filter((r) => inRoom(r, at)).map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`),
  ].join('');
  const glimpsed = site.rooms.filter((r) => !inRoom(r, at) && passed(r)).map(wedge).join('');
  const html = `<defs><filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <mask id="${id}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="${W + 240}" height="${H + 240}"><rect x="-120" y="-120" width="${W + 240}" height="${H + 240}" fill="#fff"/>
    <g filter="url(#${id}-soft)" fill="#000">${lit}<g opacity="0.55">${glimpsed}</g></g></mask></defs>
    <rect class="sp-dark" x="-120" y="-120" width="${W + 240}" height="${H + 240}" mask="url(#${id})"/>`;
  const wrap = document.querySelector('.watch__map .sp-darkwrap');
  wrap.innerHTML = html;
  return { at, passed: site.rooms.filter((r) => passed(r)).map((r) => r.kind), target: target.kind };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// b. A sniper through the glass. Staged in the page over a real fight on a floor: the next tower drawn beyond the curtain glass nearest the
// target enemy, the sniper's token moved there from the lift's doors (today's perch on a floor, `points.perch` = `points.van`), the rifle's
// sight as a wedge through the glass, then (`shot`) the tracer with a crack in the pane where it passed, and (`scope`) the scope's view.
async function sniper({ floor, who, mode, label }) {
  const F = await import('/src/core/towerfloor.js');
  const site = F.floorSite(floor);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = [...document.querySelectorAll('svg.siteplan')].find((x) => x.getBoundingClientRect().width > 0);
  svg.querySelector('.mock-snipe')?.remove(); svg.querySelector('.mock-tower')?.remove();
  document.querySelector('.mock-scope')?.remove();
  const glass = site.shapes.find((x) => x.cls === 'sp-curtain');
  const xy = (g) => (g.style.transform.match(/-?[\d.]+/g) ?? []).slice(0, 2).map(Number);
  const foes = [...svg.querySelectorAll('.sp-tokens > g')].filter((g) => !g.dataset.op && !g.classList.contains('fs-down') && /translate/.test(g.style.transform));
  // The target: the enemy nearest any face of the glass.
  const faceOf = ([x, y]) => [['w', x - glass.x], ['e', glass.x + glass.w - x], ['n', y - glass.y], ['s', glass.y + glass.h - y]].sort((a, b) => a[1] - b[1])[0];
  const tgt = foes.map((g) => ({ g, at: xy(g), face: faceOf(xy(g)) })).sort((a, b) => a.face[1] - b.face[1])[0];
  const [fx, fy] = tgt.at; const face = tgt.face[0];
  const OUT = 34, slant = 22; // the perch: across the street, a little along the face (the shot comes in at an angle)
  const edge = { w: [glass.x, fy - slant], e: [glass.x + glass.w, fy - slant], n: [fx - slant, glass.y], s: [fx - slant, glass.y + glass.h] }[face];
  const n = { w: [-1, 0], e: [1, 0], n: [0, -1], s: [0, 1] }[face];
  const perch = [edge[0] + n[0] * OUT, edge[1] + n[1] * OUT];
  const hit = (() => { const t = face === 'w' || face === 'e' ? (edge[0] - perch[0]) / (fx - perch[0]) : (edge[1] - perch[1]) / (fy - perch[1]); return [perch[0] + (fx - perch[0]) * t, perch[1] + (fy - perch[1]) * t]; })();
  const el = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); parent?.append(e); return e; };
  // The next tower: a slab of facade across the street, its windows dark but one (the perch).
  const tw = el('g', { class: 'mock-tower' });
  const along = face === 'w' || face === 'e';
  const band = along ? { x: n[0] < 0 ? perch[0] - 16 : perch[0] - 8, y: fy - 120, w: 24, h: 240 } : { x: fx - 140, y: n[1] < 0 ? perch[1] - 16 : perch[1] - 8, w: 280, h: 24 };
  el('rect', { ...band, fill: '#0c1320', stroke: '#2b4a5c', 'stroke-width': 0.8 }, tw);
  for (let i = 0; i < 24; i++) el('rect', along ? { x: band.x + 6, y: band.y + 4 + i * 10, width: 12, height: 6, fill: '#121c2a' } : { x: band.x + 4 + i * 12, y: band.y + 6, width: 8, height: 12, fill: '#121c2a' }, tw);
  el('rect', { x: perch[0] - 7, y: perch[1] - 7, width: 14, height: 14, fill: '#1d3446', stroke: '#3de8d8', 'stroke-width': 0.8 }, tw);
  const lab = el('text', { x: along ? perch[0] : perch[0] + 12, y: along ? perch[1] - 12 : perch[1] + 2.5, class: 'sp-label', 'text-anchor': along ? 'middle' : 'start', style: 'font-size:6.5px;fill:#9fd6e3' }, tw);
  lab.textContent = label;
  svg.insertBefore(tw, svg.querySelector('.sp-fx'));
  // The sniper's token on the perch.
  const me = svg.querySelector(`.sp-tokens > g[data-op="${who}"]`); if (me) me.style.transform = `translate(${perch[0]}px, ${perch[1]}px)`;
  const g = el('g', { class: 'mock-snipe' });
  const d = Math.hypot(fx - perch[0], fy - perch[1]); const u = [(fx - perch[0]) / d, (fy - perch[1]) / d]; const p = [-u[1], u[0]];
  // The sight: a narrow wedge from the perch through the glass and on across the floor (the rifle's sp-sight, redrawn from the perch).
  const far = 150, wide = 34;
  svg.querySelector('polygon.sp-sight')?.setAttribute('visibility', mode === 'perch' ? 'visible' : 'hidden');
  svg.querySelector('polygon.sp-sight')?.setAttribute('points', `${perch[0]},${perch[1]} ${perch[0] + u[0] * far + p[0] * wide},${perch[1] + u[1] * far + p[1] * wide} ${perch[0] + u[0] * far - p[0] * wide},${perch[1] + u[1] * far - p[1] * wide}`);
  if (mode === 'perch') el('polygon', { points: `${perch[0]},${perch[1]} ${perch[0] + u[0] * far + p[0] * wide},${perch[1] + u[1] * far + p[1] * wide} ${perch[0] + u[0] * far - p[0] * wide},${perch[1] + u[1] * far - p[1] * wide}`, fill: 'rgba(61,232,216,0.07)', stroke: 'rgba(61,232,216,0.35)', 'stroke-width': 0.6, 'stroke-dasharray': '2 2' }, g);
  if (mode !== 'perch') {
    // The tracer, the crack in the pane where it went through, the hit.
    el('line', { x1: perch[0], y1: perch[1], x2: fx, y2: fy, stroke: '#ffe28a', 'stroke-width': 1.1, opacity: 0.9 }, g);
    const crack = el('g', { transform: `translate(${hit[0]} ${hit[1]})`, stroke: '#cfefff', 'stroke-width': 0.6, fill: 'none', opacity: 0.95 }, g);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; const r = 4 + (i % 3) * 2.2; el('path', { d: `M0 0L${Math.cos(a) * r} ${Math.sin(a) * r}l${Math.cos(a + 0.6) * 2} ${Math.sin(a + 0.6) * 2}` }, crack); }
    el('circle', { r: 2.6 }, crack); el('circle', { r: 1, fill: '#cfefff' }, crack);
    el('circle', { cx: fx, cy: fy, r: 9, fill: 'none', stroke: '#ffe28a', 'stroke-width': 1.2 }, g);
  }
  svg.append(g);
  // The camera: the fight's frame widened to take in the perch (the map keeps its shape).
  const [vx, vy, vw, vh] = svg.getAttribute('viewBox').split(/[ ,]+/).map(Number);
  const x0 = Math.min(vx, perch[0] - 16), y0 = Math.min(vy, perch[1] - 16), x1 = Math.max(vx + vw, perch[0] + 16), y1 = Math.max(vy + vh, perch[1] + 16);
  const ar = vw / vh; let W = x1 - x0, Hh = y1 - y0; if (W / Hh < ar) W = Hh * ar; else Hh = W / ar;
  const vb = `${(x0 + x1) / 2 - W / 2} ${(y0 + y1) / 2 - Hh / 2} ${W} ${Hh}`;
  svg.setAttribute('viewBox', vb);
  window.__mockVb?.disconnect(); // the game's camera frames again as the fight plays: hold the staged frame for the shot
  window.__mockVb = new MutationObserver(() => { if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb); });
  window.__mockVb.observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  if (mode === 'scope') {
    // The scope: the target through the rifle's glass, top right of the map, while the shot plays.
    const box = svg.getBoundingClientRect(); const host = svg.parentElement; host.style.position ||= 'relative';
    const size = Math.round(Math.min(box.width, box.height) * 0.34);
    const sc = document.createElement('div'); sc.className = 'mock-scope';
    sc.style.cssText = `position:absolute;right:10px;top:${Math.round(box.height * 0.2)}px;width:${size}px;height:${size}px;border-radius:50%;overflow:hidden;border:2px solid #3de8d8;box-shadow:0 0 0 3px #05080c, 0 0 18px rgba(61,232,216,.35);z-index:6;background:#05080c`;
    const clone = svg.cloneNode(true); clone.querySelector('.mock-snipe')?.remove(); clone.querySelector('.sp-darkwrap')?.remove();
    clone.setAttribute('viewBox', `${fx - 20} ${fy - 20} 40 40`); clone.style.cssText = 'width:100%;height:100%;display:block';
    sc.append(clone);
    sc.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="50" cy="50" r="49" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="10"/><g stroke="#ff5a6e" stroke-width="0.8"><line x1="50" y1="8" x2="50" y2="42"/><line x1="50" y1="58" x2="50" y2="92"/><line x1="8" y1="50" x2="42" y2="50"/><line x1="58" y1="50" x2="92" y2="50"/></g><circle cx="50" cy="50" r="2" fill="none" stroke="#ff5a6e" stroke-width="0.8"/><g stroke="#cfefff" stroke-width="0.7" opacity=".8" fill="none"><path d="M30 34l8 6l6 -3M30 34l-4 9M30 34l-7 -5M30 34l3 -9"/></g></svg>`);
    sc.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:0;right:0;bottom:12%;text-align:center;font:700 10px/1 Rajdhani,sans-serif;letter-spacing:.14em;color:#3de8d8">SCOPE</div>`);
    host.append(sc);
  }
  return { face, perch: perch.map(Math.round), target: tgt.at.map(Math.round), hit: hit.map(Math.round) };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// c. Glass as breakable cover. Staged in the page over a real fight on a floor: one runner moved to just inside the meeting room's glass
// (today no spot is put there: walls keep each side's spots on its own side), tagged GLASS · HALF COVER; then (`broken`) an enemy's hit through the
// pane: the pane gone from the plan, its shards on the floor, the runner's tag GLASS BROKEN · IN THE OPEN.
async function glassCover({ floor, who, broken }) {
  const F = await import('/src/core/towerfloor.js');
  const site = F.floorSite(floor);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = [...document.querySelectorAll('svg.siteplan')].find((x) => x.getBoundingClientRect().width > 0);
  svg.querySelector('.mock-glass')?.remove();
  const room = site.rooms.find((r) => r.kind === 'meeting');
  const xy = (g) => (g.style.transform.match(/-?[\d.]+/g) ?? []).slice(0, 2).map(Number);
  const foes = [...svg.querySelectorAll('.sp-tokens > g')].filter((g) => !g.dataset.op && /translate/.test(g.style.transform)).map(xy);
  const mid = foes.reduce((a, p) => [a[0] + p[0] / foes.length, a[1] + p[1] / foes.length], [0, 0]);
  // The pane: the meeting room's glass wall facing the enemies.
  const glass = site.shapes.filter((x) => x.t === 'line' && x.cls === 'sp-glass' && x.x1 >= room.x - 1 && x.x2 <= room.x + room.w + 1 && x.y1 >= room.y - 1 && x.y2 <= room.y + room.h + 1);
  const md = (w) => Math.hypot((w.x1 + w.x2) / 2 - mid[0], (w.y1 + w.y2) / 2 - mid[1]);
  const pane = glass.sort((a, b) => md(a) - md(b))[0];
  const horiz = Math.abs(pane.y1 - pane.y2) < 1;
  const cx = horiz ? Math.min(Math.max(mid[0], Math.min(pane.x1, pane.x2) + 14), Math.max(pane.x1, pane.x2) - 14) : pane.x1;
  const cy = horiz ? pane.y1 : Math.min(Math.max(mid[1], Math.min(pane.y1, pane.y2) + 14), Math.max(pane.y1, pane.y2) - 14);
  const inward = horiz ? [0, Math.sign(room.y + room.h / 2 - cy)] : [Math.sign(room.x + room.w / 2 - cx), 0];
  const at = [cx + inward[0] * 8, cy + inward[1] * 8];
  const me = svg.querySelector(`.sp-tokens > g[data-op="${who}"]`); if (me) me.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
  const el = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); parent?.append(e); return e; };
  const g = el('g', { class: 'mock-glass' });
  const span = 16; // the pane in front of the runner
  const [a, b] = horiz ? [[cx - span, cy], [cx + span, cy]] : [[cx, cy - span], [cx, cy + span]];
  if (!broken) {
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#9fe8ff', 'stroke-width': 2.2, opacity: 0.9 }, g);
  } else {
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#151a22', 'stroke-width': 2.6 }, g); // the pane gone
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#9fe8ff', 'stroke-width': 0.5, 'stroke-dasharray': '1.2 2.4', opacity: 0.7 }, g);
    const shooter = foes.sort((p, q) => Math.hypot(p[0] - at[0], p[1] - at[1]) - Math.hypot(q[0] - at[0], q[1] - at[1]))[0];
    el('line', { x1: shooter[0], y1: shooter[1], x2: at[0], y2: at[1], stroke: '#ff5a6e', 'stroke-width': 1, opacity: 0.85 }, g);
    let k = 7; const rnd = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 14; i++) { const t = rnd() * 2 - 1; const o = -(rnd() * 9 + 1); const px = cx + (horiz ? t * span : inward[0] * o), py = cy + (horiz ? inward[1] * o : t * span); const r = 0.8 + rnd() * 1.4; el('polygon', { points: `${px},${py - r} ${px + r},${py + r * 0.6} ${px - r * 0.7},${py + r * 0.4}`, fill: '#bfefff', opacity: 0.75 }, g); }
  }
  // The runner's cover tag (the round screen's cover words: half, open).
  const tag = el('g', { transform: `translate(${at[0]} ${at[1] - 15})` }, g);
  const text = broken ? 'GLASS BROKEN · IN THE OPEN' : 'GLASS · HALF COVER';
  const w = text.length * 3.5 + 6;
  el('rect', { x: -w / 2, y: -5, width: w, height: 8, fill: '#06090d', stroke: broken ? '#ff5a6e' : '#9fe8ff', 'stroke-width': 0.5 }, tag);
  const t = el('text', { x: 0, y: 1.3, 'text-anchor': 'middle', style: `font:700 5px Rajdhani,sans-serif;letter-spacing:.08em;fill:${broken ? '#ff8a98' : '#9fe8ff'}` }, tag); t.textContent = text;
  svg.append(g);
  return { pane: [a, b], at, room: room.kind };
}

try {
  if (!only || only === 'a') {
    const s = onTheFloor('data_pull', 3);
    const floor = s.activeMission.insideFloor;
    console.log('a: floor', JSON.stringify(floor));
    await load(s);
    await page.locator('[data-action="watch-pause"]').waitFor({ timeout: 20000 });
    await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible', timeout: 20000 });
    await page.waitForTimeout(2600); // the stamp has cleared and the crew has stepped out
    await page.locator('[data-action="watch-pause"]').click();
    await page.waitForTimeout(400);
    await toMap(); await shot('01-dark-today');
    for (const [name, arg] of [['02-dark-lobby', { t: 0.06 }], ['03-dark-glimpse', { t: 0.9 }], ['04-dark-door', { t: 1 }], ['05-dark-room', { t: 1, enter: 1 }]]) {
      console.log(name, JSON.stringify(await stage(walkDark, { floor, ...arg })));
      await toMap(); await shot(name);
    }
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(800);
    await stage(walkDark, { floor, t: 0.9 });
    await toMap(); await shot('06-dark-glimpse-land');
  }
  if (!only || only === 'b') {
    // b. Office Data Pull dug in on floor 16 of the slab with a sniper on overwatch (the fourth runner given a long rifle).
    const s = sniperAtWayOut('data_pull', 4);
    await load(s);
    await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().click();
    await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible' });
    await page.locator('[data-action="fs-pace"][data-id="watch"]').filter({ visible: true }).first().click().catch(() => {});
    const floor = s.activeMission.insideFloor ?? (await import('../../../src/core/towerfloor.js')).insideFloorFor('data_pull', s.activeMission.jobId); const who = s.activeMission.overwatch.id;
    await page.waitForTimeout(2500);
    await toMap(); await shot('10-sniper-today');
    for (const [name, mode] of [['11-sniper-perch', 'perch'], ['12-sniper-shot', 'shot'], ['13-sniper-scope', 'scope']]) {
      console.log(name, JSON.stringify(await stage(sniper, { floor, who, mode, label: 'NEXT TOWER' })));
      await toMap(); await shot(name);
    }
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(900);
    await stage(sniper, { floor, who, mode: 'scope', label: 'NEXT TOWER' });
    await toMap(); await shot('14-sniper-scope-land');
  }
  if (!only || only === 'c') {
    // c. The same fight, dug in: a runner behind the meeting room's glass, then the pane broken by a hit.
    const s = atWayOut('data_pull', 4);
    const floor = (await import('../../../src/core/towerfloor.js')).insideFloorFor('data_pull', s.activeMission.jobId);
    await load(s);
    await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().click();
    await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible' });
    await page.locator('[data-action="fs-pace"][data-id="watch"]').filter({ visible: true }).first().click().catch(() => {});
    await page.waitForTimeout(2500);
    const who = s.activeMission.crew?.[0] ?? s.crew[0].id;
    for (const [name, broken] of [['20-glass-cover', false], ['21-glass-broken', true]]) {
      console.log(name, JSON.stringify(await stage(glassCover, { floor, who, broken })));
      await toMap(); await shot(name);
    }
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(900);
    await stage(glassCover, { floor, who, broken: true });
    await toMap(); await shot('22-glass-broken-land');
  }
} finally {
  await browser.close();
  server.kill();
}
