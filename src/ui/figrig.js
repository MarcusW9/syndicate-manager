// The rig for the base's people (ui/figure.js), in the page (2026-12-10; ported from docs/mockups/2026-12-09-hall-rooms/figure.mjs
// PF_RIG). Poses are joint angles over time, sprung from one pose into the next. Angles: hips and shoulders forward positive,
// knees and elbows bent positive, the head nodding down positive. A walk's cycle runs at the speed it covers ground, so the feet
// don't slide. UI only: what pose someone takes comes from the game's state (ui/sideview.js); nothing here is saved, and core
// never sees it. One animation frame loop for every figure on screen; it stops when none is left in the page.

const S = Math.sin;
const figs = new Map();
const NAMES = ['legN', 'legNk', 'legF', 'legFk', 'ftN', 'ftF', 'fl', 'armN', 'armNe', 'armF', 'armFe', 'head', 'rx', 'ry', 'rr', 'bl', 'hl', 'sq'];
const zero = () => Object.fromEntries(NAMES.map((k) => [k, 0]));
// A walk or run with weight (2026-12-10; owner: "make the animation smoother with more bounce"): the body drops onto each
// footfall and springs up as the legs pass (the bob sharpened, a little squash on contact), the head and the elbows trail
// the body by a beat, the shoulders roll with the stride.
function gait(t, ph, run, limp) {
  const a = run ? 38 : 27, kn = run ? 96 : 46, sw = run ? 38 : 20, elb = run ? 80 : 16;
  const k = (p) => { const q = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return (q < Math.PI ? kn * Math.max(0, S(q * 1.18)) : 6 * S(q - Math.PI)) + 4; };
  const o = zero();
  const aN = limp ? a * 0.45 : a;
  o.legN = aN * S(ph); o.legF = -a * S(ph);
  o.legNk = k(ph + Math.PI / 2) * (limp ? 0.35 : 1); o.legFk = k(ph + Math.PI * 1.5);
  o.armN = -sw * S(ph - 0.25); o.armF = sw * S(ph - 0.25);
  o.armNe = elb + (run ? 10 * S(ph - 0.9) : 16 * Math.max(0, -S(ph - 0.7))); o.armFe = elb + (run ? -10 * S(ph - 0.9) : 16 * Math.max(0, S(ph - 0.7)));
  // up as the legs pass (|sin| small), down on the footfall (|sin| at its peak); sharpened so it springs rather than rolls
  const up = Math.pow(1 - Math.abs(S(ph)), 1.6);
  o.ry = -(run ? 9 : 5.2) * up + (limp ? 3 * Math.max(0, S(ph)) : 0);
  o.sq = (run ? 0.05 : 0.035) * (up - 0.45);
  o.rr = (run ? 9 : 3) + (run ? 1.5 : 1.2) * S(2 * ph);
  o.head = (run ? -4 : 1) + (run ? 3 : 2.4) * S(2 * ph - 1.1);
  return o;
}
// The walk, from where the feet go (2026-12-12, owner: "yes do the heel lift rework"). The old walk set joint angles on curves and
// the feet went where they fell: the planted one slid as the weight passed between them. Here each foot's path comes first and
// the hips and knees are solved to reach it (two bones, thigh 44 and shin 40 a unit of leg, ui/figure.js):
//   - planted, for STANCE of the cycle, the foot is still on the ground while the body goes on over it, flat until the last part
//     of the step, when the heel lifts and it rolls over the toe (the back leg reaches further, and the weight passes forward);
//   - swinging, the rest of the cycle, it leaves on its toe, travels forward on an arc and lands flat at the front of the step;
//   - the hips sit as high as both legs allow, so the body dips as the feet spread and rises as one passes under it: the bounce.
// A cycle covers the ground setPose's rate gives it (165 a unit of leg a cycle), so a planted foot holds still while the page
// moves the figure at the walk's speed. Near leg: the heel comes down at phase pi/2 (forward-most, as the old walk had it).
const STANCE = 0.56, HEEL = 0.28, TOE_UP = 34, LIFT = 15;
function stride(t, s) {
  const o = gait(t, s.phase, false, false); // the arms, the head, the lean, the squash
  o.sq *= 0.6;
  const R = Math.PI / 180, all = s.all || 1, L = s.legK / all, Sh = 40 * L, T = 44 * L, reachMax = (T + Sh) * 0.985;
  const S = s.shoe || 1, so = s.soles[0], toeX = so.x1 * S, drop = (so.y - 40) * S; // the toe's reach and the sole's depth from the ankle
  const D = 165 * L; // the ground a cycle covers, in the body's own units
  const sm = (x) => x * x * (3 - 2 * x);
  // where one foot's ankle is (body frame: x from the body's centre, y up from the floor negative) and its tilt, by its own phase
  const foot = (u, hx) => {
    const front = hx + (STANCE * D) / 2;
    const stanceAt = (v) => { // the ankle and tilt at stance fraction v of the stance (0 heel down, 1 toe off)
      const ax = front - v * STANCE * D; // flat on the ground, the body going over it
      const w = Math.max(0, (v - (1 - HEEL / STANCE)) / (HEEL / STANCE)), psi = TOE_UP * w * w; // the heel lifts, the toe holds
      const tx = ax + toeX, c = Math.cos(psi * R), sn = Math.sin(psi * R);
      return psi ? [tx - (toeX * c - drop * sn), -(toeX * sn + drop * c), psi] : [ax, -drop, 0];
    };
    if (u < STANCE) return stanceAt(u / STANCE);
    const v = (u - STANCE) / (1 - STANCE), [x0, y0, p0] = stanceAt(1), e = sm(v);
    const x = x0 + (front - x0) * e, y = y0 + (-drop - y0) * sm(Math.min(1, v * 1.6)) - LIFT * L / 0.6 * Math.sin(Math.PI * v) ** 1.3;
    return [x, y, p0 * (1 - sm(Math.min(1, v * 2.2))) - 8 * Math.sin(Math.PI * v) * v]; // off the toe, a little toe-up before it lands
  };
  const cyc = (p) => (((p / (2 * Math.PI)) % 1) + 1) % 1;
  const legs = [['N', cyc(s.phase - Math.PI / 2), s.j.legN?.x ?? 0], ['F', cyc(s.phase + Math.PI / 2), s.j.legF?.x ?? 0]].map(([k, u, hx]) => ({ k, u, hx, f: foot(u, hx) }));
  // the hips as high as the planted feet allow (a touch of bend left in), no higher than standing
  const hip = s.hip, rr = o.rr * R;
  let ry = 0;
  for (const g of legs) {
    const dx = g.f[0] - g.hx, need = Math.sqrt(Math.max(0, reachMax * reachMax - dx * dx));
    if (g.u < STANCE) ry = Math.max(ry, g.f[1] - need + hip); // the hip (y = ry - hip) no further above the ankle than the leg reaches
  }
  o.ry = ry;
  // each leg: the ankle target into the body's own frame (the lean turns about the hips), then the two bones
  for (const g of legs) {
    let x = g.f[0], y = g.f[1] - ry + hip; // about the hip pivot (0, -hip)
    const px = x * Math.cos(-rr) - y * Math.sin(-rr), py = x * Math.sin(-rr) + y * Math.cos(-rr);
    const dx = px - g.hx, dy = py; // from the hip joint (at hip height, the pivot's)
    const d = Math.min(T + Sh - 0.01, Math.max(Math.abs(T - Sh) + 0.01, Math.hypot(dx, dy)));
    const phi = Math.atan2(dx, dy) / R; // the hip-to-ankle line, forward of straight down
    const a = Math.acos(Math.max(-1, Math.min(1, (T * T + d * d - Sh * Sh) / (2 * T * d)))) / R;
    const knee = 180 - Math.acos(Math.max(-1, Math.min(1, (T * T + Sh * Sh - d * d) / (2 * T * Sh)))) / R;
    o[`leg${g.k}`] = phi + a; o[`leg${g.k}k`] = knee; o[`ft${g.k}`] = g.f[2] - o.rr; // the foot's tilt against the floor, not the lean
  }
  return o;
}

