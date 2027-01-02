// Jobs › Trips: journeys (2026-12-24, core/expeditions.js; expeditions before). The crews out on our own errands, each with its latest log
// line and the whole log on tap, then the goals to send a crew after; and the plan screen (goal, district, who goes, the road's fights and
// the big one's risk). Planned on the side plan's home (V.sidePlan.expGoal), like posts.

import { keyBtn } from './keybtn.js';
import { GOALS, GOAL_ORDER, EXPEDITION, EXPEDITION_DISTRICTS, EXPEDITION_PLACES } from '../data/expeditions.js';
import { feelsLine } from './journey.js';
import { TIDES } from '../data/luckyTide.js';
import { shipSeen, specialSeen } from '../core/luckyTide.js';
import { expeditionsOut, expeditionOdds, canSend, placeOpen } from '../core/expeditions.js';
import { availability } from '../core/crew.js';
import { statIcon } from './icons.js';
import { esc, infoButton, infoText, face, statName, districtName, statusChip, riskBadge } from './shared.js';
import { state, backLabel, V } from './view.js';
import { NAMES } from '../config/names.js';
import { outRows, tripRow } from './outrows.js';

const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);

/** Jobs › Expeditions: who is out, then the goals. */
export function renderExpeditions() {
  const out = expeditionsOut(state);
  return `
      <h2>Journeys</h2>
      <div class="infoline"><p class="muted small">Send your runners after something the tong wants, and they will fight for it along the way.</p>${infoButton('expeditions', 'About journeys')}</div>
      ${infoText('expeditions', `Up to ${EXPEDITION.maxCrew} runners go to one district for a week or more, after a weapon, cash or a recruit, with a fight every other day. Your crew always gets through the small fights on the street, but runners can be hurt, and the wounds stay with them. The last fight is the big one, and what they came for is behind it. Your crew calls you before it, so you can go in and watch, let them fight it, or bring them home. If you bring them home, they keep everything they picked up, but if they are driven off, they lose half of it. No client pays for a journey, and it earns no fame.`)}
      ${outRows(out.map(tripRow), 'Out on a journey')}
      <ul class="list list--cols sidelist">
        ${GOAL_ORDER.map((id) => {
          const g = GOALS[id];
          return `<li>
            <button class="row siderow" data-action="exp-open" data-id="${esc(id)}">
              <strong class="siderow__reward siderow__reward--money">${esc(g.name)}</strong>
              <span class="siderow__meta">${g.fights.length} fights · ${g.days} days</span>
              <span class="siderow__sub">${esc(g.met)}<br>${g.stats.map(statIcon).join('')}</span>
            </button>
          </li>`;
        }).join('')}
      </ul>`;
}

/** Aboard the Lucky Tide: low or high water, and how much of the ship is known. */
function tidePick(p) {
  const { found, of } = shipSeen(state), rare = specialSeen(state);
  return `<p class="muted small">The ship’s rooms never move, and any you’ve seen stay visible on later journeys. ${found ? `Your tong has seen ${found} of ${of} rooms and found ${rare.found} of ${rare.of} special rooms, which each give a reward the first time your crew finds them.` : 'Nobody in your tong has been aboard yet.'}</p>
      <h2>The tide</h2>
      <div class="expwhere" role="group" aria-label="The tide">${Object.entries(TIDES).map(([id, t]) => `<button class="seg ${p.tide === id ? 'is-on' : ''}" data-action="exp-tide" data-id="${id}" aria-pressed="${p.tide === id}">${esc(t.name)}</button>`).join('')}</div>
      <p class="muted small">${esc(TIDES[p.tide]?.what ?? 'If you don’t pick a tide, your crew will choose for you.')}</p>`;
}

