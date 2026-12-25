// What the engine-2 screens show (battle rework slice 2; drafts/SPEC-battle-orders.md section 20), built from the
// rules' own read models and nothing else: previewRound (the threats with their shown chances, each runner's
// intended action and the order behind it, "if nothing"), exposures/aimChance through it, riskThreshold, and
// fightOdds/fightOddsFor for the plan. No chance is worked out here (shown = used). Pure: no DOM, never draws.
//
// roundView(b) is the round screen and the call-in card; planView(...) is the plan screen's fight block.

import * as F from './fight.js';
import { makeRng } from './rng.js';
import { FIGHT } from '../data/fights.js';
import { ENEMIES } from '../data/fights.js';
import { MOVES, PAYLOADS, buildMoves } from '../data/builds.js';
import { immuneTo, offTarget } from './builds.js';
import { lineText, storyText, kindWord, kindPlural, enemyName, chanceWord, hpWord, nameList } from './fighttext.js';
import { FIGHT_TEXT } from '../data/fightText.js';

const handleOf = (b, id) => b.runners.find((r) => r.id === id)?.handle ?? id;
const boarding = (b) => b.type === 'holdExtract' && b.stage === 1;
const enemyOf = (b, n) => b.enemies.find((e) => e.n === n);
const nameOfEnemy = (b, n) => { const e = enemyOf(b, n); return e ? enemyName(e.kind, n, b.inside) : String(n); };

/** An order as the order chip reads it: "Protect Static", "Attack", "Work the hack". */
export function orderLabel(b, o) {
  if (!o) return '';
  const prot = b.goal.protect;
  switch (o.duty) {
    case 'attack': return typeof o.target === 'number' ? `Attack ${nameOfEnemy(b, o.target)}` : 'Attack';
    case 'protect': { const t = o.target === 'protected' || o.target == null ? prot : o.target; return t ? `Protect ${handleOf(b, t)}` : 'Protect the weakest'; }
    case 'support': return 'Support';
    case 'suppress': return 'Suppress'; // the assault rifle's order (2026-12-10)
    case 'hold': return 'Hold';
    case 'push': return b.type === 'holdHack' ? 'Work the hack' : `Board the ${b.ride ?? 'van'}`;
    case 'withdraw': return 'Pull out';
    default: return o.duty;
  }
}

/** The order behind an action, short: what the intent line puts in its brackets ("protecting Static", "fallback: attack"). */
function whyOf(b, a, o) {
  if (a.from === 'safety') return 'pull-out threshold';
  if (a.from === 'last') return 'nothing else to do';
  const duty = a.from === 'fallback' ? o.fallback : o;
  const prot = b.goal.protect;
  const word = ({
    attack: () => (typeof duty?.target === 'number' ? `attacking ${nameOfEnemy(b, duty.target)}` : 'attack order'),
    protect: () => { const t = duty?.target === 'protected' || duty?.target == null ? prot : duty.target; return t ? `protecting ${handleOf(b, t)}` : 'protecting the weakest'; },
    support: () => 'support order',
    suppress: () => 'suppress order',
    hold: () => 'holding',
    push: () => 'standing order',
    withdraw: () => 'ordered out',
  })[duty?.duty]?.() ?? 'orders';
  return a.from === 'fallback' ? `fallback: ${word}` : word;
}

