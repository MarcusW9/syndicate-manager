// The music (2026-12-24; the owner: "chiller lofi digital cyberpunk"). Written as code: chords, drums and little machines, then run
// through a tired tape deck. Four pieces, looped by ui/music.js:
//   hub1  "Lantern Hours"     74 bpm, F minor. Rain, an electric piano, slow drums. The tabs.
//   hub2  "Wet Neon"          82 bpm, A minor. A soft arpeggio, a glass bell. The tabs, turn about with hub1.
//   job   "Quiet Channel"     88 bpm, D minor. A low pulse and data ticks: planning is over, nobody has seen you.
//   fight                     the same 88 bpm and chords: drums, bass and arpeggio laid over `job` while a fight is on.
// A loop: whatever rings past the end is folded onto the start, and a little of each end is copied past the other, so the player can
// loop inside the file (PAD in) and no codec's silence at the ends is ever heard.
import { SR, TAU, rng, stereo, len, gen, noise, pink, ad, fall, env, gain, lp, hp, bp, drive, crush, osc, fm, modes, add, both, shelf, reverb, echo, peak, mtof, db } from './dsp.mjs';

export const PAD = 0.25;

// --- the band ---------------------------------------------------------------------------------------------
/** An electric piano: a soft bark that mellows, a tine on top, a slow tremble from side to side. */
const memo = new Map(); const once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const rhodes = (m, sec, vel) => once(`r${m}:${sec.toFixed(3)}:${vel.toFixed(1)}`, () => { const f = mtof(m), d = sec + 0.7; const e = (t) => Math.min(1, t / 0.006) * Math.exp(-t / (2.4 - m / 60)) * (t < sec ? 1 : Math.exp(-(t - sec) / 0.14)); const a = env(fm(d, f, 1, (t) => vel * (1.5 * Math.exp(-t / 0.35) + 0.25)), e), b = env(fm(d, f * 1.0015, 1, (t) => vel * 0.7 * Math.exp(-t / 0.6)), e), c = env(osc(d, 'sine', Math.min(f * 14, 9000)), ad(0.001, 0.22)); return lp(a.map((v, i) => v * 0.6 + b[i] * 0.4 + c[i] * 0.05 * vel), 3400, 0.6); });
const chord = (o, r, at, ms, sec, g, vel = 0.7) => ms.forEach((m, i) => add(o, rhodes(m, sec, vel), at + i * 0.011 + r() * 0.008, g * r.in(0.85, 1), (i / (ms.length - 1) - 0.5) * 0.7));
/** A wide, slow pad: detuned saws behind a filter that breathes. */
const pad = (o, at, ms, sec, g, cut = 750, seed = 1) => { const r = rng(seed * 97 + Math.round(at * 10)); for (const m of ms) for (const [d, p] of [[-0.0055, -0.8], [0.0005, 0], [0.006, 0.8]]) add(o, env(lp(osc(sec + 1.4, 'saw', mtof(m) * (1 + d), r()), (t) => cut * (1 + 0.35 * Math.sin(TAU * 0.11 * (t + at) + p)), 0.8), (t) => Math.min(1, t / 0.9) * (t < sec ? 1 : Math.exp(-(t - sec) / 0.35))), at, g, p); };
const bass = (o, at, m, sec, g, grit = 0) => { const f = mtof(m); const x = gen(sec + 0.12, (t) => { const e = Math.min(1, t / 0.008) * (t < sec ? Math.exp(-t / 2.2) : Math.exp(-t / 2.2) * Math.exp(-(t - sec) / 0.03)); const p = TAU * f * t; return e * (Math.sin(p) + 0.32 * Math.sin(2 * p) + 0.14 * Math.sin(3 * p)); }); add(o, grit ? lp(drive(x, 1 + grit), 900) : x, at, g); };
const kick = once('kick', () => { const r = rng(1), x = env(osc(0.4, 'sine', fall(135, 47, 0.028)), ad(0.001, 0.3)), c = env(lp(noise(0.02, r), 2500), ad(0.0004, 0.01)); return drive(x.map((v, i) => v + (c[i] ?? 0) * 0.35), 1.6); });
const snare = once('snare', () => { const r = rng(2), n = env(bp(noise(0.3, r), 2300, 0.55), ad(0.001, 0.19)), t = env(osc(0.3, 'sine', fall(240, 178, 0.02)), ad(0.001, 0.12)); return crush(lp(n.map((v, i) => v * 1.1 + t[i] * 0.65), 5200), 9, 2); });
const rim = once('rim', () => { const r = rng(3); return modes(0.12, [[1700, 0.6, 0.035], [2480, 0.4, 0.025], [480, 0.5, 0.05]], r); });
const hatOf = (d, s) => once(`hat${d}`, () => lp(env(hp(noise(0.25, rng(s)), 6800), ad(0.0008, d)), 10500));
const hat = hatOf(0.05, 4), open = hatOf(0.2, 5), shaker = once('shk', () => env(bp(noise(0.12, rng(6)), 6200, 1), (t) => Math.sin(Math.PI * Math.min(1, t / 0.085)) ** 2));
const pluck = (m, d, bright) => once(`p${m}:${d}:${bright}`, () => { const f = mtof(m); return env(lp(osc(d + 0.05, 'square', f).map((v, i) => v * 0.5 + 0.5 * Math.sin((TAU * f * i) / SR)), (t) => 300 + bright * Math.exp(-t / 0.06), 1.4), ad(0.003, d)); });
const bell = (m, d) => once(`b${m}:${d}`, () => env(fm(d + 0.1, mtof(m), 3.5, fall(1.1, 0.04, 0.14)), ad(0.004, d)));
/** A scrap of data: a few crushed square ticks. */
const data = (o, r, at, g, pan) => { for (let i = 0, n = 2 + Math.floor(r() * 5); i < n; i++) add(o, crush(env(osc(0.03, 'square', 700 * 2 ** (Math.floor(r() * 7) / 5)), ad(0.001, 0.02)), 4, 7), at + i * 0.034, g * r.in(0.5, 1), pan); };

