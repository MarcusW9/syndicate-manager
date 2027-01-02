// A runner's level (2027-01-01, save v165; drafts/PROPOSAL-ranks-levels-power.md section 2, step 3: counting only; since 2027-01-02 a
// pro becomes a veteran at level 10, core/development.js noteVeterans). Pure logic; numbers and
// words in data/runnerLevel.js. `op.xp` is every bit of work they have done, for life; the level is read from it and changes nothing else yet.
// Not the same thing as core/levelup.js, whose "level-up" is the moment to learn a skill (on screen: "New skill").

import { WORK_XP, LEVEL_COST, START_LEVEL, VETERAN_TEXT } from '../data/runnerLevel.js';

const costOf = (level) => Math.min(LEVEL_COST.most, LEVEL_COST.first + (level - 1) * LEVEL_COST.step);

/** The experience it takes to reach a level from nothing. */
export function xpFor(level) {
  let xp = 0;
  for (let n = 1; n < level; n++) xp += costOf(n);
  return xp;
}

/** What someone has when we first count: the jobs they have done with us, and at least what their tier says. */
export const startXp = (op) => Math.max((op.jobsWithCrew ?? 0) * WORK_XP.job, xpFor(START_LEVEL[op.tier] ?? 1));

/** { level, share (0 to 1 of the way to the next), jobs (main jobs left to it, at least 1) } */
export function levelRead(op) {
  let left = Math.max(0, op.xp ?? startXp(op)); let level = 1;
  while (left >= costOf(level)) { left -= costOf(level); level += 1; }
  return { level, share: left / costOf(level), jobs: Math.ceil((costOf(level) - left) / WORK_XP.job) };
}
export const levelOf = (op) => levelRead(op).level;
/** The same for a screen: null for hired help, who have no level. */
export const ownLevel = (op) => (!op || op.freelance ? null : levelRead(op));

/** Count some work. Mutates op; returns { from, to } when it took them up a level, else null. Hired help counts nothing. */
export function addWork(op, xp) {
  if (op.freelance) return null;
  const from = levelOf(op);
  op.xp = (op.xp ?? startXp(op)) + xp;
  const to = levelOf(op);
  return to > from ? { from, to } : null;
}

/** Work away from a main job, where the report says who grew: a new level goes in `into` as a rise (core/development.js risesText). Mutates. */
export function addWorkAway(op, xp, into) {
  const up = addWork(op, xp);
  if (!up) return;
  const had = into.find((r) => r.opId === op.id && r.stat === 'level');
  if (had) had.to = up.to;
  else into.push({ opId: op.id, handle: op.handle, stat: 'level', from: up.from, to: up.to });
}

/** The one message an old save gets when its pros past level 10 become veterans (save/save.js, v167): { subject, body }. */
export function oldVeterans(names) {
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]; const one = names.length === 1, T = VETERAN_TEXT;
  const say = (t) => t.replace('{names}', list);
  return { subject: say(one ? T.oldSubjectOne : T.oldSubject), body: say(one ? T.oldBodyOne : T.oldBody) };
}
