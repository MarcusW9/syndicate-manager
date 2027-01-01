// A run's moments acted out on the map (2026-12-28, step 1 of drafts/PROPOSAL-runs-acted-out.md): on a tower floor of small people an incident
// is played by them, where the crew stands. They duck out of a patrol's torch, keep watch while one of them works a lock, loop a camera, drop
// an officer, and the dice are a small tag over whoever rolls, instead of the big face-off (ui/duel.js), which the other maps keep.
//
// Picture only. The roll, the rescue and the wound are already in the feed card when a scene starts (core/feed.js cue); the scene is chosen
// and placed by ui/runplaces.js, and nothing here is read back. It never blocks: Faster shortens it, a tap on the map ends it, and reduced
// motion puts everyone straight in their places and only shows the tag.
import { SCENE_OF, stageScene, planOf, wayTo, besideSpot, lengthOf } from './runplaces.js';
import { WALK } from './fightbodies.js';
import { portrait } from './art.js';
import { duelLabel, needWords } from './duel.js';
import { statLabel } from '../data/stats.js';
import { GANGS } from '../data/gangs.js';
import { OPPOSITION, SITE_ENEMIES } from '../data/fights.js';
import { resolveOpposition } from '../core/fight.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, html = '') => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (html) n.innerHTML = html; return n; };
/**
 * Who stands guard on a job's street (2026-12-29), as uniforms of ui/fightwear.js in the order they turn up: the job's own force (its
 * `opposition`, the one this offer drew), else the gang the job is against where that gang fights there, else the district's own mix. The same
 * people its fights bring (core/fight.js), so whoever finds the crew is who they then fight. tpl: the job's template; id: the offer's.
 */
export function foesOf(tpl, id = null) {
  const force = OPPOSITION[resolveOpposition(tpl?.opposition ?? null, tpl?.id, id)], site = SITE_ENEMIES[tpl?.district] ?? SITE_ENEMIES.docks;
  if (force) return [force.grunt];
  const gang = GANGS[tpl?.against]?.kind;
  return gang && site.includes(gang) ? [gang] : [...new Set(site)];
}
/** Who the crew meets in each scene: a uniform of ui/fightwear.js (or a machine), how many, and what they carry. 'corp' is a tower's corporate
 *  security; on a street the job's own people stand in for them (foesOf). */
const CAST = {
  patrol: { kind: 'corp', n: 1, act: 'torch' }, response: { kind: 'corp', n: 2, act: 'torch' }, sweep: { kind: 'scanDrone', n: 1 },
  guard: { kind: 'corp', n: 1 }, backup: { kind: 'corp', n: 2 }, breakout: { kind: 'corp', n: 2 },
  checkpoint: { kind: 'corp', n: 1, act: 'talk' }, staff: { kind: 'passer', n: 2, act: 'talk' }, mark: { kind: 'passer', n: 1, act: 'talk' }, blown: { kind: 'passer', n: 1, act: 'talk' }, hold: { kind: 'passer', n: 1, act: 'talk' },
};
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
let ids = 0;

/**
 * Bind the scenes to a map. Everything they need of it is handed over by ui/siteplan.js: bodies (ui/fightbodies.js), crew() the ids walking,
 * here() the middle of them, spawn(at, cls, kind) a token whose body is of that kind, lit(key, svg) a hole in the dark, frame(points)
 * and wide() for the camera, shot/drone the overwatch's own, hurt(id, severity), pulse(at, ms), speed(), reduced(),
 * foes: who guards a street (foesOf); none on a tower floor.
 */
