// The acted-out run (mockup, 2026-12-28). A script of small scenes on the game's own floor: `story()` says who goes where and what each roll
// did; everything above it is the stage (people, light, camera). x, y are map units, a person's feet; a standing person is about 24 tall.
{
const { figure, Fighter, WEAR, SMG, KNEE, DUCK, gearArt, paint } = window.Game, { map: M, crew } = window.SCENE;
const $ = (i) => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', svg = $('plan'), box = $('map'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const g = (parent, tag, at = {}, html = '') => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (html) e.innerHTML = html; parent.append(e); return e; };
const S = 0.178 * 0.74, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ROOMS = { server: [6, 126, 101, 80], meeting: [49, 16, 86, 98], store: [225, 24, 86, 77] }; // walls included
const stands = M.things.map((q) => `<g>${q.svg}</g>`).join('');
let W = 1, H = 1, T = 0, last = 0, run = 0, paused = false, speed = 1, good = true, units = [], cones = [], waits = [], tags = [], seen = {}, cam, camTo, alertN = 0, siren = 0, L = {};

// ---- people
class Stop extends Error {}
function person(op, x, y, kind = null) {
  const m = g(L.stand, 'g'), id = `p${units.length}${run}`, ring = g(m, 'ellipse', { rx: 7.4, ry: 3, fill: 'none', stroke: kind ? '#ff4d63' : '#3de8d8', 'stroke-width': 1 }), body = g(m, 'g');
  const who = op ?? { id, name: id, age: 34, traits: [], stats: {}, gear: {}, role: 'combat', wear: WEAR[kind] }, w = op?.gear.weapon, art = w && w.type !== 'nunchaku' ? gearArt(w, { carrier: op, bare: true, detail: false }) : null;
  const fig = figure(who, { id, build: 'sd', style: 'cool', kit: WEAR[kind]?.armour ? 'armour' : 'street' }).replace('<svg ', '<svg x="-60" y="-200" width="120" height="210" ');
  const f = new Fighter('gun', body, paint(fig), art ? paint(art.slice(art.indexOf('>') + 1, art.lastIndexOf('</svg>'))) : SMG, w?.type === 'pistol' ? 'pistol' : 'long');
  const u = { x, y, f, m, body, ring, face: kind ? 1 : -1, mode: 'sneak', path: [], v: 34, kind, n: units.length, name: op?.handle, doing: '' };
  units.push(u); return u;
}
const ARMS = { fn: 1, ff: 1 };
function posed(u, moving) {
  const p = u.f.phase, s = Math.sin(p), b = Math.sin(T * 2.4 + u.n);
  u.f.w.gun.style.display = u.mode === 'gun' || u.mode === 'cover' ? '' : 'none';
  if (u.mode === 'down') return { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, ...ARMS, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4 };
  if (u.mode === 'grab') return { ...ARMS, armN: 82, armNe: 14 + 6 * b, armF: 70, armFe: 22, rr: 14 };
  if (u.mode === 'cover') return Math.sin(T * 1.3 + u.n * 2) > 0 ? { ...KNEE, rr: 7, gx: 14, gy: 6, ga: b } : { ...DUCK, rr: 24, gx: 9, gy: 19, ga: -46, head: -12 };
  if (u.mode === 'gun') return moving ? {} : { legN: 38, legNk: 32, legF: -30, legFk: 16, rr: 6, gx: 15, gy: 7 + b, ga: b * 2 };
  if (u.mode === 'hide' && !moving) return { ...DUCK, ...ARMS, rr: 26 + b, armN: 60, armNe: 70, armF: 40, armFe: 80, head: -16 + 5 * b };
  if (u.mode === 'work' && !moving) { const q = Math.sin(T * 13); return { ...KNEE, ...ARMS, rr: 15, armN: 66 + 7 * q, armNe: 36, armF: 58 - 7 * q, armFe: 40, head: 7 + 3 * b }; }
  if (u.kind) return { ...ARMS, armN: 58, armNe: 40, armF: moving ? -24 * s : 8, armFe: 18, head: 4 * b, rr: 3 }; // an officer, the torch held out
  return moving ? { ...ARMS, rr: 19, armN: 22 + 26 * s, armNe: 74, armF: 22 - 26 * s, armFe: 74, head: -8 } : { ...ARMS, legN: 30, legNk: 34, legF: -24, legFk: 22, rr: 13, armN: 30, armNe: 76, armF: 24, armFe: 82, head: 10 * Math.sin(T * 0.7 + u.n * 2) };
}
const go = (u, path, v = 34, mode = null) => { if (mode) u.mode = mode; u.v = v; u.path = path.map((p) => [...p]); return until(() => !u.path.length); };
const file = (us, path, ends, v = 34) => Promise.all(us.map(async (u, i) => { await wait(i * 0.42); await go(u, [...path, ends[i]], v, 'sneak'); }));
const look = (u, x) => { u.face = Math.sign(x - u.x) || u.face; };

// ---- time: everything the story waits on is settled in the frame loop, so Pause and 2x hold for all of it
const until = (test) => new Promise((ok, no) => waits.push({ test, ok, no, run }));
const wait = (s) => { const t = T + s; return until(() => T >= t); };

// ---- the stage
function build() {
  svg.innerHTML = ''; units = []; cones = []; tags = []; seen = { server: 0, meeting: 0, store: 0 }; alertN = 0; siren = 0; $('over').innerHTML = ''; $('ask').innerHTML = '';
  L.defs = g(svg, 'defs', {}, `<radialGradient id="lit"><stop offset=".45" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`);
  g(svg, 'g', {}, M.ground); L.cones = g(svg, 'g'); L.stand = g(svg, 'g', {}, stands);
  L.things = [...L.stand.children].map((e, i) => ({ e, q: M.things[i], hid: false }));
  const mask = g(L.defs, 'mask', { id: 'dk', maskUnits: 'userSpaceOnUse', x: -60, y: -60, width: 480, height: 340 });
  g(mask, 'rect', { x: -60, y: -60, width: 480, height: 340, fill: '#fff' });
  L.rooms = Object.fromEntries(Object.entries(ROOMS).map(([k, [x, y, w, h]]) => [k, g(mask, 'rect', { x, y, width: w, height: h, fill: '#000', opacity: 0 })]));
  L.glow = [0, 1, 2].map(() => g(mask, 'circle', { r: 50, fill: 'url(#lit)', opacity: 0.85 })); L.cut = g(mask, 'g');
  g(svg, 'rect', { x: -60, y: -60, width: 480, height: 340, fill: '#04060a', opacity: 0.8, mask: 'url(#dk)' });
  L.siren = g(svg, 'rect', { x: -60, y: -60, width: 480, height: 340, fill: '#ff2d4a', opacity: 0 }); L.fx = g(svg, 'g');
  alarm(0);
}
/** A cone of light on the floor (a torch, a camera): it also cuts the dark. */
function cone(from, len, half, col) {
  const id = `c${cones.length}`, gr = g(L.defs, 'radialGradient', { id, gradientUnits: 'userSpaceOnUse', r: len }, '<stop offset="0" stop-opacity=".62"/><stop offset="1" stop-opacity=".06"/>');
  const c = { from, len, half, col, a: 0, on: true, gr, p: g(L.cones, 'path', { fill: `url(#${id})` }), cut: g(L.cut, 'path', { fill: '#000', opacity: 0.6 }) }; cones.push(c); return c;
}
const alarm = (n) => { alertN = n; $('alert').innerHTML = `Alert ${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}`; };
const say = (text, cls = '') => { $('cap').textContent = text; $('cap').className = `cap ${cls}`; };
const does = (u, text) => { u.doing = text; drawWho(); };
const drawWho = () => { $('who').innerHTML = crew.map((c, i) => `<div>${c.face}<span><b>${c.handle}</b>${units[i]?.doing ?? ''}</span></div>`).join(''); };
const pin = (html, cls, x, y, tag = 'span') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; $('over').append(e); const t = { e, x, y }; tags.push(t); return t; };
const unpin = (t) => { t.e.remove(); tags = tags.filter((q) => q !== t); };
const frameOn = (x, y, h) => { camTo = { x, y, h }; };

