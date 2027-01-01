// The live battle view's stage (drafts/PROPOSAL-live-battle-view.md 5.2, 2026-11-12): an engine-2 fight played on the
// watch screen's own site map (ui/siteplan.js), the run's circular portrait tokens taking cover, shooting and falling.
// It reads recorded events and decides nothing: each round event carries the rules' lines (in the order playRound
// resolved them), the director's beats (core/director.js) and the stage (core/runfight.js stageOf: everyone's place on
// the site's fight spots, core/fightmap.js). Nothing here reaches core/ or the save.
//
// Two parts:
//   stageScript(prev, cue, opts)  pure: a round as a timeline of steps (re-stance, the exchange, the settle) and the
//                                 final picture. Pace changes the timing, never the final picture. Testable in node.
//   createStage(svg, deps)        the player: draws the steps on the plan's SVG.
//
// Cosmetic randomness (where a miss goes wide) is seeded (core/rng.js hash01 of the fight's seed), never the browser's own random numbers,
// so a fight looks the same on every replay. Reduced motion cuts instead of tweening.

import { hash01 } from '../core/rng.js';
import { FIGHT } from '../data/fights.js';
import { CARRY_AT } from '../core/fightmap.js';
import { lineText } from '../core/fighttext.js';
import { isClutch } from '../core/director.js';
import { GLOW_COLOURS } from './art.js';
import { foeFace, isHeavy } from './fightsides.js';
import { SPECIAL_MOVES, SPECIAL_FAST_CUT, SPECIAL_LOOK_DEFAULT, ENEMY_LOOKS } from '../data/fightLooks.js';
import { hotRound, streak, volley, missAt, GUNS, PELLET, SLUG } from './fightrounds.js';
import { stepSounds } from './sound.js';

/** A fight's end that plays the win sting (`how`, core/runfight.js b.end.result). */
const WON = new Set(['won', 'held']);

/** How long a step takes at each pace (Watch is 1). Resolve cuts to the end of the round. */
export const PACE_K = { watch: 1, fast: 0.6, resolve: 0 };
export const PACES = ['fast', 'watch', 'resolve'];
// Step lengths at Watch, in ms.
const CLUTCH_SLOW = 2.6; // a clutch finish's last kill plays this many times slower (0.7 s becomes about 1.8 s)
// counter: the Counter's whole picture (sidestep, dash, the hit-stop, home again); counterHit: when in it the blow lands (2026-12-01).
// flurry: a close weapon's own blow (the nunchaku's rods, 2026-12-02): the whirl, the lunge and two cracks, a beat longer than a fist's.
const MS = { uncalled: 2000, cone: 420, pellet: 150, slug: 160, knock: 420, suppressBurst: 520, beam: 620, beamReach: 130, bank: 520, arrow: 560, pin: 760, shroud: 1100, rush: 900, shockwave: 1000, chainHit: 380, melt: 1100, counter: 1000, counterHit: 330, flurry: 550, enter: 900, move: 600, lean: 320, fire: 240, leaves: 130, gap: 160, heal: 450, aura: 1100, spread: 900, tick: 560, tickOut: 700, dome: 420, patch: 1100, alarm: 1800, rifleOw: 1600, droneOw: 2300, van: 900, patchTag: 1500, jam: 650, shock: 420, ping: 450, flank: 450, settle: 600, perchMove: 900, perchShot: 1000, rake: 220, cryo: 620, shatter: 700, shard: 520, glass: 380, grenade: 1500, cloudChill: 120, pop: 1500, frag: 1150, fragAgain: 700, blastHit: 140, jump: 900, helpDoor: 1000, helpAim: 1300, helpShot: 900, helpReveal: 1600 }; // leaves: among the small people the gun comes up first, and the round leaves it this far into the shot (2026-12-25) // grenade/cloudChill: the Frost Grenade (2026-12-11) // cryo/shatter/shard: Ice Rounds (2026-12-11)
/**
 * How fast people cross the map in a fight, in the plan's units a second at Watch (owner, 2026-12-30: "snapping around the map"). A move used to
 * take the same time however far it was, so someone coming in crossed the whole floor in half a second. Now it takes as long as the way is, and
 * the MS above are the least it takes. The same at every pace (owner, 2026-12-31: "super quick across the screen"): Fast shortens the holds and
 * the shots, never the running; only the watch's speed chips do that. A little over the walk out of a fight (ui/fightbodies.js WALK, 80).
 * dash: a Counter's rush at whoever shot.
 */
export const RUN = 90;
const DASH = 200;
/** How long whoever held a shield waits beside the one they covered, in ms: past the hold before Fast's next round (ui/watch.js FAST_HOLD), so covering them again is not a run home and back. */
const STAY = 1300;
/** The time a run from a to b takes, in ms, never less than `least`. Pure. */
export const runMs = (a, b, least = 0, speed = RUN) => Math.max(least, a && b ? Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) / speed) * 1000) : 0);
const HIDDEN = new Set(['aboard', 'gone', 'fled']);
// A runner falling (owner, 2026-11-28, the Ability Lab's "slow motion, camera pushes in", docs/mockups/ability-lab/abilities/death.js):
// a death freezes the round, the bars come in, the world dims and the camera pushes in; the killing shot crosses slowly, they topple,
// and their name holds in the bar. Death's door is the lighter version: a half beat, no bars, a tag. In ms at Watch.
export const FALL = {
  dead: { in: 900, slow: 6, hold: 1900 },
  door: { in: 450, slow: 2.5, hold: 1000 },
};

const mid = (a, b) => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
const enemyId = (n) => `e:${n}`;

const FALLEN = new Set(['down', 'dead']);
const ON_FOOT = new Set(['enter', 'move', 'leave', 'dome']);
/**
 * The stage with every fallen unit kept where it is drawn (2026-12-12): standing units bound from spot to spot each round
 * (core/fightmap.js layoutFight, `bound`), so a unit falls where it stood that round and its body stays there, wherever
 * the layout would put it now. Pure; a unit not drawn yet (a page opened mid-fight) takes the layout's place.
 * On a floor with panes (stage.panes, glass 2026-12-21) the round's places are the ones the rules read (core/fightmap.js b.places), so a
 * unit that falls this round falls at its place this round: that is where the shot found it, and the pane it broke.
 */
export function holdFallen(prev, stage) {
  if (!stage?.units || !prev) return stage;
  let units = null;
  for (const [id, u] of Object.entries(stage.units)) {
    const p = prev[id];
    if (!FALLEN.has(u.stance) || u.carried || !p || HIDDEN.has(p.stance) || same(p.at, u.at)) continue; // a carried runner goes with whoever has them (Run and gun)
    if (stage.panes && !FALLEN.has(p.stance)) continue;
    units ??= { ...stage.units };
    units[id] = { ...u, at: p.at, mark: null };
  }
  // A carried runner (Run and gun) stays at the side of whoever has them, wherever that body is kept.
  if (units) for (const [id, u] of Object.entries(stage.units)) {
    const by = u.carried && units[u.carried]; const was = u.carried && stage.units[u.carried];
    if (by && was && !same(by.at, was.at)) units[id] = { ...units[id], at: [u.at[0] + by.at[0] - was.at[0], u.at[1] + by.at[1] - was.at[1]] };
  }
  return units ? { ...stage, units } : stage;
}

/** A unit's place for the exchange: where it is while the round's shots fly (before the round's ending moves). */
function during(u, before, van) {
  if (u.stance === 'aboard') return before && before.stance !== 'aboard' ? mid(before.at, van) : van; // boarded this round: shot at in the open, on the way
  if (u.stance === 'gone' || u.stance === 'fled') return before?.at ?? u.at; // they leave at the end of the round
  return u.at;
}

/**
 * A round as steps. prev: what is drawn now, { [unitId]: { at, stance } } (empty on the first draw). cue: the feed's
 * cue.battle for an engine-2 event (phase, stage, lines, beats, round). opts: { pace, reduced, spent } (spent: spotlights
 * already played this fight, for the director's budget). Returns { steps, end, final, spent }: steps in time order,
 * each { t, dur, do, ... }; final, everyone's place and stance when the round is over (the same at every pace).
 */
