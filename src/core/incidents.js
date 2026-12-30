// Incidents: the small automatic moments of a run, and the rules around them (PLAN-CORE-LOOP.md).
// Pure logic: these functions plan, choose and price; core/mission.js applies the results to the
// cloned state, so growth, reports and earned traits stay in one place.
//
// Rules that must hold (tests/incidents.test.js): an incident never kills and never makes anyone
// critical (a serious injury at worst); every decision it raises has an exit; every modifier it
// uses shows in the roll's notes, the same numbers the planning read uses.

import { INCIDENTS, ZONES, ZONE_POOLS, OFF_APPROACH, ALERT_MAX, ALERT_FIGHT } from '../data/incidents.js';
import { DISTRICT_INCIDENTS } from '../data/districtIncidents.js';
import { crewRoll, effectiveStat, INJURY_DAYS, PUSHED_DAYS } from './crew.js';
import { successChance, rollTarget } from './risk.js';
import { overwatchKit, baseKit } from './gear.js';
import { BATTLE } from '../data/battle.js';
import { FIGHT } from '../data/fights.js';

export { ZONES, ALERT_MAX, ALERT_FIGHT };
export const incidentById = (id) => INCIDENTS[id] ?? null;

/** An incident with its district's own lines where written (data/districtIncidents.js), else the generic ones. */
export const incidentIn = (id, district) => {
  const base = INCIDENTS[id];
  if (!base) return null;
  const local = DISTRICT_INCIDENTS[district]?.[id];
  return local ? { ...base, ...local } : base;
};

// Overwatch kits: the rifle and the drone are gear now (slice 5; data/gear.js), carried by
// whoever takes overwatch. This is the street version of each, for reads before anyone's picked.
export const OVERWATCH_KIT = { rifle: baseKit('rifle'), drone: baseKit('drone'), deck: baseKit('deck') };

/** The incidents a job will meet, zone by zone: [{ zone, ids }]. More inside on threat 3+ work. */
export function planIncidents(rng, approach, threat) {
  const draw = (zone) => { const pool = ZONE_POOLS[zone][approach] ?? ZONE_POOLS[zone].stealth; return pool[Math.floor(rng() * pool.length)]; };
  const inside = Array.from({ length: threat >= 3 ? 2 : 1 }, () => draw('inside'));
  if (approach !== 'loud' && rng() < OFF_APPROACH.chance) inside[inside.length - 1] = OFF_APPROACH.incident;
  return [{ zone: 'in', ids: [draw('in')] }, { zone: 'inside', ids: inside }, { zone: 'target', ids: [draw('target')] }];
}

/**
 * Weave zone markers and incidents into a job's queue of beats and crises: the way in after the
 * first beat, inside after the middle beat, the target (and the way out) before the last beat.
 */
export function weaveIncidents(queue, plan) {
  const beats = queue.map((q, i) => (q.type === 'beat' ? i : -1)).filter((i) => i >= 0);
  const at = { in: beats[0] + 1, inside: beats[Math.floor(beats.length / 2)] + 1, target: beats.at(-1) };
  const steps = (zone) => [{ type: 'zone', zone }, ...plan.find((p) => p.zone === zone).ids.map((id) => ({ type: 'incident', id, zone }))];
  const out = [...queue];
  // Insert from the back so earlier positions stay put.
  out.splice(at.target, 0, ...steps('target'), { type: 'zone', zone: 'out' });
  out.splice(at.inside, 0, ...steps('inside'));
  out.splice(at.in, 0, ...steps('in'));
  return out;
}

/** An incident's difficulty on this job: the job's typical roll, the incident's own step, and the alert. */
export function incidentDifficulty(tpl, am, inc) {
  return Math.round(rollTarget({ threat: am.threat ?? tpl.threat, rookie: tpl.rookie })) + (inc.diff ?? 0) + (am.alert ?? 0);
}

/**
 * incidentDifficulty in parts, for the plan's "why" (2026-11-19): [{ label, value }] that add up to it exactly.
 * baseThreat: the job's own threat before this offer's street talk made it hotter or quieter (core/jobs.js jobView).
 */
