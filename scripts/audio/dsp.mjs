// The audio studio's parts (2026-12-24): plain signal code in Node, no packages. scripts/audio/render.mjs uses it to make the
// fight sounds (sfx.mjs) and the music (music.mjs) as files; the game only plays them (ui/sound.js, ui/music.js).
// A sound is a pair of Float32Arrays, [left, right], at 48 kHz. Everything is seeded: the same code gives the same file.
import { spawnSync } from 'node:child_process';

export const SR = 48000;
export const TAU = Math.PI * 2;
export const db = (x) => 10 ** (x / 20);
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const len = (sec) => Math.max(1, Math.round(sec * SR));
export const stereo = (sec) => [new Float32Array(len(sec)), new Float32Array(len(sec))];

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.in = (lo, hi) => lo + f() * (hi - lo);
  f.sign = () => f() * 2 - 1;
  return f;
}

/** Fill a mono buffer from a function of the time in seconds. */
export function gen(sec, f) { const o = new Float32Array(len(sec)); for (let i = 0; i < o.length; i++) o[i] = f(i / SR, i); return o; }
export const noise = (sec, r) => gen(sec, () => r.sign());
/** Pink-ish noise (Kellet's filter): less hiss, more body. */
export function pink(sec, r) { let a = 0, b = 0, c = 0; return gen(sec, () => { const w = r.sign(); a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; return (a + b + c + w * 0.1848) * 0.22; }); }

/** Attack then an exponential fall: `d` is the time to fall 60 dB. */
export const ad = (a, d) => (t) => (t < 0 ? 0 : t < a ? t / a : Math.exp((-6.9 * (t - a)) / d));
/** A pitch or cutoff that falls from `a` to `b`, fast first. */
export const fall = (a, b, tc) => (t) => b + (a - b) * Math.exp(-t / tc);

export const env = (x, f) => { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) o[i] = x[i] * f(i / SR); return o; };
export const gain = (x, g) => x.map((v) => v * g);

/** State-variable filter (trapezoidal, stable when swept). cut: Hz or a function of time; mode lp, hp or bp. */
export function filt(x, mode, cut, q = 0.707) {
  const o = new Float32Array(x.length); const fn = typeof cut === 'function' ? cut : null; const k = 1 / q;
  let s1 = 0, s2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
  const set = (hz) => { g = Math.tan((Math.PI * clamp(hz, 15, SR * 0.46)) / SR); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; };
  if (!fn) set(cut);
  for (let i = 0; i < x.length; i++) {
    if (fn && !(i & 15)) set(fn(i / SR));
    const v3 = x[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
    s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    o[i] = mode === 'lp' ? v2 : mode === 'bp' ? v1 * k : x[i] - k * v1 - v2;
  }
  return o;
}
export const lp = (x, c, q) => filt(x, 'lp', c, q);
export const hp = (x, c, q) => filt(x, 'hp', c, q);
export const bp = (x, c, q) => filt(x, 'bp', c, q);

/** Warm clipping. */
export const drive = (x, k) => { const n = Math.tanh(k); return x.map((v) => Math.tanh(v * k) / n); };
/** Fewer bits and a slower clock: the digital grit. Smoothed after by the caller. */
export function crush(x, bits, hold) { const o = new Float32Array(x.length), q = 2 ** (bits - 1); let v = 0, c = 0; for (let i = 0; i < x.length; i++) { c += 1; if (c >= hold) { c -= hold; v = Math.round(x[i] * q) / q; } o[i] = v; } return o; }

/** An oscillator. f: Hz or a function of time. saw and square are band-limited (polyBLEP). */
export function osc(sec, type, f, phase = 0) {
  const fn = typeof f === 'function' ? f : () => f; let p = phase; const blep = (t, dt) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };
  return gen(sec, (t) => {
    const dt = fn(t) / SR; let v;
    if (type === 'sine') v = Math.sin(TAU * p);
    else if (type === 'tri') v = 1 - 4 * Math.abs(p - 0.5);
    else if (type === 'saw') v = 2 * p - 1 - blep(p, dt);
    else v = (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt);
    p = (p + dt) % 1; return v;
  });
}
/** Two-operator FM: `ratio` is the modulator over the carrier, `index` a function of time. */
export function fm(sec, f, ratio, index) { const fn = typeof f === 'function' ? f : () => f; let c = 0, m = 0; return gen(sec, (t) => { const hz = fn(t); c += (TAU * hz) / SR; m += (TAU * hz * ratio) / SR; return Math.sin(c + index(t) * Math.sin(m)); }); }

