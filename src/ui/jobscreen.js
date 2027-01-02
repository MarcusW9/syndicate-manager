// A job in progress: the watch screen's frame, call-ins, the finale, the direct buzz.
import { LEVEL_TEXT } from '../data/runnerLevel.js';
import { RANK_TEXT } from '../data/rank.js';
import { expeditionById } from '../core/expeditions.js';
import { keyBtn } from './keybtn.js';
import { heistEffects } from '../core/heists.js';
import { heistById } from '../data/heists.js';
import { callsFor } from '../core/lead.js';
import { planLeaders } from './board.js';
import { NAMES } from '../config/names.js';
import { portrait } from './art.js';
import { templateById } from '../core/jobs.js';
import { clientById } from '../core/clients.js';
import { APPROACHES } from '../core/crew.js';
import { money } from '../core/money.js';
import { CALL_IN, describeCritical, describePending, currentStep, describeCrisis, fillBrief, dyingLine } from '../core/mission.js';
import { rollDetailText } from './duel.js';
import { renderFightOrders } from './fightorders.js';
import { renderFightCallIn, renderFightRound } from './fightscreen.js';
import { ORDERS, decide, handsOffAllowed, needsPlayer, watchByDay } from '../core/autorun.js';
import { dayDone } from '../core/away.js';
import { OVERWATCH_KIT, canHoldAlone } from '../core/incidents.js';
import { renderWatch, chipText } from './watch.js';
import { renderDebrief } from './messages.js';
import { spoilsStrip } from './gear.js';
import { GRADUATION_LINES, GROWTH_LINES } from '../data/growthLines.js';
import { esc, riskBadge, riskWord, face, pickLine, statName } from './shared.js';
import { state, buzzLater, V } from './view.js';
import { askBackup, wayOutView } from './backupread.js';
import { committedClosed } from './hurt.js';

/** When the crew calls you in, and how they decide when they don't (core/autorun.js ORDERS). */
/** Call me to watch fights (2026-12-14, core/away.js fight call): a crew sent away calls when a fight starts. On by default. */
export const WATCH_FIGHTS = {
  on: { name: 'Call me to watch', desc: 'When a fight starts, they call you. You can watch it and give the orders, or let them fight it. If you carry on without answering, they fight it on their own.' },
  off: { name: 'They fight on their own', desc: 'They don\'t call you about fights. The report tells you how each one went.' },
};
/** The call-ins and orders as a sentence (2026-12-10: was "call me in: when it's risky · steady on their own"). */
export const ordersLine = (callIn, orders) => callIn === 'every' ? 'They call you in for every crisis.'
  : callIn === 'never' ? `They never call you in. ${ORDERS[orders].name} orders decide everything.`
  : `They follow ${ORDERS[orders].name} orders and call you ${CALL_IN[callIn].name.toLowerCase()}.`;