/** The intent line for one previewed action: the key and its slots filled, in the owner's wording. */
function intentOf(b, r, a, o) {
  const slots = { who: r.handle, why: whyOf(b, a, o), ...(b.ride ? { ride: b.ride } : {}) };
  if (a.kind === 'attack' || a.kind === 'closeIn' || a.kind === 'overcharge' || a.kind === 'stepOut' || a.kind === 'slug') slots.enemy = nameOfEnemy(b, a.target);
  // The shotgun (2026-12-16): the cone's bodies, as the round will read them (previewRound), and the call on stepping out.
  const cone = a.cone && (a.kind === 'attack' || a.kind === 'stepOut');
  if (cone) slots.enemies = nameList(a.cone.targets.map((n) => nameOfEnemy(b, n)));
  if (a.call) slots.call = lineText(`view.step.${a.call}`);
  if (a.kind === 'burst' || a.kind === 'suppress' || a.kind === 'throw') slots.enemies = nameList((a.targets ?? []).map((n) => nameOfEnemy(b, n)));
  if (a.kind === 'suppress') { const left = F.suppressLeft(r) - 1; slots.left = left === Infinity ? '' : lineText(left === 0 ? 'view.magazineLast' : left === 1 ? 'view.magazine' : 'view.magazines', { n: left }); }
  if (['shield', 'patch', 'stabilise', 'carry'].includes(a.kind)) slots.target = handleOf(b, a.target);
  const frag = a.kind === 'throw' && a.move === 'fragGrenade'; // the Frag Grenade's own words (2026-12-11)
  const key = frag ? (a.pop ? 'intent.fragTwice' : 'intent.frag') : a.kind === 'throw' && a.pop ? 'intent.throwTwice' : cone ? (a.stepping ? 'intent.coneStep' : a.out ? 'intent.coneOut' : 'intent.cone') : `intent.${a.kind}`; // a Grenadier's goes off twice (2026-12-11)
  return { kind: a.kind, from: a.from, text: (lineText(key, slots).trim() + (a.barrels ? ' ' + lineText('view.barrels') : '')).trim(), ...(a.barrels ? { barrels: true } : {}), ...(cone ? { cone: a.cone.targets, out: !!a.out } : {}) };
}

/** A threat as the screen shows it, with the chance and its damage in HP after the target's soak (the line adds neither). */
/** The sniper's order choices on the round screen (2026-12-09): the same shape as orderChoices. null with no sniper on the perch. */
export function sniperChoices(b) {
  const ow = b.overwatch;
  if (!F.everyRound(ow) || ow.down) return null;
  const up = F.enemiesUp(b).map((e) => ({ id: e.n, label: enemyName(e.kind, e.n, b.inside) }));
  const crew = F.standing(b).map((r) => ({ id: r.id, label: r.handle }));
  return [
    { duty: 'pickOff', label: lineText('order.pickOff'), targets: [{ id: null, label: lineText('order.pickOff.any') }, ...up] },
    { duty: 'cover', label: lineText('order.cover'), targets: crew },
    { duty: 'holdFire', label: lineText('order.holdFire'), targets: [] },
    { duty: 'relocate', label: lineText('order.relocate'), targets: [] },
  ];
}

/** The sniper's line on the round screen (2026-12-09): whom the scope is on, or that they move off a threatened perch, stay on it, or are out. */
function scopeLineOf(b, pv) {
  const ow = b.overwatch;
  if (!pv || !F.everyRound(ow)) return null;
  const who = ow.handle;
  if (ow.down) return lineText('view.sniperDown', { who });
  const o = F.sniperOrder(b);
  if (o.duty === 'relocate') return lineText('view.sniperRelocates', { who });
  if (F.sniperMoves(b)) return lineText('view.sniperMoves', { who });
  if (o.duty === 'holdFire') return [lineText('view.sniperHolds', { who }), F.perchThreat(b) ? lineText('view.sniperStays', { who }) : null].filter(Boolean).join(' ');
  const covering = o.duty === 'cover' && pv.overwatch && b.threats.some((t) => t.kind === 'aim' && !t.cancelled && t.target === o.target && t.enemy === pv.overwatch.enemy);
  const givesAway = (ow.shots ?? 0) + 1 >= FIGHT.sniper.spotAfter && !F.perchSpotted(b); // this shot is the one that gets the perch spotted
  // Covering warns as well (2026-12-13): it used to return before the warning, so the shot that gave the perch away under Cover had none.
  if (covering) return [lineText('view.scopeCover', { who, runner: handleOf(b, o.target), enemy: nameOfEnemy(b, pv.overwatch.enemy) }), givesAway ? lineText('view.perchWarn') : null, F.perchThreat(b) ? lineText('view.sniperStays', { who }) : null].filter(Boolean).join(' ');
  const shot = pv.overwatch && !pv.overwatch.act ? lineText(givesAway ? 'view.scopeSpotted' : 'view.scope', { who, enemy: nameOfEnemy(b, pv.overwatch.enemy) }) : null;
  return F.perchThreat(b) ? [shot, lineText('view.sniperStays', { who })].filter(Boolean).join(' ') : shot;
}

