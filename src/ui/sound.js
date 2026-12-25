// Fight sound (2026-12-11; made again in layers 2026-12-24). The sounds are files in ui/sounds/, built by scripts/audio/ (sfx.mjs):
// our own guns, metal, ice and glass, with recorded blows, steps and falls underneath (Oculus Audio Pack 01, CC BY 4.0, credited in
// Save › Credits; ui/sounds/LICENSE.md). Picture's partner only: it reads the stage's steps (ui/fightstage.js) and decides nothing.
//
// Two parts:
//   stepSounds(step, units)   pure: which sounds a stage step makes and when (ms after the step starts). Testable in node.
//   playSound(id, opts)       the player: Web Audio, ready from the first tap (ui/audio.js).
//
// Settings (Save › Look): Sound on, Big moments only, or Off (prefs `sound-off`, `sound-big`). The pace thins it too:
// Watch plays everything, Fast only the big moments, Resolve only the fight's end. Reduced motion does not silence it.

import { getPref } from '../save/save.js';
import { wake, context, running, channel, decode, byName } from './audio.js';
import { armMusic, dip, musicMode } from './music.js';

/** The sounds that are big moments: they play at Fast and in Big moments only. */
export const BIG = new Set(['sniper', 'crit', 'down', 'kill', 'alarm', 'frag', 'blast', 'win', 'lose']);

// --- which sounds a step makes ---------------------------------------------------------------------------

const gunOf = (u) => (u?.gun === 'assault' ? 'assault' : u?.gun === 'rifle' ? 'sniper' : u?.gun === 'shotgun' ? 'shotgun' : 'pistol');
const xs = (units) => Object.values(units ?? {}).map((u) => u.at?.[0]).filter((x) => Number.isFinite(x));

/** Left to right across the fight, -0.6 to 0.6 (a sound comes from where it happens). */
export function panOf(units, id) {
  const x = units?.[id]?.at?.[0];
  const all = xs(units);
  if (!Number.isFinite(x) || all.length < 2) return 0;
  const lo = Math.min(...all), hi = Math.max(...all);
  return hi > lo ? Math.round(((x - lo) / (hi - lo) - 0.5) * 1.2 * 100) / 100 : 0;
}

/**
 * The sounds a stage step makes: [{ id, at, pan, theirs? }], `at` in ms after the step starts. Nothing for a step that
 * is silent. The hit lands when the picture's hit lands (`hitAt`, else the end of the shot), as `fire` in fightstage.js.
 */
