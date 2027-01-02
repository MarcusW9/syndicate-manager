// On screen this is a "New skill" since 2027-01-01: a runner's LEVEL is another thing, core/runnerLevel.js.
// Level-ups (save v83, 2026-11-20; drafts/PROPOSAL-runner-shaping.md step 4; DESIGN.md 2026-11-20). They replace Joss's offers for
// moves, payloads and specialisations: a runner levels up when a skill is ready for them (core/abilities.js skillMenu: stat gates
// met, place open, a specialisation's jobs on overwatch done) and they have the jobs behind them (data/builds.js LEVEL_UP). The
// player then picks any ready skill on their page; the pick waits as long as they like. Since save v123 (2026-12-12) moves, payloads
// and passives share five slots (data/builds.js ABILITY_SLOTS, at most one payload) and the specialisation sits outside them, all
// never replaced: at most six level-ups in a career. Pure logic.
//
// op.pickAt   their jobsWithCrew at their last pick (null before the first)
// op.levelUp  { day } while a level-up is waiting for the player's pick, else null
import { LEVEL_UP } from '../data/builds.js';
import { MOVES, PAYLOADS, PASSIVES, buildMoves } from '../data/builds.js';
import { SPECIALISATIONS } from '../data/specialisations.js';
import { skillMenu } from './abilities.js';
import { isFreelancer } from './freelance.js';

const SOURCES = { move: MOVES, payload: PAYLOADS, passive: PASSIVES, spec: SPECIALISATIONS };

/** The skills a runner could learn now: the Ready rows of their skills list. */
export const readySkills = (op) => skillMenu(op).items.filter((i) => i.state === 'ready');

/** Jobs with the crew they still need before they can level up again (0 when the jobs are there). */
export function jobsToLevelUp(op) {
  const jobs = op?.jobsWithCrew ?? 0;
  const at = op?.pickAt == null ? LEVEL_UP.firstAtJobs : op.pickAt + LEVEL_UP.everyJobs;
  return Math.max(0, at - jobs);
}

/** Is a level-up due: one of ours, the jobs behind them, and a skill ready? */
export const levelUpDue = (op) => !isFreelancer(op) && jobsToLevelUp(op) === 0 && readySkills(op).length > 0;

/** Is a level-up waiting for the player's pick (announced, and something still ready to take)? */
export const levelUpOpen = (op) => Boolean(op?.levelUp) && !isFreelancer(op) && readySkills(op).length > 0;

/**
 * Announce a level-up for anyone newly due one: sets op.levelUp and posts one message. Mutates state; returns the people announced.
 * Called after each job (finish) and each day (side tasks grow stats too).
 */
export function checkLevelUps(state) {
  const announced = [];
  for (const op of state.crew) {
    if (op.levelUp || !levelUpDue(op)) continue;
    op.levelUp = { day: state.day };
    const ready = readySkills(op);
    state.inbox.unshift({
      id: `levelup-${op.id}-${state.day}`, type: 'crew', kind: 'levelup', day: state.day,
      subject: `${op.handle} can learn a new skill`,
      body: `${op.handle} is ready to learn something new: ${ready.map((i) => i.name).join(', ')}. Pick one on their page, under Skills. Once learned, it is theirs for good.`,
      payload: { opId: op.id },
      blocking: false, read: false,
    });
    announced.push(op);
  }
  return announced;
}

/**
 * The player's pick: learn a ready skill, any time it is Ready (2026-12-12; was only at an open level-up, which is now just the announcement). Returns new state (unchanged if the pick isn't allowed).
 * slot 'move' | 'payload' | 'passive' | 'spec'.
 */
export function learnSkill(state, opId, slot, id) {
  const op = state.crew.find((o) => o.id === opId);
  if (!op || isFreelancer(op) || !readySkills(op).some((i) => i.slot === slot && i.id === id)) return state; // any time it is Ready (2026-12-12); the level-up is only the nudge
  const def = SOURCES[slot][id];
  const next = { ...op, history: [...(op.history ?? []), `Day ${state.day}: learned ${def.name}`], pickAt: op.jobsWithCrew ?? 0, levelUp: null };
  if (slot === 'spec') next.spec = { id, day: state.day };
  else {
    const b = op.build ?? {};
    next.build = { moves: [...buildMoves(b)], payload: b.payload ?? null, passives: [...(b.passives ?? [])] };
    if (slot === 'move') next.build.moves.push(id); else if (slot === 'passive') next.build.passives.push(id); else next.build.payload = id; // a slot of the five (readySkills checked the room)
  }
  const inbox = state.inbox.map((m) => (m.kind === 'levelup' && m.payload?.opId === opId && !m.resolved ? { ...m, resolved: true, read: true, payload: { ...m.payload, learned: def.name } } : m));
  return { ...state, crew: state.crew.map((o) => (o.id === opId ? next : o)), inbox };
}