export function renderCallIns(t, days = t.days) {
  const orders = ORDERS[V.plan.orders] ? V.plan.orders : 'steady';
  const closed = committedClosed(V.plan); // a patched-up runner is on it (ui/hurt.js)
  const callIn = CALL_IN[V.plan.callIn] ? V.plan.callIn : 'risky';
  // The inside leader takes hard calls before calling you in (slice 3: by Leadership, core/lead.js callsFor; the fame rule is retired).
  const leadOp = state.crew.find((o) => o.id === planLeaders(V.plan, state.crew).inside);
  const lead = leadOp && callsFor(leadOp) ? { handle: leadOp.handle, calls: callsFor(leadOp) } : null;
  const canSend = handsOffAllowed(t);
  const mode = canSend && V.plan.mode !== 'live' ? 'away' : 'live';
  const byDay = watchByDay(state, state.jobs.find((j) => j.id === V.plan.jobId));
  const modes = { away: ['Send them', `They do the job over ${days === 1 ? 'the day' : `${days} days`}, and Today shows you what happened. They call you only when something is beyond their orders.`],
    live: byDay ? ['Watch each stop', `They go over ${days} days. They call you to each stop and to the job itself on its day, and you watch it on the map.`] : ['Watch live', 'You watch the whole job now, on the map.'] };
  // Folded to one line until tapped (2026-11-05): most players set these once and leave them.
  const fights = V.plan.watchFights === false ? 'off' : 'on';
  const summary = [canSend ? modes[mode][0] : 'Watch live (this one can\'t be sent off)', callIn === 'every' ? 'Call me in for every crisis' : callIn === 'never' ? 'Never call me in' : `Call me in ${CALL_IN[callIn].name.toLowerCase()}`, mode === 'away' ? (fights === 'on' ? 'Call me to watch fights' : 'Fights on their own') : '', callIn === 'every' ? '' : `${ORDERS[orders].name} orders`].filter(Boolean).join(' · ');
  const head = `<h2 class="foldh2"><button class="foldh2__btn" data-action="toggle-orders" aria-expanded="${V.ordersOpen}" aria-controls="plan-orders">
        <span>Orders</span><span class="foldh2__line" aria-hidden="true"></span><span class="foldh2__arrow" aria-hidden="true">▾</span></button></h2>`;
  if (!V.ordersOpen) {
    return `${head}
      <button class="orderline" data-action="toggle-orders" aria-expanded="false">${esc(summary)} <b>Change</b></button>
      ${lead && callIn === 'risky' ? `<p class="lead small"><strong>${esc(lead.handle)} leads</strong>: they take ${lead.calls === 1 ? 'one risky call' : `${lead.calls} risky calls`} themselves before calling you (never a twist or a pull-out: those are yours).</p>` : ''}`;
  }
  return `${head}
      <div id="plan-orders">
      <h3 class="orders__h">How</h3>
      ${canSend ? `<div class="segmented">
        ${Object.entries(modes).map(([k, [name, desc]]) => `
          <button class="seg ${mode === k ? 'is-on' : ''}" data-action="mode" data-id="${k}" aria-pressed="${mode === k}"><strong>${esc(name)}</strong><span>${esc(desc)}</span></button>`).join('')}
      </div>` : '<p class="muted small">This job can\'t be sent off on its own: you\'ll watch this one.</p>'}
      <h3 class="orders__h">Call me in…</h3>
      <div class="segmented">
        ${Object.entries(CALL_IN).map(([k, c]) => `
          <button class="seg ${callIn === k ? 'is-on' : ''}" data-action="callin" data-id="${k}" aria-pressed="${callIn === k}"><strong>${esc(c.name)}</strong><span>${esc(c.desc)}</span></button>`).join('')}
      </div>
      ${lead && callIn === 'risky' ? `<p class="lead small"><strong>${esc(lead.handle)} leads</strong>: they take ${lead.calls === 1 ? 'one risky call' : `${lead.calls} risky calls`} themselves before calling you (never a twist or a pull-out: those are yours).</p>` : ''}
      ${mode === 'away' ? `<h3 class="orders__h">Fights</h3>
      <div class="segmented">
        ${Object.entries(WATCH_FIGHTS).map(([k, f]) => `
          <button class="seg ${fights === k ? 'is-on' : ''}" data-action="watchfights" data-id="${k}" aria-pressed="${fights === k}"><strong>${esc(f.name)}</strong><span>${esc(f.desc)}</span></button>`).join('')}
      </div>` : ''}
      ${callIn === 'every' ? '' : `
      <h3 class="orders__h">When they decide themselves</h3>
      <p class="muted small">Their orders decide each call they don't bring to you. They never push on with someone critically wounded. At worst, they abandon the job and come home.</p>
      <div class="segmented">
        ${Object.entries(ORDERS).map(([k, o]) => `
          <button class="seg ${orders === k ? 'is-on' : ''}" data-action="orders" data-id="${k}" aria-pressed="${orders === k}" ${closed && k === 'committed' ? 'disabled' : ''}>
            <strong>${esc(o.name)}</strong><span>${esc(o.desc)}</span>
          </button>`).join('')}
      </div>${closed}`}
      </div>`;
}

// --- mission -----------------------------------------------------------
function choiceButton(c, action) {
  return `
    <button class="choice" data-action="${action}" data-id="${esc(c.id)}" ${c.available && !c.wait ? '' : 'disabled'}>
      <span class="choice__label">${esc(c.label)}</span>
      ${c.available
        ? `<span class="choice__meta">${c.wait ? `<i>${esc(c.wait)}</i>` : riskBadge(c.risk)} ${esc(c.riskReason ?? '')}${c.cost ? ` <span class="choice__cost">${esc(c.cost)}</span>` : ''}</span>`
        : `<span class="choice__meta muted">${esc(c.reason)}</span>`}
    </button>`;
}

