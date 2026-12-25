// The fight's sounds (2026-12-24), each built in layers: a transient, a body, a low end, a mechanism, and the street around it.
// Hits, steps and falls carry recordings underneath (Oculus Audio Pack 01, CC BY 4.0; src/ui/sounds/LICENSE.md); everything else is
// made here. `SFX[name]` is a list of takes; the game plays them in turn, so no two shots in a row are the same file.
import {
  SR, TAU, rng, stereo, gen, noise, pink, ad, fall, env, lp, hp, bp, drive, crush, osc, fm, modes, add, both, reverb, inRoom, echo, load, rate, finish, mtof,
} from './dsp.mjs';

const SRC = new URL('../../docs/mockups/2026-12-11-fight-sound/sounds/', import.meta.url).pathname;
const cache = {};
export const used = new Set();
const rec = (name, k = 1) => { used.add(name); cache[name] ??= load(`${SRC}${name}.mp3`); return k === 1 ? cache[name] : rate(cache[name], k); };

// The street: hard walls close by, wet ground, a darker tail behind.
const street = (x, wet = 0.35, time = 0.9) => inRoom(x, wet, { time, size: 1.15, damp: 3600, early: 0.9, pre: 0.012 });
const close = (x, wet = 0.2) => inRoom(x, wet, { time: 0.35, size: 0.6, damp: 5200, early: 0.8, pre: 0.004 });
/** The shot coming back off the buildings across the road. */
const slap = (out, src, taps) => { for (const [t, g, pan, cut] of taps) add(out, lp(src, cut), t, g, pan); };

const thump = (sec, hi, lo, tc, d) => env(osc(sec, 'sine', fall(hi, lo, tc)), ad(0.001, d));
/** Metal on metal: a slide, a latch, a pump. */
const latch = (r, pitch = 1, d = 0.05) => { const n = env(bp(noise(0.12, r), 3400 * pitch, 1.2), ad(0.0005, d)); const m = modes(0.12, [[2150 * pitch, 0.5, d], [3480 * pitch, 0.4, d * 0.8], [5230 * pitch, 0.3, d * 0.6], [7710 * pitch, 0.15, d * 0.4]], r); return n.map((v, i) => v * 0.9 + m[i] * 0.55); };
/** A shell on concrete: three or four small bright bounces, closer each time. */
const shell = (out, r, at, g, pan, low = 1) => { let t = at, gap = r.in(0.1, 0.13); for (let i = 0; i < 4; i++) { add(out, modes(0.16, [[4210 * low, 0.6, 0.12], [6730 * low, 0.4, 0.09], [9120 * low, 0.25, 0.06]], r, 0.03), t, g * 0.62 ** i, pan); t += gap; gap *= 0.62; } };

/**
 * A gunshot. crack: the bright snap; blast: the hot gas, a burst of noise whose top falls away; punch: the hit in the chest;
 * then a trace of the coil that makes it this city's gun and not ours.
 */
function shot(r, { sec = 0.9, crack = 1, body = 1, low = 1, hi = 9000, lo = 700, blast = 0.16, sub = [170, 46], coil = 0.12, coilHz = 1900, k = 2.4 } = {}) {
  const out = stereo(sec);
  const snap = hp(gen(0.03, (t) => (t < 0.0004 ? 1 : 0) * 1.4 + r.sign() * Math.exp(-t / 0.0022)), 1300);
  const gas = drive(env(lp(pink(sec, r).map((v) => v * 2.6), fall(hi * r.in(0.92, 1.08), lo, 0.028), 0.8), ad(0.0008, blast)), k);
  const boom = drive(thump(sec, sub[0] * r.in(0.96, 1.05), sub[1], 0.022, blast * 1.35), 1.8);
  const mid2 = env(bp(pink(sec, r), 420, 0.9), ad(0.002, blast * 1.5));
  add(out, snap, 0, 0.85 * crack); add(out, gas, 0, 0.8 * body); add(out, boom, 0.001, 0.95 * low); add(out, mid2, 0.002, 1.9 * body); add(out, env(bp(noise(0.2, r), 1350, 0.8), ad(0.0006, blast * 0.55)), 0.0005, 0.55 * crack);
  if (coil) add(out, env(lp(osc(0.14, 'saw', fall(coilHz, 160, 0.02)), fall(5200, 500, 0.03), 3), ad(0.001, 0.12)), 0.002, coil);
  return [out, gas];
}
/** The recoil's machinery and the street's answer, on top of a shot. */
const around = (out, gas, r, { slide = 0.1, taps = 1, casing = 0.05 } = {}) => {
  slap(out, gas, [[0.061, 0.2 * taps, -0.7, 2400], [0.097, 0.15 * taps, 0.75, 1700], [0.168, 0.1 * taps, -0.3, 1100]]);
  if (slide) { add(out, latch(r, 1), 0.045, slide, 0.1); add(out, latch(r, 0.78), 0.088, slide * 0.8, 0.1); }
  if (casing) shell(out, r, r.in(0.27, 0.32), casing, 0.35);
  return out;
};