export function difficultyParts(tpl, am, inc, baseThreat = tpl.threat) {
  const threat = am.threat ?? tpl.threat;
  const usual = Math.round(rollTarget({ threat: baseThreat, rookie: tpl.rookie }));
  const now = Math.round(rollTarget({ threat, rookie: tpl.rookie }));
  const parts = [{ label: `threat ${baseThreat}${tpl.rookie ? ' rookie' : ''} job`, value: usual }];
  if (now !== usual) parts.push({ label: now > usual ? 'hotter than usual' : 'quieter than usual', value: now - usual });
  if (inc.diff) parts.push({ label: inc.diff > 0 ? 'a harder one' : 'an easier one', value: inc.diff });
  if (am.alert) parts.push({ label: 'alert', value: am.alert });
  return parts;
}

/**
 * Who handles an incident: whoever on the inside team has the best odds with any stat it allows,
 * by the shared crew rule (backup, short-handed, extra bodies, traits, intel). Returns
 * { roll: { op, value, notes }, stat, chance } or null if nobody can.
 */
export function handlerFor(able, inc, diff, rollCtx) {
  let best = null;
  for (const stat of inc.stats) {
    const roll = crewRoll(able, stat, { ...rollCtx, incident: true }); // incident: Teamwork may sit it out (data/jobStats.js TEAMWORK.incidents)
    if (!roll) continue;
    const chance = successChance(roll.value, diff);
    if (!best || chance > best.chance) best = { roll, stat, chance };
  }
  return best;
}

/**
 * The best save for someone in trouble: overwatch (if it can see this zone and has a use left),
 * or the best fighter on the inside team. Overwatch rolls at one easier than the incident; a
 * teammate at the incident's own difficulty. Returns { via, op, stat, value, notes, need, chance } or null.
 */
export function bestSave({ victim, able, overwatch, overwatchOp, zone, diff }) {
  const options = [];
  const kit = overwatch && overwatchOp ? overwatchKit(overwatchOp, overwatch.kit) : null;
  if (kit && overwatch.left > 0 && (kit.indoors || ZONES[zone]?.open)) {
    const s = effectiveStat(overwatchOp, kit.stat);
    const d = diff - 1;
    const value = s.value + kit.bonus;
    options.push({ via: 'overwatch', kit: overwatch.kit, op: overwatchOp, stat: kit.stat, value, notes: [`${kit.name.toLowerCase()} from overwatch`, ...kit.notes, ...s.notes], need: 10 + d, chance: successChance(value, d) });
  }
  for (const op of able) {
    if (op.id === victim.id) continue;
    const s = effectiveStat(op, 'combat');
    options.push({ via: 'inside', op, stat: 'combat', value: s.value, notes: s.notes, need: 10 + diff, chance: successChance(s.value, diff) });
  }
  options.sort((a, b) => b.chance - a.chance);
  return options[0] ?? null;
}

/**
 * The decision options a run can stop for. Every list has an exit (`exit: true`) that brings
 * everyone home. standby: the operative waiting at the van, if they haven't been called yet
 * (slice 3): at max alert they can join the inside team (the alert stays up); for someone badly
 * hurt they can go in, get them out and take their place.
 */