function threatOf(b, t, exp) {
  const e = enemyOf(b, t.enemy);
  const enemy = nameOfEnemy(b, t.enemy);
  if (t.kind === 'perch') { // a shot at the sniper's perch (FIGHT.sniper): no armour up there, the drawn hit lands whole
    const who = b.overwatch?.handle ?? '';
    return { id: t.id, kind: 'perch', enemy: t.enemy, target: 'perch', chance: t.shown, hit: t.hit, text: lineText('threat.perch', { enemy, who, chance: chanceWord(t.shown), hp: hpWord(t.hit) }), e };
  }
  const late = t.late ? ` ${lineText('view.threat.late')}` : ''; // a chilled enemy's held shot, now coming (2026-12-11)
  if (t.kind === 'aim') {
    const x = exp.find((y) => y.id === t.id); // a shielded shot is taken by its shield: their cover, their chance
    const who = handleOf(b, x?.target ?? t.target);
    const lands = x?.lands ?? t.hit; // what it takes off whoever faces it, after their armour's soak (the shot rule's own landsOn)
    return { id: t.id, kind: 'aim', enemy: t.enemy, target: x?.target ?? t.target, shieldedBy: x?.shieldedBy ?? null, chance: t.chance, hit: lands, ...(t.late ? { late: true } : {}), text: lineText('threat.aim', { enemy, who, chance: chanceWord(t.chance), hp: hpWord(lands) }) + late, e };
  }
  const slots = { enemy, who: t.target ? handleOf(b, t.target) : '' };
  return { id: t.id, kind: t.kind, enemy: t.enemy, target: t.target, ...(t.late ? { late: true } : {}), text: lineText(`threat.${t.kind}`, slots) + late, e };
}

/** A shot a Frost Grenade thrown this round will hold (2026-12-11): the line says so; it comes next round instead. A Grenadier's freezes the body, and the shot is lost. */
function heldOf(b, exp, th) {
  const x = exp.find((y) => y.id === th.id);
  if (x?.frozenBy) return { ...th, frozenBy: x.frozenBy, text: `${th.text} ${lineText('threat.frozenBy', { who: handleOf(b, x.frozenBy) })}` }; // a Grenadier's: lost to the freeze
  if (!x?.heldBy) return th;
  return { ...th, heldBy: x.heldBy, text: `${th.text} ${lineText('threat.held', { who: handleOf(b, x.heldBy) })}` };
}

/** A shot a runner will try to suppress this round (2026-12-10): the line says what it is at if the suppression lands (half, FIGHT.suppress). */
function suppressedOf(b, pv, th) {
  if (th.kind !== 'aim') return th;
  const a = pv.actions.find((x) => x.kind === 'suppress' && (x.targets ?? []).includes(th.enemy));
  if (!a) return th;
  const half = FIGHT.suppress.mode === 'halve' ? th.chance / 2 : FIGHT.suppress.mode === 'minus' ? Math.max(0, th.chance - FIGHT.suppress.minus) : 0;
  return { ...th, suppressedBy: a.who, ifSuppressed: half, text: `${th.text} ${lineText('threat.suppressed', { who: handleOf(b, a.who), chance: chanceWord(half) })}` };
}

/** Where the objective stands: the goal track and the clocks, as plain numbers (the screen draws them). */
function goalOf(b) {
  if (b.type === 'holdHack' && b.stage === 1) return { type: 'wayOut', round: b.round, up: b.enemies.filter((e) => !e.out && !e.fled).length, coming: b.arriving.length };
  if (b.type === 'holdHack') {
    const tech = b.goal.protect ? handleOf(b, b.goal.protect) : null;
    return { type: 'hack', work: b.goal.work, needed: FIGHT.workNeeded, alarm: b.clock, deadline: b.deadline, tech, round: b.round };
  }
  if (b.type === 'holdHall') return { type: 'hall', round: b.round, cap: b.cap, up: b.enemies.filter((e) => !e.out && !e.fled).length, turret: b.turret ? b.turret.left : null };
  // On a tower floor (slice 4, 2026-12-19) the goal names the room the crew holds, not the yard: the server room, or the job's own
  // (b.inside.room, 2026-12-20).
  if (b.type === 'holdYard') return { type: 'yard', round: b.round, up: b.enemies.filter((e) => !e.out && !e.fled).length, coming: b.arriving.length, ...(b.inside ? { label: lineText('inside.goal', { room: FIGHT_TEXT[`inside.room.${b.inside.room ?? 'server'}`] }) } : {}) };
  return { type: 'extract', stage: b.stage, vanRound: b.goal.vanRound, vanLeaves: b.goal.vanLeaves, round: b.round, held: !!b.vanHeld, ride: b.ride ?? 'van' };
}

