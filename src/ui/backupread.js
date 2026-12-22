// The backup call's risks off the main thread (2026-12-22, core/runfight.js backupRead): with six runners free it plays over a
// thousand fights, long enough to freeze a phone. The board's worker plays them (ui/boardwork.js); the call opens at once and its
// risks fill in (ui/jobscreen.js). Where there is no worker, or it fails, they are worked out on the page, as before.
import { describePending, keepBackupRead } from '../core/mission.js';
import { ORDERS } from '../core/autorun.js';
import { ask, canWork, NOW } from './boardwork.js';

let asking = null; // { state, p }: the ask out with the worker

/** The way-out call as the screen draws it: without its risks (`reading`) while the worker is still working them out. */
export const wayOutView = (state) => describePending(state, { risks: !canWork() });

/** Ask the worker for this state's risks and keep them. Resolves true when they are in, 'stale' when a newer state was asked about, false when the page must work them out. */
export function askBackup(state) {
  if (asking?.state === state) return asking.p;
  const p = ask(state, { kind: 'backup', jobId: state.activeMission.jobId }, NOW).then(
    (read) => { keepBackupRead(state, read); return true; },
    (why) => { if (why?.error) console.error(`backup read: ${why.error}`); return why?.stale ? 'stale' : false; },
  ).finally(() => { if (asking?.p === p) asking = null; });
  asking = { state, p };
  return p;
}

/** Run `next` once a crew deciding the way out on its own orders has its read (at once when it needs none). `now` gives the state on screen: if it moved on, `next` is dropped. */
export function withBackupRead(state, now, next) {
  const am = state.activeMission;
  const orders = ORDERS[am?.orders] ? am.orders : 'steady';
  if (am?.pending?.kind !== 'wayout' || orders === 'committed' || !canWork() || !wayOutView(state).reading) { next(); return; }
  askBackup(state).then(() => { if (now() === state) next(); });
}
