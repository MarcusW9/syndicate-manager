// A long job's own screen (2026-12-26; from a mockup the owner accepted the day before): the crew's days on the street
// a journey crosses (ui/streetStage.js). On a stop's day they walk to the place and the screen shows how it went, once by itself and again from
// its day; on a quiet day they walk; on the job's day they stand at the way in, and a fight's call is answered under them. No weapon is drawn
// before that. What happened is core/jobroad.js's to say: nothing here decides anything. The markup is a string as every screen's is;
// mountJobRoad keeps one running scene across redraws, and stops it when the page goes.

import { ALERT_MAX } from '../core/incidents.js';
import { jobRoad } from '../core/jobroad.js';
import { markDays } from '../core/advlog.js';
import { hash } from '../core/rng.js';
import { roadStreet, SPOTLIT } from './journeyStreet.js';
import { streetStage, crewStrip, calm, armed, person } from './streetStage.js';
import { esc, districtName } from './shared.js';
import { state, backLabel } from './view.js';

const seen = new Set(); // stops watched this session ('job|stop'): today's plays by itself once
let again = null; // a stop asked for again: { id, stop }
export const seeStopAgain = (id, stop) => { again = { id, stop }; };
export const leaveRoad = () => { again = null; };

const asked = (r) => (again?.id === r.id ? r.stops.find((s) => s.id === again.stop && s.done) : null);
/** The stop the crew stands at: the one asked for again, else today's; null on a quiet day and at the job itself. */
function standing(r) {
  if (asked(r)) return asked(r);
  return r.did.length ? null : r.stops.findLast((s) => s.day === r.day && (s.reached || r.waiting)) ?? null;
}
const atDoor = (r) => !standing(r) && r.day > 0 && (r.did.length > 0 || r.day === r.days);
/** Its walk there is still to be watched, and how it went still to be told. */
const playing = (r, stop) => !!stop?.done && !calm() && (!!asked(r) || !seen.has(`${r.id}|${stop.id}`));

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const opsOf = (r) => r.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);

/** The page. `call`: the crew's call (ui/messages.js jobCall), or ''. */
export function renderJobRoad(r, call = '') {
  const stop = standing(r), show = playing(r, stop), hold = show && !asked(r); // hold: nothing says how it went until they get there
  const strip = Array.from({ length: r.days }, (_, i) => {
    const n = i + 1, last = n === r.days, s = r.stops.findLast((x) => x.day === n), done = s?.done && !last;
    const cls = [s && 'is-stop', last && 'is-last', done && !(hold && s === stop) && (s.won ? 'is-good' : 'is-bad'), n < r.day && 'is-done', n === r.day && 'is-today'].filter(Boolean).join(' ');
    const word = last ? 'Job' : s ? 'Stop' : '';
    return done ? `<li class="${cls}"><button data-action="road-again" data-id="${esc(r.id)}|${esc(s.id)}" aria-label="Day ${n}: see the stop">${word}</button></li>` : `<li class="${cls}">${word}</li>`;
  }).join('');
  const line = (day, word, text, cls = '') => `<p class="${cls}"><b>Day ${day}${word ? ` · ${esc(word)}` : ''}</b> ${esc(text)}</p>`;
  const went = (ok) => (ok ? 'Went well' : 'Went badly'), tone = (ok) => (ok ? 'is-lead' : 'is-call');
  // Newest first: the job itself, then each day's stop (how it went over how they got there) and its line in the log.
  const logs = markDays(r.log, 'job'), rows = [];
  for (let n = r.day; n >= 1; n--) {
    if (n === r.day) for (const e of [...r.did].reverse()) rows.push(e.kind === 'battle' ? line(n, 'Fight', e.report, 'is-call') : e.success != null ? line(n, went(e.success), e.report, tone(e.success)) : line(n, 'The job', e.report));
    for (const s of r.stops.filter((x) => x.day === n && x.reached).reverse()) {
      if (s.done) rows.push(line(n, went(s.won), s.report, `${tone(s.won)} ${hold && s === stop ? 'jny__later' : ''}`));
      rows.push(line(n, 'Stop', s.arrive));
    }
    const l = logs.find((x) => x.day === n);
    if (l && !(n === r.day && r.did.length)) rows.push(line(n, l.word, l.text));
  }
  const where = stop ? `${stop.time}, ${stop.place}` : atDoor(r) ? 'The day of the job' : r.day ? 'Getting ready for the job' : 'Setting out';
  const changed = [r.alert && `<b class="is-bad">Alert ${r.alert} of ${ALERT_MAX}</b>`, r.easier && `<b class="is-good">Job easier</b>`, r.fewer && `<b class="is-good">${r.fewer === 1 ? '1 less problem' : `${r.fewer} fewer problems`}</b>`].filter(Boolean).join('');
  return `
    <section class="jny jrd ${hold ? 'is-playing' : ''} ${r.waiting ? 'is-calling' : ''}" data-road="${esc(r.id)}">
      <button class="btn btn--ghost jny__back" data-action="back">← ${esc(backLabel())}</button>
      <div class="jny__head"><h1>${esc(r.name)}</h1><span>${esc(districtName(stop?.district ?? r.district))}</span></div>
      <div class="jny__stage" role="img" aria-label="${esc(`${opsOf(r).map((o) => o.handle).join(', ')}: ${where}`)}"></div>
      <div class="jny__side">
        <p class="jrd__where">${esc(cap(where))}</p>
        <ol class="road jny__days" style="--days:${r.days}" aria-label="Day ${r.day} of ${r.days}">${strip}</ol>
        <p class="jny__facts"><span>${r.day ? `Day ${r.day} of ${r.days}` : 'Leaving today'}</span><span class="${hold ? 'jny__late' : ''} jrd__state">${changed}</span></p>
        ${crewStrip(opsOf(r))}
      </div>
      <div class="jny__log">${call}${rows.join('') || (r.day ? '' : '<p class="muted">They set out today, and their first news comes in tomorrow.</p>')}</div>
    </section>`;
}
/** The crew out on job `id` with its stops, for app.js, or null: a crew that is home, or on the watch screen, has no road. */
export const roadOf = (id) => { const r = id ? jobRoad(state, id) : null; return r && { ...r, id }; };

