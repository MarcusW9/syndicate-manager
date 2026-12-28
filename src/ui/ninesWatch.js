// Jobs › Side: keeping order in the Nines (2026-12-28, core/nines.js): the card with who is there and what they sent back, and the page where
// the player picks who stays. The page is on the side plan's home (V.sidePlan.nines) and looks like a post's (ui/jobs.js renderPostPlan).
import { keyBtn } from './keybtn.js';
import { ninesOf, watchOdds, canWatch, troubleUntil, weekday } from '../core/nines.js';
import { WATCH } from '../data/ninesWatch.js';
import { availability } from '../core/crew.js';
import { money } from '../core/money.js';
import { esc, infoButton, infoText, face, statName, statusChip, riskBadge } from './shared.js';
import { state, backLabel, V } from './view.js';
import { logDetails } from './today.js';

const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

/** The card on Jobs › Side, once Auntie Fung has asked. */
export function renderNinesCard() {
  const n = ninesOf(state);
  if (!n.open) return '';
  const there = ops(n.crewIds), last = n.log.at(-1);
  return `
      <h2>The Nines</h2>
      <div class="infoline"><p class="muted small">Keep runners here to clear the Silver Fan's loan collectors off the stairs.</p>${infoButton('nines', 'About the Nines')}</div>
      ${infoText('nines', `Runners here handle things on their own until you bring them home. About once a week the Silver Fan sends a boss, and you can send a crew on a journey to fight them. With runners here, you get more days to send it.`)}
      <div class="postsout ninescard"><div class="ctpost">
        <div class="ctpost__top"><strong>${there.length ? esc(there.map((o) => o.handle).join(' and ')) : 'Nobody is there'}</strong><span class="ctpost__faces">${there.map((o) => face(o, 'sm')).join('')}</span></div>
        ${there.length ? `<p class="small muted">Until you bring them home · ${money(n.owed)} so far this week</p>
        ${last ? `<p class="small ctpost__log ctpost__log--${esc(last.tone)}">${esc(last.text)}</p>${logDetails(n.log)}` : '<p class="small muted">The first news comes in tomorrow.</p>'}` : ''}
        <button class="btn btn--ghost btn--small" data-action="nines-open">${there.length ? 'Change who is there' : 'Pick who goes'}</button>
      </div></div>`;
}

/** Who stays in the Nines: the slots across the top, then whoever is free, the best fit first. */
export function renderNinesPlan() {
  const now = ninesOf(state).crewIds, picked = ops(V.sidePlan.crew), odds = watchOdds(state, V.sidePlan.crew);
  const fit = (op) => WATCH.stats.reduce((n, st) => n + (op.stats[st] ?? 0), 0), full = picked.length >= WATCH.slots;
  const reads = (op) => WATCH.stats.map((st) => `${statName(st)} ${op.stats[st]}`).join(' · ');
  const bench = state.crew.filter((op) => !op.freelance && !V.sidePlan.crew.includes(op.id)).sort((a, b) => fit(b) - fit(a));
  const slots = Array.from({ length: WATCH.slots }, (_, i) => picked[i] ?? null);
  const label = same(V.sidePlan.crew, now) ? (now.length ? 'No change' : 'Pick someone') : picked.length ? (now.length ? 'Change who is there' : `Send ${picked.length}`) : 'Bring them home';
  return `
    <section class="panel postplan">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>Keep order in the Nines</h1>
      <p class="muted">Old Town · as long as you like · up to ${WATCH.slots} runners</p>
      <p class="body">The Silver Fan's loan collectors wait on the stairs and charge everyone who passes. Leave runners here to keep the stairs clear.</p>
      <div class="riskcard">
        <p><strong>On a good day:</strong> ${money(WATCH.pay)} a runner, paid on Sunday. Now and then a neighbour gives them a piece of gear instead.</p>
        <p><strong>On a bad day:</strong> no pay, and once in a while a light injury. Nothing worse can happen here.</p>
        <p class="muted small">They use and train a different stat each day: ${WATCH.stats.map(statName).join(', ').replace(/, ([^,]*)$/, ' or $1')}. Runners learn less here than on a job and earn no fame, and they can't go on jobs until you bring them home.</p>
      </div>
      <h2>In the Nines</h2>
      <div class="slotchips postslots">
        ${slots.map((op, i) => (op
    ? `<button class="slotchip slotchip--on" data-action="nines-remove" data-id="${esc(op.id)}" aria-label="${esc(op.handle)} stays in the Nines. Tap to take them off.">${face(op, 'sm')}<b>${esc(op.handle)}</b><small>${reads(op)}</small></button>`
    : `<div class="slotchip" aria-label="Slot ${i + 1}: empty"><b>+ Slot ${i + 1}</b><small>${i === 0 ? 'Pick below' : 'Optional'}</small></div>`)).join('')}
      </div>
      <h2>Free to send</h2>
      <ul class="list postbench">
        ${bench.map((op) => {
          const ok = canWatch(state, op);
          return `<li><button class="row postpick" data-action="nines-add" data-id="${esc(op.id)}" ${ok && !full ? '' : 'disabled'}>
              ${face(op, 'sm')}
              <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted">${esc(op.role)}</span><br><span class="small">${reads(op)}</span></span>
              <span class="row__meta">${ok ? (full ? '<span class="muted small">Slots full</span>' : '<span class="small">Add</span>') : statusChip(availability(state, op))}</span>
            </button></li>`;
        }).join('')}
      </ul>
    </section>
    <div class="planbar">
      <div class="planbar__read">
        ${odds ? riskBadge(odds.risk) : '<span class="risk risk--none">nobody</span>'}
        <span class="planbar__why">${odds ? `${Math.round(odds.chance * 100)}% chance of a good day` : now.length ? 'Everyone comes home today' : `Pick up to ${WATCH.slots}`}</span>
      </div>
      ${keyBtn(label, 'data-action="nines-set"', { disabled: same(V.sidePlan.crew, now) })}
    </div>`;
}

/** Jobs › Journeys while the Silver Fan pushes back: that the Nines can be picked, and until when. */
export function troubleLine() {
  const until = troubleUntil(state);
  return until == null ? '' : `<p class="ninestrouble"><strong>Trouble in the Nines.</strong> The White Paper Fan, one of the Silver Fan's bosses, is coming in person. You have until ${esc(weekday(until))} to send a crew: pick the Nines under Where on any journey.</p>`;
}
