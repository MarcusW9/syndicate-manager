// Which look a fight is drawn in (2026-12-28, owner: small people "unless the device can't handle it"): small people on a tilted map, unless
// the player picked portraits in Save › Look, or this device has shown it can't keep up. Nothing a browser says about itself tells that
// reliably (an iPhone says nothing at all), so the game times itself: while small people are on screen it counts the frames, and a fight that
// keeps stuttering turns the standard to portraits on this device. The fight on screen keeps its look; the next one changes. A pick made by
// hand always wins and is never timed.
import { getPref, setPref } from '../save/save.js';

/** Slow is under `fps` frames a second for `windows` stretches of `span` ms in a row, after `skip` ms for the map to settle. Measured 2026-12-28
 *  on a journey's big fight in a yard map at 390x844, 3x: people 39 a second on a processor slowed 4 times and 16 at 8 times; portraits 51 and 29. A phone saving
 *  its battery runs at 30, so 30 has to pass. */
export const SLOW = { fps: 24, span: 4000, windows: 2, skip: 2000, gap: 1000 };

const PICK = 'fight-look', TIRED = 'fight-look-slow';
/** What the player picked by hand: 'new' (small people), 'old' (portraits), or null when they never have. */
export const pickedFight = () => { const on = getPref(PICK, null); return on === null ? null : on ? 'new' : 'old'; };
export const pickFight = (id) => setPref(PICK, id === 'new');
/** This device stuttered with small people on screen. */
export const deviceSlow = () => getPref(TIRED);
/** The look the next fight is drawn in. */
export const fightLook = () => pickedFight() ?? (deviceSlow() ? 'old' : 'new');

let drawn = { job: null, look: null, told: false }; // one job keeps the look it started in, whatever is learned on the way
export const lookOfJob = (jobId) => { if (drawn.job !== String(jobId)) drawn = { job: String(jobId), look: fightLook(), told: false }; return drawn.look; };
/** The next fight will be in portraits because of this one: say so under the map (ui/watch.js). */
export const slowNote = (jobId) => (drawn.job === String(jobId) && drawn.told ? 'Fights are stuttering on this device, so the next one will use portraits. You can change it in Save › Look.' : '');

/** Counts frames: call it with each frame's time; true once it has been slow for long enough. A long gap (another tab, a locked phone) starts it again. */
export function frameJudge(rule = SLOW) {
  let last = null, from = null, frames = 0, bad = 0;
  return (now) => {
    if (last === null || now - last > rule.gap) { from = now + rule.skip; frames = 0; bad = 0; last = now; return false; }
    last = now;
    if (now < from) return false;
    frames++;
    if (now - from < rule.span) return false;
    bad = (frames / (now - from)) * 1000 < rule.fps ? bad + 1 : 0;
    from = now; frames = 0;
    return bad >= rule.windows;
  };
}

/** Time the map on screen for as long as it is there. Only small people nobody asked for by hand are timed. */
export function timeFight(svg, jobId, onSlow) {
  if (!svg?.classList.contains('siteplan--tilt') || pickedFight() || deviceSlow() || typeof requestAnimationFrame !== 'function') return;
  const slow = frameJudge();
  const frame = (now) => {
    if (!svg.isConnected || pickedFight()) return;
    if (!slow(now)) { requestAnimationFrame(frame); return; }
    setPref(TIRED, true); if (drawn.job === String(jobId)) drawn.told = true; onSlow?.();
  };
  requestAnimationFrame(frame);
}
