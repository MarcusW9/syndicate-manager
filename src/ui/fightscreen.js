// The engine-2 screens (battle rework slice 2; drafts/SPEC-battle-orders.md section 20): the round screen a watched
// fight shows while it waits for orders, the call-in cards (a dilemma, death's door), and the plan screen's fight block.
// Phone first (360px), taps of 44px, nothing on hover only. It draws what core/fightview.js hands it; every chance on
// it comes from the rules' own read models (previewRound, fightOddsFor, vanOdds), none is worked out here.
//
// The player's draft (an order or two and a risk level, until Next round) lives here, not in the game state.

import { keyBtn } from './keybtn.js';
import * as F from '../core/fight.js';
import { roundView, planView, orderChoices, sniperChoices, RISK_ORDER, riskWords } from '../core/fightview.js';
import { lineText, nameList } from '../core/fighttext.js';
import { describePending, dyingLine } from '../core/mission.js';
import { FIGHT } from '../data/fights.js';
import { getPref } from '../save/save.js';
import { jossIcon } from './art.js';
import { NAMES } from '../config/names.js';

let draft = { key: null, sel: null, orders: {}, step: {}, risk: null, panel: false, pullAsk: false };

const keyOf = (am) => `${am.jobId}:${am.battle.round}:${am.battle.runners.map((r) => r.id).join()}`;
function current(am) {
  const key = keyOf(am);
  if (draft.key !== key) draft = { key, sel: null, orders: {}, step: {}, risk: null, panel: false, pullAsk: false };
  return draft;
}

/**
 * The live battle view's pace (drafts/PROPOSAL-live-battle-view.md 5.2): Watch or Fast is a viewing preference
 * (save.js getPref 'fight-watch', never in the save, never read by core); Resolve is the fight handed off (b.auto).
 * Pace never changes what happens, only how long the picture takes and whether Next round waits for a tap.
 */
export const fightPace = (am) => (am?.battle?.auto ? 'resolve' : am?.battle?.run || getPref('fight-watch', false) ? 'watch' : 'fast'); // a run always plays at Watch speed

/** Is the player changing orders right now (Fast waits for them)? */
export const editingOrders = (am) => !!am?.battle && draft.key === keyOf(am) && (draft.panel || draft.pullAsk);

/** The pace chips: Fast and Watch set the preference (app.js fs-pace); Resolve hands the fight off (fs-handoff). */
function paceChips(esc, am) {
  const pace = fightPace(am);
  const chip = (p, action) => `<button class="fs-pace__chip ${pace === p ? 'is-on' : ''}" data-action="${action}" data-id="${p}" aria-pressed="${pace === p}">${esc(word(`pace.${p}`))}</button>`;
  return `<div class="fs-pace" role="group" aria-label="${esc(word('pace.label'))}">${chip('fast', 'fs-pace')}${chip('watch', 'fs-pace')}${chip('resolve', 'fs-handoff')}</div>
    ${pace === 'fast' ? `<p class="fs-pace__note">${esc(word('pace.fastNote'))}</p>` : ''}`;
}

/** A tap on the screen (app.js hands every fs-* action here). */
export function fightScreenTap(am, action, { id, duty, target } = {}) {
  if (!am?.battle) return;
  const d = current(am);
  if (action === 'fs-panel') { d.panel = !d.panel; d.sel = d.panel ? d.sel ?? am.battle.runners.find((r) => !r.down && !r.dead && !r.withdrawn && !r.aboard)?.id ?? null : null; return; }
  if (action === 'fs-sel') { d.sel = id; return; }
  if (action === 'fs-order') {
    const t = target === '' || target == null ? null : /^\d+$/.test(target) ? Number(target) : target;
    d.orders[d.sel] = { duty, target: t };
    return;
  }
  if (action === 'fs-clear') { delete d.orders[id ?? d.sel]; delete d.step[id ?? d.sel]; return; }
  if (action === 'fs-step') { const was = am.battle.stepCall?.[d.sel] ?? 'call'; if (id === was) delete d.step[d.sel]; else d.step[d.sel] = id; return; } // the shotgun's stance
  if (action === 'fs-risk') { d.risk = id === am.battle.risk.level ? null : id; return; }
  if (action === 'fs-pull-ask') { d.pullAsk = true; return; }
  if (action === 'fs-pull-no') { d.pullAsk = false; }
}

