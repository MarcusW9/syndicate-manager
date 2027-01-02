// A journey's own screen (2026-12-25; owner: "Can you see your guys running across a background depending on where they are"; mockup
// docs/mockups/2026-12-25-journey-screen/). The runners cross the district they are in, side on, while the day stands; under them the days,
// how each runner is, what they carry, the big fight's choice when it has come, and the log.
//
// A small fight plays on the street: `fight.replay` (core/expeditions.js replayOf) says who shot whom and who went down, in order, and this
// draws it. Nothing here decides anything, and nothing is made up but where people stand. Today's small fight plays once by itself, with the
// log's last line held back until it is over; any small fight behind them can be seen again from its day.
//
// The street and the bodies on it are ui/streetStage.js, shared with a long job's screen (ui/jobroad.js) since 2026-12-26. The page's markup is a string as every screen's is;
// mountJourney keeps one running scene across redraws, and stops it when the page goes.

import { GOALS } from '../data/expeditions.js';
import { NAMES } from '../config/names.js';
import { expeditionById, lastStand, nextFight, stripCount } from '../core/expeditions.js';
import { markDays } from '../core/advlog.js';
import { hash } from '../core/rng.js';
import { money } from '../core/money.js';
import { inMaze, crossingAhead } from '../core/ninesMaze.js';
import { aboard, hasPlan, shipCrossing, shipSeen, tideOf } from '../core/luckyTide.js';
import { TIDES } from '../data/luckyTide.js';
import { riseOf, shipMeeting, wadeAhead } from '../core/shipPeople.js';
import { TOLL } from '../data/shipPeople.js';
import { meetingAhead, moodWord } from '../core/ninesMood.js';
import { MOOD_WORDS } from '../data/ninesMood.js';
import { riskLabel } from '../core/risk.js';
import { streetOf } from './journeyStreet.js';
import { streetStage, crewStrip, calm, armed, person, CASUAL } from './streetStage.js';
import { LYING, PUNCH, SOUND, playRounds } from './journeyFight.js';
import { playMaze } from './ninesMaze.js';
import { playShip } from './luckyTide.js';
import { keyBtn } from './keybtn.js';
import { esc, districtName, riskWord } from './shared.js';
import { state, backLabel } from './view.js';

const watched = new Set(); // small fights seen this session ('trip|fight day'): today's plays by itself once
let again = null; // the day of a small fight asked for again: { id, day }

const crewOf = (e) => e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
/** The small fight to play now: one asked for again, else today's if it has not been seen. */
function playing(e) {
  const asked = again?.id === e.id ? e.fights.find((f) => f.day === again.day && f.replay) : null;
  if (asked) return asked;
  const today = state.day - e.startDay;
  const f = e.fights.find((x) => x.replay && x.day === today);
  return f && !watched.has(`${e.id}|${f.day}`) && !calm() ? f : null;
}
export const journeyFightToSee = (e) => !!playing(e);
export const seeAgain = (id, day) => { again = { id, day: Number(day) }; };
export const leaveJourney = () => { again = null; };