export function decisionChoices(pending, { patient = null, standby = null, raid = false, engine2 = false, canClear = false, backup = null, crewNames = null, ride = 'van', oldWound = null, story = false } = {}) {
  // A fight's call-ins (slice 6; core/battle.js). At death's door the safe way is listed first.
  // In a raid on a hall (core/raids.js) pulling back is walking out the back: the hall's costs.
  const pullBack = raid ? 'Everyone gets out by the back stairs (a parting shot can hurt, never kill). We lose what was kept there, pay for repairs, and the hall is shut for a week.'
    : engine2 ? `Everyone comes home. No pay, heat +${FIGHT.retreat.heat}, reputation −${FIGHT.retreat.rep}. No parting shots: the whole crew pulls back together.`
      : `Everyone comes home. No pay, heat +${BATTLE.retreat.heat}, reputation −${BATTLE.retreat.rep}, and the enemy gets a parting shot as the crew runs (it can hurt, never kill).`;
  // Playing hurt (2026-12-25): a patched-up runner who has gone down may die whatever is picked (`oldWound`, "1 in 4"), so no choice says they are safe.
  const old = oldWound ? ` ${patient?.handle ?? 'They'} wasn't healed, so there is still a ${oldWound} chance they die.` : '';
  const withOld = (list) => (old ? list.map((c) => ({ ...c, cost: `${c.cost.replace('Everyone comes home', 'The crew goes home').replace(', out of danger,', '')}${old}` })) : list);
  if (pending.kind === 'door') {
    const who = patient?.handle ?? 'them';
    return withOld([
      { id: 'out', label: raid ? `Get ${who} out the back` : `Pull back and get ${who} out`, cost: pullBack, exit: true },
      ...(standby ? [{ id: 'rescue', label: `Send ${standby.handle} in to get ${who} out`, cost: `${standby.handle} drags ${who} clear and takes their place in the fight.` }] : []),
      // The middle way (2026-12-15, owner: "not guaranteed to pull back"): a fight-2 crew with someone still standing drags them into cover and fights on one short.
      ...(engine2 && canClear ? [{ id: 'clear', label: `Get ${who} clear and fight on`, cost: `${who} is dragged into cover, out of danger, and sits out the rest of the job. The rest fight on one short.` }] : []),
      { id: 'fight', label: `Keep fighting with ${who} down`, cost: story ? `${who} will live, but needs ${INJURY_DAYS.serious + PUSHED_DAYS} days to heal unless someone stabilises them in time.` : `${who} could die unless someone stabilises them in time.`, push: true },
    ]);
  }
  if (pending.kind === 'standoff') {
    return [
      raid ? { id: 'press', label: 'Hold the door', cost: 'They back off down the stairs for now. The hall is held, and they\'ll remember (heat +1).' }
        : { id: 'press', label: 'Push past them', cost: `Alert goes up by ${BATTLE.press.alert} and heat by ${BATTLE.press.heat}. The enemies left standing are still out there.` },
      { id: 'out', label: raid ? 'Walk out the back' : 'Pull back', cost: pullBack, exit: true },
    ];
  }
  // The way out after going loud (2026-12-19, the owner's picks; docs/mockups/2026-12-19-run-and-gun): run for it and watch, or dig in while
  // runners come from home (offered only with someone free to send), or leave the goods and slip out.
  // The backup call (2026-12-22, drafts/PLAN-backup-call.md): Dig in is "they handle it" (nobody sent) or one runner from the tong, each
  // with the risk of the fight played ahead (core/runfight.js backupRead) and the round they get there.
  if (pending.kind === 'wayout') {
    const alone = backup?.alone ?? null;
    const who = crewNames?.length === 1 ? crewNames[0] : 'They';
    return [
      { id: 'run', label: 'Run and gun', risk: backup?.run?.risk ?? null, harm: backup?.run?.harm ?? null, cost: `They make for the ${ride} now, cover to cover, and you watch without giving orders. Anyone who goes down is carried, and nobody is left behind. Whoever is running is out in the open, so expect wounds.` },
      { id: 'hold', label: crewNames?.length === 1 ? `${who} handles it` : 'They handle it', group: 'backup', risk: alone?.risk ?? null, harm: alone?.harm ?? null,
        cost: `${who === 'They' ? 'They dig' : `${who} digs`} in to fight it out, and you give the orders. Nobody else from your tong is put at risk.` },
      ...(backup?.helpers ?? []).map((h) => ({ id: `hold:${h.op.id}`, label: `Send ${h.op.handle}`, group: 'backup', opId: h.op.id, delay: h.delay, from: h.from ?? null, risk: h.risk, harm: h.harm,
        cost: `${h.op.handle} comes from ${h.from ?? 'home'} and arrives in round ${h.delay}. Until then the crew holds alone, and after that ${h.op.handle} is in as much danger as the rest.` })),
      { id: 'out', label: 'Drop it and slip out', cost: 'They leave what they came for and get out quietly. Everyone comes home, but there is no pay.', exit: true },
    ];
  }
  if (pending.kind === 'alert') {
    return [
      ...(standby ? [{ id: 'standby', label: `Call ${standby.handle} in from standby`, cost: 'They join the team: one more to back up rolls and pull someone out of trouble. The alert stays up.' }] : []),
      { id: 'loud', label: 'Go loud and finish it fast', cost: 'Heat goes up by 2, and the rest of the job is a fight: everyone in the way, the target, and a running fight out to the van.' },
      { id: 'out', label: 'Pull out', cost: 'Everyone comes home, but there is no pay.', exit: true },
    ];
  }
  return withOld([
    ...(standby ? [{ id: 'rescue', label: `Send ${standby.handle} in to get ${patient?.handle ?? 'them'} out`, cost: `${standby.handle} takes their place on the team.` }] : []),
    { id: 'keep', label: `Keep going without ${patient?.handle ?? 'them'}`, cost: 'They sit out the rest of the job while the others carry on.' },
    { id: 'out', label: 'Pull everyone out', cost: 'Everyone comes home, but there is no pay.', exit: true },
  ]);
}

