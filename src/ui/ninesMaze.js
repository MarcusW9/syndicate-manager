// A journey's stage while it is in the Nines (2026-12-29; the owner's pick of the mockups, "The run through the Nines"; drafts/PLAN-the-nines.md
// step 2). The block is cut open from the side, three floors and a roof, and the runners cross it: today's stretch, then they stand where it
// stops. core/ninesMaze.js decides the way and the rooms, and this only draws them. A small fight plays where the day stops (ui/journeyFight.js);
// before the big one they stand in the yard and wait for the word; once it is won they leave over the roofs.
//
// The pictures are flat planes set in depth, moved by one camera and never repainted (`.pl`; ui/ninesPics.js brings them in the first time).
// ui/journey.js has the page round it and the one running scene.
//
// Sizes: a bay is BAY wide and a storey ST high; a person is about 150. x goes along, y is up when it is less, z comes towards the eye.

import { BAYS, MAZE_PLACES } from '../data/ninesMaze.js';
import { BAY as W, mazeOf, spotOn, placeAt } from '../core/ninesMaze.js';
import { helpersFor, moodWord, neighbour as local, shopTalk } from '../core/ninesMood.js';
import { nextFight } from '../core/expeditions.js';
import { markDays } from '../core/advlog.js';
import { hash, hashRng } from '../core/rng.js';
import { RoofFighter } from './roofrig.js';
import { armed, calm, foeParts, person, rigged, CASUAL } from './streetStage.js';
import { LYING, PUNCH, SOUND, playRounds } from './journeyFight.js';
import { playSound } from './sound.js';
import { state } from './view.js';

const H = 290, ST = 350, DEEP = 170, ROOM = 230, WELL = 600, SLOPE = Math.atan2(ST, W) * 180 / Math.PI, LONG = Math.round(Math.hypot(W, ST));
const at = (x, y, z, r = '') => `translate3d(${x}px,${y}px,${z}px) ${r}`, FLAT = 'rotateX(90deg)', SIDE = 'rotateY(-90deg)';
const NO = Object.fromEntries(BAYS.map((b, i) => [b.id, i]));
const SHUT = { against: 0.75, stranger: 0.16, side: 0 }; // how many shops have their shutters down, by how the Nines feels
const TALK_S = 2.6, TALK_GAP = 0.4; // how long a line said in passing stays up, and the quiet after it
const PACE = 290, FOLK = 25; // how fast they run, and how many neighbours are drawn (`who<n>l`, `who<n>r`)

let pics = null; // the pictures, asked for once
const load = () => (pics ??= import('./ninesPics.js').catch(() => { pics = null; }));
const ran = new Set(); // the days whose stretch has been watched this session ('trip|day')

class Runner extends RoofFighter { get s() { return this.big ?? 1; } place() { this.el.style.transform = `translate(120px,215px) scale(${this.face * this.s},${this.s})`; } }

/**
 * The scene, as ui/journey.js keeps one: { key, id, box, page, run, stop }. e: the journey; show: the small fight to play, or null; again: it was
 * asked for, so its day's stretch is run again too; over(fight): called once when that fight is over.
 */