/** What the crew can do about whoever they meet tomorrow, in words: [the button, what it means]. */
const CHOICES = {
  fight: () => ['Fight them', 'Win, and you keep the gang’s cash and please the neighbours.'],
  give: () => ['Fight, and return the cash', 'Win, and the gang’s cash goes back to the neighbours, which pleases them twice as much. You still keep any gear.'],
  pay: (c) => [`Pay the toll, ${money(c.toll)}`, c.short ? 'You don’t have the cash.' : 'No fight, and nothing to pick up.'],
  back: () => ['Take the back way', 'The neighbours lead your crew past the gang, with no fight and no toll.'],
  slip: (c) => [`Slip past (${riskWord(riskLabel(c.chance))} risk)`, `${c.who} leads. If the gang spots your crew, they have to fight.`],
  smash: () => ['Break through a shop', 'It always works, but the neighbours will be angry.'],
  help: () => ['Lend a hand', 'Your crew won’t have time to make the next fight easier, but the neighbours will remember the help. It goes best with someone good at Medical.'],
  on: () => ['Keep going', 'It’s an ordinary day, which can make the next fight easier or harder.'],
};
/** Tomorrow in the Nines: the crossing, who is down which way, and what to do about them. */
function tomorrow(e) {
  const turn = crossingAhead(state, e), meet = meetingAhead(state, e);
  if (!turn && !meet) return '';
  const gang = meet?.kind === 'gang', who = gang ? 'A gang wants a toll' : 'A neighbour needs a hand';
  const tag = (o) => (!meet ? '' : `<small>${o.id === meet.where ? who : gang ? 'A small fight' : 'Nobody waiting'}</small>`);
  const said = turn?.chosen ? 'Tap your pick again to let your crew decide.' : meet ? `If you don’t pick, your crew goes ${turn?.options.find((o) => o.id === meet.where)?.label.toLowerCase()}.` : 'If you don’t pick, your crew will.';
  return `${!turn ? '' : `<div class="jny__turn"><p><b>A crossing.</b> Which way tomorrow?</p><div>${turn.options.map((o) => `<button class="btn" data-action="journey-turn" data-id="${esc(e.id)}|${o.id}" aria-pressed="${o.id === turn.chosen}">${esc(o.label)}${tag(o)}</button>`).join('')}</div><small>${meet ? '' : 'The turning only changes the places your crew goes through. '}${esc(said)}</small></div>`}
    ${!meet?.met ? '' : `<div class="jny__meet"><p><b>${who} tomorrow.</b> ${gang ? 'Silver Fan collectors are waiting on the stairs.' : 'Helping would take the whole day.'}</p>${meet.choices.map((c, i) => { const [label, line] = CHOICES[c.id](c); return `<button class="btn" data-action="journey-meet" data-id="${esc(e.id)}|${c.id}" aria-pressed="${c.id === meet.chosen}" ${c.short ? 'disabled' : ''}><b>${esc(label)}</b><small>${esc(line)}${i ? '' : ' Your crew does this if you don’t pick.'}</small></button>`; }).join('')}</div>`}`;
}
/** Does this journey run through a place cut open from the side, and not down a street? */
export const cutOpen = (e) => inMaze(e) || aboard(e);
/** What the crew can do about whoever they meet aboard the ship tomorrow, in words: [the button, what it means]. */
const ABOARD = {
  fight: () => ['Fight them', 'A runner could get hurt, but if your crew wins, they’ll pick up some cash and sometimes gear.'],
  pay: (c) => [`Pay them ${money(c.toll)}`, c.short ? 'You don’t have the cash.' : 'There’s no fight, so nobody gets hurt, but your crew won’t pick up any cash or gear either.'],
  help: (c) => ['Stop and help', c.wet ? `It takes all day, but the neighbour will thank your crew by holding back the tide, so wading ${c.to ? `will cost each runner ${c.to} fatigue a day instead of ${c.from}` : 'won’t cost them any extra fatigue'}.` : 'It takes all day, but the neighbour will thank your crew by keeping one of the wreckers busy, so the next fight will have one enemy fewer.'],
  on: () => ['Keep going', 'It’s an ordinary day, which can make the next fight easier or harder.'],
  force: (c) => ['Force it open', `It takes most of the day and the water keeps rising, so wading will cost each runner ${c.to} fatigue a day instead of ${c.from || 'none'}.`],
  blow: () => ['Blow it open', 'It’s quick, so your crew still has an ordinary day, which can make the next fight easier or harder. But the wreckers will hear the bang, so one extra enemy will join that fight.'],
};
const IN_THE_WAY = {
  toll: () => ['Wreckers will be blocking the way tomorrow.', `They want ${money(TOLL)} to let your crew through.`],
  favour: (m) => ['A neighbour will ask your crew for help tomorrow.', m.favour.ask],
  door: (m) => ['Your crew will come to a stuck door tomorrow.', m.wet ? 'They can force it open slowly or blow it open quickly, but the water is rising behind them.' : 'They’ll force it open, which will take most of the day.'],
};
/** Tomorrow aboard the ship: which deck they go on by, and whoever or whatever is in the way. */
function decks(e) {
  const meet = shipMeeting(state, e);
  if (!meet) return stairs(e);
  const [who, what] = IN_THE_WAY[meet.kind](meet);
  return `${stairs(e)}<div class="jny__meet"><p><b>${esc(who)}</b> ${esc(what)}</p>${meet.choices.length < 2 ? '' : meet.choices.map((c, i) => { const [label, line] = ABOARD[c.id](c); return `<button class="btn" data-action="journey-meet" data-id="${esc(e.id)}|${c.id}" aria-pressed="${c.id === meet.chosen}" ${c.short ? 'disabled' : ''}><b>${esc(label)}</b><small>${esc(line)}${i ? '' : ' Your crew does this if you don’t pick.'}</small></button>`; }).join('')}</div>`;
}
function stairs(e) {
  const turn = shipCrossing(state, e);
  if (!turn) return '';
  const met = ['favour', 'door'].includes(shipMeeting(state, e)?.kind); // what they do about it moves the water first, so the cost isn't known yet: its own choices say it
  const tag = (o) => { const wade = wadeAhead(state, e, o.id); return `<small>${o.fresh ? `${o.fresh} new ${o.fresh === 1 ? 'room' : 'rooms'} ahead` : 'No new rooms'}</small>${o.special && hasPlan(state) ? `<small>★ ${o.special === 1 ? 'A special room' : `${o.special} special rooms`} ahead</small>` : ''}${met && wade != null ? '<small>Wading through the holds</small>' : wade ? `<small>${wade} fatigue from wading</small>` : ''}`; };
  const wet = turn.options.some((o) => (met ? wadeAhead(state, e, o.id) != null : wadeAhead(state, e, o.id))) ? `Wading through the holds ${met ? 'can cost' : 'costs'} every runner extra fatigue. ` : '';
  return `<div class="jny__turn"><p>${turn.day === 1 ? 'The boat can take your crew to either of these decks.' : 'Your crew has reached some stairs.'} <b>${turn.day === 1 ? 'Where should they start?' : 'Which way should they go tomorrow?'}</b></p><div>${turn.options.map((o) => `<button class="btn" data-action="journey-turn" data-id="${esc(e.id)}|${o.id}" aria-pressed="${o.id === turn.chosen}">${esc(o.label)}${tag(o)}</button>`).join('')}</div><small>${wet}${turn.chosen ? 'Tap your pick again if you’d rather let your crew decide.' : 'If you don’t pick, your crew will go whichever way has the most rooms your tong hasn’t seen yet.'}</small></div>`;
}
/** Which water they went in by, and how much of the ship has been seen. */
const shipLine = (e) => { const { found, of } = shipSeen(state); return `<p class="nzfeels">Your crew ${state.day > e.startDay ? 'went' : 'is going'} in at <b>${esc(TIDES[tideOf(state.seed, e)].name.toLowerCase())}</b>. Your tong has seen <b>${found} of the ship’s ${of} rooms</b> so far.${water(e)}</p>`; };
/** What the water will cost them tomorrow, where nothing under it says so already. */
function water(e) {
  const wade = wadeAhead(state, e);
  if (wade == null || shipCrossing(state, e) || ['favour', 'door'].includes(shipMeeting(state, e)?.kind)) return '';
  return riseOf(e) < 0 ? ' A neighbour is holding back the tide, so wading through the holds won’t cost your crew any extra fatigue tomorrow.' : ` Wading through the holds will cost each runner <b>${wade} fatigue</b> tomorrow.`;
}
/** How the Nines feels about the player, and what that is worth. */
export const feelsLine = () => { const w = MOOD_WORDS[moodWord(state)]; return `<p class="nzfeels"><b>The neighbours: ${esc(w.name.toLowerCase())}.</b> ${esc(w.what)}</p>`; };
// Let them fight the big one in the Nines, and it plays in the yard (2026-12-29). Won, the fight keeps its replay and they are still out. Beaten,
// the journey is over and gone, so its page is kept here, as it stood, until the fight has been seen and the report is opened.
let fell = null; // { ...the journey, days: its report's }
/** The journey a page is about: one that is out, or the one just beaten. */
export const journeyOf = (id) => expeditionById(state, id) ?? (id && fell?.id === id ? fell : null);
/** They were told to fight it alone: is there a fight to see on the journey's page? prev, next: the state before and after. Its id, or null. */
export function toYard(prev, next, id) {
  const e = expeditionById(prev, id);
  if (!e || !cutOpen(e) || calm()) return null;
  const now = expeditionById(next, id);
  if (now) return now.fights.at(-1).replay ? id : null;
  const replay = lastStand(prev, id), report = next.inbox.find((m) => m.id.startsWith(`exp-${id}-`) && m.timeline?.expedition);
  if (!replay || !report) return null;
  fell = { ...e, waiting: false, said: report.timeline.days, fights: e.fights.map((f) => (f.last ? { ...f, replay, beaten: true } : f)) };
  return id;
}

