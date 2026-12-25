// The moving street: one world clock, runners on the rooftop duel's rig (ui/roofrig.js), and a script for each day of a journey.
const $ = (i) => document.getElementById(i); const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('stage'), figs = $('figs'), fx = $('fx');
class Walker extends RoofFighter { get y() { return this.z * 46; } get s() { return 0.94 + this.z * 0.1; } }
const LIE = { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 };
const box = () => { const sh = document.createElement('div'), el = document.createElement('div'); sh.className = 'sh'; el.className = 'fig'; figs.append(sh, el); return { sh, el }; };
const DRONE = '<svg class="dr" viewBox="0 0 80 50"><path d="M6 10h22M52 10h22" stroke="#bfe9ee" stroke-width="4" stroke-linecap="round"/><path d="M17 10v10M63 10v10" stroke="#33434e" stroke-width="5"/><path d="M12 19h56l-8 17H20z" fill="#33434e"/><path d="M12 19h56l-2 5H14z" fill="#64808c"/><circle cx="26" cy="29" r="5" fill="#ff3d5f"/><path d="M8 36h20" stroke="#1d272e" stroke-width="5"/></svg>';
let K = 0.72, W = 540, BASE = 0; // the scene's scale, its width in its own units, and where the far edge of the pavement is
function fit() { const h = stage.clientHeight, w = stage.clientWidth; K = h > 260 ? 0.57 : 0.5; W = w / K; BASE = (h - (h > 260 ? 54 : 46)) / K; figs.style.transform = `scale(${K}) translate(0,${BASE}px)`; }
new ResizeObserver(fit).observe(stage); fit();

const crew = DATA.crew.map((c, i) => { const b = box(); const f = new Walker(b.el, c.svg, c.held, c.art); f.reset(60, [0.5, 0.05, 0.95][i], 1); f.phase = i * 1.9; return Object.assign(f, b, { home: 0, i }); });
crew.forEach((f, i) => { f.slot = [238, 158, 78][i]; f.x = f.slot - 330; });
let foes = [], npc = null, bits = [], timers = [], run = 0, runTo = 1, travel = 0, clock = 0, last = 0, speed = 1, paused = false;
let place = 'docks', day = 0, waiting = false, fightDone = null, gen = 0;