// ---- the scene -----------------------------------------------------------------------------------------

let scene = null; // the one on the page
/** After every draw: put the running scene back in its page, start a new one, or stop it. `redraw`: draw the page again (a stop seen again is over). */
export function mountJobRoad(root, redraw) {
  const page = root?.querySelector?.('.jrd'); const r = page && roadOf(page.dataset.road);
  if (!r || typeof requestAnimationFrame !== 'function') { scene?.stop(); scene = null; return; }
  const stop = standing(r), key = JSON.stringify([r.id, r.day, stop?.id ?? null, stop?.done, atDoor(r), r.foes, !!asked(r), opsOf(r).map((o) => o.id)]);
  const box = page.querySelector('.jny__stage');
  if (scene?.key !== key) { scene?.stop(); scene = play(r, stop, key, redraw); }
  box.replaceWith(scene.box); scene.box.setAttribute('aria-label', box.getAttribute('aria-label'));
}

const { sin, cos, max, min, PI } = Math;
const WALK = 105; // how fast they go by, in the bodies' units a second: a walk, where a journey runs at 290
/** Walking, or standing about when `k` is 0: arms down, nothing in the hands. p: where in the step they are; i: whose sway. */
const easy = (p, k, i, t) => {
  const leg = (q) => [2 + 23 * k * sin(q), 4 + 30 * k * max(0, cos(q))]; const [a, ak] = leg(p), [f, fk] = leg(p + PI), w = 1 - k;
  return { legN: a + 5 * w, legNk: ak, legF: f - 6 * w, legFk: fk, ftN: 0, ftF: 0, armN: 6 - 20 * k * sin(p), armNe: 14 + 8 * k, armF: -2 + 20 * k * sin(p), armFe: 14 + 8 * k, rr: 2 * k + sin(t * 1.4 + i) * 0.8, head: w * 7 * sin(t * 0.6 + i * 2.1), na: 0, rx: 0 };
};
const lightAt = (time) => { const h = parseInt(time, 10); return h >= 20 || h < 5 ? 'night' : h < 10 ? 'morning' : 'evening'; };
/** What a stop did, in the words over the street. */
const outcome = (s) => (s.won ? (s.effect.easier ? 'Job gets easier' : s.effect.fewer ? 'One less problem' : 'Went well') : s.effect.alert ? 'Alert goes up' : 'Went badly');

