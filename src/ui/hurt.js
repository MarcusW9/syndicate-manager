// Playing hurt on the plan (2026-12-25, owner's pick C of docs/mockups/2026-12-24-playing-hurt/): who on it is patched up, what that can cost
// them, and the question Send asks before they go. The rules are core/crew.js HURT and core/mission.js oldWoundRisk; this only says them.
import { canStabilise, isPatched, patchedRisk, INJURY_DAYS } from '../core/crew.js';
import { esc, face } from './shared.js';
import { state } from './view.js';

/** Everyone the plan sends, in any seat. */
const onPlan = (plan) => [...new Set([...(plan?.crew ?? []), plan?.overwatch, plan?.wheels, plan?.standby].filter(Boolean))]
  .map((id) => state.crew.find((o) => o.id === id) ?? (state.freelancers ?? []).find((f) => f.id === id)).filter(Boolean);
export const hurtOn = (plan) => onPlan(plan).filter(isPatched);
/** The plan as the question saw it: change who goes or how, and Send asks again. */
const askSig = (plan, action) => JSON.stringify([action, plan.crew, plan.overwatch ?? null, plan.wheels ?? null, plan.approach]);
/** Send was tapped: true when it has to ask first (and now does). A second tap on the same plan goes through. */
export function askFirst(plan, action) {
  if (!hurtOn(plan).length || plan.hurtAsk === askSig(plan, action)) return false;
  plan.hurtAsk = askSig(plan, action);
  return true;
}
/** Which way of sending the open question is about ('send-job' or 'start-job'), or null. */
export const asking = (plan) => (hurtOn(plan).length ? ['send-job', 'start-job'].find((a) => plan.hurtAsk === askSig(plan, a)) ?? null : null);

const names = (list, last = 'and') => (list.length > 1 ? `${list.slice(0, -1).join(', ')} ${last} ${list.at(-1)}` : list[0]);
const oneIn = (helped) => `1 in ${Math.round(1 / patchedRisk(helped))}`;
const keepersOf = (plan, id) => onPlan(plan).filter((o) => o.id !== id && canStabilise(o));
/** Nobody dies on Story: there, what going down hurt costs is the days (2026-12-25). */
const onStory = () => state.difficulty === 'story';
/** The chance on a candidate's card in the picker, with the plan's others along. */
export const hurtOdds = (plan, op) => onStory() ? `${INJURY_DAYS.serious} days to heal if they go down` : `${oneIn(keepersOf(plan, op.id).length > 0)} chance they die if they go down`;

export const patchedTag = (text = 'Patched up') => `<span class="hurttag">${esc(text)}</span>`;
export const healDays = (op) => `${op.condition.injuryDays} ${op.condition.injuryDays === 1 ? 'day' : 'days'} to heal`;

/** One line over Send, always in view. '' with nobody patched up. */
export function hurtLine(plan) {
  const hurt = hurtOn(plan);
  if (!hurt.length) return '';
  return `<p class="hurtline"><b>${esc(names(hurt.map((o) => o.handle)))} ${hurt.length > 1 ? "aren't" : "isn't"} healed</b> and ${onStory() ? `will need ${INJURY_DAYS.serious} days to heal if they go down` : 'could die on this job'}.</p>`;
}

/** What going down means, a sentence for each set of odds: runners who share who can keep them alive share the sentence. */
function oddsLines(plan, hurt) {
  const groups = new Map();
  for (const op of hurt) {
    const keep = keepersOf(plan, op.id).map((o) => o.handle);
    const key = keep.join('|');
    if (!groups.has(key)) groups.set(key, { keep, who: [] });
    groups.get(key).who.push(op.handle);
  }
  return [...groups.values()].map(({ keep, who }) => {
    const they = who.length > 1 && groups.size === 1 ? (who.length > 2 ? 'any of them' : 'either of them') : names(who, 'or');
    const tail = keep.length ? `, or ${oneIn(false)} if ${names(keep)} ${keep.length > 1 ? 'are' : 'is'} down too.` : `. Someone who can stabilise them would make it ${oneIn(true)}.`;
    return `<p>If ${esc(they)} goes down in a fight, there is a <b>${oneIn(keep.length > 0)} chance they die</b>${esc(tail)}</p>`;
  }).join('');
}

/** The question itself, in place of the Send buttons: the odds once, a row for each patched-up runner with their own Replace, then send or go back. */
export function hurtAsk(plan, action, sendKey) {
  const hurt = hurtOn(plan);
  const they = hurt.length > 2 ? 'any of them' : hurt.length > 1 ? 'either of them' : hurt[0].handle;
  return `<div class="hurtask" role="group" aria-label="Send them hurt?">
      <div class="hurtask__box">
        <h3>${esc(names(hurt.map((o) => o.handle)))} ${hurt.length > 1 ? "aren't" : "isn't"} healed</h3>
        ${onStory() ? '' : oddsLines(plan, hurt)}
        <p class="hurtask__more">If ${esc(they)} is hurt again, the wound takes ${INJURY_DAYS.serious} days to heal.${plan.approach === 'loud' ? ' On a loud job, that happens more often than not.' : ''}</p>
        <ul>${hurt.map((op) => `<li>${face(op, 'sm')}<span><b>${esc(op.handle)}</b>${patchedTag(healDays(op))}</span><button data-action="hurt-replace" data-id="${esc(op.id)}" aria-label="Replace ${esc(op.handle)}">Replace</button></li>`).join('')}</ul>
      </div>
      <div class="hurtask__go">${sendKey}<button class="btn btn--ghost" data-action="hurt-back">Go back</button></div>
    </div>`;
}

/** Why Committed is closed on this plan, or ''. */
export function committedClosed(plan) {
  const hurt = hurtOn(plan);
  return hurt.length ? `<p class="hurtline small"><b>Committed is closed.</b> ${esc(names(hurt.map((o) => o.handle)))} ${hurt.length > 1 ? "aren't" : "isn't"} healed, and a committed crew fights on with runners down.</p>` : '';
}
/** The slot this runner holds on the plan, for Replace. */
export const slotOf = (plan, id) => (plan.crew.includes(id) ? `in:${plan.crew.indexOf(id)}` : plan.overwatch === id ? 'over' : plan.wheels === id ? 'van' : null);