/** The page. `call`: the big fight's card (ui/messages.js journeyCall), or ''. */
export function renderJourney(e, call = '') {
  const day = Math.min(e.days, Math.max(0, state.day - e.startDay));
  const show = playing(e);
  const carry = [e.haul.cash ? money(e.haul.cash) : '', e.haul.items.length ? `${e.haul.items.length} ${e.haul.items.length === 1 ? 'piece' : 'pieces'} of gear` : ''].filter(Boolean).join(' and ');
  const days = e.said ?? markDays(e.log, 'trip');
  const lateFrom = e.said ? (show ? e.log.length : Infinity) : show && show.day === day && !(again?.id === e.id) ? e.log.findLastIndex((l) => l.fight) : Infinity;
  const strip = Array.from({ length: e.days }, (_, i) => {
    const d = i + 1; const f = e.fights.find((x) => x.day === d);
    const cls = `${f ? `is-fight ${f.last ? 'is-last' : ''}` : ''} ${d < day ? 'is-done' : ''} ${d === day ? 'is-today' : ''}`;
    const n = f ? stripCount(state, e, f) : '';
    return f?.replay ? `<li class="${cls}"><button data-action="journey-again" data-id="${esc(e.id)}|${d}" aria-label="Day ${d}: see the fight">${n}</button></li>` : `<li class="${cls}">${n}</li>`;
  }).join('');
  const ahead = e.said ? '' : inMaze(e) ? tomorrow(e) : aboard(e) ? decks(e) : '';
  const crossing = show && ahead ? `<div class="jny__later">${ahead}</div>` : ahead; // there as soon as today's fight has been seen: nothing draws the page again then
  return `
    <section class="jny${cutOpen(e) ? ' is-maze' : ''} ${show ? 'is-playing' : ''} ${e.waiting ? 'is-calling' : ''}" data-journey="${esc(e.id)}">
      <button class="btn btn--ghost jny__back" data-action="back">← ${esc(backLabel())}</button>
      <div class="jny__head"><h1>Journey: ${esc(GOALS[e.goal].name.toLowerCase())}</h1><span>${esc(NAMES.places[e.place] ?? districtName(e.district))}</span></div>
      <div class="jny__stage" role="img" aria-label="${esc(`${crewOf(e).map((o) => o.handle).join(', ')} ${cutOpen(e) ? `on the way through ${NAMES.placesInText[e.place]}` : `on the road in ${NAMES.districtsInText[e.district]}`}`)}"></div>
      <div class="jny__side">
        <ol class="road jny__days" style="--days:${e.days}" aria-label="Day ${day} of ${e.days}">${strip}</ol>
        <p class="jny__facts"><span>${day ? `Day ${day} of ${e.days}` : 'Leaving today'}</span><span class="jny__late">${carry ? `${e.said ? 'They had' : 'Carrying'} ${esc(carry)}` : e.said ? '' : 'Carrying nothing yet'}</span></p>
        ${crewStrip(crewOf(e))}
        ${inMaze(e) ? feelsLine() : aboard(e) ? shipLine(e) : ''}
      </div>
      <div class="jny__log">
        ${call}${crossing}${e.said ? `<div class="jny__later jny__over"><p>They were driven off, and they are home.</p>${keyBtn('Read the report', `data-action="journey-report" data-id="${esc(e.id)}"`)}</div>` : ''}
        ${days.map((l, i) => `<p class="is-${l.mark} ${i >= lateFrom ? 'jny__later' : ''}"><b>Day ${l.day}${l.word ? ` · ${esc(l.word)}` : ''}</b> ${esc(l.text)}</p>`).reverse().join('') || '<p class="muted">They set out today. The first news comes in tomorrow.</p>'}
        ${e.waiting || e.said ? '' : `<button class="linkbtn" data-action="exp-pull" data-id="${esc(e.id)}">Bring them home with what they are carrying</button>`}
      </div>
    </section>`;
}