export function stageScript(prev, cue, { pace = 'watch', reduced = false, spent = 0, spentWatch = spent, clock = 0, small = false, held = {} } = {}) { // small: the new fight look's people (ui/fightbodies.js)
  const stage = holdFallen(prev, cue.stage);
  const units = stage.units;
  const K = PACE_K[pace] ?? 1;
  const tween = K > 0 && !reduced;
  const ms = (x) => Math.round(x * K);
  const steps = [];
  let t = 0;
  let tw = clock; // the fight's clock, in Watch time whatever the pace, so the commentary's times read the same at every pace
  const push = (s) => { steps.push({ t, ...s, dur: tween ? s.dur ?? 0 : 0 }); };
  const adv = (x, k = 1) => { t += ms(x * k); tw += x; }; // k: a shorter play at this pace (a special move in Fast); the clock still counts Watch time
  // A run from a to b: `d` how long it is drawn for (the same at every pace), `w` what the fight's clock counts, which reads the same at every pace too.
  const foot = (a, b, least, speed = RUN) => ({ d: K > 0 ? Math.max(ms(least), runMs(a, b, 0, speed)) : 0, w: runMs(a, b, least, speed) });
  const longer = (p, q) => ({ d: Math.max(p.d, q.d), w: Math.max(p.w, q.w) }), none = { d: 0, w: 0 };
  const until = (f) => { t += f.d; tw += f.w; };
  const final = Object.fromEntries(Object.entries(units).map(([id, u]) => [id, { at: HIDDEN.has(u.stance) ? (u.side === 'enemy' ? u.entrance ?? u.at : stage.van) : u.at, stance: u.stance, hidden: HIDDEN.has(u.stance) }]));
  const fresh = !Object.keys(prev ?? {}).length;
  const starting = cue.phase === 'start'; // the enemies were caught where they stood; the crew runs to cover from the walk

  // A first draw (a page opens mid-fight, or nothing drawn yet): everyone where they stand, at once.
  if (fresh) {
    for (const [id, u] of Object.entries(units)) push({ do: 'place', id, at: final[id].at, stance: u.stance, hidden: final[id].hidden });
    return { steps, end: 0, final, spent, clock };
  }

  // Help through the door (2026-12-15, the owner's pick "The door bursts open"; no word over them): the bars, a flash and a shaft of
  // warm light from the way in, held a moment before they run in (below, from the van point, the hall's back way).
  const helping = (cue.lines ?? []).some((l) => l.key === 'helpIn');
  const helpers = new Set((cue.lines ?? []).filter((l) => l.key === 'helpIn').flatMap((l) => l.actors ?? [l.actor])); // on a floor one line brings them all
  // Dig in's arrival (2026-12-19, the owner's pick: "a zoom in on an enemy, then them getting shot out of camera, then us seeing our guys come
  // in"): no door light. The camera closes on the one help will drop, the shot comes in from beyond the map's edge, then the helpers run in
  // (below) and the camera finds them.
  const helpShot = helping ? (cue.lines ?? []).find((l) => (l.helpShot || l.key === 'helpShot' || l.key === 'helpShotSaves') && l.guard != null && units[enemyId(l.guard)]) : null;
  if (helpShot) {
    const to = enemyId(helpShot.guard);
    const door = stage.door ?? stage.van; const at = units[to].at;
    const d = Math.hypot(door[0] - at[0], door[1] - at[1]) || 1;
    const from = [door[0] + ((door[0] - at[0]) / d) * 140, door[1] + ((door[1] - at[1]) / d) * 140]; // beyond the way in: out of frame
    push({ do: 'helpAim', dur: ms(MS.helpAim) });
    push({ do: 'camera', focus: [to], close: true });
    adv(MS.helpAim);
    push({ do: 'helpShot', from, to, fell: !!helpShot.dropped, amount: helpShot.hpDamage ?? 0, dur: ms(MS.helpShot) });
    adv(MS.helpShot);
  } else if (helping) { push({ do: 'helpDoor', at: stage.door ?? stage.van, dur: ms(MS.helpDoor) }); adv(MS.helpDoor); }
  // A runner nobody sent for (2026-12-25; mockup docs/mockups/2026-12-19-day-hub/35) comes in as the round ends: at their line, below.
  const came = (cue.lines ?? []).find((l) => l.key === 'uncalledIn');
  const cameId = came ? came.actor?.id ?? came.actor : null;
  // Carried aboard this round (Run and gun): on the way to the van at their carrier's side (theirs, if carried too), not making their own way.
  const boardAt = (id, depth = 0) => {
    const u = units[id]; const c = u.carried && u.stance === 'aboard' && units[u.carried] && depth < 4 ? boardAt(u.carried, depth + 1) : null;
    return c ? [c[0] + CARRY_AT[0], c[1] + CARRY_AT[1]] : during(u, prev[id], stage.van);
  };
  // 1. Re-stance: arrivals run in from their door (enemies) or the van (the standby); everyone else takes the round's place.
  // held: whoever still stands beside the one they covered last round ({ id: { to, on, at } }): they stay if they cover them again, else run from there.
  const stays = (id) => { const h = held[id], u = units[id]; return !!h && u?.stance === 'up' && u.act?.kind === 'shield' && u.act.target === h.to && same(units[h.to]?.at, h.on); };
  let moved = none;
  for (const [id, u] of Object.entries(units)) {
    const before = prev[id];
    if (id === cameId && !before && K > 0) continue; // they come in at their own line, as the round ends
    // Carried aboard this round (Run and gun): on the way to the van at their carrier's side, not making their own way there.
    const at = boardAt(id);
    if (!before && starting) { push({ do: 'place', id, at, stance: u.stance, hidden: HIDDEN.has(u.stance) }); continue; }
    if (!before) {
      if (u.stance === 'fled') { push({ do: 'place', id, at: final[id].at, stance: u.stance, hidden: true }); continue; }
      const fromAt = u.side === 'enemy' ? u.entrance ?? at : helpers.has(id) ? stage.door ?? stage.van : stage.van, took = foot(fromAt, at, MS.enter);
      push({ do: 'enter', id, fromAt, at, stance: 'up', dur: took.d });
      moved = longer(moved, took);
    } else if ((!same(before.at, at) || (held[id] && !stays(id))) && !(before.stance === 'aboard' && u.stance === 'aboard')) {
      const took = foot(held[id]?.at ?? before.at, at, MS.move);
      push({ do: 'move', id, at, stance: u.carried ? u.stance : u.stance === 'hunker' ? 'hunker' : 'up', dur: took.d }); // the carried stay down, over a shoulder
      moved = longer(moved, took);
    } else if (u.stance === 'hunker' && before.stance !== 'hunker') push({ do: 'stance', id, stance: 'hunker' });
  }
  until(moved);
  if (stage.panes) push({ do: 'glass' }); // the panes, lit in front of whoever now stands at one
  // The raiders nearest the help falter as it comes in: a shudder, no word (their card is spent, so no threat line points from them).
  for (const l of (cue.lines ?? []).filter((x) => x.key === 'helpFalter')) push({ do: 'falter', ids: (l.enemies ?? []).map(enemyId).filter((id) => units[id]) });
  if (helpShot) { push({ do: 'camera', focus: [...helpers].filter((id) => units[id]) }); adv(MS.helpReveal); push({ do: 'camera', focus: null }); }
  if (helping) push({ do: 'helpDone', dur: 0 });
  // Orders in motion: a protector leans towards who they cover, a medic towards the patient (a gesture, not a new spot).
  let leant = none; // how long the longest of them takes
  let domes = false; // a shield's dome stands over the exchange and goes at its end
  for (const [id, u] of Object.entries(units)) {
    const a = u.act;
    if (!a || !['shield', 'patch', 'stabilise'].includes(a.kind) || typeof a.target !== 'string' || !units[a.target]) continue;
    push({ do: 'lean', id, toward: a.target, kind: a.kind === 'shield' ? 'shield' : 'heal', dur: ms(MS.lean) });
    leant = longer(leant, { d: ms(MS.lean), w: MS.lean });
    if (a.kind === 'shield') { const took = foot(units[id].at, stays(id) ? units[id].at : units[a.target].at, MS.dome); push({ do: 'dome', id, to: a.target, dur: took.d }); domes = true; leant = longer(leant, { d: took.d > ms(MS.dome) ? took.d : 0, w: took.w > MS.dome ? took.w : 0 }); }
  }
  until(leant);

  // 2. The exchange: each line in the order the rules resolved it. Beats hold where the director says.
  const lines = cue.lines ?? [];
  // The director's spotlight budget (FIGHT.spotlightBudget, the same rule as core/director.js playable) runs across the
  // whole fight: `spent` carries it from round to round; spotlights past it play as notable.
  let budget = spent;
  const cap = FIGHT.spotlightBudget[pace] ?? 0;
  // The clock counts Watch time, so it follows Watch's budget too (`spentWatch`; 2026-12-01: a spotlight a faster pace plays as notable
  // still holds the clock for as long as Watch would hold it, so the commentary's times read the same at every pace).
  let wBudget = spentWatch;
  const wCap = FIGHT.spotlightBudget.watch ?? 0;
  const beatAfter = new Map();
  for (const b of cue.beats ?? []) {
    if (!b.lines?.length) continue;
    let tier = b.tier; let wTier = b.tier;
    if (tier === 'spotlight' && !isClutch(b.key)) { if (budget >= cap) tier = 'notable'; else budget += 1; }
    if (wTier === 'spotlight' && !isClutch(b.key)) { if (wBudget >= wCap) wTier = 'notable'; else wBudget += 1; }
    const hold = (t) => (t === 'notable' && b.tier === 'spotlight' ? FIGHT.beatMs.notable : b.holdMs);
    beatAfter.set(Math.max(...b.lines), { ...b, tier, holdMs: hold(tier), watchMs: hold(wTier) });
  }
  const beatAt = new Map();
  for (const b of beatAfter.values()) beatAt.set(Math.min(...b.lines), b);
  const unitOf = (f) => (typeof f === 'number' ? enemyId(f) : f);
  const seed = stage.seed ?? 0;
  // A special move (lines flagged `burst`, a run of them in the rules' order): its look is the star's (data/fightLooks.js,
  // core/fightmap.js specialLook), never the rules'. It only draws the rules' attack lines: who, in what order, hit or not.
  let special = null; // { star, look, mv, cut, from }
  const cut = pace === 'fast' ? SPECIAL_FAST_CUT : 1;
  const handle = (id) => (cue.runners ?? []).find((r) => r.id === id)?.handle ?? id;
  // A runner falling (FALL): the camera pushes in before the shot, their name holds after it, then the camera pulls back.
  const fallIn = (id, by, kind) => { push({ do: 'fallIn', id, by, kind, dur: ms(FALL[kind].in) }); push({ do: 'camera', focus: [id, ...(by ? [by] : [])] }); adv(FALL[kind].in); };
  const fallOut = (id, kind) => { push({ do: 'fallHold', id, kind, who: handle(id), dur: ms(FALL[kind].hold) }); adv(FALL[kind].hold); push({ do: 'fallEnd', id }); push({ do: 'camera', focus: null }); };
  lines.forEach((l, i) => {
    const rule = l.rule ?? l.kind;
    if (l === came && K > 0 && units[cameId] && !prev[cameId]) { // the banner holds, then they run in
      push({ do: 'uncalled', id: cameId, slots: l.slots ?? {}, hold: ms(MS.uncalled) }); adv(MS.uncalled);
      const took = foot(stage.door ?? stage.van, units[cameId].at, MS.enter);
      push({ do: 'enter', id: cameId, fromAt: stage.door ?? stage.van, at: units[cameId].at, stance: 'up', dur: took.d }); until(took);
    }
    // Commentary: the director's beat, said as it starts (the strip and the log read it; a fight can be followed without watching).
    const opening = beatAt.get(i);
    if (opening) {
      push({ do: 'say', clock: tw, round: cue.round ?? stage.round, tier: opening.tier, key: opening.tier === 'spotlight' ? opening.key ?? null : null, slots: opening.slots ?? {}, texts: opening.lines.map((k) => lines[k]?.text).filter(Boolean) });
      // A spotlight pushes the camera in on who it is about; it pulls back once the beat has held.
      const focus = (opening.focus ?? []).map(unitOf).filter((f) => units[f]);
      if (opening.tier === 'spotlight' && focus.length) push({ do: 'camera', focus });
    }
    const wide = [hash01(seed, stage.round, i, 'x') - 0.5, hash01(seed, stage.round, i, 'y') - 0.5]; // a miss goes wide, the same way every replay
    if (l.burst && !special) {
      const look = SPECIAL_MOVES[units[l.actor]?.look] ? units[l.actor].look : SPECIAL_LOOK_DEFAULT;
      const mv = SPECIAL_MOVES[look];
      let k = i; const targets = [];
      while (lines[k]?.burst) { if ((lines[k].rule ?? lines[k].kind) === 'attack' && lines[k].guard != null && units[enemyId(lines[k].guard)]) targets.push(enemyId(lines[k].guard)); k += 1; }
      special = { star: l.actor, look: mv.draw ?? look, mv, from: l.jumpFrom != null && units[enemyId(l.jumpFrom)] ? enemyId(l.jumpFrom) : l.actor }; // `draw`: a look drawn as another (data/fightLooks.js)
      const slots = { who: handle(l.actor) };
      push({ do: 'special', id: l.actor, look, key: mv.title, slots, targets, dur: ms(mv.lead * cut) });
      push({ do: 'say', clock: tw, round: cue.round ?? stage.round, tier: 'special', key: mv.title, slots, texts: [] });
      if (units[l.actor]) push({ do: 'camera', focus: [l.actor, ...targets] });
      adv(mv.lead, cut);
      if (mv.wave) { push({ do: 'wave', id: l.actor, targets, dur: ms(mv.wave * cut) }); adv(mv.wave, cut); }
    }
    if (rule === 'attack' && l.key !== 'attackGone' && l.key !== 'attackReaim' && l.guard != null) { // a re-aim (Judgement) is a thought, not a shot
      // Cash In (owner's pick, 2026-12-13, the Ability Lab's "Shroud rising"): a blue shroud lifts off the afflicted body, a plume for each status
      // it pays on, then the free shot lands. Nothing travels to the carrier.
      if (l.rend && units[enemyId(l.guard)]) { push({ do: 'shroud', to: enemyId(l.guard), n: Math.min(3, Math.max(1, l.cashed ?? 1)), dur: ms(MS.shroud) }); adv(MS.shroud * 0.6); }
      // Payback and I've Got You (2026-12-24): the move's word over the runner whose move it is, then a plain shot by the one who answers.
      if (l.answer && units[l.answerBy ?? l.actor]) { push({ do: 'tag', to: l.answerBy ?? l.actor, big: word(`stage.${l.answer}`), small: null, tone: 'good', dur: 0 }); adv(MS.gap); }
      const sp = l.burst ? special : null;
      // Ricochet and slash: each attack from where the last landed. Ping: every bolt from the star. A Liner's bank (2026-12-10): from the
      // body the beam banked off.
      const from = sp ? (sp.look === 'ping' ? sp.star : sp.from) : l.bank && units[enemyId(l.bankFrom)] ? enemyId(l.bankFrom) : l.actor;
      const to = enemyId(l.guard);
      if (sp && sp.look !== 'ping' && units[from] && units[to]) push({ do: 'camera', focus: [from, to] });
      // A close blow (2026-12-01): a lunge, as quick as a shot. The Counter: its own picture, longer, the blow landing at counterHit.
      const counter = !sp && !!l.counter;
      const blow = !sp && !counter && l.close ? units[l.actor]?.blow ?? null : null; // a close weapon's own blow (the nunchaku: spin and flurry)
      // A bow's shot (2026-12-07, "Draw, loose, lint"): the draw before the loose makes it a beat longer than a gun's; Through and Through's carry-on
      // keeps the bow's colour for its own drawing.
      const bowed = !counter && !l.close ? units[l.actor]?.arrow ?? null : null;
      const arrow = !sp ? bowed : null;
      // A Liner's beam (2026-12-10, the owner's pick "Bank shot"): there end to end at once and held for the firing period, crawling with light.
      // The hit lands as it reaches. A shot that banks stays lit while the bank reaches on from the body it landed on (`hold`), so the two
      // legs show together; a bank is thinner. A Ricochet from a Liner is drawn as the beam too (its look 'beam').
      const beamed = !counter && !l.close && !arrow ? units[l.actor]?.beam ?? null : null;
      const banks = !!beamed && !sp && lines[i + 1]?.bank && lines[i + 1]?.actor === l.actor;
      const rush = counter ? runMs(units[from]?.at, units[to]?.at, MS.counterHit, DASH) : 0; // a Counter from across the room takes longer to get there
      const fly = sp ? MS.fire * ((small && sp.mv.near) || sp.mv.slow) : counter ? MS.counter + rush - MS.counterHit : blow ? MS.flurry : arrow ? MS.arrow : beamed ? (l.bank ? MS.bank : MS.beam) : MS.fire;
      const shocks = (lines[i + 1]?.rule ?? lines[i + 1]?.kind) === 'shock' && lines[i + 1]?.guard === l.guard; // Surge Rounds: the round that shocks flies blue
      push({ do: 'fire', from, to, ...(shocks ? { shock: true } : {}), ...(l.close ? { close: true } : {}), ...(blow ? { blow } : {}), ...(bowed ? { arrow: bowed } : {}), ...(arrow ? { hitAt: ms(MS.arrow * 0.84) } : {}), ...(beamed ? { beam: beamed, hitAt: ms(MS.beamReach), hold: ms(banks ? MS.beam + MS.bank : sp ? MS.fire * sp.mv.slow * 2.2 : MS.beam), ...(l.bank ? { thin: true } : {}), ...(l.overcharge ? { over: true } : {}) } : {}), ...(small && !sp && !counter && !l.close && !arrow && !beamed ? { leaves: ms(MS.leaves) } : {}), ...(l.slug ? { slug: true } : {}), ...(l.cone != null ? { cone: true } : {}), ...(l.first ? { first: true } : {}), ...(counter ? { counter: true, hitAt: ms(rush) } : {}), hit: !!l.success && (l.damage ?? 0) > 0, cracked: !!l.cracked, fell: !!l.dropped, pierced: !!l.pierced, damage: l.damage ?? 0, amount: l.hpDamage ?? 0, left: l.hpLeft ?? null, strong: !!l.strong, wide, ...(sp ? { burst: true, look: sp.look, star: sp.star } : {}), dur: ms(fly * (sp ? cut : 1)) });
      if (l.slug) adv(MS.slug); // the slug's hit-stop (2026-12-17)
      if (banks) adv(MS.beamReach + 110); else if (l.cone != null && !sp) adv(MS.pellet); // the shotgun's spread lands as one blast, a beat apart
      else adv(fly + (sp ? sp.mv.gap : MS.gap), sp ? cut : 1); // a bank starts while this beam is still held
      if (sp) sp.from = to;
    } else if (rule === 'cone' && l.actor && units[l.actor] && l.aim) {
      // The shotgun's blast (2026-12-16; the owner's picks in the Ability Lab's shotgun.js, "Run in, point-blank" and "From range: spread thin"):
      // a wedge of light the cone's own size and angle, the recoil and the brass shell; the bodies it takes play next, a beat apart.
      push({ do: 'coneBlast', id: l.actor, aim: l.aim, half: l.half ?? 25, reach: l.reach ?? 160, dur: ms(MS.cone) });
      adv(MS.cone * 0.5);
    } else if (rule === 'barrels' && l.actor && units[l.actor]) {
      // Both Barrels (2026-12-17; the owner's go-ahead on Claude's pick, the Ability Lab's "Double tap"): the word over the runner, then the two blasts.
      push({ do: 'tag', to: l.actor, big: word('stage.barrels'), small: '×2', tone: 'warn', dur: 0 });
    } else if (rule === 'knock' && l.key === 'knockedBack' && l.guard != null && units[enemyId(l.guard)]) {
      // Knocked Back (2026-12-17; the Ability Lab's "The cover badge drops a step"): the badge goes on with a jolt; it rests while it lasts.
      push({ do: 'knock', to: enemyId(l.guard), dur: ms(MS.knock) });
      adv(MS.knock * 0.5);
    } else if (rule === 'stepOut' && l.actor && units[l.actor]) {
      push({ do: 'tag', to: l.actor, big: word('stage.inOpen'), small: null, tone: 'bad', dur: 0 }); // the move up itself is the next snapshot's place
    } else if (rule === 'pin' && (l.key === 'pin' || l.key === 'shortOut' || l.key === 'shortOutNext' || l.key === 'stareDown') && l.guard != null && units[enemyId(l.guard)]) {
      // A pin goes on (2026-12-07): Pinning Shot's arrow at the feet ("Pinned to the spot"), or Surge Arrow's spark crawl and blackout. The
      // resting look is the status itself (STATUS_LOOK pinned and shorted), put on here and kept by the next snapshot.
      push({ do: 'pin', to: enemyId(l.guard), short: l.payload === 'surgeArrow', dur: ms(MS.pin) });
      adv(MS.pin);
    } else if ((rule === 'chill' || rule === 'freeze') && l.guard != null && units[enemyId(l.guard)]) {
      // Ice Rounds (2026-12-11, the owner's pick "Frost on the body", then "Second chill: frozen, then shattered"; docs/mockups/ability-lab/abilities/chill.js):
      // chill frosts the body; chillHeld turns its aim pale and still (SHOT HELD); neverFired breaks that held aim into shards; freeze closes the ice block
      // (FROZEN, BRITTLE); frozenRound says the frozen body lets its turn go. The resting looks are STATUS_LOOK chilled and frozen.
      const len = l.key === 'chillCloud' || l.key === 'freezeCloud' ? MS.cloudChill : MS.cryo; // the Frost Grenade's cloud has already frosted the body: a short beat
      push({ do: 'cryo', to: enemyId(l.guard), key: l.key, dur: ms(len) });
      adv(len);
    } else if (rule === 'revive' && l.key === 'jumpStart' && l.actor && units[l.actor] && l.targetId && units[l.targetId]) {
      // Jump Start (2026-12-12, the owner's pick "Arc across the floor"; jumpstart.js): from where they stand, a crackling arc leaps from the
      // runner to the crewmate who just fell; the body convulses in a cyan ring of sparks and snaps upright, the bar at the HP it came back with.
      push({ do: 'jumpStart', from: l.actor, to: l.targetId, hp: l.hpLeft ?? null, heal: l.hpHeal ?? 0, dur: ms(MS.jump) });
      adv(MS.jump);
    } else if (rule === 'throw' && (l.key === 'fragGrenade' || l.key === 'fragAgain')) {
      // The Frag Grenade (2026-12-11, the owner's pick "Bounce, fireball", without the fuse wait; frag.js): lobbed short, it skips twice into
      // the group and goes off as it stops: a fireball, a ring, dark smoke rolling out, each body thrown back a step. A Grenadier's second
      // blast (fragAgain) is a second fireball in the smoke, a little off the first. The blast lines after carry the numbers.
      const at = (l.targets ?? []).map(enemyId).filter((c) => units[c]);
      const again = l.key === 'fragAgain'; const len = again ? MS.fragAgain : MS.frag;
      push({ do: 'fragBlast', from: l.actor, targets: at, again, dur: ms(len) });
      adv(len);
    } else if (rule === 'blast' && /^frag/.test(l.key) && l.guard != null && units[enemyId(l.guard)]) { // the Frag Grenade's; Chain Reaction's blast lines are drawn below
      const fell = l.key === 'fragOut';
      push({ do: 'blastHit', to: enemyId(l.guard), fell, cracked: l.key === 'fragCrack', left: fell ? 0 : l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpDamage ?? 0, dur: ms(MS.blastHit) });
      adv(MS.blastHit);
    } else if (rule === 'throw' && l.key === 'grenadierPop') {
      // A Grenadier's second burst (2026-12-11, the owner's pick "Second pop in the cloud"; grenadier.js): the canister pops again inside the
      // cloud, and a denser one surges over the group, freezing each as its edge arrives. The freezeCloud lines after only make sure.
      const at = (l.targets ?? []).map(enemyId).filter((c) => units[c]);
      push({ do: 'frostCloud', pop: true, targets: at, dur: ms(MS.pop) });
      adv(MS.pop);
    } else if (rule === 'throw' && l.key === 'frostGrenade' && l.actor && units[l.actor]) {
      // The Frost Grenade (2026-12-11, the owner's pick "Canister and cloud", billowing; frostgrenade.js): the canister lobbed into the
      // group, a hiss, then a low cloud billowing out over every enemy it chills, frosting each as its edge arrives; it thins on its own after.
      const at = (l.targets ?? []).map(enemyId).filter((c) => units[c]);
      push({ do: 'frostCloud', from: l.actor, targets: at, dur: ms(MS.grenade) });
      adv(MS.grenade);
    } else if (rule === 'shatter' && l.guard != null && units[enemyId(l.guard)]) {
      // The brittle hit's shatter (after the hit's own line): the block bursts; on a kill the shards fly on into the next of the group (shardHit/shardOut).
      const to = enemyId(l.guard);
      if (l.key === 'shardHit' || l.key === 'shardOut') {
        const from = l.jumpFrom != null && units[enemyId(l.jumpFrom)] ? enemyId(l.jumpFrom) : to;
        push({ do: 'shard', from, to, fell: l.key === 'shardOut', left: l.key === 'shardOut' ? 0 : l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpDamage ?? 0, dur: ms(MS.shard) });
        adv(MS.shard);
      } else {
        const next = lines[i + 1];
        const toward = next?.rule === 'shatter' && next.jumpFrom === l.guard && units[enemyId(next.guard)] ? enemyId(next.guard) : null;
        push({ do: 'shatter', to, fell: l.key === 'shatterOut', toward, dur: ms(MS.shatter) });
        adv(MS.shatter * (toward ? 0.6 : 1));
      }
    } else if (rule === 'overwatch' && (l.key === 'sniperMoves' || l.key === 'sniperRelocates')) {
      // The sniper slips off a threatened perch (2026-12-09, FIGHT.sniper; the Ability Lab's scope card): dust, a short slide along the ledge, MOVING.
      push({ do: 'camera', focus: ['perch', ...(l.guard != null ? [enemyId(l.guard)] : [])] });
      push({ do: 'perchMove', dur: ms(MS.perchMove) });
      adv(MS.perchMove + MS.gap);
      push({ do: 'camera', focus: null });
    } else if (rule === 'shot' && l.guard != null && /^perch(Miss|Hit|Down)$/.test(l.key ?? '')) {
      // A guard's shot at the perch: a red tracer up to it, then a spark (a miss), a hit, or the sniper knocked off.
      push({ do: 'camera', focus: ['perch', enemyId(l.guard)] });
      push({ do: 'perchShot', from: enemyId(l.guard), hit: l.key !== 'perchMiss', down: l.key === 'perchDown', amount: l.hpDamage ?? 0, dur: ms(MS.perchShot) });
      adv(MS.perchShot + MS.gap);
      push({ do: 'camera', focus: null });
    } else if (rule === 'overwatch' && l.guard != null && l.kit === 'deck') {
      // The cyberdeck in the chair (slice 3): no shot, the jam's broken signal from the perch to the enemy it works on (jam, blind, a drone).
      const to = enemyId(l.guard);
      push({ do: 'ping', id: 'perch', ok: !!l.success, targets: l.success && units[to] ? [to] : [], dur: ms(l.success ? MS.jam : MS.ping) });
      adv(l.success ? MS.jam : MS.ping);
    } else if (rule === 'overwatch' && l.guard != null) {
      // Overwatch (owner, 2026-11-20): the rifle's glint, laser and crack, or the drone's strafe; the pips at the perch are the uses left. The hit lands at `hitAt`.
      const drone = l.kit === 'drone'; const owMs = drone ? MS.droneOw : MS.rifleOw;
      // On a job's floor (lay 3) the sniper is in the next tower (stage.glass, the pane): the camera takes in the perch for the shot only.
      const across = !drone && !!stage.glass && units[enemyId(l.guard)];
      // A headshot drops the letterbox bars over the map: the camera leaves room for them, so the window is never behind one.
      if (across) push({ do: 'camera', focus: ['perch', enemyId(l.guard)], bars: !!l.sniper && !!l.strong && !!l.success && (l.damage ?? 0) > 0 });
      push({ do: 'fire', from: 'perch', to: enemyId(l.guard), hit: !!l.success && (l.damage ?? 0) > 0, cracked: !!l.cracked, fell: !!l.dropped, pierced: !!l.pierced, damage: l.damage ?? 0, amount: l.hpDamage ?? 0, left: l.hpLeft ?? null, strong: !!l.strong, wide, kit: l.kit ?? null, sniper: !!l.sniper, uses: l.owLeft ?? null, of: l.owUses ?? null, hitAt: ms(owMs * (drone ? 0.62 : 0.96)), dur: ms(owMs) });
      adv(owMs + MS.gap);
      if (across) push({ do: 'camera', focus: null });
    } else if (rule === 'glass' && l.at) {
      // A pane shot out (2026-12-21): the glass goes and its shards fall, on the line that says so.
      push({ do: 'shatterPane', at: l.at, dur: ms(MS.glass) });
      adv(MS.glass + MS.gap);
    } else if (rule === 'shot' && l.key === 'flanked') {
      push({ do: 'flank', id: l.targetId, by: enemyId(l.guard), dur: ms(MS.flank) });
      adv(MS.flank);
    } else if (rule === 'shot' && l.guard != null && l.targetId) {
      const fell = l.key === 'shotDown' || l.key === 'shotDead';
      // Jump Start (2026-12-12): a runner jolted straight back up by the next line never holds at death's door: the shot plays, then the arc.
      const saved = l.key === 'shotDown' && lines[i + 1]?.rule === 'revive' && lines[i + 1]?.targetId === l.targetId;
      const fall = fell && !saved && units[l.targetId]?.side === 'crew' ? (l.key === 'shotDead' ? 'dead' : 'door') : null;
      const by = enemyId(l.guard);
      if (fall) fallIn(l.targetId, units[by] ? by : null, fall);
      const len = MS.fire * (fall ? FALL[fall].slow : 1);
      push({ do: 'fire', from: by, to: l.targetId, hit: (l.damage ?? 0) > 0, absorbed: l.key === 'shotAbsorbed', ...(l.shieldedBy ? { shield: true } : {}), fell, dead: l.key === 'shotDead', damage: l.damage ?? 0, amount: l.hpDamage ?? 0, left: l.hpLeft ?? null, wide, foe: true, ...(fall ? { slowmo: fall } : small ? { leaves: ms(MS.leaves) } : {}), dur: ms(len) });
      adv(len + MS.gap);
      if (fall) fallOut(l.targetId, fall);
    } else if (['stabilise', 'patch', 'aura'].includes(rule) && l.targetId) {
      // A medic's help that lands (the aura, a patch, a stabilise) is one picture: the medic glows and flashes, an orb crosses to the patient, the pip fills. A miss is the red ring.
      if (rule === 'aura' || l.success) {
        push({ do: 'aura', id: l.actor, to: l.targetId, left: l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpHeal ?? 0, dur: ms(MS.aura) });
        adv(MS.aura);
      } else {
        push({ do: 'heal', id: l.targetId, by: l.actor, ok: false, dur: ms(MS.heal) });
        adv(MS.heal);
      }
      // The way-out stabilise gets a tag with the roll's result (owner, 2026-11-21).
      if (l.key === 'stabiliseWayOut' || l.key === 'stabiliseFail') push({ do: 'tag', to: l.targetId, big: word(l.key === 'stabiliseWayOut' ? 'stage.stabilised' : 'stage.stabFailed'), small: null, tone: l.key === 'stabiliseWayOut' ? 'good' : 'bad', dur: 0 });
    } else if (rule === 'suppress' && l.actor) {
      // Suppress, "Rake the line" (2026-12-10, the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/suppress.js):
      // the runner steps out (a dashed ring, In the open, for the round), one burst sweeps along the group in the order the line names
      // them, short tracers chewing the cover beside each shooter, and each ducks as the sweep reaches them (low for the round). Then
      // PINNED DOWN / shots at half over the first of them. A miss: the sweep runs high and wide, nobody ducks, MISSED over the runner.
      const at = (l.targets ?? []).map(enemyId).filter((c) => units[c]);
      const each = MS.rake * Math.min(1, 3 / Math.max(1, at.length)); // a long group sweeps faster: the whole burst stays about a second
      push({ do: 'rake', from: l.actor, targets: at, landed: !!l.success, each: ms(each), dur: ms(MS.lean + each * at.length) });
      adv(MS.lean + each * at.length + MS.gap);
      if (l.success && at.length) push({ do: 'tag', to: at[0], big: word('stage.pinnedDown'), small: word('stage.halfAim'), tone: 'good', dur: 0 });
      else push({ do: 'tag', to: l.actor, big: word('stage.missed'), small: null, tone: 'bad', dur: 0 });
      adv(MS.gap);
    } else if (rule === 'jam' && l.actor) {
      const ok = l.key === 'jamOk';
      const callers = (l.callers ?? []).map(enemyId).filter((c) => units[c]);
      push({ do: 'ping', id: l.actor, ok, targets: ok ? callers : [], dur: ms(ok && callers.length ? MS.jam : MS.ping) });
      adv(ok && callers.length ? MS.jam : MS.ping);
    } else if (rule === 'spread' && l.guard != null && l.jumpFrom != null && units[enemyId(l.guard)] && units[enemyId(l.jumpFrom)]) {
      // The Contagion jumps: from the body that fell to the next host, one hop to a line.
      push({ do: 'spread', from: enemyId(l.jumpFrom), to: enemyId(l.guard), dur: ms(MS.spread) });
      adv(MS.spread);
    } else if (rule === 'tick' && l.guard != null && units[enemyId(l.guard)]) {
      const fell = l.key === 'tickOut' || l.key === 'burnOut';
      // A clutch finish: the kill that wins the fight plays slowed (CLUTCH_SLOW times as long) with the camera already pushed in on its runner.
      const slow = fell && isClutch(beatAt.get(i)?.key) ? CLUTCH_SLOW : 1;
      const len = (fell ? MS.tickOut : MS.tick) * slow;
      push({ do: 'tick', to: enemyId(l.guard), fell, burn: l.key === 'burnTick' || l.key === 'burnOut', left: fell ? 0 : l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpDamage ?? 0, dur: ms(len) });
      adv(len);
    } else if (rule === 'shock' && l.guard != null && units[enemyId(l.guard)]) {
      // Surge Rounds (owner's pick, 2026-12-06, as Short Circuit: the Ability Lab's Crackle and flicker): the shock after the hit that carried it.
      const fell = l.key === 'shockOut';
      push({ do: 'shock', to: enemyId(l.guard), fell, left: fell ? 0 : l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpDamage ?? 0, dur: ms(MS.shock) });
      adv(MS.shock);
    } else if (rule === 'refresh' && l.actor && units[l.actor]) {
      // Adrenaline Rush (owner's pick, 2026-12-14, the Ability Lab's "Adrenaline pulse"): the runner's token beats twice like a heart, a ring
      // thumping out on each beat, and READY floats up: their special move is back.
      push({ do: 'rush', id: l.actor, dur: ms(MS.rush) });
      adv(MS.rush);
    } else if (rule === 'blast' && l.key === 'blast' && l.guard != null && units[enemyId(l.guard)]) {
      // Chain Reaction (owner's pick, 2026-12-14, "Shockwave (revised)"): the fallen body flashes white-hot, the map jolts, a thick ring tears
      // out with a heat band behind it and grit flying, and each enemy in its group is knocked back a step as it reaches them.
      push({ do: 'shockwave', from: enemyId(l.guard), targets: (l.targets ?? []).map(enemyId).filter((id) => units[id]), dur: ms(MS.shockwave) });
      adv(MS.shockwave * 0.5);
    } else if (rule === 'blast' && l.guard != null && units[enemyId(l.guard)]) {
      const fell = l.key === 'blastOut'; // the burst's hit on one body: its number, its HP, a plate's clang, or its fall
      push({ do: 'chainHit', to: enemyId(l.guard), fell, crack: l.key === 'blastCrack', left: fell ? 0 : l.hpLeft ?? l.left, leftExact: l.hpLeft != null, max: l.max, amount: l.hpDamage ?? 0, dur: ms(MS.chainHit) });
      adv(MS.chainHit);
    } else if (rule === 'expose' && l.payload === 'corrosive' && l.guard != null && units[enemyId(l.guard)]) {
      // Corrosive Rounds (owner's pick, 2026-12-14, "Melting plate"): the body's armour turns acid-green and runs, drops sliding off it.
      push({ do: 'melt', to: enemyId(l.guard), dur: ms(MS.melt) });
      adv(MS.melt * 0.6);
    } else if (rule === 'van' && ['vanIn', 'vanHeld', 'runHeld', 'vanCantWait', 'inVan', 'carriedInVan'].includes(l.key)) {
      // The van's clock ring (owner, 2026-11-20): it opens when the van pulls in, holds, says who is left, and counts who boards.
      const mode = { vanIn: 'in', vanHeld: 'held', runHeld: 'held', vanCantWait: 'cant' }[l.key] ?? 'board';
      const round = cue.round ?? stage.round;
      push({ do: 'van', mode, round, ride: l.slots?.ride ?? 'van', leaves: l.slots?.leaves ?? null, rounds: l.slots?.rounds ?? null, outside: l.slots?.outside ?? null, crew: Object.values(units).filter((u) => u.side === 'crew').length, dur: ms(mode === 'board' ? 0 : MS.van) });
      if (mode !== 'board') adv(MS.van);
    } else if (rule === 'wayOut') {
      // The hack is done and the alarm is up: red rings at the door the arrivals will come in by.
      const door = Object.values(units).find((u) => u.side === 'enemy' && u.entrance)?.entrance ?? stage.target ?? stage.van;
      push({ do: 'alarm', at: door, count: l.slots?.n ?? null, dur: ms(MS.alarm) });
      adv(MS.alarm);
    } else if (rule === 'patch' && l.actor && !l.targetId && units[l.actor]) {
      // The medic's hands on the way out: the aura, then a soft pulse over everyone reached.
      // Triage tags (owner, 2026-11-21): data links fan out from the medic and a tag lands on each runner with what they got and where they stand.
      const tg = (l.targets ?? []).filter((x) => units[x]);
      const share = Object.fromEntries(tg.map((id) => { const r = (cue.runners ?? []).find((q) => q.id === id); return [id, r ? (r.hpExact ?? r.hp) / ((r.maxExact ?? r.max) || 1) : 1]; }));
      push({ do: 'patch', id: l.actor, targets: tg, amount: l.hpHeal ?? null, amounts: l.heals ?? null, share, dur: ms(MS.patchTag) });
      adv(MS.patchTag);
    } else if (rule === 'death' && l.targetId) {
      const crew = units[l.targetId]?.side === 'crew';
      if (crew) fallIn(l.targetId, null, 'dead');
      push({ do: 'fall', id: l.targetId, dead: true, ...(crew ? { slowmo: 'dead' } : {}), dur: ms(MS.fire * (crew ? FALL.dead.slow : 1)) });
      adv(MS.fire * (crew ? FALL.dead.slow : 1) + MS.gap);
      if (crew) fallOut(l.targetId, 'dead');
    }
    if (special && !lines[i + 1]?.burst) { // the special move is over: a hold (Watch only), the bars go, the camera pulls back
      adv(special.mv.after, pace === 'fast' ? 0 : 1);
      push({ do: 'specialEnd', id: special.star, look: special.look, hold: pace === 'fast' ? 0 : special.mv.after });
      push({ do: 'camera', focus: null });
      special = null;
    }
    const beat = beatAfter.get(i);
    if (beat) {
      if (beat.tier === 'spotlight' && beat.key) push({ do: 'caption', key: beat.key, slots: beat.slots ?? {}, tier: beat.tier, focus: beat.focus ?? [], dur: ms(beat.holdMs ?? 0) });
      if (beat.tier !== 'routine') { t += ms(beat.holdMs ?? 0); tw += beat.watchMs ?? beat.holdMs ?? 0; } // played at this pace's hold, clocked at Watch's
      if (beat.tier === 'spotlight' && (beat.focus ?? []).some((f) => units[unitOf(f)])) push({ do: 'camera', focus: null });
    }
  });

  if (domes) push({ do: 'domeEnd' });
  // 3. Settle: into the van, out of the fight, the fled run for their door.
  let settled = none;
  for (const [id, u] of Object.entries(units)) {
    if (!HIDDEN.has(u.stance) || prev[id]?.stance === u.stance) continue;
    const took = foot(prev[id]?.at, final[id].at, MS.settle);
    push({ do: 'leave', id, at: final[id].at, stance: u.stance, dur: took.d });
    settled = longer(settled, took);
  }
  until(settled);
  // Whatever the lines left out, as the rules have it (a fall nobody saw, a stance).
  for (const [id, u] of Object.entries(units)) push({ do: 'final', id, at: final[id].at, stance: u.stance, hidden: final[id].hidden });
  return { steps, end: t, final, spent: budget, spentWatch: wBudget, clock: tw };
}

// --- ambient life -------------------------------------------------------------------------------------
// Between decisions nobody stands still (the proposal 5.2): a small seeded shuffle round their own spot (never off it, so
// the cover shown stays the rules'), and now and then suppressive fire between two live units that goes wide and leaves
// no mark, so it implies no result. Quieter than the real events; off with reduced motion and at Resolve.

export const AMBIENT_REACH = 2; // how far a unit shuffles from its spot, either way
export const AMBIENT_MS = 480; // one tick at Watch

/** One tick of ambient life, pure: who shuffles where, and the one suppressive shot (or none). drawn: { [id]: { at, stance } }. */
export function ambientTick(drawn, seed, round, k) {
  const live = Object.entries(drawn).filter(([, d]) => d.at && (d.stance === 'up' || d.stance === 'hunker')).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const h = (...p) => hash01(seed, round, k, ...p);
  const strafe = live.filter(([id, d]) => d.stance === 'up' && h(id, 'go') < 0.5)
    .map(([id, d]) => ({ id, at: [d.at[0] + (h(id, 'x') - 0.5) * 2 * AMBIENT_REACH, d.at[1] + (h(id, 'y') - 0.5) * 2 * AMBIENT_REACH] }));
  const crew = live.filter(([id]) => !id.startsWith('e:'));
  const foes = live.filter(([id]) => id.startsWith('e:'));
  let tracer = null;
  if (crew.length && foes.length && h('fire') < 0.6) {
    const foeShoots = h('side') < 0.5;
    const [a, b] = foeShoots ? [foes, crew] : [crew, foes];
    const from = a[Math.floor(h('from') * a.length)];
    const to = b[Math.floor(h('to') * b.length)];
    const ang = h('ang') * Math.PI * 2;
    const off = 10 + h('off') * 8; // always wide: ambient fire never lands
    tracer = { from: from[0], to: to[0], foe: foeShoots, end: [to[1].at[0] + Math.cos(ang) * off, to[1].at[1] + Math.sin(ang) * off] };
  }
  return { strafe, tracer };
}

