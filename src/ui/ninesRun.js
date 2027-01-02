// Jobs › Side: exploring the Nines (2026-12-31, core/nines.js): the card with who is there and what they carry, and its page. With nobody there
// the page picks who goes and when they turn back; with a crew inside it shows the run, the bags and the log, and calls them home.
// The page is on the side plan's home (V.sidePlan.nines).
import { keyBtn } from './keybtn.js';
import { ninesOf, runOdds, canExplore, dayIn, zoneOn, cameFrom, newsOf, bagRoom, bagWorth } from '../core/nines.js';
import { RUN, BACKS, ZONES } from '../data/ninesRun.js';
import { availability } from '../core/crew.js';
import { mentoring } from '../core/development.js';
import { itemName } from '../core/gear.js';
import { INTEL_BONUS } from '../core/sidetasks.js';
import { NAMES } from '../config/names.js';
import { money } from '../core/money.js';
import { esc, infoButton, infoText, face, statName, statusChip, riskBadge } from './shared.js';
import { state, backLabel, openInfo, V } from './view.js';
import { logDetails } from './today.js';
import { playRoam } from './ninesMaze.js';

const OUTSIDE = new URL('./art/block/look-nines-outside.webp', import.meta.url).href; // the whole block from the air, from scripts/make-nines-outside.mjs
const INSIDE = new URL('./art/block/look-nines-inside.webp', import.meta.url).href; // the maze's own block cut open, from scripts/make-nines-picture.mjs
/** The block cut open: all of it, or the part they are in; `text` lies over its foot. */
const picture = (zone, text = '') => `<div class="ninespic" data-zone="${zone}"><i style="background-image:url('${esc(zone === 'all' ? OUTSIDE : INSIDE)}')"></i>${text}</div>`;
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Everything there is to know, behind the (i) on the card and the page. */
const help = () => infoText('nines', `The squad starts in ${ZONES[0].name}, then reaches ${names(ZONES.slice(1).map((z, i) => `${z.name}${i ? ' after' : ''} ${z.from}${i ? '' : ' days after setting out'}`))}. Loot is worth more further in, but harder to find. Injuries are always light, but if an injured runner is hurt again before healing, the squad is driven out and loses half its loot. Exploring trains ${names(RUN.stats.map(statName))}, and rookies can learn faster beside a veteran.`);

const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
const names = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '');
const handles = (crew) => names(crew.map((o) => o.handle));
/** "5 days in · the workshops": not "Day 5", which the log uses for the game's own days */
const whereNow = () => { const d = dayIn(state); return d ? `${d} day${d > 1 ? 's' : ''} in · ${zoneOn(d).name}` : 'Just deployed'; };
const zoneNow = () => zoneOn(Math.max(1, dayIn(state))).id;
/** Who learns faster beside whom, as sentences. */
function guides(crew) {
  const by = new Map();
  for (const { op, mentors } of mentoring(crew)) by.set(mentors[0].handle, [...(by.get(mentors[0].handle) ?? []), op.handle]);
  return [...by].map(([mentor, xs]) => `Mentored by ${mentor}: ${names(xs)} learn${xs.length > 1 ? '' : 's'} 50% faster.`).join(' ');
}

/** How the last run went, with who was in it behind a tap on "Your last squad" (owner, 2027-01-02). A run from before then has its old words after the name. */
function lastRun(last, crew) {
  const id = 'nines-last', open = openInfo.has(id), rest = last.text.startsWith('Your squad ') ? last.text.slice('Your squad'.length) : `: ${last.text}`;
  return `<p class="small"><button class="whowas" data-action="info" data-id="${id}" aria-expanded="${open}">Your last squad</button>${esc(rest)}</p>
        ${open ? `<p class="small whowas__names">${crew.map((o) => `<span>${face(o, 'sm')}${esc(o.handle)}</span>`).join('')}</p>` : ''}`;
}