/** Level-up cards for a job report: one per operative who improved, a bigger one for graduations. */
function levelUpCards(r) {
  const growth = r.growth ?? [];
  if (growth.some((g) => typeof g === 'string')) return `<p>Improved: ${esc(growth.join(', '))}</p>`; // reports from older saves
  const opFor = (id, fallback) => state.crew.find((o) => o.id === id) ?? fallback;
  const grads = (r.graduated ?? []).map((g) => {
    const op = opFor(g.id, g);
    return `
      <div class="levelcard levelcard--grad">
        ${face(op, 'lg')}
        <div>
          <p class="levelcard__kicker">★ Graduated</p>
          <p class="levelcard__title">${esc(op.handle)} isn't a rookie any more</p>
          <p class="levelcard__line">${esc(pickLine(GRADUATION_LINES, op.id).replace('{name}', op.handle))}</p>
        </div>
      </div>`;
  }).join('');
  const byOp = new Map();
  for (const g of growth) byOp.set(g.opId, [...(byOp.get(g.opId) ?? []), g]);
  const cards = [...byOp].map(([id, rises]) => {
    const op = opFor(id, { id, name: rises[0].handle, handle: rises[0].handle });
    const rows = rises.map((g) => `
          <li><span class="levelcard__stat">▲ ${esc(statName(g.stat))} ${g.from} → ${g.to}</span>
          <span class="levelcard__line">${esc(pickLine(GROWTH_LINES[g.stat] ?? ['{name} is improving.'], `${id}${g.stat}${g.to}`).replace('{name}', op.handle))}</span></li>`).join('');
    return `
      <div class="levelcard">
        ${face(op)}
        <div><p class="levelcard__title">${esc(op.handle)}</p><ul class="levelcard__rows">${rows}</ul></div>
      </div>`;
  }).join('');
  return grads || cards ? `<div class="levelcards">${grads}${cards}</div>` : '';
}

/** The client's trust after a job, worded as the report words it (core/mission.js). */
const trustLine = (r) => `${r.client} ${r.trustChange > 0 ? 'thinks more of you' : 'thinks less of you'} (trust ${r.trustChange > 0 ? '+' : ''}${r.trustChange}).`;

export function renderMission() {
  const am = state.activeMission;
  const t = templateById(am.templateId);
  const crewNames = am.crewIds.map((id) => state.crew.find((o) => o.id === id) ?? state.memorial.find((o) => o.id === id)).filter(Boolean).map((o) => o.handle).join(', ');
  const ow = am.overwatch ? state.crew.find((o) => o.id === am.overwatch.id) : null;
  let result = '';
  if (am.done) {
    const r = am.result;
    const title = r.outcome === 'loss' ? 'Someone didn\'t come home' : r.outcome === 'aborted' ? (am.raid || am.post || am.expedition ? 'Pulled back' : 'Job aborted') : am.raid ? 'Hall held' : am.post ? 'Post held' : am.expedition ? 'Fight won' : 'Job done';
    const debrief = renderDebrief(jobReport(state));
    result = debrief ? `
      <div class="resultcard resultcard--${esc(r.outcome)}">
        <h2>${esc(title)}</h2>
        ${am.raid || am.post || am.expedition ? '' : `<p>Paid ${money(r.pay)} · ${r.heatGain ? `Heat +${r.heatGain}` : 'No heat'}</p>`}
        ${debrief}
        ${(r.freelance ?? []).map((f) => `<p class="muted">Freelancer ${esc(f.handle)} took ${money(f.cut)}.</p>`).join('')}
        ${r.client && r.trustChange ? `<p>${esc(trustLine(r))}</p>` : ''}
        <p class="muted small">The full report, step by step, is on Today.</p>
        ${keyBtn(goOn(am), 'data-action="close-mission"', { cls: 'btn--block', wide: true })}
      </div>` : `
      <div class="resultcard resultcard--${esc(r.outcome)}">
        <h2>${esc(title)}</h2>
        ${am.raid || am.post || am.expedition ? '' : `<p>Paid ${money(r.pay)} · ${r.heatGain ? `Heat +${r.heatGain}` : 'No heat'}</p>`}
        ${(am.post || am.expedition) && r.post ? `<p>${esc(r.post)}</p>` : ''}
        ${r.injuries.length ? `<p>Injured: ${esc(r.injuries.join(', '))}</p>` : '<p>Nobody hurt.</p>'}
        ${r.deaths.length ? `<p><strong>Lost: ${esc(r.deaths.join(', '))}.</strong> Their names go on the wall.</p>` : ''}
        ${levelUpCards(r)}
        ${(r.freelance ?? []).map((f) => `<p class="muted">Freelancer ${esc(f.handle)} took ${money(f.cut)}.</p>`).join('')}
        ${r.client && r.trustChange ? `<p>${esc(trustLine(r))}</p>` : ''}
        ${keyBtn(goOn(am), 'data-action="close-mission"', { cls: 'btn--block', wide: true })}
      </div>`;
  }
  return `
    <section class="panel mission">
      <p class="muted small">${am.away ? `${am.away.command ? 'Under your command' : `Away · day ${am.away.day ?? 1} of ${am.days ?? t.days}`}` : 'On the job'} · ${esc(APPROACHES[am.approach]?.name ?? '')} approach · ${esc(crewNames)}${ow ? ` · ${esc(ow.handle)} on overwatch (${esc(OVERWATCH_KIT[am.overwatch.kit].name.toLowerCase())})` : ''}${outsider(am.wheels, 'in the van')}${am.standby && !am.standby.joined && am.standby.id !== am.wheels ? outsider(am.standby.id, 'on standby') : ''}</p>
      <h1>${esc(t.name)}</h1>
      ${renderWatch(watchUi, state, result)}
    </section>`;
}