function play(r, stop, key, redraw) {
  const door = atDoor(r), fight = r.foes.length > 0, show = playing(r, stop), back = !!asked(r), still = calm();
  const district = stop?.district ?? r.stops.findLast((s) => !door && s.reached)?.district ?? r.district;
  const street = roadStreet(state.seed, r.id, district, r.stops.filter((s) => s.district === district).map((s) => s.id));
  const at = stop ? street.at[stop.id] : door ? street.door : null; // the section they stand at, or none: they walk on
  const stage = streetStage({ district, ...street, light: door ? 'rain' : stop ? lightAt(stop.time) : 'evening', skip: show && 'data-road-skip', gone: () => { if (scene?.box === stage.box) scene = null; } });
  const { box, $ } = stage;
  const beam = document.createElement('div'); beam.className = 'jrd__beam'; $('.jny__dim').after(beam);

  const ops = (door ? opsOf(r).slice(0, max(1, r.inside)) : opsOf(r)), gap = min(84, 190 / max(1, ops.length - 1)); // the ones watching from outside aren't at the way in
  const crew = ops.map((o, i) => Object.assign(stage.body(o, ...(door ? armed(o) : ['fists', '']), [0.5, 0.05, 0.95][i % 3], 250 - i * gap, 1), { i, p: i * 1.9 }));
  const foes = r.foes.slice(0, 4).map((kind, n) => stage.foe(kind, hash(`${r.id}|${n}`) % 997, n, [0.4, 0.9, 0.1, 0.6][n], 0));
  const npc = stop ? stage.body(person(`npc-${r.id}-${stop.id}`, 'npc'), 'fists', '', -0.2, 0, -1) : null; // whoever they came to see

  const T = show ? 3.4 : 0, FAR = 520; let clock = 0, told = !show, roam = hash(r.id) % 900; // the walk there: how long, and how far off it starts
  function tell() {
    if (told) return; told = true; $('.jny__skip')?.remove(); clock = max(clock, T);
    stage.say(outcome(stop), stop.won ? '#3de8d8' : '#f2d541'); stage.hear(stop.won ? 'win' : 'lose', { x: 0 }, false);
    if (!stop.won && SPOTLIT.has(stop.id)) box.classList.add('is-spotted');
    seen.add(`${r.id}|${stop.id}`);
    if (back) { setTimeout(() => { if (scene?.box === box) { again = null; redraw(); } }, 2600); return; } // seen again: then back to today
    const page = box.closest('.jrd'); page?.classList.remove('is-playing'); page?.querySelector('.is-today:not(.is-last)')?.classList.add(stop.won ? 'is-good' : 'is-bad');
  }
  $('.jny__skip')?.addEventListener('click', (e) => { e.stopPropagation(); tell(); });

  stage.start((dt) => {
    clock += dt; let v = 0, left = 0;
    if (at != null) { // to the place, easing to a stand in front of it
      const u = T ? min(1, clock / T) : 1; left = FAR * (1 - u) ** 2; v = T ? 2 * (1 - u) * FAR / T : 0;
      stage.pass(stage.travelTo(at, 0.52) - left);
    } else { v = still ? 0 : WALK; roam += v * dt; stage.pass(roam); }
    if (show && clock > T + 0.9) tell();
    const k = min(1, v / WALK), ready = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 4 }, 200); };
    for (const f of crew) { if (door) { if (fight) ready(f); } else { f.p += dt * (3.2 + 3.4 * min(1.6, v / WALK)) * (k > 0.04 ? 1 : 0); f.pose(easy(f.p, k, f.i, still ? 0 : clock), 900); } }
    foes.forEach((f, n) => { f.x = stage.W - 60 - n * 74; ready(f); });
    if (npc) { npc.x = 335 + left; npc.pose(easy(0, 0, 3, still ? 0 : clock), 900); }
    stage.put([...crew, ...foes, npc], dt, still ? 0 : clock);
  });
  return { key, box, stop: stage.stop };
}