/** What state a runner is in, for the roster. */
const stateOf = (r) => (r.dead ? 'dead' : r.withdrawn ? 'out' : r.aboard ? 'aboard' : r.down ? (r.stable ? 'stable' : 'down') : 'standing');

/**
 * The round screen's data. With the round drawn (b.drawn), the threats, intents, exposure and "if nothing" come
 * from previewRound; before that, only the roster and the goal. Never draws.
 */
/** The end-of-round tick line: the HP each infected or burning enemy will lose ({hp}, from the payload's tick), one sentence a word and tick size
 * ({word}: the payload's log word, "Vector", "Contagion", "Fire"). */
function ticksText(b, ticks) {
  const groups = [...new Set(ticks.map((t) => `${t.word ?? 'Vector'}|${t.hp}`))];
  return groups.map((g) => { const [word, hp] = [g.slice(0, g.lastIndexOf('|')), Number(g.slice(g.lastIndexOf('|') + 1))]; return lineText('ticks', { word, hp: hpWord(hp), enemies: nameList(ticks.filter((t) => (t.word ?? 'Vector') === word && t.hp === hp).map((t) => nameOfEnemy(b, t.enemy))) }); }).join(' ');
}

/** The statuses an enemy carries, for its card (2026-11-19): [{ st, label, text }] in the engine's order, only while it is up. `label` is the row's
 * always-shown words (the status and its number); `text` is the line a tap opens. The numbers are the rules' own (the payload that put it on). */
export function statusesView(e) {
  if (e.out || e.fled) return [];
  return F.STATUSES.filter((st) => e[st]).map((st) => {
    const s = e[st]; const pay = PAYLOADS[s.payload];
    const slots = { hp: hpWord(s.tick ?? 0), n: s.left ?? 0, extra: hpWord(pay?.expose?.extra ?? 0), word: pay?.word ?? '' };
    const timed = s.left == null ? 'Fall' : s.left === 1 ? 'Last' : 'Rounds';
    const extra = st === 'exposed' && pay?.expose?.extra ? 'Extra' : '';
    const jumps = (pay?.pieces ?? []).some((p) => p.when === 'onKill' && p.what?.spread === st); // a strain that spreads says so (Contagion)
    // Chilled (2026-12-11) says where its shot is: held for next round, or this round's late one.
    const chill = st === 'chilled' ? (s.held ? 'Held' : s.late != null ? 'Late' : '') : '';
    const text = lineText(`view.status.${st}.text${st === 'infected' || st === 'burning' ? timed : chill || extra}`, slots) + (jumps ? ` ${lineText('view.status.jumps')}` : '');
    return { st, label: lineText(`view.status.${st}${chill ? `.${chill.toLowerCase()}` : ''}`, slots), text };
  }).concat(e.knocked != null && e.cover !== 'open' ? [{ st: 'knocked', label: lineText('view.status.knocked'), text: lineText('view.status.knocked.text') }] : []); // Knocked Back (2026-12-17): not a status to the rules, a row on the card
}

