// The four savings, on the window on Today only (a crew's own page plays as it does now). build.mjs hands the scene's frames here instead of straight to the browser.
//   1 away: no frames while the scene is scrolled out of sight   2 half: 30 frames a second   3 rest: still after a minute until tapped
//   4 slow: a device that can't manage 20 a second gets the day's still picture (the game's own reduced-motion scene) from then on
import { frameJudge, SLOW } from '../../../src/ui/fightlook.js';

export const saver = { on: true, rest: 60000, slow: false, redraw: null, frames: 0, state: 'playing' };
export const TEXT = { rest: 'Tap to keep watching', slow: 'Slow devices show a still picture' };
const GAP = 1000 / 30 - 5, scenes = new WeakMap();

function open(box) {
  const s = { box, cb: null, due: false, left: saver.rest, last: 0, seen: true, resting: false, judge: frameJudge({ ...SLOW, fps: 20 }), shown: 0 };
  s.label = Object.assign(document.createElement('span'), { className: 'wt__rest', hidden: true });
  box.append(s.label);
  new IntersectionObserver(([e]) => { s.seen = e.intersectionRatio > 0.1; go(s); }, { threshold: [0, 0.1, 0.2] }).observe(box);
  box.addEventListener('pointerdown', () => { if (saver.slow) return; s.left = saver.rest; if (s.resting) rest(s, false); go(s); });
  scenes.set(box, s);
  return s;
}
function rest(s, on) { s.resting = on; s.label.hidden = !on; s.label.textContent = saver.slow ? TEXT.slow : TEXT.rest; s.box.classList.toggle('is-resting', on); }
const asleep = (s) => saver.on && (!s.seen || s.resting) && s.box.isConnected;
/** Ask for the next frame, unless the scene is asleep: then it is kept until something wakes it. */
function go(s) {
  saver.state = !saver.on ? 'playing' : s.resting ? (saver.slow ? 'still' : 'resting') : s.seen ? 'playing' : 'away';
  if (!s.cb || s.due || asleep(s)) return;
  s.due = true;
  requestAnimationFrame((ms) => { s.due = false; tick(s, ms); });
}
function tick(s, ms) {
  if (asleep(s)) return;
  if (saver.on && ms - s.last < GAP) { go(s); return; }
  const gap = Math.min(100, ms - s.last); s.last = ms;
  const cb = s.cb; s.cb = null; saver.frames++; s.shown += gap;
  if (saver.on && !saver.slow && s.judge(ms)) { // too slow: let the scene go, and draw the page again with the still one
    saver.slow = true; s.box.remove(); cb(ms); saver.redraw(); return;
  }
  cb(ms);
  if (!saver.on) return;
  if (saver.slow) { if (s.shown > 1200) { rest(s, true); go(s); } return; }
  const skip = s.box.querySelector('.nz__skip, .jny__skip'), busy = skip && !skip.hidden && skip.offsetParent; // a day still playing out is never cut short
  if (!busy && (s.left -= gap) <= 0) { rest(s, true); go(s); }
}
/** In place of requestAnimationFrame, for a scene's own loop. */
window.mockFrame = (box, cb) => {
  if (!box.closest('.wt') && box.isConnected) { requestAnimationFrame(cb); return; }
  const s = scenes.get(box) ?? open(box);
  s.cb = cb; go(s);
};
window.mockStill = () => saver.on && saver.slow;
window.mockWake = () => document.querySelectorAll('.wt .nz, .wt .jny__stage').forEach((b) => { const s = scenes.get(b); if (s) { s.left = saver.rest; rest(s, false); go(s); } });