/** The change for Next round (core/runfight.js runFight): the risk and the orders the player set, each edited into the stage the fight is in. */
export function takeFightChange(am) {
  const b = am.battle;
  const d = current(am);
  const change = {};
  if (d.risk) change.risk = d.risk;
  const orders = {};
  for (const [id, o] of Object.entries(d.orders)) {
    if (id === b.overwatch?.id) change.sniper = o; // the sniper's own order (2026-12-09)
    else orders[id] = F.editOrder(b, id, o);
  }
  if (Object.keys(orders).length) change.orders = orders;
  if (Object.keys(d.step ?? {}).length) change.stepCall = { ...d.step }; // the shotgun's stance (2026-12-16): 'cover', 'out' or 'call'
  draft = { key: null, sel: null, orders: {}, step: {}, risk: null, panel: false, pullAsk: false };
  return change;
}

// --- small pieces ------------------------------------------------------------------------------------

const word = (key, slots) => lineText(key, slots);
// Health (HP since 2026-11-18): one continuous bar (2026-11-19, the owner's "one draining bar"; was a segment per 10 HP), the number beside it.
const hpLine = (esc, hp, max, label) => { const f = max > 0 ? Math.max(0, Math.min(1, hp / max)) : 0; return `<span class="fs-hpline${f <= 0.25 ? ' is-crit' : f <= 0.5 ? ' is-low' : ''}" role="img" aria-label="${esc(label)}"><i style="width:${Math.round(f * 100)}%"></i></span>`; };
const hpBar = (esc, x) => `<span class="fs-hp">${hpLine(esc, x.hp, x.maxHp, `${x.hp} of ${x.maxHp} HP`)}<b class="fs-hpnum" aria-hidden="true">${x.hp}<small>/${x.maxHp}</small></b></span>`;
const pullsOut = (hp) => (hp === 0 ? 'Never pulls out on its own' : `Pulls out at ${hp} HP or fewer`);

/** The goal track and the clocks: "Hack ●●○○ · alarm 3 · deadline round 7", or the van's. */
function goalLine(esc, g, yard = 'yard') {
  if (g.type === 'hack') {
    const dots = `${'●'.repeat(g.work)}${'○'.repeat(Math.max(0, g.needed - g.work))}`;
    return `<p class="fs-goal"><b>Hack</b> <span class="fs-dots" aria-label="${g.work} of ${g.needed} rounds of work">${dots}</span> <span>alarm ${g.alarm}</span> <span>deadline round ${g.deadline}</span></p>`;
  }
  if (g.type === 'wayOut') return `<p class="fs-goal"><b>Fighting out</b> <span>${g.up} still standing${g.coming ? `, ${g.coming} on the way` : ''}</span></p>`;
  if (g.type === 'hall') return `<p class="fs-goal"><b>Holding the hall</b> <span>${g.up} still at the door</span>${g.cap ? ` <span>they back off after round ${g.cap}</span>` : ''}${g.turret != null ? ` <span>turret ${g.turret} left</span>` : ''}</p>`;
  if (g.type === 'yard') return `<p class="fs-goal"><b>${esc(g.label ?? `Hold the ${yard}`)}</b> <span>${g.up} still standing</span></p>`;
  return `<p class="fs-goal">${g.stage === 0 ? `<b>Hold</b> <span>${g.ride} arrives end of round ${g.vanRound}</span>` : `<b>${g.ride.charAt(0).toUpperCase()}${g.ride.slice(1)} here</b> <span>${g.ride === 'lift' ? 'doors close' : 'leaves'} end of round ${g.vanLeaves}</span>${g.held ? ' <span>held</span>' : ''}`}</p>`;
}