/** The roll as a tag over whoever makes it: the die turns, lands, and the tag takes its colour. The numbers are the game's kind: stat + d20 against a target. */
async function roll(u, label, stat, against, ok = good) {
  const needs = clamp(against - stat, 2, 19), die = ok ? Math.min(20, needs + 5) : Math.max(1, needs - 4), t = pin('', 'tag', () => u.x, () => u.y - 31);
  for (let i = 0; i < 12; i++) { t.e.innerHTML = `${label} · needs ${needs}+<br><b>${1 + ((die * 7 + i * 13) % 20)}</b>`; await wait(0.07); }
  t.e.innerHTML = `${label} · needed ${needs}+<br><b>${die}</b> ${ok ? 'Made it' : 'Missed'}`; t.e.classList.add(ok ? 'good' : 'bad');
  wait(1.7).then(() => unpin(t), () => {}); return ok;
}
/** A ring that fills over someone at work. */
async function ring(u, secs) { const c = g(L.fx, 'circle', { r: 5, fill: '#0b0d11', 'fill-opacity': 0.7, stroke: '#3de8d8', 'stroke-width': 1.6, 'stroke-dasharray': '0 40', cx: u.x, cy: u.y - 31, transform: `rotate(-90 ${u.x} ${u.y - 31})` }), a = T; await until(() => { c.setAttribute('stroke-dasharray', `${Math.min(1, (T - a) / secs) * 31.4} 40`); return T - a >= secs; }); c.remove(); }
function choose(text, list) {
  $('ask').innerHTML = `<p>${text}</p>${list.map((o, i) => `<button data-i="${i}">${o.name}<small>${o.note}</small></button>`).join('')}`;
  return new Promise((ok, no) => { let got = null; const pins = list.map((o, i) => { const t = pin(o.pin, 'pin', () => o.at[0], () => o.at[1], 'button'); t.e.onclick = () => { got = i; }; return t; });
    $('ask').querySelectorAll('button').forEach((b) => { b.onclick = () => { got = Number(b.dataset.i); }; });
    until(() => got != null).then(() => { pins.forEach(unpin); $('ask').innerHTML = ''; ok(list[got].id); }, no); });
}