// --- the room and the tape --------------------------------------------------------------------------------
/** Rain on a tin awning, a city under it, both loopable because the fold covers the seam. */
const rain = (sec, seed, g) => { const r = rng(seed), o = stereo(sec); for (const p of [-1, 1]) { add(o, bp(noise(sec, r), 3600, 0.5), 0, g * 0.5, p * 0.9); add(o, lp(pink(sec, r), 190), 0, g * 1.5, p * 0.6); } for (let i = 0; i < sec * 13; i++) { const f = r.in(1100, 3900); add(o, env(osc(0.03, 'sine', (t) => f * (1 + 5 * t)), ad(0.001, r.in(0.008, 0.022))), r() * (sec - 0.1), g * r.in(0.2, 1.4) * r(), r.sign() * 0.95); } return o; };
const vinyl = (sec, seed, g) => { const r = rng(seed), o = stereo(sec); for (let i = 0; i < sec * 5; i++) add(o, env(bp(noise(0.012, r), r.in(1200, 5200), 1.2), ad(0.0002, r.in(0.001, 0.006))), r() * (sec - 0.05), g * r() ** 2 * 3, r.sign() * 0.6); return o; };
/** The kick ducks the soft things, so the piece breathes. */
const duck = (p, hits, depth, rel) => { const n = p[0].length, e = new Float32Array(n).fill(1); for (const h of hits) { const a = Math.round(h * SR); for (let i = 0; i < rel * SR * 4 && a + i < n; i++) if (a + i >= 0) e[a + i] = Math.min(e[a + i], 1 - depth * Math.exp(-i / (rel * SR)) * Math.min(1, i / 200)); } return both(p, (c) => c.map((v, i) => v * e[i])); };
/** Wow and flutter: the tape runs a hair fast and slow. Whole turns to the loop, so the seam holds. */
const tape = (p, loop, depth) => { const w = Math.max(1, Math.round(loop * 0.55)) / loop, f = Math.round(loop * 5.3) / loop; return both(p, (c) => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) { const t = i / SR, d = (depth * (1 + Math.sin(TAU * w * t)) + depth * 0.09 * (1 + Math.sin(TAU * f * t))) * SR, q = i - d, j = Math.floor(q); o[i] = j < 0 ? 0 : c[j] + ((c[j + 1] ?? 0) - c[j]) * (q - j); } return o; }); };
const rms = (p) => Math.sqrt(p.reduce((a, c) => a + c.reduce((s, v) => s + v * v, 0), 0) / (2 * p[0].length));
/** Fold the ringing end onto the start, warm it, set its loudness, and copy a little of each end past the other. */
function seal(p, loop, level, { top = 11000, k = 1.25 } = {}) {
  const n = len(loop); let o = both(p, (c) => { const y = c.slice(0, n); for (let i = n; i < c.length; i++) y[i - n] += c[i]; return y; });
  // Filters start cold; run a second of the end through first so the start is already warm.
  const warm = (c, f) => { const a = new Float32Array(n + SR); a.set(c.subarray(n - SR)); a.set(c, SR); return f(a).slice(SR); };
  o = both(o, (c) => warm(c, (x) => lp(hp(x, 28), top, 0.6))); const g = db(level) / rms(o); o = both(o, (c) => c.map((v) => Math.tanh(v * g * k) / k));
  const m = peak(o); if (m > 0.93) o = both(o, (c) => gain(c, 0.93 / m));
  const z = len(PAD); return both(o, (c) => { const y = new Float32Array(n + 2 * z); y.set(c.subarray(n - z)); y.set(c, z); y.set(c.subarray(0, z), z + n); return y; });
}
const mix = (o, ...ps) => { for (const [p, g] of ps) add(o, p, 0, g); return o; };