/** Sending a crew: the goal, where, who goes, and the read (how likely the goal is met). */
export function renderExpeditionPlan() {
  const p = V.sidePlan;
  const g = GOALS[p.expGoal];
  const picked = ops(p.crew);
  const odds = picked.length ? expeditionOdds(state, p.expGoal, p.crew, p.district, p.place) : null;
  const can = canSend(state, p.expGoal, p.district, p.crew, p.place);
  const there = EXPEDITION_PLACES[p.place];
  const shown = ['combat', ...g.stats.filter((st) => st !== 'combat')]; // a journey is fights first
  const fit = (op) => 2 * Math.max(op.stats.combat ?? 0, op.stats.closeCombat ?? 0) + g.stats.reduce((n, st) => n + (op.stats[st] ?? 0), 0) / g.stats.length;
  const bench = state.crew.filter((op) => !op.freelance && !p.crew.includes(op.id)).sort((a, b) => fit(b) - fit(a));
  const full = picked.length >= EXPEDITION.maxCrew;
  return `
    <section class="panel postplan">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>Journey: ${esc(g.name.toLowerCase())}</h1>
      <p class="muted">${g.days} days away · ${g.fights.length - 1} small fights and a big one · up to ${EXPEDITION.maxCrew} runners</p>
      <p class="body">${esc(g.pitch)}</p>
      <div class="riskcard">
        <p><strong>If they win the big fight:</strong> you get ${esc(g.met)}.</p>
        <p><strong>On the way:</strong> they pick up cash and gear from the fights they win. They always get through the small ones, but not always unhurt. Bring them home whenever you like and they keep it all. If the big fight beats them, they lose half.</p>
        <p class="muted small">On the days between fights they use ${g.stats.map(statName).join(', ')}. A good day means one enemy fewer in the next fight, and a bad one can mean one more. Wounds stay with them, and a badly hurt runner sits out the rest.</p>
      </div>
      <h2>Where</h2>
      <div class="expwhere" role="group" aria-label="District">
        ${EXPEDITION_DISTRICTS.map((d) => `<button class="seg ${!there && p.district === d ? 'is-on' : ''}" data-action="exp-district" data-id="${esc(d)}" aria-pressed="${!there && p.district === d}">${esc(districtName(d))}</button>`).join('')}
        ${Object.keys(EXPEDITION_PLACES).filter((id) => placeOpen(state, id)).map((id) => `<button class="seg ${p.place === id ? 'is-on' : ''}" data-action="exp-district" data-id="${esc(id)}" aria-pressed="${p.place === id}">${esc(NAMES.places[id])}</button>`).join('')}
      </div>
      ${there ? `<p class="body">${esc(there.pitch)} ${esc(there.more[p.expGoal])}</p>${p.place === 'nines' ? feelsLine() : p.place === 'luckyTide' ? tidePick(p) : ''}` : ''}
      ${odds ? `<h2>The road</h2>
      <ol class="road" style="--days:${g.days}" aria-label="${g.days} days, with fights on days ${odds.fights.map((f) => f.day).join(', ')}">
        ${Array.from({ length: g.days }, (_, i) => { const f = odds.fights.find((x) => x.day === i + 1); return `<li class="${f ? `is-fight ${f.last ? 'is-last' : ''}` : ''}">${f ? odds.counts[odds.fights.indexOf(f)] : ''}</li>`; }).join('')}
      </ol>
      <p class="muted small">Each number marks a fight and how many enemies come. The last is the big one.${p.place === 'nines' ? ' One of the small fights is with a gang that wants a toll. The evening before, you can choose on the journey’s page whether to fight, pay or find a way round.' : ''}</p>${p.place === 'luckyTide' ? `<p class="muted small">One small fight is with wreckers who want money to let your crew through. Between fights, your crew may find a stuck door or a neighbour needing help. Any choices will appear on the journey’s page the evening before.</p>` : ''}
      <p class="road__read"><span>The big fight, if nobody is hurt by then ${riskBadge(odds.last.risk)}</span></p>` : ''}
      <h2>Who goes</h2>
      ${picked.length ? `<div class="slotchips postslots">${picked.map((op) => `<button class="slotchip slotchip--on" data-action="exp-remove" data-id="${esc(op.id)}" aria-label="${esc(op.handle)} is going. Tap to take them off.">${face(op, 'sm')}<b>${esc(op.handle)}</b><small>${shown.map((st) => `${statName(st)} ${op.stats[st]}`).join(' · ')}</small></button>`).join('')}</div>` : ''}
      <ul class="list postbench">
        ${bench.map((op) => {
          const a = availability(state, op);
          return `<li><button class="row postpick" data-action="exp-add" data-id="${esc(op.id)}" ${a.ok && !full ? '' : 'disabled'}>
              ${face(op, 'sm')}
              <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted">${esc(op.role)}</span><br><span class="small">${shown.map((st) => `${statName(st)} ${op.stats[st]}`).join(' · ')}</span></span>
              <span class="row__meta">${a.ok ? (full ? '<span class="muted small">Full</span>' : '<span class="small">Add</span>') : statusChip(a)}</span>
            </button></li>`;
        }).join('')}
      </ul>
    </section>
    <div class="planbar">
      <div class="planbar__read">
        ${odds ? riskBadge(odds.last.risk) : '<span class="risk risk--none">nobody yet</span>'}
        <span class="planbar__why">${esc(odds ? 'The big fight\'s risk, if nobody is hurt by then' : `Pick up to ${EXPEDITION.maxCrew}`)}</span>
      </div>
      ${keyBtn(can.ok ? `Send ${picked.length}` : can.reason, 'data-action="exp-send"', { disabled: !can.ok })}
    </div>`;
}