/** The commentary's time stamp: the round and the fight's clock (Watch time), "R2 0:04". */
export const clockText = (round, ms) => { const sec = Math.floor(ms / 1000); return `R${round} ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };

// --- the player ---------------------------------------------------------------------------------------

const SVGNS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs = {}, text = '') => {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
};
const word = (key, slots = {}) => lineText(key, slots);
/** What a runner nobody sent for says: picked by the fight as well as by who they are, so they don't say the same thing every time; a replay reads the same. */
export const uncalledSay = (slots, seed = 0) => word(slots.partner ? 'uncalled.sayPartner' : 'uncalled.say', { ...slots, seed });
// Preview only (scripts/preview-livebattle.mjs sets it; the game never does): { knots: [kinds] } draws those kinds as knots,
// { special: look } forces a special move on a round's attacks. It changes a copy of the cue the stage draws, never core or the save.
const preview = () => (typeof window !== 'undefined' ? window.__stagePreview ?? null : null);
/** A copy of a round's cue with its attacks flagged as one runner's special move (the preview's forced flag; tests do the same). */
export function forceSpecial(cue, look) {
  const c = structuredClone(cue);
  const hits = (c.lines ?? []).filter((l) => (l.rule ?? l.kind) === 'attack' && l.key !== 'attackGone' && l.key !== 'attackReaim' && l.guard != null);
  if (hits.length < 2) return cue;
  const star = hits[0].actor;
  hits.forEach((l) => { l.burst = true; l.actor = star; });
  // The attacks run together in the rules' order: move them to where the first one was, keeping their order.
  const at = c.lines.indexOf(hits[0]);
  c.lines = [...c.lines.slice(0, at).filter((l) => !hits.includes(l)), ...hits, ...c.lines.slice(at).filter((l) => !hits.includes(l))];
  c.beats = []; // the director's indices would point at moved lines
  if (c.stage?.units?.[star]) { c.stage.units[star].look = look; if (look === 'beam') c.stage.units[star].beam = { glow: 'cyan', street: false }; } // 'beam': Ricochet from a Liner
  return c;
}

/** Preview only (scripts/preview-livebattle.mjs --effect): a copy of a round's cue with the lines of one effect forged onto its units, so the effect can be seen without arranging the rules for it. The stage draws it; no rule is touched. */
export function forceEffect(cue, kind) {
  const c = structuredClone(cue);
  const units = c.stage?.units ?? {};
  const foes = Object.keys(units).filter((id) => id.startsWith('e:')).map((id) => Number(id.slice(2)));
  const crew = Object.keys(units).filter((id) => !id.startsWith('e:'));
  if (foes.length < 2 || crew.length < 2) return cue;
  const L = (l) => ({ kind: 'note', actor: null, targetId: null, guard: null, success: null, damage: 0, heal: 0, kit: null, dropped: false, text: '', ...l });
  const guard = (n) => (c.guards ?? []).find((g) => g.n === n);
  const [a, b] = foes;
  const sick = (n, on) => { const g = guard(n); if (g) g.infected = on || undefined; };
  c.beats = [];
  if (kind === 'spread') {
    c.lines = [L({ rule: 'tick', key: 'tickOut', guard: a, damage: 1, hpDamage: 10, dropped: true, left: 0, max: 1 }), L({ rule: 'spread', key: 'spread', guard: b, jumpFrom: a })];
    units[`e:${a}`].stance = 'down'; const g = guard(a); if (g) { g.out = true; g.hp = 0; g.infected = undefined; } sick(b, true);
  } else if (kind === 'tick') {
    const g = guard(a); const max = Math.max(3, g?.max ?? 3);
    if (g) { g.max = max; g.hp = max - 1; g.infected = true; }
    c.lines = [L({ rule: 'tick', key: 'tick', guard: a, damage: 1, hpDamage: 10, left: max - 1, max })];
  } else if (kind === 'statuses') {
    // Part B (2026-11-19): every new status at once, one a body and the rest on the last body (so two can be seen together), the first one's burn ticking.
    const list = ['burning', 'marked', 'exposed', 'shaken', 'pinned', 'shorted']; // pinned: the bow's (2026-12-06); shorted: Surge Arrow's look of it (2026-12-07)
    foes.forEach((n, i) => { const g = guard(n); if (g && i < list.length) g.st = i === foes.length - 1 ? list.slice(i) : [list[i]]; });
    const g = guard(a); const max = Math.max(3, g?.max ?? 3);
    if (g) { g.max = max; g.hp = max - 1; }
    c.lines = [L({ rule: 'tick', key: 'burnTick', guard: a, damage: 1, hpDamage: 10, left: max - 1, max })];
  } else if (kind === 'pin') {
    // The bow's pins (2026-12-07): Pinning Shot's arrow at the feet on one body, Surge Arrow's blackout on the next (as if a machine).
    const [ga, gb] = [guard(a), guard(b)];
    if (ga) ga.st = ['pinned']; if (gb) gb.st = ['shorted'];
    c.lines = [L({ rule: 'pin', key: 'pin', guard: a, payload: 'pinningShot' }), L({ rule: 'pin', key: 'shortOut', guard: b, payload: 'surgeArrow' })];
  } else if (kind === 'cryo') {
    // Ice Rounds (2026-12-11): the last body frosted with its shot held, the first frozen by a second chill, then a brittle hit shatters it
    // and a shard flies on into the second.
    const z = foes[foes.length - 1]; const [ga, gb, gz] = [guard(a), guard(b), guard(z)];
    if (gz && z !== a && z !== b) gz.st = ['chilled']; if (ga) { ga.out = true; ga.hp = 0; ga.st = undefined; } units[`e:${a}`].stance = 'down';
    const max = Math.max(3, gb?.max ?? 3); if (gb) { gb.max = max; gb.hp = max - 1; }
    c.lines = [
      ...(z !== a && z !== b ? [L({ rule: 'chill', key: 'chill', guard: z, actor: crew[0] }), L({ rule: 'chill', key: 'chillHeld', guard: z })] : []),
      L({ kind: 'crew', rule: 'attack', key: 'attackHit', actor: crew[0], guard: a, success: true, damage: 1, hpDamage: 10, hpLeft: 30 }),
      L({ rule: 'freeze', key: 'freeze', guard: a, actor: crew[0] }),
      L({ kind: 'crew', rule: 'attack', key: 'attackOut', actor: crew[1], guard: a, success: true, damage: 3, hpDamage: 30, hpLeft: 0, dropped: true, shatter: true }),
      L({ rule: 'shatter', key: 'shatterOut', guard: a, actor: crew[1] }),
      L({ rule: 'shatter', key: 'shardHit', guard: b, jumpFrom: a, actor: crew[1], success: true, damage: 1, hpDamage: 10, hpLeft: (max - 1) * 10, left: max - 1, max }),
    ];
  } else if (kind === 'grenade') {
    // The Frost Grenade (2026-12-11): the first runner throws at the whole of the foes (one group here), each chilled, each shot held.
    for (const n of foes) { const g = guard(n); if (g) g.st = ['chilled']; }
    c.lines = [L({ rule: 'throw', key: 'frostGrenade', actor: crew[0], guard: a, targets: foes }), ...foes.map((n) => L({ rule: 'chill', key: 'chillCloud', guard: n, actor: crew[0] })), ...foes.map((n) => L({ rule: 'chill', key: 'chillHeld', guard: n }))];
  } else if (kind === 'jumpstart') {
    // Jump Start (2026-12-12): the last runner is shot down, and the first jolts them back up with 10 HP.
    const v = crew[crew.length - 1]; const ru = units[v];
    c.lines = [L({ kind: 'guard', rule: 'shot', key: 'shotDown', guard: a, targetId: v, success: true, damage: 3, hpDamage: 30, down: true }),
      L({ rule: 'revive', key: 'jumpStart', actor: crew[0], targetId: v, success: true, heal: 1, hpHeal: 10, hpLeft: 10 })];
    if (ru) ru.stance = 'up';
  } else if (kind === 'cone') {
    // The shotgun's cone (2026-12-16): the first runner's blast at the first foe, the cone taking up to three; the nearest hit hardest, the last a miss.
    const at = foes.slice(0, 3);
    c.lines = [L({ rule: 'cone', key: 'coneBlast', actor: crew[0], aim: units[`e:${a}`].at, half: 25, reach: 160, targets: at }),
      ...at.map((n, k) => L({ kind: 'shoot', rule: 'attack', key: k === 0 ? 'attackHit' : k < at.length - 1 ? 'coneHit' : 'coneMiss', actor: crew[0], guard: n, success: k < at.length - 1 || at.length === 1, damage: 1, hpDamage: [21, 12, 0][k], cone: a }))];
  } else if (kind === 'slug') {
    // The shotgun's Slug (2026-12-17): one heavy round at the first foe, through its plate; then Knocked Back on the second.
    c.lines = [L({ kind: 'shoot', rule: 'attack', key: 'slugHit', actor: crew[0], guard: a, success: true, damage: 1, hpDamage: 18, cracked: true, slug: true })];
  } else if (kind === 'knock') {
    const g = guard(b); if (g) g.st = ['knocked'];
    c.lines = [L({ rule: 'cone', key: 'coneBlastOut', actor: crew[0], aim: units[`e:${b}`].at, half: 30, reach: 160, targets: [b] }),
      L({ kind: 'shoot', rule: 'attack', key: 'attackHit', actor: crew[0], guard: b, success: true, damage: 1, hpDamage: 20, cone: b }), L({ rule: 'knock', key: 'knockedBack', actor: crew[0], guard: b })];
  } else if (kind === 'barrels') {
    // Both Barrels (2026-12-17): the word, then the blast twice.
    const at = foes.slice(0, 3); const blast = () => [L({ rule: 'cone', key: 'coneBlast', actor: crew[0], aim: units[`e:${a}`].at, half: 25, reach: 160, targets: at }),
      ...at.map((n, k) => L({ kind: 'shoot', rule: 'attack', key: k === 0 ? 'attackHit' : 'coneHit', actor: crew[0], guard: n, success: true, damage: 1, hpDamage: [14, 8, 5][k], cone: a }))];
    c.lines = [L({ rule: 'barrels', key: 'bothBarrels', actor: crew[0], guard: a }), ...blast(), ...blast()];
  } else if (kind === 'suppress') {
    // Suppress (2026-12-13, Rake the line, and keep firing): the first runner rakes the enemies (landed), then the round's other shots
    // play under the sustained fire: two shots at half go wide, one grazes, and a runner fires back.
    const v = crew[crew.length - 1], w = crew[1] ?? crew[0];
    c.lines = [L({ rule: 'suppress', key: 'suppressOk', actor: crew[0], targets: foes, success: true }),
      L({ kind: 'guard', rule: 'shot', key: 'shotMiss', guard: a, targetId: v, success: false }),
      L({ kind: 'guard', rule: 'shot', key: 'shotMiss', guard: foes[1], targetId: w, success: false }),
      L({ kind: 'guard', rule: 'shot', key: 'shotHit', guard: foes[foes.length - 1], targetId: v, success: true, damage: 1, hpDamage: 6 })];
  } else if (kind === 'frag') {
    // The Frag Grenade (2026-12-11): the first runner's, as a Grenadier's (two blasts): the first hurts each of the foes, the second drops the first.
    const max = 3;
    for (const n of foes) { const g = guard(n); if (g) { g.max = max; g.hp = max - 1; } }
    const ga = guard(a); if (ga) { ga.out = true; ga.hp = 0; } units[`e:${a}`].stance = 'down';
    const hitL = (n, key, left) => L({ rule: 'blast', key, guard: n, actor: crew[0], damage: 1, hpDamage: 8, hpLeft: left, left: Math.ceil(left / 10), max, dropped: key === 'fragOut' });
    c.lines = [L({ rule: 'throw', key: 'fragGrenade', actor: crew[0], guard: a, targets: foes }), ...foes.map((n) => hitL(n, 'fragHit', 22)),
      L({ rule: 'throw', key: 'fragAgain', actor: crew[0], guard: a, targets: foes }), ...foes.map((n, i) => hitL(n, i === 0 ? 'fragOut' : 'fragHit', i === 0 ? 0 : 14))];
  } else if (kind === 'grenadier') {
    // Grenadier (2026-12-11): the first runner's grenade goes off twice; the first cloud chills the foes, the second pop freezes them.
    for (const n of foes) { const g = guard(n); if (g) g.st = ['frozen']; }
    c.lines = [L({ rule: 'throw', key: 'frostGrenade', actor: crew[0], guard: a, targets: foes }), ...foes.map((n) => L({ rule: 'chill', key: 'chillCloud', guard: n, actor: crew[0] })),
      L({ rule: 'throw', key: 'grenadierPop', actor: crew[0], guard: a, targets: foes, pop: true }), ...foes.map((n) => L({ rule: 'freeze', key: 'freezeCloud', guard: n, actor: crew[0] }))];
  } else if (kind === 'beam') {
    // The Liner (2026-12-10): a street beam that hits and banks into the next body, then a pro Overcharge on the second.
    const g = guard(a); const max = Math.max(3, g?.max ?? 3); if (g) { g.max = max; g.hp = max - 1; }
    units[crew[0]].beam = { glow: 'red', street: true }; units[crew[1]].beam = { glow: 'cyan', street: false };
    const hit = (actor, n, key, extra = {}) => L({ kind: 'crew', rule: 'attack', key, actor, guard: n, success: true, damage: 1, hpDamage: 10, hpLeft: (max - 1) * 10, beam: true, ...extra });
    c.lines = [hit(crew[0], a, 'attackHit'), hit(crew[0], b, 'bankHit', { bank: true, bankFrom: a, hpDamage: 5 }), hit(crew[1], b, 'overchargeHit', { overcharge: true, hpDamage: 25 })];
  } else if (kind === 'answers') {
    // Batch 2 (2026-12-24): Payback's word and shot, I've Got You's word over the protector and the covered runner's shot, Stare Down's pin.
    const [ga, gb] = [guard(a), guard(b)]; const max = Math.max(4, ga?.max ?? 4);
    if (ga) { ga.max = max; ga.hp = max - 2; } if (gb) gb.st = ['pinned'];
    const back = (actor, extra) => L({ kind: 'crew', rule: 'attack', key: 'paybackHit', actor, guard: a, success: true, damage: 1, hpDamage: 10, hpLeft: (max - 1) * 10, ...extra });
    c.lines = [back(crew[0], { answer: 'payback' }), back(crew[0], { key: 'gotYouHit', answer: 'gotYou', answerBy: crew[1] }), L({ rule: 'pin', key: 'stareDown', guard: b, payload: 'stareDown' })];
  } else if (kind === 'newabilities') {
    // The four new abilities (2026-12-14, drafts): Spike's shroud and free shot, Corrosive's melt, Chain Reaction's shockwave, Adrenaline Rush.
    const [ga, gb] = [guard(a), guard(b)]; const max = Math.max(4, ga?.max ?? 4);
    if (ga) { ga.max = max; ga.hp = max - 1; ga.st = ['burning']; } if (gb) { gb.max = max; gb.hp = max - 1; gb.st = ['marked']; }
    c.lines = [
      L({ kind: 'crew', rule: 'attack', key: 'rendHit', actor: crew[0], guard: b, success: true, damage: 2, hpDamage: 20, hpLeft: (max - 2) * 10, rend: true, cashed: 1 }),
      L({ rule: 'expose', key: 'expose', guard: b, payload: 'corrosive' }),
      L({ kind: 'crew', rule: 'attack', key: 'attackOut', actor: crew[1], guard: a, success: true, damage: 3, hpDamage: 30, hpLeft: 0, dropped: true }),
      L({ rule: 'blast', key: 'blast', actor: crew[1], guard: a, targets: [b] }),
      L({ rule: 'blast', key: 'blastHit', actor: crew[1], guard: b, hpDamage: 10, hpLeft: (max - 3) * 10, left: max - 3, max }),
      L({ rule: 'refresh', key: 'refresh', actor: crew[1], guard: a }),
    ];
  } else if (kind === 'breach') {
    // The breaching charge (2026-11-20): one body exposed, then a crew shot that ignores its plate.
    const g = guard(a); const max = Math.max(3, g?.max ?? 3);
    if (g) { g.st = ['exposed']; g.max = max; g.hp = max - 2; }
    c.lines = [L({ kind: 'crew', rule: 'attack', key: 'attackHit', actor: crew[0], guard: a, success: true, damage: 2, hpDamage: 20, hpLeft: (max - 2) * 10, pierced: true })];
  } else if (kind === 'overwatch' || kind === 'drone') {
    // Overwatch (2026-11-20): one shot from the perch, the rifle's or the drone's.
    const g = guard(a); const max = Math.max(3, g?.max ?? 3);
    if (g) { g.max = max; g.hp = max - 1; }
    c.lines = [L({ kind: 'overwatch', rule: 'overwatch', key: 'overwatchHit', actor: crew[0], guard: a, success: true, damage: 1, hpDamage: 10, hpLeft: (max - 1) * 10, kit: kind === 'drone' ? 'drone' : 'rifle', ...(kind === 'drone' ? { owLeft: 2, owUses: 3 } : { sniper: true, strong: true }) })]; // the rifle as the sniper (2026-12-09): the scope and a headshot
  } else if (kind === 'perch') {
    // The perch under fire (2026-12-09): a guard's shot hits the sniper, then next the sniper slips away (two lines, one round, for the picture).
    c.lines = [L({ kind: 'shot', rule: 'shot', key: 'perchHit', guard: a, targetId: 'perch', success: true, damage: 2, hpDamage: 15 }), L({ kind: 'overwatch', rule: 'overwatch', key: 'sniperMoves', actor: crew[0], guard: a, kit: 'rifle', sniper: true })];
  } else if (kind === 'shield') {
    units[crew[1]].act = { kind: 'shield', target: crew[0] };
    c.lines = [L({ kind: 'guard', rule: 'shot', key: 'shotMiss', guard: a, targetId: crew[1], damage: 0, shieldedBy: crew[1] })];
  } else if (kind === 'jam') {
    c.lines = [L({ rule: 'jam', key: 'jamFail', actor: crew[0] }), L({ rule: 'jam', key: 'jamOk', actor: crew[0], callers: [a, b] })];
  } else if (kind === 'van') {
    // The van's clock ring (2026-11-20): round 1 it pulls in (four rounds), one boards; round 2 it is held two more; round 3 someone is left outside.
    const r = c.round ?? 1; const V = (key, slots = {}, extra = {}) => L({ kind: 'van', rule: 'van', key, slots, ...extra });
    c.lines = r <= 1 ? [V('vanIn', { leaves: r + 4 }), V('inVan', {}, { actor: crew[0] })] : r === 2 ? [V('inVan', {}, { actor: crew[1] }), V('vanHeld', { rounds: 2, outside: 1 })] : [V('vanCantWait', { outside: 1 })];
  } else if (kind === 'patch') {
    // Triage tags (2026-11-21): the medic's patch over three runners (one still low), and a stabilise that takes and one that does not.
    const low = (c.runners ?? []).find((r) => r.id === crew[1]); if (low) { low.hpExact = Math.round((low.maxExact ?? 30) * 0.3); }
    c.lines = [L({ kind: 'patch', rule: 'patch', key: 'wayOutPatch', actor: crew[0], targets: crew.slice(0, 3), hpHeal: 10 }), L({ kind: 'stabilise', rule: 'stabilise', key: 'stabiliseWayOut', actor: crew[0], targetId: crew[2], success: true }), L({ kind: 'stabilise', rule: 'stabilise', key: 'stabiliseFail', actor: crew[0], targetId: crew[3] ?? crew[1], success: false })];
  } else if (kind === 'wayout') {
    c.lines = [L({ rule: 'wayOut', key: 'wayOut' }), L({ kind: 'patch', rule: 'patch', key: 'wayOutPatch', actor: crew[0], targets: crew.slice(0, 3), hpHeal: 10 }), L({ kind: 'stabilise', rule: 'stabilise', key: 'stabiliseWayOut', actor: crew[0], targetId: crew[1], success: true })];
  }
  return c;
}

/**
 * Bind a stage to the plan's SVG. deps (from ui/siteplan.js): tok(id) the crew's token, at(id) where it is drawn, pin(id, at)
 * to keep a runner on their fight spot, frame(points, { tight }) to point the camera, pace() 'watch' | 'fast' | 'resolve',
 * reduced(), caption(text, tier) for a spotlight's line over the map, say(entry | null) for the commentary. bodies: the small people of a
 * tilted map (ui/fightbodies.js, 2026-12-22), told each cue's stage and each step, or null: the tokens' portraits.
 */
export function createStage(svg, deps) {
  const fx = svg.querySelector('.sp-fx');
  const tokens = svg.querySelector('.sp-tokens');
  // Cover marks and bodies sit under the tokens.
  let ground = svg.querySelector('.fs-ground');
  if (!ground) { ground = node('g', { class: 'fs-ground' }); tokens.before(ground); }
  // The pane's cracks from a sniper in the next tower (2026-12-20): their own layer under the cover marks, kept for the whole fight.
  let panes = svg.querySelector('.fs-panes');
  if (!panes) { panes = node('g', { class: 'fs-panes' }); ground.before(panes); }
  // Glass as cover (2026-12-21): the panes of a job's floor, under the tokens; their tags over them.
  let glassG = svg.querySelector('.fs-glass');
  if (!glassG) { glassG = node('g', { class: 'fs-glass' }); ground.before(glassG); }
  let glassTags = svg.querySelector('.fs-glasstags');
  if (!glassTags) { glassTags = node('g', { class: 'fs-glasstags' }); tokens.after(glassTags); }
  let paneList = []; // stage.panes: [{ at, broken }]
  const shot = new Set(); // the panes drawn shot out, by "x,y"
  const foes = new Map();
  let drawn = {}; // { [unitId]: { at, stance } }
  let points = null;
  let spent = 0;
  let spentWatch = 0;
  let clock = 0;
  let playing = 0;
  let ambient = null;
  let tick = 0;
  let rate = 1; // the watch's speed for the round being played
  function stopAmbient() { if (ambient) { clearInterval(ambient); ambient = null; } }
  function startAmbient() {
    stopAmbient();
    if (deps.reduced() || deps.pace() === 'resolve' || !points) return;
    const me = playing;
    ambient = setInterval(() => {
      if (me !== playing || !svg.isConnected) { stopAmbient(); return; }
      if (typeof document !== 'undefined' && document.hidden) return;
      const { strafe, tracer: shot } = ambientTick(drawn, points.seed ?? 0, points.round ?? 0, tick++);
      if (!deps.bodies) for (const x of strafe) put(host(x.id), x.at, AMBIENT_MS * 1.2);
      if (shot && deps.bodies) idleNear(shot);
      else if (shot) {
        const a = pos(shot.from);
        if (a) { const l = node('line', { class: `fs-ambient ${shot.foe ? 'is-foe' : ''}`, x1: a[0], y1: a[1], x2: shot.end[0], y2: shot.end[1] }); fx.append(l); setTimeout(() => l.remove(), 220); }
      }
    }, AMBIENT_MS * (deps.pace() === 'fast' ? PACE_K.fast : 1));
  }
  // The camera: the whole fight, or pushed in on a few (a spotlight, a special move).
  function look(ids, { close = false, bars = false } = {}) {
    const list = ids ? ids.map((id) => pos(id)).filter(Boolean) : Object.values(drawn).filter((d) => !HIDDEN.has(d.stance)).map((d) => d.at);
    // Under the letterbox bars, leave room above and below so nobody the camera is about sits behind a bar.
    if (list.length) deps.frame(barred(list), { tight: !!ids, close, bars, perch: !!ids?.includes('perch') }); // perch: its window and label stay whole
  }
  /** Under letterbox bars (a spotlight's, or a whole run's), room above and below so nobody the camera is about sits behind a bar. */
  function barred(list) {
    if (!list.length || !(mapBox?.classList.contains('fs-letterbox') || mapBox?.classList.contains('fs-run'))) return list;
    const ys = list.map((p) => p[1]); const x = list[0][0];
    return [...list, [x, Math.min(...ys) - 24], [x, Math.max(...ys) + 24]];
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const host = (id) => (id.startsWith('e:') ? foes.get(id) : deps.tok(id));
  const pos = (id) => (id === 'perch' ? deps.perch ?? points?.perch ?? [180, 0] : drawn[id]?.at ?? null);
  // Where they are seen: a body steps aside for whoever stands almost on its spot (ui/fightbodies.js apart), and the shot is drawn to the body.
  const shown = (id) => { const p = pos(id), q = deps.bodies?.aside(id); return p && q ? [p[0] + q[0], p[1] + q[1]] : p; };
  function put(g, at, ms = 0, ease = 'cubic-bezier(.25,.7,.3,1)') {
    if (!g || !at) return;
    g.style.transition = ms > 0 ? `transform ${ms}ms ${ease}, opacity 300ms` : 'none';
    g.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
  }
  // From one place to another on foot: an even pace, where a gesture (a lunge, a knock) starts fast.
  const onFoot = (g, at, ms) => put(g, at, ms, 'linear');
  /** Back to their own spot at a run, from wherever they are now; it goes on past the step it follows if the way is long. */
  function home(id, least = 260) {
    const g = host(id), at = drawn[id]?.at; if (!g || !at) return;
    onFoot(g, at, Math.max(least * (PACE_K[deps.pace()] ?? 1), runMs(placeOf(g) ?? at, at)) * rate);
  }
  /** Where a token is drawn this moment, on its way or not. */
  function placeOf(g) { const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(g).transform)?.[1].split(',').map(Number); return m ? [m[4], m[5]] : null; }
  // Whoever held a shield, still beside the one they covered: { to, on: where that one stands, timer }. They run home when no round follows (STAY).
  const beside = new Map();
  /** The next round starts: where each of them stands, for the script (stageScript `held`). */
  function takeBeside() {
    const held = {};
    for (const [id, b] of beside) { clearTimeout(b.timer); const g = host(id), at = g && placeOf(g); if (at) held[id] = { to: b.to, on: b.on, at }; }
    beside.clear();
    return held;
  }
  // A swarm (data/fightLooks.js ENEMY_LOOKS): one rules enemy drawn as a knot of small bodies, one group, so it is shot,
  // flashes, moves and falls as the one unit it is. How many bodies and where is hash01 of the fight's seed (the same every replay).
  function knotToken(id, u, seed, look) {
    const g = node('g', { class: `sp-token fs-foe fs-knot${look.rotor ? ' fs-knot--rotor' : ''}`, 'data-unit': id, 'data-pip-y': 10 });
    const [lo, hi] = look.bodies;
    const count = lo + Math.floor(hash01(seed, 'knot', u.n) * (hi - lo + 1));
    g.append(node('circle', { r: 9.5, class: 'fs-knot__zone' }));
    const bodies = node('g', { class: 'fs-knot__bodies' });
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + hash01(seed, 'knot', u.n, k, 'a') * 0.9;
      const r = k === 0 ? 0 : 4 + hash01(seed, 'knot', u.n, k, 'r') * 3;
      const [x, y] = [Math.cos(a) * r, Math.sin(a) * r * 0.8];
      const b = node('g', { class: 'fs-knot__b', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      if (look.rotor) b.append(node('circle', { r: 2.1, class: 'fs-knot__drone' }), node('path', { d: 'M-3 -3 L3 3 M3 -3 L-3 3', class: 'fs-knot__rotor' }));
      else b.append(node('ellipse', { cx: 0, cy: 1.3, rx: 2.4, ry: 1.7, class: 'fs-knot__torso' }), node('circle', { cx: 0, cy: -0.8, r: 1.45, class: 'fs-knot__head' }));
      bodies.append(b);
    }
    g.append(bodies, node('circle', { r: 9.5, class: 'sp-face__ring fs-foe__ring fs-knot__ring' }), node('text', { x: 9, y: 9, class: 'fs-foe__n' }, String(u.n)));
    tokens.append(g);
    foes.set(id, g);
    return g;
  }
  function foeToken(id, u, seed) {
    const look = (preview()?.knots ? (preview().knots.includes(u.kind) ? { bodies: [4, 6], rotor: u.kind === 'drone' } : null) : ENEMY_LOOKS[u.kind]);
    if (look?.bodies) return knotToken(id, u, seed, look);
    const heavy = isHeavy(u.kind);
    const r = heavy ? 8 : 6.5;
    const clip = heavy ? 'url(#sp-heavy-face-clip)' : 'url(#sp-face-clip)';
    const g = node('g', { class: `sp-token fs-foe${u.kind ? ` fs-foe--${u.kind}` : ''}${heavy ? ' fs-foe--heavy' : ''}`, 'data-unit': id });
    if (heavy) g.setAttribute('data-pip-y', '12');
    g.append(node('circle', { r, class: 'fs-foe__bg' }));
    const face = node('g', { class: 'sp-face', 'clip-path': clip });
    face.innerHTML = foeFace(seed, u, r * 2, { map: true }).replace('<svg ', `<svg x="${-r}" y="${-r}" `);
    g.append(face, node('rect', { x: -r - 0.5, y: -r - 0.5, width: r * 2 + 1, height: r * 2 + 1, class: 'fs-foe__tint', 'clip-path': clip }), node('circle', { r, class: 'sp-face__ring fs-foe__ring' }), node('text', { x: r, y: r + 0.5, class: 'fs-foe__n' }, String(u.n)));
    tokens.append(g);
    foes.set(id, g);
    return g;
  }
  // A plate (2026-11-15): an enemy with armour left wears an arc round its ring; a shot that takes it off splits the arc and the arc
  // falls away (`crack`), then the pip goes. Plates are drawn from the round's snapshot (`plate`: armour left) and nothing else.
  function plate(id, n) {
    const g = foes.get(id);
    if (!g) return;
    const has = g.querySelector(':scope > .fs-plate');
    if (n > 0 && !has) {
      const d = g.classList.contains('fs-foe--heavy')
        ? 'M-10.1 -3 A10.7 10.7 0 0 1 10.1 -3 M-10.1 3 A10.7 10.7 0 0 0 10.1 3'
        : 'M-8.6 -3 A9.2 9.2 0 0 1 8.6 -3 M-8.6 3 A9.2 9.2 0 0 0 8.6 3';
      g.append(node('path', { class: 'fs-plate', d }));
    }
    else if (!(n > 0) && has && !has.classList.contains('is-cracking')) has.remove();
  }
  // The vector (slice 3-ii-a): an infected enemy wears a pulsing green ring until it falls. Drawn from the round's snapshot (`infected`) and nothing else.
  function infect(id, on) {
    const g = foes.get(id);
    if (!g) return;
    const has = g.querySelector(':scope > .fs-infect');
    if (on && !has) g.append(node('circle', { r: 10.4, class: 'fs-infect' }));
    else if (!on && has) has.remove();
  }
  // Part B's statuses (2026-11-19), drawn from the round's snapshot (`st`) and nothing else, one look each so they read apart at phone size:
  // burning an orange flickering ring, marked a red crosshair, exposed a yellow broken plate, shaken a jittering violet dotted ring.
  const STATUS_LOOK = {
    burning: () => { // a ring with embers that keep rising off it (owner, 2026-11-20)
      const g = node('g', { class: 'fs-st fs-st--burning' });
      g.append(node('circle', { r: 11.8 }), ...[-5, 0, 5].map((dx, i) => { const e = node('circle', { class: 'fs-ember', r: 1.4, cx: dx, cy: 6 }); e.style.setProperty('--dx', `${dx * 0.5}px`); e.style.animationDelay = `${i * 0.4}s`; return e; }));
      return g;
    },
    marked: () => { // the reticle locks on, then stays as a crosshair with a diamond tag (owner, 2026-11-20)
      const g = node('g', { class: 'fs-st fs-st--marked is-lock' });
      g.append(node('path', { d: 'M0 -13.5 V-10 M0 13.5 V10 M-13.5 0 H-10 M13.5 0 H10' }), node('path', { class: 'fs-mark-dia', d: 'M0 -21 L3.5 -17.5 L0 -14 L-3.5 -17.5Z' }));
      return g;
    },
    exposed: () => { // the broken plate with a breaching charge clamped on, its light blinking (owner, 2026-11-20); the next hit sets it off (`blast`)
      const g = node('g', { class: 'fs-st fs-st--exposed' });
      g.append(node('path', { d: 'M-10.4 -4 A11 11 0 0 1 -3 -10.6 M3 -10.6 A11 11 0 0 1 10.4 -4' }), node('rect', { class: 'fs-charge', x: -12.5, y: -11, width: 5, height: 4 }), node('circle', { class: 'fs-charge__led', cx: -10, cy: -12.4, r: 1.1 }));
      return g;
    },
    pinned: () => { // "Pinned to the spot" (owner's pick, 2026-12-07; docs/mockups/ability-lab/abilities/pinned.js) at rest, "Straining at the line"
      // (owner's pick, 2026-12-07; pinrest.js): the arrow stands in the ground at the body's feet, a solid ice tether runs up to the body, and the body
      // keeps lunging away from it, the line snapping taut and dust kicking up at the arrow (styles.css fs-pin-strain). It is the status: when the pin
      // is spent the line breaks (pinSpent) and the look goes.
      const g = node('g', { class: 'fs-st fs-st--pinned' });
      // The arrow points down into the ground: its head at the feet (-5, 12), its fletching up by the body's ring (the token's ring is r 6.5). The
      // tether runs from the arrow to the ring at (2.5, 6); the lunge is along that line, so the tether only has to stretch (scale from its foot).
      g.append(node('circle', { class: 'fs-pin__dust', cx: -5, cy: 12.5, r: 1.6 }), node('circle', { class: 'fs-pin__dust is-late', cx: -4, cy: 12.5, r: 1.6 }),
        node('line', { class: 'fs-pin__tether', x1: -4.6, y1: 11, x2: 2.5, y2: 6 }),
        node('path', { class: 'fs-pin', d: 'M-2 3 L-5 12 M-5 12 l1.9 -1.8 M-5 12 l-.4 -2.6 M-2 3 l-.35 -2 M-2 3 l1.5 -1.4' }));
      return g;
    },
    shorted: () => { // "Spark crawl and blackout" (owner's pick, 2026-12-07; surgearrow.js): the machine's rim gone dark, and a slow spark now and then
      const g = node('g', { class: 'fs-st fs-st--shorted' });
      // The rim going dark is the token's own ring, dimmed while this look is on it (styles.css, `:has(> .fs-st--shorted)`); the sparks crawl on it.
      g.append(node('path', { class: 'fs-short__spark', d: 'M-6 -3 L-3 -1 L-4.5 1 L-1 3' }), node('path', { class: 'fs-short__spark is-late', d: 'M5.5 -4 L2.5 -2 L4.5 0 L1 2' }));
      return g;
    },
    chilled: () => { // "Frost on the body" (owner's pick, 2026-12-11; chill.js): a pale rim, six short crystals, and its aim gone pale and still
      const g = node('g', { class: 'fs-st fs-st--chilled' });
      g.append(node('circle', { class: 'fs-frost__rim', r: 11.5 }), ...Array.from({ length: 6 }, (_, i) => { const a = (Math.PI * 2 * i) / 6 + 0.3; return node('line', { class: 'fs-frost__spike', x1: Math.cos(a) * 11, y1: Math.sin(a) * 11, x2: Math.cos(a) * 15, y2: Math.sin(a) * 15 }); }),
        node('line', { class: 'fs-frost__aim', x1: 8, y1: -8, x2: 19, y2: -15 }));
      return g;
    },
    frozen: () => { // "Second chill: frozen, then shattered" (owner's pick, 2026-12-11): the ice block, cracked (brittle) until a hit shatters it
      const g = node('g', { class: 'fs-st fs-st--frozen' });
      g.append(node('path', { class: 'fs-ice', d: 'M0 -13L11.3 -6.5L11.3 6.5L0 13L-11.3 6.5L-11.3 -6.5Z' }), node('path', { class: 'fs-ice__crack', d: 'M-2.5 -11.5L1 -4L-3.3 1.6L1.6 7.4M1 -4L6.6 -1.6M-3.3 1.6L-9 4' }));
      return g;
    },
    knocked: () => { // Knocked Back (2026-12-17; the Ability Lab's "The cover badge drops a step"): an emptied shield by the body, an open chevron under it
      const g = node('g', { class: 'fs-st fs-st--knocked' });
      g.append(node('path', { class: 'fs-knock__shield', d: 'M11 4L15 5.6V8.8C15 11.2 13 12.4 11 13.2C9 12.4 7 11.2 7 8.8V5.6Z' }), node('path', { class: 'fs-knock__chev', d: 'M-6 14L0 17.5L6 14' }));
      return g;
    },
    shaken: () => { // trembling ring and a bang over the head (owner, 2026-11-20)
      const g = node('g', { class: 'fs-st fs-st--shaken' });
      g.append(node('circle', { r: 13.2 }), node('text', { class: 'fs-bang', x: 0, y: -15 }, '!'));
      return g;
    },
  };
  /** Put one status look on a body now (a pin as it lands), ahead of the next snapshot, which keeps or clears it. */
  function addStatus(id, st) { const g = foes.get(id); if (g && STATUS_LOOK[st] && !g.querySelector(`:scope > .fs-st--${st}`)) g.append(STATUS_LOOK[st]()); }
  function statuses(id, list = []) {
    const g = foes.get(id);
    if (!g) return;
    for (const [st, make] of Object.entries(STATUS_LOOK)) {
      const has = g.querySelector(`:scope > .fs-st--${st}`);
      if (list.includes(st) && !has) g.append(make());
      else if (!list.includes(st) && has) { if (st === 'pinned' && !g.classList.contains('is-down')) pinSpent(id); has.remove(); }
    }
  }
  function crack(g) {
    const p = g?.querySelector?.(':scope > .fs-plate');
    if (!p) return;
    p.classList.add('is-cracking');
    setTimeout(() => p.remove(), deps.reduced() ? 0 : 520);
  }
  // Health on the map (2026-11-19, owner: "one draining bar"): one slim bar under each body, the fill the share of HP left. When HP drops
  // the fill shrinks at once and a pale "lost" chunk holds where it was for a moment, then slides down to it; healing grows the fill. Amber
  // at half, red at a quarter. `max` is remembered on the bar, so a hit that only knows the HP left (a line's hpLeft) can drain it.
  const BAR_W = 14; const BAR_H = 1.8;
  function pips(id, hp, max) {
    const g = host(id);
    if (!g) return;
    let bar = g.querySelector(':scope > .fs-hpbar');
    if (!bar) {
      const y = Number(g.dataset?.pipY ?? g.getAttribute('data-pip-y') ?? 8.5);
      const w = g.classList.contains('fs-knot') ? BAR_W + 4 : g.classList.contains('fs-foe--heavy') ? BAR_W + 3 : BAR_W;
      const r = (cls) => node('rect', { class: cls, x: -w / 2, y, width: w, height: BAR_H });
      bar = node('g', { class: 'fs-hpbar' });
      bar.append(r('fs-hpbar__bg'), r('fs-hpbar__ghost'), r('fs-hpbar__fill'));
      g.append(bar);
    }
    if (max) bar.dataset.max = String(max);
    const m = Number(bar.dataset.max);
    if (!m || hp == null) return;
    const f = Math.max(0, Math.min(1, hp / m));
    const was = bar.dataset.f == null ? f : Number(bar.dataset.f);
    bar.dataset.f = String(f);
    const fill = bar.querySelector('.fs-hpbar__fill'); const ghost = bar.querySelector('.fs-hpbar__ghost');
    fill.style.transform = `scaleX(${f})`;
    if (f >= was || deps.reduced()) ghost.style.transform = `scaleX(${f})`;
    else { ghost.style.transform = `scaleX(${was})`; clearTimeout(bar._t); bar._t = setTimeout(() => { ghost.style.transform = `scaleX(${f})`; }, 450); }
    bar.classList.toggle('is-low', f <= 0.5 && f > 0.25);
    bar.classList.toggle('is-crit', f <= 0.25);
    deps.onHp?.(id, f); // the two sides' cards (ui/fightsides.js) drain with the map's bar
  }
  /** The HP a tick took: the bar drains as any loss does, and its lost chunk shows in the status's colour. */
  function tickLoss(id, left, max, burn = false) {
    pips(id, left, max);
    const bar = host(id)?.querySelector(':scope > .fs-hpbar');
    if (!bar) return;
    const cls = burn ? 'is-burnloss' : 'is-tickloss';
    bar.classList.add(cls); setTimeout(() => bar.classList.remove(cls), 800);
  }
  function setStance(id, stance, hidden = false) {
    const g = host(id);
    if (!g) return;
    for (const s of ['up', 'hunker', 'down', 'dead', 'aboard', 'gone', 'fled', 'approaching']) g.classList.toggle(`fs-${s}`, stance === s);
    g.classList.toggle('is-down', stance === 'down' || stance === 'dead');
    g.classList.toggle('fs-hidden', hidden);
    // A knocked-out enemy keeps a red X across its face for the rest of the fight (2026-11-19, the owner's pick "A"), however the map is redrawn.
    if (g.classList.contains('fs-foe')) {
      const out = stance === 'down' || stance === 'dead';
      const x = g.querySelector(':scope > .fs-ko-x');
      if (out && !x) { const r = g.classList.contains('fs-knot') ? 7 : 5; g.append(node('path', { class: 'fs-ko-x', pathLength: 1, d: `M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}` })); }
      else if (!out && x) x.remove();
    }
  }
  /** The knockout itself (2026-11-19, the owner's pick "A" of drafts/mockups/knockout.html): a white flash and a burst of shards; the tip
   * and the grey come from the token's down class (CSS), the X from setStance. Nothing moves with reduced motion; the X still shows. */
  function knockout(at) {
    if (!at || deps.reduced()) return;
    gone(node('circle', { class: 'fs-ko-flash', cx: at[0], cy: at[1], r: 7 }), 460);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const shard = node('rect', { class: 'fs-ko-shard', x: at[0] - 0.5, y: at[1] - 1.4, width: 1, height: 2.8, transform: `rotate(${(a * 180) / Math.PI + 90} ${at[0]} ${at[1]})` });
      shard.style.setProperty('--dx', `${Math.cos(a) * 11}px`); shard.style.setProperty('--dy', `${Math.sin(a) * 11}px`);
      const wrap = node('g', { class: 'fs-ko-shardwrap' }); wrap.append(shard);
      wrap.style.setProperty('--dx', `${Math.cos(a) * 11}px`); wrap.style.setProperty('--dy', `${Math.sin(a) * 11}px`);
      gone(wrap, 520);
    }
  }
  function body(at, id = null) {
    const big = id && host(id)?.classList.contains('fs-knot'); // a fallen knot leaves a wider mark
    ground.append(node('ellipse', { class: 'fs-body', cx: at[0], cy: at[1] + 2, rx: big ? 10 : 6.5, ry: big ? 5 : 3.5 }));
  }
  // A low barrier where the rules give cover the site does not have (core/fightmap.js `mark`), facing the other side.
  function marks(stage) {
    ground.querySelectorAll('.fs-barrier').forEach((n) => n.remove());
    const side = (s) => Object.values(stage.units).filter((u) => u.side === s && !HIDDEN.has(u.stance)).map((u) => u.at);
    const centre = (list) => (list.length ? [list.reduce((a, p) => a + p[0], 0) / list.length, list.reduce((a, p) => a + p[1], 0) / list.length] : null);
    const crewC = centre(side('crew')); const foeC = centre(side('enemy'));
    for (const u of Object.values(stage.units)) {
      if (!u.mark || HIDDEN.has(u.stance)) continue;
      const other = u.side === 'crew' ? foeC : crewC;
      const ang = other ? Math.atan2(other[1] - u.at[1], other[0] - u.at[0]) : -Math.PI / 2;
      const [x, y] = [u.at[0] + Math.cos(ang) * 8, u.at[1] + Math.sin(ang) * 8];
      const w = u.mark === 'full' ? 16 : 13; const h = u.mark === 'full' ? 4.5 : 3.2;
      ground.append(node('rect', { class: `fs-barrier fs-barrier--${u.mark}`, x: -w / 2, y: -h / 2, width: w, height: h, transform: `translate(${x} ${y}) rotate(${(ang * 180) / Math.PI + 90})` }));
    }
    deps.bodies?.marks();
  }
  // A hit's damage as a number (2026-11-19, owner: "the little digits coming off them"): bigger than a word, it pops, then rises and fades;
  // successive numbers on one body step left and right so they never sit on top of each other.
  let numSide = 1;
  function damageNumber(at, amount, strong) {
    if (!at || deps.reduced()) return;
    numSide = -numSide;
    const g = node('text', { class: `fs-dmg${strong ? ' is-crit' : ''}`, x: at[0] + numSide * 6, y: at[1] - (numSide > 0 ? 9 : 13) }, `\u2212${amount}${strong ? '!' : ''}`);
    fx.append(g);
    setTimeout(() => g.remove(), 1200);
  }
  function float(at, text, cls) {
    if (!at || deps.reduced()) return;
    const g = node('text', { class: `fs-float ${cls}`, x: at[0], y: at[1] - 11 }, text);
    fx.append(g);
    setTimeout(() => g.remove(), 900);
  }
  const flash = (at, cls) => { if (!at) return; const c = node('circle', { class: `sp-flash ${cls}`, cx: at[0], cy: at[1], r: 5 }); fx.append(c); setTimeout(() => c.remove(), 460); };
  function struck(g) { if (!g) return; g.classList.remove('is-struck'); void g.getBoundingClientRect(); g.classList.add('is-struck'); setTimeout(() => g.classList.remove('is-struck'), 420); }
  function tracer(a, b, s) {
    const end = s.hit || s.absorbed || s.cracked ? b : [b[0] + s.wide[0] * 22, b[1] + s.wide[1] * 22];
    const l = node('line', { class: `fs-tracer ${s.foe ? 'is-foe' : ''} ${s.burst ? 'is-burst' : ''} ${s.shock ? 'is-shock' : ''} ${s.slug ? 'is-slug' : ''}`, x1: a[0], y1: a[1], x2: end[0], y2: end[1] });
    fx.append(l);
    flash(a, 'fs-muzzle');
    if (s.slug) { flash(a, 'fs-muzzle is-slug'); float(a, word('stage.slug'), 'is-over'); } // Slug (2026-12-17, the Lab's "One heavy round"): one thick round, a bigger flash
    setTimeout(() => l.remove(), Math.max(120, s.dur + 140));
    return end;
  }

  /** The killing shot in slow motion (FALL): a short bright slug crosses the whole way, its muzzle flash first, a spray where it lands. */
  function slowShot(a, b, s) {
    flash(a, 'fs-muzzle');
    const slug = node('line', { class: 'fs-slug', x1: a[0], y1: a[1], x2: a[0], y2: a[1] }); fx.append(slug);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / s.dur)); const h = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const k = Math.max(0, t - 0.08);
      slug.setAttribute('x1', a[0] + (b[0] - a[0]) * k); slug.setAttribute('y1', a[1] + (b[1] - a[1]) * k); slug.setAttribute('x2', h[0]); slug.setAttribute('y2', h[1]);
      if (t < 1) requestAnimationFrame(step); else { slug.remove(); for (let i = 0; i < 7; i++) { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (hash01(b[0], b[1], i) - 0.5) * 1.6; const d = node('circle', { class: 'fs-spray', cx: b[0], cy: b[1], r: 0.9 + hash01(i, b[0]) * 0.8 }); d.style.setProperty('--dx', `${Math.cos(ang) * 9}px`); d.style.setProperty('--dy', `${Math.sin(ang) * 9 + 4}px`); gone(d, 1300); } }
    };
    requestAnimationFrame(step);
  }

  // --- the special move's drawing (data/fightLooks.js SPECIAL_MOVES) ---
  const mapBox = svg.closest('.watch__map') ?? svg.parentElement;
  const cinema = (on) => { mapBox?.classList.toggle('fs-letterbox', on); svg.classList.toggle('fs-slowmo', on); };
  const gone = (el, ms) => { fx.append(el); setTimeout(() => el.remove(), ms); return el; };
  const toward = (a, b, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) / d) * k, a[1] + ((b[1] - a[1]) / d) * k]; };
  const domeOf = new Map(); // protector id -> the dome's group, while the exchange plays
  const clearDomes = (cut = false) => { for (const g of domeOf.values()) { g.remove(); if (g._back) { if (cut) put(host(g._back), drawn[g._back]?.at, 0); else home(g._back); } } domeOf.clear(); };
  /** A curved path from a to b, bowing to one side (the arcs of the hop, the shield and the jam). */
  const arcPath = (a, b, bow = 0.28) => { const m = mid(a, b); const dx = b[0] - a[0]; const dy = b[1] - a[1]; return { d: `M${a[0]} ${a[1]} Q${m[0] - dy * bow} ${m[1] + dx * bow} ${b[0]} ${b[1]}`, c: [m[0] - dy * bow, m[1] + dx * bow] }; };
  /** A point on that arc (t 0..1), so an orb can follow it. */
  const onArc = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  /** Where an attack lands: on the target, or wide as the dice had it. */
  const landing = (b, s) => (s.hit || s.absorbed || s.cracked ? b : [b[0] + s.wide[0] * 22, b[1] + s.wide[1] * 22]);
  // The spotlight (2026-11-20, owner: ordinary shots stay quick, only a special move gets the beat): the star and the
  // targets keep their colour, everyone else dims, until the move ends.
  let lit = [];
  const spot = (ids) => { unspot(); lit = ids.map((id) => host(id)).filter(Boolean); lit.forEach((g) => g.classList.add('is-lit')); svg.classList.add('fs-spotlit'); };
  function unspot() { lit.forEach((g) => g.classList.remove('is-lit')); lit = []; svg.classList.remove('fs-spotlit'); }
  // Ricochet, the comet (owner's pick from docs/mockups/2026-11-20-fight-readability.html): a glowing head that speeds into
  // each landing, a trail that stays and dims, a ring and sparks and a numbered badge at each landing, and at the end the
  // whole route glows for a hold and fades. `rico` holds the move's trail and badges until `ricoEnd`.
  let rico = { n: 0, trails: [], badges: [] };
  let route = []; // the targets of the move being played, in the rules' order
  function ricoClear() { rico.trails.forEach((l) => l.remove()); rico.badges.forEach((g) => g.remove()); rico = { n: 0, trails: [], badges: [] }; }
  function ricoEnd(hold) {
    const { trails, badges } = rico; rico = { n: 0, trails: [], badges: [] };
    trails.forEach((l) => l.classList.add('is-route'));
    setTimeout(() => { trails.forEach((l) => l.classList.add('is-gone')); badges.forEach((g) => g.classList.add('is-gone')); }, Math.max(0, hold));
    setTimeout(() => { trails.forEach((l) => l.remove()); badges.forEach((g) => g.remove()); }, Math.max(0, hold) + 520);
  }
  /** The same move among the small people: "Hot round" (ui/fightrounds.js), from the gun itself and then from body to body. */
  function ricochetNear(a, b, s) {
    const i = rico.n++, next = route[i + 1] ? shown(route[i + 1]) : null;
    hotRound(T, (i ? null : deps.bodies.muzzle(s.from, b)) ?? a, landing(b, s), { dur: s.dur, first: !i, next, still: deps.reduced() });
  }
  let rolls = 0;
  const T = { fx, node, gone, rnd: () => hash01('round', rolls++) };
  /** An ordinary shot among the small people, "Each gun its own" (ui/fightrounds.js GUNS): the round that counts lands on the step's own beat. False: not one of these. */
  function shotNear(a, b, s) {
    if (!deps.bodies || !(s.dur > 0) || deps.reduced()) return false;
    const on = s.hit || s.fell || s.absorbed || s.cracked;
    if (s.leaves == null) { // a round going on from the body it went through
      if (s.look !== 'through') return false;
      streak(T, a, on ? b : missAt(a, b, s.wide).p, s.dur, {}); return true;
    }
    const gun = s.cone ? PELLET : s.slug ? SLUG : GUNS[deps.bodies.gun(s.from)] ?? GUNS.smg, cover = on ? null : deps.bodies.shelter(s.to, a), r = (k) => (T.rnd() - 0.5) * k;
    if (s.slug) float(a, word('stage.slug'), 'is-over');
    volley(T, gun, {
      n: gun.n[0], wait: s.leaves, fly: s.dur - s.leaves, strong: s.strong || s.fell, cls: s.shock ? 'is-shock' : s.foe ? 'is-foe' : '',
      from: (p) => deps.bodies.muzzle(s.from, p) ?? a, kick: (k) => deps.bodies.recoil(s.from, k),
      to: (i) => (on ? { p: i ? [b[0] + r(4), b[1] + r(6)] : b, on: 'body' } : missAt(a, b, i ? [s.wide[0] + r(0.4), s.wide[1] + r(0.2)] : s.wide, cover)),
    });
    return true;
  }
  /** The fire between moves (ambientTick): someone who can takes aim and fires wide, into the street or their cover, and whoever it was meant for ducks. It never hits: nothing was rolled. */
  function idleNear(x) {
    const B = deps.bodies, gun = GUNS[B.gun(x.from)], a = shown(x.from), b = shown(x.to);
    if (!gun || !a || !b || !B.idle(x.from)) return;
    const cover = B.shelter(x.to, a), w = [(x.end[0] - pos(x.to)[0]) / 36, (x.end[1] - pos(x.to)[1]) / 36], r = (k) => (T.rnd() - 0.5) * k, k = deps.pace() === 'fast' ? PACE_K.fast : 1, me = playing;
    B.aim(x.from, b);
    volley(T, gun, {
      n: gun.n[1], wait: 260 * k, fly: 110, cls: x.foe ? 'is-foe' : '', kick: (q) => B.recoil(x.from, q), first: () => B.dodge(x.to, a),
      from: (p) => (me === playing && B.idle(x.from) ? B.muzzle(x.from, p) ?? a : null), to: (i) => missAt(a, b, i ? [w[0] + r(0.4), w[1] + r(0.2)] : w, cover),
    });
  }
  const sparks = (at, n = 8, len = 13) => { for (let k = 0; k < n; k++) { const a = (Math.PI * 2 * k) / n + hash01(at[0], at[1], k) * 0.5; gone(node('line', { class: 'fs-sparkle', x1: at[0] + Math.cos(a) * 3, y1: at[1] + Math.sin(a) * 3, x2: at[0] + Math.cos(a) * (3 + len), y2: at[1] + Math.sin(a) * (3 + len) }), 380); } };
  function ricochet(a, b, s) {
    const end = landing(b, s);
    const n = (rico.n += 1);
    const trail = node('line', { class: 'fs-trail', x1: a[0], y1: a[1], x2: a[0], y2: a[1] });
    fx.append(trail); rico.trails.forEach((l) => l.classList.add('is-old')); rico.trails.push(trail);
    const dot = node('circle', { class: 'fs-round', r: 2.4 });
    fx.append(dot);
    const land = () => {
      dot.remove();
      trail.setAttribute('x2', end[0]); trail.setAttribute('y2', end[1]);
      gone(node('circle', { class: 'fs-impact', cx: end[0], cy: end[1], r: 4 }), 520);
      sparks(end);
      if (s.hit || s.cracked || s.absorbed) {
        const g = node('g', { class: 'fs-badge', transform: `translate(${end[0] + 11} ${end[1] - 11})` });
        g.append(node('circle', { r: 5.5 }), node('text', {}, String(n)));
        fx.append(g); rico.badges.push(g);
      }
    };
    if (s.dur <= 0 || deps.reduced()) { land(); return; }
    const t0 = performance.now();
    const step = (now) => {
      if (!dot.isConnected) return;
      const k = Math.min(1, Math.max(0, (now - t0) / s.dur)); const e = k * k * (1.4 - 0.4 * k); // speeds into the landing, as a round does
      const x = a[0] + (end[0] - a[0]) * e; const y = a[1] + (end[1] - a[1]) * e;
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); trail.setAttribute('x2', x); trail.setAttribute('y2', y);
      if (k < 1) requestAnimationFrame(step); else land();
    };
    requestAnimationFrame(step);
  }
  // Slash: afterimages of the star along the dash (the star's own token stays on its spot), and an arc where the blade lands.
  function slash(a, b, s) {
    const end = landing(b, s);
    // The star's own token runs to each target (owner, 2026-11-20, superseding 'only the ghost travels') and goes home at specialEnd.
    const runner = s.star && host(s.star);
    if (runner && s.dur > 0 && !deps.reduced()) put(runner, toward(end, a, 7), s.dur * 0.85);
    const ang = (Math.atan2(end[1] - a[1], end[0] - a[0]) * 180) / Math.PI;
    for (let k = 1; k <= 3; k++) {
      const at = [a[0] + (end[0] - a[0]) * (k / 3.4), a[1] + (end[1] - a[1]) * (k / 3.4)];
      setTimeout(() => gone(node('circle', { class: 'fs-ghost', cx: at[0], cy: at[1], r: 6.5 }), 380), (s.dur * (k - 1)) / 3);
    }
    setTimeout(() => gone(node('path', { class: 'fs-slash', d: 'M-8 -4 Q0 5 8 -4', transform: `translate(${end[0]} ${end[1]}) rotate(${ang + 90})` }), 420), s.dur * 0.75);
  }
  // Close combat (2026-12-01, the owner's pick in the Ability Lab: "Step in and swing", docs/mockups/ability-lab/abilities/closeblow.js). The runner
  // stands beside the group they are in close with (core/fightmap.js layoutFight), so a blow is their own token lunging in and back with a knuckle
  // burst where it lands: no tracer, no muzzle flash. The burst is four short square strokes and a hard ring.
  function knuckles(at, counter = false) {
    if (!at) return;
    const big = counter ? 13 : 9;
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 4 + (Math.PI / 2) * k + 0.2;
      gone(node('line', { class: `fs-knuckle${counter ? ' is-counter' : ''}`, x1: at[0] + Math.cos(a) * 6, y1: at[1] + Math.sin(a) * 6, x2: at[0] + Math.cos(a) * (6 + big), y2: at[1] + Math.sin(a) * (6 + big) }), 320);
    }
    gone(node('circle', { class: `fs-impact${counter ? ' is-counter' : ''}`, cx: at[0], cy: at[1], r: counter ? 6 : 4 }), 520);
  }
  function lunge(a, b, s) {
    const end = landing(b, s); const g = host(s.from);
    const land = () => { if (s.hit || s.cracked || s.absorbed || s.fell) knuckles(end); };
    if (!g || s.dur <= 0 || deps.reduced()) { setTimeout(land, Math.max(0, s.dur)); return; }
    put(g, toward(end, a, 9), s.dur);
    setTimeout(() => { land(); home(s.from, MS.gap); }, s.dur);
  }
  // A nunchaku's blow (2026-12-02, the owner's pick in the Ability Lab: "Spin and flurry", docs/mockups/ability-lab/abilities/nunchaku.js). The
  // rods whirl once round the runner, the token lunges in, two quick cracks land (one number), and back. A pair above Standard is lit in its
  // tier's colour and leaves a light trail where the rods swing (`s.blow.lit`, the --tier-<colour> token); a Standard pair is a faint steel blur.
  // A miss whirls and lunges and the rods whip past: no crack. All inside the step's `dur` (MS.flurry).
  function rodCrack(at, colour, tilt) { // renamed 2026-12-11: as `crack` it hid the plate's crack(g) above, so a cracked plate never broke on the stage
    const a = Math.PI / 4 + tilt;
    const l = node('line', { class: 'fs-crack', x1: at[0] - Math.cos(a) * 9, y1: at[1] - Math.sin(a) * 9, x2: at[0] + Math.cos(a) * 9, y2: at[1] + Math.sin(a) * 9 });
    if (colour) l.style.stroke = colour;
    gone(l, 260);
    gone(node('circle', { class: 'fs-impact', cx: at[0], cy: at[1], r: 3 }), 520);
  }
  function flurry(a, b, s) {
    const end = landing(b, s); const g = host(s.from);
    const lit = s.blow.lit ? `var(--tier-${s.blow.lit})` : null;
    const lands = s.hit || s.cracked || s.absorbed || s.fell;
    const strike = (k) => rodCrack(toward(end, a, 3), k === 1 && lit ? lit : null, k ? 0.5 : -0.5);
    if (!g || s.dur <= 0 || deps.reduced()) { setTimeout(() => { if (lands) { strike(0); strike(1); } }, Math.max(0, s.dur)); return; }
    const spin = s.dur * 0.4; const t0 = performance.now(); const near = toward(end, a, 9);
    const rod = node('line', { class: `fs-rod${lit ? ' is-lit' : ''}` }); if (lit) rod.style.stroke = lit; fx.append(rod);
    let last = null;
    const draw = (p, ang, len) => {
      const q = [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
      rod.setAttribute('x1', p[0]); rod.setAttribute('y1', p[1]); rod.setAttribute('x2', q[0]); rod.setAttribute('y2', q[1]);
      if (last) { const tr = node('line', { class: `fs-rodtrail${lit ? ' is-lit' : ''}`, x1: last[0], y1: last[1], x2: q[0], y2: q[1] }); if (lit) tr.style.stroke = lit; gone(tr, lit ? 520 : 200); }
      last = q;
    };
    const base = Math.atan2(end[1] - a[1], end[0] - a[0]);
    const step = (now) => {
      if (!rod.isConnected) return;
      const t = Math.min(1, Math.max(0, (now - t0) / s.dur));
      if (t * s.dur < spin) { const e = (t * s.dur) / spin; draw(a, -Math.PI / 2 + e * Math.PI * 2.5, 12); } // the whirl, round the runner
      else if (lands) { const e = Math.min(1, (t * s.dur - spin) / (s.dur * 0.35)); draw(near, base + (e < 0.5 ? -1.1 + e * 2.2 : 1.1 - (e - 0.5) * 2.2), 13); } // two swings
      else { const e = Math.min(1, (t * s.dur - spin) / (s.dur * 0.35)); draw(near, base - 1.4 + e * 2.8, 15); } // whips past
      if (t < 1 && t * s.dur < spin + s.dur * 0.4) requestAnimationFrame(step); else rod.remove();
    };
    requestAnimationFrame(step);
    setTimeout(() => put(g, near, s.dur * 0.15), spin);
    if (lands) { setTimeout(() => strike(0), spin + s.dur * 0.17); setTimeout(() => strike(1), spin + s.dur * 0.33); }
    setTimeout(() => home(s.from, MS.gap), spin + s.dur * 0.4);
  }
  // The bow (2026-12-07, the owner's picks in the Ability Lab). Its shot, "Draw, loose, lint" (bowshot.js): the string lights as the runner draws (the
  // tell a shot is coming), the arrow flies flat with a faint streak in the string's colour, a quiet thunk with no flash, and the arrow stands in the
  // target a moment before it unravels into lint. A miss flies on past and fades. The hit lands at `hitAt`; the lint plays under the next action.
  // A street bow's salvaged string only just lights (`s.arrow.street`).
  const glowOf = (arrow) => GLOW_COLOURS[arrow?.glow] ?? GLOW_COLOURS.cyan;
  const degOf = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  function bowAt(a, b, col, street) {
    const g = node('g', { class: `fs-bow${street ? ' is-street' : ''}`, transform: `translate(${a[0]} ${a[1]}) rotate(${degOf(a, b)})` });
    g.style.color = col;
    const string = node('path', { class: 'fs-bow__string', d: 'M12 -10 L12 0 L12 10' });
    g.append(node('path', { class: 'fs-bow__limbs', d: 'M12 -10 Q20 0 12 10' }), string);
    fx.append(g);
    g.draw = (t) => { string.setAttribute('d', `M12 -10 L${12 - 8 * t} 0 L12 10`); string.style.opacity = String(0.55 + 0.45 * t); string.style.strokeWidth = String(0.9 + 0.9 * t); };
    return g;
  }
  function arrowOf(col) {
    const g = node('g', { class: 'fs-arrow' }); g.style.color = col;
    g.append(node('line', { class: 'fs-arrow__shaft', x1: -9, y1: 0, x2: 0, y2: 0 }), node('path', { class: 'fs-arrow__head', d: 'M0 0 L-3 -1.8 M0 0 L-3 1.8' }), node('path', { class: 'fs-arrow__fletch', d: 'M-9 0 l-2 -1.6 M-9 0 l-2 1.6' }));
    fx.append(g);
    return g;
  }
  const aim = (g, at, deg) => g.setAttribute('transform', `translate(${at[0]} ${at[1]}) rotate(${deg})`);
  function lint(at, n = 9) {
    if (!at || deps.reduced()) return;
    for (let k = 0; k < n; k++) { const d = gone(node('circle', { class: 'fs-lint', cx: at[0], cy: at[1], r: 0.6 + hash01(at[0], at[1], k, 'lint') * 0.9 }), 1300); d.style.setProperty('--dx', `${(hash01(at[1], k, 'lx') - 0.5) * 16}px`); d.style.setProperty('--dy', `${4 + hash01(at[0], k, 'ly') * 12}px`); d.style.animationDelay = `${k * 30}ms`; }
  }
  /** One arrow along a → b over `ms`, with a streak behind it; calls done(arrow) where it stopped. `k0`: easing (in: speeds into the hit). */
  function flyArrow(g, a, b, ms, col, done, slow = false) {
    const deg = degOf(a, b);
    const streak = node('line', { class: 'fs-arrow__streak', x1: a[0], y1: a[1], x2: a[0], y2: a[1] }); streak.style.color = col; fx.append(streak);
    const t0 = performance.now();
    const step = (now) => {
      if (!g.isConnected) { streak.remove(); return; }
      const k = Math.min(1, Math.max(0, (now - t0) / Math.max(1, ms))); const e = slow ? 1 - (1 - k) * (1 - k) : k * k;
      const at = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; const tail = Math.max(0, e - 0.4);
      aim(g, at, deg); streak.setAttribute('x1', a[0] + (b[0] - a[0]) * tail); streak.setAttribute('y1', a[1] + (b[1] - a[1]) * tail); streak.setAttribute('x2', at[0]); streak.setAttribute('y2', at[1]);
      if (k < 1) requestAnimationFrame(step); else { streak.classList.add('is-gone'); setTimeout(() => streak.remove(), 260); done(g); }
    };
    requestAnimationFrame(step);
  }
  function arrowShot(a, b, s) {
    const end = landing(b, s); const col = glowOf(s.arrow); const hitAt = s.hitAt ?? s.dur; const landed = s.hit || s.cracked || s.absorbed || s.fell;
    if (s.first && a) float(a, word('stage.firstArrow'), 'is-first');
    if (s.dur <= 0 || deps.reduced()) { if (landed) setTimeout(() => lint(end), Math.max(0, hitAt)); return; }
    const bw = bowAt(a, end, col, s.arrow?.street);
    const drawFor = hitAt * 0.55; const t0 = performance.now();
    const pull = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / drawFor)); bw.draw(k); if (k < 1) requestAnimationFrame(pull); };
    requestAnimationFrame(pull);
    setTimeout(() => {
      bw.draw(0); gone(node('circle', { class: 'fs-bow__twang', cx: a[0], cy: a[1], r: 12 }), 300).style.color = col;
      const past = landed ? toward(end, a, 4) : [end[0] + (end[0] - a[0]) * 0.25, end[1] + (end[1] - a[1]) * 0.25];
      flyArrow(arrowOf(col), a, past, hitAt - drawFor, col, (g) => {
        if (!landed) { g.classList.add('is-gone'); setTimeout(() => g.remove(), 300); return; }
        gone(node('circle', { class: 'fs-thunk', cx: end[0], cy: end[1], r: 5 }), 300);
        setTimeout(() => { g.classList.add('is-gone'); lint(end); setTimeout(() => g.remove(), 300); }, 380);
      });
      bw.classList.add('is-gone'); setTimeout(() => bw.remove(), 700);
    }, drawFor);
  }
  // The Liner's beam (2026-12-10; the owner's pick "Bank shot", docs/mockups/2026-12-10-laser-blaster): a thin line from the emitter to where
  // it lands, there at once (a quick reach), then held for the firing period: its width shimmers and a crawl of brighter dashes runs out from
  // the emitter the whole time. Where it lands, a spark while it is held, then a scorch that cools. A miss carries on past and scorches the
  // ground. `thin`: a bank, after a bounce; `over`: Overcharge, fat and white-cored. A street Liner's red diode is a touch dimmer.
  function beamShot(a, b, s) {
    const end = landing(b, s); const col = GLOW_COLOURS[s.beam?.glow] ?? GLOW_COLOURS.red;
    const far = s.hit || s.cracked || s.absorbed || s.fell ? end : [end[0] + (end[0] - a[0]) * 0.3, end[1] + (end[1] - a[1]) * 0.3];
    const hold = Math.max(s.dur, s.hold ?? s.dur); const reach = Math.max(1, s.hitAt ?? MS.beamReach);
    if (s.over && a) float(a, word('stage.overcharge'), 'is-over');
    const g = node('g', { class: `fs-beam${s.thin ? ' is-thin' : ''}${s.over ? ' is-over' : ''}${s.beam?.street ? ' is-street' : ''}` });
    g.style.color = col; g.style.setProperty('--reach', `${reach}ms`);
    const line = (cls) => node('line', { class: cls, x1: a[0], y1: a[1], x2: far[0], y2: far[1], pathLength: 1 });
    g.append(line('fs-beam__glow'), line('fs-beam__core'), node('line', { class: 'fs-beam__crawl', x1: a[0], y1: a[1], x2: far[0], y2: far[1] }));
    if (!s.thin) g.append(node('circle', { class: 'fs-beam__lens', cx: a[0], cy: a[1], r: s.over ? 3.2 : 2 }));
    fx.append(g);
    const spark = node('circle', { class: 'fs-beam__spark', cx: far[0], cy: far[1], r: s.over ? 3.6 : s.thin ? 1.8 : 2.4 }); spark.style.color = col;
    setTimeout(() => { if (g.isConnected) g.append(spark); }, deps.reduced() ? 0 : reach);
    setTimeout(() => {
      g.classList.add('is-gone'); setTimeout(() => g.remove(), 240);
      if (!deps.reduced()) gone(node('circle', { class: 'fs-scorch', cx: far[0], cy: far[1], r: s.over ? 2.4 : 1.6 }), 1400);
    }, deps.reduced() ? Math.min(hold, 500) : hold);
    return far;
  }

  // Through and Through, "Straight through" (pick of 2026-12-07, through.js): the arrow comes out of the body it dropped in a spray of shards, slowed,
  // and runs on along the same line into the one behind and stands there; a lit line joins the archer and both bodies for a beat, then both shed lint.
  function throughShot(a, b, s) {
    const end = landing(b, s); const col = glowOf(s.arrow); const star = s.star ? pos(s.star) : null; const landed = s.hit || s.cracked || s.fell;
    gone(node('circle', { class: 'fs-impact', cx: a[0], cy: a[1], r: 6 }), 600); sparks(a, 9, 9);
    if (s.dur <= 0 || deps.reduced()) { if (landed) lint(end); return; }
    flyArrow(arrowOf(col), a, landed ? toward(end, a, 4) : [end[0] + (end[0] - a[0]) * 0.3, end[1] + (end[1] - a[1]) * 0.3], s.dur, col, (g) => {
      if (!landed) { g.classList.add('is-gone'); setTimeout(() => g.remove(), 300); return; }
      gone(node('circle', { class: 'fs-thunk is-big', cx: end[0], cy: end[1], r: 7 }), 320);
      const line = gone(node('polyline', { class: 'fs-through', points: [star, a, end].filter(Boolean).map((p) => p.join(',')).join(' ') }), 1100); line.style.color = col;
      setTimeout(() => { g.classList.add('is-gone'); lint(a, 7); lint(end, 9); setTimeout(() => g.remove(), 300); }, 700);
    }, true);
  }
  // A pin going on (2026-12-07). Pinning Shot, "Pinned to the spot": the arrow drives in at the body's feet with an ice-blue ring, the aim it had snaps,
  // PINNED where it broke. Surge Arrow, "Spark crawl and blackout": sparks crawl round the machine, its rim flickers and goes dark, SHORTED.
  function pinOn(id, short, dur) {
    const p = pos(id);
    if (!p) return;
    addStatus(id, short ? 'shorted' : 'pinned');
    if (deps.reduced() || dur <= 0) { float(p, word(short ? 'stage.shorted' : 'stage.pinned'), 'is-pinned'); return; }
    if (short) {
      gone(node('circle', { class: 'fs-short__ring', cx: p[0], cy: p[1], r: 16 }), 400);
      for (let k = 0; k < 6; k++) setTimeout(() => { const a0 = hash01(p[0], p[1], k, 'zap') * Math.PI * 2; const a1 = a0 + 1.4; const q = (a) => [p[0] + Math.cos(a) * 11, p[1] + Math.sin(a) * 11]; const [x, y] = [q(a0), q(a1)]; const m = [(x[0] + y[0]) / 2 + (hash01(k, p[0], 'zx') - 0.5) * 6, (x[1] + y[1]) / 2 + (hash01(k, p[1], 'zy') - 0.5) * 6]; gone(node('path', { class: 'fs-zap', d: `M${x[0]} ${x[1]} L${m[0]} ${m[1]} L${y[0]} ${y[1]}` }), 160); }, k * 70);
    } else {
      const foot = [p[0] - 5, p[1] + 12];
      gone(node('circle', { class: 'fs-pin__ring', cx: foot[0], cy: foot[1], r: 9 }), 420);
      for (let k = 0; k < 5; k++) { const a0 = Math.PI + (Math.PI * k) / 4; gone(node('line', { class: 'fs-pin__chip', x1: foot[0], y1: foot[1], x2: foot[0] + Math.cos(a0) * 7, y2: foot[1] + Math.sin(a0) * 7 }), 300); }
    }
    // The aim it had: a short red line off the body that breaks in two.
    for (const side of [-1, 1]) { const half = gone(node('line', { class: 'fs-aimsnap', x1: p[0] + 8, y1: p[1] - 8, x2: p[0] + 20, y2: p[1] - 16 }), 620); half.style.setProperty('--dx', `${side * 3}px`); half.style.setProperty('--dy', `${side * -3}px`); }
    setTimeout(() => float(p, word(short ? 'stage.shorted' : 'stage.pinned'), 'is-pinned'), Math.min(260, dur * 0.35));
  }

  // Suppress, "Rake the line" (2026-12-10; docs/mockups/ability-lab/abilities/suppress.js). The runner steps a little toward the group
  // and back, and wears a dashed ring until the round's end (in the open); the burst sweeps the shooters in turn: four short tracers to the
  // cover beside each (dust where they land), then the shooter ducks (.is-ducked, low until the round's end). A miss sweeps high and wide.
  // The shotgun's blast (2026-12-16): the wedge (the rules' own angle and reach), a muzzle flash, a kick back and a brass shell by their feet.
  function coneBlast(s) {
    const a = pos(s.id); if (!a) return;
    const base = Math.atan2(s.aim[1] - a[1], s.aim[0] - a[0]), h = (s.half * Math.PI) / 180, len = s.reach;
    const p1 = [a[0] + Math.cos(base - h) * len, a[1] + Math.sin(base - h) * len], p2 = [a[0] + Math.cos(base + h) * len, a[1] + Math.sin(base + h) * len];
    const w = node('path', { class: 'fs-cone', d: `M${a[0]} ${a[1]}L${p1[0]} ${p1[1]}A${len} ${len} 0 0 1 ${p2[0]} ${p2[1]}Z` });
    fx.append(w); setTimeout(() => w.remove(), deps.reduced() ? 300 : Math.max(300, s.dur));
    flash(a, 'fs-muzzle');
    if (deps.reduced() || s.dur <= 0) return;
    const me = host(s.id);
    if (me) lean(me, a, [a[0] - Math.cos(base) * 12, a[1] - Math.sin(base) * 12], 120);
    gone(node('rect', { class: 'fs-shell', x: a[0] - Math.cos(base) * 6, y: a[1] + 3, width: 2.4, height: 1.2 }), 900);
  }
  function rake(s) {
    const a = pos(s.from), me = host(s.from);
    const targets = s.targets.filter((id) => pos(id));
    if (!a) return;
    if (me && !me.querySelector(':scope > .fs-openring')) me.append(node('circle', { class: 'fs-openring', r: 9.5 }));
    const duck = (id) => { if (s.landed) host(id)?.classList.add('is-ducked'); };
    if (deps.reduced() || s.dur <= 0) { float(a, word('stage.inOpen'), 'is-open'); targets.forEach(duck); return; }
    const mid = targets.length ? targets.map(pos).reduce((m, p) => [m[0] + p[0] / targets.length, m[1] + p[1] / targets.length], [0, 0]) : a;
    lean(me, a, mid, s.dur);
    float(a, word('stage.inOpen'), 'is-open');
    targets.forEach((id, k) => setTimeout(() => {
      const b = pos(id), from = pos(s.from) ?? a; if (!b) return;
      for (let i = 0; i < 4; i++) setTimeout(() => {
        const side = [b[0] - (b[0] - from[0]) * 0.12, b[1] - (b[1] - from[1]) * 0.12]; // short of the body: the cover in front of it
        const end = s.landed ? [side[0] + (hash01(b[0], i, k) - 0.5) * 10, side[1] + (hash01(b[1], i, k) - 0.5) * 14] : [b[0] + (hash01(b[0], i) - 0.3) * 16, b[1] - 16 - hash01(i, b[1]) * 10];
        const l = node('line', { class: 'fs-tracer fs-tracer--rake', x1: from[0], y1: from[1], x2: end[0], y2: end[1] }); fx.append(l); setTimeout(() => l.remove(), 150);
        if (i === 0) flash(from, 'fs-muzzle');
        if (s.landed) setTimeout(() => gone(node('circle', { class: 'fs-dust', cx: end[0], cy: end[1], r: 1.6 }), 500), 90);
      }, (s.each / 4) * i);
      setTimeout(() => duck(id), s.each * 0.8);
    }, MS.lean * 0.6 + s.each * k));
    setTimeout(() => keepFiring(s), MS.lean * 0.6 + s.each * targets.length);
  }
  // Suppress keeps firing (2026-12-13; the owner: "Doesnt supress need to keep going in animation to make it clear theyre being supressed
  // as in the bullets keep firing the duration"; the Ability Lab's suppress.js "Rake the line, and keep firing"). After a landed rake the
  // runner puts a short burst into the cover of one suppressed shooter about every half second, taking them in turn, under the round's
  // other steps. It stops when the round's last steps stand the shooters up (unrake), when the runner or every target is down or gone,
  // on the next cue, or when the map is gone. Nothing under reduced motion or the resolve pace; it waits while the tab is hidden.
  const suppressing = new Map(); // runner id -> interval
  function stopSuppress(id) { const t = suppressing.get(id); if (t) { clearInterval(t); suppressing.delete(id); } }
  const outOfFight = (id) => { const g = host(id); return !g || g.classList.contains('is-down') || g.classList.contains('fs-fled') || g.classList.contains('fs-hidden'); };
  function keepFiring(s) {
    stopSuppress(s.from);
    if (!s.landed || deps.reduced() || deps.pace() === 'resolve') return;
    const me = playing; let n = 0;
    const t = setInterval(() => {
      const live = s.targets.filter((id) => pos(id) && !outOfFight(id));
      const from = shown(s.from);
      if (me !== playing || !svg.isConnected || !from || outOfFight(s.from) || !live.length) { stopSuppress(s.from); return; }
      if (typeof document !== 'undefined' && document.hidden) return;
      const id = live[n % live.length], b = shown(id), k = n++;
      flash(from, 'fs-muzzle');
      for (let i = 0; i < 3; i++) setTimeout(() => {
        const side = [b[0] - (b[0] - from[0]) * 0.12, b[1] - (b[1] - from[1]) * 0.12]; // short of the body: the cover in front of it, as the rake
        const end = [side[0] + (hash01(b[0], i, k) - 0.5) * 10, side[1] + (hash01(b[1], i, k) - 0.5) * 14];
        const l = node('line', { class: 'fs-tracer fs-tracer--rake', x1: from[0], y1: from[1], x2: end[0], y2: end[1] }); fx.append(l); setTimeout(() => l.remove(), 150);
        setTimeout(() => gone(node('circle', { class: 'fs-dust', cx: end[0], cy: end[1], r: 1.6 }), 500), 90);
      }, 70 * i);
    }, MS.suppressBurst * (deps.pace() === 'fast' ? PACE_K.fast : 1));
    suppressing.set(s.from, t);
  }
  function lean(g, a, b, dur) { if (!g) return; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(6, d / 3); put(g, [a[0] + ((b[0] - a[0]) / d) * k, a[1] + ((b[1] - a[1]) / d) * k], MS.lean * 0.6); setTimeout(() => put(g, a, 260), Math.max(400, dur)); }
  function unrake(id, g) { stopSuppress(id); if (!g) return; g.classList.remove('is-ducked'); g.querySelector(':scope > .fs-openring')?.remove(); }

  // The Frost Grenade's cloud (2026-12-11; frostgrenade.js "Canister and cloud", billowing). The canister flies on an arc to the middle of
  // the group, hisses, and a cloud of soft puffs rolls out low over every target, its edges churned by an animated turbulence filter; each
  // target frosts as the edge reaches it. The cloud then drifts and thins on its own, over the next steps. Reduced motion: the frost only.
  // A Grenadier's second burst (`s.pop`, 2026-12-11; grenadier.js "Second pop in the cloud", the owner's pick): a beat, then the canister
  // pops again inside the first cloud (a white flash and a wide ring), and a denser cloud surges out churning harder; as its edge reaches
  // each target the frost hardens into the ice block and its held aim snaps; FROZEN · BRITTLE over the group. Reduced motion: the ice only.
  let cloudSeq = 0;
  const centre = (pts) => [pts.reduce((m, [, p]) => m + p[0], 0) / pts.length, pts.reduce((m, [, p]) => m + p[1], 0) / pts.length];
  function frostCloud(s) {
    const a = pos(s.from); const pts = s.targets.map((id) => [id, pos(id)]).filter(([, p]) => p);
    if (!pts.length) return;
    const c = centre(pts);
    const R = Math.max(16, ...pts.map(([, p]) => Math.hypot(p[0] - c[0], p[1] - c[1]) + 11));
    if (s.pop) { secondBurst(s, pts, c, R); return; }
    const frostAll = () => s.targets.forEach((id) => addStatus(id, 'chilled'));
    float(a ?? c, word('stage.frostGrenade'), 'is-cold');
    if (deps.reduced() || s.dur <= 0 || !a) { frostAll(); return; }
    const lob = s.dur * 0.32;
    const ctrl = [(a[0] + c[0]) / 2, Math.min(a[1], c[1]) - Math.hypot(c[0] - a[0], c[1] - a[1]) * 0.3];
    const can = node('rect', { class: 'fs-canister', x: -1.6, y: -1, width: 3.2, height: 2, rx: 0.6 }); fx.append(can);
    const t0 = performance.now();
    const fly = (now) => {
      const ms = now - t0;
      if (ms < lob) { const p = onArc(a, ctrl, c, ms / lob); can.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(ms / lob) * 540})`); requestAnimationFrame(fly); return; }
      can.setAttribute('transform', `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)})`); gone(node('circle', { class: 'fs-frost__ring', cx: c[0], cy: c[1], r: 9 }), 500);
      rollCloud(c, pts, R, { roll: s.dur * 0.68, linger: s.dur * 1.1, onEdge: (tid, p) => { addStatus(tid, 'chilled'); gone(node('circle', { class: 'fs-frost__ring', cx: p[0], cy: p[1], r: 13 }), 500); }, rolled: () => can.remove(), done: frostAll });
    };
    requestAnimationFrame(fly);
  }
  // The hard freeze on one body as the second cloud's edge reaches it: the frost goes, the ice block closes, the held aim snaps.
  function freezeIn(tid, p, quiet) {
    host(tid)?.querySelector(':scope > .fs-st--chilled')?.remove();
    addStatus(tid, 'frozen');
    if (quiet || !p) return;
    host(tid)?.querySelector(':scope > .fs-st--frozen')?.classList.add('is-closing');
    for (const side of [-1, 1]) { const half = gone(node('line', { class: 'fs-aimsnap fs-aimsnap--ice', x1: p[0] + 8, y1: p[1] - 8, x2: p[0] + 20, y2: p[1] - 16 }), 620); half.style.setProperty('--dx', `${side * 3}px`); half.style.setProperty('--dy', `${side * -3}px`); }
  }
  function secondBurst(s, pts, c, R) {
    const said = () => float([c[0], c[1] - R * 0.72 - 6], `${word('stage.frozen')} · ${word('stage.brittle')}`, 'is-cold');
    if (deps.reduced() || s.dur <= 0) { for (const [tid] of pts) freezeIn(tid, null, true); said(); return; }
    const beat = s.dur * 0.16;
    setTimeout(() => {
      flash(c, 'sp-flash--ice');
      gone(node('circle', { class: 'fs-frost__ring is-wide', cx: c[0], cy: c[1], r: R * 0.9 }), 520);
      for (let k = 0; k < 8; k++) { const t = (Math.PI * 2 * k) / 8 + 0.2; gone(node('line', { class: 'fs-frost__burst', x1: c[0] + Math.cos(t) * 3, y1: c[1] + Math.sin(t) * 3, x2: c[0] + Math.cos(t) * 11, y2: c[1] + Math.sin(t) * 11 }), 360); }
      float([c[0], c[1] - 4], word('stage.grenadierPop'), 'is-cold');
      rollCloud(c, pts, R * 1.12, { roll: s.dur * 0.42, linger: s.dur * 0.9, strength: 1.6, peak: 1.15, onEdge: (tid, p) => freezeIn(tid, p, false), rolled: said });
    }, beat);
  }
  // The Frag Grenade's blast (2026-12-11; frag.js "Bounce, fireball", no fuse wait). The grenade is lobbed short of the group, skips twice
  // into its middle and goes off the moment it stops: a swelling fireball with a white-hot core, an orange ring, dark smoke rolling out (the
  // Frost Grenade's cloud in smoke), each body thrown back a step as the smoke reaches it. `again`: a Grenadier's second blast, a second
  // fireball in the smoke a little off the first. Reduced motion: nothing here; the blast lines' numbers and bars still show.
  function fragBlast(s) {
    const a = pos(s.from); const pts = s.targets.map((id) => [id, pos(id)]).filter(([, p]) => p);
    if (!pts.length) return;
    const c0 = centre(pts);
    const c = s.again ? [c0[0] + 5, c0[1] + 3] : c0;
    const R = Math.max(16, ...pts.map(([, p]) => Math.hypot(p[0] - c[0], p[1] - c[1]) + 11));
    if (!s.again) float(a ?? c, word('stage.fragGrenade'), 'is-blast');
    if (deps.reduced() || s.dur <= 0) return;
    const shove = (tid, p) => { const g = host(tid); if (!g) return; const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; put(g, [p[0] + ((p[0] - c[0]) / d) * 5, p[1] + ((p[1] - c[1]) / d) * 5], 90); setTimeout(() => put(g, p, 260), 160); };
    const boom = () => {
      const ball = node('circle', { class: 'fs-fireball', cx: c[0], cy: c[1], r: 3 }); const core = node('circle', { class: 'fs-fireball__core', cx: c[0], cy: c[1], r: 2 });
      fx.append(ball, core);
      const t0 = performance.now(); const len = 380; const big = R * (s.again ? 0.75 : 0.65);
      const grow = (now) => { const k = Math.min(1, (now - t0) / len); const e = 1 - Math.pow(1 - k, 3);
        ball.setAttribute('r', (3 + big * e).toFixed(1)); core.setAttribute('r', (2 + big * 0.5 * e).toFixed(1)); ball.style.opacity = (0.9 * (1 - k * 0.85)).toFixed(3); core.style.opacity = (1 - k).toFixed(3);
        if (k < 1) requestAnimationFrame(grow); else { ball.remove(); core.remove(); } };
      requestAnimationFrame(grow);
      gone(node('circle', { class: 'fs-blast__ring', cx: c[0], cy: c[1], r: R * 0.95 }), 460);
      flash(c, 'sp-flash--blast');
      rollCloud(c, pts, R * (s.again ? 1.05 : 0.95), { roll: s.dur * (s.again ? 0.5 : 0.35), linger: 1600, strength: 1.2, peak: s.again ? 1.1 : 0.95, cls: 'is-smoke', onEdge: shove });
    };
    if (s.again || !a) { boom(); return; }
    const short = [c[0] - (c[0] - a[0]) * 0.22, c[1] - (c[1] - a[1]) * 0.22 + 6];
    const hop = [short[0] + (c[0] - short[0]) * 0.6, short[1] + (c[1] - short[1]) * 0.6];
    const legs = [[a, short, 0.42, 0.3], [short, hop, 0.16, 0.18], [hop, c, 0.12, 0.12]]; // [from, to, share of dur, how high]
    const nade = node('g', { class: 'fs-frag' }); nade.append(node('ellipse', { rx: 1.8, ry: 1.4 }), node('rect', { x: -0.6, y: -2.4, width: 1.2, height: 1, class: 'fs-frag__cap' })); fx.append(nade);
    let leg = 0; let t0 = performance.now();
    const fly = (now) => {
      const [p0, p1, share, h] = legs[leg]; const len = s.dur * share; const k = Math.min(1, (now - t0) / len);
      const ctrl = [(p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * h];
      const p = onArc(p0, ctrl, p1, k); nade.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${((leg + k) * 220).toFixed(0)})`);
      if (k < 1) { requestAnimationFrame(fly); return; }
      if (++leg < legs.length) { t0 = now; requestAnimationFrame(fly); return; }
      nade.remove(); boom();
    };
    requestAnimationFrame(fly);
  }
  // A cloud of soft puffs rolling out from `c` over the targets (radius R; roll then linger, in ms), churned by its own turbulence filter;
  // `onEdge(id, at)` as its edge reaches each target, `rolled()` once fully out, `done()` once thinned away. `strength`/`peak` scale the churn and the density.
  function rollCloud(c, pts, R, { roll, linger, strength = 1, peak = 1, onEdge, rolled, done, cls = '' }) { // cls: 'is-smoke' for the Frag's dark smoke
    const id = `fs-cloud-${++cloudSeq}`;
    const defs = node('defs'); const f = node('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' });
    const turb = node('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.07 0.11', numOctaves: 3, seed: cloudSeq % 9, result: 'n' });
    const disp = node('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' });
    f.append(turb, disp, node('feGaussianBlur', { in: 'd', stdDeviation: 1.4 })); defs.append(f); fx.append(defs);
    const cloud = node('g', { class: `fs-cloud ${cls}`.trim(), filter: `url(#${id})` }); fx.append(cloud);
    const N = 22;
    const puffs = Array.from({ length: N }, (_, i) => {
      const heart = i < 5;
      const ang = (i / N) * Math.PI * 2 + (hash01(i, c[0], 'ca') - 0.5) * 0.5;
      const reach = heart ? R * (0.1 + 0.2 * hash01(i, 'cr')) : R * (0.5 + 0.5 * hash01(i, c[1], 'cr'));
      const r1 = heart ? R * (0.34 + 0.1 * hash01(i, 'cs')) : R * (0.2 + 0.16 * hash01(i, 'cs2'));
      const born = heart ? i * 0.03 : 0.1 + 0.45 * hash01(i, 'cb');
      const el = node('circle', { class: heart || reach < R * 0.6 ? 'fs-cloud__core' : 'fs-cloud__rim', cx: c[0], cy: c[1], r: 0.5 });
      el.style.opacity = 0; cloud.append(el);
      return { el, ang, reach, r1, born, peak: Math.min(0.9, (heart ? 0.62 : 0.45) * peak), drift: 2 + 4 * hash01(i, 'cd') };
    });
    const reached = new Set();
    const t0 = performance.now(); let out = false;
    const step = (now) => {
      const u = now - t0; const k0 = Math.min(1, u / roll); const wind = Math.max(0, (u - roll) / linger);
      disp.setAttribute('scale', ((2 + 3 * k0) * strength).toFixed(1));
      const sp = strength > 1 ? 0.6 : 1; // the second burst churns faster
      turb.setAttribute('baseFrequency', `${(0.07 + 0.015 * Math.sin(u / (260 * sp))).toFixed(4)} ${(0.11 + 0.02 * Math.cos(u / (310 * sp))).toFixed(4)}`);
      let edge = 0;
      for (const q of puffs) {
        const t = Math.max(0, Math.min(1, (k0 - q.born) / (1 - q.born))); const k = 1 - Math.pow(1 - t, 3);
        const x = c[0] + Math.cos(q.ang) * q.reach * k + wind * q.drift, y = c[1] + Math.sin(q.ang) * q.reach * k * 0.72 - wind * 1.5;
        const r = 0.5 + (q.r1 - 0.5) * k + wind * 2;
        q.el.setAttribute('cx', x.toFixed(1)); q.el.setAttribute('cy', y.toFixed(1)); q.el.setAttribute('r', r.toFixed(1));
        q.el.style.opacity = (q.peak * Math.min(1, t * 2.5) * (1 - wind)).toFixed(3);
        edge = Math.max(edge, q.reach * k + r * 0.6);
      }
      for (const [tid, p] of pts) if (!reached.has(tid) && (Math.hypot(p[0] - c[0], (p[1] - c[1]) / 0.72) <= edge || k0 >= 1)) { reached.add(tid); onEdge?.(tid, p); }
      if (k0 >= 1 && !out) { out = true; rolled?.(); }
      if (wind < 1) requestAnimationFrame(step); else { cloud.remove(); defs.remove(); done?.(); }
    };
    requestAnimationFrame(step);
  }

  // Ice shards off a point (2026-12-11, chill.js's shatter): small pale triangles thrown out and falling; with `toward`, four fly on to that point.
  function iceShards(at, n, toward) {
    for (let k = 0; k < n; k++) {
      const aimed = toward && k < 4;
      const a = aimed ? Math.atan2(toward[1] - at[1], toward[0] - at[0]) + (hash01(at[0], k, 'sa') - 0.5) * 0.3 : hash01(at[1], k, 'sb') * Math.PI * 2;
      const d = aimed ? Math.hypot(toward[0] - at[0], toward[1] - at[1]) : 9 + hash01(k, at[0], 'sd') * 10;
      const sh = node('path', { class: `fs-ice-shard${k % 2 ? ' is-pale' : ''}`, d: 'M0 -2L1.6 1.6L-1.6 1.2Z' });
      const wrap = node('g', { transform: `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})` }); wrap.append(sh); gone(wrap, aimed ? 520 : 700); // the wrap places it; the shard's own CSS transform flies it
      sh.style.setProperty('--dx', `${(Math.cos(a) * d).toFixed(1)}px`); sh.style.setProperty('--dy', `${(Math.sin(a) * d + (aimed ? 0 : 5)).toFixed(1)}px`);
      if (aimed) sh.classList.add('is-aimed');
    }
  }

  // A pin spent ("Straining at the line", 2026-12-07): the tether breaks in two at its middle and the arrow falls to lint.
  function pinSpent(id) {
    const p = pos(id);
    if (!p || deps.reduced()) return;
    const foot = [p[0] - 4.6, p[1] + 11], top = [p[0] + 2.5, p[1] + 6], mid = [(foot[0] + top[0]) / 2, (foot[1] + top[1]) / 2];
    for (const [a, side] of [[foot, -1], [top, 1]]) { const half = gone(node('line', { class: 'fs-pin__snap', x1: a[0], y1: a[1], x2: mid[0], y2: mid[1] }), 460); half.style.setProperty('--dx', `${side * 2}px`); half.style.setProperty('--dy', `${side * -1.4}px`); }
    lint([p[0] - 3.5, p[1] + 8], 7);
  }

  // The Counter: the shot that missed them has just gone by; they sidestep, dash to the shooter, the world holds a beat on the blow (the two of
  // them lit, the rest dimmed), COUNTER over it, then they go back to where they stood. All of it inside the step's `dur`; the blow lands at `hitAt`.
  function counterBlow(a, b, s) {
    const end = landing(b, s); const g = host(s.from); const hitAt = s.hitAt ?? s.dur;
    const land = () => { knuckles(end, true); float([end[0], end[1] - 8], word('stage.counter'), 'is-counter'); };
    if (!g || s.dur <= 0 || deps.reduced()) { setTimeout(land, Math.max(0, hitAt)); return; }
    const d = Math.hypot(end[0] - a[0], end[1] - a[1]) || 1; const side = [a[0] - ((end[1] - a[1]) / d) * 7, a[1] + ((end[0] - a[0]) / d) * 7];
    put(g, side, hitAt * 0.3);
    setTimeout(() => put(g, toward(end, side, 9), hitAt * 0.7), hitAt * 0.3);
    setTimeout(() => { spot([s.from, s.to]); land(); }, hitAt);
    setTimeout(() => { unspot(); home(s.from, Math.max(0, s.dur - hitAt) * 0.45); }, hitAt + (s.dur - hitAt) * 0.55);
  }
  // Ping: a quick thin bolt from the star.
  function bolt(a, b, s) {
    const end = landing(b, s);
    if (deps.reduced() || s.dur <= 0) { gone(node('line', { class: 'fs-bolt', x1: a[0], y1: a[1], x2: end[0], y2: end[1] }), 200); return; }
    // Lightning (owner, 2026-11-20): a jagged bolt that re-jags a few times as it holds, with a fork. Seeded, so a replay looks the same.
    const dx = end[0] - a[0]; const dy = end[1] - a[1]; const len = Math.hypot(dx, dy) || 1; const nx = -dy / len; const ny = dx / len;
    const jag = (f) => {
      const pts = [a];
      for (let i = 1; i < 8; i++) { const o = (hash01(a[0] + f, end[0], end[1] + i, 'zig') - 0.5) * 12; pts.push([a[0] + (dx * i) / 8 + nx * o, a[1] + (dy * i) / 8 + ny * o]); }
      pts.push(end);
      const f3 = pts[3]; const fork = [f3[0] + nx * 9 + (dx / len) * 8, f3[1] + ny * 9 + (dy / len) * 8];
      return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}M${f3[0].toFixed(1)} ${f3[1].toFixed(1)}L${fork[0].toFixed(1)} ${fork[1].toFixed(1)}`;
    };
    const path = gone(node('path', { class: 'fs-lightning', d: jag(0) }), Math.max(260, s.dur + 200));
    for (let f = 1; f <= 3; f++) setTimeout(() => path.setAttribute('d', jag(f)), f * 70);
    flash(a, 'fs-spark');
  }

  // The breaching charge goes off (owner, 2026-11-20): a hit on an exposed enemy ignored its plate. A flash, the plate's two halves fly apart, a word.
  function blast(b) {
    if (deps.reduced()) return;
    flash(b, 'sp-flash--breach'); gone(node('circle', { class: 'fs-pop fs-pop--breach', cx: b[0], cy: b[1], r: 8 }), 600);
    const halves = [['M-9 -4 A9.6 9.6 0 0 1 9 -4', '7px', '-13px', '40deg'], ['M-9 4 A9.6 9.6 0 0 0 9 4', '-7px', '13px', '-40deg']];
    for (const [d, dx, dy, rot] of halves) { const g = gone(node('g', { transform: `translate(${b[0]} ${b[1]})` }), 650); const sh = node('path', { class: 'fs-shard', d }); sh.style.setProperty('--dx', dx); sh.style.setProperty('--dy', dy); sh.style.setProperty('--rot', rot); g.append(sh); }
    float(b, word('stage.pierced'), 'is-hit');
  }
  // Overwatch (owner, 2026-11-20), off the map on the perch. Rifle: a lens glint, a thin red laser that holds a beat, then one fast tracer and a crack ring. Drone: a small drone flies out on a
  // dotted pilot link, hovers over the target, chatters three ticks of fire and flies home. The perch shows pips for the uses left. All of it runs inside the step's `dur`.
  function overwatch(a, b, s) {
    const end = landing(b, s); const k = s.dur / (s.kit === 'drone' ? MS.droneOw : MS.rifleOw) || 1; const T = (x) => x * k; // k: this pace's share of the Watch length
    const total = s.sniper ? 0 : s.of ?? 2; const left = s.uses ?? 0; // a sniper fires every round: no pips
    const mark = gone(node('g', { class: 'fs-perch', transform: `translate(${a[0]} ${a[1]})` }), s.dur + 600);
    mark.append(node('path', { d: 'M-7 5 L0 -5 L7 5Z', class: 'fs-perch__tower' }));
    const pips = Array.from({ length: total }, (_, i) => node('circle', { class: `fs-perch__pip${i < left + 1 ? ' is-on' : ''}`, cx: (i - (total - 1) / 2) * 7, cy: 11, r: 2.2 }));
    mark.append(...pips);
    setTimeout(() => pips[left]?.classList.remove('is-on'), s.hitAt);
    if (s.kit === 'drone') {
      const d = gone(node('g', { class: 'fs-drone' }), s.dur + 100); d.append(node('circle', { r: 3.6, class: 'fs-drone__body' }), node('path', { d: 'M-5 -5L5 5M5 -5L-5 5', class: 'fs-drone__rotor' }));
      const link = gone(node('line', { class: 'fs-drone__link', x1: a[0], y1: a[1], x2: a[0], y2: a[1] }), s.dur + 100);
      const hover = [b[0] - 14, b[1] - 20]; const t0 = performance.now();
      const at = (t) => (t < 0.28 ? lerp2(a, hover, 1 - Math.pow(1 - t / 0.28, 3)) : t < 0.62 ? hover : lerp2(hover, a, t > 0.95 ? 1 : (1 - Math.cos(((t - 0.62) / 0.33) * Math.PI)) / 2));
      const step = (now) => { if (!d.isConnected) return; const t = Math.min(1, Math.max(0, (now - t0) / s.dur)); const p = at(t); d.setAttribute('transform', `translate(${p[0]} ${p[1]})`); link.setAttribute('x2', p[0]); link.setAttribute('y2', p[1]); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      for (let i = 0; i < 3; i++) setTimeout(() => { gone(node('line', { class: 'fs-bolt', x1: hover[0], y1: hover[1], x2: end[0] + (i - 1) * 3, y2: end[1] }), 180); flash(end, 'fs-spark'); }, s.dur * (0.3 + i * 0.1));
      return;
    }
    if (points?.glass) throughGlass(a, end, s, b); // a job's floor: the shot comes through the glass from the next tower
    if (s.sniper) { sniperShot(a, end, s, T); return; }
    const glint = gone(node('g', { transform: `translate(${a[0]} ${a[1]})` }), T(560) + 100); glint.append(node('path', { class: 'fs-glint', d: 'M0 -7V7M-7 0H7' }));
    glint.firstChild.style.animationDuration = `${T(560)}ms`;
    setTimeout(() => { const l = gone(node('line', { class: 'fs-laser', x1: a[0], y1: a[1], x2: end[0], y2: end[1], pathLength: 100 }), T(1000)); l.style.animationDuration = `${T(420)}ms`; }, T(560));
    setTimeout(() => { gone(node('line', { class: 'fs-tracer is-burst', x1: a[0], y1: a[1], x2: end[0], y2: end[1] }), 220); gone(node('circle', { class: 'fs-crack', cx: end[0], cy: end[1], r: 4 }), 700); }, s.hitAt - 40);
  }
  // The sniper (owner's pick, 2026-12-09: the Ability Lab's "Scope marks the next target; headshot gets a beat", docs/mockups/ability-lab/abilities/
  // sniper.js): the scope settles on the target, holds, then one quick tracer and the crack. A strong hit is the headshot: the letterbox bars for the
  // shot and HEADSHOT over the target. No laser and no pips: the sniper fires every round.
  function sniperShot(a, end, s, T) {
    const sc = gone(node('g', { class: 'fs-scope', transform: `translate(${end[0]} ${end[1]})` }), s.hitAt + 260);
    const ring = node('circle', { class: 'fs-scope__ring', r: 14 }); const ticks = node('path', { class: 'fs-scope__ticks', d: 'M-20 0H-9M9 0H20M0 -20V-9M0 9V20' });
    sc.append(ring, ticks); ring.style.animationDuration = ticks.style.animationDuration = `${T(520)}ms`;
    const glint = gone(node('g', { transform: `translate(${a[0]} ${a[1]})` }), T(420) + 100); glint.append(node('path', { class: 'fs-glint', d: 'M0 -7V7M-7 0H7' }));
    glint.firstChild.style.animationDuration = `${T(420)}ms`;
    const head = s.strong && s.hit && !deps.reduced() && s.dur > 0;
    if (head) setTimeout(() => cinema(true), Math.max(0, s.hitAt - T(420)));
    setTimeout(() => { gone(node('line', { class: 'fs-tracer is-burst', x1: a[0], y1: a[1], x2: end[0], y2: end[1] }), 220); gone(node('circle', { class: 'fs-crack', cx: end[0], cy: end[1], r: 4 }), 700); if (s.strong && s.hit) float([end[0], end[1] - 14], word('stage.headshot'), 'is-headshot'); }, s.hitAt - 40);
    if (head) setTimeout(() => cinema(false), s.dur);
  }
  // A sniper through the glass (2026-12-20, the owner's pick "Picture only" of docs/mockups/2026-12-20-inside-after-lift/ part b): on a job's
  // floor the perch is a window in the next tower (core/towerfloor.js nextTower). As the shot lands, the pane cracks where the shot crossed it,
  // and the crack stays for the fight (its own layer, .fs-panes, cleared when the fight resets); while the scope settles, a round view of the target under the
  // crosshair sits in the map's corner. Picture only.
  function throughGlass(a, end, s, b = end) {
    const [p, q] = points.glass;
    const d = [end[0] - a[0], end[1] - a[1]]; const e = [q[0] - p[0], q[1] - p[1]];
    const den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) > 1e-6) {
      const t = ((p[0] - a[0]) * e[1] - (p[1] - a[1]) * e[0]) / den; const u = ((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]) / den;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) {
        const at = [a[0] + d[0] * t, a[1] + d[1] * t];
        setTimeout(() => {
          if (!svg.isConnected) return;
          const c = node('g', { class: 'fs-pane-crack', transform: `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})` });
          const spin = (Math.abs(at[0] * 7 + at[1] * 3) % 10) / 10; // the same crack for the same hole, a different one for the next
          for (let i = 0; i < 7; i++) { const g = (i / 7 + spin) * Math.PI * 2; const r = 4 + (i % 3) * 2.2; c.append(node('path', { d: `M0 0L${(Math.cos(g) * r).toFixed(1)} ${(Math.sin(g) * r).toFixed(1)}l${(Math.cos(g + 0.6) * 2).toFixed(1)} ${(Math.sin(g + 0.6) * 2).toFixed(1)}` })); }
          c.append(node('circle', { r: 2.6 }), node('circle', { class: 'fs-pane-crack__hole', r: 1 }));
          panes.append(c);
        }, Math.max(0, s.hitAt - 60));
      }
    }
    if (deps.reduced() || !(s.dur > 0) || typeof document === 'undefined') return;
    const mapEl = svg.parentElement; const box = svg.getBoundingClientRect();
    if (!mapEl || !(box.width > 0)) return;
    const size = Math.round(Math.min(box.width, box.height) * 0.34);
    const view = document.createElement('div'); view.className = 'fs-scopeview'; view.setAttribute('aria-hidden', 'true');
    view.style.width = view.style.height = `${size}px`;
    const copy = svg.cloneNode(true); copy.querySelector('.sp-darkwrap')?.remove(); copy.removeAttribute('class'); copy.classList.add('siteplan', 'is-fight', 'fs-scopeview__map'); copy.classList.toggle('siteplan--tilt', svg.classList.contains('siteplan--tilt')); copy.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;min-height:0;max-height:none;aspect-ratio:auto;margin:0';
    copy.setAttribute('viewBox', `${b[0] - 20} ${b[1] - 20} 40 40`); // on the target, not where a miss lands copy.removeAttribute('role'); copy.removeAttribute('aria-label');
    view.append(copy);
    view.insertAdjacentHTML('beforeend', '<svg class="fs-scopeview__reticle" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49"/><path d="M50 8V42M50 58V92M8 50H42M58 50H92"/><circle class="fs-scopeview__dot" cx="50" cy="50" r="2"/></svg>');
    mapEl.append(view);
    setTimeout(() => view.remove(), s.hitAt + 380);
  }
  // The perch under fire (2026-12-09, FIGHT.sniper). The perch is off the map's top edge: its tower, a red tracer up from the guard, then a spark
  // (MISSED), a red ring and the HP lost, or the sniper knocked off it (the tower tips and goes dark).
  // The perch is a point of the site's plan (data/sites.js points.perch); the camera turns to it for these beats.
  const perchAt = () => { const p = pos('perch'); return p ? [p[0], p[1] + (points?.glass || deps.perch ? 0 : 30)] : null; }; // at the next tower's window; on the roof or the crane of a tilted street (deps.perch); else just below the ledge, clear of the map's header chips
  function perchTower(a, ms) { const m = gone(node('g', { class: 'fs-perch fs-perch--sniper', transform: `translate(${a[0]} ${a[1]})` }), ms); m.append(node('circle', { class: 'fs-perch__sniper', r: 8 }), node('path', { d: 'M-11 11H11M5 11V14', class: 'fs-perch__rifle' })); return m; }
  function perchShot(a, p, s) {
    const m = perchTower(p, s.dur + 900);
    const aim = gone(node('line', { class: 'fs-perch__aim', x1: a[0], y1: a[1], x2: p[0], y2: p[1] }), s.dur * 0.4); // the guard's aim swings up first
    setTimeout(() => gone(node('line', { class: 'fs-tracer fs-tracer--perch', x1: a[0], y1: a[1], x2: p[0], y2: p[1] }), 320), s.dur * 0.4);
    setTimeout(() => {
      if (!s.hit) { flash(p, 'fs-spark'); float(p, word('stage.missed'), 'is-absorbed'); return; }
      gone(node('circle', { class: 'fs-crack fs-crack--perch', cx: p[0], cy: p[1], r: 4 }), 700);
      float(p, s.down ? word('stage.offPerch') : `−${s.amount}`, s.down ? 'is-hit' : 'is-num is-hit');
      if (s.down) m.classList.add('is-down');
    }, s.dur * 0.5);
  }
  function perchMove(a, s) {
    const to = [a[0] + (a[0] > 180 ? -40 : 40), a[1]]; const m = perchTower(a, s.dur + 300);
    for (let k = 0; k < 4; k++) gone(node('circle', { class: 'fs-dust', cx: a[0] + (k - 1.5) * 4, cy: a[1] + 4, r: 2 }), 600);
    gone(node('line', { class: 'fs-perch__path', x1: a[0], y1: a[1] + 8, x2: to[0], y2: to[1] + 8 }), s.dur + 300);
    const t0 = performance.now(); const step = (now) => { if (!m.isConnected) return; const t = Math.min(1, (now - t0) / s.dur); const q = lerp2(a, to, 1 - Math.pow(1 - t, 3)); m.setAttribute('transform', `translate(${q[0]} ${q[1]})`); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); float(a, word('stage.moving'), 'is-perch');
  }
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  // The van's clock ring (owner, 2026-11-20: "a bit more cyberpunk"): a segmented HUD ring round the van point, one segment a round until it leaves,
  // targeting brackets, a slow scan ring, a glitching label (T-3) and a square pip for each runner aboard. A hold adds segments; a van that goes with
  // someone outside says so in red. Opened by the van line, ticked by each round, gone when the van is (or the fight resets).
  let vanFx = null; // { g, at, total, leaves, boarded, segs, pips, label, ghostA, ghostB }
  const SEG_R = 21;
  const arcSeg = (i, n) => { const gap = 0.16; const a0 = -Math.PI / 2 + (i / n) * Math.PI * 2 + gap / 2; const a1 = -Math.PI / 2 + ((i + 1) / n) * Math.PI * 2 - gap / 2; return `M${(Math.cos(a0) * SEG_R).toFixed(2)} ${(Math.sin(a0) * SEG_R).toFixed(2)}A${SEG_R} ${SEG_R} 0 0 1 ${(Math.cos(a1) * SEG_R).toFixed(2)} ${(Math.sin(a1) * SEG_R).toFixed(2)}`; };
  function vanBuild(total) {
    const v = vanFx; v.segs.forEach((e) => e.remove()); v.segs = Array.from({ length: total }, (_, i) => { const e = node('path', { class: 'fs-van__seg', d: arcSeg(i, total) }); v.g.append(e); return e; });
    v.total = total;
  }
  function vanLabel(text, tone = '') {
    const v = vanFx; if (!v) return;
    for (const t of [v.label, v.ghostA, v.ghostB]) t.textContent = text;
    v.label.setAttribute('class', `fs-van__label ${tone}`);
    v.g.classList.remove('is-glitch'); void v.g.getBoundingClientRect(); v.g.classList.add('is-glitch');
  }
  function vanPaint(remaining) {
    const v = vanFx; if (!v) return;
    v.segs.forEach((e, i) => { const lit = i < remaining; e.classList.toggle('is-spent', !lit); e.classList.toggle('is-low', lit && remaining <= 1); });
  }
  function vanClose(now = false) {
    const v = vanFx; if (!v) return; vanFx = null;
    if (now || deps.reduced()) { v.g.remove(); return; }
    v.g.classList.add('is-leaving'); setTimeout(() => v.g.remove(), 1100);
  }
  function vanRun(s) {
    const at = pos('van') ?? points?.van; if (!at) return;
    if (s.mode === 'in') {
      vanClose(true);
      const g = node('g', { class: 'fs-van', transform: `translate(${at[0]} ${at[1]})` });
      g.append(node('circle', { class: 'fs-van__scan', r: 26 }), node('path', { class: 'fs-van__brackets', d: 'M-28 -22V-28H-22M22 -28H28V-22M28 22V28H22M-22 28H-28V22' }));
      const ghostA = node('text', { class: 'fs-van__ghost fs-van__ghost--a', x: 0, y: -33 }, ''); const ghostB = node('text', { class: 'fs-van__ghost fs-van__ghost--b', x: 0, y: -33 }, ''); const label = node('text', { class: 'fs-van__label', x: 0, y: -33 }, '');
      g.append(ghostA, ghostB, label);
      const nPips = Math.max(1, s.crew ?? 4); const pips = Array.from({ length: nPips }, (_, i) => { const e = node('rect', { class: 'fs-van__pip', x: (i - (nPips - 1) / 2) * 6 - 2, y: 31, width: 4, height: 4 }); g.append(e); return e; });
      fx.append(g);
      vanFx = { g, at, ride: (s.ride ?? 'van').toUpperCase(), total: 0, leaves: s.leaves ?? s.round + 4, boarded: 0, segs: [], pips, label, ghostA, ghostB };
      vanBuild(Math.max(1, vanFx.leaves - s.round)); vanPaint(vanFx.total);
      vanLabel(`${word('stage.van', { ride: vanFx.ride })} T\u2212${vanFx.total}`);
    } else if (vanFx && s.mode === 'held') {
      vanFx.leaves += s.rounds ?? 2; const remaining = Math.max(1, vanFx.leaves - (vanFx.round ?? s.round));
      vanFx.round = s.round; vanBuild(vanFx.leaves - s.round); vanPaint(vanFx.leaves - s.round);
      vanLabel(word('stage.vanHeld', { n: s.rounds ?? 2 }), 'is-held'); flash(at, 'sp-flash--van');
    } else if (vanFx && s.mode === 'cant') {
      vanLabel(`${word('stage.vanLeft')} ${s.outside ?? ''}`.trim(), 'is-bad'); vanFx.g.classList.add('is-bad');
    } else if (vanFx && s.mode === 'board') {
      const e = vanFx.pips[vanFx.boarded]; vanFx.boarded += 1; e?.classList.add('is-on');
    }
  }
  /** A new round while the van's ring is up: one segment burns off; the last says it is leaving. */
  function vanTick(round) {
    const v = vanFx; if (!v) return;
    const remaining = v.leaves - round;
    if (remaining < 0) { vanClose(); return; }
    vanPaint(remaining);
    vanLabel(remaining === 0 ? word('stage.vanLeaving') : `${word('stage.van', { ride: v.ride })} T\u2212${remaining}`, remaining <= 1 ? 'is-bad' : '');
  }
  /** The fight is over: the van has gone (or the crew has), so the ring says so and goes. */
  function vanEnd() {
    if (!vanFx) return;
    vanLabel(word('stage.vanGone'), vanFx.g.classList.contains('is-bad') ? 'is-bad' : 'is-held');
    setTimeout(() => vanClose(), deps.reduced() ? 0 : 1000);
  }
  // A cyberpunk tag over a runner (owner, 2026-11-21): a cut-corner plate with an accent bar, a bright figure and a small status word, that glitches in,
  // holds and fades. tone: good (green), warn (amber), bad (red).
  function tag(at, big, small, tone = 'good', lift = 0) {
    const len = Math.max(String(big).length * 4.4, String(small ?? '').length * 3.3); const w = Math.max(24, 12 + len); const h = small ? 15 : 10;
    const x = Math.max(2, Math.min(358 - w, at[0] - w / 2)); // kept inside the map's 360 (2026-12-17: a runner by the edge clipped its tag)
    const spot = gone(node('g', { transform: `translate(${x} ${at[1] - 24 - h - lift})` }), PACE_K.watch * MS.patchTag + 900); // the glitch animates the inner group, so the position survives
    const g = node('g', { class: `fs-tag fs-tag--${tone}` }); spot.append(g);
    g.append(node('path', { class: 'fs-tag__plate', d: `M0 0H${w - 4}L${w} 4V${h}H4L0 ${h - 4}Z` }), node('path', { class: 'fs-tag__bar', d: `M0 0V${h - 4}` }), node('path', { class: 'fs-tag__lead', d: `M${w / 2 - 2} ${h}L${w / 2} ${h + 3}L${w / 2 + 2} ${h}` }));
    g.append(node('text', { class: 'fs-tag__big', x: w / 2 + 1, y: small ? 6.6 : 7.4 }, String(big)));
    if (small) g.append(node('text', { class: 'fs-tag__small', x: w / 2 + 1, y: 12.4 }, small));
  }
  // Glass as cover (2026-12-21; frames 20-22 of docs/mockups/2026-12-20-inside-after-lift/ part c): the pane in front of whoever stands
  // at one is lit and tagged GLASS · HALF COVER; shot out, the pane is gone, its shards lie on the floor inside, and whoever still stands
  // there is tagged GLASS BROKEN · IN THE OPEN. Drawn from the fight's own panes (stage.panes) on the floor's glass lines; picture only.
  const paneKey = (at) => `${at[0]},${at[1]}`;
  const SPAN = 9; // half the length of the pane drawn, map units
  function paneLine(at) {
    let best = null;
    for (const l of svg.querySelectorAll('line.sp-glass')) {
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(l.getAttribute(k)));
      const len = Math.hypot(x2 - x1, y2 - y1); if (!len) continue;
      const u = [(x2 - x1) / len, (y2 - y1) / len];
      const t = Math.min(len, Math.max(0, (at[0] - x1) * u[0] + (at[1] - y1) * u[1]));
      const on = [x1 + u[0] * t, y1 + u[1] * t]; const d = Math.hypot(at[0] - on[0], at[1] - on[1]);
      if (d <= 14 && (!best || d < best.d)) best = { d, on, u };
    }
    if (!best) return null;
    const n = [at[0] - best.on[0], at[1] - best.on[1]]; const nl = Math.hypot(n[0], n[1]) || 1;
    return { on: best.on, u: best.u, in: [n[0] / nl, n[1] / nl] };
  }
  function glassDraw() {
    glassG.replaceChildren(); glassTags.replaceChildren();
    const upright = []; // on a tilted map the glass stands: ui/fightbodies.js lights the pane or cuts it out
    // The tags keep off each other and off the tokens (each a box about its token) where a short step up or down will do it.
    const boxes = [];
    const tokenBoxes = Object.values(drawn).filter((d) => d.at && !HIDDEN.has(d.stance)).map((d) => ({ x: d.at[0] - 8, y: d.at[1] - 8, w: 16, h: 16 }));
    const hits = (list, x, y, w, h) => list.some((q) => y < q.y + q.h && q.y < y + h && x < q.x + q.w && q.x < x + w);
    for (const { at } of paneList) {
      const broken = shot.has(paneKey(at));
      const held = Object.values(drawn).some((d) => same(d.at, at) && (d.stance === 'up' || d.stance === 'hunker'));
      if (!broken && !held) continue;
      const g = paneLine(at); if (!g) continue;
      upright.push({ on: g.on, u: g.u, broken, held });
      const end = (k) => [g.on[0] + g.u[0] * SPAN * k, g.on[1] + g.u[1] * SPAN * k];
      const [a, b] = [end(-1), end(1)];
      const seg = (cls) => node('line', { class: cls, x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
      if (!broken) glassG.append(seg('fs-glass__lit'));
      else {
        glassG.append(seg('fs-glass__gone'), seg('fs-glass__frame'));
        const seed = at[0] * 131 + at[1];
        for (let i = 0; i < 12; i++) {
          const t = (hash01(seed, 'shardT', i) * 2 - 1) * SPAN; const o = 1 + hash01(seed, 'shardO', i) * 9; const r = 0.7 + hash01(seed, 'shardR', i) * 1.3;
          const px = g.on[0] + g.u[0] * t + g.in[0] * o; const py = g.on[1] + g.u[1] * t + g.in[1] * o;
          glassG.append(node('polygon', { class: 'fs-glass__shard', points: `${px},${py - r} ${px + r},${py + r * 0.6} ${px - r * 0.7},${py + r * 0.4}` }));
        }
      }
      if (!held) continue;
      // Two short lines, on the far side of the glass from whoever stands at it, so it covers neither them nor the map's edge.
      const lines = word(broken ? 'stage.glassBroken' : 'stage.glass').split(' \u00b7 ');
      const w = Math.max(...lines.map((x) => x.length)) * 3.5 + 7; const h = 2 + lines.length * 6.4;
      const away = Math.abs(g.in[0]) > Math.abs(g.in[1]) ? w / 2 + 6 : h / 2 + 8;
      const x = Math.max(2, Math.min(358 - w, g.on[0] - g.in[0] * away - w / 2));
      let y = g.on[1] - g.in[1] * away - h / 2;
      const dir = g.in[1] > 0.5 ? -1 : g.in[1] < -0.5 ? 1 : -1; // further from the glass
      const clear = [0, 1, 2, 3].map((k) => y + dir * k * 6).find((v) => !hits(tokenBoxes, x, v, w, h) && !hits(boxes, x, v, w, h));
      if (clear != null) y = clear;
      else while (hits(boxes, x, y, w, h)) y += dir * (h + 1); // two panes side by side: the second sits past the first
      boxes.push({ x, y, w, h });
      const t = node('g', { class: `fs-glasstag${broken ? ' is-broken' : ''}`, transform: `translate(${x} ${y})` });
      t.append(node('rect', { width: w, height: h }), ...lines.map((line, i) => node('text', { x: w / 2, y: 6.4 + i * 6.4 }, line)));
      glassTags.append(t);
    }
    deps.bodies?.glass(upright, SPAN);
  }
  /** The panes as an event has them; `later`: lines still to play that shoot one out, drawn whole until then. */
  function glassSet(stage, later = []) {
    paneList = stage?.panes ?? [];
    shot.clear();
    const hold = new Set(later.filter((l) => (l.rule ?? l.kind) === 'glass' && l.at).map((l) => paneKey(l.at)));
    for (const p of paneList) if (p.broken && !hold.has(paneKey(p.at))) shot.add(paneKey(p.at));
    glassDraw();
  }
  const ensure = (id, u, seed) => (id.startsWith('e:') ? foes.get(id) ?? foeToken(id, u, seed) : deps.tok(id));

  /** Run one step (the script says what and where). */
  function run(s, cue, stage) {
    deps.bodies?.step(s);
    const u = s.id ? stage.units[s.id] : null;
    switch (s.do) {
      case 'place': case 'final': {
        const g = ensure(s.id, u, stage.seed);
        unrake(s.id, g); // a round's Suppress is over: the shooters stand up, the runner's open ring goes (Rake the line)
        if (s.do === 'place' || !same(drawn[s.id]?.at, s.at)) put(g, s.at, 0);
        if (s.id.startsWith('e:') === false) deps.pin(s.id, s.hidden ? null : s.at);
        const was = drawn[s.id]?.stance;
        drawn[s.id] = { at: s.at, stance: s.stance };
        setStance(s.id, s.stance, s.hidden);
        if ((s.stance === 'down' || s.stance === 'dead') && was !== 'down' && was !== 'dead' && s.do === 'final') body(s.at, s.id);
        if (s.do === 'place' && (s.stance === 'down' || s.stance === 'dead')) body(s.at, s.id);
        break;
      }
      case 'enter': {
        const g = ensure(s.id, u, stage.seed);
        put(g, s.fromAt, 0); setStance(s.id, 'up');
        void g?.getBoundingClientRect();
        onFoot(g, s.at, s.dur);
        if (!s.id.startsWith('e:')) deps.pin(s.id, s.at);
        drawn[s.id] = { at: s.at, stance: 'up' };
        break;
      }
      case 'move': {
        onFoot(host(s.id), s.at, s.dur);
        if (!s.id.startsWith('e:')) deps.pin(s.id, s.at);
        drawn[s.id] = { ...drawn[s.id], at: s.at };
        setStance(s.id, s.stance);
        break;
      }
      case 'stance': setStance(s.id, s.stance); break;
      case 'glass': glassDraw(); break;
      case 'shatterPane': {
        shot.add(paneKey(s.at)); glassDraw();
        if (s.dur > 0 && !deps.reduced()) flash(s.at, 'fs-spark');
        break;
      }
      case 'lean': {
        const a = pos(s.id); const b = pos(s.toward);
        if (!a || !b) break;
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const k = Math.min(5, d / 3);
        const g = host(s.id);
        put(g, [a[0] + ((b[0] - a[0]) / d) * k, a[1] + ((b[1] - a[1]) / d) * k], s.dur);
        const link = node('line', { class: `fs-link fs-link--${s.kind}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
        fx.append(link);
        setTimeout(() => { link.remove(); if (!domeOf.has(s.id) && !beside.has(s.id)) home(s.id); }, Math.max(500, s.dur * 3));
        break;
      }
      case 'fire': {
        const see = s.close || s.counter || s.look === 'slash' ? pos : shown; // a blow moves the token itself, so it goes by the rules' spots
        const b = see(s.to), on = s.thin || (s.star && s.from !== s.star); // on: it goes on from a body it hit, not from a gun
        const a = (b && see === shown && !on && s.dur > 0 && deps.bodies?.muzzle(s.from, b)) || see(s.from);
        if (!a || !b) break;
        let near = false; // drawn as the small people's: its own strike in place of the flash
        if (s.from === 'perch' && s.dur > 0 && !deps.reduced()) overwatch(a, b, s);
        else if (s.look === 'ricochet') (deps.bodies ? ricochetNear : ricochet)(a, b, s);
        else if (s.look === 'slash') slash(a, b, s);
        else if (s.look === 'ping') bolt(a, b, s);
        else if (s.look === 'through' && s.arrow) throughShot(a, b, s); // the arrow's own picture; from any other weapon, its usual shot (2026-12-11)
        else if (s.beam) beamShot(a, b, s); // the Liner (2026-12-10), Ricochet from one included
        else if (s.slowmo && s.dur > 0 && !deps.reduced()) slowShot(a, b, s);
        else if (s.counter) counterBlow(a, b, s);
        else if (s.close && s.blow?.look === 'rods') flurry(a, b, s);
        else if (s.close) lunge(a, b, s);
        else if (s.arrow) arrowShot(a, b, s);
        else if (!(near = shotNear(a, b, s))) tracer(a, b, s);
        setTimeout(() => {
          const g = host(s.to);
          if (s.shield) { flash(b, 'sp-flash--shield'); const dm = domeOf.get(s.to); if (dm) { dm.classList.remove('is-flare'); void dm.getBoundingClientRect(); dm.classList.add('is-flare'); } } // the shield takes the shot: the dome flares
          // Armour crack (2026-11-15): the plate breaks first (a flash, a Cracked float, the arc splits), then, if the shot got through, the pip goes and the token is struck.
          if (s.cracked) {
            crack(g); flash(b, 'sp-flash--crack'); float(b, word('stage.cracked'), 'is-cracked');
            if (s.hit || s.fell) setTimeout(() => { struck(g); flash(b, 'sp-flash--hit'); }, deps.reduced() ? 0 : 280);
          } else if (s.hit) { struck(g); if (!s.arrow && !near) flash(b, 'sp-flash--hit'); if (s.pierced) blast(b); } // an arrow's hit is a quiet thunk, no flash
          else if (s.absorbed) { flash(b, 'sp-flash--zap'); float(b, word('stage.absorbed'), 'is-absorbed'); }
          else if (!near) flash([b[0] + s.wide[0] * 22, b[1] + s.wide[1] * 22], 'sp-flash--miss');
          // The bar drains as the hit lands (2026-11-19): to the HP the line says is left, or to nothing on a fall.
          const late = s.cracked && !deps.reduced() ? 280 : 0;
          if (s.fell) setTimeout(() => pips(s.to, 0, null), late); else if (s.hit && s.left != null) setTimeout(() => pips(s.to, s.left, null), late);
          // The damage as a number (2026-11-18), on the killing hit too (2026-11-19), bigger and amber with a "!" on a critical hit.
          if ((s.hit || s.fell) && s.amount) setTimeout(() => damageNumber(b, s.amount, s.strong), late);
          deps.onAct?.(s.from, { to: s.to, hit: !!s.hit, fell: !!s.fell, amount: s.amount, crit: !!s.strong, absorbed: !!s.absorbed, shield: !!s.shield });
          if (s.fell) { const foe = s.to.startsWith('e:'); setTimeout(() => { if (foe) knockout(b); setStance(s.to, s.dead ? 'dead' : 'down'); }, late); drawn[s.to] = { ...drawn[s.to], stance: s.dead ? 'dead' : 'down' }; body(b, s.to); setTimeout(() => float(b, word(foe ? 'stage.out' : 'stage.down'), foe ? 'is-down is-ko' : 'is-down'), late + 220); }
          else if (s.hit && !s.amount) setTimeout(() => float(b, word('stage.hit'), 'is-hit'), late);
        }, s.hitAt ?? s.dur);
        break;
      }
      case 'fallIn': {
        // The round holds its breath: a death brings the bars and the dimmed world, death's door only the dimming.
        if (!s.dur || deps.reduced()) break;
        if (s.kind === 'dead') cinema(true);
        spot([s.id, ...(s.by ? [s.by] : [])]);
        svg.classList.add('fs-falling');
        break;
      }
      case 'fallHold': {
        const at = pos(s.id);
        if (s.kind === 'dead') { host(s.id)?.classList.add('fs-dying'); deps.caption?.(word('stage.killedBar', { who: String(s.who).toUpperCase() }), 'killed'); }
        else if (at) tag(at, word('stage.deathsDoor'), String(s.who).toUpperCase(), 'bad');
        break;
      }
      case 'pin': pinOn(s.to, s.short, s.dur); break;
      case 'knock': { const p = pos(s.to); addStatus(s.to, 'knocked'); if (p) { flash(p, 'sp-flash--crack'); tag(p, word('stage.knocked'), word('stage.coverDown'), 'good'); } break; }
      case 'rush': { // Adrenaline Rush: two heartbeats, a ring on each, then READY
        const a = pos(s.id);
        if (!a) break;
        if (deps.reduced() || s.dur <= 0) { float(a, word('stage.ready'), 'is-ready'); break; }
        for (let k = 0; k < 2; k++) setTimeout(() => { const c = gone(node('circle', { class: `fs-rush ${k ? 'is-second' : ''}`, cx: a[0], cy: a[1], r: 10 }), 600); c.style.animationDuration = `${Math.round(s.dur * 0.5)}ms`; }, k * s.dur * 0.32);
        setTimeout(() => float(a, word('stage.ready'), 'is-ready'), s.dur * 0.6);
        break;
      }
      case 'shockwave': { // Chain Reaction: a white-hot flash, the map jolts, a ring and a heat band tear out, grit flies, the group is knocked back
        const a = pos(s.from);
        if (!a || deps.reduced() || s.dur <= 0) break;
        gone(node('circle', { class: 'fs-shockcore', cx: a[0], cy: a[1], r: 6 }), 400);
        for (const cls of ['fs-shockring', 'fs-shockring is-haze', 'fs-shockring is-trail']) { const c = gone(node('circle', { class: cls, cx: a[0], cy: a[1], r: 8 }), s.dur); c.style.animationDuration = `${Math.round(s.dur * 0.55)}ms`; }
        for (let k = 0; k < 14; k++) { const h = hash01(a[0], a[1], k, 'grit'); const ang = (Math.PI * 2 * k) / 14 + h; const len = 26 + h * 26; const g = gone(node('rect', { class: 'fs-grit', x: a[0], y: a[1], width: 2 + (k % 2), height: 2 }), 600); g.style.setProperty('--dx', `${(Math.cos(ang) * len).toFixed(1)}px`); g.style.setProperty('--dy', `${(Math.sin(ang) * len + 10).toFixed(1)}px`); }
        svg.classList.add('fs-jolt'); setTimeout(() => svg.classList.remove('fs-jolt'), 320);
        for (const id of s.targets ?? []) {
          const b = pos(id); const g = host(id); if (!b || !g) continue;
          const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
          setTimeout(() => { put(g, [b[0] + (dx / n) * 7, b[1] + (dy / n) * 7], 120); setTimeout(() => put(g, drawn[id]?.at ?? b, 260), 160); }, Math.min(s.dur * 0.45, n * 3));
        }
        break;
      }
      case 'chainHit': { // a body Chain Reaction's burst reached: a plate's clang, its number and HP, or its fall
        const b = pos(s.to);
        if (!b) break;
        if (s.left != null || s.max) tickLoss(s.to, s.left ?? 0, s.leftExact ? null : s.max);
        if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); statuses(s.to, []); float(b, word('stage.out'), 'is-down is-ko'); break; }
        flash(b, s.crack ? 'sp-flash--crack' : 'sp-flash--hit');
        if (s.amount) float(b, `−${s.amount}`, 'is-hit is-num');
        break;
      }
      case 'melt': { // Corrosive Rounds: the armour turns acid-green and runs off the body in drops
        const b = pos(s.to);
        if (!b || deps.reduced() || s.dur <= 0) break;
        for (const d of ['M-8.6 -3A9.2 9.2 0 0 1 8.6 -3', 'M-8.6 3A9.2 9.2 0 0 0 8.6 3']) { const arc = gone(node('path', { class: 'fs-melt', d, transform: `translate(${b[0]} ${b[1]})` }), s.dur); arc.style.animationDuration = `${s.dur}ms`; }
        for (let k = 0; k < 4; k++) { const dr = gone(node('ellipse', { class: 'fs-drip-acid', cx: b[0] - 6 + k * 4, cy: b[1] + 7, rx: 1.1, ry: 1.7 }), s.dur + 200); dr.style.animationDelay = `${Math.round(k * s.dur * 0.08)}ms`; dr.style.animationDuration = `${Math.round(s.dur * 0.7)}ms`; }
        break;
      }
      case 'shroud': { // Cash In: layered blue puffs lift off the body and widen as they thin; a plume for each status paid on
        const b = pos(s.to);
        if (!b || deps.reduced() || s.dur <= 0) break;
        for (let q = 0; q < s.n * 7; q++) {
          const plume = q % s.n, h = hash01(b[0], b[1] + q, q, 'shroud');
          const pf = gone(node('circle', { class: `fs-shroud ${q % 3 ? '' : 'is-deep'}`, cx: b[0] + (plume - (s.n - 1) / 2) * 6, cy: b[1] + 3, r: 3.2 + h * 2.5 }), s.dur + 200);
          pf.style.setProperty('--dx', `${(h - 0.5) * 9}px`); pf.style.setProperty('--dy', `${-(18 + s.n * 3 + h * 8)}px`); pf.style.animationDuration = `${s.dur}ms`; pf.style.animationDelay = `${Math.round((q / (s.n * 7)) * s.dur * 0.35)}ms`;
        }
        break;
      }
      case 'helpDoor': {
        if (!s.dur || deps.reduced() || !s.at) break;
        cinema(true);
        const at = s.at; const pts = Object.values(drawn).map((d) => d.at).filter(Boolean);
        const c = pts.length ? [pts.reduce((n, p) => n + p[0], 0) / pts.length, pts.reduce((n, p) => n + p[1], 0) / pts.length] : [at[0] + 40, at[1]];
        const dx = c[0] - at[0], dy = c[1] - at[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, far = L * 1.15;
        const q = (a, k) => `${(at[0] + ux * a + px * k).toFixed(1)},${(at[1] + uy * a + py * k).toFixed(1)}`;
        gone(node('polygon', { class: 'fs-doorlight', points: `${q(0, -5)} ${q(far, -far * 0.32)} ${q(far, far * 0.32)} ${q(0, 5)}` }), 2000);
        gone(node('circle', { class: 'fs-doorflash', cx: at[0], cy: at[1], r: 22 }), 400);
        break;
      }
      case 'helpAim': if (s.dur && !deps.reduced()) cinema(true); break;
      case 'helpShot': {
        const b = pos(s.to);
        if (!b) break;
        tracer(s.from, b, { hit: true, dur: 140, wide: [0, 0] });
        setTimeout(() => {
          const g = host(s.to);
          struck(g); flash(b, 'sp-flash--hit');
          if (s.amount) damageNumber(b, s.amount, true);
          if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); pips(s.to, 0, null); setTimeout(() => float(b, word('stage.out'), 'is-down is-ko'), 220); }
        }, deps.reduced() ? 0 : 140);
        break;
      }
      case 'falter': for (const id of s.ids ?? []) { const g = host(id); if (g) { g.classList.add('fs-falter'); setTimeout(() => g.classList.remove('fs-falter'), 950); } } break;
      case 'helpDone': setTimeout(() => cinema(false), 900); break;
      case 'fallEnd': cinema(false); unspot(); svg.classList.remove('fs-falling'); break;
      case 'flank': { const b = pos(s.id); flash(b, 'sp-flash--miss'); float(b, word('stage.flanked'), 'is-hit'); break; }
      case 'heal': { const b = pos(s.id); if (b) { const c = node('circle', { class: `sp-ring ${s.ok ? 'sp-ring--ok' : 'sp-ring--bad'}`, cx: b[0], cy: b[1], r: 9 }); fx.append(c); setTimeout(() => c.remove(), Math.max(400, s.dur)); } break; }
      case 'aura': {
        // The medic's aura (2026-11-17): a green glow grows round the medic and flashes, an orb crosses to the patient, and where it lands the ring bursts, the HP healed floats (+10) and the segment fills.
        const m = shown(s.id); const t = shown(s.to);
        if (!t) break;
        const land = () => { deps.onAct?.(s.id, { to: s.to, heal: s.amount ?? 0 }); flash(t, 'sp-flash--heal'); float(t, s.amount ? `+${s.amount}` : '+', s.amount ? 'is-heal is-num' : 'is-heal'); if (s.left != null) { pips(s.to, s.left, s.leftExact ? null : s.max); const bar = host(s.to)?.querySelector(':scope > .fs-hpbar'); if (bar) { bar.classList.add('is-gain'); setTimeout(() => bar.classList.remove('is-gain'), 800); } } };
        if (!m || deps.reduced() || s.dur <= 0) { land(); break; }
        const dur = Math.max(700, s.dur);
        const glow = gone(node('circle', { class: 'fs-aura', cx: m[0], cy: m[1], r: 9 }), dur * 0.62);
        glow.style.animationDuration = `${dur * 0.6}ms`;
        const glow2 = gone(node('circle', { class: 'fs-aura fs-aura--late', cx: m[0], cy: m[1], r: 9 }), dur * 0.7); // a second ring a beat behind: the glow pulses
        glow2.style.animationDuration = `${dur * 0.6}ms`; glow2.style.animationDelay = `${dur * 0.1}ms`;
        if (s.to === s.id) { setTimeout(() => { gone(node('circle', { class: 'sp-ring sp-ring--ok', cx: t[0], cy: t[1], r: 9 }), 760); land(); }, dur * 0.55); break; } // healing themself: nothing crosses
        // A healing pulse (owner, 2026-11-20): a green ring spreads from the medic to the patient, who gets the ring and plus signs rising.
        setTimeout(() => { const w = gone(node('circle', { class: 'fs-groupwave', cx: m[0], cy: m[1], r: Math.hypot(t[0] - m[0], t[1] - m[1]) + 8 }), dur * 0.55); w.style.animationDuration = `${dur * 0.5}ms`; }, dur * 0.4);
        setTimeout(() => { gone(node('circle', { class: 'sp-ring sp-ring--ok', cx: t[0], cy: t[1], r: 9 }), 760); land(); for (let k = 0; k < 3; k++) setTimeout(() => float([t[0] + (k - 1) * 7, t[1] + (k % 2) * 4], '+', 'is-heal'), k * 90); }, dur * 0.8);
        break;
      }
      case 'ping': {
        const b = pos(s.id);
        if (b) { const c = node('circle', { class: `fs-ping ${s.ok ? 'is-ok' : 'is-fail'}`, cx: b[0], cy: b[1], r: 6 }); fx.append(c); setTimeout(() => c.remove(), Math.max(400, s.dur)); }
        if (!b || deps.reduced()) break;
        if (!s.ok) { float(b, word('stage.jamFail'), 'is-jamfail'); break; } // a failed jam: the ring flickers and dies, no signal goes out
        // A jam that takes: a broken signal arc from the tech to each caller, static where it lands.
        for (const id of s.targets ?? []) {
          const t = pos(id); if (!t) continue;
          gone(node('path', { class: 'fs-jamarc', d: arcPath(b, t, 0.12).d }), 760);
          setTimeout(() => { gone(node('circle', { class: 'fs-static', cx: t[0], cy: t[1], r: 8 }), 700); flash(t, 'sp-flash--zap'); float(t, word('stage.jammed'), 'is-jam'); }, s.dur * 0.45);
        }
        break;
      }
      case 'spread': {
        // The Contagion jumps (2026-11-17): the infection leaves the body that fell and arcs to the next host, whose ring flares as it lands.
        const a = pos(s.from); const t = pos(s.to);
        if (!a || !t) break;
        const land = () => { infect(s.to, true); const ring = host(s.to)?.querySelector(':scope > .fs-infect'); if (ring) { ring.classList.remove('is-flare'); void ring.getBoundingClientRect(); ring.classList.add('is-flare'); } if (!deps.reduced()) { flash(t, 'sp-flash--spread'); gone(node('circle', { class: 'sp-ring sp-ring--spread', cx: t[0], cy: t[1], r: 9 }), 760); } };
        infect(s.from, false);
        if (deps.reduced() || s.dur <= 0) { land(); break; }
        const dur = Math.max(700, s.dur);
        // Spores (owner, 2026-11-20): the body bursts into a cloud that drifts over to the new host, each on its own arc.
        for (let k = 0; k < 6; k++) setTimeout(() => { const sp = gone(node('circle', { class: 'fs-spore', cx: a[0], cy: a[1], r: 1.2 }), 720); sp.style.setProperty('--dx', `${(k - 2.5) * 4}px`); sp.style.setProperty('--dy', `${-4 - k * 2}px`); }, k * 40);
        for (let k = 0; k < 9; k++) {
          const h = hash01(a[0], t[0], t[1] + k, 'spore'); const tj = [t[0] + (hash01(a[1], t[0], k, 'sx') - 0.5) * 16, t[1] + (hash01(a[0], t[1], k, 'sy') - 0.5) * 16];
          const { c } = arcPath(a, tj, (h - 0.5) * 0.9);
          const sp = gone(node('circle', { class: 'fs-hopper', r: 1.3 + h * 1.3, cx: 0, cy: 0 }), dur * 0.9);
          const path = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => onArc(a, c, tj, u));
          if (sp.animate) sp.animate(path.map((p) => ({ transform: `translate(${p[0]}px, ${p[1]}px)` })), { duration: dur * (0.4 + h * 0.15), delay: dur * (0.08 + k * 0.03), easing: 'ease-in-out', fill: 'both' });
          else put(sp, tj, 0);
        }
        setTimeout(land, dur * 0.7);
        break;
      }
      case 'frostCloud': frostCloud(s); break;
      case 'fragBlast': fragBlast(s); break;
      case 'jumpStart': {
        const a = pos(s.from), b = pos(s.to);
        if (!a || !b) break;
        const up = () => {
          setStance(s.to, 'up'); drawn[s.to] = { ...drawn[s.to], stance: 'up' };
          let near = null; for (const e of ground.querySelectorAll('.fs-body')) if (Math.abs(+e.getAttribute('cx') - b[0]) < 2 && Math.abs(+e.getAttribute('cy') - b[1] - 2) < 2) near = e;
          near?.remove(); // the fallen mark goes with them
          if (s.hp != null) pips(s.to, s.hp, null);
          float(b, s.heal ? `+${s.heal}` : word('stage.jumpStart'), s.heal ? 'is-num is-heal' : 'is-jolt');
          setTimeout(() => float([b[0], b[1] - 7], word('stage.jumpStart'), 'is-jolt'), deps.reduced() ? 0 : 260);
        };
        if (deps.reduced() || s.dur <= 0) { up(); break; }
        gone(node('circle', { class: 'fs-jolt__ring is-small', cx: a[0], cy: a[1], r: 9 }), 300);
        const arcEl = node('polyline', { class: 'fs-jolt__arc' }); const core = node('polyline', { class: 'fs-jolt__core' }); fx.append(arcEl, core);
        let flick = 0;
        const zig = () => { const n = 7; flick += 1; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; const pts = [];
          for (let i = 0; i <= n; i++) { const t = i / n; const j = i === 0 || i === n ? 0 : (hash01(i, flick, a[0], 'jz') - 0.5) * 6; pts.push(`${(a[0] + (b[0] - a[0]) * t + nx * j).toFixed(1)},${(a[1] + (b[1] - a[1]) * t + ny * j).toFixed(1)}`); }
          arcEl.setAttribute('points', pts.join(' ')); core.setAttribute('points', pts.join(' ')); };
        zig(); const iv = setInterval(zig, 60);
        setTimeout(() => {
          clearInterval(iv); arcEl.remove(); core.remove();
          gone(node('circle', { class: 'fs-jolt__ring', cx: b[0], cy: b[1], r: 14 }), 340);
          for (let k = 0; k < 8; k++) { const t = (Math.PI * 2 * k) / 8 + 0.3; gone(node('line', { class: 'fs-frost__burst fs-jolt__spark', x1: b[0] + Math.cos(t) * 5, y1: b[1] + Math.sin(t) * 5, x2: b[0] + Math.cos(t) * 11, y2: b[1] + Math.sin(t) * 11 }), 300); }
          struck(host(s.to));
          setTimeout(up, s.dur * 0.18);
        }, s.dur * 0.4);
        break;
      }
      case 'blastHit': {
        // One body's share of a Frag's blast (2026-12-11): the plate cracks, or the number comes off it and the bar drops; a body it drops goes down.
        const b = pos(s.to);
        if (!b) break;
        const g = host(s.to);
        if (s.cracked) { crack(g); flash(b, 'sp-flash--crack'); float(b, word('stage.cracked'), 'is-cracked'); }
        else { struck(g); damageNumber(b, s.amount, false); }
        if (s.left != null || s.max) tickLoss(s.to, s.left ?? 0, s.leftExact ? null : s.max);
        if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); statuses(s.to, []); float(b, word('stage.out'), 'is-down is-ko'); }
        break;
      }
      case 'cryo': {
        // Ice Rounds (2026-12-11; chill.js, the owner's pick). See the step's note in the builder.
        const b = pos(s.to);
        if (!b) break;
        const quiet = deps.reduced() || s.dur <= 0;
        if (s.key === 'chillCloud') {
          addStatus(s.to, 'chilled'); // drawn by the cloud already; this only makes sure
        } else if (s.key === 'chill') {
          addStatus(s.to, 'chilled');
          if (!quiet) { gone(node('circle', { class: 'fs-frost__ring', cx: b[0], cy: b[1], r: 16 }), 500); for (let k = 0; k < 6; k++) { const a = (Math.PI * 2 * k) / 6; gone(node('line', { class: 'fs-frost__burst', x1: b[0] + Math.cos(a) * 6, y1: b[1] + Math.sin(a) * 6, x2: b[0] + Math.cos(a) * 13, y2: b[1] + Math.sin(a) * 13 }), 360); } }
          float(b, word('stage.chilled'), 'is-cold');
        } else if (s.key === 'chillHeld') {
          addStatus(s.to, 'chilled');
          float(b, word('stage.late'), 'is-cold');
        } else if (s.key === 'neverFired') {
          host(s.to)?.querySelector(':scope > .fs-st--chilled > .fs-frost__aim')?.remove();
          if (!quiet) iceShards([b[0] + 13, b[1] - 11], 6, null);
          float([b[0], b[1] - 6], word('stage.neverFired'), 'is-cold');
        } else if (s.key === 'freeze') {
          host(s.to)?.querySelector(':scope > .fs-st--chilled')?.remove();
          addStatus(s.to, 'frozen');
          if (!quiet) { const ice = host(s.to)?.querySelector(':scope > .fs-st--frozen'); ice?.classList.add('is-closing'); for (const side of [-1, 1]) { const half = gone(node('line', { class: 'fs-aimsnap fs-aimsnap--ice', x1: b[0] + 8, y1: b[1] - 8, x2: b[0] + 20, y2: b[1] - 16 }), 620); half.style.setProperty('--dx', `${side * 3}px`); half.style.setProperty('--dy', `${side * -3}px`); } }
          float(b, word('stage.frozen'), 'is-cold');
          setTimeout(() => float([b[0], b[1] + 20], word('stage.brittle'), 'is-cold'), quiet ? 0 : s.dur * 0.5);
        } else if (s.key === 'freezeCloud') {
          host(s.to)?.querySelector(':scope > .fs-st--chilled')?.remove(); addStatus(s.to, 'frozen'); // drawn by the second cloud already; this only makes sure
        } else if (s.key === 'frozenRound') {
          addStatus(s.to, 'frozen');
          float(b, word('stage.frozen'), 'is-cold');
        }
        break;
      }
      case 'shatter': {
        // The block bursts: shards everywhere and a pale ring; on a kill, four of them go on toward the next body (the shard step that follows).
        const b = pos(s.to);
        if (!b) break;
        host(s.to)?.querySelector(':scope > .fs-st--frozen')?.remove();
        if (!(deps.reduced() || s.dur <= 0)) { iceShards(b, 14, s.toward ? pos(s.toward) : null); gone(node('circle', { class: 'fs-frost__ring is-wide', cx: b[0], cy: b[1], r: 22 }), 520); flash(b, 'sp-flash--ice'); }
        float([b[0], b[1] - 6], word('stage.shatter'), 'is-cold');
        break;
      }
      case 'shard': {
        // A shard thrown on by a shatter that killed: it lands past the plate, its own number in frost.
        const b = pos(s.to);
        if (!b) break;
        const apply = () => {
          if (s.left != null || s.max) tickLoss(s.to, s.left ?? 0, s.leftExact ? null : s.max);
          if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); statuses(s.to, []); float(b, word('stage.out'), 'is-down is-ko'); }
          else float(b, `\u2744 \u2212${s.amount}`, 'is-cold is-num');
        };
        if (deps.reduced() || s.dur <= 0) { apply(); break; }
        setTimeout(() => { apply(); flash(b, 'sp-flash--ice'); }, s.dur * 0.5);
        break;
      }
      case 'shock': {
        // Surge Rounds (owner's pick, 2026-12-06, as Short Circuit; docs/mockups/ability-lab/abilities/shortcircuit.js "Crackle and flicker"): small arcs crawl
        // over the machine and it flickers, then the shock's own number floats in electric blue under the hit's. About 0.4 s.
        const b = pos(s.to);
        if (!b) break;
        const apply = () => {
          if (s.left != null || s.max) tickLoss(s.to, s.left ?? 0, s.leftExact ? null : s.max);
          if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); statuses(s.to, []); float(b, word('stage.out'), 'is-down is-ko'); }
        };
        if (deps.reduced() || s.dur <= 0) { apply(); break; }
        const arc = (k) => { // a jagged arc a third of the way round the token, the same every replay
          const a0 = (k / 4) * Math.PI * 2 + 0.6; const pts = [];
          for (let j = 0; j <= 5; j++) { const a = a0 + 1.4 * (j / 5); const rr = 11 + (j === 0 || j === 5 ? 0 : (j + k) % 2 ? 2.5 : -2.5); pts.push(`${(b[0] + Math.cos(a) * rr).toFixed(1)},${(b[1] + Math.sin(a) * rr).toFixed(1)}`); }
          return pts.join(' ');
        };
        for (let k = 0; k < 4; k++) setTimeout(() => gone(node('polyline', { class: 'fs-arc', points: arc(k) }), 260), k * 50);
        const h = host(s.to); h?.classList.add('fs-flicker'); setTimeout(() => h?.classList.remove('fs-flicker'), s.dur * 0.8);
        setTimeout(() => { apply(); flash(b, 'sp-flash--zap'); if (!s.fell) float(b, `\u26a1 \u2212${s.amount}`, 'is-shock is-num'); }, s.dur * 0.55);
        break;
      }
      case 'tick': {
        // The infection ticks (2026-11-17): green drops run off the host and the pip it loses flashes; a host that falls to it pops in a ring.
        const b = pos(s.to);
        if (!b) break;
        const apply = () => {
          if (s.left != null || s.max) tickLoss(s.to, s.left ?? 0, s.leftExact ? null : s.max, s.burn);
          if (s.fell) { knockout(b); setStance(s.to, 'down'); drawn[s.to] = { ...drawn[s.to], stance: 'down' }; body(b, s.to); infect(s.to, false); statuses(s.to, []); float(b, word('stage.out'), 'is-down is-ko'); }
        };
        if (deps.reduced() || s.dur <= 0) { apply(); break; }
        if (s.burn) for (let k = 0; k < 8; k++) setTimeout(() => { const e = gone(node('circle', { class: 'fs-ember fs-ember--burst', cx: b[0] - 6 + k * 1.7, cy: b[1] + 3, r: 1.6 }), 800); e.style.setProperty('--dx', `${(k - 3.5) * 1.6}px`); }, k * 70);
        else for (let k = 0; k < 3; k++) setTimeout(() => gone(node('circle', { class: s.burn ? 'fs-drip fs-drip--ember' : 'fs-drip', cx: b[0] - 3 + k * 3, cy: b[1] - 4 + (k % 2), r: 1.3 }), 700), k * 90);
        const ring = host(s.to)?.querySelector(s.burn ? ':scope > .fs-st--burning' : ':scope > .fs-infect');
        if (ring) { ring.classList.remove('is-flare'); void ring.getBoundingClientRect(); ring.classList.add('is-flare'); }
        setTimeout(() => {
          apply();
          flash(b, 'sp-flash--tick');
          if (s.fell) { gone(node('circle', { class: 'fs-pop', cx: b[0], cy: b[1], r: 8 }), 600); struck(host(s.to)); }
          else float(b, s.amount ? `\u2212${s.amount}` : '\u2212', s.amount ? 'is-tick is-num' : 'is-tick');
        }, s.dur * 0.45);
        break;
      }
      case 'dome': {
        // The shield (2026-11-17), as a plate (owner, 2026-11-20): the protector steps in front of who is covered, toward the enemy line,
        // and a bright plate holds in front of them over the exchange; it flares when the shot lands and they step back at domeEnd.
        const a = pos(s.id); const t = pos(s.to);
        if (!a || !t || s.dur <= 0 || deps.reduced()) break;
        domeOf.get(s.id)?.remove();
        const hostiles = Object.entries(drawn).filter(([id, d]) => id.startsWith('e:') && !HIDDEN.has(d.stance)).map(([, d]) => d.at);
        const cx = hostiles.length ? hostiles.reduce((n, p) => n + p[0], 0) / hostiles.length : t[0] + 1; const cy = hostiles.length ? hostiles.reduce((n, p) => n + p[1], 0) / hostiles.length : t[1];
        const front = toward(t, [cx, cy], 1); const ux = front[0] - t[0]; const uy = front[1] - t[1];
        const deg = (Math.atan2(uy, ux) * 180) / Math.PI;
        if (s.id !== s.to) onFoot(host(s.id), [t[0] + ux * 9, t[1] + uy * 9], s.dur);
        const g = node('g', { class: 'fs-dome', transform: `translate(${t[0] + ux * 19} ${t[1] + uy * 19}) rotate(${deg})` });
        g.append(node('path', { class: 'fs-dome__plate', d: 'M0 -11 Q8 0 0 11' }));
        g._back = s.id; g._to = s.to;
        fx.append(g); domeOf.set(s.id, g);
        break;
      }
      case 'domeEnd': {
        for (const g of domeOf.values()) { g.classList.add('is-end'); setTimeout(() => g.remove(), 340); const id = g._back; if (!id) continue;
          // At Fast the next round is a moment away, and most often they cover the same one again: they wait there instead of running home and back.
          if (deps.pace() !== 'fast' || g._to === id || !drawn[g._to] || drawn[id]?.stance !== 'up') { home(id, 300); continue; }
          clearTimeout(beside.get(id)?.timer);
          beside.set(id, { to: g._to, on: drawn[g._to].at, timer: setTimeout(() => { if (beside.delete(id)) home(id, 300); }, STAY * rate) });
        }
        domeOf.clear();
        break;
      }
      case 'van': vanRun(s); break;
      case 'alarm': {
        // The way out (2026-11-17): the alarm is up. Red rings pulse out of the door the arrivals use, the map's edge flashes, a caption says so.
        const at = s.at;
        if (!at) break;
        deps.caption?.(word('stage.alarm'), 'alarm');
        if (deps.reduced() || s.dur <= 0) break;
        deps.frame([...Object.values(drawn).filter((d) => !HIDDEN.has(d.stance)).map((d) => d.at), at]); // the door in shot, so the rings are seen
        // The siren and the surge (owner, 2026-11-20): the rings keep coming and the map's edge pulses like a siren for the whole step; the door says how many are coming.
        for (let k = 0; k < 5; k++) setTimeout(() => gone(node('circle', { class: 'fs-alarm-ring', cx: at[0], cy: at[1], r: 6 }), 950), k * 300);
        gone(node('circle', { class: 'fs-alarm-core', cx: at[0], cy: at[1], r: 3 }), 1900);
        if (s.count) setTimeout(() => float([at[0] - 22, at[1] + 14], word('stage.arriving', { n: s.count }), 'is-hit'), 500);
        mapBox?.classList.add('fs-alarm'); setTimeout(() => mapBox?.classList.remove('fs-alarm'), 1900);
        break;
      }
      case 'patch': {
        // The medic's hands on the way out, as triage tags (owner, 2026-11-21): the aura's glow round the medic, a data link to each runner reached with
        // packets running down it, and a tag on each: what they got and whether they are STABLE or STILL HURT.
        const m = pos(s.id);
        const tags = () => (s.targets ?? []).forEach((id, k) => { const t = pos(id); if (!t) return; const hurt = (s.share?.[id] ?? 1) < 0.6; setTimeout(() => { flash(t, 'sp-flash--heal'); const n = s.amounts?.[id] ?? s.amount; tag(t, n ? `+${n}` : '+', word(hurt ? 'stage.patchHurt' : 'stage.patchStable'), hurt ? 'warn' : 'good', (k % 3) * 14); }, deps.reduced() || s.dur <= 0 ? 0 : s.dur * 0.3 + k * 130); });
        if (!m || deps.reduced() || s.dur <= 0) { tags(); break; }
        const dur = Math.max(900, s.dur);
        const glow = gone(node('circle', { class: 'fs-aura', cx: m[0], cy: m[1], r: 9 }), dur * 0.42); glow.style.animationDuration = `${dur * 0.4}ms`;
        (s.targets ?? []).forEach((id, k) => { const t = pos(id); if (!t) return; setTimeout(() => { const l = gone(node('path', { class: 'fs-tether', d: `M${m[0]} ${m[1]}L${t[0]} ${t[1]}`, pathLength: 100 }), dur * 0.7); l.style.animationDuration = `${dur * 0.18}ms, 0.5s`; }, dur * 0.12 + k * 90); });
        tags();
        break;
      }
      case 'tag': { const t = pos(s.to); if (t) tag(t, s.big, s.small, s.tone); break; }
      case 'rake': rake(s); break;
      case 'coneBlast': coneBlast(s); break;
      case 'perchMove': { const a = perchAt(); if (a && !deps.reduced() && s.dur > 0) perchMove(a, s); else if (a) float(a, word('stage.moving'), 'is-perch'); break; }
      case 'perchShot': { const a = pos(s.from), p = perchAt(); if (a && p) perchShot(a, p, s); break; }
      case 'fall': { const b = pos(s.id); if (s.id.startsWith('e:')) knockout(b); setStance(s.id, s.dead ? 'dead' : 'down'); if (drawn[s.id]) drawn[s.id] = { ...drawn[s.id], stance: s.dead ? 'dead' : 'down' }; if (b) body(b, s.id); break; }
      case 'leave': { const g = host(s.id); const from = pos(s.id); if (s.id.startsWith('e:') && from && !deps.reduced() && s.dur > 0) for (let k = 0; k < 5; k++) setTimeout(() => gone(node('circle', { class: 'fs-dust', cx: from[0] + (s.at[0] - from[0]) * (k / 5), cy: from[1] + (s.at[1] - from[1]) * (k / 5) + 5, r: 2.2 }), 500), (s.dur * k) / 6); // the fled kick up dust on the run
        onFoot(g, s.at, s.dur); setTimeout(() => setStance(s.id, s.stance, true), s.dur); if (!s.id.startsWith('e:')) deps.pin(s.id, null); drawn[s.id] = { at: s.at, stance: s.stance }; break; }
      case 'special': {
        // Letterbox bars and slow motion while the move plays (not at Resolve or with reduced motion: there it cuts).
        const b = pos(s.id);
        if (b) gone(node('circle', { class: 'fs-special', cx: b[0], cy: b[1], r: 8 }), Math.max(600, s.dur));
        if (s.dur > 0 && !deps.reduced()) { cinema(true); spot([s.id, ...(s.targets ?? [])]); }
        ricoClear(); route = s.targets ?? [];
        deps.caption?.(word(s.key, s.slots), 'special');
        break;
      }
      case 'wave': {
        const b = pos(s.id);
        if (!b) break;
        const reach = Math.max(14, ...(s.targets ?? []).map((t) => pos(t)).filter(Boolean).map((t) => Math.hypot(t[0] - b[0], t[1] - b[1]) + 8));
        const c = gone(node('circle', { class: 'fs-wave', cx: b[0], cy: b[1], r: reach }), Math.max(300, s.dur + 120));
        c.style.animationDuration = `${Math.max(1, s.dur)}ms`;
        break;
      }
      case 'specialEnd': cinema(false); unspot(); if (s.look === 'ricochet') ricoEnd(s.hold ?? 900); else ricoClear(); home(s.id); break;
      case 'uncalled': deps.onUnits?.(cue); marks(stage); deps.banner?.({ id: s.id, title: word('uncalled.title'), text: uncalledSay(s.slots, stage.seed), hold: s.hold }); break;
      case 'caption': {
        // A clutch finish gets the showcase's weight: the big gold plate on whoever did it, and a bigger caption (tier 'clutch').
        const clutch = isClutch(s.key);
        deps.caption?.(word(s.key, s.slots), clutch ? 'clutch' : s.tier);
        const at = clutch ? pos(s.focus?.[0]) : null;
        if (at) tag(at, 'CLUTCH', `${String(s.slots?.who ?? '').toUpperCase()} · ${s.key === 'director.clutchBurn' ? 'FIRE' : 'HACK'}`, 'warn', 4);
        break;
      }
      case 'say': deps.say?.({ when: clockText(s.round, s.clock), tier: s.tier, text: s.key ? `${word(s.key, s.slots)} ${s.texts.join(' ')}` : s.texts.join(' ') }); break;
      case 'camera': if (!deps.reduced() && deps.pace() !== 'resolve') look(s.focus, { close: !!s.close, bars: !!s.bars }); break;
      default: break;
    }
  }

  /** Health as the event has it (pips), after the round. */
  function health(cue) {
    // The exact HP where the cue has it (2026-11-19); a report saved before has only the whole hpUnits, which draw the same share.
    for (const r of cue.runners ?? []) pips(r.id, Math.max(0, r.hpExact ?? r.hp), r.maxExact ?? r.max);
    for (const g of cue.guards ?? []) { pips(enemyId(g.n), Math.max(0, g.hpExact ?? g.hp), g.maxExact ?? g.max); plate(enemyId(g.n), g.plate ?? 0); infect(enemyId(g.n), !!g.infected && !g.out); statuses(enemyId(g.n), g.out ? [] : g.st ?? []); }
  }

  return {
    /** Play an event's cue (start, round, retreat, end). Resolves when the round's picture is done. */
    async play(cue) {
      if (preview()?.special && cue.phase === 'round') cue = forceSpecial(cue, preview().special);
      if (preview()?.effect && cue.phase === 'round') cue = forceEffect(cue, preview().effect);
      const me = ++playing;
      cue = { ...cue, stage: holdFallen(drawn, cue.stage) }; // bodies stay where they fell
      const stage = cue.stage;
      points = stage;
      deps.bodies?.cue(stage);
      svg.classList.add('is-fight', 'is-staged');
      const pace = deps.pace();
      if (cue.phase === 'start') {
        this.reset(true);
        points = stage;
        svg.classList.add('is-fight', 'is-staged');
        for (const [id, u] of Object.entries(stage.units)) { const at = u.side === 'crew' ? deps.at(id) : null; if (at) drawn[id] = { at, stance: 'up' }; }
      }
      stopAmbient();
      clearDomes(); unspot(); ricoClear();
      if (cue.phase === 'round' && vanFx) vanTick(cue.round ?? stage.round);
      if ((cue.phase === 'end' || cue.phase === 'retreat') && vanFx) vanEnd();
      if (cue.phase === 'start') { clock = 0; deps.say?.(null); }
      const held = takeBeside();
      const script = stageScript(drawn, cue, { pace, reduced: deps.reduced(), spent, spentWatch, clock, small: !!deps.bodies, held });
      // A runner nobody sent for isn't shown (cover mark, card) before their banner: the strip and the marks are drawn again as it comes up.
      const late = script.steps.find((s) => s.do === 'uncalled')?.id;
      const before = late ? { ...stage, units: Object.fromEntries(Object.entries(stage.units).filter(([id]) => id !== late)) } : stage;
      deps.onUnits?.(late ? { ...cue, stage: before } : cue);
      const k = Math.max(0.2, deps.speed?.() ?? 1); rate = k; // the watch's speed (watch.js): 2 is half as fast, 0.25 four times as fast
      spent = script.spent;
      spentWatch = script.spentWatch;
      clock = script.clock;
      deps.frame(barred([...Object.values(drawn).filter((d) => !HIDDEN.has(d.stance)).map((d) => d.at), ...Object.values(script.final).filter((f) => !f.hidden).map((f) => f.at)]));
      marks(before);
      glassSet(stage, cue.lines ?? []);
      // A round starts with a switch; the fight's end with its sting (won or held: the win; anything else: the pull out).
      if (cue.phase === 'round') deps.sound?.('tick');
      if (cue.phase === 'end' || cue.phase === 'retreat') deps.sound?.(cue.phase === 'end' && WON.has(cue.how) ? 'win' : 'lose');
      const t0 = performance.now();
      for (const s of script.steps) {
        const wait = s.t * k - (performance.now() - t0);
        if (wait > 4) await sleep(wait);
        if (me !== playing) return;
        run(ON_FOOT.has(s.do) && s.dur ? { ...s, dur: s.dur * k } : s, cue, stage); // a run keeps to the watch's speed, so nobody is still on the way as the shots start
        if (deps.sound) for (const x of stepSounds(s, stage.units)) deps.sound(x.id, { delay: x.at, pan: x.pan, theirs: !!x.theirs }); // ui/sound.js (2026-12-11)
      }
      const rest = script.end * k - (performance.now() - t0);
      if (rest > 4) await sleep(rest);
      if (me !== playing) return;
      health(cue);
      glassSet(stage);
      look(null);
      if (cue.phase !== 'end' && cue.phase !== 'retreat') startAmbient();
    },
    /** The fight as it stands, drawn at once (a page that opens mid-fight). */
    snap(cue) {
      playing += 1;
      drawn = {};
      this.reset(false);
      points = cue.stage;
      deps.bodies?.cue(cue.stage);
      svg.classList.add('is-fight', 'is-staged');
      const script = stageScript({}, { ...cue, phase: 'start' }, { pace: 'resolve' });
      for (const s of script.steps) run(s, cue, cue.stage);
      deps.onUnits?.(cue);
      marks(cue.stage);
      glassSet(cue.stage);
      health(cue);
      deps.frame(Object.values(script.final).filter((f) => !f.hidden).map((f) => f.at));
      startAmbient();
    },
    /** The fight is over: the enemies, the bodies and the barriers go; the crew's pins are let go. */
    reset(full = true) {
      playing += 1;
      stopAmbient();
      clearDomes(true); takeBeside(); unspot(); ricoClear(); vanClose(true);
      for (const g of foes.values()) g.remove();
      foes.clear();
      ground.replaceChildren();
      panes.replaceChildren();
      deps.bodies?.marks(); deps.bodies?.glass([], SPAN);
      glassG.replaceChildren(); glassTags.replaceChildren(); paneList = []; shot.clear();
      cinema(false);
      for (const id of Object.keys(drawn)) if (!id.startsWith('e:')) { deps.pin(id, null); setStance(id, null); deps.tok(id)?.querySelector(':scope > .fs-hpbar')?.remove(); }
      drawn = {};
      if (full) { spent = 0; spentWatch = 0; svg.classList.remove('is-staged'); }
    },
    /** What is drawn now (tests and the camera). */
    get drawn() { return drawn; },
  };
}