const pistol = (seed) => { const r = rng(seed); const [o, g] = shot(r, { sec: 1.1, blast: 0.17, sub: [185, 50] }); return finish(street(around(o, g, r, { slide: 0.1, casing: 0.045 }), 0.42, 1), { push: 1.6 }); };
const burst = (seed, n, gap, o2 = {}) => {
  const r = rng(seed), out = stereo(n * gap + 1.15);
  for (let i = 0; i < n; i++) { const [o, g] = shot(r, { sec: 0.5, blast: 0.11, hi: 10500, lo: 900, sub: [150, 55], coil: 0.16, coilHz: 2500 + i * 90, k: 2.8, ...o2 }); add(out, around(o, g, r, { slide: 0.06, taps: 0.7, casing: 0 }), i * gap + r.in(-0.003, 0.003), i ? r.in(0.8, 0.95) : 1, r.in(-0.06, 0.06)); }
  for (let i = 0; i < Math.min(n, 4); i++) shell(out, r, 0.26 + i * gap * 1.1, 0.03, 0.2 + i * 0.1);
  return finish(street(out, 0.36, 0.95), { push: 1.6 });
};
const sniper = () => {
  const r = rng(71); const [o, g] = shot(r, { sec: 2.7, crack: 1.25, blast: 0.42, hi: 12000, lo: 320, sub: [120, 31], low: 1.25, coil: 0.14, coilHz: 3200, k: 3 });
  // Out over the roofs: the report rolls back from further and further off.
  slap(o, g, [[0.14, 0.24, -0.8, 1700], [0.27, 0.2, 0.8, 1100], [0.46, 0.15, -0.5, 750], [0.74, 0.1, 0.5, 520]]);
  add(o, latch(r, 0.7, 0.08), 0.62, 0.1, 0.1); add(o, latch(r, 0.85, 0.07), 0.78, 0.09, 0.1);
  return finish(inRoom(o, 0.5, { time: 2.2, size: 1.8, damp: 2300, early: 0.7, pre: 0.03 }), { push: 1.7 });
};
const shotgun = (seed) => {
  const r = rng(seed); const [o, g] = shot(r, { sec: 1.7, crack: 0.8, blast: 0.32, hi: 7000, lo: 380, sub: [135, 36], low: 1.35, coil: 0.06, k: 3.4 });
  add(o, env(hp(pink(0.3, r), 2200), ad(0.004, 0.2)), 0.012, 1.1); // the pellets, a breath behind the blast
  slap(o, g, [[0.075, 0.2, -0.7, 1800], [0.13, 0.16, 0.7, 1200]]);
  add(o, latch(r, 0.62, 0.09), 0.5, 0.2, 0.05); add(o, env(bp(noise(0.1, r), 1700, 1.5), ad(0.03, 0.08)), 0.53, 0.18, 0.05); add(o, latch(r, 0.74, 0.08), 0.64, 0.24, 0.05);
  shell(o, r, 0.85, 0.05, 0.4, 0.55);
  return finish(street(o, 0.36, 1.1), { push: 1.7 });
};
const theirs = (seed) => { const r = rng(seed); const [o, g] = shot(r, { sec: 1, crack: 0.65, hi: 5200, lo: 520, blast: 0.15, sub: [150, 44], coil: 0.26, coilHz: 1150 }); return finish(street(around(o, g, r, { slide: 0.05, casing: 0 }), 0.45, 0.8), { push: 1.4 }); };

const bowLoose = (seed) => {
  const r = rng(seed), out = stereo(0.7);
  add(out, env(bp(pink(0.4, r), fall(3400, 700, 0.07), 1.1), ad(0.012, 0.3)), 0.02, 2.6, 0.1); // the air
  add(out, rec('whs1', r.in(0.95, 1.1)), 0, 0.5);
  add(out, thump(0.2, 190, 70, 0.02, 0.12), 0, 0.75); // the limbs snapping home
  add(out, env(bp(noise(0.06, r), 1500, 1.4), ad(0.0005, 0.035)), 0, 0.9);
  add(out, env(osc(0.3, 'saw', fall(230, 120, 0.05)).map((v) => v * 0.5), ad(0.002, 0.09)), 0.002, 0.2); // a short buzz, never a note
  return finish(close(out, 0.18));
};
const arrowHit = (seed) => {
  const r = rng(seed), out = stereo(0.7);
  add(out, rec('punch2', r.in(1.05, 1.2)), 0, 0.75); add(out, env(bp(noise(0.05, r), 2400, 1.2), ad(0.0004, 0.03)), 0, 1.1);
  add(out, modes(0.25, [[310, 0.8, 0.1], [545, 0.5, 0.08], [930, 0.35, 0.05]], r), 0.001, 0.5); add(out, thump(0.2, 140, 55, 0.02, 0.14), 0, 0.7);
  add(out, env(gen(0.25, (t) => Math.sin(TAU * 62 * t) * r.sign()), ad(0.005, 0.18)), 0.03, 0.12, 0.15); // the shaft shivering
  return finish(close(out, 0.2), { push: 1.3 });
};
const beam = () => {
  const r = rng(91), out = stereo(1.15), hold = (t) => Math.min(1, t / 0.012) * (t < 0.52 ? 1 : Math.exp(-(t - 0.52) / 0.07));
  for (const [hz, pan, g] of [[110, -0.5, 0.5], [110.9, 0.5, 0.5], [220.7, -0.2, 0.28], [329.4, 0.3, 0.2]]) add(out, env(lp(osc(1, 'saw', (t) => hz * (1 + 0.004 * Math.sin(TAU * 27 * t))), (t) => 700 + 3400 * Math.exp(-t / 0.09) + 500 * Math.sin(TAU * 13 * t), 1.6), hold), 0, g, pan);
  add(out, env(bp(noise(1, r), (t) => 4200 - 1200 * t, 2.2), (t) => hold(t) * (0.55 + 0.45 * Math.sin(TAU * 60 * t))), 0, 0.3);
  add(out, env(fm(0.25, fall(3200, 420, 0.03), 1.51, () => 2.2), ad(0.001, 0.16)), 0, 0.42); add(out, thump(0.35, 160, 50, 0.03, 0.26), 0, 0.85);
  return finish(street(out, 0.28, 0.7), { push: 1.5 });
};
const bank = (seed) => {
  const r = rng(seed), out = stereo(1), f = r.in(0.94, 1.08);
  add(out, env(lp(osc(0.3, 'square', fall(2700 * f, 330, 0.035)), fall(7000, 900, 0.06), 4), ad(0.0008, 0.2)), 0, 0.5, -0.25);
  add(out, env(fm(0.5, fall(1900 * f, 1240 * f, 0.1), 2.76, fall(3, 0.2, 0.05)), ad(0.001, 0.4)), 0.012, 0.35, 0.3); add(out, thump(0.2, 150, 60, 0.02, 0.14), 0, 0.8);
  return finish(street(out, 0.4, 0.9), { push: 1.3 });
};