// Stairs (2026-12-10; owner: "the stairs animation be slightly more careful ... it clearly looks like theyre sort of gliding
// up"): one tread a footstep, the phase set by the page at each tread. Up: the leading knee lifts high and plants on the next
// tread, the other leg straightens and pushes, a lean in, eyes on the steps. Down: the leading leg reaches down straight,
// the standing knee bends to lower the body, upright, eyes on the steps.
function climb(t, ph, up, run) {
  const o = zero(), e = (x) => x * x * (3 - 2 * x);
  const leg = (p) => {
    const q = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), u = q < Math.PI ? q / Math.PI : (q - Math.PI) / Math.PI;
    if (up) return q < Math.PI ? [-12 + 50 * e(u), 5 + 55 * e(u) + 60 * S(Math.PI * u)] : [38 - 50 * e(u), 60 - 55 * e(u)];
    return q < Math.PI ? [-4 + 30 * e(u), 22 - 17 * e(u) + 18 * S(Math.PI * u)] : [26 - 30 * e(u), 5 + 42 * S(Math.PI * u)];
  };
  const [lN, kN] = leg(ph), [lF, kF] = leg(ph + Math.PI);
  Object.assign(o, { legN: lN, legNk: kN, legF: lF, legFk: kF });
  const sw = run ? 22 : 10;
  o.armN = (up ? 22 : 12) + sw * S(ph - 0.4); o.armNe = up ? 44 : 30; o.armF = (up ? 8 : 4) - sw * S(ph - 0.4); o.armFe = up ? 40 : 26;
  o.rr = up ? (run ? 11 : 7) : -1.5; o.head = up ? 7 : 12;
  o.sq = 0.03 * Math.cos(2 * ph);
  return o;
}
// Idle gestures (2026-12-12, owner: "Add some more idle animations for when they are not moving directly"). Now and then someone
// standing or sitting about breaks off from their pose for a few seconds, does one thing, and goes back: a stretch, a scratch of the
// head, folded arms, a look at the wrist, a yawn, a shift of weight, a roll of the shoulders, hands on the hips; sitting, a stretch,
// a look up, a slump, a rub of the eyes. A gesture gives some of the pose's channels a target and fades in and out over it, so the
// springs below carry the rest. Chosen at random, one at a time a figure, never while walking or lying; the page's own pose (sofa,
// terminal, bench) is what they go back to. Picture only: nothing here is saved.
const GESTURES = {
  stretch: { dur: 3.4, to: (t) => ({ armN: 166 + 4 * S(t * 2), armNe: 8, armF: 158 + 4 * S(t * 2 + 1), armFe: 12, rr: -5, head: -13, ry: -1.4 }) },
  scratch: { dur: 2.8, to: (t) => ({ armN: 148, armNe: 116 + 9 * S(t * 10), head: 7 + 2 * S(t * 10), rr: 1.2 }) },
  crossArms: { dur: 4.6, to: () => ({ armN: 40, armNe: 120, armF: 36, armFe: 124, head: 3, rr: 1.2 }) },
  watch: { dur: 3.2, to: (t) => ({ armN: 54, armNe: 104 + 2 * S(t), head: 15, rr: 1 }) },
  look: { dur: 3.6, to: (t) => ({ head: -4 + 11 * S(t * 1.7), rr: 1.5 * S(t * 0.9) }) },
  yawn: { dur: 3.2, to: (t) => ({ armN: 136, armNe: 136, head: -15 + 3 * S(t * 3), rr: -3.5, ry: -0.8 }) },
  shift: { dur: 3.4, to: (t) => ({ legN: 15, legNk: 5, legF: -13, legFk: 3, rr: 3 * S(t * 1.3), armN: -4, armF: 7 }) },
  shoulders: { dur: 2.6, to: (t) => ({ armN: -22 + 24 * S(t * 3.2), armNe: 20, armF: 22 - 24 * S(t * 3.2), armFe: 22, head: 2 * S(t * 3.2), rr: 1.5 * S(t * 3.2) }) },
  hips: { dur: 4.2, to: () => ({ armN: -12, armNe: 84, armF: -4, armFe: 86, head: -2 }) },
  sitStretch: { dur: 3.4, to: (t) => ({ armN: 164 + 4 * S(t * 2), armNe: 10, armF: 156, armFe: 12, rr: -5, head: -12 }) },
  lookUp: { dur: 2.8, to: (t) => ({ head: -15 + 3 * S(t * 1.3), rr: -1.5 }) },
  slump: { dur: 3.6, to: (t) => ({ rr: 6, head: 17, armN: 14, armNe: 52, armF: 12, armFe: 54 }) },
  rubEyes: { dur: 2.6, to: (t) => ({ armN: 98, armNe: 134 + 4 * S(t * 7), head: 11, rr: 1 }) },
  // sitting, more (2026-12-12, "add a few more sitting and lying idles")
  nodOff: { dur: 4.4, to: (t) => ({ head: 6 + 17 * Math.min(1, t / 2.6) ** 2 * (t < 3.2 ? 1 : 0.15), rr: 3 + 3 * Math.min(1, t / 2.6), armN: 14, armNe: 50 }) }, // sinks, then a start
  fidget: { dur: 3.4, to: (t) => ({ armN: 30, armNe: 72 + 12 * Math.max(0, S(t * 9)), armF: 22, armFe: 66 }) }, // a hand drumming on the knee
  legSwing: { dur: 4, to: (t) => ({ legNk: 70 + 26 * S(t * 3.4), legFk: 70 - 26 * S(t * 3.4), rr: 0.8 * S(t * 1.7) }) },
  phone: { dur: 4.6, to: (t) => ({ armN: 62, armNe: 100, armF: 56, armFe: 104, head: 21 + 2 * S(t * 0.8), rr: 3 }) },
  chin: { dur: 4.2, to: (t) => ({ rr: 13, armN: 44, armNe: 124, head: 4 + 2 * S(t * 0.9), armF: 20, armFe: 60 }) }, // elbow on the knee, chin in hand
  laugh: { dur: 2.6, to: (t) => ({ rr: -2 + 2.2 * S(t * 16), head: -8 + 3 * S(t * 16 + 1), armN: 26 + 8 * S(t * 16), armNe: 70 }) },
  // lying down (a bed, or the Clinic's): under the blanket, so the head, the breath and an arm over it
  sigh: { dur: 4, to: (t) => ({ bl: 3.4 * S(t * 1.6), head: -8 + 4 * S(t * 1.6) }) },
  stir: { dur: 3.6, to: (t) => ({ head: 12 * S(t * 1.5), bl: 1.5 * S(t * 2.4) }) },
  armOver: { dur: 4.2, to: (t) => ({ armN: 150 + 4 * S(t * 0.9), armNe: 30, head: -6 }) },
  restless: { dur: 3.8, to: (t) => ({ head: 9 * S(t * 3.1), rr: -90 + 1.6 * S(t * 4.2), bl: 3 * S(t * 4.2), armN: 40 * Math.max(0, S(t * 1.1)) }) },
  roll: { dur: 3.2, to: (t) => ({ head: 11 * S(t * 2.4) * (t < 1.3 ? 1 : 0.25), bl: 2.6 * S(t * 3.2) }) }, // turns over: see `flip`
  faceRub: { dur: 3.2, to: (t) => ({ armN: 96, armNe: 130 + 4 * S(t * 6), head: 6 }) },
};
const IDLE = { stand: ['stretch', 'scratch', 'crossArms', 'watch', 'look', 'yawn', 'shift', 'shoulders', 'hips'], sit: ['sitStretch', 'lookUp', 'slump', 'rubEyes'] };
IDLE.sit.push('nodOff', 'fidget', 'legSwing', 'phone', 'chin', 'laugh');
IDLE.type = ['sitStretch', 'lookUp', 'slump', 'rubEyes', 'nodOff', 'legSwing', 'chin']; IDLE.eat = ['lookUp', 'sitStretch', 'laugh', 'legSwing']; IDLE.talk = ['lookUp', 'slump', 'laugh', 'chin', 'fidget', 'legSwing'];
IDLE.lie = ['sigh', 'stir', 'armOver', 'restless', 'faceRub', 'roll'];
/** The pose's target with a gesture over it: each channel it names moves `w` (0 to 1) of the way to the gesture's value. */
function withGesture(o, name, t, w) { const g = GESTURES[name].to(t); for (const k in g) o[k] += (g[k] - o[k]) * w; return o; }
/** How far into its gesture a figure is (0 to 1 and back to 0: in over 0.45 s, out over 0.55 s). */
const envelope = (t, dur) => { const e = (x) => x * x * (3 - 2 * x); return e(Math.min(1, t / 0.45)) * e(Math.min(1, (dur - t) / 0.55)); };