const STATE_WORD = { down: 'down', stable: 'down, stable', dead: 'dead', out: 'pulled out', aboard: 'aboard' };

/** An enemy's statuses (2026-11-19): one row each in the stage's colour, the label always shown, a tap opens what it does (a native <details>,
 * as the gear's perks: no hover, each row a 44px target). */
function statusRows(esc, e) {
  if (!e.statuses?.length) return '';
  return `<ul class="perks fs-statuses" aria-label="Statuses">${e.statuses.map((s) => `<li><details class="perk fs-status fs-status--${s.st}"><summary><span class="perk__name">${esc(s.label)}</span></summary><p class="perk__desc small">${esc(s.text)}</p></details></li>`).join('')}</ul>`;
}

function enemyCard(esc, e) {
  const threats = e.threats.length ? `<ul class="fs-threats">${e.threats.map((t) => `<li class="fs-threat fs-threat--${t.kind}">${esc(t.text)}</li>`).join('')}</ul>` : '';
  return `<li class="fs-enemy ${e.out ? 'is-out' : ''}">
    <span class="fs-enemy__top"><strong>${esc(e.name)}</strong>${e.out ? `<small>${e.fled ? 'ran' : 'out'}</small>` : hpBar(esc, e)}</span>
    ${!e.out && e.approaching ? `<small class="fs-coming">${esc(lineText('view.approaching'))}</small>` : ''}
    ${statusRows(esc, e)}
    ${e.out ? '' : threats}
  </li>`;
}

function runnerRow(esc, face, r, { edited, sel, panel }) {
  const here = r.state === 'standing';
  const thr = pullsOut(r.thresholdHp);
  const shots = r.shots.length ? `<small class="fs-shots">${r.shots.length} ${r.shots.length === 1 ? 'shot' : 'shots'} on them · worst ${esc(r.shots.slice().sort((a, b) => b.chance - a.chance)[0].text)}${r.shots.some((s) => s.shielded) ? ' (shielded)' : ''}</small>` : '';
  return `<li class="fs-runner ${here ? '' : 'is-off'} ${sel ? 'is-sel' : ''}">
    <span class="fs-runner__top">${face(r.id)}<strong>${esc(r.handle)}</strong>${r.protect ? '<em class="fs-tag">tech</em>' : ''}${r.reach ? `<em class="fs-tag">${esc(r.reach)}</em>` : ''}${r.state === 'standing' ? '' : `<small class="fs-state">${esc(STATE_WORD[r.state])}</small>`}${hpBar(esc, r)}</span>
    ${here ? `<span class="fs-order"><small>Order</small> ${edited ? `<b>${esc(edited)}</b> <small>(yours, next round)</small>` : esc(r.orderLabel)}</span>
    <small class="fs-hit">${esc(r.hitLine)}</small>
    ${r.intent ? `<span class="fs-intent">${esc(r.intent.text)}</span>` : ''}
    ${shots}
    <small class="fs-thr">${thr}</small>` : ''}
  </li>`;
}

function riskPicker(esc, b, d, hurt = false) { // hurt: someone went out patched up, so committed is closed (core/runfight.js runFight)
  const level = d.risk ?? b.risk.level;
  return `<div class="fs-risk" role="group" aria-label="Risk">
    <div class="fs-seg">${RISK_ORDER.map((k) => `<button class="fs-segbtn ${level === k ? 'is-on' : ''}" data-action="fs-risk" data-id="${k}" aria-pressed="${level === k}" ${hurt && k === 'committed' ? 'disabled' : ''}>${esc(riskWords(k).label)}</button>`).join('')}</div>
    <p class="fs-riskdesc">${esc(riskWords(level, !!b.nobodyDies).description)}${d.risk && d.risk !== b.risk.level ? ' <b>(from next round)</b>' : ''}</p>
    ${hurt ? '<p class="fs-riskdesc">Committed is closed, because someone here was sent before they had healed.</p>' : ''}
  </div>`;
}