export function roundView(b) {
  const pv = b.drawn ? F.previewRound(b) : null;
  const exp = pv?.exposure ?? [];
  const enemies = b.enemies.map((e) => ({
    n: e.n, kind: e.kind, name: enemyName(e.kind, e.n, b.inside), infected: !!e.infected && !e.out && !e.fled, pips: F.hpUnits(e.hp), max: F.hpUnits(e.max), hp: Math.max(0, e.hp), maxHp: e.max, out: !!(e.out || e.fled), fled: !!e.fled, cover: e.cover, approaching: !!e.approaching,
    threats: (pv?.threats ?? []).filter((t) => t.enemy === e.n && !t.cancelled).map((t) => heldOf(b, exp, suppressedOf(b, pv, threatOf(b, t, exp)))),
    statuses: statusesView(e),
  }));
  const runners = b.runners.map((r) => {
    const o = F.orderOf(b, r);
    const a = pv?.actions.find((x) => x.who === r.id);
    const shots = exp.filter((x) => x.target === r.id);
    return {
      id: r.id, handle: r.handle, pips: F.hpUnits(r.hp), max: F.hpUnits(r.max), hp: Math.max(0, r.hp), maxHp: r.max, state: stateOf(r), cover: r.cover, protect: r.id === b.goal.protect, medic: !!r.medic, jammer: !!r.jammer,
      // Close combat (2026-12-01): a bare-handed runner's tag, "in close" once they are in among an enemy group, else "bare hands".
      // A rifle inside (2026-12-02): its tag says when it is at close range (a closed zone, or in among a group) and what that costs the roll.
      reach: r.melee ? lineText(r.close != null ? 'view.inClose' : 'view.bareHands', {}) : r.closeRange ? lineText(b.closed || r.close != null ? 'view.rifleClose' : 'view.rifle', { n: r.closeRange }) : null,
      hit: r.hit ?? FIGHT.hit, strongHit: (r.hit ?? FIGHT.hit) * FIGHT.strongMult, hitLine: lineText('view.hit', { hit: r.hit ?? FIGHT.hit, strong: (r.hit ?? FIGHT.hit) * FIGHT.strongMult }),
      order: o.duty, orderTarget: o.target, orderLabel: orderLabel(b, o),
      intent: a && F.standing(b).some((x) => x.id === r.id) ? intentOf(b, r, a, o) : null,
      shots: shots.map((x) => ({ enemy: nameOfEnemy(b, x.enemy), chance: x.chance, text: chanceWord(x.chance), pips: F.hpUnits(x.lands), hp: x.lands, shielded: !!x.shieldedBy })),
      threshold: F.hpUnits(pv?.thresholds[r.id] ?? F.riskThreshold(b, r)), thresholdHp: pv?.thresholds[r.id] ?? F.riskThreshold(b, r),
      ...(r.shotgun ? { shotgun: { said: b.stepCall?.[r.id] ?? null, out: r.stepOut != null } } : {}), // the shotgun's stance (2026-12-16): the player's word, if any
    };
  });
  return {
    round: b.round, drawn: !!pv, type: b.type, stage: b.stage, goal: goalOf(b), risk: b.risk.level, ride: b.ride ?? 'van',
    ticks: (pv?.ticks ?? []).map((t) => ({ enemy: t.enemy, name: nameOfEnemy(b, t.enemy), pips: F.hpUnits(t.hp), hp: t.hp })),
    ticksLine: pv?.ticks?.length ? ticksText(b, pv.ticks) : null,
    enemies, runners, ifNothing: pv?.ifNothing ?? [], overwatch: pv?.overwatch ?? null, doors: pv?.doors ?? null,
    threatLines: enemies.flatMap((e) => e.threats.map((t) => t.text)),
    vanLine: boarding(b) ? { leaves: b.goal.vanLeaves, round: b.round } : null,
    lead: leadView(b),
    // The cyberdeck on overwatch (slice 3): what it will try this round, from the same plan the round plays (fight.js deckPlan).
    // The sniper (2026-12-09): whom the scope is on for this round's shot, from the same target the round fires at (fight.js overwatchTarget).
    scopeLine: scopeLineOf(b, pv),
    deckLine: pv?.overwatch?.act && b.overwatch ? lineText(`view.deck.${pv.overwatch.act}`, { who: b.overwatch.handle, enemy: nameOfEnemy(b, pv.overwatch.enemy) }) : null,
  };
}

/**
 * The leaders on the round screen (the stat line's slice 3): who leads inside and the Nerve they lend; the chair's state (re-orders left,
 * the link cut this round, whom it moved); and what the chair sees coming: the arrivals already called, the next pressure arrival, the
 * recipe's waves, and (Awareness 14+, `chair.peek`) the first enemy's next card when its deck has not run out. Lines only; null without a lead.
 */
