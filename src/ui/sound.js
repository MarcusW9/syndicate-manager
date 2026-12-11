// Fight sound (2026-12-11; step 1 of docs/research/fight-feel-vs-eslabong.md). The owner picked each sound in
// docs/mockups/2026-12-11-fight-sound/ (round 2d): recorded hits from the Oculus Audio Pack 01 (CC BY 4.0, credited in
// Save › Credits; ui/sounds/LICENSE.md) and guns made in code (Web Audio). Picture's partner only: it reads the stage's
// steps (ui/fightstage.js) and decides nothing.
//
// Two parts:
//   stepSounds(step, units)   pure: which sounds a stage step makes and when (ms after the step starts). Testable in node.
//   playSound(id, opts)       the player: Web Audio, made on the first tap (a browser plays nothing before one).
//
// Settings (Save › Look): Sound on, Big moments only, or Off (prefs `sound-off`, `sound-big`). The pace thins it too:
// Watch plays everything, Fast only the big moments, Resolve only the fight's end. Reduced motion does not silence it.

import { getPref } from '../save/save.js';

/** The sounds that are big moments: they play at Fast and in Big moments only. */
export const BIG = new Set(['sniper', 'crit', 'down', 'kill', 'alarm', 'win', 'lose']);
/** Ours are heavier than theirs: their shots play a little lower and quieter. */
const THEIRS = 0.7;

// --- which sounds a step makes ---------------------------------------------------------------------------

const gunOf = (u) => (u?.gun === 'assault' ? 'assault' : u?.gun === 'rifle' ? 'sniper' : 'pistol');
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
      } else if (foe) add('pistol', 0, s.from, { theirs: true });
      else if (s.beam) add(s.thin ? 'bank' : 'beam', 0, s.from);
      else if (s.arrow) { add('bowDraw', 0, s.from); add('bowLoose', Math.max(0, land - 160), s.from); }
      else if (s.close && s.blow?.look === 'rods') add('flurry', 0, s.from);
      else if (!s.close && !s.counter) add(gunOf(units[s.from]), 0, s.from);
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
    case 'rake': add('rake', 0, s.from); break;
    case 'pin': add('pin', 0, s.to); break;
    case 'shock': add('shock', dur * 0.55, s.to); break;
    case 'aura': add('heal', dur * 0.8, s.to); break;
    case 'patch': add('heal', dur * 0.3, s.id); break;
    case 'alarm': add('alarm', 0); break;
    case 'perchShot': add('pistol', 0, s.from, { theirs: true }); if (s.hit) add('hitUs', dur * 0.5); break;
    case 'fall': add(String(s.id).startsWith('e:') ? 'kill' : 'down', 0, s.id); break;
    case 'tick': if (s.fell) add('kill', dur * 0.6, s.to); break;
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

// Under Vite the glob lists the recordings (bundled, so the offline copy keeps them); anywhere else (the tests) there are none.
let FILES = {};
try { FILES = import.meta.glob('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite */ }

let ac = null, master = null, dry = null, room = null, noise = null, loading = null;
const BUF = {};
let voices = []; // when each sound started (s), to keep a crowded moment to a few at once

function context() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
  const C = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  if (!C) return null;
  ac = new C();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(ac.destination);
  master = ac.createGain(); master.gain.value = 0.8; master.connect(comp);
  // White noise from a seeded generator (the same every time), and a short room for depth.
  const len = ac.sampleRate * 2; noise = ac.createBuffer(1, len, ac.sampleRate);
  const ch = noise.getChannelData(0); let seed = 7;
  for (let i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; ch[i] = (seed / 2147483647) * 2 - 1; }
  dry = ac.createGain(); dry.connect(master);
  const ir = ac.createBuffer(2, Math.round(ac.sampleRate * 1.1), ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let r = 11 + c; for (let i = 0; i < d.length; i++) { r = (r * 16807) % 2147483647; d[i] = ((r / 2147483647) * 2 - 1) * Math.pow(1 - i / d.length, 3.2); } }
  room = ac.createConvolver(); room.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.5; room.connect(rg); rg.connect(master);
  load();
  return ac;
}

function load() {
  if (loading || !ac) return loading;
  loading = Promise.all(Object.entries(FILES).map(([path, url]) => {
    const name = path.replace(/^.*\/|\.mp3$/g, '');
    return fetch(url).then((r) => r.arrayBuffer()).then((ab) => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej))).then((b) => { BUF[name] = b; }).catch(() => {});
  }));
  return loading;
}

/** A browser plays nothing before the player taps: the first tap anywhere makes the sound ready (and loads the recordings). */
export function armSound() {
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function' || armSound.done) return;
  armSound.done = true;
  const go = () => { if (soundMode() !== 'off') context(); };
  document.addEventListener('pointerdown', go, { capture: true, passive: true });
  document.addEventListener('keydown', go, { capture: true, passive: true });
}