const step = () => { const r = rng(5), out = stereo(0.85); [0, 0.14, 0.28].forEach((t, i) => { add(out, rec(i % 2 ? 'step2' : 'step1', 0.9 + i * 0.05), t, 0.75 + i * 0.12, i % 2 ? 0.12 : -0.12); add(out, thump(0.1, 110, 60, 0.02, 0.07), t, 0.4); add(out, env(hp(noise(0.1, r), 3500), ad(0.004, 0.06)), t + 0.02, 0.1); }); add(out, rec('gear', 1.25), 0.02, 0.32); return finish(close(out, 0.22)); };
const flurry = (seed) => {
  const r = rng(seed), out = stereo(1);
  for (let i = 0; i < 5; i++) { const t = i * 0.105 + r.in(-0.006, 0.006), p = r.in(0.92, 1.12), pan = i % 2 ? 0.22 : -0.22; add(out, env(bp(pink(0.09, r), (u) => 500 + 24000 * u, 1.3), (u) => Math.sin(Math.PI * Math.min(1, u / 0.09)) ** 2), t - 0.03, 1.2, -pan); add(out, modes(0.14, [[610 * p, 0.9, 0.06], [1170 * p, 0.8, 0.045], [1890 * p, 0.55, 0.03], [3260 * p, 0.35, 0.018]], r), t + 0.055, 0.6 + i * 0.07, pan); add(out, env(bp(noise(0.03, r), 2600 * p, 1), ad(0.0003, 0.012)), t + 0.055, 0.8, pan); }
  return finish(close(out, 0.24), { push: 1.2 });
};
const swing = (seed) => { const r = rng(seed), out = stereo(0.45); add(out, env(bp(pink(0.3, r), (t) => 350 + 2400 * Math.sin(Math.PI * Math.min(1, t / 0.24)) ** 2, 1.4), (t) => Math.sin(Math.PI * Math.min(1, t / 0.24)) ** 1.6), 0, 2.4); add(out, rec(seed % 2 ? 'whs2' : 'whm1', 1), 0.02, 0.4); return finish(close(out, 0.12)); };