/** Does the backup call's read say the crew can hold alone (Low or Moderate)? Then "they handle it" is the call's first pick (ui/jobscreen.js) and what cautious and steady orders do. */
export const canHoldAlone = (backup) => ['low', 'moderate'].includes(backup?.alone?.risk);

/**
 * What standing orders do at a decision when the crew doesn't call you (core/autorun.js ORDERS).
 * Steady and Committed crews use standby when they have one; Cautious crews pull out (owner, 2026-10-27).
 */
export function ordersDecision(kind, ordersId, { standby = false, canClear = false, cleared = 0, backup = null } = {}) {
  const cautious = ordersId === 'cautious';
  // Nobody's orders leave someone on the floor: only the player can choose to keep fighting over them. In a fight-2 fight
  // (canClear, 2026-12-15) Steady crews drag the first one down into cover and fight on one short, and pull back if a second
  // goes down (cleared: how many are already out of it); Committed crews drag every one clear; Cautious go home.
  if (kind === 'door') {
    if (standby && !cautious) return { id: 'rescue', why: 'Someone went down, so they sent standby in to drag them clear.' };
    if (canClear && (ordersId === 'committed' || (!cautious && !cleared))) return { id: 'clear', why: 'Someone went down, so they dragged them into cover and fought on one short.' };
    if (canClear && !cautious) return { id: 'out', why: 'A second runner went down, and steady orders don\'t fight on two short.' };
    return { id: 'out', why: 'Someone went down, and nobody\'s orders leave a friend on the floor.' };
  }
  if (kind === 'standoff') return BATTLE.orders[ordersId]?.press ? { id: 'press', why: 'Committed orders: they pushed past the enemies still standing.' } : { id: 'out', why: 'There were enemies still standing, and the orders said not to force it.' };
  // The way out (2026-12-19; the backup call, 2026-12-22): Committed crews run for it. The others hold alone when the read says the fight
  // alone is Low or Moderate (Joss's line, core/squad.js JOSS_ACCEPTS), else send the runner who makes it safest, else run for it.
  if (kind === 'wayout') {
    if (ordersId === 'committed') return { id: 'run', why: 'Committed orders say to run for it rather than dig in.' };
    if (canHoldAlone(backup)) return { id: 'hold', why: 'Holding alone looked like a fight they could handle.' };
    const best = (backup?.helpers ?? []).reduce((a, h) => (!a || h.harm < a.harm ? h : a), null);
    if (best && best.harm < backup.alone.harm) return { id: `hold:${best.op.id}`, why: `Holding alone looked too risky, and ${best.op.handle} was the runner who made it safest.` };
    return { id: 'run', why: backup?.helpers?.length ? 'Holding alone looked too risky, and nobody they could call made it safer.' : 'Holding alone looked too risky, and nobody from the tong was free to come.' };
  }
  if (kind === 'alert') {
    if (standby && !cautious) return { id: 'standby', why: 'Their cover was blown, so they called standby in from the van.' };
    return ordersId === 'committed' ? { id: 'loud', why: 'Committed orders: they went loud to finish it.' } : { id: 'out', why: 'Their cover was blown, and the orders said not to force it.' };
  }
  if (cautious) return { id: 'out', why: 'Cautious orders: someone badly hurt means everyone goes home.' };
  return standby ? { id: 'rescue', why: 'They sent standby in to get their wounded out.' } : { id: 'keep', why: 'They got their wounded somewhere safe and carried on.' };
}

/**
 * Standby's own save, once they've joined the inside team: a second try when the first save
 * missed or nobody could make one (slice 3, option B). Combat at the incident's difficulty.
 */
export function standbySave({ standbyOp, victim, first, diff }) {
  if (!standbyOp || standbyOp.id === victim.id || first?.op.id === standbyOp.id) return null;
  const s = effectiveStat(standbyOp, 'combat');
  return { via: 'standby', op: standbyOp, stat: 'combat', value: s.value, notes: ['standby', ...s.notes], need: 10 + diff, chance: successChance(s.value, diff) };
}
