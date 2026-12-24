// The music (2026-12-24; the owner: "chiller lofi digital cyberpunk"). Four pieces written as code and kept as files
// (scripts/audio/music.mjs, src/ui/music/): `hub1` and `hub2` take turns behind the tabs, `job` plays while a crew is out, and
// `fight` is a layer of drums, bass and arpeggio in the same time and key, laid over `job` while a fight is on.
//
// Setting (Save › Look): On, Quiet, Off (prefs `music-off`, `music-quiet`), kept on the device.

import { getPref } from '../save/save.js';
import { wake, context, running, whenRunning, channel, decode, byName } from './audio.js';

/** Each piece's length in seconds (its bars at its tempo), and the lead-in its file carries before the loop (PAD in scripts/audio/music.mjs). */
export const LOOPS = { hub1: (32 * 4 * 60) / 74, hub2: (32 * 4 * 60) / 82, job: (32 * 4 * 60) / 88, fight: (8 * 4 * 60) / 88 };
const PAD = 0.25;
const HUB = ['hub1', 'hub2'];
const VOLUME = { on: 0.36, quiet: 0.15, off: 0 };
const FADE = 2.5; // seconds from one piece to the next
const TURNS = 2; // times a hub piece goes round before the other takes over

export const musicMode = () => (getPref('music-off') ? 'off' : getPref('music-quiet') ? 'quiet' : 'on');

/** What should be playing: 'hub' behind the tabs, 'job' while a crew is out, 'fight' while they fight. */
export const sceneOf = (state) => { const am = state?.activeMission; return !am ? 'hub' : am.battle && !am.done ? 'fight' : 'job'; };

let FILES = {};
try { FILES = byName(import.meta.glob('./music/*.mp3', { eager: true, query: '?url', import: 'default' })); } catch { /* not under Vite */ }

let scene = null, held = null, bus = null, hub = 0, now = null, asked = 0, timer = null;
// now: what is playing, { piece, start, parts: { name: { src, gain } } }. asked: the newest request; an older one still loading gives up.
const BUF = new Map(); // decoded pieces, only the ones in use: a decoded piece is about 35 MB

const pieces = (piece) => (piece === 'job' ? ['job', 'fight'] : [piece]);
const glide = (param, to, sec) => { const t = context().currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + sec); };
const wanted = () => held ?? scene;

function stop(playing, sec) {
  if (!playing) return;
  for (const p of Object.values(playing.parts)) { glide(p.gain.gain, 0, sec); try { p.src.stop(context().currentTime + sec + 0.05); } catch { /* never started */ } }
}

async function play(piece) {
  if (now?.piece === piece || asked?.piece === piece) return;
  const me = { piece }; asked = me;
  const names = pieces(piece);
  for (const n of names) if (!BUF.has(n) && FILES[n]) { const b = await decode(FILES[n]); if (b) BUF.set(n, b); }
  if (asked !== me) return;
  asked = null;
  if (!running() || !BUF.has(names[0])) return; // tried again when sound comes back, or at the next scene
  const ac = context(), start = ac.currentTime + 0.06, parts = {};
  for (const n of names) {
    if (!BUF.has(n)) continue;
    const src = ac.createBufferSource(), gain = ac.createGain();
    src.buffer = BUF.get(n); src.loop = true; src.loopStart = PAD; src.loopEnd = PAD + LOOPS[n];
    gain.gain.value = 0; src.connect(gain); gain.connect(bus); src.start(start, PAD);
    parts[n] = { src, gain };
  }
  stop(now, FADE);
  now = { piece, start, parts };
  glide(parts[names[0]].gain.gain, 1, FADE);
  for (const k of [...BUF.keys()]) if (!names.includes(k)) BUF.delete(k);
  layer();
}

/** The fight's drums come in over about a second, and leave slowly. */
function layer() { const f = now?.parts.fight; if (f) { const on = wanted() === 'fight'; glide(f.gain.gain, on ? 1 : 0, on ? 1.2 : 4); } }

function follow() {
  if (musicMode() === 'off') { stop(now, 0.4); now = null; asked = null; BUF.clear(); return; }
  if (!running() || !wanted()) return;
  bus ??= channel(0);
  glide(bus.gain, VOLUME[musicMode()], 0.6);
  play(wanted() === 'hub' ? HUB[hub % HUB.length] : 'job');
  layer();
  timer ??= setInterval(() => { // behind the tabs, the other piece's turn
    if (!running() || wanted() !== 'hub' || !HUB.includes(now?.piece) || asked) return;
    if (context().currentTime - now.start > LOOPS[now.piece] * TURNS - FADE) { hub += 1; play(HUB[hub % HUB.length]); }
  }, 2000);
}

/** Tell the music where the player is; it changes only when that does (ui/app.js render). */
export function musicScene(next) {
  if (next === scene) return;
  if (scene && scene !== 'hub' && next === 'hub') hub += 1; // home from a job: the other piece
  scene = next;
  follow();
}
/** A picture over the page with its own mood (the rooftop fight): hold a scene until it closes (null). */
export function holdScene(next) { if (held === next) return; held = next; follow(); }

/** The setting changed, on a tap. */
export function musicChanged() { if (musicMode() !== 'off') wake(); follow(); }

/** Make room for a big moment: the music dips under it and comes back. */
export function dip() {
  if (!bus || !running() || !now) return;
  const v = VOLUME[musicMode()], t = context().currentTime, g = bus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v * 0.45, t + 0.05); g.linearRampToValueAtTime(v, t + 1.1);
}

/** Start with the first tap, and again whenever the game comes back into view (ui/app.js mountApp). */
export function armMusic() { whenRunning(follow); }