const POSE = {
  stand: (t, s) => {
    const o = zero(), b = S(t * 1.6 + s.seed), w = Math.max(-1, Math.min(1, 2.2 * S(t * 0.23 + s.seed * 2))), sway = S(t * 0.7 + s.seed);
    if (s.cool) Object.assign(o, { legN: 8 + 2 * w, legNk: 4 + 3 * Math.max(0, w), legF: -7 + 2 * w, legFk: 2 + 3 * Math.max(0, -w), armN: -9 + 0.8 * b, armNe: 26 + b, armF: 8, armFe: 30, ry: -0.6 * b, rr: -2 + 0.8 * sway, head: -4 + 1.5 * S(t * 0.4 + s.seed) });
    else Object.assign(o, { legN: 2 + 2 * w, legNk: 2 + 3 * Math.max(0, w), legF: -3 + 2 * w, legFk: 3 + 3 * Math.max(0, -w), armN: -3 + b, armNe: 10 + b, armF: 4, armFe: 12, ry: -0.6 * b, rr: 0.8 * sway, head: 2 * S(t * 0.4 + s.seed) });
    o.sq = 0.012 * b; return o;
  },
  point: (t, s) => { const o = POSE.stand(t, s); return Object.assign(o, { armN: 72 + 6 * S(t * 0.9 + s.seed), armNe: 22 + 8 * S(t * 1.3), head: -6 + 3 * S(t * 0.5) }); },
  alert: (t, s) => { const o = POSE.stand(t, s); return Object.assign(o, { armN: 14, armNe: 70, armF: 10, armFe: 74, head: -5, legN: 8, legF: -8, legNk: 8, legFk: 6, ry: 3 }); },
  walk: (t, s) => (s.limp || !s.soles?.length ? gait(t, s.phase, false, s.limp) : stride(t, s)),
  run: (t, s) => gait(t, s.phase, true, false),
  climb: (t, s) => climb(t, s.phase, s.up !== false, s.runStairs),
  sit: (t, s) => { const o = zero(), b = S(t * 1.6 + s.seed); return Object.assign(o, { ry: s.hip - (s.seat || 48) / s.all - 0.5 * b, legN: 86, legNk: 84, legF: 80, legFk: 80, armN: 26 + b, armNe: 58, armF: 20, armFe: 62, head: 4 + 2 * S(t * 0.5 + s.seed) }); },
  type: (t, s) => { const o = POSE.sit(t, s); const k = S(t * 13), m = S(t * 11 + 2); return Object.assign(o, { armN: 42, armNe: 74 + 5 * k, armF: 38, armFe: 76 + 5 * m, head: 12 + 1.5 * S(t * 0.7), rr: 6 }); },
  eat: (t, s) => { const o = POSE.sit(t, s); const up = Math.max(0, S(t * 1.9 + s.seed)) ** 3; return Object.assign(o, { armN: 30 + 22 * up, armNe: 70 + 60 * up, armF: 34, armFe: 80, head: 10 - 8 * up, rr: 5 }); },
  talk: (t, s) => { const o = POSE.sit(t, s); return Object.assign(o, { armN: 34 + 12 * Math.max(0, S(t * 2.2)), armNe: 70 + 20 * Math.max(0, S(t * 2.2 + 1)), head: -2 + 4 * S(t * 1.1) }); },
  aim: (t, s) => { const o = POSE.stand(t, s), [aN, aNe, aF, aFe] = s.aim || [80, 10, 70, 30], w = 0.8 * S(t * 1.3 + s.seed); return Object.assign(o, { armN: aN + w, armNe: aNe, armF: aF + w, armFe: aFe, head: -2, legN: 10, legF: -12, legNk: 6, legFk: 10, ry: 2 }); },
  lie: (t, s) => { const o = zero(), b = S(t * 1.1 + s.seed); return Object.assign(o, { fl: s.flip ? 1 : 0, rx: -s.hy, ry: s.hx + s.ly, rr: -90, hl: s.flip ? -(2 * (s.j.head?.x ?? 0) + s.hl) : s.hl, // turned over, the head's lean is mirrored too, so it stays on the pillow
       legN: 0, legNk: 2, legF: 0, legFk: 3, armN: -4, armNe: 4, armF: -2, armFe: 4, head: -4, bl: b }); },
};
function apply(s, a, lift = 0) {
  const J = s.j, T = (k, r) => { const j = J[k]; if (j) j.g.setAttribute('transform', 'translate(' + j.x + ',' + j.y + ') rotate(' + r.toFixed(2) + ')'); };
  // the root turns about the hips when it leans, about its own origin when it lies down
  const sq = a.rr > -1 ? Math.max(-0.08, Math.min(0.08, a.sq)) : 0;
  J.root.g.setAttribute('transform', 'translate(' + a.rx.toFixed(2) + ',' + (a.ry + lift).toFixed(2) + ') rotate(' + a.rr.toFixed(2) + (a.rr > -1 ? ' 0 ' + (-s.hip) : '') + ')' + (Math.abs(sq) > 0.0005 ? ' scale(' + (1 - sq * 0.6).toFixed(4) + ' ' + (1 + sq).toFixed(4) + ')' : '') + (a.fl > 0.001 ? ' scale(' + (1 - 2 * a.fl).toFixed(3) + ' 1)' : ''));
  T('legN', -a.legN); T('legNk', a.legNk); T('legF', -a.legF); T('legFk', a.legFk);
  // the ankles keep the shoes level (2026-12-12): with the knee bent to lift a foot, a shoe fixed to the shin tipped its long toe
  // down below the planted foot (it scraped the floor and lifted the body off it)
  T('legNa', a.legN - a.legNk + a.ftN); T('legFa', a.legF - a.legFk + a.ftF); // ft: the foot's own tilt, the walk's heel lift (0 = level)
  T('armN', -a.armN); T('armNe', -a.armNe); T('armF', -a.armF); T('armFe', -a.armFe);
  { const j = J.head; j.g.setAttribute('transform', 'translate(' + (j.x + a.hl).toFixed(2) + ',' + j.y + ') rotate(' + a.head.toFixed(2) + ')'); }
  if (s.bl) s.bl.setAttribute('transform', 'translate(0 18) scale(1 ' + (1 + 0.035 * a.bl).toFixed(3) + ') translate(0 -18)');
}