/** A desk for one piece: buses, the clock, and the drums' swing. */
function desk(bpm, bars, swing) {
  const beat = 60 / bpm, loop = bars * 4 * beat, sec = loop + 6, bus = {}; for (const b of ['keys', 'pad', 'bass', 'drum', 'lead', 'fx']) bus[b] = stereo(sec);
  return { beat, loop, sec, bus, kicks: [], at: (bar, s16) => bar * 4 * beat + s16 * (beat / 4) + (s16 % 2 ? swing * (beat / 4) : 0) };
}
/** One bar of drums from strings of sixteen: x loud, o soft, . nothing. */
function bar(d, r, b, pat, g = 1) {
  const late = 0.012; // everything but the kick sits a touch behind
  for (let i = 0; i < 16; i++) for (const [k, smp, lv, pan, lag] of [['k', kick, 0.5, 0, 0], ['s', snare, 0.85, 0.04, late], ['r', rim, 0.55, -0.25, late], ['h', hat, 0.5, 0.25, late * 0.4], ['o', open, 0.28, 0.3, late * 0.4], ['c', shaker, 0.42, -0.35, 0]]) {
    const c = pat[k]?.[i]; if (!c || c === '.') continue; const t = d.at(b, i) + lag + r() * 0.006; add(d.bus.drum, smp, t, lv * g * (c === 'x' ? r.in(0.9, 1) : r.in(0.38, 0.5)), pan); if (k === 'k') d.kicks.push(t);
  }
}
const finishMix = (d, { keys = 2.3, padG = 2.1, bassG = 0.5, drums = 1, lead = 2.5, fx = 2, room = 0.3, duckBy = 0.35, wow = 0.0016, bed = null, level = -20, top = 10500 }) => {
  const soft = stereo(d.sec); mix(soft, [d.bus.keys, keys], [d.bus.pad, padG], [echo(d.bus.lead, d.beat * 0.75, 0.42, 0.5, 2200), lead]);
  for (const c of [0, 1]) soft[c] = shelf(soft[c], 420, -3); // room for the bass, and the piano's bite comes through
  const wet = reverb(mix(stereo(d.sec), [soft, 1], [d.bus.drum, 0.12 * drums], [d.bus.fx, 0.8 * fx]), { time: 2.4, size: 1.5, damp: 3200, pre: 0.025, early: 0.3, low: 220 });
  const o = duck(mix(stereo(d.sec), [soft, 1], [wet, room]), d.kicks, duckBy, 0.11);
  const dr = both(d.bus.drum, (c) => lp(drive(gain(c, 1.15), 1.3), 8800));
  mix(o, [d.bus.bass, bassG], [dr, drums], [d.bus.fx, fx]); if (bed) mix(o, [bed, 1]);
  return seal(tape(o, d.loop, wow), d.loop, level, { top });
};

