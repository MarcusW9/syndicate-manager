// The board's reads off the main thread (2026-11-14): a module worker that runs core/squad.js (pure, so it runs here as it
// does on the page) for the Jobs board (jobRead) and the plan screen's other approaches (leanPicks). Its fight caches are its
// own. The page sends a state once (`state`), then asks for reads on it by its number. ui/boardwork.js is the page's side.
import { jobRead, leanPicks, planRead, planTries } from '../core/squad.js';
import { wayOutRead } from '../core/mission.js';
import { freelancerAsCrew } from '../core/freelance.js';
import { kitsFor } from '../core/gear.js';
import { APPROACHES } from '../core/crew.js';
import { journalFightOdds, freshFightOdds } from '../core/fight.js';
import { journalBattleOdds, freshBattleOdds } from '../core/battle.js';

// The fight odds this worker plays go back with each answer, so the page's own reads find them (2026-12-09: opening a plan
// replayed on the page the practice fights the worker had just played for the board's read).
journalFightOdds();
journalBattleOdds();
const odds = () => ({ fight: freshFightOdds(), battle: freshBattleOdds() });

/**
 * The plan screen's own reads of Joss's picks (ui/plan.js renderPlan: the risk bar, and the briefing's "With this crew" line, one
 * per approach), played here to the end so their odds go back with the answer. The search behind the picks stops most fights
 * once their answer is clear, and only finished odds are kept, so without this the page played them again when the plan opened.
 * The arguments are built as the plan builds them (ui/board.js planLeaders and planKit), so the odds are the ones it looks up.
 */
function finishPlan(state, job, picks, approaches) {
  const by = (id) => state.crew.find((o) => o.id === id) ?? null;
  const crew = picks.crew.map(by).filter(Boolean);
  const ow = by(picks.overwatch);
  const kits = ow ? kitsFor(ow) : [];
  const kit = kits.includes(picks.kit) ? picks.kit : kits[0] ?? null;
  const plan = { crew, overwatch: ow, kit: picks.kit ?? null, wheels: by(picks.wheels), leader: crew.find((o) => o.id === picks.leader) ?? null,
    chair: picks.chair && ow && kit === 'deck' ? ow : null };
  for (const approach of approaches) planRead(state, job, { ...plan, approach });
}

let current = { seq: -1, state: null };

/** The plan's "what to try" (core/squad.js planTries) for a plan given by ids, as ui/plan.js renderPlan builds it. */
function tries(state, job, plan, free) {
  const people = [...state.crew, ...(state.freelancers ?? []).map(freelancerAsCrew)];
  const by = (id) => state.crew.find((o) => o.id === id) ?? null;
  const crew = plan.crew.map((id) => people.find((o) => o.id === id)).filter(Boolean);
  return planTries(state, job, { crew, approach: plan.approach, overwatch: by(plan.overwatch), kit: plan.kit, wheels: by(plan.wheels) }, free.map(by).filter(Boolean));
}

self.onmessage = ({ data }) => {
  if (data.type === 'state') { current = { seq: data.seq, state: data.state }; return; }
  const { id, seq, jobId, kind, approach } = data;
  if (seq !== current.seq) { self.postMessage({ id, ok: false, stale: true }); return; } // a newer state came in: this ask is moot
  try {
    if (kind === 'backup') { self.postMessage({ id, ok: true, result: wayOutRead(current.state), odds: odds() }); return; } // the way-out call (ui/backupread.js)
    const job = current.state.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error(`no job ${jobId}`);
    if (kind === 'tries') { self.postMessage({ id, ok: true, result: tries(current.state, job, data.plan, data.free), odds: odds() }); return; }
    const result = kind === 'lean' ? leanPicks(current.state, job, approach) : jobRead(current.state, job);
    const picks = kind === 'lean' ? result : result?.picks;
    if (picks?.crew.length) finishPlan(current.state, job, picks, kind === 'lean' ? [approach] : Object.keys(APPROACHES));
    self.postMessage({ id, ok: true, result, odds: odds() });
  } catch (e) {
    self.postMessage({ id, ok: false, error: String(e?.message ?? e), odds: odds() });
  }
};