// ---- the scene -----------------------------------------------------------------------------------------

let scene = null; // the one on the page
/** After every draw: put the running scene back in its page, start a new one, or stop it. A no-op where there is no page to stand on. */
export function mountJourney(root) {
  const page = root?.querySelector?.('.jny'); const e = page && journeyOf(page.dataset.journey);
  if (!e || typeof requestAnimationFrame !== 'function') { scene?.stop(); scene = null; return; }
  const show = playing(e);
  const key = JSON.stringify([e.id, state.day, e.waiting, show?.day ?? 0, crewOf(e).map((o) => [o.id, o.condition.injury])]);
  const box = page.querySelector('.jny__stage');
  // Beaten and seen, they have run off, and don't come back into the yard at the next draw.
  if (scene?.key !== key && !(e.said && !show && scene?.id === e.id)) { const run = scene?.id === e.id ? scene.run() : 0; scene?.stop(); scene = cutOpen(e) ? maze(e, show, key) : play(e, show, key, run); }
  scene.page = page;
  box.replaceWith(scene.box); scene.box.setAttribute('aria-label', box.getAttribute('aria-label'));
}

/** The fight has been seen: it won't start again by itself, and asked for again it is a new scene (so its key goes). */
function seen(e, f) { watched.add(`${e.id}|${f.day}`); if (again?.id === e.id) again = null; if (scene) scene.key = ''; scene?.page?.classList.remove('is-playing'); }
/** In the Nines and aboard the Lucky Tide, the way through it instead of a street (ui/ninesMaze.js, ui/luckyTide.js). */
const maze = (e, show, key) => (aboard(e) ? playShip : playMaze)(e, { show, key, again: again?.id === e.id,
  over: (f) => {
    seen(e, f); const it = scene;
    if (f.last && !f.beaten && !calm()) setTimeout(() => { if (it && scene === it && it.page?.isConnected) mountJourney(it.page.parentNode); }, 1700); // the yard is won: out over the roofs
  },
  gone: (it) => { if (scene === it) scene = null; } });