export function playMaze(e, { show, again, key, over, gone }) {
  const today = Math.max(0, state.day - e.startDay), still = calm(), waiting = e.waiting ? nextFight(e) : null;
  const home = !nextFight(e) && !show, M = mazeOf(state.seed, e, home ? e.days : Math.min(today, e.fights.at(-1).day), { out: home });
  const stop = show ? M.stops[Math.min(show.day, M.stops.length - 1)] : M.stops.at(-1), seen = `${e.id}|${stop.day}`;
  const feels = moodWord(state);
  const roll = (...k) => hashRng('nines-look', state.seed, e.id, ...k)();

  const box = document.createElement('div'); box.className = 'jny__stage nz'; box.setAttribute('role', 'group');
  box.innerHTML = `<div class="nz__sky nz-sky"></div><div class="nz__world" aria-hidden="true"></div><svg class="jny__fx" aria-hidden="true"></svg><div class="jny__say" aria-hidden="true"></div><span class="nz__talk is-${feels}" hidden></span><span class="nz__where"></span><button class="btn jny__skip nz__skip" hidden>Skip</button><button class="btn nz__far" aria-pressed="false">Zoom out</button>`;
  const $ = (q) => box.querySelector(q), world = $('.nz__world'), sky = $('.nz__sky'), fx = $('.jny__fx'), word = $('.jny__say'), where = $('.nz__where'), bubble = $('.nz__talk'), skip = $('.nz__skip'), far = $('.nz__far');

  // ---- the block
  const units = [], slabs = [];
  const plane = (pic, w, h) => { const el = document.createElement('i'); el.className = `pl ${pic[0] === '#' ? '' : `nz-${pic}`}`; el.style.cssText = `width:${w}px;height:${h}px;${pic[0] === '#' ? `background:${pic}` : ''}`; world.append(el); return el; };
  const unit = (col, s, wide = 1) => { const u = { x: col * W, w: wide * W, s, p: [], rank: -1, show: null }; units.push(u); return u; };
  const add = (u, pic, w, h, tf, o = {}) => { const el = plane(pic, w, h); if (o.size) el.style.backgroundSize = o.size; u.p.push({ el, tf, side: o.side }); };
  const front = (x, w, y, pic, h, tf, z = 200000, wide = w) => { const el = plane(pic, wide, h); el.style.zIndex = z; slabs.push({ el, x, w, y, tf, near: z === 300000, show: null }); };
  const inWell = (c) => c === M.yard || c === M.yard + 1, neighbour = (...k) => Math.floor(roll(...k) * FOLK);
  const stairsAt = (c, s) => { const w = M.way[c]; return w && (w.t === 'up' || w.t === 'down') && (s === Math.min(w.s, w.to) || s === Math.max(w.s, w.to)); };
  /** No floor over this one: a stair, the lift's shaft, the light well or the gap between two roofs. */
  const open = (c, s) => { const w = M.way[c]; return w?.t === 'gap' || (w && (w.t === 'up' || w.t === 'down') && Math.min(w.s, w.to) === s) || (w?.t === 'lift' && s >= w.s) || (inWell(c) && s > 0); };
  function kindAt(c, s) {
    const w = M.way[c];
    if (w?.t === 'gap') return 'gap';
    if (stairsAt(c, s)) return 'stair';
    if (w?.t === 'lift' && s >= w.s) return 'shaft';
    if (inWell(c) && s) return 'well';
    if (s === 0 && c < 2) return `lane${c}`;
    if (M.dead.some(([col, f]) => col === c && f === s)) return 'gate';
    if (M.crossings.some(([col, f]) => col === c && f === s)) return 'cross';
    return M.rooms[s][c];
  }
  function bay(c, s) {
    const k = kindAt(c, s);
    if (k === 'well') {
      if (c !== M.yard) return;
      const u = unit(c, s, 2); add(u, `wback${s - 1}`, 2 * W, ST, at(0, -ST, -WELL));
      for (const q of [0, 2 * W]) add(u, `wside${s - 1}`, WELL, ST, at(q, -ST, -WELL, SIDE));
      if (s === 1) { add(u, 'wfloor', 2 * W, WELL, at(0, 0, -WELL, FLAT)); add(u, 'who14r', 200, 220, at(150, -215, -400)); add(u, 'shrine', 360, 300, at(260, -300, -360)); add(u, 'who8r', 200, 220, at(170, -215, -270)); add(u, 'who12l', 200, 220, at(560, -215, -300)); add(u, 'net', 2 * W, 60, at(0, -ST - 20, -300)); }
      else for (const [q, z] of [[-60, -480], [-190, -330], [-300, -200]]) add(u, 'wash', 2 * W, 80, at(0, q, z));
      return;
    }
    const u = unit(c, s);
    if ((k === 'stair' || k === 'shaft') && open(c, s)) for (const q of [0, W]) add(u, '#17151c', DEEP, 60, at(q, -ST, -DEEP, SIDE));
    if (k === 'stair') { add(u, 'stairwall', W, ST, at(0, -ST, -DEEP)); if (!open(c, s)) add(u, 'ceil0', W + 1, DEEP, at(0, -H, -DEEP, FLAT)); return; }
    if (k === 'shaft') { add(u, 'shaft', W, ST, at(0, -ST, -DEEP)); return; }
    if (k === 'gap') {
      add(u, `wback${s}`, W, ST, at(0, -ST, -420), { size: '200% 100%' }); for (const q of [0, W]) add(u, `wside${s}`, 420, ST, at(q, -ST, -420, SIDE));
      add(u, 'lfloor', W, 420, at(0, 0, -420, FLAT)); if (s) add(u, 'wash', W, 60, at(0, -250, -300), { size: '200% 100%' }); return;
    }
    if (k === 'gate') { add(u, 'lane1', W, H, at(0, -H, -DEEP)); add(u, 'floor8', W + 1, DEEP, at(0, 0, -DEEP, FLAT)); add(u, 'ceil5', W + 1, DEEP, at(0, -H, -DEEP, FLAT)); add(u, '#07070a', W - 290, H, at(290, -H, -DEEP + 2)); add(u, 'blocked', DEEP, H, at(290, -H, 0, 'rotateY(90deg)')); return; }
    if (k === 'lane0' || k === 'lane1') { add(u, k, W, H, at(0, -H, -130)); add(u, 'lfloor', W + 1, 130, at(0, 0, -130, FLAT)); add(u, 'ceil5', W + 1, 130, at(0, -H, -130, FLAT)); if (k === 'lane1') add(u, 'who9l', 200, 220, at(110, -215, -118)); return; }
    const i = NO[k], b = BAYS[i];
    if (!b.solid) {
      add(u, `back${i}`, W, H, at(0, -H, -DEEP - ROOM)); add(u, `rfloor${i}`, W, ROOM, at(0, 0, -DEEP - ROOM, FLAT)); add(u, '#17151c', W, ROOM, at(0, -H, -DEEP - ROOM, FLAT)); for (const q of [0, W]) add(u, `side${i}`, ROOM, H, at(q, -H, -DEEP - ROOM, SIDE));
      (b.who ?? []).forEach(([x, dir], n) => add(u, `who${neighbour(c, s, n)}${dir > 0 ? 'r' : 'l'}`, 200, 220, at(x - 100, -216, -DEEP - 128)));
      add(u, `set${i}`, W, H, at(0, -H, -DEEP - 95)); for (const q of [62, 378]) add(u, '#26222c', 26, 218, at(q, -218, -DEEP - 26, SIDE));
    }
    add(u, `facade${i}`, W, H, at(0, -H, -DEEP)); if (!b.solid && roll(c, s, 'shut') < SHUT[feels]) add(u, 'shutter', 316, 218, at(62, -218, -DEEP + 1));
    add(u, `floor${i}`, W + 1, DEEP, at(0, 0, -DEEP, FLAT)); add(u, `ceil${i}`, W + 1, DEEP, at(0, -H, -DEEP, FLAT));
    if (b.solid && roll(c, s, 'by') < 0.6) add(u, `who${neighbour(c, s, 'by')}${c % 2 ? 'l' : 'r'}`, 200, 220, at(30, -215, -150));
    for (const d of [-1, 1]) add(u, `sign${i}`, 66, b.sign, at(0, -H + 34, d < 0 ? -DEEP : -DEEP + 66, `rotateY(${d * 90}deg)`), { side: d });
  }
  /** Whoever could speak up in a bay: { x, z, room }, or null: a shop that is open (or shut on purpose), or somebody standing in the hall. */
  function speaker(c, s) {
    const k = kindAt(c, s), b = BAYS[NO[k]];
    if (!b) return null;
    if (b.solid) return roll(c, s, 'by') < 0.6 ? { x: 130, z: -150, room: k } : null;
    return b.who?.length && (feels === 'against' || roll(c, s, 'shut') >= SHUT[feels]) ? { x: b.who[0][0], z: -DEEP, room: k } : null;
  }
  function flight(c, s, down) {
    const x = c * W, y = -s * ST;
    front(x, W, y, 'tread', DEEP, down ? at(0, -ST, -DEEP, `rotateZ(${SLOPE}deg) ${FLAT}`) : at(0, 0, -DEEP, `rotateZ(${-SLOPE}deg) ${FLAT}`), 140000, LONG);
    front(x, W, y, 'rail', ST + 70, down ? at(W, -ST - 70, -DEEP + 8, 'scaleX(-1)') : at(0, -ST - 70, -DEEP + 8), 140001);
    front(x, W, y, 'stairfront', ST, down ? at(W, -ST, 0, 'scaleX(-1)') : at(0, -ST, 0), 200001);
  }
  const PAD = (M.cols - 2) * W + 470;
  let car = null; // the goods lift: its back, its front and its floor
  function build() {
    for (let s = 0; s < 3; s++) for (let c = 0; c < M.cols; c++) bay(c, s);
    let deck = [];
    for (let c = 0; c < M.cols - 1; c++) { // the roof
      if (inWell(c) || open(c, 2)) continue;
      const last = c === M.cols - 2, u = unit(c, 3, last ? 2 : 1);
      if (last) { add(u, 'pad', 2 * W, 400, at(0, 0, -400, FLAT)); add(u, 'car0', 675, 225, at(250, -191, -150)); continue; }
      add(u, `rooff${c % 2}`, W + 1, 400, at(0, 0, -400, FLAT));
      if (c === M.cols - 3) { add(u, 'bigsign', 420, 320, at(10, -320, -390)); continue; }
      if (!deck.length) deck = [0, 1, 2, 3, 4, 5].map((n) => [roll('roof', c, n), n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      add(u, `roof${deck.shift()}`, W, H, at(0, -H, -330)); if (roll('by', c) < 0.3) add(u, `who${neighbour('roof', c)}${c % 2 ? 'l' : 'r'}`, 200, 220, at(120, -215, -250));
    }
    const u = unit(-3, 0, 3); for (let i = 0; i < 3; i++) add(u, 'street', W + 1, DEEP, at(i * W, 0, -DEEP, FLAT)); add(u, 'taxi', 675, 225, at(560, -196, -120));
    for (let c = 0; c < M.cols; c++) for (let s = 0; s <= 3; s++) if (!(s && open(c, s - 1))) front(c * W, W, -s * ST, 'slab', 60, at(0, 0, 0));
    for (let c = -3; c < M.cols; c++) { if (c < 0) front(c * W, W, 0, 'slab', 60, at(0, 0, 0)); front(c * W, W, 0, '#0b0b0f', 900, at(0, 58, 0)); }
    for (const [k, w] of Object.entries(M.way)) {
      const c = Number(k);
      if (w.t === 'up' || w.t === 'down') flight(c, Math.min(w.s, w.to), w.t === 'down');
      else if (w.t === 'gap') front(c * W, W, -3 * ST, 'plank', 90, at(-30, 0, -125, FLAT), 148000, W + 60);
      else if (w.s < 3 && w.t === 'flat' && c > 1 && !inWell(c) && roll('near', c) < 0.3) front(c * W, W, -w.s * ST, `near${Math.floor(roll('which', c) * 3)}`, 300, at(120, -300, 120), 300000);
    }
    if (M.lift) car = ['liftback', 'liftfront', '#3a2f24'].map((n, i) => { const el = plane(n, W, [300, 304, DEEP][i]); el.style.zIndex = [145000, 200002, 145001][i]; return el; });
  }

  // ---- where the ground is, and the bodies on it
  let lift = 0; // 0 at the bottom, 1 on the roof
  const lastFloor = M.way[Math.max(...Object.keys(M.way).map(Number))].to;
  function ground(x) {
    const c = Math.max(0, Math.min(M.cols - 1, Math.floor(x / W))), w = M.way[c];
    if (!w) return -lastFloor * ST;
    if (w.t === 'lift') return -(w.s + (3 - w.s) * lift) * ST;
    return -(w.s + (w.to - w.s) * Math.max(0, Math.min(1, (x - c * W) / W))) * ST;
  }
  const height = (p) => (p.on == null ? ground(p.x) : -p.on * ST);
  let clock = 0, travel = 0, meetK = 0, wide = 0, wideTo = 0, cx = 0, cy = 0, face = 1, view = null, raised = 0, waits = [], shots = [], folk = [], mode = 'go', moving = false, talk = false, said = null, quiet = 0, passed = '';
  const after = (s, fn) => waits.push({ at: clock + s, fn });
  function raise(op, held, art, deep, dir) {
    const el = document.createElement('div'), body = document.createElement('div'), sh = document.createElement('i'); el.className = 'nz__at'; sh.className = 'nz__shade'; body.className = 'rd-fig'; el.append(body); world.append(sh, el);
    raised += 1; el.style.zIndex = 150010 + raised; sh.style.zIndex = 149000;
    const f = new Runner(body, rigged(op), held, art); f.reset(0, 0, dir); f.phase = raised * 1.9;
    return Object.assign(f, { box: el, sh, deep, limp: 0, dash: 0, dashTo: 0, wx: 0, wy: 0 });
  }
  const hurt = (o) => ({ healthy: 0, light: 0.45 }[o.condition.injury] ?? 1);
  const ops = e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const crew = [...ops].sort((a, b) => hurt(a) - hurt(b)).map((o, i) => Object.assign(raise(o, ...armed(o), [-72, -104, -40][i], 1), { op: o, i, tired: hurt(o), limp: show ? 0 : hurt(o) }));
  const small = () => box.clientWidth < 600, big = !!waiting || !!show?.last; // big: the yard's fight, up to a dozen of them
  function addFoe(kind, n) { // the first of them are there already; the rest come running
    const { who, held, art } = foeParts(kind, hash(`${e.id}|${n}`) % 997, n), tall = big && (kind === 'whiteFan' || kind === 'redPole'), taken = folk.filter((f) => f.foe && !f.out && !f.fled).map((f) => f.place0), place = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].find((k) => !taken.includes(k) && (!tall || k % 3 === 2)) ?? 0;
    const deep = big ? [-40, -130, -220][place % 3] : [-60, -112, -34, -88][place % 4], from = spotOn(M, stop.to).x, first = small() ? 235 : 330;
    const mid = lead() + pan(true), slot = from + (big ? mid + (first - mid + place * (small() ? 28 : 44)) * (1 - deep / 620) : first + place * (small() ? 58 : 78)); // further back looks nearer the middle, so they stand wider
    const f = raise(who, held, art, deep, -1);
    if (big) f.box.style.zIndex = 150300 + f.deep; // three rows deep, the near ones in front
    Object.assign(f, { foe: true, kind, place0: place, wx: meetK > 0.3 ? slot + 520 : slot, go: slot, ...(kind === 'whiteFan' || kind === 'redPole' ? { big: 1.2 } : {}) });
    folk.push(f); aim(f); return f;
  }
  /** Neighbours who have come down to the big fight, behind the runners. */
  const pals = (list) => list.map((op, n) => { const f = raise(op, ...armed(op), [-150, -24][n % 2], 1); Object.assign(f, { op, pal: true, wx: spotOn(M, stop.to).x - (small() ? [92, 128] : [120, 180])[n % 2] }); folk.push(f); aim(f); return f; });
  const aim = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 5, legN: 34, legNk: 30, legF: -30, legFk: 12, head: 2 }, 300); };
  const chest = (f) => [f.wx, f.wy - 78, f.deep], muzzle = (f) => { const m = f.at(f.muz); return [f.wx + m[0] - f.x, f.wy + m[1] - f.y, f.deep]; };
  const drop = (f) => { f.out = true; f.clip = null; f.pose(LYING, 120); f.el.classList.add('is-shut'); };
  const hear = (id, f, theirs) => playSound(id, { pan: Math.max(-0.6, Math.min(0.6, (f.wx - cx) / 500)), theirs });
  const say = (t, c) => { word.textContent = t; word.style.color = c; word.classList.remove('is-on'); void word.offsetWidth; word.classList.add('is-on'); };
  function attack(a, b, how, theirs) { // how: 0 missed, 1 hit, 2 down
    if (!a || !b) return;
    const land = () => { if (how === 2) { drop(b); hear(theirs ? 'down' : 'crit', b, theirs); } else if (how) { b.act([[0, { rr: -14, head: -12 }, 1200]], 0.12); hear(theirs ? 'hitUs' : 'hitThem', b, theirs); } };
    if (a.close) { a.dashTo = b.wx - a.face * 74 - a.wx + a.dash; after(0.16, () => { a.act(PUNCH, 0.14); land(); }); after(0.34, () => { a.dashTo = 0; }); return; }
    const q = chest(b); shots.push({ p: muzzle(a), q: how ? q : [q[0] + a.face * 60, q[1] - 46, q[2]], t: clock });
    a.act([[0, { gx: a.hold.aim[0] - 8, ga: a.hold.aim[2] - 12, rr: 0 }, 1400]], 0.08); hear(SOUND[a.held] ?? 'pistol', a, theirs); land();
  }

  // ---- what the neighbours say as they come by: one line at a time, over whoever says it
  function chat(c, s, stays) {
    const who = speaker(c, s), t = who && shopTalk(state.seed, e, c, s, who.room, feels);
    if (!t) return;
    said = { x: c * W + who.x, y: -s * ST - 222, z: who.z, until: stays ? Infinity : clock + TALK_S }; quiet = said.until + TALK_GAP;
    bubble.textContent = t; bubble.hidden = false;
  }
  const hush = () => { said = null; bubble.hidden = true; };
  /** Running past: whoever is in the next bay. The bay they stop in keeps its words for when they are there. */
  function passing() {
    const p = spotOn(M, travel + 90), c = Math.floor(p.x / W), w = M.way[c], id = `${c}|${w?.s}`;
    if (id === passed || p.on != null || w?.t !== 'flat' || w.s > 2 || c === Math.floor(spotOn(M, stop.to).x / W) || clock < quiet) return;
    passed = id; chat(c, w.s);
  }
  /** Where they stop for the night somebody's words stay up, unless the day brought a visitor. */
  function evening() { const c = Math.floor(spotOn(M, travel).x / W), w = M.way[c]; if (!talk && w?.t === 'flat' && w.s < 3) chat(c, w.s, true); }

  // ---- a day: the run, and what is at the end of it
  function arrive() {
    travel = stop.to; mode = 'stand'; ran.add(seen); hush(); lift = M.lift ? 1 : 0;
    if (show) { if (still) return finish(); return fight(); }
    if (waiting) { mode = 'meet'; waiting.waves[0].slice(0, 4).forEach((kind, n) => addFoe(kind, n)); for (const f of crew) aim(f); if (e.feels === 'side') pals(helpersFor(state.seed, e)); }
    else if (home) for (const f of crew) f.pose(CASUAL);
    else { brought(); evening(); }
    ui();
  }
  /** What the day brought, in a word, with somebody to tell them if it was good. */
  function brought() {
    const l = e.log.findLast((x) => x.day === today && !x.fight), [m] = l ? markDays([l], 'trip') : [];
    if (!m || l.day < 2 || l.quiet || e.fights.some((f) => f.day === today && !f.past)) return;
    if (m.mark === 'lead') { const f = raise(person(`npc-${e.id}-${l.day}`, 'npc'), 'fists', '', -120, -1); f.wx = spotOn(M, travel).x + (small() ? 215 : 260); f.pose(CASUAL); folk.push(f); talk = true; }
    say(m.word.replace(/ \d+$/, ''), m.mark === 'lead' ? '#3de8d8' : '#e9ecf1');
  }
  function fight() {
    mode = 'meet'; const came = pals(show.replay.crew.map(local).filter(Boolean)), ours = show.replay.crew.map((id) => [...crew, ...came].find((f) => f.op.id === id) ?? null);
    for (const f of crew) if (ours.includes(f)) aim(f); else f.back = true; // too badly hurt to stand in it
    after(playRounds(show.replay, ours, { long: show.last ? 14 : 8, after, attack, drop, aim, from: 1.1, add: addFoe, flee: (f) => { f.fled = true; f.base = null; }, leave: (f) => { f.off = true; f.base = null; } }), finish);
    ui();
  }
  let finished = false, fall = 0; // fall: how far back they have run from a yard they lost
  function finish() {
    if (finished) return;
    finished = true; waits = []; mode = 'stand';
    for (const f of folk) if (f.foe && !f.out) { if (show.through || show.beaten) { f.pose(CASUAL); f.go = null; } else { f.fled = true; f.base = null; } }
    for (const f of crew) { f.out = false; f.back = false; f.dashTo = 0; f.base = null; f.clip = null; f.limp = f.tired; f.el.classList.remove('is-shut'); }
    for (const f of folk) if (f.pal && !f.off) { if (show.beaten) { f.off = true; f.base = null; } else f.pose(CASUAL); }
    if (show.beaten) mode = 'fall';
    say(show.beaten ? 'Driven off' : show.through ? 'Got through' : 'Fight won', show.beaten ? '#ff5c6c' : show.through ? '#f2d541' : '#3de8d8'); if (!still) hear(show.through || show.beaten ? 'lose' : 'win', crew[0] ?? { wx: cx }, false);
    if (!show.beaten) after(still ? 0 : 1.8, evening);
    over(show); ui();
  }
  skip.addEventListener('click', () => { if (mode === 'meet' && show) finish(); else if (mode === 'go' || mode === 'lift') { arrive(); settle(); } });
  far.addEventListener('click', () => { wideTo = wideTo ? 0 : 1; if (still) wide = wideTo; far.textContent = wideTo ? 'Zoom in' : 'Zoom out'; far.setAttribute('aria-pressed', String(!!wideTo)); });
  function ui() {
    const p = placeAt(M, travel); where.textContent = MAZE_PLACES[p] ?? p;
    skip.hidden = !(mode === 'go' || mode === 'lift' || (mode === 'meet' && show));
  }

  // ---- the camera
  const lead = () => (small() ? 12 : 70), pan = (there = mode === 'meet' || mode === 'fall' || talk) => (there ? (small() ? 84 : 95) + (big ? 26 : 0) : 0);
  const settle = () => { const p = spotOn(M, travel); face = p.face; cx = Math.min(p.x + (lead() + pan()) * face, PAD + 140); cy = height(p); };
  function put(f, x, y, dt, cam, ex, ey) {
    f.wx = x; f.wy = y; f.update(Math.max(dt, 0.001), clock); f.place();
    const sp = `${cam} translate3d(${(x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,${f.deep.toFixed(0)}px)`;
    f.box.style.transform = `${sp} translate(-120px,-215px)`; f.sh.style.transform = `${sp} ${FLAT} translate(-38px,-16px)`; f.sh.style.visibility = Math.abs(ground(x - 20) - ground(x + 20)) < 1 ? 'visible' : 'hidden';
  }
  let drawn = '';
  function draw(dt) {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const k = wide * wide * (3 - 2 * wide), near = (w < 600 ? Math.min(h, 350) : h) / (w < 600 ? 395 : 400), K = near * Math.pow(h / 1720 / near, k) * (1 - ((w < 600 ? 0.24 : 0.08) + (big ? 0.12 : 0)) * meetK * (1 - k));
    const P = 620 + 2600 * k, a = 0.36 + 0.14 * k, ex = cx, ey = (cy - 188) * (1 - k) + (-1.5 * ST - 60) * k; view = { w, h, K, P, a, ex, ey };
    const cam = `translate(${(w / 2).toFixed(1)}px,${(h * a).toFixed(1)}px) scale(${K.toFixed(4)}) perspective(${P.toFixed(0)}px)`;
    const now = `${cam}|${ex.toFixed(1)}|${ey.toFixed(1)}|${meetK.toFixed(2)}|${lift.toFixed(3)}`;
    if (now !== drawn) { drawn = now; block(cam, k, w, h); }
    for (const f of crew) {
      const g = small() ? 0.84 : 1, p = spotOn(M, travel + ([140, 0, -140][f.i] * (1 - meetK) + [95, 20, -60][f.i] * meetK - (f.back ? 90 : 0)) * g - fall);
      f.dash += (f.dashTo - f.dash) * Math.min(1, dt * 14); f.face = fall ? -p.face : p.face; f.run = still || f.out ? 0 : moving || Math.abs(f.dashTo - f.dash) > 12 ? 0.62 * (1 - 0.3 * f.limp) : 0;
      const over = p.on == null ? 150010 : 200010; if (over !== f.over) { f.over = over; f.box.style.zIndex = over + f.i; } // into a dead end they pass in front of the stairs, not behind them
      put(f, p.x + f.dash, height(p), dt, cam, ex, ey);
    }
    for (const f of folk) put(f, f.wx, ground(f.wx), dt, cam, ex, ey);
    const seenAt = ([x, y, z]) => { const q = K * P / (P - z); return [(w / 2 + (x - ex) * q).toFixed(1), (h * a + (y - ey) * q).toFixed(1)]; };
    if (said && (clock > said.until || mode === 'lift')) hush();
    if (said) { // over their heads, and all of it on the screen
      const [x, y] = seenAt([said.x, said.y, said.z]), bw = bubble.offsetWidth / 2 + 8, bh = bubble.offsetHeight + (skip.hidden ? 40 : 58); // under the place's name, and under Skip
      bubble.style.visibility = wide > 0.15 ? 'hidden' : 'visible'; bubble.style.transform = `translate(${Math.max(bw, Math.min(w - bw, x)).toFixed(1)}px,${Math.max(bh, y).toFixed(1)}px) translate(-50%,-100%)`;
    }
    const had = shots.length; shots = shots.filter((b) => clock - b.t < 0.13);
    if (had || shots.length) fx.innerHTML = shots.map((b) => { const p = seenAt(b.p), q = seenAt(b.q); return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffcf5a"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff"/>`; }).join('');
  }
  /** Every plane in sight, set where the camera has it. Whatever is nearer the eye goes over: by floor, then along it. */
  function block(cam, k, w, h) {
    const { K, P, a, ex, ey } = view, hx = w / 2 / K * (1 + WELL / P), hy = Math.max(a, 1 - a) * h / K * (1 + (k > 0.02 ? 400 : 200) / P);
    for (const u of units) {
      const y = -u.s * ST, show = u.x < ex + hx && u.x + u.w > ex - hx && y - ST * 1.05 < ey + hy && y > ey - hy;
      if (show !== u.show) { u.show = show; for (const q of u.p) q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      const ds = Math.abs(u.s * ST + ST / 2 + ey), dx = Math.max(0, u.x - ex, ex - u.x - u.w), rank = (1600 - Math.round(Math.min(1500, ds) / 10) * 10) * 80 - Math.min(78, Math.ceil(dx / W * 2)) * 10, fresh = rank !== u.rank; u.rank = rank;
      const T = `${cam} translate3d(${(u.x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,0) `;
      u.p.forEach((q, i) => { if (q.side) q.el.style.visibility = (q.side < 0) === (u.x > ex) ? 'visible' : 'hidden'; q.el.style.transform = T + q.tf; if (fresh) q.el.style.zIndex = rank + Math.min(i, 9); });
    }
    for (const q of slabs) {
      const show = q.x < ex + hx && q.x + q.w > ex - hx && q.y - ST - 60 < ey + hy && q.y + 60 > ey - hy;
      if (show !== q.show) { q.show = show; q.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      if (q.near) q.el.style.opacity = (1 - 0.94 * meetK).toFixed(2);
      q.el.style.transform = `${cam} translate3d(${(q.x - ex).toFixed(1)}px,${(q.y - ey).toFixed(1)}px,0) ${q.tf}`;
    }
    if (car) { const y = -(M.lift.s + (3 - M.lift.s) * lift) * ST, T = (z) => `${cam} translate3d(${(M.lift.bay * W - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,${z}px)`; car[0].style.transform = `${T(-DEEP + 4)} translateY(-290px)`; car[1].style.transform = `${T(0)} translateY(-290px)`; car[2].style.transform = `${T(-DEEP)} ${FLAT}`; }
    const tall = h * 1.5; sky.style.transform = `translate3d(${(-(ex / (M.cols * W)) * Math.max(0, tall * 2 - w) * 0.8).toFixed(1)}px,${(-h * 0.5 + Math.max(0, -ey) / 1300 * h * 0.42).toFixed(1)}px,0)`;
  }

  // ---- a frame
  function step(dt) {
    clock += dt; moving = false;
    if (mode === 'go') {
      const slow = 1 - 0.25 * Math.max(0, ...crew.map((f) => f.limp)), was = placeAt(M, travel); travel += PACE * slow * dt; moving = true;
      if (M.lift && lift < 1 && travel >= M.lift.at) { travel = M.lift.at; mode = 'lift'; moving = false; } else if (travel >= stop.to) arrive();
      if (mode === 'go') passing();
      if (placeAt(M, travel) !== was) ui();
    } else if (mode === 'lift') { lift = Math.min(1, lift + dt / (1.2 * (3 - M.lift.s))); if (lift === 1) mode = 'go'; }
    if (mode === 'fall' && fall < 1500) { fall += PACE * dt; moving = true; }
    for (const w of waits.filter((x) => x.at <= clock)) { if (!waits.includes(w)) continue; waits.splice(waits.indexOf(w), 1); w.fn(); }
    for (const f of folk) {
      if (f.off) { f.run = 0.62; f.face = -1; f.wx -= 340 * dt; continue; }
      if (f.out || !f.foe) { f.run = 0; continue; }
      const d = f.fled ? 9999 : (f.go ?? f.wx) - f.wx; f.run = Math.abs(d) > 3 ? 0.62 : 0; f.face = f.fled ? 1 : -1; f.wx += Math.sign(d) * Math.min(Math.abs(d), 340 * dt);
    }
    folk = folk.filter((f) => { if (f.off ? f.wx > cx - 900 : !f.fled || f.wx < cx + 900) return true; f.box.remove(); f.sh.remove(); return false; });
    meetK += ((mode === 'meet' || mode === 'fall' || talk ? 1 : 0) - meetK) * Math.min(1, dt * (still ? 99 : 4));
    const p = spotOn(M, travel), side = lead() + pan(), quick = 1 - Math.exp(-dt * (p.face === face ? 7 : 3));
    cx += (Math.min(p.x + side * p.face, PAD + 140) - cx) * quick; if (Math.abs(p.x + side * p.face - cx) < 9) face = p.face;
    cy += (height(p) - cy) * (1 - Math.exp(-dt * 7));
    if (wide !== wideTo) wide = wideTo > wide ? Math.min(1, wide + dt / 1.1) : Math.max(0, wide - dt / 1.1);
    draw(dt);
  }
  build();
  const run = !still && (again || !ran.has(seen)) && stop.to > stop.from;
  travel = run ? stop.from : stop.to; if (run) ui(); else { arrive(); if (mode === 'meet' || talk) meetK = 1; } settle();
  let live = true, was = 0;
  const scene = { key, id: e.id, box, page: null, run: () => 0, stop: () => { live = false; } };
  const frame = (ms) => {
    if (!live) return;
    if (!box.isConnected) { live = false; gone(scene); return; } // the page went without a redraw
    const dt = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; step(dt); requestAnimationFrame(frame);
  };
  load().then(() => { box.classList.add('is-in'); requestAnimationFrame((ms) => { was = ms; frame(ms); }); });
  return scene;
}