export function leadView(b) {
  const L = b.lead;
  if (!L) return null;
  const lines = [];
  const ins = L.inside && b.runners.find((r) => r.id === L.inside);
  if (ins) lines.push(lineText(F.standing(b).some((r) => r.id === ins.id) ? 'view.lead.inside' : 'view.lead.insideDown', { who: ins.handle, nerve: L.nerve }));
  const ch = L.chair;
  const part = (key, slots = {}) => { const t = lineText(key, slots); return t.charAt(0).toLowerCase() + t.slice(1); }; // a fragment inside a sentence
  if (ch) {
    if (L.cut === b.round) lines.push(lineText('view.lead.cut', { who: ch.handle }));
    else {
      if (L.directed?.round === b.round) lines.push(lineText('view.lead.directed', { who: ch.handle, mover: b.runners.find((r) => r.id === L.directed.who)?.handle ?? '', target: b.runners.find((r) => r.id === L.directed.for)?.handle ?? '' }));
      lines.push(lineText(ch.left > 0 ? 'view.lead.left' : 'view.lead.spent', { who: ch.handle, n: ch.left }));
      const coming = [];
      if (b.arriving?.length) coming.push(part('view.lead.arriving', { n: b.arriving.length, round: b.round + 1 }));
      if ((b.type === 'holdExtract' || b.type === 'holdYard') && b.extras < b.maxExtra) coming.push(part('view.lead.pressure', { round: Math.max(b.round + 1, b.nextPressure) }));
      for (const w of b.recipe?.waves ?? []) coming.push(part('view.lead.wave', { n: w.count, kind: w.kind ? (w.count === 1 ? kindWord(w.kind, b.inside) : kindPlural(w.kind, b.inside)) : part('view.lead.whoever'), round: w.round }));
      lines.push(coming.length ? lineText('view.lead.coming', { what: coming.join('; ') }) : lineText('view.lead.nothing'));
      if (ch.peek) {
        const e = F.enemiesUp(b).find((x) => x.di < x.deck.length);
        if (e) lines.push(lineText('view.lead.peek', { enemy: enemyName(e.kind, e.n, b.inside), move: part(`view.lead.card.${e.deck[e.di]}`) }));
      }
    }
  }
  return lines.length ? { lines } : null;
}

/** The risk levels, in order, with their labels and what each does (the owner's wording, read from fightText). */
export const RISK_ORDER = ['cautious', 'steady', 'committed'];
export const riskWords = (level, story) => ({ label: lineText(`risk.${level}.label`), description: storyText(`risk.${level}.description`, story === true) });

/** What a duty can target, for the order editor: the duties that make sense now, and for each the targets it takes. */
export function orderChoices(b, r) {
  const others = b.runners.filter((x) => x.id !== r.id && !x.dead && !x.withdrawn).map((x) => ({ id: x.id, label: x.handle }));
  const up = F.enemiesUp(b).map((e) => ({ id: e.n, label: enemyName(e.kind, e.n, b.inside) }));
  const duties = [];
  duties.push({ duty: 'attack', label: 'Attack', targets: [{ id: null, label: 'Whoever threatens most' }, ...up] });
  duties.push({ duty: 'protect', label: 'Protect', targets: [{ id: null, label: b.goal.protect && b.goal.protect !== r.id ? `${handleOf(b, b.goal.protect)} (the tech)` : 'The weakest' }, ...others.filter((x) => x.id !== b.goal.protect)] });
  duties.push({ duty: 'support', label: 'Support', targets: [] });
  const mags = F.suppressLeft(r); // Suppress (2026-12-10): an assault rifle's order, two magazines a fight
  if (mags > 0) duties.push({ duty: 'suppress', label: mags === Infinity ? 'Suppress' : `Suppress (${mags} left)`, targets: [] });
  duties.push({ duty: 'hold', label: 'Hold', targets: [] });
  if (b.type === 'holdHack' ? r.id === b.goal.protect && b.stage === 0 : b.stage === 1) duties.push({ duty: 'push', label: b.type === 'holdHack' ? 'Work the hack' : `Board the ${b.ride ?? 'van'}`, targets: [] });
  duties.push({ duty: 'withdraw', label: 'Pull out', targets: [] });
  return duties;
}

// --- the plan screen -------------------------------------------------------------------------------

/**
 * The plan screen's fight block for one of the five jobs: the fight type and objective, the likely enemy kinds, the
 * crew's gaps, who can jam, each runner's order and pull-out threshold, and the chance of losing someone at each risk
 * level (fightOddsFor, the same read the planning coverage uses). `args` are buildFight's arguments (type, diff, threat,
 * site, crew, approach, overwatch, wheels). Never draws from the run's stream: the sample fight uses a fixed seed.
 */