/** Is motion turned down on this device? Then everyone holds a still pose and nobody walks (ui/sideview.js reads it too). */
export const stillMotion = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A figure's <svg> into the rig: its joints, its build's numbers (the data-* figure.js writes). */
export function mountFig(el, seed = 0) {
  const d = el.dataset; const s = { el, j: {}, pose: 'stand', cur: null, phase: 0, rate: 0, seed, limp: false, frozen: null, hip: +d.hip || 92, hx: +d.hx || 1, hy: +d.hy || -168, all: +d.all || 1, legK: +d.leg || 1, shoe: +d.shoe || 1, ly: d.ly != null ? +d.ly : 0, hl: +d.hl || 0, aim: d.aim ? d.aim.split(',').map(Number) : null, cool: d.cool === '1', seat: 48 };
  el.querySelectorAll('[data-j]').forEach((g) => { const [x, y] = (g.dataset.at || '0,0').split(',').map(Number); s.j[g.dataset.j] = { g, x, y }; });
  s.bl = el.querySelector('[data-blanket]');
  // the soles (figure.js data-sole: heel x, toe x, bottom y), and where they rest with nothing bent: the floor
  s.soles = [...el.querySelectorAll('[data-sole]')].map((p) => { const [x0, x1, y] = p.dataset.sole.split(',').map(Number); return { p, x0, x1, y }; });
  s.ground = null;
  if (s.soles.length && el.isConnected && s.j.root) { apply(s, zero()); s.ground = lowestSole(s); } // the joints placed, nothing bent
  figs.set(el, s); return s;
}
/** The rig's state for a figure (its phase, its seat height), mounting it if need be. */
export const figOf = (el) => figs.get(el) || mountFig(el);