export function stepSounds(s, units = {}) {
  const out = [];
  const add = (id, at = 0, who = null, extra = {}) => out.push({ id, at: Math.max(0, Math.round(at)), pan: who ? panOf(units, who) : 0, ...extra });
  const dur = s.dur ?? 0;
  switch (s.do) {
    case 'fire': {
      const land = s.hitAt ?? dur;
      const foe = !!s.foe || String(s.from).startsWith('e:');
      if (s.from === 'perch') {
        if (s.kit === 'drone') add('pistol', 0, s.to);
        else { add('glint', 0, s.to); add('sniper', Math.max(0, land - 40), s.to); }
      } else if (foe) add('pistol', s.leaves ?? 0, s.from, { theirs: true }); // leaves: the small people raise the gun first
      else if (s.beam) add(s.thin ? 'bank' : 'beam', 0, s.from);
      else if (s.arrow) { add('bowDraw', 0, s.from); add('bowLoose', Math.max(0, land - 160), s.from); }
      else if (s.close && s.blow?.look === 'rods') add('flurry', 0, s.from);
      else if (s.close) add('swing', 0, s.from);
      else if (!s.counter && !s.cone) add(gunOf(units[s.from]), s.leaves ?? 0, s.from);
      // What lands.
      if (s.absorbed || s.shield) add('crack', land, s.to);
      else if (s.cracked) { add('crack', land, s.to); if (s.hit || s.fell) add(s.strong ? 'crit' : 'hitThem', land + 280, s.to); }
      else if (s.hit || s.fell) {
        if (foe) add('hitUs', land, s.to);
        else if (s.strong) add('crit', land, s.to);
        else add(s.arrow ? 'arrowHit' : 'hitThem', land, s.to);
      } else if (!s.close && !s.counter) add((s.wide?.[0] ?? 0) > 0.25 ? 'ricochet' : 'miss', land, s.to); // a miss that goes far wide sparks off cover
      if (s.fell) add(String(s.to).startsWith('e:') ? 'kill' : 'down', land + 160, s.to);
      break;
    }
    case 'move': if (units[s.id]?.act?.kind === 'closeIn') add('step', 0, s.id); break;
    case 'coneBlast': add('shotgun', 0, s.id); break; // the bodies it takes are `fire` steps marked `cone`: one blast, no more guns
    case 'rake': add('rake', 0, s.from); break;
    case 'pin': add('pin', 0, s.to); break;
    case 'shock': add('shock', dur * 0.55, s.to); break;
    case 'aura': add('heal', dur * 0.8, s.to); break;
    case 'patch': add('heal', dur * 0.3, s.id); break;
    case 'alarm': add('alarm', 0); break;
    case 'perchShot': add('pistol', 0, s.from, { theirs: true }); if (s.hit) add('hitUs', dur * 0.5); break;
    case 'fall': add(String(s.id).startsWith('e:') ? 'kill' : 'down', 0, s.id); break;
    case 'tick': add(s.burn ? 'burn' : 'venom', 0, s.to); if (s.fell) add('kill', dur * 0.6, s.to); break;
    case 'spread': add('venom', dur * 0.4, s.to); break;
    // The grenades: the throw, then the burst where the picture lands it (fightstage.js fragBlast, frostCloud).
    case 'fragBlast': if (!s.again && dur) add('fragToss', 0); add('frag', s.again ? 0 : dur * 0.7); break;
    case 'frostCloud': add('frost', s.pop ? 0 : dur * 0.32); break;
    case 'shockwave': add('blast', 0, s.from); break;
    case 'blastHit': case 'chainHit': if (s.fell) add('kill', 60, s.to); else if (s.cracked || s.crack) add('crack', 0, s.to); break;
    case 'cryo': if (String(s.key).startsWith('freeze')) add('freeze', 0, s.to); else if (s.key === 'neverFired') add('shard', 0, s.to); break;
    case 'shatter': add('shatter', 0, s.to); if (s.fell) add('kill', 160, s.to); break;
    case 'shard': add('shard', dur * 0.5 - 160, s.to); if (s.fell) add('kill', dur * 0.5 + 80, s.to); break; // it lands 160 ms in
    case 'shatterPane': add('glass', 0); break;
    case 'melt': add('melt', 0, s.to); break;
    case 'ping': add(s.ok ? 'jam' : 'jamFail', 0, s.id); break;
    case 'jumpStart': add('jump', 0, s.to); break;
    case 'dome': add('dome', 0, s.to); break;
    case 'knock': add('knock', 0, s.to); break;
    case 'rush': add('rush', 0, s.id); break;
    case 'special': add('special', 0, s.id); break;
    case 'van': if (s.mode !== 'board') add('van', 0); break;
    case 'uncalled': add('door', 0); break;
    case 'helpDoor': if (dur) add('door', 0); break;
    case 'helpShot': add(gunOf(units[s.from]), 0, s.from); add('hitThem', 140, s.to); if (s.fell) add('kill', 300, s.to); break;
    default: break;
  }
  return out;
}

/** Whether a sound plays: the setting, then the pace. */
export function heard(id, { pace = 'watch', mode = 'on' } = {}) {
  if (mode === 'off') return false;
  if (id === 'win' || id === 'lose') return true;
  if (pace === 'resolve') return false;
  if (mode === 'big' || pace === 'fast') return BIG.has(id);
  return true;
}

/** The player's setting: 'on', 'big' (big moments only) or 'off'. */
export const soundMode = () => (getPref('sound-off') ? 'off' : getPref('sound-big') ? 'big' : 'on');

// --- the player -----------------------------------------------------------------------------------------

let FILES = {};
try { FILES = byName(import.meta.glob('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' })); } catch { /* not under Vite */ }

let master = null, loading = null;
const BUF = {}, turn = {};
let voices = []; // when each sound started (s), to keep a crowded moment to a few at once

/** Fetch and decode every take, once: when a crew goes out, or at the first sound asked for. */
export function loadSounds() {
  if (!loading && context() && soundMode() !== 'off') loading = Promise.all(Object.entries(FILES).map(([name, url]) => decode(url).then((b) => { if (b) BUF[name] = b; })));
  return loading;
}

/** A browser plays nothing before the player taps: the first tap anywhere makes the sound ready and starts the music. */
export function armSound() {
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function' || armSound.done) return;
  armSound.done = true;
  const go = () => { if (soundMode() !== 'off' || musicMode() !== 'off') wake(); };
  document.addEventListener('pointerup', go, { capture: true, passive: true }); // a touch counts as a tap when it lifts
  document.addEventListener('pointerdown', go, { capture: true, passive: true });
  document.addEventListener('keydown', go, { capture: true, passive: true });
  armMusic();
}