export function planView(args, risk = 'steady') {
  const b = F.buildFight({ ...args, risk }, makeRng(0xf1647));
  const tech = b.goal.protect ? b.runners.find((r) => r.id === b.goal.protect) : null;
  const jammers = b.runners.filter((r) => r.jammer).map((r) => ({ handle: r.handle, tech: r.id === b.goal.protect }));
  const kinds = F.likelyKinds(b); // the force and the waves this offer drew, not just the district's (2026-12-06)
  const gaps = [];
  if (!jammers.length) gaps.push(lineText('plan.noJammer'));
  if (!b.runners.some((r) => r.medic)) gaps.push(lineText('plan.noMedic'));
  if (tech && !tech.soak) gaps.push(lineText('plan.noTechArmour', { tech: tech.handle }));
  const odds = {};
  for (const level of RISK_ORDER) odds[level] = F.fightOddsFor({ ...args, risk: level });
  const stage = 0;
  return {
    type: b.type,
    line: lineText(b.type === 'holdHack' ? 'plan.hack' : b.type === 'holdYard' ? 'plan.yard' : 'plan.extract', { work: FIGHT.workNeeded, tech: tech?.handle ?? 'the tech', ...(b.ride ? { ride: b.ride } : {}) }),
    kinds: kinds.map((k) => kindWord(k)),
    kindsLine: lineText('plan.likely', { kinds: nameList(kinds.map((k) => kindPlural(k))) }),
    gaps,
    jam: jammers.length ? lineText('plan.canJam', { who: nameList(jammers.map((j) => j.handle)) }) + (jammers.some((j) => j.tech) ? ` ${lineText('plan.techJamStops')}` : '') : '',
    runners: b.runners.map((r) => ({
      id: r.id, handle: r.handle, pips: F.hpUnits(r.max), hp: r.max, protect: r.id === b.goal.protect,
      orders: (b.type === 'holdExtract' ? [0, 1] : [stage]).map((st) => ({ stage: st, label: orderLabel({ ...b, stage: st }, F.orderOf({ ...b, stage: st }, r)) })),
      threshold: F.hpUnits(F.riskThreshold(b, r)), thresholdHp: F.riskThreshold(b, r),
    })),
    risk,
    odds,
    loss: Object.fromEntries(RISK_ORDER.map((level) => [level, lossLine(odds[level], !!b.nobodyDies)])),
    aim: aimLine(b),
    build: buildRead(b),
  };
}

/**
 * Who enemies will shoot at as the fight starts, in a sentence or two (2026-12-22): the runner with the biggest share (core/fight.js
 * targetShares, the rule the fight rolls) and why, then anyone else who draws fire. Said on every job whose plan reads a fight, so a trait that draws shots is never
 * hidden from the plan. '' for one runner alone: every shot is theirs.
 */
export function aimLine(b) {
  const shares = F.targetShares(b).map((s) => ({ ...s, r: b.runners.find((r) => r.id === s.id) })).sort((x, y) => y.share - x.share);
  if (shares.length < 2) return '';
  const [top] = shares;
  const near = shares.filter((s) => top.share - s.share < 0.1); // within a tenth of the top: no one is "most often"
  const all = near.length === shares.length;
  const out = [];
  if (all) out.push(lineText('plan.aim.all'));
  else if (near.length > 1) out.push(lineText('plan.aim.even', { who: nameList(near.map((s) => s.r.handle)) }));
  else {
    const least = Math.min(...shares.map((s) => s.r.hp));
    const low = shares.filter((s) => s.r.hp === least);
    const why = top.id === b.goal.protect ? 'tech' : top.r.hp === least ? (low.length > 1 ? 'tied' : 'low') : F.drawOf(top.r) > 0 ? 'loud' : 'quiet';
    out.push(lineText(`plan.aim.${why}`, { who: top.r.handle, other: low[0].r.handle }));
  }
  const others = shares.filter((s) => (all || !near.includes(s)) && F.drawOf(s.r) > 0);
  if (others.length) out.push(lineText('plan.aim.draws', { who: nameList(others.map((s) => s.r.handle)) }));
  return out.join(' ');
}

/**
 * The planning read's build advice (builds slice 3-iii, 2026-11-17): Joss's one line, and the breakdown behind it (what the
 * fight throws, what each build can do about it). Read from the same sample fight and the same data the rules use (`foeTags`,
 * `absorb`, a payload's `immune`, a move's `when`/`reach`), so the advice never disagrees with the fight. Null when nobody on
 * the squad carries a build: there is nothing to advise on.
 */
