// The stage of a journey that runs through a place cut open from the side (2026-12-30, out of ui/ninesMaze.js, so the Nines and the Lucky Tide share it):
// the runners cross today's stretch, then stand where it stops. Here are the bodies, what a day brings, the small and big fights (ui/journeyFight.js), what
// people say as the crew comes by, and the one camera. The place itself, its scenery and the way through it, is a `set` made by ui/ninesMaze.js or ui/luckyTide.js.
//
// The pictures are flat planes set in depth, moved by the camera and never repainted (`.pl`). ui/journey.js has the page round it and the one running scene.
//
// Sizes: a bay is BAY wide and a storey ST high; a person is about 150. x goes along, y is up when it is less, z comes towards the eye.
//
// A set: { stops: [{ day, from, to }] (how far along each day starts and ends), feels (a word for the talk's colour), load() (its pictures), build({ stop, run }),
//   spot(along) → { x, face, on }, ground(x), high(p) (the ground at a spot), edge (as far as the camera goes), where(along) (the place's name),
//   near(p) → { id, line() → null or { x, y, z, t } } (whoever could speak up there), far(w, h, cx) → { K, ex, ey, P, a } (the camera zoomed out),
//   draw(cam, view, { k, moved, meetK, sky }) }
//   and if it wants: lean (degrees the place leans; people stand upright), ride { at, go(dt) → true when over } (something that carries them part of the way), arrive(),
//   halt { at, s, pose, word, colour, go() } (something in the way: they stop at `at` for `s` seconds, then go() clears it), thanks (what a day's visitor says), by { kinds, line } (people who let them past),
//   roam { stops: [along, ...], length, news: { at, who, t, tone, fight: 'won', 'lost' or null } or null, pairs: [[mentor, rookie]] } (nobody is going anywhere: they stroll round a closed
//   way for as long as somebody looks, stop here and there, and show once what the day brought; less than 0 along is a way in, walked once; ui/ninesRun.js),
//   step(dt, { travel, mode, moving }), eye(p) (where the camera looks, if not the ground), slow(along) (how fast they can go, 1 or less), carried(x), dry(x), fx(at, bodies, view), helpers(), talkS.

import { nextFight } from '../core/expeditions.js';
import { neighbour as local } from '../core/ninesMood.js';
import { markDays } from '../core/advlog.js';
import { hash } from '../core/rng.js';
import { RoofFighter } from './roofrig.js';
import { armed, bigFoe, calm, foeParts, person, rigged, CASUAL } from './streetStage.js';
import { LYING, PUNCH, SOUND, playRounds } from './journeyFight.js';
import { playSound } from './sound.js';
import { state } from './view.js';

export const BAY = 440, H = 290, ST = 350, SLOPE = Math.atan2(ST, BAY) * 180 / Math.PI, LONG = Math.round(Math.hypot(BAY, ST));
export const at = (x, y, z, r = '') => `translate3d(${x}px,${y}px,${z}px) ${r}`, FLAT = 'rotateX(90deg)', SIDE = 'rotateY(-90deg)';
const TALK_S = 2.6, TALK_GAP = 0.4; // how long a line said in passing stays up, and the quiet after it
const PACE = 290; // how fast they run
const ran = new Set(); // the days whose stretch has been watched this session ('trip|day')

/** What somebody does where they stop, exploring. A pose, or two to go back and forth between. */
const LOOKS = [
  [{ legN: 90, legNk: 92, legF: 8, legFk: 100, ftF: 40, rr: 16, armN: 62, armNe: 18, armF: 44, armFe: 30, head: 14 }, { legN: 90, legNk: 92, legF: 8, legFk: 100, ftF: 40, rr: 21, armN: 34, armNe: 46, armF: 66, armFe: 12, head: 20 }], // down on one knee, going through something
  [{ ...CASUAL, armN: 30, armNe: 112, armF: 26, armFe: 108 }, { ...CASUAL, armN: 30, armNe: 112, armF: 26, armFe: 108, head: -7 }], // arms folded
  [{ ...CASUAL, armN: 128, armNe: 18, rr: -3, head: -14 }, { ...CASUAL, armN: 104, armNe: 40, head: -8 }], // reaching up for something
  [{ ...CASUAL, armN: 46, armNe: 84, head: 8 }, { ...CASUAL, armN: 52, armNe: 74, head: 12 }], // looking at what they hold
];
const TELL = [{ ...CASUAL, armN: 64, armNe: 34, head: -4 }, { ...CASUAL, armN: 40, armNe: 78, head: 4 }], LISTEN = [{ ...CASUAL, armF: 24, armFe: 100, head: 2 }, { ...CASUAL, armF: 24, armFe: 100, head: 11 }];
const STROLL = 128; // how fast they go when they are only looking round