/** The finished screen's button: home, unless a journey's fight was won and the crew goes on from here (core/expeditions.js). */
const goOn = (am) => (am.expedition && expeditionById(state, am.expedition) ? 'Carry on' : 'Head home');

/**
 * The report a finished job just wrote (core/mission.js finish puts it first in the inbox): today's newest report for this
 * job, or null (a raid or a post writes none of its own here).
 */
function jobReport(s) {
  const am = s.activeMission;
  if (!am?.done) return null;
  return s.inbox.find((m) => m.type === 'report' && m.day === s.day && m.back?.templateId === am.templateId) ?? null;
}

/** The end card's spoils: the piece that dropped, or that none did (owner, 2026-12-09). Not a link while the job is open. */
function finaleSpoils(s) {
  const out = jobReport(s)?.timeline?.outcome ?? [];
  return spoilsStrip({ esc }, s, out.filter((o) => o.uid), out.find((o) => o.scrap)?.scrap ?? 0);
}

/**
 * The end of a job as it happens (playtest, 2026-11-07: "it snaps back and just ends"): once the
 * crew are back at the van, a card over the job with the result stamped, the pay counting up and
 * the team popping in one by one, each with what the job did to them. "See the report" closes it
 * onto the summary in the feed; "Head home" goes home (both shortened 2026-12-10, owner: "Maybe the button text can be shortened").
 */
function renderFinale(s) {
  const am = s.activeMission;
  const r = am.result;
  if (!r) return '';
  const events = am.events ?? [];
  const SEV = ['light', 'serious', 'critical'];
  const ids = [...new Set([...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.joined ? null : am.standby?.id])].filter(Boolean);
  const raid = !!am.raid || !!am.post || !!am.expedition; // a raid on a hall, or a hit post (2026-11-21), pays nothing now, so it is held or given up, not "done" (2026-11-20)
  const place = am.post ? 'Post' : 'Hall';
  const road = !!am.expedition; // a fight on a journey (2026-12-24): won or driven off, and won, they carry on
  const title = { completed: road ? 'Fight won' : raid ? `${place} held` : 'Job done', aborted: raid ? 'Pulled back' : 'Walked away', loss: "Someone didn't come home" }[r.outcome] ?? 'Job over';
  // The result stacked in block capitals like a chop, one word group a line (2026-11-10).
  const zh = { completed: raid && !road ? '守住' : '搞掂', aborted: raid ? '撤退' : '收手' }[r.outcome] ?? '搞掂'; // Cantonese: sorted, hands off; held, pulled back
  const lines = { completed: road ? ['Fight', 'Won'] : raid ? [place, 'Held'] : ['Job', 'Done'], aborted: raid ? ['Pulled', 'Back'] : ['Walked', 'Away'] }[r.outcome] ?? ['Job', 'Over'];
  // A death is never stamped (2026-11-10): that outcome gets a plain, quiet title instead of a chop.
  const heading = r.outcome === 'loss'
    ? `<h2 class="finale__title">${esc(title)}</h2>`
    : `<svg class="finale__ink" width="0" height="0" aria-hidden="true" focusable="false"><filter id="seal-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.6" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>
        <h2 class="finale__stamp">${lines.map((l) => `<span class="seal__line">${esc(l)}</span> `).join('')}<span class="seal__zh" aria-hidden="true">${zh}</span></h2>`;
  const team = ids.map((id, i) => {
    const op = s.crew.find((o) => o.id === id) ?? s.memorial?.find((o) => o.id === id);
    if (!op) return '';
    const lost = !s.crew.some((o) => o.id === id);
    const hurt = events.filter((e) => e.injury?.id === id).map((e) => e.injury.severity).sort((a, b) => SEV.indexOf(b) - SEV.indexOf(a))[0];
    const left = !lost && !!op.condition?.missing && op.condition.missing.until > s.day;
    const grew = (r.growth ?? []).filter((g) => g.opId === id);
    const levelTo = (r.levels ?? []).find((g) => g.id === id)?.to;
    const rank = (r.ranks ?? []).find((g) => g.id === id);
    const won = events.filter((e) => e.actor?.id === id && e.die != null && e.success === true).length;
    const tags = [
      lost ? '<span class="finale__tag is-bad">Lost</span>' : '',
      !lost && left ? '<span class="finale__tag is-bad">Left behind</span>' : '',
      !lost && hurt ? `<span class="finale__tag is-warn">${esc(hurt)} wound</span>` : '',
      rank ? `<span class="finale__tag is-star">★ ${esc(RANK_TEXT.tag.replace('{rank}', rank.to))}</span>` : '',
      levelTo ? `<span class="finale__tag is-good">▲ ${esc(LEVEL_TEXT.is.replace('{n}', levelTo))}</span>` : '',
      ...grew.slice(0, 2).map((g) => `<span class="finale__tag is-good">▲ ${esc(statName(g.stat))} ${g.to}</span>`),
      !lost && !left && !hurt && !rank && !levelTo && !grew.length ? `<span class="finale__tag">${won ? `${won} success${won === 1 ? '' : 'es'}` : 'Home safe'}</span>` : '',
    ].join('');
    return `<li class="finale__op ${lost ? 'is-lost' : ''}" style="--i:${i}">${face(op)}<b>${esc(op.handle)}</b>${tags}</li>`;
  }).join('');
  return `
    <div class="finale finale--${esc(r.outcome)}${r.outcome === 'loss' ? '' : ' finale--stamped'}" style="--stamp-at:${(0.5 + 0.12 * Math.max(0, ids.length - 1)).toFixed(2)}s" role="dialog" aria-modal="false" aria-label="${esc(title)}">
      <div class="finale__card">
        <p class="finale__kicker">${esc(templateById(am.templateId)?.name ?? 'The job')}</p>
        ${heading}
        ${raid ? '' : `<p class="finale__pay"><span data-count="${r.pay}" data-fmt="${esc(NAMES.currency)}">${esc(money(r.pay))}</span><span class="finale__heat">${r.heatGain ? `Heat +${r.heatGain}` : 'No heat'}</span></p>`}
        <ul class="finale__team">${team}</ul>
        ${finaleSpoils(s)}
        ${r.client && r.trustChange ? `<p class="finale__line">${esc(trustLine(r))}</p>` : ''}
        ${(am.post || am.expedition) && r.post ? `<p class="finale__line">${esc(r.post)}</p>` : ''}
        <div class="finale__btns">
          <button class="btn btn--ghost" data-action="finale-close">Report</button>
          ${keyBtn(goOn(am), 'data-action="close-mission"', { cls: 'finale__go', wide: true })}
        </div>
      </div>
    </div>`;
}

