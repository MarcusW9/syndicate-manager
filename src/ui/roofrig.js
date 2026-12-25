// The body of a runner in a rooftop fight, side on (2026-12-23; from docs/mockups/2026-12-22-rooftop/rig.js, the owner's pick). It is the
// game's figure (ui/figure.js, build `sd`, style `cool`) with its joints driven here and not by ui/figrig.js. Legs are given as they stand
// in the world (forward positive), so the body can lean without the feet leaving the floor. Every channel is a spring towards a target; a
// clip is a list of targets in time. Picture only: ui/roofduel.js says what happens, core/roofduel.js decided it.

const R = Math.PI / 180; const S = Math.sin; const C = Math.cos;
const HIP = 60.02, TH = 26.4, SH = 24, ANK = 9.6, ALL = 1.12; // the sd build's measures (ui/figure.js)
const SHN = [1.12, -92.66], SHF = [-3.36, -92.66], UA = 20.16, FA = 21.78;
const CH = ['legN', 'legNk', 'legF', 'legFk', 'ftN', 'ftF', 'armN', 'armNe', 'armF', 'armFe', 'head', 'rx', 'rr', 'sq', 'd', 'na', 'gx', 'gy', 'ga', 'pump', 'pull'];
const zero = () => Object.fromEntries(CH.map((k) => [k, 0]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Two bones to a point: shoulder and elbow angles. */
const reach = (sh, t) => {
  const dx = t[0] - sh[0], dy = t[1] - sh[1], d = clamp(Math.hypot(dx, dy), 2, UA + FA - 0.1);
  const phi = Math.atan2(dx, dy) / R, al = Math.acos((UA * UA + d * d - FA * FA) / (2 * UA * d)) / R;
  return [phi - al, 180 - Math.acos((UA * UA + FA * FA - d * d) / (2 * UA * FA)) / R];
};
const ROD = '<path d="M-3.8 0H3.8L4.6 2V32L3.4 34H-3.4L-4.6 32V2Z" fill="#5b2f22"/><path d="M1 0H3.8L4.6 2V32L3.4 34H1.2Z" fill="#d98a55"/><path d="M-4.6 4H4.6V8H-4.6ZM-4.6 25H4.6V29H-4.6Z" fill="#f2c24a"/>';

/**
 * How each weapon sits in the hands: `art` puts its drawing (ui/art.js gearArt, 96 x 32) on the grip, `near`/`far` where the hands go,
 * `muz` the muzzle, `port` where a shell leaves; `rest` and `aim` are the arms' stance and the shot's.
 */
export const HOLDS = {
  shotgun: { art: 'scale(.86) translate(-30 -21)', near: [1, 3], far: [24, -1], muz: [53, -7], port: [4, -9], rest: [13, 15, 6], aim: [15, 6, 0] },
  assault: { art: 'scale(.86) translate(-31 -21)', near: [1, 3], far: [23, -2], muz: [53, -4], port: [4, -8], rest: [12, 16, 8], aim: [14, 5, 0] },
  rifle: { art: 'scale(.92) translate(-31 -21)', near: [1, 3], far: [24, -2], muz: [57, -4], port: [4, -8], rest: [12, 16, 8], aim: [14, 4, 0] },
  liner: { art: 'scale(.84) translate(-39 -21)', near: [0, 3], far: [15, 0], muz: [28, -7], port: [4, -9], rest: [15, 16, 6], aim: [20, 6, 0] },
  pistol: { art: 'scale(.5) translate(-32 -20)', near: [0, 2], far: [3, 5], muz: [20, -4], port: [2, -6], rest: [21, 17, 10], aim: [31, 5, 0] },
  bow: { art: 'rotate(90) scale(.86) translate(-50 -14)', near: [-8, 0], far: [0, 0], muz: [12, 0], rest: [23, 17, 14], aim: [33, 5, 0] },
};
/** Drawn a little over life size, or a gun is lost at a phone's width. */
const grown = (held) => { const H = HOLDS[held], k = held === 'pistol' ? 1.4 : held === 'bow' ? 1 : 1.18, by = (p) => p?.map((v) => v * k); return H ? { ...H, art: `scale(${k}) ${H.art}`, near: by(H.near), far: by(H.far), muz: by(H.muz), port: by(H.port) } : null; };
const closeHeld = (held) => held === 'nunchaku' || held === 'fists' || !HOLDS[held];

export class RoofFighter {
  /** el: the box; svg: the figure; held: what core/roofduel.js says is in their hands; art: its drawing's inner markup. */
  constructor(el, svg, held, art = '') {
    this.close = closeHeld(held); this.rods = held === 'nunchaku'; this.hold = grown(held); this.held = held; this.bow = held === 'bow';
    this.el = el; el.innerHTML = svg; this.j = {};
    el.querySelectorAll('[data-j]').forEach((g) => { const [x, y] = g.dataset.at ? g.dataset.at.split(',').map(Number) : [0, 0]; this.j[g.dataset.j] = { g, x, y }; });
    const w = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    if (this.rods) {
      w.innerHTML = `<g data-a>${ROD}</g><path data-c stroke="#d5dae2" stroke-width="2.2" stroke-dasharray="2.6 1.2" fill="none"/><g data-b>${ROD}</g>`;
      this.w = { a: w.querySelector('[data-a]'), b: w.querySelector('[data-b]'), c: w.querySelector('[data-c]') };
    } else if (this.hold) {
      w.innerHTML = `<g transform="${this.hold.art}"><g class="rd-rim">${art}</g>${art}</g>${this.bow ? '<path data-s fill="none" stroke="#e9f7f2" stroke-width="1.3"/><path data-arrow stroke="#ffe9b8" stroke-width="2"/>' : ''}`;
      this.w = { gun: w, s: w.querySelector('[data-s]'), arrow: w.querySelector('[data-arrow]') };
    }
    this.j.root.g.insertBefore(w, this.j.armN.g);
    this.reset(800, 0.5, 1);
  }
  reset(x, z, face) {
    Object.assign(this, { x, z, face, air: 0, spin: 0, clip: null, run: 0, back: false, phase: 0, limp: 0, out: false, base: null, bk: 260, whirl: 0, nb: 0, nv: 0, tipL: [0, 0], midL: [0, 0], muz: [0, 0], port: [0, 0] });
    this.cur = this.stance(0); this.vel = zero(); this.el.classList.remove('is-shut');
  }
  stance(t) {
    const o = zero(), b = S(t * 5.2 + (this.close ? 0 : 2)), tired = this.limp;
    if (this.close) return Object.assign(o, { legN: 40 + 3 * b, legNk: 46 + 7 * b, legF: -20 - 2 * b, legFk: 26 + 6 * b, rr: 7 + 12 * tired + b, armN: (this.rods ? 74 : 62) - 26 * tired + 3 * b, armNe: this.rods ? 56 : 88, armF: 58 - 24 * tired, armFe: 78 + 3 * b, head: -5 + 8 * tired, na: 4 });
    const [gx, gy, ga] = this.hold.rest;
    return Object.assign(o, { legN: 30 + 2 * b, legNk: 28 + 5 * b, legF: -28 - b, legFk: 18 + 5 * b, rr: 4 + 12 * tired, gx, gy: gy + 8 * tired + b, ga: ga + 14 * tired + b, head: -3 + 8 * tired });
  }
  gait(o) { // a run's legs over the stance
    const p = this.phase, leg = (q) => [8 + 42 * S(q), 24 + 62 * Math.max(0, C(q))];
    const [a, ak] = leg(p), [f, fk] = leg(p + Math.PI);
    Object.assign(o, { legN: a, legNk: ak, legF: f, legFk: fk, rr: o.rr + 9 * this.run });
    if (this.close) Object.assign(o, { armF: 20 - 46 * S(p), armFe: 74 });
    return o;
  }
  /** Play a clip: [[seconds, targets, stiffness?], ...] from now; after the last, `hold` seconds, then back to the stance. */
  act(clip, hold = 0.12) { this.clip = { t: 0, clip, hold }; }
  pose(o, k = 260) { this.base = o; this.bk = k; }
  update(dt, t) {
    let tg = this.stance(t), k = 260, z = 0.7;
    if (this.run) { this.phase += dt * 15.5 * this.run * (this.back ? -1 : 1); tg = this.gait(tg); k = 1000; z = 0.95; }
    if (this.base) { Object.assign(tg, this.base); k = this.bk; }
    if (this.clip) {
      const c = this.clip; c.t += dt; let at = null, end = 0;
      for (const [s, o, kk] of c.clip) { if (c.t >= s) at = [o, kk ?? 700]; end = s; }
      if (c.t > end + c.hold) this.clip = null; else if (at) { Object.assign(tg, at[0]); k = at[1]; }
    }
    const q = 2 * z * Math.sqrt(k), n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (let i = 0; i < n; i++) for (const c of CH) { this.vel[c] = (this.vel[c] + (tg[c] - this.cur[c]) * k * h) / (1 + q * h + k * h * h); this.cur[c] += this.vel[c] * h; }
    if (this.rods) { // the loose rod: whirled when idle or told to, else it whips out after the hand
      const a = this.cur, hand = a.armN + a.armNe - a.rr + a.na;
      for (let i = 0; i < n; i++) {
        if (this.whirl) this.nv += (this.whirl - this.nv) * Math.min(1, h * 14);
        else { const to = hand + 12, e = ((to - this.nb + 180) % 360 + 360) % 360 - 180; this.nv += e * 300 * h; this.nv *= Math.exp(-15 * h); }
        this.nb += this.nv * h;
      }
    }
    this.apply();
  }
  apply() {
    const a = this.cur, J = this.j, d = clamp(a.d, 0, 1), up = 1 - d, f1 = (v) => v.toFixed(2);
    const foot = (l, kn) => TH * C(l * R) + SH * C((l - kn) * R) + ANK;
    const ry = (HIP - Math.max(foot(a.legN, a.legNk), foot(a.legF, a.legFk))) * up + (HIP - 17) * d;
    this.ry = ry; const sq = clamp(a.sq, -0.12, 0.12);
    const T = (n, r) => { const j = J[n]; if (j) j.g.setAttribute('transform', `translate(${j.x},${j.y}) rotate(${f1(r)})`); };
    J.root.g.setAttribute('transform', `translate(${f1(a.rx)},${f1(ry)}) rotate(${f1(a.rr)} 0 ${-HIP}) scale(${(1 - sq * 0.6).toFixed(3)} ${(1 + sq).toFixed(3)})`);
    const lean = a.rr * up;
    T('legN', -(a.legN + lean)); T('legNk', a.legNk); T('legNa', (a.legN - a.legNk) * up + a.ftN); T('legF', -(a.legF + lean)); T('legFk', a.legFk); T('legFa', (a.legF - a.legFk) * up + a.ftF);
    T('head', a.head);
    let aN = [a.armN, a.armNe], aF = [a.armF, a.armFe];
    if (this.hold) {
      const H = this.hold, g = [SHN[0] + a.gx, SHN[1] + a.gy], c = C(a.ga * R), s = S(a.ga * R), at = (x, y) => [g[0] + x * c - y * s, g[1] + x * s + y * c];
      const pull = clamp(a.pull, 0, 1);
      aN = reach(SHN, at(H.near[0] - pull * 20, H.near[1])); aF = reach(SHF, at(H.far[0] - a.pump * 9, H.far[1]));
      this.w.gun.setAttribute('transform', `translate(${f1(g[0])} ${f1(g[1])}) rotate(${f1(a.ga)})`);
      if (this.bow) {
        const x = H.near[0] - pull * 20;
        this.w.s.setAttribute('d', `M-7 -31L${f1(pull > 0.05 ? x : -8)} 0L-7 31`);
        this.w.arrow.setAttribute('d', pull > 0.05 ? `M${f1(x)} 0h38` : '');
      }
      this.muz = at(...H.muz); this.port = H.port ? at(...H.port) : null;
    }
    T('armN', -aN[0]); T('armNe', -aN[1]); T('armF', -aF[0]); T('armFe', -aF[1]);
    const e = [SHN[0] + UA * S(aN[0] * R), SHN[1] + UA * C(aN[0] * R)], q = (aN[0] + aN[1]) * R, h = [e[0] + FA * S(q), e[1] + FA * C(q)];
    if (this.rods) {
      const r1 = aN[0] + aN[1] + a.na, r2 = this.nb + a.rr, p1 = [h[0] + 28 * S(r1 * R), h[1] + 28 * C(r1 * R)], p2 = [p1[0] + 9 * S((r1 + r2) / 2 * R), p1[1] + 9 * C((r1 + r2) / 2 * R)];
      this.w.a.setAttribute('transform', `translate(${f1(h[0] - 4 * S(r1 * R))} ${f1(h[1] - 4 * C(r1 * R))}) rotate(${f1(-r1)})`);
      this.w.b.setAttribute('transform', `translate(${f1(p2[0])} ${f1(p2[1])}) rotate(${f1(-r2)})`);
      this.w.c.setAttribute('d', `M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}`);
      this.tipL = [p2[0] + 34 * S(r2 * R), p2[1] + 34 * C(r2 * R)]; this.midL = p2;
    } else { this.tipL = h; this.midL = e; }
  }
  get y() { return 612 + this.z * 176; }
  get s() { return 0.92 + this.z * 0.2; }
  /** A point in the body's own frame, in the world. */
  at(p) {
    const a = this.cur, r = a.rr * R, x0 = p[0], y0 = p[1] + HIP, x = (x0 * C(r) - y0 * S(r) + a.rx) * ALL, y = (x0 * S(r) + y0 * C(r) - HIP + this.ry) * ALL;
    const m = -72, w = this.spin * R, xs = x * C(w) - (y - m) * S(w), ys = x * S(w) + (y - m) * C(w) + m;
    return [this.x + xs * this.face * this.s, this.y + (ys - this.air) * this.s];
  }
  place() {
    this.el.style.transform = `translate(${this.x.toFixed(1)}px,${(this.y - this.air * this.s).toFixed(1)}px) scale(${(this.face * this.s).toFixed(3)},${this.s.toFixed(3)}) translate(0,-72px) rotate(${this.spin.toFixed(1)}deg) translate(0,72px)`;
    this.el.classList.toggle('is-left', this.face < 0);
  }
}