/** Struck things: a handful of ringing modes, [Hz, loudness, seconds to die], each a hair off so no two strikes match. */
export function modes(sec, list, r, off = 0.012) { const o = new Float32Array(len(sec)); for (const [f, a, d] of list) { const hz = f * (1 + r.sign() * off), ph = r() * TAU; for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += Math.sin(TAU * hz * t + ph) * a * Math.exp((-6.9 * t) / d) * Math.min(1, t * 4000); } } return o; }

/** Add x (mono or a pair) into a pair at `at` seconds, at a loudness and a place (-1 left to 1 right). */
export function add(out, x, at = 0, g = 1, pan = 0) {
  const pair = Array.isArray(x), l = pair ? x[0] : x, r = pair ? x[1] : x; const from = Math.round(at * SR);
  const gl = g * (pair ? Math.min(1, 1 - pan) : Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2), gr = g * (pair ? Math.min(1, 1 + pan) : Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2);
  const n = Math.min(l.length, out[0].length - from);
  for (let i = Math.max(0, -from); i < n; i++) { out[0][from + i] += l[i] * gl; out[1][from + i] += r[i] * gr; }
  return out;
}
export const both = (p, f) => [f(p[0], 0), f(p[1], 1)];

/** A room: early bounces, then eight delay lines feeding each other through a Hadamard mix, each darker as it goes round. */
export function reverb(x, { time = 1, size = 1, damp = 5000, pre = 0.008, early = 0.5, low = 120 } = {}) {
  const [L, R] = x, n = L.length, out = [new Float32Array(n), new Float32Array(n)];
  const D = [1031, 1327, 1523, 1801, 2053, 2311, 2647, 2939].map((d) => Math.round(d * size));
  const lines = D.map((d) => new Float32Array(d)), at = new Int32Array(8), st = new Float32Array(8), g = D.map((d) => 10 ** ((-3 * d) / (time * SR)));
  const k = 1 - Math.exp((-TAU * damp) / SR), p = Math.round(pre * SR);
  const E = [[0.0043, 0.8, 0], [0.0071, 0.7, 1], [0.0113, 0.6, 0], [0.0167, 0.5, 1], [0.0229, 0.42, 0], [0.0311, 0.34, 1]].map(([t, a, c]) => [Math.round(t * size * SR), a * early, c]);
  const v = new Float32Array(8);
  for (let i = 0; i < n; i++) {
    const a = i >= p ? L[i - p] : 0, b = i >= p ? R[i - p] : 0;
    for (let j = 0; j < 8; j++) { st[j] += k * (lines[j][at[j]] - st[j]); v[j] = st[j] * g[j]; }
    out[0][i] = (v[0] - v[2] + v[4] - v[6]) * 0.5; out[1][i] = (v[1] - v[3] + v[5] - v[7]) * 0.5;
    for (let s = 1; s < 8; s <<= 1) for (let j = 0; j < 8; j++) if (!(j & s)) { const q = v[j], w = v[j | s]; v[j] = q + w; v[j | s] = q - w; }
    for (let j = 0; j < 8; j++) { lines[j][at[j]] = (j & 1 ? b : a) * 0.5 + v[j] * 0.35355; at[j] = (at[j] + 1) % D[j]; }
    for (const [t, e, c] of E) if (i >= t + p) out[c][i] += (c ? R : L)[i - t - p] * e;
  }
  return low ? both(out, (y) => hp(y, low)) : out;
}
/** Dry plus room. */
export const inRoom = (x, wet, o) => { const r = reverb(x, o); return both(x, (d, c) => d.map((v, i) => v + r[c][i] * wet)); };

