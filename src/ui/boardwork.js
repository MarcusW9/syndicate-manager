// The page's side of the board worker (ui/boardWorker.js, 2026-11-14): asks for reads off the main thread and hands each
// answer back once. Where there are no workers (Node, the tests, an old webview) or the worker fails, `canWork()` is false
// and callers read synchronously, as before.
import { addFightOdds } from '../core/fight.js';
import { addBattleOdds } from '../core/battle.js';

let worker = null;
let broken = typeof Worker !== 'function' || typeof window === 'undefined';
let seq = 0;
let sent = null; // the state the worker holds
let latest = null; // the state of the newest ask: an ask on any older state is moot
let nextId = 0;
const waiting = new Map(); // id -> { done, fail }, the asks out with the worker
// The asks not sent yet, most urgent first (2026-12-09). The worker reads one ask at a time and can't be interrupted, so asks
// are held here and sent one at a time: an ask the player is waiting on (a plan opening, "Joss's picks") jumps the board's
// background reads instead of waiting behind a dozen of them.
const queue = [];
let inFlight = 0;
/** How urgent an ask is: the player is waiting on it; a plan on screen will want it soon; the board's background reads. */
export const NOW = 2;
export const SOON = 1;
export const LATER = 0;

function start() {
  if (worker || broken) return worker;
  try {
    worker = new Worker(new URL('./boardWorker.js', import.meta.url), { type: 'module' });
  } catch {
    broken = true;
    return null;
  }
  worker.onmessage = ({ data }) => {
    const w = waiting.get(data.id);
    // The fight odds it played on the way, for the page's own reads (core/fight.js journalFightOdds), whoever asked.
    if (data.odds) { addFightOdds(data.odds.fight); addBattleOdds(data.odds.battle); }
    if (!w) return;
    waiting.delete(data.id);
    inFlight = Math.max(0, inFlight - 1);
    if (data.ok) w.done(data.result); else w.fail(data);
    pump();
  };
  worker.onerror = (e) => { // the worker can't run here (a module worker on an old webview, a load error): read on the page from now on
    e.preventDefault?.();
    broken = true;
    worker = null;
    const all = [...waiting.values(), ...queue.splice(0)];
    waiting.clear();
    inFlight = 0;
    for (const w of all) w.fail({ broken: true });
  };
  return worker;
}

/** Send the most urgent held ask, if the worker is free. An ask whose state is no longer the newest is moot. */
function pump() {
  while (worker && inFlight === 0 && queue.length) {
    const item = queue.shift();
    if (item.state !== latest) { item.fail({ stale: true }); continue; }
    if (sent !== item.state) {
      sent = item.state;
      seq += 1;
      worker.postMessage({ type: 'state', seq, state: item.state });
    }
    const id = ++nextId;
    waiting.set(id, item);
    inFlight += 1;
    worker.postMessage({ ...item.req, id, seq });
  }
}

/** Whether reads can go off the main thread. */
export const canWork = () => !broken && Boolean(start());

/**
 * Ask the worker for a read of `state`: { kind: 'board', jobId } (core/squad.js jobRead) or { kind: 'lean', jobId, approach }
 * (leanPicks). `urgency` (NOW, SOON, LATER) orders it among the asks not sent yet. Resolves with the answer, or rejects
 * ({ stale } when a newer state was asked about first, { broken }, { error }).
 */
export function ask(state, req, urgency = LATER) {
  const w = start();
  if (!w) return Promise.reject({ broken: true });
  latest = state;
  return new Promise((done, fail) => {
    const item = { state, req, urgency, done, fail };
    const at = queue.findIndex((q) => q.urgency < urgency);
    if (at < 0) queue.push(item); else queue.splice(at, 0, item);
    pump();
  });
}

/** Move an ask already held for this request up to `urgency` (a card's background read the player has now tapped). */
export function hurry(req, urgency = NOW) {
  const i = queue.findIndex((q) => q.req.kind === req.kind && q.req.jobId === req.jobId && q.req.approach === req.approach);
  if (i < 0 || queue[i].urgency >= urgency) return;
  const [item] = queue.splice(i, 1);
  item.urgency = urgency;
  const at = queue.findIndex((q) => q.urgency < urgency);
  if (at < 0) queue.push(item); else queue.splice(at, 0, item);
}