/** A blow that lands: a recording for the skin and cloth, a tight knock for the bone, a low end you feel on headphones. */
const blow = (seed, name, { k = 1, low = 0.7, sub = [130, 48], crackle = 0, sec = 0.7, push = 1.5 } = {}) => {
  const r = rng(seed), out = stereo(sec); add(out, rec(name, k * r.in(0.97, 1.03)), 0, 0.8); add(out, bp(rec(name, k), 900, 0.6), 0, 1.3); add(out, env(bp(pink(0.2, r), 620, 0.8), ad(0.0008, 0.09)), 0, 1.5); add(out, thump(0.35, sub[0], sub[1], 0.025, 0.22), 0, low); add(out, env(bp(noise(0.05, r), 1900, 0.9), ad(0.0004, 0.02)), 0, 0.55);
  if (crackle) add(out, rec('bones', 1.1), 0.01, crackle);
  return finish(close(out, 0.16), { push });
};
const hitUs = (seed, name, voice, k) => { const out = stereo(0.85); add(out, blow(seed, name, { low: 0.95, sub: [105, 40], sec: 0.8 }), 0, 0.85); add(out, lp(rec(voice, k), 5200), 0.045, 0.42); return finish(close(out, 0.1), { push: 1.2 }); };
const crit = () => {
  const r = rng(33), out = stereo(1.9); add(out, rec('hardest', 0.95), 0, 0.8); add(out, bp(rec('hardest', 0.95), 850, 0.6), 0, 1.6); add(out, env(bp(pink(0.5, r), 520, 0.8), ad(0.001, 0.2)), 0, 2.4); add(out, rec('bones', 0.9), 0.012, 0.6); add(out, drive(thump(1.2, 120, 29, 0.06, 0.95), 1.6), 0, 1);
  add(out, env(hp(noise(0.03, r), 2400), ad(0.0003, 0.02)), 0, 0.7);
  for (const [f, g, pan] of [[mtof(81), 0.1, -0.5], [mtof(81) * 1.007, 0.1, 0.5], [mtof(88), 0.05, 0]]) add(out, env(osc(1.6, 'sine', f), ad(0.004, 1.3)), 0.02, g, pan); // the ringing in the ears
  return finish(inRoom(out, 0.42, { time: 1.6, size: 1.4, damp: 2600 }), { push: 1.6 });
};
const crack = (seed) => {
  const r = rng(seed), out = stereo(1.1), p = r.in(0.93, 1.08); add(out, rec(seed % 2 ? 'metal1' : 'metal2', p), 0, 0.6);
  add(out, modes(1, [[523 * p, 0.7, 0.5], [1187 * p, 0.6, 0.42], [1963 * p, 0.5, 0.3], [2871 * p, 0.4, 0.22], [4390 * p, 0.3, 0.14]], r), 0, 0.42); add(out, thump(0.2, 200, 70, 0.02, 0.13), 0, 0.7);
  for (let i = 0; i < 7; i++) add(out, modes(0.08, [[r.in(2500, 6500), 0.6, 0.05]], r), 0.02 + r() * 0.16, 0.14, r.sign() * 0.6); // bits of plate falling away
  return finish(street(out, 0.24, 0.6), { push: 1.3 });
};
const miss = (seed) => {
  const r = rng(seed), out = stereo(0.6), d = seed % 2 ? 1 : -1, f = r.in(0.9, 1.15); // past the ear, one side to the other
  const s = env(bp(noise(0.3, r), (t) => (1400 + 3600 / (1 + Math.exp((t - 0.09) * 55))) * f, 3.5), (t) => Math.exp(-(((t - 0.085) / 0.045) ** 2)));
  const l = s.map((v, i) => v * (0.5 - 0.42 * d * Math.tanh((i / SR - 0.085) * 28))), rr = s.map((v, i) => v * (0.5 + 0.42 * d * Math.tanh((i / SR - 0.085) * 28)));
  add(out, [l, rr], 0, 1.6); add(out, env(hp(noise(0.02, r), 3000), ad(0.0003, 0.008)), 0.07, 0.25, 0); add(out, env(pink(0.2, r), ad(0.001, 0.09)), 0.13, 0.35, d * 0.5); // and into the brick
  return finish(street(out, 0.3, 0.6));
};
const ricochet = (seed) => {
  const r = rng(seed), out = stereo(1.1), f = r.in(0.85, 1.2); add(out, env(bp(noise(0.05, r), 3200, 1), ad(0.0003, 0.03)), 0, 1.1, -0.2);
  add(out, modes(0.3, [[2310 * f, 0.6, 0.2], [3740 * f, 0.5, 0.14], [5920 * f, 0.3, 0.08]], r), 0, 0.4, -0.2);
  const whine = env(fm(0.7, (t) => (900 + 2300 * Math.exp(-t / 0.22)) * f * (1 + 0.02 * Math.sin(TAU * 31 * t)), 1.003, () => 0.9), (t) => Math.min(1, t / 0.02) * Math.exp(-t / 0.15));
  add(out, [whine.map((v, i) => v * Math.max(0, 0.9 - (i / SR) * 1.6)), whine.map((v, i) => v * Math.min(0.9, 0.25 + (i / SR) * 2))], 0.012, 0.42);
  return finish(street(out, 0.4, 1));
};
/** A body going down: knees, then the rest, cloth and gear with it. */
const fallDown = (seed, voice) => {
  const r = rng(seed), out = stereo(1.5), t0 = voice ? 0.24 : 0; if (voice) add(out, lp(rec(voice, 0.94), 4800), 0, 0.6);
  add(out, rec('gear', 1.05), t0, 0.35); add(out, thump(0.2, 105, 50, 0.03, 0.14), t0 + 0.03, 0.55); add(out, rec('wooddrop', r.in(0.78, 0.88)), t0 + 0.16, 0.95); add(out, env(bp(pink(0.3, r), 480, 0.8), ad(0.002, 0.13)), t0 + 0.165, 2); add(out, thump(0.4, 92, 38, 0.04, 0.3), t0 + 0.17, 1); add(out, env(lp(pink(0.4, r), 1500), ad(0.004, 0.22)), t0 + 0.17, 0.9); add(out, rec(seed % 2 ? 'casing1' : 'casing2', 0.8), t0 + 0.3, 0.12, 0.4);
  return finish(close(out, 0.24), { push: 1.3 });
};