const after = (s, fn) => timers.push({ t: clock + s, fn, g: gen });
const clearScene = () => { gen++; timers = []; bits = []; waiting = false; fightDone = null; for (const o of [...foes, npc]) if (o) { o.el.remove(); o.sh.remove(); } foes = []; npc = null; for (const f of crew) { f.base = null; f.clip = null; f.face = 1; } $('say').classList.remove('on'); };
function say(t, c) { const e = $('say'); e.textContent = t; e.style.color = c; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
const hurtOf = (d, i) => DATA.runs[place].days[d]?.hurt[i] ?? 'healthy';
function people(d) {
  $('crew').innerHTML = DATA.crew.map((c, i) => { const h = hurtOf(d, i), word = { healthy: 'Fit', light: 'Light wound', serious: 'Badly hurt', critical: 'Badly hurt' }[h]; return `<div class="${h === 'healthy' ? '' : 'hurt'}"><span class="face">${c.face}</span><span>${esc(c.handle)}<small>${word}</small></span></div>`; }).join('');
  crew.forEach((f, i) => { f.limp = { healthy: 0, light: 0.45 }[hurtOf(d, i)] ?? 1; });
}
const haul = (d) => { const x = DATA.runs[place].days[d]; $('hhaul').textContent = x && (x.haul || x.gear) ? `Carrying ¥${x.haul.toLocaleString('en')}${x.gear ? ` and ${x.gear} gear` : ''}` : 'Carrying nothing yet'; };
function log(n, l, fresh = true) { const p = document.createElement('p'); p.className = `${l.mark} ${l.word === 'Fight won' ? 'won' : ''} ${fresh ? 'new' : ''}`; p.innerHTML = `<b>Day ${n} · ${esc(l.word)}</b>${esc(l.text)}`; $('low').prepend(p); }
function strip() {
  $('days').innerHTML = DATA.runs[place].days.map((d, i) => `<button data-day="${i}" class="${d.foes ? 'f' : ''} ${d.last ? 'b' : ''} ${i < day ? 'past' : ''}" ${i === day ? 'aria-current="step"' : ''} aria-label="Day ${d.n}${d.foes ? `, a fight with ${d.foes} enemies` : ''}"><i>${d.foes ?? ''}</i></button>`).join('');
}
function go(to) {
  place = to; for (const k of ['far', 'mid', 'floor', 'front']) stage.querySelector(`.${k}`).style.backgroundImage = `url("${DATA[k][to]}")`;
  $('where').textContent = DATA.names[to]; document.querySelectorAll('#pick button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.to === to));
}
/** Start day d: the log up to it is already written, then the day plays. */
function start(d) {
  clearScene(); day = d; $('ask').hidden = true; $('low').hidden = false; $('low').innerHTML = '';
  const days = DATA.runs[place].days; for (let i = 0; i < d; i++) for (const l of days[i].lines) log(days[i].n, l, false);
  strip(); people(d - 1); haul(d - 1); $('hday').textContent = `Day ${days[d].n} of ${days.length}`; runTo = 1;
  const x = days[d];
  if (x.foes) return after(d ? 1.6 : 2.4, () => meet(x));
  const end = d === days.length - 1;
  after(1.4, () => {
    const kind = end ? 'home' : x.lines[0].mark;
    if (kind === 'lead') { npc = Object.assign(new Walker(...(() => { const b = box(); npc = b; return [b.el]; })(), DATA.npc, 'fists'), npc); npc.reset(W + 60, -0.25, -1); npc.home = null; npc.npc = true; npc.pose({ armN: 8, armNe: 14, armF: -4, armFe: 12, legN: 4, legNk: 4, legF: -6, legFk: 4, rr: 0 }); }
  });
  after(!d ? 0.5 : x.lines[0].mark === 'lead' && !end ? 1.4 + (W + 60 - 330) / 290 : 2, () => {
    for (const l of x.lines) log(x.n, l); people(d); haul(d);
    if (end) { say(`${DATA.runs[place].prize} is yours`, '#3de8d8'); for (const t of DATA.runs[place].end) { const p = document.createElement('p'); p.textContent = t; $('low').prepend(p); } return after(7, () => start(0)); }
    if (x.lines[0].mark !== 'quiet' && d) { runTo = 0; after(2.6, () => { runTo = 1; }); }
    if (/fewer/.test(x.lines[0].text)) say('One enemy fewer next', '#3de8d8'); else if (/one more/.test(x.lines[0].text)) say('One more enemy next', '#ff8a4a'); else if (d) say(x.lines[0].word, '#e9ecf1');
    after(5.6, () => start(d + 1));
  });
}
function addFoe(k, n, boss) {
  const x = DATA.runs[place].days[day], drone = x.force === 'drones' && !boss, b = box(); let f;
  if (drone) { b.el.innerHTML = DRONE; f = { drone, face: -1, z: [0.2, 0.8, 0.5][n % 3], x: W + 90, hy: 0, limp: 0, get y() { return this.z * 46; }, get s() { return 1; }, update() {}, place() { this.el.style.transform = `translate(${this.x}px,${this.y - 10 + (this.out ? this.hy : Math.sin(clock * 3 + n) * 6)}px) rotate(${this.out ? 24 : 0}deg)`; }, act() {} }; } else { const c = DATA.foes[k % DATA.foes.length]; f = new Walker(b.el, c.svg, c.held, c.art); f.reset(W + 90 + n * 30, [0.15, 0.85, 0.5][n % 3], -1); }
  Object.assign(f, b, { slot: W - 46 - (n % 3) * 74, foe: true, boss, hp: boss ? 3 : 1 }); if (boss && !drone) { const s = f.s; Object.defineProperty(f, 's', { get: () => s * 1.25 }); }
  foes.push(f); return f;
}
function meet(x) {
  runTo = 0; log(x.n, x.lines[0]); const boss = x.last && x.waves.flat().some((k) => ['redPole', 'whiteFan', 'juggernaut'].includes(k));
  const n = Math.min(3, x.foes); for (let i = 0; i < n; i++) addFoe(i + day, i, false);
  let more = x.foes - n;
  after(1.1, () => {
    waiting = true; $('low').hidden = true; const a = $('ask'); a.hidden = false; const c = DATA.runs[place].days[day - 1];
    const carry = c?.haul ? `¥${c.haul.toLocaleString('en')}` : '', k = DATA.runs[place].days.filter((q) => q.foes && q.n <= x.n).length;
    a.innerHTML = `<h2>Fight ${k} of 5: 3 against ${x.foes}</h2><p>${esc(x.lines[0].text)}</p><div class="go"><button data-go="1">Watch the fight</button><button data-go="1">Let them fight it</button><button data-go="0">Come home${carry ? ` with the ${carry}` : ''}</button></div>`;
    fightDone = (yes) => { waiting = false; fightDone = null; a.hidden = true; $('low').hidden = false; if (!yes) return leave(); fight(); };
  });
  const fight = () => {
    for (const f of [...crew, ...foes]) aim(f);
    const turn = (i) => {
      const up = foes.filter((f) => !f.out);
      if (!up.length && !more) return win();
      if (i % 3 !== 2 || !up.length) { const s = crew.filter((c) => c.limp < 1)[i % 2 ? 0 : i % 4 ? 1 : 2] ?? crew[0]; const t = up[0]; if (t && shoot(s, t) && --t.hp <= 0) { drop(t); if (more) { more--; const b = boss && !more; after(0.5, () => aim(addFoe(foes.length + day, foes.length, b))); } } } else shoot(up[i % up.length], crew[i % 3], true);
      after(0.42, () => turn(i + 1));
    };
    after(0.4, () => turn(0));
  };
  const win = () => { for (const f of crew) f.base = null; const prev = DATA.runs[place].days[day - 1]?.haul ?? 0; const got = x.haul - prev; people(day); haul(day); log(x.n, x.lines.at(-1)); say(got > 0 ? `Fight won · +¥${got}` : 'Fight won', '#3de8d8'); after(1.6, () => { runTo = 1; }); after(5, () => start(day + 1)); };
  const leave = () => { for (const f of crew) { f.face = -1; } say('They turn for home', '#f2d541'); runTo = -1; for (const f of foes) f.stay = true; after(4.5, () => start(0)); };
}
const aim = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 5, legN: 34, legNk: 30, legF: -30, legFk: 12, head: 2 }, 300); };
const muzzle = (f) => (f.drone ? [f.x - 34, f.y - 100] : f.at(f.muz));
function shoot(a, b, miss) { const p = muzzle(a), q = [b.x + (miss ? -70 : 0), b.y - (b.drone ? 105 : miss ? 128 : 78)]; bits.push({ p, q, t: clock }); a.act([[0, { gx: a.hold ? a.hold.aim[0] - 8 : 0, ga: a.hold ? a.hold.aim[2] - 12 : 0, rr: 0 }, 1400]], 0.08); if (!miss) b.act?.([[0, { rr: -14, head: -12 }, 1200]], 0.12); return true; }
function drop(f) { f.out = true; if (f.drone) return; f.clip = null; f.pose(LIE, 120); f.el.classList.add('is-shut'); }