/**
 * The direct buzz (playtest, 2026-11-07: "this just appeared one day, no context"): the day a contact
 * offers a heist, or its finale goes on, the phone rings over whatever screen you're on. Pick up, and
 * they say it in their own words with what's at stake; "We're in" opens the board, "Let me think"
 * leaves it on Today. It rings once: answering marks the message read. Not during a job or a plan.
 */
function buzzMessage() {
  if (state.activeMission || state.founding || V.plan || V.sidePlan) return null;
  return state.inbox.find((m) => m.kind === 'heist' && !m.read && !buzzLater.has(m.id) && heistById(m.payload?.heistId)) ?? null;
}

/** A contact's face for the call: their own, seeded by who they are, so it's the same every time. */
const callerFace = (def) => portrait({ id: `client-${def.contact}`, name: clientById(def.contact)?.name ?? def.contact, age: 52 }, { size: 96 });

export function renderBuzz() {
  const m = buzzMessage();
  if (!m) { V.buzzStage = null; return ''; }
  const def = heistById(m.payload.heistId);
  const who = clientById(def.contact)?.name ?? 'A contact';
  const finale = !!m.payload.jobId;
  if (V.buzzStage !== 'open') {
    return `
    <div class="buzz" role="alertdialog" aria-modal="true" aria-label="Direct buzz from ${esc(who)}">
      <div class="buzz__ring">
        <p class="buzz__kicker">Direct buzz</p>
        <span class="buzz__face">${callerFace(def)}</span>
        <h2 class="buzz__who">${esc(who)}</h2>
        <p class="buzz__joss"><b>${esc(NAMES.partner)}:</b> ${esc(finale ? `${who} again, on the direct line. It's tonight's business.` : `${who}, on the direct line. That line only rings for the big ones.`)}</p>
        ${keyBtn('Pick up', 'data-action="buzz-pickup"', { cls: 'btn--block buzz__pick', wide: true })}
        <button class="btn btn--ghost" data-action="buzz-later" data-id="${esc(m.id)}">Let it ring</button>
      </div>
    </div>`;
  }
  const h = state.heists?.[def.id];
  const prepared = h ? heistEffects(def, h).lines.length : 0;
  const quote = finale ? def.finaleLine : def.intro;
  const stakes = finale
    ? `<p class="buzz__stake"><b>${esc(def.name)}</b> · the finale is on the board until Sunday</p>
       <p class="buzz__stake">${prepared ? `Prepared: ${prepared} of ${def.prep.length}.` : 'Nothing was prepared: it will be the hard way.'}</p>`
    : `<p class="buzz__stake"><b>${esc(def.name)}</b> · the finale in ${def.weeks} weeks · pays about ${money(def.pay)}</p>
       <ol class="buzz__prep">${def.prep.map((p) => `<li>${esc(p.line)}</li>`).join('')}</ol>
       <p class="buzz__note">Three prep jobs go on the board. Each one you finish makes the night easier; you can go without them.</p>`;
  return `
    <div class="buzz" role="dialog" aria-modal="true" aria-label="${esc(who)}: ${esc(def.name)}">
      <div class="buzz__call">
        <div class="buzz__head"><span class="buzz__face buzz__face--sm">${callerFace(def)}</span><div><p class="buzz__kicker">On the line</p><h2 class="buzz__who">${esc(who)}</h2></div></div>
        <p class="buzz__quote">${esc(quote)}</p>
        <div class="buzz__stakes">${stakes}</div>
        <div class="buzz__btns">
          <button class="btn btn--ghost" data-action="buzz-think" data-id="${esc(m.id)}">${finale ? 'Later' : 'Let me think'}</button>
          ${keyBtn(finale ? 'Open the board' : "We're in", `data-action="buzz-in" data-id="${esc(m.id)}"`, { wide: true })}
        </div>
      </div>
    </div>`;
}