/**
 * Put a figure into a pose: stand, point, alert, walk, run, climb, sit, type, eat, talk, aim, lie. Options: `speed` (picture
 * units a second, for walk and run), `rate` (cycles a second), `phase`, `up` and `runStairs` (climb), `limp`, `seat` (seat
 * height), `frozen` (a time: hold that frame, no animation).
 */
export function setPose(el, pose, o = {}) {
  const s = figOf(el);
  if (o.seat) s.seat = o.seat;
  s.pose = pose; if (o.rate != null) s.rate = o.rate; if (o.speed != null) s.rate = o.speed / ((pose === 'run' ? 250 : 165) * s.legK); if (o.limp != null) s.limp = o.limp;
  if (o.up != null) s.up = o.up; if (o.runStairs != null) s.runStairs = o.runStairs; if (o.phase != null && o.frozen == null) s.phase = o.phase;
  el.closest('.pf')?.classList.toggle('is-lie', pose === 'lie'); el.closest('.pf')?.classList.toggle('is-aim', pose === 'aim');
  const still = o.frozen ?? (stillMotion() ? 0 : null);
  s.gest = null; // a pose change ends any gesture
  if (pose !== 'lie') { s.flip = false; if (s.cur) s.cur.fl = 0; if (s.vel) s.vel.fl = 0; } else if (o.flip != null) s.flip = !!o.flip;
  if (still != null) { s.phase = o.phase ?? 0; const a = POSE[pose](still, s); if (o.gesture) withGesture(a, o.gesture, o.at ?? 1, 1); s.cur = a; apply(s, a); s.frozen = true; return; }
  s.frozen = false;
  if (!s.cur) { s.cur = POSE[pose](0, s); apply(s, s.cur); }
  wake();
}