const zap = (r, sec, dense = 90) => { let on = 0; return hp(gen(sec, () => { if (r() < dense / SR) on = 1; on *= 0.994; return on * r.sign(); }), 900); }; // broken arcs of current
const pin = () => { const r = rng(14), out = stereo(0.95); add(out, rec('punch2', 1.15), 0, 0.6); add(out, env(bp(noise(0.05, r), 2200, 1), ad(0.0004, 0.03)), 0, 0.7); add(out, thump(0.3, 150, 52, 0.02, 0.18), 0, 0.7); add(out, env(lp(osc(0.7, 'saw', (t) => 86 + 34 * t + 3 * Math.sin(TAU * 11 * t)), 900, 2), (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.2)), 0.05, 0.38); add(out, env(bp(pink(0.6, r), (t) => 500 + 700 * t, 6), (t) => Math.sin(Math.PI * Math.min(1, t / 0.55))), 0.05, 1.4); return finish(close(out, 0.2)); };
const shock = (seed) => { const r = rng(seed), out = stereo(0.75); add(out, env(zap(r, 0.55, 260), ad(0.001, 0.5)), 0, 0.8, -0.25); add(out, env(zap(r, 0.55, 200), ad(0.004, 0.45)), 0.01, 0.7, 0.3); add(out, env(lp(osc(0.5, 'square', (t) => 100 + 6 * Math.sin(TAU * 23 * t)), 1500, 1), ad(0.002, 0.36)), 0, 0.26); add(out, env(hp(noise(0.03, r), 2500), ad(0.0003, 0.015)), 0, 0.9); add(out, thump(0.2, 170, 60, 0.015, 0.12), 0, 0.5); return finish(close(out, 0.2), { push: 1.3 }); };
/** Patched up: an injector's hiss, then two soft glassy notes going up. */
const heal = () => { const r = rng(3), out = stereo(1.5); add(out, env(hp(noise(0.3, r), 3800), (t) => Math.min(1, t / 0.01) * Math.exp(-t / 0.06)), 0, 0.22); [[0.07, 74], [0.17, 81], [0.27, 86]].forEach(([t, m], i) => { add(out, env(fm(1.1, mtof(m), 2, fall(0.9, 0.05, 0.12)), ad(0.006, 0.85)), t, 0.3 - i * 0.05, i * 0.3 - 0.3); }); add(out, env(lp(osc(1, 'tri', mtof(50)), 700), ad(0.05, 0.8)), 0.06, 0.3); return finish(echo(inRoom(out, 0.4, { time: 1.5, damp: 4500 }), 0.14, 0.25, 0.25, 3500), { top: -3 }); };
const alarm = () => { const out = stereo(2.5); const two = (t) => (Math.floor(t / 0.3) % 2 ? 293.7 : 233.1); const shape = (t) => { const u = t % 0.3; return t > 1.8 ? 0 : Math.min(1, u / 0.012) * Math.min(1, (0.3 - u) / 0.03) * (1 - 0.12 * Math.floor(t / 0.6)); }; add(out, env(bp(drive(osc(1.9, 'square', two), 1.5), 950, 0.8), shape), 0, 0.6, -0.15); add(out, env(bp(osc(1.9, 'saw', (t) => two(t) * 1.008), 1500, 1), shape), 0, 0.35, 0.25); add(out, env(osc(1.9, 'sine', (t) => two(t) / 4), shape), 0, 0.35); return finish(inRoom(out, 0.6, { time: 1.8, size: 1.7, damp: 2400, early: 0.9, pre: 0.035 }), { top: -2 }); };

// The interface: short, dry, a little digital.
const blip = (list, { grit = 0.12, sec = 0.5 } = {}) => { const r = rng(8), out = stereo(sec); for (const [t, m, g, d] of list) { add(out, env(fm(0.3, mtof(m), 3, fall(1.4, 0.05, 0.02)), ad(0.001, d)), t, g); add(out, env(hp(noise(0.01, r), 4000), ad(0.0002, 0.005)), t, g * 0.8); if (grit) add(out, crush(env(osc(0.3, 'square', mtof(m - 12)), ad(0.001, d * 0.6)), 5, 6), t, g * grit); } return finish(close(out, 0.18), { top: -3 }); };
const glint = () => { const out = stereo(1.1); for (const [m, t, p] of [[98, 0, -0.4], [103, 0.03, 0.4], [110, 0.05, 0]]) add(out, env(fm(0.9, mtof(m), 1.41, fall(0.8, 0.02, 0.05)), ad(0.002, 0.6)), t, 0.25, p); return finish(inRoom(out, 0.5, { time: 1.2, damp: 8000, low: 900 }), { top: -6 }); };