/** " · Hotwire at the wheel" for someone outside the inside team, or nothing. */
const outsider = (id, what) => { const op = id ? state.crew.find((o) => o.id === id) : null; return op ? ` · ${esc(op.handle)} ${what}` : ''; };

/** The card for whatever the crew is calling you in for, if anything (shown inline in the watch feed). */
/** Everyone's health at a fight's call-in: the crew, then the enemies still up, each by its own name. */
function fightHealth({ runners, guards }) {
  const chip = (cls, text) => `<span class="wf-chip ${cls}">${esc(text)}</span>`;
  return `<p class="wf-hp wf-hp--callin" aria-label="Health">${runners.map((r) => chip(r.down ? 'is-down' : r.hp < r.max * 0.25 ? 'is-crit' : r.hp < r.max * 0.5 ? 'is-low' : '', chipText(r.handle, r.down ? 'down' : `${r.hp}/${r.max}`))).join('')}${guards.filter((g) => !g.out).map((g) => chip('wf-chip--guard', chipText(g.name ?? `Enemy ${g.n}`, `${g.hp}/${g.max}`))).join('')}</p>`;
}

function renderCallIn(s) {
  const am = s.activeMission;
  if (dayDone(am)) {
    const days = am.days ?? templateById(am.templateId).days;
    return `
      <div class="crisis" data-callin="day-done">
        <p class="crisis__title">That's day ${am.away.day ?? 1} of ${days} done</p>
        <p>${am.watch ? 'They\'ll call you to the next stop on its day. Or stay on the line with them and play the rest now.' : 'They\'ll pick it up again tomorrow, and call if they need us. Or stay on the line with them and play the rest now.'}</p>
        <div class="stack">
          ${keyBtn('Let them carry on', 'data-action="let-run"', { wide: true })}
          <button class="btn btn--ghost" data-action="take-command">Take command: play the rest now</button>
        </div>
      </div>`;
  }
  if (am.critical) {
    const v = describeCritical(s);
    return `
      <div class="crisis crisis--critical">
        <p class="crisis__title">${esc(v.op.handle)} is critical</p>
        <p>${v.stabiliseFailed ? 'Stabilising failed. You have to decide now.' : `${esc(v.op.name)} is bleeding out. What do you do?`}</p>
        <div class="choices">${v.choices.map((c) => choiceButton(c, 'critical')).join('')}</div>
      </div>`;
  }
  if (am.pending && am.battle?.engine === 2 && ['dilemma', 'door'].includes(am.pending.kind)) return renderFightCallIn(s, esc, (id) => { const op = s.crew.find((o) => o.id === id); return op ? face(op, 'sm') : ''; });
  if (am.pending?.kind === 'wayout') {
    const v = wayOutView(s);
    if (v.reading) askBackup(s).then((ok) => fillWayOut(s, ok));
    return renderWayOut(s, v);
  }
  if (am.pending) {
    const v = describePending(s);
    return `
      <div class="crisis">
        <p class="crisis__title">${v.kind === 'alert' ? 'The crew is calling in: you\'ve been spotted' : v.kind === 'door' ? 'The crew is calling in: someone is at death\'s door' : v.kind === 'standoff' ? 'The crew is calling in: enemies are still standing' : v.kind === 'wayout' ? 'The crew is calling in: the way out' : 'The crew is calling in: someone is down'}</p>
        <p>${esc(v.text)}</p>
        ${dyingLine(s) ? `<p class="warntext">${esc(dyingLine(s))}</p>` : ''}
        ${v.fight ? fightHealth(v.fight) : ''}
        <div class="choices">${v.choices.map((c) => choiceButton({ ...c, risk: c.exit ? 'safe' : c.push && s.difficulty !== 'story' ? 'extreme' : 'moderate', riskReason: c.cost, cost: '' }, 'pending')).join('')}</div>
      </div>`;
  }
  if (am.battle?.engine === 2 && currentStep(am)?.type === 'battle' && needsPlayer(s)) return renderFightRound(s, esc, (id) => { const op = s.crew.find((o) => o.id === id); return op ? face(op, 'sm') : ''; });
  if (am.battle && currentStep(am)?.type === 'battle' && needsPlayer(s)) return renderFightOrders(s, esc, (id) => { const op = s.crew.find((o) => o.id === id); return op ? face(op, 'sm') : ''; });
  if (currentStep(am)?.type === 'crisis' && needsPlayer(s)) {
    const v = describeCrisis(s);
    const lean = v.choices.find((c) => c.id === decide(s, am.orders ?? 'steady').id);
    return `
      <div class="crisis">
        <p class="crisis__title">The crew is calling in${currentStep(am).twist ? ': a twist' : ''}</p>
        <p>${esc(v.text)}</p>
        ${dyingLine(s) ? `<p class="warntext">${esc(dyingLine(s))}</p>` : ''}
        ${lean ? `<p class="small muted">Left to their orders, they would: <strong>${esc(lean.label)}</strong>.</p>` : ''}
        <div class="choices">${v.choices.map((c) => choiceButton(c, 'choose')).join('')}</div>
      </div>`;
  }
  return '';
}