class Runner extends RoofFighter {
  stance(t) { return this.stroll ? { ...super.stance(t), ...CASUAL, rr: 1 + 9 * this.limp, head: 2 * Math.sin(t * 0.9 + this.phase) } : super.stance(t); }
  gait(o) { // a walk, not a run
    if (!this.stroll) return super.gait(o);
    const p = this.phase, leg = (q) => [3 + 25 * Math.sin(q), 6 + 34 * Math.max(0, Math.cos(q))], [a, ak] = leg(p), [f, fk] = leg(p + Math.PI);
    return Object.assign(o, { legN: a, legNk: ak, legF: f, legFk: fk, armN: 4 - 22 * Math.sin(p), armNe: 20, armF: 4 + 22 * Math.sin(p), armFe: 20, rr: o.rr + 3 });
  }
  get s() { return this.big ?? 1; } place() { this.el.style.transform = `translate(120px,215px) scale(${this.face * this.s},${this.s})`; } }

/**
 * The scene, as ui/journey.js keeps one: { key, id, box, page, run, stop }. e: the journey; show: the small fight to play, or null; again: it was
 * asked for, so its day's stretch is run again too; over(fight): called once when that fight is over. make({ e, show, home, today, still, world, plane, flash }): the set.
 */
export function playCutaway(e, { show, again, key, over, gone }, make) {
  const today = Math.max(0, state.day - e.startDay), still = calm(), waiting = e.waiting ? nextFight(e) : null, home = !nextFight(e) && !show;
  const box = document.createElement('div'); box.className = 'jny__stage nz'; box.setAttribute('role', 'group');
  box.innerHTML = `<div class="nz__sky"></div><div class="nz__world" aria-hidden="true"></div><svg class="jny__fx" aria-hidden="true"></svg><div class="jny__say" aria-hidden="true"></div><span class="nz__talk" hidden></span><span class="nz__where"></span><button class="btn jny__skip nz__skip" hidden>Skip</button><button class="btn nz__far" aria-pressed="false">Zoom out</button>`;
  const $ = (q) => box.querySelector(q), world = $('.nz__world'), sky = $('.nz__sky'), fx = $('.jny__fx'), word = $('.jny__say'), where = $('.nz__where'), bubble = $('.nz__talk'), skip = $('.nz__skip'), far = $('.nz__far');
  /** A picture by its class, or a plain colour or gradient. */
  const plane = (pic, w, h) => { const el = document.createElement('i'), paint = pic[0] === '#' || pic.includes('('); el.className = `pl ${paint ? '' : pic}`; el.style.cssText = `width:${w}px;height:${h}px;${paint ? `background:${pic}` : ''}`; world.append(el); return el; };
  /** A bang: the stage goes white for a moment. */
  const flash = () => { box.classList.remove('is-bang'); void box.offsetWidth; box.classList.add('is-bang'); playSound('blast'); };
  const S = make({ e, show, home, today, still, world, plane, flash }), stops = S.stops, R = S.roam;
  const stop = show ? stops[Math.min(show.day, stops.length - 1)] : stops.at(-1), seen = `${e.id}|${stop.day}`, plumb = S.lean ? `rotate(${S.lean}deg)` : '';
  const run = !still && (again || !ran.has(seen)) && stop.to > stop.from;
  sky.classList.add(S.sky); bubble.classList.add(`is-${S.feels}`);

  // ---- the bodies
  let here = '';
  let clock = 0, travel = 0, meetK = 0, wide = 0, wideTo = 0, cx = 0, cy = 0, face = 1, view = null, raised = 0, waits = [], shots = [], folk = [], mode = 'go', ridden = false, halted = false, wetWas = '', moving = false, talk = false, said = null, quiet = 0, passed = '';
  const after = (s, fn) => waits.push({ at: clock + s, fn });
  function raise(op, held, art, deep, dir) {
    const el = document.createElement('div'), body = document.createElement('div'), sh = document.createElement('i'); el.className = 'nz__at'; sh.className = 'nz__shade'; body.className = 'rd-fig'; el.append(body); world.append(sh, el);
    raised += 1; el.style.zIndex = 150010 + raised; sh.style.zIndex = 149000;
    const f = new Runner(body, rigged(op), held, art); f.reset(0, 0, dir); f.phase = raised * 1.9;
    return Object.assign(f, { box: el, sh, deep, limp: 0, dash: 0, dashTo: 0, wx: 0, wy: 0 });
  }
  const hurt = (o) => ({ healthy: 0, light: 0.45 }[o.condition.injury] ?? 1);
  const ops = e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const crew = [...ops].sort((a, b) => hurt(a) - hurt(b)).map((o, i) => Object.assign(raise(o, ...(R ? ['fists', ''] : armed(o)), [-72, -104, -40][i], 1), { op: o, i, stroll: !!R, tired: hurt(o), limp: show || (R?.news?.fight === 'lost' && R.news.who === o.id && !still) ? 0 : hurt(o) }));
  const small = () => box.clientWidth < 600, big = !!waiting || !!show?.last; // big: the yard's fight, up to a dozen of them
  function addFoe(kind, n) { // the first of them are there already; the rest come running
    const { who, held, art } = foeParts(kind, hash(`${e.id}|${n}`) % 997, n), tall = big && bigFoe(kind), taken = folk.filter((f) => f.foe && !f.out && !f.fled).map((f) => f.place0), place = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].find((k) => !taken.includes(k) && (!tall || k % 3 === 2)) ?? 0;
    const deep = big ? [-40, -130, -220][place % 3] : [-60, -112, -34, -88][place % 4], from = S.spot(stop.to).x, first = small() ? 235 : 330;
    const mid = lead() + pan(true), slot = from + (big ? mid + (first - mid + place * (small() ? 28 : 44)) * (1 - deep / 620) : first + place * (small() ? 58 : 78)); // further back looks nearer the middle, so they stand wider
    const f = raise(who, held, art, deep, -1);
    if (big) f.box.style.zIndex = 150300 + f.deep; // three rows deep, the near ones in front
    Object.assign(f, { foe: true, kind, place0: place, wx: meetK > 0.3 ? slot + 520 : slot, go: slot, ...(bigFoe(kind) ? { big: 1.2 } : {}) });
    folk.push(f); aim(f); return f;
  }
  /** Neighbours who have come down to the big fight, behind the runners. */
  const pals = (list) => list.map((op, n) => { const f = raise(op, ...armed(op), [-150, -24][n % 2], 1); Object.assign(f, { op, pal: true, wx: S.spot(stop.to).x - (small() ? [92, 128] : [120, 180])[n % 2] }); folk.push(f); aim(f); return f; });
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

  // ---- what people say as they come by: one line at a time, over whoever says it
  function chat(who, stays) {
    const l = who?.line();
    if (!l) return;
    said = { ...l, until: stays ? Infinity : clock + (S.talkS ?? TALK_S) }; quiet = said.until + TALK_GAP;
    bubble.textContent = l.t; bubble.hidden = false;
  }
  const hush = () => { said = null; bubble.hidden = true; bubble.classList.remove('is-got', 'is-hurt'); };
  // ---- only looking round (S.roam)
  let told = false, scuff = false, lookTill = 0, nextLook = 0, strollers = 0, nextStroller = 3;
  /** They stop: each finds something to do, a rookie listens to a veteran, and the first time at the day's place they show what it brought. */
  function look(n) {
    const here = R.news && !told && n === R.news.at, roll = (k) => hash(`${e.id}|${today}|${n}|${k}`), pair = !here && n % 2 ? R.pairs.find((p) => p.every((id) => crew.some((f) => f.op.id === id))) : null;
    mode = 'look'; lookTill = clock + (here ? 7 : 4.5);
    if (here && R.news.fight && !still) { scuffle(R.news.fight); return; }
    for (const f of crew) {
      const finder = here && f.op.id === R.news.who, at = pair?.indexOf(f.op.id) ?? -1;
      f.doing = finder && R.news.tone === 'good' ? LOOKS[0] : at === 0 ? TELL : at === 1 ? LISTEN : LOOKS[1 + (roll(f.i) % 3)];
      f.turn = at >= 0 ? Math.sign(crew.find((x) => x.op.id === pair[1 - at]).wx - f.wx) || 1 : roll(`t${f.i}`) % 3 ? 0 : -f.face;
      f.every = 0.7 + (roll(`e${f.i}`) % 5) / 6;
    }
    if (!here) { const who = S.near(S.spot(travel)); if (!said || who?.id !== passed) chat(who); return; } // whoever is speaking already finishes
    bring(still ? 0 : 1.3);
  }
  /** What the day brought, over whoever it happened to. */
  function bring(wait) {
    told = true; after(wait, () => { hush(); const f = crew.find((x) => x.op.id === R.news.who) ?? crew[0]; said = { by: f, until: still ? Infinity : clock + 5.2 }; quiet = said.until + 1; bubble.textContent = R.news.t; bubble.hidden = false; bubble.classList.add(R.news.tone === 'good' ? 'is-got' : 'is-hurt'); if (R.news.tone !== 'good') bubble.classList.toggle('is-hurt', R.news.tone !== 'plain'); });
  }
  /**
   * Collectors in the hall: a few blows, and the collectors run. `how`: 'won', and what they leave behind is the day's find; 'lost', and the runner the day
   * hurt goes down first. Only how the day's line is shown: core/nines.js has decided it, and nobody is asked anything.
   */
  function scuffle(how) {
    told = true; scuff = true; lookTill = clock + 30; hush(); quiet = lookTill;
    const from = S.spot(travel), dir = from.face, who = crew.find((f) => f.op.id === R.news.who) ?? crew[0], other = crew.find((f) => f !== who) ?? who, gap = small() ? 1 : 1.25;
    for (const f of crew) f.stroll = false; // fists up
    const foes = [0, 1].map((n) => {
      const f = raise(foeParts('collector', hash(`${e.id}|${today}|${n}`) % 997, n).who, 'fists', '', [-62, -112][n], -dir);
      folk.push(f); return Object.assign(f, { foe: true, brawl: true, slot: from.x + dir * (205 + n * 74) * gap, wx: cx + dir * ((small() ? 330 : 720) + n * 70) });
    });
    for (const f of foes) f.go = f.slot;
    const flash = (f) => { const q = chest(f); shots.push({ p: q, q, t: clock }); }, hit = (x, y, how2) => { attack(x, y, how2); after(0.2, () => flash(y)); };
    /** One of theirs steps in, swings and steps back. */
    const swing = (f, at, how2) => { f.go = at.wx + dir * 70; after(0.34, () => { f.act(PUNCH, 0.14); after(0.1, () => { if (how2) flash(at); if (how2 === 2) { drop(at); hear('down', at, true); } else if (how2) { at.act([[0, { rr: -14, head: -12 }, 1200]], 0.12); hear('hitUs', at, true); } }); }); after(0.62, () => { f.go = f.slot; }); };
    const up2 = (f) => { f.out = false; f.base = null; f.el.classList.remove('is-shut'); }, run = (f) => { f.fled = true; f.way = dir; f.base = null; };
    const S1 = small() ? 1.1 : 1.6, [a, b] = foes;
    const blows = how === 'won'
      ? [[0, () => hit(other, a, 1)], [0.8, () => swing(b, who, 1)], [1.7, () => hit(who, b, 1)], [2.4, () => swing(a, other, 0)], [3.2, () => hit(who, a, 2)], [3.7, () => run(b)], [4.3, () => { up2(a); run(a); }]]
      : [[0, () => swing(a, who, 1)], [0.9, () => hit(other, b, 1)], [1.7, () => swing(a, who, 2)], [2.7, () => hit(other, a, 1)], [3.3, () => run(b)], [3.6, () => run(a)], [4.3, () => { up2(who); who.limp = who.tired; }]];
    for (const [s, fn] of blows) after(S1 + s, fn);
    after(S1 + 5.1, () => {
      scuff = false; for (const f of crew) f.stroll = true;
      who.doing = how === 'won' ? LOOKS[0] : LOOKS[1]; who.every = 0.9; if (other !== who) { other.doing = LISTEN; other.every = 1.1; other.turn = Math.sign(who.wx - other.wx) || 1; }
      lookTill = clock + 5.6; bring(0.4);
    });
  }
  const walkOn = () => { mode = 'go'; for (const f of crew) { f.doing = null; f.base = null; f.turn = 0; } };
  /** A neighbour on the way somewhere, now and then. */
  function stroller() {
    strollers += 1; nextStroller = clock + 7 + (hash(`${e.id}|${strollers}`) % 7);
    const dir = strollers % 2 ? -1 : 1, f = raise(person(`by-${e.id}-${today}-${strollers}`, 'by'), 'fists', '', -138, dir); f.box.style.zIndex = 150001;
    Object.assign(f, { stroll: true, walk: dir * (80 + (hash(`w${strollers}`) % 30)), wx: cx - dir * (small() ? 420 : 900) }); folk.push(f);
  }
  /** Running past: whoever is in the next bay. The bay they stop in keeps its words for when they are there. */
  function passing() {
    const who = S.near(S.spot(travel + 90));
    if (!who || who.id === passed || who.id === S.near(S.spot(stop.to))?.id || clock < quiet) return;
    passed = who.id; chat(who);
  }
  /** Something is in the way: they see to it, and on they go. */
  function stopFor(it) {
    halted = true; travel = it.at; mode = 'halt'; moving = false; hush(); quiet = clock + it.s + 1.2;
    if (it.pose) for (const f of crew) f.pose(it.pose, 200 + f.i * 30);
    after(it.s, () => { if (mode !== 'halt') return; it.go(); say(it.word, it.colour); if (!it.pose) for (const f of crew) f.act([[0, { rr: -12, head: -10 }, 900]], 0.3); });
    after(it.s + 0.7, () => { if (mode !== 'halt') return; for (const f of crew) f.base = null; mode = 'go'; });
  }
  /** Where they stop for the night somebody's words stay up, unless the day brought a visitor. */
  function evening() { if (!talk) chat(S.near(S.spot(travel)), true); }

  // ---- a day: the run, and what is at the end of it
  function arrive() {
    if (R) { travel = R.news ? R.stops[R.news.at] : R.stops[0]; look(R.news?.at ?? 0); return ui(); }
    travel = stop.to; if (mode === 'halt') for (const f of crew) f.base = null; mode = 'stand'; ran.add(seen); hush(); S.arrive?.();
    if (show) { if (still) return finish(); return fight(); }
    if (waiting) { mode = 'meet'; waiting.waves[0].slice(0, 4).forEach((kind, n) => addFoe(kind, n)); for (const f of crew) aim(f); pals(S.helpers?.() ?? []); }
    else if (home) for (const f of crew) f.pose(CASUAL);
    else { brought(); evening(); }
    ui();
  }
  const overHead = (f, t) => chat({ line: () => ({ x: f.go ?? f.wx, y: S.ground(f.go ?? f.wx) - 232, z: f.deep, t }) }, true);
  /** What the day brought, in a word, with somebody to tell them if it was good. */
  function brought() {
    const l = e.log.findLast((x) => x.day === today && !x.fight), [m] = l ? markDays([l], 'trip') : [];
    if (!m || l.day < 2 || l.quiet || e.fights.some((f) => f.day === today && !f.past)) return;
    if (m.mark === 'lead') { const f = raise(person(`npc-${e.id}-${l.day}`, 'npc'), 'fists', '', -120, -1); f.wx = S.spot(travel).x + (small() ? 215 : 260); f.pose(CASUAL); folk.push(f); talk = true; if (S.thanks) overHead(f, S.thanks); }
    else if (S.by) { const them = S.by.kinds.map((kind, n) => addFoe(kind, n)); for (const f of them) f.pose(CASUAL); talk = true; overHead(them[0], S.by.line); }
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
  skip.addEventListener('click', () => { if (mode === 'meet' && show) finish(); else if (mode === 'go' || mode === 'lift' || mode === 'halt') { arrive(); settle(); } });
  far.addEventListener('click', () => { wideTo = wideTo ? 0 : 1; if (still) wide = wideTo; far.textContent = wideTo ? 'Zoom in' : 'Zoom out'; far.setAttribute('aria-pressed', String(!!wideTo)); });
  function ui() {
    where.textContent = here = S.where(travel);
    skip.hidden = !!R || !(mode === 'go' || mode === 'lift' || mode === 'halt' || (mode === 'meet' && show));
  }

  // ---- the camera
  const lead = () => (small() ? 12 : 70), pan = (there = mode === 'meet' || mode === 'fall' || talk || scuff) => (there ? (small() ? 84 : 95) + (big ? 26 : 0) : 0), eye = (p) => S.eye?.(p) ?? S.high(p);
  const settle = () => { const p = S.spot(travel); face = p.face; cx = Math.min(p.x + (lead() + pan()) * face, S.edge); cy = eye(p); };
  function put(f, x, y, dt, cam, ex, ey) {
    if (f.doing && !f.run) { f.pose(f.doing[Math.floor(clock / f.every) % 2], 60); if (f.turn) f.face = f.turn; }
    f.wx = x; f.wy = y; f.update(Math.max(dt, 0.001), clock); f.place();
    const sp = `${cam} translate3d(${(x - ex).toFixed(1)}px,${(y - ey).toFixed(1)}px,${f.deep.toFixed(0)}px)`;
    f.box.style.transform = `${sp} ${plumb} translate(-120px,-215px)`; f.sh.style.transform = `${sp} ${FLAT} translate(-38px,-16px)`; f.sh.style.visibility = Math.abs(S.ground(x - 20) - S.ground(x + 20)) < 4 && (S.dry?.(x) ?? true) ? 'visible' : 'hidden';
  }
  let drawn = '';
  function draw(dt) {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const k = wide * wide * (3 - 2 * wide), far = S.far(w, h, cx), near = (w < 600 ? Math.min(h, 350) : h) / (w < 600 ? 395 : 400), K = near * Math.pow(far.K / near, k) * (1 - ((w < 600 ? 0.24 : 0.08) + (big ? 0.12 : 0)) * meetK * (1 - k));
    const P = 620 + (far.P - 620) * k, a = 0.36 + (far.a - 0.36) * k, ex = cx + (far.ex - cx) * k, ey = (cy - 188) * (1 - k) + far.ey * k; view = { w, h, K, P, a, ex, ey };
    const cam = `translate(${(w / 2).toFixed(1)}px,${(h * a).toFixed(1)}px) scale(${K.toFixed(4)}) perspective(${P.toFixed(0)}px)${S.lean ? ` rotate(${-S.lean}deg)` : ''}`;
    const now = `${cam}|${ex.toFixed(1)}|${ey.toFixed(1)}|${meetK.toFixed(2)}`, moved = now !== drawn; drawn = now;
    S.draw(cam, view, { k, moved, meetK, sky });
    for (const f of crew) {
      const g = small() ? 0.84 : 1, p = S.spot(travel + ([140, 0, -140][f.i] * (1 - meetK) + [95, 20, -60][f.i] * meetK - (f.back ? 90 : 0)) * g - fall);
      f.dash += (f.dashTo - f.dash) * Math.min(1, dt * 14); f.face = fall ? -p.face : p.face; f.run = still || f.out || S.carried?.(p.x) ? 0 : R ? (moving ? 0.48 : 0) : moving || Math.abs(f.dashTo - f.dash) > 12 ? 0.62 * (1 - 0.3 * f.limp) : 0;
      const over = p.on == null ? 150010 : 200010; if (over !== f.over) { f.over = over; f.box.style.zIndex = over + f.i; } // into a dead end they pass in front of the stairs, not behind them
      put(f, p.x + f.dash, S.high(p), dt, cam, ex, ey);
    }
    for (const f of folk) put(f, f.wx, S.ground(f.wx), dt, cam, ex, ey);
    const turn = (S.lean ?? 0) * Math.PI / 180, [co, si] = [Math.cos(turn), Math.sin(turn)];
    const seenAt = ([x, y, z]) => { const q = K * P / (P - z), X = x - ex, Y = y - ey; return [(w / 2 + (X * co + Y * si) * q).toFixed(1), (h * a + (Y * co - X * si) * q).toFixed(1)]; };
    if (said && (clock > said.until || mode === 'lift')) hush();
    if (said) { // over their heads, and all of it on the screen, for as long as whoever says it is
      const [x, y] = seenAt(said.by ? [said.by.wx, said.by.wy - 176, said.by.deep] : [said.x, said.y, said.z]), bw = bubble.offsetWidth / 2 + 8, bh = bubble.offsetHeight + (skip.hidden ? 40 : 58); // under the place's name, and under Skip
      bubble.style.visibility = wide > 0.15 || y > h - 4 || x < 0 || x > w ? 'hidden' : 'visible'; bubble.style.transform = `translate(${Math.max(bw, Math.min(w - bw, x)).toFixed(1)}px,${Math.max(bh, y).toFixed(1)}px) translate(-50%,-100%)`;
    }
    const had = shots.length; shots = shots.filter((b) => clock - b.t < 0.13); const wet = S.fx?.(seenAt, [...crew, ...folk], view, clock) ?? '';
    if (had || shots.length || wet || wetWas) fx.innerHTML = wet + shots.map((b) => { const p = seenAt(b.p), q = seenAt(b.q); return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffcf5a"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff"/>`; }).join('');
    wetWas = wet;
  }

  // ---- a frame
  function step(dt) {
    clock += dt; moving = false;
    if (R) {
      if (mode === 'look' && clock > lookTill && !still) walkOn();
      if (mode === 'go') {
        moving = true; const to = R.stops[nextLook], gap = (((to - travel) % R.length) + R.length) % R.length, by = STROLL * (1 - 0.25 * Math.max(0, ...crew.map((f) => f.limp))) * dt;
        travel += Math.min(by, gap); // never back to 0: a way in is not walked again
        if (gap <= by) { const n = nextLook; nextLook = (nextLook + 1) % R.stops.length; look(n); } else passing();
      }
      if (!still && !scuff && clock > nextStroller) stroller();
    } else if (mode === 'go') {
      const slow = 1 - 0.25 * Math.max(0, ...crew.map((f) => f.limp)), rides = S.ride && !ridden; travel += PACE * slow * (S.slow?.(travel) ?? 1) * dt; moving = true;
      if (rides && travel >= S.ride.at) { travel = S.ride.at; mode = 'lift'; moving = false; } else if (S.halt && !halted && travel >= S.halt.at) stopFor(S.halt); else if (travel >= stop.to) arrive();
      if (mode === 'go') passing();
      if (S.where(travel) !== here) ui();
    } else if (mode === 'lift') { if (S.ride.go(dt)) { ridden = true; mode = 'go'; } }
    S.step?.(dt, { travel, mode, moving });
    if (mode === 'fall' && fall < 1500) { fall += PACE * dt; moving = true; }
    for (const w of waits.filter((x) => x.at <= clock)) { if (!waits.includes(w)) continue; waits.splice(waits.indexOf(w), 1); w.fn(); }
    for (const f of folk) {
      if (f.walk) { f.run = 0.36; f.face = Math.sign(f.walk); f.wx += f.walk * dt; continue; }
      if (f.off) { f.run = 0.62; f.face = -1; f.wx -= 340 * dt; continue; }
      if (f.out || !f.foe) { f.run = 0; continue; }
      const d = f.fled ? 9999 * (f.way ?? 1) : (f.go ?? f.wx) - f.wx; f.run = Math.abs(d) > 3 ? 0.62 : 0; f.face = f.fled ? f.way ?? 1 : f.brawl ? -face : -1; f.wx += Math.sign(d) * Math.min(Math.abs(d), 340 * dt);
    }
    folk = folk.filter((f) => { if (f.walk ? Math.abs(f.wx - cx) < 1000 : f.off ? f.wx > cx - 900 : !f.fled || Math.abs(f.wx - cx) < 900) return true; f.box.remove(); f.sh.remove(); return false; });
    meetK += ((mode === 'meet' || mode === 'fall' || talk || scuff ? 1 : 0) - meetK) * Math.min(1, dt * (still ? 99 : 4));
    const p = S.spot(travel), side = lead() + pan(), quick = 1 - Math.exp(-dt * (p.face === face ? 7 : 3));
    cx += (Math.min(p.x + side * p.face, S.edge) - cx) * quick; if (Math.abs(p.x + side * p.face - cx) < 9) face = p.face;
    cy += (eye(p) - cy) * (1 - Math.exp(-dt * 7));
    if (wide !== wideTo) wide = wideTo > wide ? Math.min(1, wide + dt / 1.1) : Math.max(0, wide - dt / 1.1);
    draw(dt);
  }
  S.build({ stop, run });
  travel = run || (R && !still) ? stop.from : stop.to; if (run || (R && !still)) ui(); else { arrive(); if (mode === 'meet' || talk) meetK = 1; } S.step?.(0, { travel, mode, moving }); settle();
  let live = true, was = 0;
  const scene = { key, id: e.id, box, page: null, run: () => 0, stop: () => { live = false; } };
  const frame = (ms) => {
    if (!live) return;
    if (!box.isConnected) { live = false; gone(scene); return; } // the page went without a redraw
    const dt = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; step(dt); requestAnimationFrame(frame);
  };
  S.load().then(() => { box.classList.add('is-in'); requestAnimationFrame((ms) => { was = ms; frame(ms); }); });
  return scene;
}