// The grenades, the ice, the current and the rest of what a fight can do.
const explode = (seed, k = 1) => {
  const r = rng(seed), out = stereo(2.6); add(out, hp(gen(0.04, (t) => (t < 0.0006 ? 1.5 : 0) + r.sign() * Math.exp(-t / 0.004)), 900), 0, 0.9);
  add(out, drive(env(lp(pink(2.4, r).map((v) => v * 3), fall(7500 * k, 170, 0.09), 0.8), ad(0.002, 1.15)), 3), 0, 0.85); add(out, drive(thump(2, 95 * k, 25, 0.09, 1.2), 2), 0, 1.1); add(out, rec('deep1', 0.8), 0, 0.4);
  for (let i = 0; i < 26; i++) add(out, modes(0.07, [[r.in(900, 4200), 0.6, r.in(0.02, 0.05)]], r), 0.18 + r() ** 0.7 * 1.2, r.in(0.02, 0.08), r.sign() * 0.9); // what comes back down
  return finish(inRoom(out, 0.45, { time: 1.9, size: 1.7, damp: 1900, early: 0.8, pre: 0.02 }), { push: 1.9, floor: -46 });
};
const fragToss = () => { const r = rng(21), out = stereo(0.95); add(out, latch(r, 1.2, 0.04), 0, 0.35); [[0.47, 0.8], [0.66, 0.6]].forEach(([t, g], i) => { add(out, modes(0.2, [[840, 0.7, 0.09], [1430, 0.6, 0.07], [2620, 0.4, 0.05]], r, 0.04), t, g * 0.7, 0.1 - i * 0.2); add(out, env(bp(noise(0.04, r), 1200, 1), ad(0.0004, 0.02)), t, g); }); return finish(close(out, 0.25), { top: -4 }); };
const frostToss = () => { const r = rng(22), out = stereo(2.1); add(out, modes(0.25, [[1240, 0.6, 0.14], [2210, 0.5, 0.1], [3650, 0.3, 0.07]], r), 0, 0.5); add(out, env(hp(pink(2, r), fall(2600, 1100, 0.5)), (t) => Math.min(1, t / 0.03) * Math.exp(-t / 0.5)), 0.03, 1.6, -0.2); add(out, env(bp(noise(2, r), fall(6500, 2600, 0.5), 1.2), (t) => Math.min(1, t / 0.06) * Math.exp(-t / 0.4)), 0.03, 0.5, 0.3); add(out, env(lp(pink(2, r), 260), (t) => Math.min(1, t / 0.2) * Math.exp(-t / 0.45)), 0.05, 1.8); return finish(inRoom(out, 0.3, { time: 1.2, damp: 6000 }), { top: -3 }); };
const freeze = () => { const r = rng(23), out = stereo(1.2); for (let i = 0; i < 34; i++) { const t = 0.4 * (i / 34) ** 0.7; add(out, modes(0.18, [[r.in(2600, 7800), 0.6, r.in(0.03, 0.13)]], r), t, r.in(0.06, 0.2), r.sign() * 0.7); if (i % 3 === 0) add(out, env(bp(noise(0.03, r), r.in(1500, 4000), 2), ad(0.0003, 0.012)), t, 0.4, r.sign() * 0.5); } add(out, env(fm(1, fall(620, 990, 0.2), 3.02, () => 0.5), ad(0.12, 0.7)), 0, 0.07); add(out, thump(0.3, 120, 60, 0.03, 0.18), 0.36, 0.5); return finish(inRoom(out, 0.4, { time: 1.3, damp: 8500, low: 400 }), { top: -3 }); };
const breaking = (seed, { n = 40, lo = 2200, hi = 9500, body = 0.7, ice = false } = {}) => { const r = rng(seed), out = stereo(1.5); add(out, rec('glass', ice ? 0.82 : 1), 0, 0.6); add(out, env(hp(noise(0.12, r), 2500), ad(0.0005, 0.07)), 0, 0.8); add(out, thump(0.3, ice ? 160 : 210, 60, 0.02, 0.16), 0, body); for (let i = 0; i < n; i++) add(out, modes(0.25, [[r.in(lo, hi), 0.6, r.in(0.03, 0.2)]], r), r() ** 1.8 * 0.8, r.in(0.04, 0.16), r.sign() * 0.85); return finish(street(out, 0.3, 0.8), { push: 1.2 }); };
const shard = () => { const r = rng(25), out = stereo(0.7); add(out, env(bp(noise(0.2, r), 5200, 3), (t) => Math.sin(Math.PI * Math.min(1, t / 0.16)) ** 2), 0, 0.5); for (let i = 0; i < 10; i++) add(out, modes(0.2, [[r.in(3000, 8800), 0.6, r.in(0.04, 0.12)]], r), 0.16 + r() * 0.12, 0.14, r.sign() * 0.6); add(out, rec('punch2', 1.3), 0.16, 0.4); return finish(close(out, 0.25), { top: -3 }); };
const burn = () => { const r = rng(26), out = stereo(0.9); add(out, env(lp(pink(0.8, r), (t) => 500 + 1900 * Math.sin(Math.PI * Math.min(1, t / 0.5))), (t) => Math.sin(Math.PI * Math.min(1, t / 0.7)) ** 1.3), 0, 2.4); for (let i = 0; i < 16; i++) add(out, env(bp(noise(0.02, r), r.in(1800, 5200), 2), ad(0.0003, 0.008)), 0.05 + r() * 0.5, r.in(0.2, 0.7), r.sign() * 0.6); return finish(close(out, 0.15), { top: -4 }); };
const venom = () => { const r = rng(27), out = stereo(0.8); for (let i = 0; i < 6; i++) add(out, env(osc(0.12, 'sine', (t) => r.in(1, 1.0001) * (230 + i * 34) * (1 + 3.4 * t)), ad(0.004, 0.09)), i * 0.055 + r() * 0.02, 0.4, r.sign() * 0.4); add(out, env(bp(pink(0.6, r), 900, 3), (t) => Math.sin(Math.PI * Math.min(1, t / 0.45))), 0, 0.7); return finish(close(out, 0.2), { top: -5 }); };
const melt = () => { const r = rng(28), out = stereo(1.5); add(out, env(hp(pink(1.4, r), 2400), (t) => Math.min(1, t / 0.04) * Math.exp(-t / 0.4) * (0.6 + 0.4 * r())), 0, 1.6); for (let i = 0; i < 22; i++) add(out, env(osc(0.06, 'sine', r.in(300, 1100)), ad(0.002, 0.03)), r() * 0.9, 0.18, r.sign() * 0.6); return finish(close(out, 0.2), { top: -4 }); };
/** A jam going out: a rising sweep and a burst of data; it fails as a drop and a buzz. */
const jam = () => { const r = rng(29), out = stereo(1); add(out, env(lp(osc(0.35, 'saw', (t) => 180 * 2 ** (t * 9)), 3200, 3), (t) => Math.min(1, t / 0.05) * (t < 0.27 ? 1 : Math.exp(-(t - 0.27) / 0.02))), 0, 0.28); for (let i = 0; i < 12; i++) add(out, crush(env(osc(0.03, 'square', 400 * 2 ** (Math.floor(r() * 9) / 4)), ad(0.001, 0.025)), 4, 5), 0.27 + i * 0.028, 0.2, r.sign() * 0.7); add(out, env(bp(crush(noise(0.35, r), 3, 14), 2600, 0.8), ad(0.002, 0.3)), 0.28, 0.35); return finish(lpPair(close(out, 0.25), 9000), { top: -4 }); };
const lpPair = (p, c) => both(p, (x) => lp(x, c));
const jamFail = () => { const out = stereo(0.6); add(out, env(lp(osc(0.45, 'square', (t) => 330 * 2 ** (-t * 3)), 1400, 2), (t) => (Math.floor(t / 0.05) % 2 ? 0.25 : 1) * Math.exp(-t / 0.16)), 0, 0.4); return finish(close(out, 0.2), { top: -5 }); };
const jump = () => { const r = rng(30), out = stereo(1.3); add(out, env(zap(r, 0.4, 150), (t) => Math.min(1, t / 0.3)), 0, 0.5, -0.4); add(out, env(osc(0.37, 'saw', (t) => 90 + 700 * t * t), (t) => t * 1.6), 0, 0.18); add(out, shock(31), 0.36, 0.75, 0.1); add(out, drive(thump(0.5, 130, 42, 0.03, 0.35), 1.5), 0.36, 0.9); return finish(street(out, 0.25, 0.8), { push: 1.3 }); };
const dome = () => { const r = rng(32), out = stereo(0.95); add(out, modes(0.8, [[392, 0.7, 0.6], [588, 0.45, 0.5], [1003, 0.3, 0.35], [1740, 0.2, 0.2]], r, 0.003), 0.03, 0.4); add(out, env(bp(noise(0.3, r), (t) => 600 + 7000 * t, 2), ad(0.05, 0.2)), 0, 0.5); add(out, thump(0.3, 170, 70, 0.02, 0.18), 0.03, 0.6); return finish(close(out, 0.3), { top: -4 }); };
const rush = () => { const r = rng(9), out = stereo(1); for (const t of [0, 0.42]) { add(out, drive(thump(0.3, 88, 42, 0.03, 0.2), 1.6), t, 0.95); add(out, drive(thump(0.3, 70, 38, 0.03, 0.18), 1.4), t + 0.14, 0.65); for (const [u, g] of [[0, 1], [0.14, 0.7]]) add(out, env(lp(pink(0.2, r), 700), ad(0.003, 0.08)), t + u, 1.6 * g); } return finish(close(out, 0.15), { top: -2, deep: 1.8 }); };
const door = () => { const r = rng(34), out = stereo(1.6); add(out, rec('wooddrop', 0.7), 0, 0.7); add(out, rec('kick2', 0.8), 0, 0.6); add(out, modes(1.2, [[93, 1, 0.7], [187, 0.6, 0.5], [311, 0.5, 0.4], [743, 0.3, 0.25]], r), 0, 0.5); add(out, drive(thump(0.6, 120, 36, 0.04, 0.45), 1.6), 0, 1); return finish(inRoom(out, 0.45, { time: 1.4, size: 1.5, damp: 2200 }), { push: 1.4 }); };
const van = () => { const r = rng(35), out = stereo(1.9); const e = (t) => Math.min(1, t / 0.5) * (t < 0.95 ? 1 : Math.exp(-(t - 0.95) / 0.22)); const hz = (t) => 38 + 26 * Math.min(1, t / 0.7) - 18 * Math.max(0, t - 0.8); add(out, env(lp(drive(osc(1.8, 'saw', hz), 2), 420, 1), e), 0, 0.7); add(out, env(bp(osc(1.8, 'saw', (t) => hz(t) * 12.02), 900, 3), e), 0, 0.22); add(out, env(bp(noise(1.8, r), 1900, 1), (t) => Math.exp(-(((t - 0.92) / 0.13) ** 2))), 0, 0.45); add(out, env(pink(1.8, r), (t) => e(t) * 0.5), 0, 0.9); add(out, rec('gear', 0.8), 1.15, 0.4); add(out, thump(0.3, 110, 50, 0.03, 0.2), 1.2, 0.7); return finish(street(out, 0.3, 0.9), { push: 1.2, top: -3 }); };
const special = () => { const r = rng(36), out = stereo(1.8); add(out, env(bp(pink(1.7, r), (t) => 250 + 2600 * t, 1.6), (t) => (t < 0.75 ? (t / 0.75) ** 2.4 : Math.exp(-(t - 0.75) / 0.03))), 0, 2.4); add(out, drive(thump(1, 82, 30, 0.08, 0.85), 1.5), 0, 0.95); for (const [m, p] of [[50, -0.4], [57, 0.4], [65, 0]]) add(out, env(lp(osc(1.5, 'saw', mtof(m) * (1 + p * 0.004)), (t) => 300 + 1300 * Math.min(1, t / 0.7)), (t) => Math.min(1, t / 0.5) * Math.exp(-Math.max(0, t - 0.7) / 0.18)), 0, 0.12, p); return finish(inRoom(out, 0.4, { time: 1.6, size: 1.4, damp: 3000 }), { top: -2 }); };
const knock = () => { const r = rng(37), out = stereo(0.6); add(out, rec('kick1', 0.95), 0, 0.7); add(out, thump(0.35, 125, 42, 0.03, 0.24), 0, 0.9); add(out, env(bp(pink(0.4, r), 1100, 1), (t) => Math.min(1, t / 0.03) * Math.exp(-t / 0.09)), 0.08, 0.9); return finish(close(out, 0.2), { push: 1.4 }); };