function tick(ms) {
  requestAnimationFrame(tick); const real = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; if (paused) return;
  step(real * speed);
}
function step(dt) {
  clock += dt; for (const t of timers.filter((x) => x.t <= clock)) { timers.splice(timers.indexOf(t), 1); if (t.g === gen) t.fn(); }
  run += (runTo - run) * Math.min(1, dt * 5); if (Math.abs(run - runTo) < 0.01) run = runTo;
  const slow = 1 - 0.3 * Math.max(...crew.map((f) => f.limp)), v = 290 * run * slow; travel += v * dt;
  if (still) travel = day * 700;
  const lay = (k, rate, tile) => { const px = ((travel * K * rate) % tile + tile) % tile; stage.querySelector(`.${k}`).style.transform = `translate3d(${(-px).toFixed(1)}px,0,0)`; };
  const big = stage.clientHeight > 260; lay('far', 0.1, 1320 / 660 * (big ? 236 : 190)); lay('mid', 0.62, 4 * (big ? 150 : 126)); lay('floor', 1, 5 * (big ? 80 : 68)); lay('front', 1.7, 5.5 * 120);
  for (const f of crew) { f.x += (f.slot + Math.sin(clock * 0.7 + f.i * 2) * 7 * Math.abs(run) - f.x) * Math.min(1, dt * 2.2); f.run = still ? 0 : Math.min(1, Math.abs(run)) * 0.62 * slow; }
  for (const f of foes) { if (f.out) { f.x -= v * dt; if (f.drone) f.hy = Math.min(104, f.hy + 320 * dt); } else if (f.stay) f.x -= v * dt; else { const d = f.slot - f.x; f.x += Math.sign(d) * Math.min(Math.abs(d), 230 * dt); f.run = Math.abs(d) > 3 ? 0.55 : 0; } }
  if (npc) npc.x -= v * dt;
  for (const f of [...crew, ...foes, npc]) if (f) {
    if (!f.drone) f.update(Math.max(dt, 0.001), clock); f.place(); const o = f.drone ? 0.5 : 1; f.sh.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scale(${o * (f.out && !f.drone ? 1.5 : 1)})`; f.el.style.zIndex = f.out ? 1 : 2 + Math.round(f.z * 10);
  }
  bits = bits.filter((b) => clock - b.t < 0.13); const P = ([x, y]) => `${(x * K).toFixed(1)} ${((y + BASE) * K).toFixed(1)}`;
  fx.innerHTML = bits.map((b) => `<path d="M${P(b.p)}L${P(b.q)}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${b.p[0] * K}" cy="${(b.p[1] + BASE) * K}" r="8" fill="#ffcf5a"/><circle cx="${b.p[0] * K}" cy="${(b.p[1] + BASE) * K}" r="4" fill="#fff"/>`).join('');
}
$('pick').innerHTML = Object.entries(DATA.names).map(([k, n]) => `<button data-to="${k}">${esc(n)}</button>`).join('');
$('pick').onclick = (e) => { const b = e.target.closest('button'); if (b) { go(b.dataset.to); start(day); } };
$('days').onclick = (e) => { const b = e.target.closest('button'); if (b) start(+b.dataset.day); };
$('ask').onclick = (e) => { const b = e.target.closest('button'); if (b && fightDone) fightDone(b.dataset.go === '1'); };
$('play').onclick = () => { paused = !paused; $('play').textContent = paused ? 'Play' : 'Pause'; $('play').setAttribute('aria-pressed', paused); };
$('fast').onclick = () => { speed = speed === 1 ? 2 : 1; $('fast').setAttribute('aria-pressed', speed === 2); };
$('again').onclick = () => start(0);
go('docks'); start(0); requestAnimationFrame(tick);