/**
 * Each sound: how many takes it has in ui/sounds/ (`<id>-1.mp3` on; played in turn) and how loud it sits. theirs: the takes for
 * their side, where they have their own. null is silent on purpose.
 */
export const SOUNDS = {
  pistol: { n: 4, g: 0.62, theirs: { id: 'theirs', n: 3, g: 0.45 } }, assault: { n: 3, g: 0.62 }, rake: { n: 1, g: 0.6 }, sniper: { n: 1, g: 0.95 }, shotgun: { n: 2, g: 0.85 },
  glint: { n: 1, g: 0.4 }, bowDraw: null, bowLoose: { n: 2, g: 0.6 }, arrowHit: { n: 2, g: 0.65 }, beam: { n: 1, g: 0.5 }, bank: { n: 2, g: 0.5 },
  step: { n: 1, g: 0.5 }, flurry: { n: 2, g: 0.6 }, swing: { n: 2, g: 0.35 },
  hitThem: { n: 4, g: 0.7 }, hitUs: { n: 3, g: 0.75 }, crit: { n: 1, g: 0.95 }, crack: { n: 2, g: 0.6 }, miss: { n: 3, g: 0.4 }, ricochet: { n: 3, g: 0.35 },
  kill: { n: 2, g: 0.7 }, down: { n: 1, g: 0.85 }, pin: { n: 1, g: 0.6 }, knock: { n: 1, g: 0.7 }, shock: { n: 2, g: 0.5 }, heal: { n: 1, g: 0.4 }, alarm: { n: 1, g: 0.45 },
  fragToss: { n: 1, g: 0.55 }, frag: { n: 1, g: 1 }, blast: { n: 1, g: 0.9 }, frost: { n: 1, g: 0.55 }, freeze: { n: 1, g: 0.55 }, shatter: { n: 1, g: 0.65 }, shard: { n: 1, g: 0.45 }, glass: { n: 2, g: 0.6 },
  burn: { n: 1, g: 0.5 }, venom: { n: 1, g: 0.4 }, melt: { n: 1, g: 0.4 }, jam: { n: 1, g: 0.35 }, jamFail: { n: 1, g: 0.3 }, jump: { n: 1, g: 0.65 }, dome: { n: 1, g: 0.5 }, rush: { n: 1, g: 0.7 },
  special: { n: 1, g: 0.6 }, van: { n: 1, g: 0.55 }, door: { n: 1, g: 0.75 },
  tick: { n: 1, g: 0.35 }, orders: { n: 1, g: 0.35 }, win: { n: 1, g: 0.6 }, lose: { n: 1, g: 0.6 },
};

/**
 * Play a sound now (or `delay` ms from now), if the setting and the pace let it. A crowded moment keeps to eight at once:
 * past that only the big moments play. Does nothing before the first tap or where the browser has no Web Audio.
 */
export function playSound(id, { delay = 0, pan = 0, theirs = false, pace = 'watch', mode = soundMode() } = {}) {
  const def = SOUNDS[id];
  if (!def || !heard(id, { pace, mode })) return false;
  const ac = context();
  if (!ac) return false;
  if (!running()) { wake(); return false; }
  loadSounds();
  const own = theirs ? def.theirs : null, bank = own ?? def, name = own?.id ?? id;
  turn[name] = (turn[name] ?? -1) + 1;
  const buffer = BUF[`${name}-${(turn[name] % bank.n) + 1}`];
  if (!buffer) return false;
  const t = ac.currentTime + 0.01 + Math.max(0, delay) / 1000;
  voices = voices.filter((v) => v > t - 0.25);
  if (voices.length >= 8 && !BIG.has(id)) return false;
  voices.push(t);
  try {
    master ??= channel(0.85);
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buffer;
    src.playbackRate.value = id === 'win' || id === 'lose' ? 1 : (theirs && !own ? 0.9 : 1) * (1 + (((turn[name] * 5) % 7) - 3) * 0.008); // a hair higher or lower each time; the stings stay in tune
    g.gain.value = bank.g * (theirs && !own ? 0.75 : 1); // ours are heavier than theirs
    src.connect(g);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(master); } else g.connect(master);
    src.start(t);
    if (BIG.has(id)) setTimeout(dip, Math.max(0, delay));
    return true;
  } catch { return false; }
}

/** Hear a sound now, whatever the pace and the setting (Save › Look's "Hear it", on a tap). */
export async function previewSound(id) {
  const ac = wake();
  if (!ac) return false;
  if (!running()) await ac.resume().catch(() => {});
  await loadSounds();
  return playSound(id, { pace: 'watch', mode: 'on' });
}
