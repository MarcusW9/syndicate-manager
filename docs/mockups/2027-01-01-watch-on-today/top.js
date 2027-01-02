// The mockup's own part: the window on Today that shows whoever is out. Everything in it is the game's (mountNines, mountJourney); only this box is new.
import { ninesOf, dayIn, bagWorth } from '../../../src/core/nines.js';
import { expeditionsOut, expeditionById } from '../../../src/core/expeditions.js';
import { pointCost } from '../../../src/core/development.js';
import { ratedStat } from '../../../src/core/crew.js';
import { RUN } from '../../../src/data/ninesRun.js';
import { money } from '../../../src/core/money.js';
import { NAMES } from '../../../src/config/names.js';
import { esc, face, statName } from '../../../src/ui/shared.js';
import { keyBtn } from '../../../src/ui/keybtn.js';
import { isJourneyCall } from '../../../src/ui/messages.js';
import { state, V } from '../../../src/ui/view.js';
import OUTSIDE from '../../../src/ui/art/block/look-nines-outside.webp';

export const look = { version: 'a', open: false, bar: '' };
const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
/** The stat each runner there is closest to raising, as a bar: whole points come weeks apart, so without this a run seems to teach nothing. */
function learning(crew) {
  return crew.map((o) => {
    const near = RUN.stats.filter((st) => o.stats[st] < 20).map((st) => ({ st, part: Math.min(1, (o.progress?.[st] ?? 0) / pointCost(o.stats[st], o.potential?.[st] ?? o.stats[st])) })).sort((a, b) => b.part - a.part)[0];
    return near ? `<li><b>${esc(o.handle)}</b><span>${esc(statName(near.st))}, now ${ratedStat(o, near.st)}</span><i role="img" aria-label="${Math.round(near.part * 100)}% of the way"><u style="width:${(near.part * 100).toFixed(1)}%"></u></i></li>` : '';
  }).join('');
}

/** Everywhere somebody is, to look in on: whoever is calling first. */
function places() {
  const n = ninesOf(state), list = [];
  if (n.crewIds.length) {
    const d = dayIn(state);
    list.push({ id: 'nines', name: 'The Nines', crew: ops(n.crewIds), line: 'Yours once they are home', carry: bagWorth(n.bag), finds: !!(n.bag.items.length || n.bag.word || n.bag.lead), see: 'See the run', grew: d ? learning(ops(n.crewIds)) : '', open: 'data-action="nines-open"' });
  }
  for (const x of expeditionsOut(state)) {
    const e = expeditionById(state, x.id);
    list.push({ id: x.id, name: NAMES.places[e.place] ?? NAMES.districts[e.district], crew: ops(x.crewIds), line: x.day ? `Day ${x.day} of ${x.days}` : 'They set out today', carry: e.haul.cash, finds: e.haul.items.length > 0, see: 'See journey', grew: '', calling: x.waiting, open: `data-action="journey-open" data-id="${esc(x.id)}"` });
  }
  return list.sort((a, b) => !!b.calling - !!a.calling);
}

export function top() {
  if (look.version === 'now') return '';
  const all = places();
  if (!all.length) return `${look.bar}<section class="wt is-empty" aria-label="Your runners"><div class="wt__still" style="background-image:url('${OUTSIDE}')"></div>
    <div class="wt__foot"><div><h1>Nobody is exploring</h1><p>Send up to three runners into the Nines, a block of tenements in Old Town. You can watch them here, and they bring back what they find.</p></div>${keyBtn('Pick who goes', 'data-action="nines-open"')}</div></section>`;
  const on = all.find((p) => p.id === V.wt) ?? all[0];
  const tabs = `<div class="wt__tabs" role="group" aria-label="Who to watch">${all.map((p) => `<button data-wt="${esc(p.id)}" aria-pressed="${p === on}" class="${p.calling ? 'is-calling' : ''}">${p.calling ? '<i aria-hidden="true"></i>' : ''}${esc(p.name)}${p.calling ? '<span class="sr-only"> needs you</span>' : ''}</button>`).join('')}<button class="wt__send" data-action="goto" data-id="jobs:${all.some((p) => p.id === 'nines') ? 'expeditions' : 'side'}" aria-label="Send more runners">+ Send runners</button></div>`;
  const stage = on.id === 'nines' ? '<div class="ninesview" role="img" aria-label="Runners exploring the Nines"></div>' : `<div class="jny is-maze" data-journey="${esc(on.id)}"><div class="jny__stage" role="img" aria-label="Runners on a journey"></div></div>`;
  return `${look.bar}<section class="wt ${on.calling ? 'is-calling' : ''}" aria-label="Your runners out there">${tabs}<div class="wt__stage">${stage}</div>
    <div class="wt__foot"><div class="wt__who"><span class="wt__faces"${on.calling ? ' hidden' : ''}>${on.crew.map((o) => face(o, 'sm')).join('')}</span>
      <p><b>${on.calling ? 'The big fight is next' : on.carry ? `Carrying ${money(on.carry)}` : on.finds ? 'Carrying finds' : 'Carrying nothing yet'}</b><span>${on.calling ? 'Do they fight or come home?' : on.id === 'nines' && !on.carry && !on.finds ? '' : esc(on.line)}</span></p></div>
      ${on.calling ? keyBtn('Answer', on.open) : `<button class="btn btn--ghost" ${on.open}>${on.see}</button>`}</div>
    ${on.grew ? `<h2 class="wt__near">The stat each runner is closest to raising</h2><ul class="wt__grew">${on.grew}</ul>` : ''}</section>`;
}

/** Needs you under the window. A journey's call is in the window already. Version B keeps the rest to one line until it is tapped. */
export function needs(answers, draw) {
  look.bar = '';
  if (look.version === 'now') return draw(answers);
  const rest = answers.filter((m) => !isJourneyCall(m)), html = draw(rest), calm = html.includes('dsp-needs is-calm') || html.includes('dsp-needs  is-calm');
  if (rest.length < answers.length && calm) return html.replace(/<section class="dsp-needs[\s\S]*?<\/section>/, '');
  if (look.version === 'a') return html;
  if (calm) return html.replace(/<section class="dsp-needs[\s\S]*?<\/section>/, '');
  const n = Math.max(1, rest.length), one = n === 1 && html.match(/dsp-urgent__title">([^<]*)</)?.[1]; // one thing: say what it is
  look.bar = `<button class="wt__bar" data-wt-open aria-expanded="${look.open}"><b>${one || `${n} ${n === 1 ? 'thing needs' : 'things need'} you`}</b><span>${look.open ? 'Hide' : 'Show'}</span></button>${look.open ? html : ''}`;
  return '';
}