/**
 * The way out with the backup call (2026-12-22; docs/mockups/2026-12-19-day-hub 34): Run and gun, then Dig in as a sheet: the crew with
 * their risk alone, "they handle it" picked first, then each runner from the tong who could come, with the risk with them and the round
 * they get there. The pick is the player's draft (V.backup) until the red key; Drop it is the exit.
 */
function renderWayOut(s, v) {
  const am = s.activeMission;
  const key = `${am.jobId}:${am.step}`;
  const holds = v.choices.filter((c) => c.group === 'backup');
  if (V.backup?.key !== key || !holds.some((c) => c.id === V.backup.pick)) V.backup = { key, pick: null };
  // The player's pick; until then "they handle it" when the read says they can, else nothing: a risky default is never one tap away (owner, 2026-12-22).
  const pick = holds.find((c) => c.id === V.backup.pick) ?? (canHoldAlone(v.backup) ? holds.find((c) => c.id === 'hold') : null);
  const opOf = (id) => s.crew.find((o) => o.id === id);
  const crew = (v.crew ?? []).map(opOf).filter(Boolean);
  const one = crew.length === 1;
  const names = crew.map((o) => o.handle);
  const crewName = one ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : 'the crew';
  const fightStat = (op) => `${statName('combat')} ${op.stats?.combat ?? 0}`;
  const wait = v.reading; // the risks are still being played (ui/backupread.js): what they decide waits for them, as Go does on the plan
  const calculating = `${NAMES.partner} is calculating…`;
  const riskDot = (r, slot) => `<span class="bk-risk bk-risk--${esc(r ?? 'none')}" data-bk="${esc(slot)}">${esc(r ? riskWord(r) : wait ? '…' : '')}</span>`;
  const alone = holds.find((c) => c.id === 'hold');
  const sends = holds.filter((c) => c.id !== 'hold');
  const row = (c, inner) => `<button class="bk-row ${c === pick ? 'is-on' : ''}" data-action="backup-pick" data-id="${esc(c.id)}" aria-pressed="${c === pick}">${inner}</button>`;
  const go = !pick ? 'Pick who handles it' : pick.id === 'hold' ? `Let ${one ? names[0] : 'them'} handle it` : pick.label;
  const run = v.choices.find((c) => c.id === 'run');
  const out = v.choices.find((c) => c.exit);
  return `
      <div class="crisis bk ${wait ? 'is-reading' : ''}" data-callin="wayout:${esc(key)}">
        <p class="crisis__title" tabindex="-1" data-first>The crew is calling in: the way out</p>
        <p>${esc(v.text)}</p>
        <div class="choices" data-bk="run">${choiceButton({ ...run, riskReason: run.cost, cost: '', wait: wait ? 'Working out the risk…' : null }, 'pending')}</div>
        <h3 class="bk__head">Or dig in. Back ${esc(crewName)} up?</h3>
        <div class="bk-me">
          <span class="bk-me__faces">${crew.map((o) => face(o, 'sm')).join('')}</span>
          <span class="bk-me__t"><strong>${esc(one ? names[0] : 'The crew')}</strong><small>${esc(one ? fightStat(crew[0]) : `${statName('combat')}: ${crew.map((o) => `${o.handle} ${o.stats?.combat ?? 0}`).join(', ')}`)}</small></span>
          <span class="bk-me__r"><small>Risk alone</small>${riskDot(alone.risk, 'me')}</span>
        </div>
        <div class="bk-list" role="radiogroup" aria-label="Who backs them up">
          ${row(alone, `<span class="bk-row__pic bk-row__pic--none" aria-hidden="true">–</span><span class="bk-row__t"><strong>${esc(alone.label)}</strong><small>Nobody is sent</small></span>${riskDot(alone.risk, 'hold')}<span class="bk-row__rd"></span>`)}
          ${sends.length ? `<p class="bk-list__head"><span>Or send a runner from your tong</span><span>Risk</span><span>Arrives</span></p>` : ''}
          ${sends.map((c) => { const op = opOf(c.opId); return row(c, `<span class="bk-row__pic">${op ? face(op, 'sm') : ''}</span><span class="bk-row__t"><strong>${esc(op?.handle ?? c.label)}</strong><small>${esc(op ? fightStat(op) : '')}${c.from ? ` · ${esc(c.from)}` : ''}</small></span>${riskDot(c.risk, c.id)}<span class="bk-row__rd">Rd ${c.delay}</span>`); }).join('')}
        </div>
        <p class="small muted bk__why" data-bk="why">${esc(pick?.cost ?? '')} Risk is the chance that someone goes down${s.difficulty === 'story' ? '' : ', dies'} or is left behind, found by playing the fight through many times beforehand.</p>
        <div class="bk__go" role="status">${wait ? keyBtn(calculating, 'data-bk="go"', { busy: true }) : keyBtn(go, `data-bk="go" data-action="pending" data-id="${esc(pick?.id ?? '')}"`, { disabled: !pick })}</div>
        <div class="choices">${choiceButton({ ...out, riskReason: out.cost, cost: '' }, 'pending')}</div>
      </div>`;
}
/**
 * The risks are in: fill the call's slots in place, so a tap in progress and the scroll are left alone. `ok` false: the worker
 * couldn't, so they are worked out here. 'stale': a newer state was asked about, whose own answer fills the call.
 */