export function createScenes(svg, { site, tilt, bodies, crew, here, spawn, tok, lit, frame, wide, shot, drone, hurt, pulse, speed, reduced, foes: guards = null }) {
  const street = !site.inside, kindOf = (c, i) => (c.kind === 'corp' && guards?.length ? guards[i % guards.length] : c.kind);
  const under = el('g', { class: 'rs-lights', 'aria-hidden': 'true' }), over = el('g', { class: 'rs-props', 'aria-hidden': 'true' }), defs = el('defs');
  svg.insertBefore(under, svg.querySelector('.tm-stand')); svg.insertBefore(over, svg.querySelector('.tm-stand').nextSibling); svg.append(defs);
  const host = () => svg.closest('.watch__map') ?? svg.parentElement;
  let now = null; // the scene being played: { skip }
  let tag = null; // the dice, over whoever rolls: { node, id }

  // ---- light: a torch, a camera, a drone's lamp. Drawn on the floor under everyone; the dark over it is opened once for the whole scene.
  const lamps = new Set();
  function lamp(from, { len = 46, half = 0.3, tone = '' } = {}) {
    const id = `rs-${++ids}`, g = el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: len }, '<stop offset="0" stop-opacity=".7"/><stop offset="1" stop-opacity=".04"/>');
    const p = el('path', { fill: `url(#${id})`, d: `M0 0L${(Math.cos(half) * len).toFixed(1)} ${(-Math.sin(half) * len).toFixed(1)}A${len} ${len} 0 0 1 ${(Math.cos(half) * len).toFixed(1)} ${(Math.sin(half) * len).toFixed(1)}Z` });
    defs.append(g); under.append(p);
    const l = { from, a: 0, swing: 0.2, to: null, draw() { const f = from(); if (!f) { p.style.display = 'none'; return; } p.style.display = ''; p.setAttribute('transform', `translate(${f.at[0].toFixed(1)} ${f.at[1].toFixed(1)}) rotate(${(l.a * 180 / Math.PI).toFixed(1)})`); }, tone(t) { g.setAttribute('class', `rs-beam${t ? ` rs-beam--${t}` : ''}`); }, off() { p.remove(); g.remove(); lamps.delete(l); } };
    l.tone(tone); lamps.add(l); wake();
    return l;
  }
  let running = false, last = 0;
  function wake() { if (!running && typeof requestAnimationFrame === 'function') { running = true; last = 0; requestAnimationFrame(turn); } }
  function turn(t) {
    if (!svg.isConnected || (!lamps.size && !tag)) { running = false; return; }
    requestAnimationFrame(turn);
    if (t - last < 33) return; // thirty times a second is plenty for a light
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 1; last = t;
    if (!svg.classList.contains('is-fight')) for (const l of lamps) {
      const f = l.from(); if (!f) { l.draw(); continue; }
      const want = (l.to ? angle(f.at, l.to) : f.a) + (reduced() || l.held ? 0 : l.swing * Math.sin(t / 420));
      let d = (want - l.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      l.a += d * (reduced() ? 1 : Math.min(1, dt * 9)); l.draw();
    }
    put();
  }
  /** A body's torch: from their hand, the way they walk or look. */
  const held = (id) => () => { const p = bodies.spot(id); return p && { at: [p.at[0] + p.face * 5, p.at[1] + 1], a: p.way ?? (p.face > 0 ? 0 : Math.PI) }; };

  // ---- the dice
  function put() {
    if (!tag) return;
    const p = bodies.spot(tag.id), m = svg.getScreenCTM?.(), box = host()?.getBoundingClientRect(); if (!p || !m || !box) return;
    const x = p.at[0] * m.a + m.e - box.left, head = (p.at[1] - (tag.high ? 36 : 27)) * m.d + m.f - box.top, feet = (p.at[1] + 10) * m.d + m.f - box.top, w = tag.node.offsetWidth, h = tag.node.offsetHeight;
    const top = Math.max(0, ...[...host().querySelectorAll('.watch__phase, .watch__alert, .watch__floortag')].map((n) => n.getBoundingClientRect()).filter((b) => b.height > 0).map((b) => b.bottom - box.top)); // clear of the pills over the map's top
    const y = head - h >= top + 4 ? head - h : Math.min(feet, box.height - h - 6 - (card?.offsetHeight ?? 0));
    tag.node.style.transform = `translate(${Math.round(Math.max(6, Math.min(box.width - w - 6, x - w / 2)))}px, ${Math.round(y)}px)`;
  }
  /** The roll over the runner's head: what it needs, the die turning, then the number and how it went. */
  async function roll(d, id, me) {
    const box = host(); if (!box || !d) return;
    const node = document.createElement('div'), part = (cls, text) => { const n = document.createElement('span'); n.className = cls; n.textContent = text; node.append(n); return n; };
    node.className = 'rs-tag'; node.setAttribute('role', 'status'); node.setAttribute('aria-label', duelLabel(d));
    part('rs-tag__why', `${d.stat ? statLabel(d.stat) : 'Roll'} · needs ${d.dieNeed >= 20 ? needWords(20) : `${d.dieNeed}+`}`);
    const row = part('rs-tag__row', ''), die = document.createElement('b'), end = document.createElement('span');
    die.className = 'rs-tag__die'; die.textContent = reduced() ? String(d.die) : '?'; end.className = 'rs-tag__end'; end.textContent = d.success ? 'Success' : 'Missed'; row.append(die, end);
    box.querySelector('.rs-tag')?.remove(); box.append(node); tag = { node, id }; put(); wake();
    await rest(me, 420);
    for (let i = 0; i < 6 && !me.skip && !reduced(); i++) { die.textContent = String(1 + ((d.die * 7 + i * 13) % 20)); await rest(me, 60); }
    die.textContent = String(d.die); node.classList.add('is-landed', d.success ? 'is-win' : 'is-lose'); put();
    if (reduced()) await hold(me, 1000);
  }
  /** A miss someone turned around (owner, 2026-12-29: "make it more obvious that he missed but he was saved"): their face and name slide in
   *  along the bottom of the map while they come, and the tag keeps the miss, edged in amber. */
  let card = null;
  function rescue(d, via) {
    const box = host(); if (!box || !d?.saver) return;
    const node = document.createElement('div'), words = document.createElement('div'), by = document.createElement('span'), name = document.createElement('b'), face = document.createElement('span');
    node.className = 'rs-save'; node.setAttribute('role', 'status'); face.className = 'rs-save__face'; face.innerHTML = portrait(d.saver, { size: 64 });
    by.textContent = via === 'overwatch' ? 'Saved from overwatch by' : 'Saved by'; name.textContent = d.saver.handle; words.append(by, name); node.append(face, words);
    box.querySelector('.rs-save')?.remove(); box.append(node); card = node;
    tag?.node.classList.add('is-saved'); put();
  }
  const uncard = () => { const n = card; card = null; if (!n) return; n.classList.add('is-out'); setTimeout(() => n.remove(), reduced() ? 0 : 220); };
  /** The hit that saves them: a burst, and the map jolts. */
  function impact(at) {
    const b = el('g', { class: 'rs-burst', transform: `translate(${at[0]} ${at[1] - 9})` }, '<path d="M0-19 3-6 13-13 7-2 20 0 7 3 12 13 3 7 0 19-3 7-13 13-7 3-20 0-7-2-12-13-3-6Z"/>'); over.append(b); setTimeout(() => b.remove(), 380);
    const box = host(); if (!box || reduced()) return;
    box.classList.remove('rs-jolt'); void box.offsetWidth; box.classList.add('rs-jolt'); setTimeout(() => box.classList.remove('rs-jolt'), 380);
  }
  const untag = () => { const t = tag; tag = null; if (!t) return; t.node.classList.add('is-out'); setTimeout(() => t.node.remove(), reduced() ? 0 : 200); };

  // ---- time: in short slices, so a tap ends it. rest: something is moving (nothing to wait for with reduced motion); hold: something to read.
  const hold = async (me, ms) => { let left = ms * speed(); while (left > 0 && !me.skip) { const s = Math.min(40, left); await new Promise((r) => setTimeout(r, s)); left -= s; } };
  const rest = (me, ms) => (reduced() ? Promise.resolve() : hold(me, ms));
  const secs = (ms) => Math.max(0.05, (ms * speed()) / 1000);

  /** Play a card's cue. duel: ui/duel.js duelFor's, the roll. from: the post of the officer who is coming, if they had one. own: the job and the
   *  moment's step, so the same words on the same floor are not staged the same on every job. */
  async function play(cue, duel, from = null, own = '') {
    const me = now = { skip: false }, id = cue.actor, foes = [], scene = SCENE_OF[cue.incident], c = CAST[cue.incident] ?? null, all = crew();
    if (!bodies.spot(id)) return false;
    const key = `rs-${++ids}`, mine = [];
    // One steady pace for everyone (rush: whoever comes running), so a walk takes as long as the way is. Gives how long, in ms at normal speed.
    const walk = (who, way, rush = 1) => { const ms = (lengthOf(way) / (WALK * rush)) * 1000; bodies.walk(who, way, me.skip ? 0.01 : secs(ms)); return ms; };
    let arrive = 0; // when the last of them is in place
    try {
      if (!scene || !all.includes(id)) { // a crisis the crew settled, or someone who isn't walking with them: the roll where they stand
        const at = bodies.spot(id).at; lit(key, `<circle cx="${at[0]}" cy="${at[1] - 6}" r="24"/>`);
        await roll(duel, id, me); await rest(me, 700); return true;
      }
      const cast = [id, ...all.filter((x) => x !== id)], mid = here(), salt = `${cue.incident}|${duel.headline}|${own}`;
      const g = stageScene(site, tilt, scene, mid, cast.length, salt, from), plan = planOf(site, tilt);
      const spots = [g.actor, ...g.crew], thing = g.thing ?? g.eye?.at ?? null, danger = g.foe?.stop ?? thing;
      const light = [...spots, ...(thing ? [thing] : [])].map(([x, y]) => `<circle cx="${x}" cy="${y - 7}" r="21"/>`).join('') + (g.foe ? `<polyline points="${g.foe.way.map(([x, y]) => `${x},${y - 7}`).join(' ')}" fill="none" stroke="#000" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>` : '');
      lit(key, light); frame([...g.focus, ...(g.foe && scene !== 'rush' && !street ? [g.foe.way[0]] : [])]); // on a street they come into the picture

      // Everyone to their places.
      cast.forEach((who, i) => { const p = bodies.spot(who); if (!p || !spots[i]) return; arrive = Math.max(arrive, walk(who, wayTo(plan, p.at, spots[i]))); });
      const hides = scene === 'patrol' || scene === 'drone';
      cast.forEach((who, i) => {
        if (hides) bodies.act(who, 'hide', danger);
        else if (scene === 'camera') bodies.act(who, i ? 'hide' : 'work', thing);
        else if (scene === 'work') bodies.act(who, i ? null : 'work', i ? [spots[i][0] * 2 - spots[0][0], spots[i][1]] : thing ?? [mid[0] + 10, mid[1]]);
        else bodies.act(who, !i && scene === 'talk' ? 'talk' : null, danger);
      });
      let beam = null, prop = null;
      if (c) for (let i = 0; i < c.n; i++) {
        const off = i ? 12 : 0, way = g.foe.way.map(([x, y], k, w) => (i && k === w.length - 1 ? besideSpot(plan, [x, y], w[0], off) : [x, y])), f = spawn(way[0], c.kind === 'passer' ? 'sp-npc' : 'sp-enemy', kindOf(c, i)), fid = f.dataset.met;
        foes.push({ f, id: fid, way }); if (!i && ['guard', 'backup', 'breakout'].includes(cue.incident)) cast.forEach((who) => bodies.act(who, null, danger, fid)); // guns out as they come
        bodies.act(fid, c.act ?? null, c.act === 'torch' ? null : g.actor);
        const late = i ? 200 : 0, rush = scene === 'rush' ? 1.25 : 1; arrive = Math.max(arrive, late + (lengthOf(way) / (WALK * rush)) * 1000);
        if (late && !reduced()) { bodies.walk(fid, [way[0]], 0.01); setTimeout(() => walk(fid, way, rush), late * speed()); } else walk(fid, way, rush);
        if (c.act === 'torch' || c.kind === 'scanDrone') { const l = lamp(held(fid), { len: 44, half: c.kind === 'scanDrone' ? 0.42 : 0.3, tone: c.kind === 'scanDrone' ? 'cold' : '' }); mine.push(l); beam ??= l; }
      }
      if (g.lock) { // a street's lock: a reader on the post, the frame or the wall they kneel at
        prop = el('g', { class: 'rs-lock', transform: `translate(${g.lock[0]} ${g.lock[1] - 10})` }, `${g.post ? '<ellipse class="rs-cam__foot" cy="10" rx="3" ry="1.3"/><path class="rs-cam__arm" d="M0 10V0"/>' : ''}<rect class="rs-lock__box" x="-2" y="-3" width="4" height="6"/><circle class="rs-lock__led" cy="-1.2" r="1"/>`);
        over.append(prop);
      }
      if (g.eye) {
        const [x, y] = g.eye.at, z = g.eye.z || 20, wall = !!g.eye.z, s = Math.sign(g.actor[0] - x) || 1;
        prop = el('g', { class: 'rs-cam', transform: `translate(${x} ${y - (wall ? 5 : 0)})` }, `${wall ? '' : '<ellipse class="rs-cam__foot" rx="3" ry="1.3"/>'}<path class="rs-cam__arm" d="M0 ${wall ? -z + 2 : 0}V${-z}"/><g transform="translate(0 ${-z}) scale(${s} 1) rotate(18)"><rect class="rs-cam__box" x="-3.4" y="-2" width="7.4" height="4"/><rect class="rs-cam__lens" x="4" y="-1.3" width="1.6" height="2.6"/></g><circle class="rs-cam__led" cx="${-2 * s}" cy="${-z - 2.6}" r="1"/>`);
        over.append(prop);
        const l = lamp(() => ({ at: g.eye.at, a: angle(g.eye.at, g.actor) }), { len: Math.hypot(g.actor[0] - x, g.actor[1] - y) + 8, half: 0.24, tone: 'cold' }); l.swing = 0.75; mine.push(l); beam = l;
      }
      await rest(me, Math.max(500, Math.min(1500, arrive - 300))); // the dice turn as the last of them gets there

      await roll(duel, id, me);

      // How it went.
      const main = foes[0], drop = (x) => { bodies.act(x.id, null); x.down = true; x.f.classList.add('is-dead'); };
      if (cue.success) {
        if (hides) { // it passes: on by another way (g.foe.leave), or back the way it came
          await rest(me, 260); foes.forEach((x, i) => walk(x.id, g.foe.leave && !i ? g.foe.leave : g.foe.leave ? [x.way.at(-1), ...g.foe.leave.slice(1)] : [...x.way].reverse()));
          await rest(me, 1000);
        } else if (scene === 'camera') { beam.held = true; beam.tone('off'); prop.classList.add('is-looped'); await rest(me, 200); cast.forEach((who) => bodies.act(who, null)); await rest(me, 900); }
        else if (scene === 'work') { await rest(me, 260); bodies.act(id, null, thing); prop?.classList.add('is-open'); await rest(me, 800); }
        else if (scene === 'talk') { for (const x of foes) { if (cue.incident === 'hold') bodies.act(x.id, 'hands', g.actor); else setTimeout(() => { if (now === me) walk(x.id, [...x.way].reverse()); }, reduced() ? 0 : 260 * speed()); } await rest(me, 1050); }
        else { // a fight one of them wins before it starts
          bodies.swing(id, main.f.dataset.met); await rest(me, 180); drop(main);
          if (foes[1]) { await rest(me, 220); bodies.swing(id, foes[1].id); await rest(me, 180); drop(foes[1]); }
          await rest(me, 900);
        }
        if (reduced()) await hold(me, 200);
        return true;
      }
      // It went wrong: the light stops on them, or whoever it is turns on them.
      for (const l of mine) { l.held = true; l.to = g.actor; l.tone('bad'); }
      prop?.classList.add('is-caught');
      tok(id)?.classList.add('is-cornered');
      for (const x of foes) if (c.kind !== 'passer') { bodies.act(x.id, null, g.actor, id); x.f.classList.add('is-spotting'); } else x.f.classList.add('is-alarmed');
      const foul = foes.map((x) => { const t = el('text', { class: 'sp-met rs-spot', y: -22 }); t.textContent = '!'; x.f.append(t); return t; });
      cast.forEach((who) => { if (who !== id || !['work', 'camera'].includes(scene)) bodies.act(who, null, danger, main && c.kind !== 'passer' ? main.id : null); });
      if (!foes.length) { const t = el('text', { class: 'rs-spot rs-spot--thing', x: thing?.[0] ?? g.actor[0], y: (thing?.[1] ?? g.actor[1]) - (g.eye ? (g.eye.z || 20) + 10 : 24) }); t.textContent = '!'; over.append(t); foul.push(t); }
      const fights = cue.danger && main, face = fights && c.kind !== 'scanDrone';
      if (hides && face) { const to = besideSpot(plan, g.actor, g.foe.stop, 13); await rest(me, walk(main.id, wayTo(plan, g.foe.stop, to), 1.25)); } else await rest(me, 420);
      if (tag) tag.high = true; // clear of the ! beside them
      const target = main ? bodies.spot(main.id)?.at ?? g.foe.stop : thing ?? g.actor;
      if (cue.save) {
        const won = cue.save.success;
        if (won) { // the miss lands first: they are caught out, a beat to see it, then help comes
          if (face) { bodies.swing(main.id, id); await rest(me, 170); bodies.hit(id, target); }
          await hold(me, 450); rescue(duel, cue.save.via);
        }
        if (cue.save.via === 'overwatch') await (cue.save.kit === 'drone' ? drone(target, cue.save.success) : shot(target, cue.save.success));
        else if (cue.save.by && bodies.spot(cue.save.by) && all.includes(cue.save.by)) {
          const by = cue.save.by, p = bodies.spot(by), to = besideSpot(plan, target, p.at, 12);
          const way = wayTo(plan, p.at, to);
          if (won && !reduced()) { const dash = el('polyline', { class: 'rs-dash', pathLength: 1, points: way.map(([x, y]) => `${x},${y - 6}`).join(' ') }); over.append(dash); }
          await rest(me, Math.max(won ? 320 : 0, walk(by, way, won ? 1.6 : 1.25))); if (main) bodies.swing(by, main.id); else bodies.act(by, 'work', target); await rest(me, 200);
        }
        if (cue.save.success) { if (main && c.kind !== 'passer') { impact(target); drop(main); } foul.forEach((t) => t.remove()); tok(id)?.classList.remove('is-cornered'); await hold(me, 1300); }
      }
      if (!cue.save?.success) {
        if (face) { bodies.swing(main.id, id); await rest(me, 170); bodies.hit(id, target); }
        else if (cue.hurt) bodies.hit(id, target);
        if (cue.hurt) hurt(id, cue.hurt);
        if (cue.danger && !reduced()) pulse(g.actor, 800);
        await rest(me, 800);
      }
      if (reduced()) await hold(me, 200);
      return true;
    } finally {
      untag(); uncard(); mine.forEach((l) => l.off()); over.replaceChildren(); lit(key, null); tok(id)?.classList.remove('is-cornered');
      for (const x of foes) { if (!x.down) x.f.classList.add('is-gone'); setTimeout(() => { x.f.remove(); bodies.forget(x.id); }, x.down && !me.skip ? 500 : 320); }
      bodies.scatter(all); if (scene) wide();
      if (now === me) now = null;
    }
  }

  return {
    play,
    /** End the scene now, wherever it is: true when there was one. */
    skip() { if (!now) return false; now.skip = true; return true; },
    /** An officer waiting on their post, with a torch: their light, until off() is called. */
    post(id, at) { const l = lamp(held(id), { len: 34, half: 0.34 }), key = `post-${id}`; l.swing = 0.35; lit(key, `<circle cx="${at[0]}" cy="${at[1] - 6}" r="24"/>`); return () => { l.off(); lit(key, null); }; },
  };
}