/** The order editor: pick a runner, a duty, and the target the duty takes. Changes wait for Next round. */
function orderPanel(esc, b, v, d) {
  // The sniper on the perch (2026-12-09) is a chip of their own after the crew: their orders are Pick off, Cover, Hold fire, Relocate.
  const sniper = sniperChoices(b);
  const onSniper = !!sniper && d.sel === b.overwatch.id;
  const r = onSniper ? { id: b.overwatch.id, handle: b.overwatch.handle } : b.runners.find((x) => x.id === d.sel);
  const rows = [...v.runners.filter((x) => x.state === 'standing'), ...(sniper ? [{ id: b.overwatch.id, handle: word('order.sniperTag', { who: b.overwatch.handle }) }] : [])];
  const choices = onSniper ? sniper : r ? orderChoices(b, r) : [];
  const cur = d.orders[d.sel];
  const here = onSniper ? F.sniperOrder(b) : r ? F.orderOf(b, r) : null;
  const dutyOn = (x) => (cur ? cur.duty === x.duty : here?.duty === x.duty);
  const targetOn = (x, t) => (cur ? cur.duty === x.duty && String(cur.target ?? '') === String(t ?? '') : here?.duty === x.duty && String(here.target ?? '') === String(t ?? ''));
  return `<div class="fs-panel" role="group" aria-label="Change orders">
    <div class="fs-chips">${rows.map((x) => `<button class="fs-chip ${x.id === d.sel ? 'is-on' : ''} ${d.orders[x.id] ? 'is-set' : ''}" data-action="fs-sel" data-id="${esc(x.id)}" aria-pressed="${x.id === d.sel}">${esc(x.handle)}${d.orders[x.id] ? ' ✓' : ''}</button>`).join('')}</div>
    ${r ? `<div class="fs-duties">${choices.map((x) => `<button class="fs-duty ${dutyOn(x) ? 'is-on' : ''}" data-action="fs-order" data-duty="${x.duty}" data-target="" aria-pressed="${dutyOn(x)}">${esc(x.label)}</button>`).join('')}</div>
    ${(() => { const sel = choices.find((x) => dutyOn(x) && x.targets.length); return sel ? `<div class="fs-targets" role="group" aria-label="Who">${sel.targets.map((t) => `<button class="fs-chip ${targetOn(sel, t.id) ? 'is-on' : ''}" data-action="fs-order" data-duty="${sel.duty}" data-target="${esc(t.id ?? '')}" aria-pressed="${targetOn(sel, t.id)}">${esc(t.label)}</button>`).join('')}</div>` : ''; })()}
    ${(() => { // the shotgun's stance (2026-12-16): the runner's own call, or the player's word for the rounds after
      const sg = !onSniper && v.runners.find((x) => x.id === d.sel)?.shotgun;
      if (!sg) return '';
      const on = d.step[d.sel] ?? sg.said ?? 'call';
      const chip = (k, label) => `<button class="fs-chip ${on === k ? 'is-on' : ''}" data-action="fs-step" data-id="${k}" aria-pressed="${on === k}">${esc(label)}</button>`;
      return `<div class="fs-targets" role="group" aria-label="Shotgun">${chip('call', word('order.step.call'))}${chip('cover', word('order.step.cover'))}${chip('out', word('order.step.out'))}</div>`;
    })()}
    ${cur || d.step[d.sel] ? `<button class="fs-link" data-action="fs-clear" data-id="${esc(d.sel)}">Hand ${esc(r.handle)} back to the crew's plan</button>` : ''}` : ''}
  </div>`;
}