export function buildRead(b) {
  const built = b.runners.filter((r) => r.build && (buildMoves(r.build).length || r.build.payload));
  if (!built.length) return null;
  const names = (ids) => nameList(ids);
  const kindCount = {};
  for (const e of b.enemies) kindCount[e.kind] = (kindCount[e.kind] ?? 0) + 1;
  const kinds = Object.keys(kindCount);
  const plural = (list) => names(list.map((k) => kindPlural(k, b.inside)));
  const counted = (list) => names(list.map((k) => `${kindCount[k]} ${kindCount[k] === 1 ? kindWord(k, b.inside) : kindPlural(k, b.inside)}`));
  const upAtOnce = b.enemies.length;
  const threats = [];
  if (upAtOnce >= 2) threats.push({ title: lineText('build.threat.group', { n: upAtOnce }), text: lineText('build.threat.group.text') });
  const withTag = (tag) => kinds.filter((k) => (ENEMIES[k]?.foeTags ?? []).includes(tag));
  const machines = withTag('synthetic');
  if (machines.length) threats.push({ title: lineText('build.threat.synthetic', { kinds: counted(machines) }), text: lineText('build.threat.synthetic.text') });
  const armoured = withTag('armoured');
  if (armoured.length) threats.push({ title: lineText('build.threat.armoured', { kinds: counted(armoured) }), text: lineText('build.threat.armoured.text') });

  let blocked = null; let used = false;
  const answers = built.map((r) => {
    const mvs = F.movesOf(r); const pl = F.payloadOf(r); // a gun move with only a close weapon, or a Liner move with no Liner, does nothing this fight
    const lines = [];
    for (const m of mvs) { // each move they hold (five shared slots, save v127)
      const ok = upAtOnce >= F.moveNeedsUp(m);
      used = used || ok;
      lines.push(ok ? (m.reach ? lineText('build.answer.move.fits', { piece: m.name, reach: m.reach }) : lineText('build.answer.move.ready', { piece: m.name })) : lineText('build.answer.move.few', { piece: m.name, need: F.moveNeedsUp(m) }));
    }
    if (pl) {
      const no = kinds.filter((k) => immuneTo(k, pl.id)); const yes = kinds.filter((k) => !no.includes(k) && !offTarget(k, pl.id)); // `only`: Surge Arrow, machines
      if (yes.length) { lines.push(lineText('build.answer.payload.works', { piece: pl.name, kinds: plural(yes) })); used = true; }
      else if (!no.length) lines.push(lineText('build.answer.payload.idle', { piece: pl.name }));
      if (no.length) { lines.push(lineText('build.answer.payload.blocked', { piece: pl.name, kinds: plural(no) })); blocked = blocked ?? { r, pl, no }; }
    }
    return { id: r.id, handle: r.handle, tags: [...mvs.map((m) => m.name), pl?.name].filter(Boolean), text: lines.join(' ') };
  });
  const who = nameList(built.map((r) => r.handle));
  const pieces = nameList(built.flatMap((r) => [...buildMoves(r.build).map((id) => MOVES[id]?.name), PAYLOADS[r.build.payload]?.name]).filter(Boolean)); // named even when the weapon in hand cannot fire it: the advice says they have little to work with
  let advice;
  if (blocked) {
    const tag = (ENEMIES[blocked.no[0]]?.foeTags ?? []).find((t) => PAYLOADS[blocked.pl.id].immune.includes(t));
    advice = lineText('build.advice.blocked', { who: blocked.r.handle, piece: blocked.pl.name, kinds: plural(blocked.no), why: lineText(`build.why.${tag}`).replace(/^./, (c) => c.toLowerCase()), counter: lineText(`build.counter.${tag}`) });
  } else advice = lineText(used ? 'build.advice.fits' : 'build.advice.nothing', { who, pieces });
  return { advice, threats, answers };
}

/** The chance of losing someone (dead or left behind) as a line; zero says so, as a forecast and not a promise. */
export function lossLine(o, story = false) {
  const lost = o?.lost ?? 0;
  return lost > 0 ? storyText('plan.lossChance', story, { chance: chanceWord(lost) }) : storyText('plan.lossChanceZero', story);
}