/** A stereo echo that darkens each time round. */
export function echo(x, sec, fb, wet, cut = 2500) { const n = x[0].length, d = len(sec), out = both(x, (y) => Float32Array.from(y)), wetB = stereo(n / SR); const k = 1 - Math.exp((-TAU * cut) / SR); let sl = 0, sr = 0; for (let i = d; i < n; i++) { sl += k * (x[1][i - d] * 0.6 + x[0][i - d] * 0.4 + wetB[1][i - d] * fb - sl); sr += k * (x[0][i - d] * 0.6 + x[1][i - d] * 0.4 + wetB[0][i - d] * fb - sr); wetB[0][i] = sl; wetB[1][i] = sr; out[0][i] += sl * wet; out[1][i] += sr * wet; } return out; }

/** Read a recording (any format ffmpeg knows) as mono. */
export function load(file) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); if (r.status) throw new Error(String(r.stderr)); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3))); }
/** The same recording played faster (higher) or slower. */
export function rate(x, k) { const o = new Float32Array(Math.floor((x.length - 1) / k)); for (let i = 0; i < o.length; i++) { const p = i * k, j = Math.floor(p); o[i] = x[j] + (x[j + 1] - x[j]) * (p - j); } return o; }
export const peak = (p) => { let m = 0; for (const c of p) for (const v of c) m = Math.max(m, Math.abs(v)); return m; };

/** A low shelf (the audio cookbook's): everything under `hz` up or down by `d` dB. */
export function shelf(x, hz, d) {
  const A = 10 ** (d / 40), w = (TAU * hz) / SR, c = Math.cos(w), al = (Math.sin(w) / 2) * Math.SQRT2, q = 2 * Math.sqrt(A) * al;
  const a0 = A + 1 + (A - 1) * c + q, b0 = (A * (A + 1 - (A - 1) * c + q)) / a0, b1 = (2 * A * (A - 1 - (A + 1) * c)) / a0, b2 = (A * (A + 1 - (A - 1) * c - q)) / a0, a1 = (-2 * (A - 1 + (A + 1) * c)) / a0, a2 = (A + 1 + (A - 1) * c - q) / a0;
  const o = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y; }
  return o;
}
/** A phone's speaker has nothing under about 200 Hz: thin the deepest part and put its overtones where a phone can play them. */
export function carry(x, amount = 1) {
  const deep = lp(x, 130), m = deep.reduce((a, v) => Math.max(a, Math.abs(v)), 1e-6);
  const over = lp(hp(hp(deep.map((v) => { const u = (v / m) * 5; return Math.tanh(u + 0.4 * u * Math.abs(u)) * m; }), 210), 210), 1200);
  return shelf(x, 170, -8 * amount).map((v, i) => v + over[i] * 0.55 * amount);
}

/** Finish a sound: carried to small speakers, warm clip, set the peak, cut the silent end, fade the last 30 ms, no click at the start. */
export function finish(p, { push = 1, top = -1.5, floor = -60, deep = 1 } = {}) {
  if (deep) p = both(p, (c) => carry(c, deep));
  const m = peak(p) || 1; let o = both(p, (c) => drive(c.map((v) => v / m), push)); const g = db(top) / peak(o); o = both(o, (c) => gain(c, g));
  let end = o[0].length - 1; const f = db(floor); while (end > SR * 0.05 && Math.abs(o[0][end]) < f && Math.abs(o[1][end]) < f) end--;
  const n = Math.min(o[0].length, end + len(0.03)), z = len(0.03);
  return both(o, (c) => { const y = c.slice(0, n); for (let i = 0; i < z; i++) y[n - 1 - i] *= i / z; for (let i = 0; i < 24; i++) y[i] *= i / 24; return y; });
}

/** Write a pair as an MP3 (q: LAME's variable quality, 0 best; or a fixed rate such as '64k'). */
export function mp3(p, file, q = 4) {
  const n = p[0].length, b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { b[2 * i] = p[0][i]; b[2 * i + 1] = p[1][i]; }
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', ...(typeof q === 'string' ? ['-b:a', q] : ['-q:a', String(q)]), '-joint_stereo', '1', file], { input: Buffer.from(b.buffer) });
  if (r.status) throw new Error(String(r.stderr));
}