/** Last round's feed: the shared event strings, as the report log keeps them. */
function lastRound(esc, am) {
  const last = (am.events ?? []).findLast((e) => e.kind === 'battle' && e.phase === 'round');
  if (!last) return '';
  return `<details class="fs-last"><summary>Round ${last.round}: what happened</summary>${last.lines.map((l) => `<p class="${l.kind === 'guard' ? (l.damage ? 'tone--bad' : '') : l.success === false ? 'tone--bad' : ''}">${esc(l.text)}</p>`).join('')}</details>`;
}

const pullCost = () => word('callin.pullBackCost', { heat: FIGHT.retreat.heat, rep: FIGHT.retreat.rep });

// --- the round screen --------------------------------------------------------------------------------

/** The orders screen for a watched engine-2 fight at a round boundary (threats already drawn). */
export function renderFightRound(state, esc, face = () => '') {
  const am = state.activeMission;
  const b = am.battle;
  const d = current(am);
  const v = roundView(b);
  if (b.run) return renderRun(esc, face, am, b, d, v);
  const labelOf = (id) => {
    const o = d.orders[id];
    if (!o) return '';
    const dutyWord = { attack: 'Attack', protect: 'Protect', support: 'Support', suppress: 'Suppress', hold: 'Hold', push: b.type === 'holdHack' ? 'Work the hack' : `Board the ${b.ride ?? 'van'}`, withdraw: 'Pull out', pickOff: word('order.pickOff'), cover: word('order.cover'), holdFire: word('order.holdFire'), relocate: word('order.relocate') }[o.duty];
    const t = o.target == null ? '' : typeof o.target === 'number' ? ` ${v.enemies.find((e) => e.n === o.target)?.name ?? ''}` : ` ${b.runners.find((r) => r.id === o.target)?.handle ?? ''}`;
    return `${dutyWord}${t}`;
  };
  const yours = new Set([...Object.keys(d.orders), ...Object.keys(d.step ?? {})]).size;
  // A big raid's help (2026-12-15): Send for help while it can, then who is on the way and when.
  const inRounds = (n) => (n <= 1 ? 'next round' : `in ${n} rounds`);
  const offer = F.canSendHelp(b) ? b.help.offer : null;
  // Who, grouped by when: "Roadblock and Five Spice, in 3 rounds".
  // Who comes when, grouped by round: "Rook comes in 2 rounds, Tam in 3 rounds" (verb: 'comes' on the button, 'will be here' on the line).
  const byWhen = (list, verb) => { const m = new Map(); for (const [who, n] of list) m.set(n, [...(m.get(n) ?? []), who]); return [...m].sort((x, y) => x[0] - y[0]).map(([n, who], i) => `${nameList(who)}${i ? '' : ` ${verb(who.length)}`} ${inRounds(n)}`).join(', '); };
  const comes = (k) => (k > 1 ? 'come' : 'comes');
  const helpBtn = offer ? `<button class="btn btn--ghost fs-helpbtn" data-action="fs-help">Send for help <small>Once a fight. ${esc(byWhen(offer.map((o) => [o.runner.handle, o.delay]), comes))}. They're busy for the rest of the day.</small></button>` : '';
  const coming = (b.reinforce ?? []).filter((h) => h.help && !h.in);
  // On a tower floor (slice 4) the help climbs to the floor: the feed's words, "Help is coming up: … will be on floor 31 …".
  const helpLine = coming.length ? `<p class="fs-helpline">${b.inside ? 'Help is coming up.' : 'Help is coming.'} ${esc(byWhen(coming.map((h) => [h.runner.handle, h.round - b.round]), () => (b.inside ? `will be on floor ${b.inside.floor}` : 'will be here')))}.</p>` : '';
  const bar = d.pullAsk
    ? `<div class="fs-confirm" role="alertdialog" aria-label="${esc(word('button.pullBack'))}?">
        <p><strong>${esc(word('button.pullBack'))}?</strong> The job ends and everyone comes home. ${esc(pullCost())}</p>
        <div class="fs-bar"><button class="btn btn--ghost" data-action="fs-pull-no">Stay in the fight</button>${keyBtn(word('button.pullBack'), 'data-action="fs-pull"', { wide: true })}</div>
      </div>`
    : `<div class="fs-bar">
        ${keyBtn(word('button.nextRound'), 'data-action="fs-next"', { cls: 'fs-next', wide: true, sub: yours || d.risk ? `· ${yours ? `${yours} changed` : 'risk changed'}` : '' })}
        ${helpBtn}
        <div class="fs-bar__more">
          <button class="btn btn--ghost" data-action="fs-panel" aria-expanded="${d.panel}">${esc(word('button.changeOrders'))}</button>
          <button class="btn btn--ghost" data-action="fs-handoff">${esc(word('button.autoFight'))}</button>
          <button class="btn btn--ghost" data-action="fs-pull-ask">${esc(word('button.pullBack'))}</button>
        </div>
      </div>`;
  return `
    <div class="fs" data-callin="fs:${esc(d.key)}">
      ${paceChips(esc, am)}
      <p class="fs-title">Round ${v.round}</p>
      ${helpLine}
      ${goalLine(esc, v.goal, String(am.templateId).endsWith(':luckyTide') ? 'deck' : 'yard')}
      <h4 class="fs-h">Enemies</h4>
      <ul class="fs-list">${v.enemies.map((e) => enemyCard(esc, e)).join('')}</ul>
      <h4 class="fs-h">Crew</h4>
      <ul class="fs-list">${v.runners.map((r) => runnerRow(esc, face, r, { edited: labelOf(r.id), sel: d.panel && r.id === d.sel, panel: d.panel })).join('')}</ul>
      <div class="fs-ifnothing" aria-label="If nothing changes"><b>If nothing changes</b>${v.ifNothing.map((x) => `<p>${esc(x.text)}</p>`).join('')}${v.ticksLine ? `<p class="fs-ticks">${esc(v.ticksLine)}</p>` : ''}${v.scopeLine ? `<p class="fs-scopeline">${esc(v.scopeLine)}</p>` : ''}${v.deckLine ? `<p>${esc(v.deckLine)}</p>` : ''}</div>
      ${v.lead ? `<div class="fs-ifnothing fs-leading" aria-label="Leading"><b>Leading</b>${v.lead.lines.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
      ${riskPicker(esc, b, d, !!am.patched?.length)}
      ${d.panel ? orderPanel(esc, b, v, d) : ''}
      ${lastRound(esc, am)}
      ${bar}
    </div>`;
}

/**
 * Run and gun (2026-12-19): the run is watched, not ordered. A small card: the leg and the van, the crew's health, who is carried, and
 * Skip to the end (the fight handed off, as Auto fight).
 */
function renderRun(esc, face, am, b, d, v) {
  const ride = b.ride ?? 'van';
  const leg = Math.min(b.goal.vanRound, Math.max(1, b.round + 1));
  const goal = b.stage === 0
    ? `<p class="fs-goal"><b>Round ${leg} of ${b.goal.vanRound}</b> <span>${ride === 'lift' ? `the lift reaches the floor at the end of round ${b.goal.vanRound}` /* on a tower floor (2026-12-20) */ : `the ${esc(ride)} pulls in at the end of round ${b.goal.vanRound}`}</span></p>`
    : `<p class="fs-goal"><b>${esc(ride.charAt(0).toUpperCase() + ride.slice(1))} here</b> <span>everyone piles in, and the downed are carried</span></p>`;
  const carried = b.runners.filter((r) => r.carriedBy && !r.dead).map((r) => `${b.runners.find((x) => x.id === r.carriedBy)?.handle ?? 'Someone'} is carrying ${r.handle}.`);
  return `
    <div class="fs fs--run" data-callin="fs:${esc(d.key)}">
      <p class="fs-title">Run and gun</p>
      ${goal}
      <p class="fs-runnote">You're watching, not giving orders. Each round, half the crew runs for the next cover while the other half covers them. Anyone who goes down is carried.</p>
      ${carried.length ? `<p class="fs-helpline">${esc(carried.join(' '))}</p>` : ''}
      <h4 class="fs-h">Crew</h4>
      <ul class="fs-list">${v.runners.map((r) => runnerRow(esc, face, r, { edited: '', sel: false, panel: false })).join('')}</ul>
      ${lastRound(esc, am)}
      <div class="fs-bar"><button class="btn btn--ghost" data-action="fs-handoff">Skip to the end</button></div>
    </div>`;
}

// --- call-ins ----------------------------------------------------------------------------------------

/**
 * A call-in on an engine-2 fight: a dilemma (the tech under fire, the van that cannot wait) or death's door. Shows what
 * changed, the crew's intent, each option with what it does and what it costs, and Pull back.
 */
export function renderFightCallIn(state, esc, face = () => '') {
  const am = state.activeMission;
  const b = am.battle;
  const p = am.pending;
  const view = describePending(state);
  const v = roundView(b);
  const standing = v.runners.filter((r) => r.state === 'standing');
  const intents = standing.filter((r) => r.intent).map((r) => `<li>${esc(r.intent.text)}</li>`).join('');
  const heading = p.kind === 'door' ? "The crew is calling in: someone is at death's door" : 'The crew is calling in';
  const roster = `<ul class="fs-mini">${v.runners.map((r) => `<li class="${r.state === 'standing' ? '' : 'is-off'}">${esc(r.handle)} ${hpBar(esc, r)}${r.state === 'standing' ? '' : ` <small>${esc(STATE_WORD[r.state])}</small>`}</li>`).join('')}</ul>`;
  const outside = view.outside?.length ? `<p class="fs-outside">${esc(word('callin.outside', { outside: view.outside.join(', ') }))}</p>` : '';
  const choice = (c) => {
    // Hold's heat is the cost; the trade-off line never repeats it. A door choice keeps its own cost line.
    const extra = [c.odds, c.cost && !c.exit ? c.cost : ''].filter(Boolean);
    return `<button class="choice fs-choice ${c.exit ? 'fs-choice--exit' : ''}" data-action="pending" data-id="${esc(c.id)}">
      <span class="choice__label">${esc(c.label)}</span>
      ${c.tradeoff ? `<span class="fs-tradeoff">${esc(c.tradeoff)}</span>` : ''}
      ${c.exit ? `<span class="fs-tradeoff">${esc(c.cost)}</span>` : ''}
      ${p.kind === 'door' && !c.exit ? `<span class="fs-tradeoff">${esc(c.cost)}</span>` : ''}
      ${p.kind === 'dilemma' ? extra.map((x) => `<span class="fs-cost">${esc(x)}</span>`).join('') : ''}
    </button>`;
  };
  return `
    <div class="fs fs--call" data-callin="fscall:${esc(p.kind)}:${esc(p.key ?? p.opId ?? '')}">
      <p class="fs-title">${esc(heading)}</p>
      <p class="fs-changed">${esc(view.text)}</p>
      ${outside}
      ${dyingLine(state) ? `<p class="fs-outside">${esc(dyingLine(state))}</p>` : ''}
      ${roster}
      ${intents ? `<p class="fs-lead">${esc(word('callin.intentLead'))}</p><ul class="fs-intents">${intents}</ul>` : ''}
      <div class="choices">${view.choices.map(choice).join('')}</div>
    </div>`;
}

// --- the plan screen's fight block -------------------------------------------------------------------

/**
 * The fight block under the squad board for one of the five jobs: the fight type and objective, likely enemies, gaps,
 * who can jam, each runner's order and pull-out threshold, the risk picker and the chance of losing someone.
 * args are buildFight's (type, diff, threat, site, crew, approach, overwatch, wheels); risk is the plan's starting level.
 */
export function renderFightPlan(esc, args, risk, { adviceOpen = false } = {}) {
  const p = planView(args, risk);
  const extract = p.type === 'holdExtract';
  return `
    <section class="fs fs--plan" aria-label="The fight">
      <p class="fs-title">The fight</p>
      <p class="fs-planline">${esc(p.line)}</p>
      <p class="fs-muted">${esc(p.kindsLine)}</p>
      ${p.build ? buildAdvice(esc, p.build, adviceOpen) : ''}
      ${p.gaps.length ? `<ul class="fs-gaps">${p.gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
      ${p.jam ? `<p class="fs-muted">${esc(p.jam)}</p>` : ''}
      ${p.aim ? `<p class="fs-muted">${esc(p.aim)}</p>` : ''}
      <h4 class="fs-h">Orders${extract ? ' (hold, then board)' : ''}</h4>
      <ul class="fs-list">${p.runners.map((r) => `<li class="fs-runner">
        <span class="fs-runner__top"><strong>${esc(r.handle)}</strong>${r.protect ? '<em class="fs-tag">tech</em>' : ''}${hpBar(esc, { pips: r.pips, max: r.pips, hp: r.hp, maxHp: r.hp })}</span>
        <span class="fs-order">${r.orders.map((o) => esc(o.label)).filter((x, i, a) => a.indexOf(x) === i || extract).join(extract ? ' → ' : '')}</span>
        <small class="fs-thr">${pullsOut(r.thresholdHp)}</small>
      </li>`).join('')}</ul>
      <h4 class="fs-h">If it goes badly</h4>
      <div class="fs-seg" role="group" aria-label="Risk">${RISK_ORDER.map((k) => `<button class="fs-segbtn ${risk === k ? 'is-on' : ''}" data-action="orders" data-id="${k}" aria-pressed="${risk === k}">${esc(riskWords(k).label)}</button>`).join('')}</div>
      <p class="fs-riskdesc">${esc(riskWords(risk, !!args.nobodyDies).description)}</p>
      <p class="fs-loss"><b>${esc(p.loss[risk])}</b></p>
    </section>`;
}

/**
 * Joss's advice on the squad's builds (builds slice 3-iii, 2026-11-17): one line, closed to start; a tap opens what the fight throws
 * and what each build can do about it. Same fold pattern as Joss on Today (`.joss`); the view's `V.fightAdviceOpen` is UI-only.
 */
function buildAdvice(esc, bld, open) {
  return `
      <button class="joss joss--advice" data-action="fight-advice" aria-expanded="${open}">
        <span class="joss__badge">${jossIcon({ mood: 'neutral', size: 32 })}</span>
        <span class="joss__body"><span class="joss__name">${esc(NAMES.partner)}</span><span class="joss__line">${esc(bld.advice)}</span></span>
        <span class="joss__fold" aria-hidden="true">${open ? '▾' : '▸'}</span>
      </button>
      ${open ? `
      <h4 class="fs-h">What you'll be up against</h4>
      <ul class="fs-list">${bld.threats.map((t) => `<li class="fs-runner"><span class="fs-runner__top"><strong>${esc(t.title)}</strong></span><span class="fs-order">${esc(t.text)}</span></li>`).join('')}</ul>
      <h4 class="fs-h">What your squad can do about it</h4>
      <ul class="fs-list">${bld.answers.map((a) => `<li class="fs-runner"><span class="fs-runner__top"><strong>${esc(a.handle)}</strong>${a.tags.map((t) => `<em class="fs-tag">${esc(t)}</em>`).join('')}</span><span class="fs-order">${esc(a.text)}</span></li>`).join('')}</ul>` : ''}`;
}