function play(e, show, key, run0) {
  const street = streetOf(state.seed, e.id, e.district);
  const stage = streetStage({ district: e.district, ...street, skip: show && 'data-journey-skip', gone: () => { if (scene?.box === box) scene = null; } });
  const { box, $, body, say, hear, put } = stage; const fx = $('.jny__fx');
  const still = calm(); const home = e.fights.length > 0 && !nextFight(e) && !show; // the big fight is won: the other way, with the prize
  const last = e.waiting ? nextFight(e) : null;

  // ---- who is there
  const ops = e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const hurt = (o) => ({ healthy: 0, light: 0.45 }[o.condition.injury] ?? 1);
  // In a fight, those who stood in it; on the road everyone, the worst hurt at the back.
  const fighters = show ? show.replay.crew.map((id) => ops.find((o) => o.id === id) ?? null) : null;
  const walking = [...ops].sort((a, b) => hurt(a) - hurt(b));
  const AHEAD = [238, 158, 78], BACK = [330, 410, 490]; const slots = home ? BACK : AHEAD; // whoever leads runs in front, either way
  const crew = walking.map((o, i) => {
    const f = body(o, ...armed(o), [0.5, 0.05, 0.95][i % 3], slots[i], home ? -1 : 1);
    return Object.assign(f, { op: o, i, slot: slots[i], tired: hurt(o), limp: show ? 0 : hurt(o) });
  });
  const ours = fighters?.map((o) => (o ? crew.find((f) => f.op === o) : null));
  let foes = [];
  function addFoe(kind, n) {
    const free = [0, 1, 2, 3, 4, 5, 6].find((k) => !foes.some((f) => !f.out && f.place0 === k)) ?? 0;
    const f = stage.foe(kind, hash(`${e.id}|${n}`) % 997, n, [0.15, 0.85, 0.5][free % 3], stage.W + 90 + (n % 3) * 30);
    foes.push(Object.assign(f, { foe: true, kind, slot: stage.W - 62 - free * 62, place0: free })); aim(f);
    return f;
  }

  // ---- the clock and what happens on it
  let clock = 0, runTo = home ? -1 : 1, run = still ? 0 : run0 || runTo, travel = hash(e.id) % 900, waits = [], shots = [], npc = null;
  const after = (s, fn) => waits.push({ at: clock + s, fn });
  const aim = (f) => { if (f.hold) f.pose({ gx: f.hold.aim[0], gy: f.hold.aim[1], ga: f.hold.aim[2], rr: 5, legN: 34, legNk: 30, legF: -30, legFk: 12, head: 2 }, 300); };
  const chest = (f) => [f.x, f.y - (f.machine ? f.high + f.size * 0.45 : 78)];
  const muzzle = (f) => (f.machine ? [f.x - f.size * 0.3, chest(f)[1]] : f.at(f.muz));
  function drop(f) { f.out = true; f.clip = null; if (!f.machine) { f.pose(LYING, 120); f.el.classList.add('is-shut'); } }
  function attack(a, b, how, theirs) { // how: 0 missed, 1 hit, 2 down
    if (!a || !b) return;
    const land = () => { if (how === 2) { drop(b); hear(theirs ? 'down' : 'crit', b, theirs); } else if (how) { b.act([[0, { rr: -14, head: -12 }, 1200]], 0.12); hear(theirs ? 'hitUs' : 'hitThem', b, theirs); } };
    if (!a.machine && a.close) { a.dash = b.x - a.face * 74; after(0.16, () => { a.act(PUNCH, 0.14); land(); }); after(0.34, () => { a.dash = null; }); return; }
    const q = chest(b); shots.push({ p: muzzle(a), q: how ? q : [q[0] + (theirs ? -60 : 60), q[1] - 46], t: clock });
    a.act(a.hold ? [[0, { gx: a.hold.aim[0] - 8, ga: a.hold.aim[2] - 12, rr: 0 }, 1400]] : [], 0.08); hear(SOUND[a.held] ?? 'pistol', a, theirs); land();
  }

  function fight(f) {
    // Whoever is too badly hurt to stand in it keeps back.
    for (const c of crew) { if (ours.includes(c)) aim(c); else c.slot = 20; }
    runTo = 0;
    after(playRounds(f.replay, ours, { after, attack, drop, aim, from: 1.3, add: addFoe, flee: (x) => { x.fled = true; x.face = 1; x.base = null; } }), () => finish(f));
  }
  /** The fight is over: up they get, the log says so, and on they run. */
  function finish(f) {
    waits = []; $('.jny__skip')?.remove(); seen(e, f);
    for (const x of foes) if (!x.out) { if (f.through) x.stay = true; else { x.fled = true; x.face = 1; x.base = null; } }
    const [c1, c2] = [crew.filter((c) => !c.out), crew.filter((c) => c.out)];
    for (const c of [...c1, ...c2]) { c.out = false; c.dash = null; c.base = null; c.clip = null; c.limp = c.tired; c.slot = slots[c.i]; c.el.classList.remove('is-shut'); }
    say(f.through ? 'Got through' : 'Fight won', f.through ? '#f2d541' : '#3de8d8'); hear(f.through ? 'lose' : 'win', crew[0] ?? { x: 0 }, false);
    after(1.1, () => { runTo = !nextFight(e) ? -1 : 1; if (runTo < 0) for (const c of crew) { c.face = -1; c.slot = BACK[c.i]; } });
  }
  if (show && !still) { fight(show); $('.jny__skip').addEventListener('click', () => { for (const x of foes) if (!x.out) x.stay = false; finish(show); }); }
  else if (show) finish(show); // motion off: only how it came out
  else if (last) { // the big fight has come: they stand and wait for the word
    runTo = 0; last.waves[0].slice(0, 4).forEach((kind, n) => addFoe(kind, n)); for (const c of crew) aim(c);
    if (still) for (const f of foes) f.x = f.slot;
  } else if (!home && !still) {
    const l = e.log.findLast((x) => x.day === state.day - e.startDay && !x.fight);
    const [m] = l ? markDays([l], 'trip') : [];
    if (m && l.day > 1 && !l.quiet) { // a day that brought something: they stop for it
      if (m.mark === 'lead') { npc = body(person(`npc-${e.id}-${l.day}`, 'npc'), 'fists', '', -0.25, stage.W + 60, -1); npc.pose(CASUAL); }
      after(npc ? (stage.W + 60 - 330) / 290 : 0.8, () => { runTo = 0; say(m.word.replace(/ \d+$/, ''), m.mark === 'lead' ? '#3de8d8' : '#e9ecf1'); after(2.4, () => { runTo = 1; }); });
    }
  }

  // ---- a frame
  function step(dt) {
    clock += dt; for (const w of waits.filter((x) => x.at <= clock)) { if (!waits.includes(w)) continue; waits.splice(waits.indexOf(w), 1); w.fn(); }
    run += (runTo - run) * Math.min(1, dt * 5); if (Math.abs(run - runTo) < 0.01) run = runTo; if (still) run = 0;
    const slow = 1 - 0.3 * Math.max(0, ...crew.map((f) => f.limp)), v = 290 * run * slow; travel += v * dt;
    stage.pass(travel);
    for (const f of crew) {
      const to = f.dash ?? f.slot + Math.sin(clock * 0.7 + f.i * 2) * 7 * Math.abs(run); f.x += (to - f.x) * Math.min(1, dt * (f.dash != null || f.close ? 14 : 2.2));
      f.run = still || f.out ? 0 : Math.min(1, Math.abs(run)) * 0.62 * slow;
    }
    for (const f of foes) {
      if (f.out || f.stay) { f.x -= v * dt; if (f.machine && f.out) f.sink = Math.min(1, f.sink + dt * 3); f.run = 0; }
      else if (f.fled) { f.x += (330 - v) * dt; f.run = 0.62; }
      else { const d = f.slot - f.x; f.x += Math.sign(d) * Math.min(Math.abs(d), 260 * dt); f.run = Math.abs(d) > 3 ? 0.55 : 0; }
    }
    foes = foes.filter((f) => { if (f.x > -160 && f.x < stage.W + 260) return true; f.el.remove(); f.sh.remove(); return false; });
    if (npc) { npc.x -= v * dt; if (npc.x < -120) { npc.el.remove(); npc.sh.remove(); npc = null; } }
    put([...crew, ...foes, npc], dt, clock);
    const had = shots.length; shots = shots.filter((b) => clock - b.t < 0.13); const P = ([x, y]) => [(x * stage.K).toFixed(1), ((y + stage.BASE) * stage.K).toFixed(1)];
    if (had || shots.length) fx.innerHTML = shots.map((b) => { const p = P(b.p), q = P(b.q); return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="#ffe9a8" stroke-width="2.5"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffcf5a"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff"/>`; }).join('');
  }
  stage.start(step);
  return { key, id: e.id, box, page: null, run: () => run, stop: stage.stop };
}
