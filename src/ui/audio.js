// The one Web Audio context (2026-12-24), shared by the fight sounds (ui/sound.js) and the music (ui/music.js). It is made on the
// first tap (a browser plays nothing before one), goes quiet while the game is out of sight, and follows a phone's silent switch.

let ac = null, out = null; const waiting = new Set();

/** The context, made or woken. Call it from a tap. null where the browser has no Web Audio. */
export function wake() {
  if (!ac) {
    const C = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
    if (!C) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* older Safari */ } // the silent switch mutes it; the player's own music plays on
    ac = new C();
    out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 4; out.attack.value = 0.004; out.release.value = 0.2; const trim = ac.createGain(); trim.gain.value = 0.72; out.connect(trim); trim.connect(ac.destination); // browsers make up for the squeeze: hold the loudest moment under the ceiling
    ac.onstatechange = () => { if (running()) for (const f of waiting) f(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
  }
  if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  return ac;
}
export const context = () => ac;
export const running = () => ac?.state === 'running';
/** Call f each time sound becomes possible: the first tap, or the game coming back into view. */
export const whenRunning = (f) => { waiting.add(f); if (running()) f(); };

/** A volume knob into the shared output. */
export function channel(volume) { const g = ac.createGain(); g.gain.value = volume; g.connect(out); return g; }

/** Fetch and decode a file; null if it can't be had (the game plays on without it). */
export const decode = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((ab) => new Promise((ok, no) => ac.decodeAudioData(ab, ok, no))).catch(() => null);

/** Under Vite a glob lists the files by name (bundled, so the offline copy keeps them); anywhere else (the tests) there are none. */
export const byName = (glob) => Object.fromEntries(Object.entries(glob ?? {}).map(([path, url]) => [path.replace(/^.*\/|\.mp3$/g, ''), url]));