// ---- the run
async function story() {
  const [tech, sneak, muscle] = crew.map((c, i) => person(c, 166 - i * 5, 91 - i, null)), all = [tech, sneak, muscle], stat = (i, k) => crew[i].stats[k];
  units.forEach((u) => { u.doing = 'In the lift'; }); drawWho(); $('phase').textContent = 'Floor 16'; seen.server = 0;
  cam = { x: 168, y: 88, h: 88 }; frameOn(158, 98, 118); say('The lift opens on floor 16.');
  // The camera over the corridor, on the corner of the meeting room's glass
  const eye = g(L.fx, 'g', {}, '<path d="M133 92h6l3 3v4h-9z" fill="#c4cad3"/><circle cx="141" cy="97" r="1.5" fill="#ff4d63"/>'), spy = cone(() => [137, 113], 50, 0.3, '#ff6a7c');
  let sweep = () => { spy.a = 0.75 + 0.55 * Math.sin(T * 1.1); }; spy.move = () => sweep();
  await wait(1.6);
  all.forEach((u) => does(u, 'Waiting')); go(sneak, [[186, 96]]); go(muscle, [[200, 92]]); await go(tech, [[174, 101]]); look(tech, 130); look(sneak, 130); look(muscle, 130);
  say('A camera sweeps the way ahead.'); await wait(1);
  tech.mode = 'work'; does(tech, 'Looping the camera'); frameOn(156, 104, 100); await ring(tech, 1.6);
  if (await roll(tech, 'Hacking', stat(0, 'tech'), 19)) { spy.col = '#5fe0a5'; spy.dim = 0.4; sweep = () => {}; eye.querySelector('circle').setAttribute('fill', '#5fe0a5'); say('Lurker loops the camera.', 'good'); }
  else { spy.col = '#ff2d4a'; sweep = () => { spy.a += (Math.atan2(tech.y - 113, tech.x - 137) - spy.a) * 0.12; }; alarm(1); say('Caught on camera. Someone upstairs is watching now.', 'bad'); }
  await wait(1.7); spy.on = good;
  // The way on: a choice on the map
  await file(all, [[163, 114]], [[146, 118], [160, 116], [174, 113]]); all.forEach((u) => does(u, 'Waiting for you'));
  frameOn(92, 108, 150); seen.meeting = 0.75; say('The server room is ahead. There are plans on the table in the meeting room.');
  const way = await choose('Which way?', [{ id: 'on', name: 'Straight to the server room', note: 'The shorter way. The crew would pick this one.', pin: 'Server room', at: [50, 168] }, { id: 'room', name: 'Through the meeting room first', note: '+¥600 for the plans, but a patrol is due and the walls are glass.', pin: 'Plans +¥600', at: [92, 62] }]);
  // The patrol: an officer from the stairs, with a torch
  const officer = person(null, 27, 98, 'corp'); officer.m.style.opacity = 0; let turn = 0;
  const torch = cone(() => [officer.x + officer.face * 5, officer.y - 2], 62, 0.27, '#ffe9b0'); torch.on = false; torch.move = () => { torch.a = (officer.face > 0 ? 0 : Math.PI) + 0.16 * Math.sin(T * 1.8) + turn; };
  const enter = () => { officer.m.style.opacity = 1; torch.on = true; officer.mode = 'torch'; };
  if (way === 'room') {
    seen.meeting = 1; frameOn(92, 92, 124); all.forEach((u) => does(u, 'In the meeting room'));
    await file(all, [[108, 120], [104, 131], [71, 129], [71, 100]], [[66, 80], [106, 92], [118, 92]], 42);
    look(tech, 90); tech.mode = 'grab'; does(tech, 'Taking the plans'); say('Lurker copies the plans off the table.'); await ring(tech, 1.3); pinFor('+¥600', tech); 
    enter(); say('A security officer on patrol, coming this way.'); sneak.mode = muscle.mode = 'hide'; does(muscle, 'Hiding'); does(sneak, 'Hiding'); go(tech, [[72, 92], [94, 93]], 60).then(() => { tech.mode = 'hide'; }, () => {}); does(tech, 'Hiding');
    go(officer, [[27, 131], [70, 131]], 24); frameOn(84, 100, 116); await until(() => officer.x > 62);
  } else {
    enter(); all.forEach((u) => does(u, 'Hiding')); say('A security officer on patrol, coming this way.'); go(officer, [[27, 131], [100, 131], [112, 118], [146, 116]], 25);
    frameOn(110, 130, 140); await Promise.all([[tech, [163, 150], [150, 181]], [sneak, [166, 150], [164, 168]], [muscle, [170, 150], [130, 181]]].map(async ([u, a, b]) => { await go(u, [a, ...(b[1] > 175 ? [[164, 181]] : []), b], 62); u.mode = 'hide'; look(u, 100); }));
    frameOn(136, 138, 112); await until(() => officer.x > 116);
  }
  if (await roll(sneak, 'Stealth', stat(1, 'stealth'), 17)) {
    say('Outlet keeps them down until the torch passes.', 'good'); frameOn(130, 122, 130);
    await go(officer, way === 'room' ? [[100, 131], [112, 118], [200, 112], [262, 112]] : [[200, 112], [262, 112]], 30); torch.on = false; officer.m.style.opacity = 0;
  } else {
    officer.path = []; const at = sneak; turn = Math.atan2(at.y - officer.y, Math.abs(at.x - officer.x) + 0.01) * (at.x >= officer.x ? 1 : -1); look(officer, at.x); alarm(2); frameOn((officer.x + sneak.x) / 2, (officer.y + sneak.y) / 2, 84);
    const bang = pin('Spotted!', 'tag bad', () => officer.x, () => officer.y - 30); say('The torch finds Outlet.', 'bad'); await wait(1.2); unpin(bang);
    does(muscle, 'Going for the officer'); const side = way === 'room' ? 1 : -1;
    await go(muscle, way === 'room' ? [[72, 100], [71, 124], [officer.x + 11, officer.y + 1]] : [[108, 181], [109, 135], [officer.x - 11, officer.y + 1]], 88); look(muscle, officer.x);
    if (await roll(muscle, 'Close combat', stat(2, 'closeCombat'), 16, true)) { muscle.f.act([[0, { ...ARMS, armN: 20, armNe: 110, rr: -8 }], [0.16, { ...ARMS, armN: 92, armNe: 6, rr: 26 }, 1200]], 0.3); await wait(0.2); officer.mode = 'down'; officer.face = side; torch.on = false; g(L.fx, 'circle', { cx: officer.x, cy: officer.y - 14, r: 5, fill: '#fff', opacity: 0.8, class: 'pop' }); wait(0.12).then(() => L.fx.querySelector('.pop')?.remove(), () => {}); say('Raven gets there first. No radio call goes out.', 'good'); await wait(1.5); }
  }
  // The server room
  $('phase').textContent = 'Server room'; seen.server = 1; all.forEach((u) => does(u, 'Moving up')); frameOn(66, 142, 138);
  const near = way === 'room' ? [[71, 108], [71, 128], [38, 131], [36, 148]] : [[108, 178], [109, 131], [38, 131], [36, 148]];
  await file(all, near, [[54, 194], [50, 158], [36, 122]], 44); look(tech, 20); look(sneak, 20); look(muscle, 100);
  tech.mode = 'work'; does(tech, 'Copying the payroll'); does(sneak, 'Covering Lurker'); does(muscle, 'Watching the corridor'); frameOn(50, 164, 100); say('Lurker starts on the server. Raven watches the corridor.'); await ring(tech, 2.4);
  if (await roll(tech, 'Hacking', stat(0, 'tech'), 20)) {
    say('Lurker has the payroll. Time to go.', 'good'); await wait(1.4); $('phase').textContent = 'The way out'; frameOn(110, 116, 150); all.forEach((u) => does(u, 'Leaving'));
    muscle.mode = 'sneak'; await file([muscle, sneak, tech], [[38, 131], [104, 131], [112, 118], [161, 112]], [[156, 90], [163, 90], [170, 91]], 58); all.forEach((u) => does(u, 'In the lift'));
    frameOn(162, 92, 96); say(way === 'room' ? 'Clean away, with the payroll and the plans.' : 'Clean away, and nobody knows they were here.', 'good');
  } else {
    alarm(3); siren = 1; seen.meeting = 1; $('phase').textContent = 'Alarm'; say('The server locks up and the alarm goes.', 'bad'); await wait(1.3);
    const a = person(null, 27, 100, 'corp'), b = person(null, 196, 112, 'secforce'); all.forEach((u) => { u.mode = 'cover'; does(u, 'In cover'); }); frameOn(74, 140, 158);
    go(tech, [[46, 172]], 70); go(sneak, [[78, 192]], 70); go(muscle, [[54, 146], [82, 148]], 80); a.mode = b.mode = 'gun'; await Promise.all([go(a, [[27, 122]], 50), go(b, [[126, 118], [118, 122]], 70)]); a.mode = b.mode = 'cover';
    look(a, 60); look(b, 60); look(tech, 27); look(sneak, 118); look(muscle, 118); say('The fight starts here, on the same floor, with everyone where they stood.', 'bad');
  }
}
const pinFor = (text, u) => { const t = pin(text, 'tag good', () => u.x, () => u.y - 30); wait(1.6).then(() => unpin(t), () => {}); };