/** The card on Jobs › Side. */
export function renderNinesCard() {
  const n = ninesOf(state), there = ops(n.crewIds), last = n.log.at(-1);
  const again = ops(n.last?.crewIds ?? []);
  return `
      <h2>The Nines</h2>
      <div class="postsout ninescard">${picture(there.length ? zoneNow() : 'all')}<div class="ctpost">
        <div class="ctpost__top"><strong>${there.length ? esc(handles(there)) : 'Explore for loot'}</strong><span class="ctpost__faces">${there.map((o) => face(o, 'sm')).join('')}</span></div>
        ${there.length ? `<p class="small muted">${esc(whereNow())} · ${money(bagWorth(n.bag))} in loot</p>
        ${last ? `<p class="small ctpost__log ctpost__log--${esc(last.tone)}">${esc(last.text)}</p>` : '<p class="small muted">First update tomorrow</p>'}` : again.length ? lastRun(n.last, again) : ''}
        <button class="btn btn--ghost btn--small" data-action="nines-open">${there.length ? 'View squad' : 'Deploy squad'}</button>
      </div></div>`;
}

const backPicker = (now) => `
      <h2>Return on</h2>
      <div class="segmented" role="group" aria-label="Return on">
        ${Object.entries(BACKS).map(([id, b]) => `<button class="seg ${now === id ? 'is-on' : ''}" data-action="nines-back" data-id="${id}" aria-pressed="${now === id}"><strong>${esc(b.name)}</strong><span>${esc(b.what)}</span></button>`).join('')}
      </div>`;

// ---- watching them (2027-01-01): they stroll through the part of the block they are in, for as long as somebody looks. Nothing here decides anything.
/** What the day brought, as the scene shows it. */
function todays() {
  const n = newsOf(state), who = n && state.crew.find((o) => o.id === n.who);
  return who ? { ...n, t: n.got ? up(n.got) : n.tone === 'warn' ? `${who.handle}: light injury` : 'Nothing today' } : null;
}
let scene = null;
/** After every draw: put the running scene back in its page, start a new one, or stop it. */
export function mountNines(root) {
  const box = root?.querySelector?.('.ninesview'), n = ninesOf(state);
  if (!box || typeof requestAnimationFrame !== 'function') { scene?.stop(); scene = null; return; }
  const crew = ops(n.crewIds), key = JSON.stringify([n.since, state.day, crew.map((o) => [o.id, o.condition.injury])]);
  if (scene?.key !== key) {
    scene?.stop();
    scene = playRoam({ id: `run-${n.since}`, since: n.since, crewIds: n.crewIds, day: dayIn(state), zone: zoneNow(), came: cameFrom(dayIn(state)), where: up(whereNow()), news: todays(), pairs: mentoring(crew).map(({ op, mentors }) => [mentors[0].id, op.id]) }, { key, gone: (it) => { if (scene === it) scene = null; } });
  }
  box.replaceChildren(scene.box);
}

/** The page: the run if there is one, else who goes. */
export const renderNinesPlan = () => (ninesOf(state).crewIds.length ? renderRun() : renderPick());

function renderRun() {
  const n = ninesOf(state), crew = ops(n.crewIds), room = bagRoom(n), { bag } = n;
  const rows = [
    ...(bag.cash ? [['Cash', money(bag.cash)]] : []),
    ...bag.items.map((i) => [itemName(i), 'Goes to stash']),
    ...bag.things.map((x) => [x.name.charAt(0).toUpperCase() + x.name.slice(1), money(x.value)]),
    ...(bag.word ? [[`Rumour: ${NAMES.districtsInText?.[bag.word] ?? NAMES.districts[bag.word]}`, `+${INTEL_BONUS} on jobs there`]] : []),
    ...(bag.lead ? [['Rookie recruit', 'Goes to Leads']] : []),
  ];
  const hurt = crew.filter((o) => o.condition.injury !== 'healthy');
  return `
    <section class="panel postplan ninesrun">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>Exploring the Nines</h1>
      <div class="ninesview" role="img" aria-label="${esc(`${handles(crew)} exploring. ${up(whereNow())}.`)}"></div>
      <div class="slotchips postslots">${crew.map((op) => `<div class="slotchip slotchip--on">${face(op, 'sm')}<b>${esc(op.handle)}</b><small>${op.condition.injury === 'healthy' ? 'Fit' : 'Light injury'}</small></div>`).join('')}</div>
      ${hurt.length ? `<p class="small">If ${hurt.length > 1 ? 'an injured runner' : esc(hurt[0].handle)} is hurt again before healing, the squad is driven out and loses half its loot.</p>` : ''}
      ${guides(crew) ? `<p class="small muted">${esc(guides(crew))}</p>` : ''}
      <h2>Loot</h2>
      <p class="muted small">${room.used} of ${room.of} bag slots used. The loot is yours once the squad gets home.</p>
      ${rows.length ? `<ul class="list ninesbag">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}</ul>` : '<p class="small muted">No loot yet.</p>'}
      ${n.log.length ? `<h2>Latest update</h2><p class="small ctpost__log ctpost__log--${esc(n.log.at(-1).tone)}">${esc(n.log.at(-1).text)}</p>${logDetails(n.log)}` : ''}
      ${backPicker(n.back)}
    </section>
    <div class="planbar">
      <div class="planbar__read"><b>${money(bagWorth(bag))}</b><span class="planbar__why">in loot so far</span></div>
      ${keyBtn('Call squad home', 'data-action="nines-home"')}
    </div>`;
}