// --- the pieces -------------------------------------------------------------------------------------------
function hub1() {
  const d = desk(74, 32, 0.22), r = rng(101), B = d.beat * 4;
  // Fm9, Dbmaj9, Bbm9, Eb9; then the same again opened out, the last turn a sour C7 that leads home.
  const CH = [[53, 56, 60, 63, 67], [49, 56, 60, 63, 65], [46, 56, 60, 61, 65], [51, 55, 58, 61, 65], [53, 56, 63, 67, 72], [49, 56, 60, 65, 72], [46, 56, 61, 65, 72], [48, 58, 64, 68, 75]];
  const TUNE = [[0, 6, 80, 1.6], [0, 11, 79, 1], [1, 2, 75, 2.4], [2, 6, 77, 1.2], [2, 10, 80, 1.2], [3, 0, 79, 2.6], [4, 6, 84, 1.6], [4, 12, 82, 1], [5, 2, 80, 2.4], [6, 4, 77, 1.4], [6, 10, 75, 1], [7, 0, 76, 2.8]];
  for (let b = 0; b < 32; b++) {
    const c = CH[b % 8], sect = Math.floor(b / 8), up = c.slice(1), t = d.at(b, 0);
    chord(d.bus.keys, r, t, up, d.beat * 2.6, 0.17, 0.75); if (b % 2) chord(d.bus.keys, r, d.at(b, 10), up.slice(1), d.beat * 1.1, 0.1, 0.5); else chord(d.bus.keys, r, d.at(b, 7), up.slice(-2), d.beat * 0.8, 0.08, 0.45);
    if (sect !== 0 || b >= 4) pad(d.bus.pad, t, up.slice(0, 3), B * 0.98, 0.028, sect === 2 ? 900 : 620, b + 1);
    const m = c[0] < 48 ? c[0] : c[0] - 12; if (b >= 2) { bass(d.bus.bass, d.at(b, 0), m, d.beat * 1.7, 0.36); bass(d.bus.bass, d.at(b, 10), m + (b % 4 === 3 ? 7 : 0), d.beat * 0.9, 0.28); if (b % 4 === 1) bass(d.bus.bass, d.at(b, 14), m + 12, d.beat * 0.4, 0.18); }
    const quiet = sect === 2 && b < 20; // a breath in the middle: no drums for four bars
    if (b >= 2 && !quiet) bar(d, r, b, { k: b % 2 ? 'x......x..x.....' : 'x.........x..o..', s: '....x.......x...', h: b % 4 === 3 ? 'x.o.x.oox.o.x.oo' : 'x.o.x.o.x.o.x.o.', o: b % 8 === 7 ? '..............x.' : '', r: b % 4 === 2 ? '.......o.......o' : '' });
    if (sect === 1 || sect === 3) for (const [bb, s, n, l] of TUNE) if (bb === b % 8) add(d.bus.lead, bell(sect === 3 && bb > 3 ? n - 12 : n, l), d.at(b, s) + r() * 0.012, 0.085, bb % 2 ? 0.3 : -0.3);
    if (sect === 2) for (let s = 0; s < 16; s += 2) add(d.bus.lead, pluck(up[(s / 2) % up.length] + 12, 0.32, 1300), d.at(b, s), 0.05 * r.in(0.6, 1), Math.sin(s) * 0.5);
    if (b % 4 === 3) data(d.bus.fx, r, d.at(b, 13), 0.018, r.sign() * 0.8);
  }
  const bed = mix(stereo(d.sec), [rain(d.loop, 7, 0.06), 1], [vinyl(d.loop, 8, 0.06), 1]);
  return { pair: finishMix(d, { bed, room: 0.34, wow: 0.0019 }), loop: d.loop };
}
function hub2() {
  const d = desk(82, 32, 0.16), r = rng(202), B = d.beat * 4;
  // Am9, D13 (the bright sixth), Fmaj9, Em7, twice; the last turn borrows an E7.
  const CH = [[45, 55, 60, 64, 71], [50, 54, 60, 64, 71], [41, 57, 60, 64, 67], [40, 55, 59, 62, 66], [45, 55, 60, 64, 71], [50, 54, 60, 64, 69], [41, 57, 60, 64, 67], [40, 56, 59, 62, 67]];
  const ARP = [0, 2, 1, 3, 2, 3, 1, 2]; const TUNE = [[0, 4, 76, 1.8], [0, 14, 74, 1], [1, 4, 71, 2.4], [2, 4, 72, 1.6], [2, 12, 76, 1.4], [3, 4, 74, 2.6], [5, 0, 79, 1.6], [5, 8, 78, 1.6], [6, 0, 76, 2.4], [7, 4, 71, 2.6]];
  for (let b = 0; b < 32; b++) {
    const c = CH[b % 8], sect = Math.floor(b / 8), up = c.slice(1), t = d.at(b, 0);
    pad(d.bus.pad, t, up, B * 0.98, 0.03, sect === 3 ? 1050 : 700, b + 50);
    if (sect > 0) { chord(d.bus.keys, r, d.at(b, 3), up.slice(-3), d.beat * 1.2, 0.12, 0.6); chord(d.bus.keys, r, d.at(b, 11), up.slice(0, 3), d.beat * 0.9, 0.09, 0.5); } else chord(d.bus.keys, r, t, up, d.beat * 3, 0.12, 0.55);
    for (let s = 0; s < 16; s += sect === 2 ? 1 : 2) { const n = up[ARP[(sect === 2 ? s : s / 2) % 8] % up.length] + (s >= 8 && b % 2 ? 12 : 0); add(d.bus.lead, pluck(n + 12, 0.24, 900 + 900 * Math.sin((Math.PI * (b % 16)) / 16)), d.at(b, s), 0.052 * (s % 4 ? r.in(0.45, 0.75) : 1), Math.sin(s * 1.3 + b) * 0.6); }
    const m = c[0] < 40 ? c[0] + 12 : c[0]; bass(d.bus.bass, d.at(b, 0), m - (m > 46 ? 12 : 0), d.beat * 1.3, 0.36); bass(d.bus.bass, d.at(b, 6), m - (m > 46 ? 12 : 0), d.beat * 0.6, 0.24); bass(d.bus.bass, d.at(b, 11), m - (m > 46 ? 5 : -7), d.beat * 0.9, 0.22);
    if (!(sect === 0 && b < 4) && !(sect === 2 && b >= 22)) bar(d, r, b, { k: b % 4 === 3 ? 'x.....x...x..o..' : 'x.....x...x.....', s: sect === 0 ? '' : '....x.......x..' + (b % 8 === 7 ? 'o' : '.'), r: sect === 0 ? '....x.......x...' : '..........o.....', h: 'o.x.o.x.o.x.o.xo', c: sect === 3 ? 'o.o.o.o.o.o.o.o.' : '', o: b % 8 === 3 ? '......x.........' : '' });
    if (sect === 1 || sect === 3) for (const [bb, s, n, l] of TUNE) if (bb === b % 8) add(d.bus.lead, bell(n + (sect === 3 ? 12 : 0), l), d.at(b, s) + r() * 0.01, sect === 3 ? 0.05 : 0.08, 0.35 * (bb % 2 ? 1 : -1));
    if (b % 2) data(d.bus.fx, r, d.at(b, 6 + (b % 5)), 0.016, r.sign() * 0.8);
  }
  const bed = mix(stereo(d.sec), [rain(d.loop, 17, 0.035), 1], [vinyl(d.loop, 18, 0.07), 1]);
  return { pair: finishMix(d, { bed, room: 0.36, duckBy: 0.42 }), loop: d.loop };
}
// The job and the fight share this: Dm9, Bbmaj9, Gm9, A7sus to A7, two bars each.
const JOB = [[38, 53, 57, 60, 64], [38, 57, 60, 64, 69], [34, 53, 57, 60, 62], [34, 57, 62, 65, 69], [43, 53, 57, 58, 62], [43, 58, 62, 65, 69], [33, 55, 62, 64, 69], [33, 55, 61, 64, 70]];
const low = (m) => (m > 40 ? m - 12 : m);
function job() {
  const d = desk(88, 32, 0.1), r = rng(303), B = d.beat * 4;
  for (let b = 0; b < 32; b++) {
    const c = JOB[b % 8], sect = Math.floor(b / 8), up = c.slice(1), t = d.at(b, 0);
    pad(d.bus.pad, t, up.slice(0, 3), B * 0.98, 0.034, sect % 2 ? 620 : 460, b + 90);
    if (b % 2 === 0) chord(d.bus.keys, r, d.at(b, 2), up, d.beat * 2.2, 0.105, 0.55); else if (sect) chord(d.bus.keys, r, d.at(b, 6), up.slice(-2), d.beat * 1.2, 0.075, 0.5);
    for (let s = 0; s < 16; s += 2) bass(d.bus.bass, d.at(b, s), low(c[0]) + 12, d.beat * 0.3, 0.13 * (s % 8 === 0 ? 1.35 : s % 4 ? 0.6 : 0.85), 0.6); bass(d.bus.bass, t, low(c[0]), d.beat * 3, 0.2); // the pulse under everything
    bar(d, r, b, { k: b % 2 ? 'x.........o.....' : 'x...............', r: sect === 0 ? '........x.......' : '........x......o', h: sect % 2 ? '..o...o...o..oo.' : '..o...o...o...o.', c: sect >= 2 ? 'o...o...o...o...' : '' }, 0.85);
    if (sect === 1 || sect === 3) { const n = [81, 77, 76, 72, 74, 77, 76, 73][b % 8]; add(d.bus.lead, bell(n, 1.8), d.at(b, b % 2 ? 6 : 4), 0.06, b % 2 ? 0.4 : -0.4); if (b % 4 === 1) add(d.bus.lead, bell(n - 5, 1.4), d.at(b, 12), 0.04, 0.1); }
    if (sect === 2) for (const s of [0, 3, 6, 10, 13]) add(d.bus.lead, pluck(up[(s + b) % 4] + 12, 0.2, 700), d.at(b, s), 0.045, Math.sin(s + b) * 0.6);
    data(d.bus.fx, r, d.at(b, 5 + ((b * 3) % 9)), 0.015, r.sign() * 0.85);
  }
  const bed = mix(stereo(d.sec), [rain(d.loop, 27, 0.028), 1], [vinyl(d.loop, 28, 0.045), 1]);
  return { pair: finishMix(d, { bed, room: 0.42, wow: 0.0013, duckBy: 0.25, level: -21 }), loop: d.loop };
}
function fight() {
  const d = desk(88, 8, 0.1), r = rng(404);
  for (let b = 0; b < 8; b++) {
    const c = JOB[b], up = c.slice(1);
    bar(d, r, b, { k: b % 2 ? 'x..x..x...x..x..' : 'x.....x...x.....', s: b === 7 ? '....x..o....x.xo' : '....x.......x..o', h: 'xoxoxoxoxoxoxoxo', o: '..............x.', c: 'x...x...x...x...' });
    for (let s = 0; s < 16; s++) if (s % 16 !== 15) bass(d.bus.bass, d.at(b, s), low(c[0]) + 12 + (s === 7 || s === 14 ? 12 : 0), d.beat * 0.17, 0.12 * (s % 4 ? 0.7 : 1), 1.8);
    for (let s = 0; s < 16; s++) add(d.bus.lead, pluck(up[[0, 1, 2, 3, 2, 1, 3, 2][s % 8]] + (s % 8 > 3 ? 12 : 0), 0.15, 1100 + 170 * b), d.at(b, s), 0.05 * (s % 4 ? 0.65 : 1), Math.sin(s * 2.1) * 0.65);
    pad(d.bus.pad, d.at(b, 0), [low(c[0]) + 12, up[0]], d.beat * 3.9, 0.026, 520, b + 140);
  }
  return { pair: finishMix(d, { room: 0.22, duckBy: 0.45, wow: 0.0013, level: -22, top: 12000 }), loop: d.loop, rate: '112k' };
}

export const TRACKS = { hub1, hub2, job, fight };