// Feet on the floor (2026-12-12, owner: "Sometimes the character is hovering around or sliding around", then "retune if
// possible"). Standing and walking, the body is set down so the lower sole rests on the floor (where the soles rest with nothing
// bent): the gait's own bob had lifted both feet off it mid-step, 3 to 13 units. A walk's rise and fall now comes from the legs.
const CONTACT = new Set(['walk', 'stand', 'point', 'alert', 'aim']);
/** The lowest point of either sole, in the figure's own units (the svg's), as the joints have them now. */
function lowestSole(s) {
  const inv = s.el.getScreenCTM()?.inverse();
  if (!inv) return null;
  let low = -Infinity;
  for (const o of s.soles) {
    const m = inv.multiply(o.p.getScreenCTM());
    low = Math.max(low, m.b * o.x0 + m.d * o.y + m.f, m.b * o.x1 + m.d * o.y + m.f);
  }
  return low;
}

let running = false, last = 0;
function wake() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  let live = 0;
  const contact = [];
  for (const [el, s] of figs) {
    if (!el.isConnected) { figs.delete(el); continue; } // the page was redrawn: this figure is gone
    if (s.frozen || !s.cur) continue;
    live++;
    const moving = s.pose === 'walk' || s.pose === 'run' || s.pose === 'climb';
    if (moving) s.phase += dt * s.rate * 2 * Math.PI;
    const tg = POSE[s.pose](t, s);
    // an idle gesture over the pose: one now and then, a few seconds, then back
    const kinds = IDLE[s.pose];
    if (kinds && (s.pose === 'lie' ? s.cur.rr < -80 : s.cur.rr > -5)) {
      if (s.nextGest == null) s.nextGest = t + 2 + Math.random() * 6;
      if (!s.gest && t >= s.nextGest) { s.gest = { name: kinds[Math.floor(Math.random() * kinds.length)], t0: t }; if (s.gest.name === 'roll') s.flip = !s.flip; }
      if (s.gest) {
        const lt = t - s.gest.t0, G = GESTURES[s.gest.name];
        if (lt >= G.dur) { s.gest = null; s.nextGest = t + 6 + Math.random() * 9; } else withGesture(tg, s.gest.name, lt, envelope(lt, G.dur));
      }
    } else { s.gest = null; s.nextGest = null; }
    // a spring per channel: stiff and nearly critical while moving (the cycle is followed closely), softer and a little
    // under-damped between poses (sitting down, standing up, stopping: a small overshoot and settle); stepped implicitly, so a
    // slow frame can't make it overshoot wildly
    const kS = moving ? 900 : 170, zeta = moving ? 0.95 : 0.62, c = 2 * zeta * Math.sqrt(kS);
    if (!s.vel) s.vel = zero();
    const lying = s.pose === 'lie' || s.cur.rr < -5;
    for (const k of NAMES) {
      const lie = lying && (k === 'rx' || k === 'ry' || k === 'rr' || k === 'hl' || k === 'fl');
      const kk = lie ? 60 : kS, cc = lie ? 2 * Math.sqrt(60) : c;
      s.vel[k] = (s.vel[k] + (tg[k] - s.cur[k]) * kk * dt) / (1 + cc * dt + kk * dt * dt); s.cur[k] += s.vel[k] * dt;
    }
    apply(s, s.cur);
    if (CONTACT.has(s.pose) && s.ground != null && s.cur.rr > -5) contact.push(s);
  }
  // all written first, then all read (one layout a frame), then the bodies set down onto the floor
  for (const s of contact) { const y = lowestSole(s); if (y != null) apply(s, s.cur, (s.ground - y) / s.all); } // the root is inside the build's scale
  if (live && typeof document !== 'undefined' && !document.hidden) requestAnimationFrame(frame);
  else if (live) setTimeout(() => requestAnimationFrame(frame), 500); // a hidden tab: check back now and then
  else running = false;
}