/** The end, in the job music's own key (D minor): won resolves up to a warm chord, pulled out sinks. */
const key = (out, t, m, g, d, pan = 0) => { add(out, env(fm(d + 0.4, mtof(m), 1, fall(1.3, 0.15, 0.25)), ad(0.004, d)), t, g, pan); add(out, env(fm(0.5, mtof(m), 14, fall(0.5, 0, 0.03)), ad(0.001, 0.25)), t, g * 0.25, pan); };
const pad = (out, t, ms, g, sec, cut) => ms.forEach((m, i) => { for (const d of [-0.006, 0.005]) add(out, env(lp(osc(sec, 'saw', mtof(m) * (1 + d), (i * 0.37 + Math.abs(d) * 50) % 1), cut), (u) => Math.min(1, u / 0.25) * Math.min(1, (sec - u) / (sec * 0.55))), t, g, d > 0 ? 0.6 : -0.6); });
const win = () => { const out = stereo(4.6); add(out, drive(thump(1.2, 90, mtof(26), 0.04, 1), 1.4), 0, 0.8); pad(out, 0, [50, 57, 61, 64, 66], 0.07, 3.6, 1500); [[0, 62], [0.14, 66], [0.28, 69], [0.42, 73], [0.66, 78]].forEach(([t, m], i) => key(out, t, m, 0.22, 1.8, (i - 2) * 0.22)); return finish(echo(inRoom(out, 0.4, { time: 2, damp: 4500 }), 0.28, 0.3, 0.25), { top: -2 }); };
const lose = () => { const out = stereo(4.6); add(out, drive(thump(1.6, 74, mtof(22), 0.06, 1.4), 1.4), 0, 0.8); pad(out, 0, [46, 53, 57, 60], 0.075, 3.8, (t) => 1100 * Math.exp(-t / 1.6) + 200); [[0, 69], [0.24, 65], [0.5, 62], [0.86, 58]].forEach(([t, m], i) => key(out, t, m, 0.22, 2, (1.5 - i) * 0.25)); return finish(echo(inRoom(out, 0.45, { time: 2.2, damp: 3000 }), 0.34, 0.35, 0.28, 1600), { top: -2 }); };