function renderPick() {
  const picked = ops(V.sidePlan.crew), odds = runOdds(state, V.sidePlan.crew), full = picked.length >= RUN.slots;
  const best = (op) => Math.max(...RUN.stats.map((st) => op.stats[st] ?? 0)), sum = (op) => RUN.stats.reduce((n, st) => n + (op.stats[st] ?? 0), 0);
  const read = (op) => { const st = RUN.stats.find((x) => op.stats[x] === best(op)); return `${op.tier.charAt(0).toUpperCase() + op.tier.slice(1)} · ${statName(st)} ${op.stats[st]}`; };
  const bench = state.crew.filter((op) => !op.freelance && !V.sidePlan.crew.includes(op.id)).sort((a, b) => canExplore(state, b) - canExplore(state, a) || sum(b) - sum(a));
  const slots = Array.from({ length: RUN.slots }, (_, i) => picked[i] ?? null), learns = guides(picked);
  return `
    <section class="panel postplan ninesrun">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>Explore the Nines</h1>
      ${picture('all')}
      <div class="infoline"><p>Send up to ${RUN.slots} runners to look for loot. They’ll keep going on their own, a little deeper every day, until they head home.</p>${infoButton('nines', 'How exploring works')}</div>
      ${help()}
      <h2>Squad</h2>
      <div class="slotchips postslots">
        ${slots.map((op, i) => (op
    ? `<button class="slotchip slotchip--on" data-action="nines-remove" data-id="${esc(op.id)}" aria-label="${esc(op.handle)} is in the squad. Tap to remove.">${face(op, 'sm')}<b>${esc(op.handle)}</b><small>${esc(read(op))}</small></button>`
    : `<div class="slotchip" aria-label="Slot ${i + 1}: empty"><b>+ Slot ${i + 1}</b><small>${i === 0 ? 'Add a runner' : 'Optional'}</small></div>`)).join('')}
      </div>
      ${learns ? `<p class="small muted">${esc(learns)}</p>` : ''}
      <h2>Your runners</h2>
      <ul class="list postbench">
        ${bench.map((op) => {
          const ok = canExplore(state, op);
          return `<li><button class="row postpick" data-action="nines-add" data-id="${esc(op.id)}" ${ok && !full ? '' : 'disabled'}>
              ${face(op, 'sm')}
              <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted">${esc(op.role)}</span><br><span class="small">${esc(read(op))}</span></span>
              <span class="row__meta">${ok ? (full ? '<span class="muted small">Squad full</span>' : '<span class="small">Add</span>') : statusChip(availability(state, op))}</span>
            </button></li>`;
        }).join('')}
      </ul>
      ${backPicker(V.sidePlan.back)}
    </section>
    <div class="planbar">
      <div class="planbar__read">
        ${odds ? riskBadge(odds.zones[0].risk) : '<span class="risk risk--none">No squad</span>'}
        <span class="planbar__why">${odds ? `${Math.round(odds.zones[0].chance * 100)}% chance of a good day` : `Add up to ${RUN.slots} runners`}</span>
      </div>
      ${keyBtn('Deploy squad', 'data-action="nines-send"', { disabled: !picked.length })}
    </div>`;
}