function fillWayOut(s, ok) {
  if (ok === 'stale' || state !== s) return;
  const calls = document.querySelectorAll('.bk.is-reading');
  if (!calls.length) return;
  const fresh = document.createElement('template');
  fresh.innerHTML = renderWayOut(s, describePending(s));
  for (const el of calls) {
    for (const slot of fresh.content.querySelectorAll('[data-bk]')) el.querySelector(`[data-bk="${CSS.escape(slot.dataset.bk)}"]`)?.replaceWith(slot.cloneNode(true));
    for (const row of fresh.content.querySelectorAll('.bk-row')) { // the first pick depends on the risks
      const old = el.querySelector(`.bk-row[data-id="${CSS.escape(row.dataset.id)}"]`);
      old?.classList.toggle('is-on', row.classList.contains('is-on'));
      old?.setAttribute('aria-pressed', row.getAttribute('aria-pressed'));
    }
    el.classList.remove('is-reading');
  }
}

/** What the watch screen borrows from here (ui/watch.js). */
export const watchUi = {
  esc,
  finale: (s) => renderFinale(s),
  callIn: (s) => renderCallIn(s),
  brief: (s) => fillBrief(templateById(s.activeMission.templateId), s.activeMission.jobId),
  dice: (r) => `
        <details class="flog__roll">
          <summary>Dice</summary>
          <p class="small">${esc(rollDetailText(r))}${r.notes?.length ? `<br><span class="muted">${esc(r.stat)} ${r.value}: ${esc(r.notes.join(', '))}</span>` : ''}</p>
        </details>`,
};