// ---- the frame loop
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0) * (paused ? 0 : speed); last = now; T += dt;
  for (const u of units) {
    let left = u.v * dt; const moving = u.path.length > 0;
    while (left > 0 && u.path.length) { const [x, y] = u.path[0], dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.6) u.face = Math.sign(dx); if (d <= left) { u.x = x; u.y = y; u.path.shift(); left -= d; } else { u.x += (dx / d) * left; u.y += (dy / d) * left; left = 0; } }
    u.f.run = moving ? clamp(u.v / 62, 0.45, 1.15) : 0; u.f.pose(posed(u, moving), 420); u.f.update(dt, T, calm);
    u.m.setAttribute('transform', `translate(${u.x.toFixed(2)} ${u.y.toFixed(2)})`); u.body.setAttribute('transform', `scale(${u.face * S} ${S})`); u.body.setAttribute('class', `b${u.face < 0 ? ' is-left' : ''}${u.mode === 'down' ? ' is-shut' : ''}`); u.ring.setAttribute('opacity', u.mode === 'down' ? 0 : 0.8);
  }
  // Depth: each person goes in front of the first thing whose near edge is above their feet. Moved only when their place changes.
  for (const u of [...units].sort((a, b) => a.y - b.y)) { let next = null; for (const t of L.things) if (t.q.base > u.y) { next = t.e; break; } if (u.next !== next || u.rank !== units.filter((o) => o.y < u.y).length) { u.next = next; u.rank = units.filter((o) => o.y < u.y).length; L.stand.insertBefore(u.m, next); } }
  for (const t of L.things) if (t.q.fades) { const hid = units.some((u) => u.m.style.opacity !== '0' && u.y < t.q.base && u.y - 9 > t.q.top && u.x + 5 > t.q.x && u.x - 5 < t.q.x + t.q.w); if (hid !== t.hid) { t.hid = hid; t.e.style.cssText = `transition:opacity .25s;opacity:${hid ? 0.38 : 1}`; } }
  for (const k in ROOMS) { const e = L.rooms[k], v = Number(e.getAttribute('opacity')); if (Math.abs(v - seen[k]) > 0.01) e.setAttribute('opacity', (v + (seen[k] - v) * Math.min(1, dt * 3)).toFixed(3)); }
  L.glow.forEach((c, i) => { const u = units[i]; if (u) { c.setAttribute('cx', u.x); c.setAttribute('cy', u.y - 8); } });
  for (const c of cones) { c.move?.(); const [x, y] = c.from(), pt = (a) => `${(x + Math.cos(a) * c.len).toFixed(1)} ${(y + Math.sin(a) * c.len * 0.8).toFixed(1)}`, d = c.on ? `M${x} ${y}L${pt(c.a - c.half)}Q${(x + Math.cos(c.a) * c.len * 1.1).toFixed(1)} ${(y + Math.sin(c.a) * c.len * 0.88).toFixed(1)} ${pt(c.a + c.half)}Z` : 'M0 0'; c.p.setAttribute('d', d); c.cut.setAttribute('d', d); c.p.setAttribute('opacity', c.dim ?? 1); c.gr.setAttribute('cx', x); c.gr.setAttribute('cy', y); for (const s of c.gr.children) s.setAttribute('stop-color', c.col); }
  L.siren.setAttribute('opacity', siren ? (calm ? 0.08 : 0.07 + 0.06 * Math.sin(T * 5)) : 0);
  // The camera
  const k = calm ? 1 : 1 - Math.exp(-dt * 2.2); for (const q of ['x', 'y', 'h']) cam[q] += (camTo[q] - cam[q]) * k;
  const ar = W / H; let h = cam.h, w = h * ar; if (ar < 1) { w = Math.max(w, h * 0.92); h = w / ar; } else { h *= 1.2; w = h * ar; } const x = w > 360 ? 180 - w / 2 : clamp(cam.x - w / 2, 0, 360 - w), y = h > 226 ? 111 - h / 2 : clamp(cam.y - h / 2, -2, 224 - h);
  svg.setAttribute('viewBox', `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
  for (const t of tags) { const half = t.e.offsetWidth / 2 + 6, px = ((typeof t.x === 'function' ? t.x() : t.x) - x) / w * W, py = ((typeof t.y === 'function' ? t.y() : t.y) - y) / h * H; t.e.style.left = `${clamp(px, half, W - half)}px`; t.e.style.top = `${clamp(py, t.e.className === 'pin' ? 70 : 104, H - 104)}px`; }
  for (const q of [...waits]) if (q.run !== run) { waits.splice(waits.indexOf(q), 1); q.no(new Stop()); } else if (q.test()) { waits.splice(waits.indexOf(q), 1); q.ok(); }
  requestAnimationFrame(frame);
}
function start() { run++; paused = false; $('pause').textContent = 'Pause'; build(); cam = { x: 168, y: 88, h: 88 }; camTo = { ...cam }; story().catch((e) => { if (!(e instanceof Stop)) throw e; }); }
const rolls = (v) => { good = v; $('good').setAttribute('aria-pressed', v); $('bad').setAttribute('aria-pressed', !v); start(); if (innerWidth < 821) box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
$('good').onclick = () => rolls(true); $('bad').onclick = () => rolls(false); $('again').onclick = start;
$('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Play' : 'Pause'; };
$('fast').onclick = () => { speed = speed === 1 ? 2 : 1; $('fast').setAttribute('aria-pressed', speed === 2); };
const size = new ResizeObserver(() => { W = box.clientWidth || 1; H = box.clientHeight || 1; }); size.observe(box); W = box.clientWidth; H = box.clientHeight;
start(); requestAnimationFrame(frame);
}