// The parts the sounds are built from (the mockup's, as the owner heard them).
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
let offset = 0; // where in the noise each burst starts, stepped so no two sound alike
function N(d, t, dur, o = {}) {
  const s = ac.createBufferSource(); s.buffer = noise; const f = ac.createBiquadFilter(); f.type = o.f || 'lowpass';
  f.frequency.setValueAtTime(o.f0 || 1000, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur); f.Q.value = o.q || 0.7;
  const g = ac.createGain(); env(g, t, o.a || 0.002, o.g || 0.5, dur); s.connect(f); f.connect(g); g.connect(d);
  offset = (offset + 0.377) % 1.5;
  s.start(t, offset); s.stop(t + (o.a || 0) + dur + 0.05);
}
function T(d, t, dur, o = {}) {
  const s = ac.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f0 || 440, t);
  if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
  const g = ac.createGain(); env(g, t, o.a || 0.003, o.g || 0.3, dur);
  if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; s.connect(f); f.connect(g); } else s.connect(g);
  g.connect(d); s.start(t); s.stop(t + (o.a || 0) + dur + 0.05);
}
const SUB = (d, t, f0 = 120, f1 = 35, dur = 0.22, g = 1) => T(d, t, dur, { f0, f1, g });
function R(d, t, name, g = 1, rate = 1) {
  const b = BUF[name]; if (!b) return; const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
  const gn = ac.createGain(); gn.gain.value = g; s.connect(gn); gn.connect(d); s.start(t);
}
const spread = (i, lo, hi) => lo + (((i * 7919) % 97) / 97) * (hi - lo);
const streetShot = (d, t, k = 1, g = 1) => { N(d, t, 0.05, { f: 'highpass', f0: 1500 * k, g: 0.8 * g }); N(d, t, 0.22, { f0: 1800, f1: 300, g: 0.45 * g }); SUB(d, t, 160, 40, 0.16, 0.9 * g); };
const streetBoom = (d, t) => { N(d, t, 0.025, { f: 'highpass', f0: 2500, g: 1 }); SUB(d, t, 110, 28, 0.5, 1.1); N(d, t, 0.9, { f0: 1200, f1: 150, g: 0.4 }); N(d, t + 0.19, 0.5, { f0: 700, f1: 200, g: 0.16 }); N(d, t + 0.43, 0.6, { f0: 500, f1: 150, g: 0.09 }); };
function Z(d, t, dur, o = {}) {
  const g = ac.createGain(); env(g, t, o.a || 0.002, o.g || 0.2, dur);
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 8; f.frequency.setValueAtTime(o.lp0 || 4000, t); f.frequency.exponentialRampToValueAtTime(o.lp1 || 250, t + dur);
  f.connect(g); g.connect(d);
  for (const det of [-(o.det || 9), o.det || 9]) { const s = ac.createOscillator(); s.type = o.type || 'sawtooth'; s.detune.value = det; s.frequency.setValueAtTime(o.f0 || 1400, t); s.frequency.exponentialRampToValueAtTime(o.f1 || 100, t + dur); s.connect(f); s.start(t); s.stop(t + dur + 0.05); }
}

/**
 * Each sound, as the owner picked it (the mockup's option name in the comment). k: pitch (1 ours, lower for theirs);
 * g: loudness. wet: how much goes to the room.
 */