/** Every sound by name: its takes, made when asked for. */
export const SFX = {
  pistol: [() => pistol(1), () => pistol(2), () => pistol(3), () => pistol(4)], theirs: [() => theirs(6), () => theirs(7), () => theirs(8)],
  assault: [() => burst(11, 3, 0.075), () => burst(12, 3, 0.072), () => burst(13, 3, 0.078)], rake: [() => burst(15, 8, 0.055, { blast: 0.09 })],
  sniper: [sniper], shotgun: [() => shotgun(16), () => shotgun(17)], bowLoose: [() => bowLoose(18), () => bowLoose(19)], arrowHit: [() => arrowHit(20), () => arrowHit(24)],
  beam: [beam], bank: [() => bank(38), () => bank(39)], glint: [glint], step: [step], flurry: [() => flurry(40), () => flurry(41)], swing: [() => swing(42), () => swing(43)],
  hitThem: [() => blow(44, 'punch1'), () => blow(45, 'punch3'), () => blow(46, 'harder2', { low: 0.6 }), () => blow(47, 'punch1', { k: 1.12, crackle: 0.2 })],
  hitUs: [() => hitUs(48, 'harder1', 'grunt1', 1), () => hitUs(49, 'harder2', 'grunt2', 1.04), () => hitUs(50, 'harder1', 'grunt1', 0.93)],
  crit: [crit], crack: [() => crack(51), () => crack(52)], miss: [() => miss(53), () => miss(54), () => miss(55)], ricochet: [() => ricochet(56), () => ricochet(57), () => ricochet(58)],
  kill: [() => fallDown(59), () => fallDown(60)], down: [() => fallDown(61, 'grunt2')], pin: [pin], knock: [knock], shock: [() => shock(62), () => shock(63)], heal: [heal], alarm: [alarm],
  tick: [() => blip([[0, 62, 0.4, 0.05], [0.05, 69, 0.3, 0.07]], { sec: 0.3 })], orders: [() => blip([[0, 69, 0.35, 0.09], [0.075, 74, 0.35, 0.09], [0.15, 81, 0.35, 0.2]])],
  fragToss: [fragToss], frag: [() => explode(64)], blast: [() => explode(65, 0.75)], frost: [frostToss], freeze: [freeze], shatter: [() => breaking(66, { ice: true })], shard: [shard], glass: [() => breaking(67, { n: 55, lo: 2800, hi: 11000, body: 0.4 }), () => breaking(68, { n: 48, lo: 2600, hi: 10500, body: 0.4 })],
  burn: [burn], venom: [venom], melt: [melt], jam: [jam], jamFail: [jamFail], jump: [jump], dome: [dome], rush: [rush], door: [door], van: [van], special: [special],
  win: [win], lose: [lose],
};