export const SOUNDS = {
  pistol: { wet: 0.25, f: (d, t, k, g) => streetShot(d, t, k, g) }, // Street crack
  assault: { wet: 0.25, f: (d, t, k, g) => { for (let i = 0; i < 3; i++) streetShot(d, t + i * 0.075, k * (1 + i * 0.08), 0.7 * g); } }, // Street burst
  sniper: { wet: 0.35, f: (d, t) => streetBoom(d, t) }, // Street boom
  glint: { wet: 0.15, f: (d, t) => R(d, t, 'uiopen', 0.7) }, // Sci-fi tick
  bowDraw: null, // Silent
  bowLoose: { wet: 0.15, f: (d, t) => { R(d, t, 'whs1', 0.9, 1.15); SUB(d, t, 150, 60, 0.08, 0.5); } }, // Whoosh
  arrowHit: { wet: 0.15, f: (d, t) => R(d, t, 'punch2', 0.85, 1.1) }, // Punch thunk
  beam: { wet: 0.1, f: (d, t) => { T(d, t, 0.55, { type: 'sawtooth', f0: 110, f1: 104, g: 0.13, lp: 2400, a: 0.03 }); T(d, t, 0.55, { type: 'sawtooth', f0: 112.5, f1: 106, g: 0.13, lp: 2400, a: 0.03 }); } }, // Round 1 hum
  bank: { wet: 0.35, f: (d, t) => { Z(d, t, 0.2, { type: 'square', f0: 2600, f1: 500, g: 0.14, q: 12 }); SUB(d, t, 120, 60, 0.1, 0.6); T(d, t, 0.25, { f0: 2200, g: 0.08 }); } }, // Deep ricochet zap
  step: { wet: 0.15, f: (d, t) => { [0, 0.15, 0.3].forEach((x, i) => R(d, t + x, i % 2 ? 'step2' : 'step1', 0.8)); R(d, t, 'gear', 0.4, 1.4); } }, // Steps + gear
  flurry: { wet: 0.15, f: (d, t) => { for (let i = 0; i < 5; i++) { const u = t + i * 0.11; N(d, u, 0.03, { f: 'bandpass', f0: 600, f1: 2400, q: 1.4, g: 0.3, a: 0.05 }); N(d, u + 0.07, 0.03, { f: 'bandpass', f0: 1300, q: 5, g: 0.8 }); T(d, u + 0.07, 0.04, { f0: 420, g: 0.15 }); } } }, // Wood clacks
  rake: { wet: 0.25, f: (d, t) => { for (let i = 0; i < 8; i++) streetShot(d, t + i * 0.055, 1 + spread(i, 0, 0.4), 0.45); } }, // Street rake
  hitThem: { wet: 0.15, f: (d, t) => R(d, t, 'punch1', 0.9) }, // Punch
  hitUs: { wet: 0.15, f: (d, t) => { R(d, t, 'harder1', 0.9); R(d, t + 0.04, 'grunt1', 0.7); } }, // Heavy punch + grunt
  crack: { wet: 0.2, f: (d, t) => R(d, t, 'metal1', 0.8) }, // Metal hit
  crit: { wet: 0.3, f: (d, t) => { R(d, t, 'hardest', 1); SUB(d, t, 55, 25, 0.45, 1); T(d, t, 0.7, { f0: 1320, g: 0.08 }); } }, // Slam
  miss: { wet: 0.15, f: (d, t) => N(d, t, 0.16, { f: 'bandpass', f0: 3500, f1: 1100, q: 6, g: 0.3 }) }, // Whiz
  ricochet: { wet: 0.25, f: (d, t) => { R(d, t, 'laser2', 0.5, 1.7); T(d, t + 0.03, 0.3, { f0: 2400, f1: 1200, g: 0.06 }); } }, // Laser deflect
  kill: { wet: 0.15, f: (d, t) => { R(d, t, 'wooddrop', 0.7, 0.9); R(d, t, 'gear', 0.4, 1.2); } }, // Body fall
  down: { wet: 0.15, f: (d, t) => { R(d, t, 'grunt2', 0.7); R(d, t + 0.25, 'wooddrop', 0.6, 0.85); } }, // Grunt + fall
  pin: { wet: 0.15, f: (d, t) => { R(d, t, 'punch2', 0.7, 1.2); N(d, t + 0.05, 0.45, { f: 'bandpass', f0: 220, f1: 260, q: 10, g: 0.25 }); } }, // Thunk + strain
  shock: { wet: 0.15, f: (d, t) => { for (let i = 0; i < 7; i++) T(d, t + i * 0.035, 0.025, { type: 'square', f0: spread(i, 300, 1600), g: 0.12 }); T(d, t, 0.3, { type: 'square', f0: 50, g: 0.1, lp: 400 }); } }, // Crackle + buzz
  heal: { wet: 0.15, f: (d, t) => R(d, t, 'spell', 0.5) }, // Spell
  alarm: { wet: 0.3, f: (d, t) => { for (let i = 0; i < 6; i++) { T(d, t + i * 0.27, 0.25, { type: 'sawtooth', f0: i % 2 ? 277 : 220, g: 0.12, lp: 1500, a: 0.02 }); SUB(d, t + i * 0.27, 70, 50, 0.2, 0.3); } } }, // Klaxon
  tick: { wet: 0.15, f: (d, t) => R(d, t, 'switch', 0.7) }, // Switch
  orders: { wet: 0.15, f: (d, t) => R(d, t, 'uiok', 0.6) }, // Sci-fi confirm
  win: { wet: 0.15, f: (d, t) => R(d, t, 'winE', 0.7) }, // Electronic
  lose: { wet: 0.15, f: (d, t) => R(d, t, 'loseE', 0.7) }, // Electronic
};

/**
 * Play a sound now (or `delay` ms from now), if the setting and the pace let it. A crowded moment keeps to six at once:
 * past that only the big moments play. Does nothing before the first tap or where the browser has no Web Audio.
 */
export function playSound(id, { delay = 0, pan = 0, theirs = false, pace = 'watch', mode = soundMode() } = {}) {
  const def = SOUNDS[id];
  if (!def || !heard(id, { pace, mode })) return false;
  if (!ac || ac.state !== 'running') { if (ac) ac.resume().catch(() => {}); return false; }
  const t = ac.currentTime + 0.02 + Math.max(0, delay) / 1000;
  voices = voices.filter((v) => v > t - 0.25);
  if (voices.length >= 6 && !BIG.has(id)) return false;
  voices.push(t);
  try {
    const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    if (p.pan) p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(dry);
    const w = ac.createGain(); w.gain.value = def.wet; p.connect(w); w.connect(room);
    def.f(p, t, theirs ? 0.85 : 1, theirs ? THEIRS : 1);
    return true;
  } catch { return false; }
}

/** Hear a sound now, whatever the pace and the setting (Save › Look's "Hear it", on a tap). */
export async function previewSound(id) {
  if (!context()) return false;
  if (ac.state !== 'running') await ac.resume().catch(() => {});
  await load();
  return playSound(id, { pace: 'watch', mode: 'on' });
}
