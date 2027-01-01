// The fighting rig (2026-12-22, slice 2 of drafts/PLAN-fight-look.md; the job fight mockup's rig.js): moves a side-on figure
// (ui/figure.js, build `sd`) with a gun, a bow or the nunchaku in its hands. ui/fightbodies.js decides what each body does.
// The base's people keep ui/figrig.js, which has no weapons.
//
// Legs are given as they stand in the world (forward positive), so the body can lean without the feet leaving the floor. Every
// channel is a spring towards a target; a clip is a list of targets in time: [[seconds, targets, stiffness?], ...].
const R = Math.PI / 180, S = Math.sin, C = Math.cos;
const HIP = 60.02, TH = 26.4, SH = 24, ANK = 9.6; // the sd build's measures (ui/figure.js)
const SHN = [1.12, -92.66], SHF = [-3.36, -92.66], UA = 20.16, FA = 21.78; // the shoulders, and the arm's two bones
const CH = ['legN', 'legNk', 'legF', 'legFk', 'ftN', 'ftF', 'armN', 'armNe', 'armF', 'armFe', 'head', 'rx', 'rr', 'sq', 'd', 'na', 'gx', 'gy', 'ga', 'pump', 'gate', 'tuck', 'fn', 'ff'] /* fn, ff: the near and far arm, 0 on the gun, 1 free (their own angles) */;
const zero = () => Object.fromEntries(CH.map((k) => [k, 0]));
const reach = (sh, t) => { // two bones to a point: shoulder and elbow angles
  const dx = t[0] - sh[0], dy = t[1] - sh[1], d = Math.min(UA + FA - 0.1, Math.max(2, Math.hypot(dx, dy)));
  const phi = Math.atan2(dx, dy) / R, al = Math.acos((UA * UA + d * d - FA * FA) / (2 * UA * d)) / R;
  return [phi - al, 180 - Math.acos((UA * UA + FA * FA - d * d) / (2 * UA * FA)) / R];
};
const rod = '<path d="M-3.8 0H3.8L4.6 2V32L3.4 34H-3.4L-4.6 32V2Z" fill="#5b2f22"/><path d="M1 0H3.8L4.6 2V32L3.4 34H1.2Z" fill="#d98a55"/><path d="M-4.6 4H4.6V8H-4.6ZM-4.6 25H4.6V29H-4.6Z" fill="#f2c24a"/>';

export class Fighter {
  constructor(kind, el, svg, gunArt, hold = 'long') {
    this.kind = kind; this.hold = hold; this.el = el; el.innerHTML = svg; this.svg = el.querySelector('svg');
    this.j = {}; this.svg.querySelectorAll('[data-j]').forEach((g) => { const [x, y] = g.dataset.at ? g.dataset.at.split(',').map(Number) : [0, 0]; this.j[g.dataset.j] = { g, x, y }; });
    const NS = 'http://www.w3.org/2000/svg', w = document.createElementNS(NS, 'g');
    if (kind === 'nun') {
      w.innerHTML = `<g data-a>${rod}</g><path data-c stroke="#d5dae2" stroke-width="2.2" stroke-dasharray="2.6 1.2" fill="none"/><g data-b>${rod}</g>`;
      this.j.root.g.insertBefore(w, this.j.armN.g);
      this.w = { a: w.querySelector('[data-a]'), b: w.querySelector('[data-b]'), c: w.querySelector('[data-c]') };
    } else {
      w.innerHTML = hold === 'bow' ? `<path data-s stroke="#e6eaf0" stroke-width="1.1" fill="none"/><path data-ar stroke="#f2c24a" stroke-width="2" fill="none"/><g data-bow><g transform="rotate(-90) scale(1 -1) scale(1.05) translate(-48 -13)">${gunArt}</g></g>` : hold === 'pistol' ? `<g transform="translate(-3 -1) scale(.62) translate(-30 -22)">${gunArt}</g>` : `<g transform="scale(.86) translate(-30 -21)">${gunArt}</g>`;
      this.j.root.g.insertBefore(w, this.j.armN.g); this.w = { gun: w };
    }
    this.nb = 0; this.nv = 0; this.face = 1; this.clip = null; this.base = null; this.run = 0; this.phase = 0; this.limp = 0;
    this.cur = this.stance(0); this.vel = zero();
  }
  stance(t) {
    const o = zero(), b = S(t * 5.2 + (this.kind === 'nun' ? 0 : 2)), tired = this.limp || 0;
    if (this.kind === 'nun') return Object.assign(o, { legN: 40 + 3 * b, legNk: 46 + 7 * b, legF: -20 - 2 * b, legFk: 26 + 6 * b, rr: 7 + 12 * tired + b, armN: 74 - 26 * tired + 3 * b, armNe: 56, armF: 58 - 24 * tired, armFe: 78 + 3 * b, head: -5 + 8 * tired, na: 4 });
    return Object.assign(o, { legN: 30 + 2 * b, legNk: 28 + 5 * b, legF: -28 - b, legFk: 18 + 5 * b, rr: 4 + 12 * tired, gx: 13, gy: 15 + 8 * tired + b, ga: 6 + 14 * tired + b, head: -3 + 8 * tired });
  }
  gait(o) { // a run's legs over the stance
    const p = this.phase, leg = (q) => { const s = S(q), c = C(q); return [8 + 42 * s, 18 + 62 * Math.max(0, c) + 6]; };
    const [a, ak] = leg(p), [f, fk] = leg(p + Math.PI);
    Object.assign(o, { legN: a, legNk: ak, legF: f, legFk: fk, rr: o.rr + 9 * this.run });
    if (this.kind === 'nun') Object.assign(o, { armF: 20 - 46 * S(p), armFe: 74 });
    return o;
  }
  /** Play a clip: [[seconds, targets, stiffness?], ...] from now; after the last, `hold` seconds, then back to the stance. */
  act(clip, hold = 0.12) { this.clip = { t: 0, clip, hold }; }
  pose(o, k = 260) { this.base = o; this.bk = k; }
  /** One frame. still: reduced motion, straight to the pose with nothing moving on the way. */
  update(dt, t, still = false) {
    let tg = this.stance(t), k = 260, z = 0.7;
    if (this.idle && !this.run && !this.clip) this.idle(tg, t);
    if (this.run) { this.phase += dt * 15.5 * this.run; tg = this.gait(tg); k = 1000; z = 0.95; }
    if (this.base) { Object.assign(tg, this.base); k = this.bk; }
    if (this.clip) {
      const c = this.clip; c.t += dt; let at = 0, end = 0;
      for (const [s, o, kk] of c.clip) { if (c.t >= s) { at = [o, kk ?? 700]; } end = s; }
      if (c.t > end + c.hold) this.clip = null; else if (at) { const legs = this.run ? { legN: tg.legN, legNk: tg.legNk, legF: tg.legF, legFk: tg.legFk } : null; Object.assign(tg, at[0], legs); k = legs ? Math.max(k, at[1]) : at[1]; } // on the move the legs keep running, whatever the arms do
    }
    if (still) { this.clip = null; for (const c of CH) { this.cur[c] = tg[c]; this.vel[c] = 0; } if (this.kind === 'nun') { this.nb = tg.armN + tg.armNe - tg.rr + tg.na + 12; this.nv = 0; } this.apply(); return; }
    const q = 2 * z * Math.sqrt(k), n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (let i = 0; i < n; i++) for (const c of CH) { this.vel[c] = (this.vel[c] + (tg[c] - this.cur[c]) * k * h) / (1 + q * h + k * h * h); this.cur[c] += this.vel[c] * h; }
    // the loose rod: whirled when idle or told to, else it whips out after the hand
    if (this.kind === 'nun') {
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
    const a = this.cur, J = this.j, d = Math.max(0, Math.min(1, a.d)), up = 1 - d, f1 = (v) => v.toFixed(1), was = this.was ??= new Map(), put = (g, name, v) => { if (was.get(g) !== v) { was.set(g, v); g.setAttribute(name, v); } }; // only what changed is written: a tenth of a unit is far below a pixel
    const foot = (l, kn) => TH * C(l * R) + SH * C((l - kn) * R) + ANK;
    const stand = HIP - Math.max(foot(a.legN, a.legNk), foot(a.legF, a.legFk)), ry = stand * up + (HIP - 17) * d;
    this.ry = ry; const sq = Math.max(-0.12, Math.min(0.12, a.sq));
    const T = (n, r) => { const j = J[n]; if (j) put(j.g, 'transform', `translate(${j.x},${j.y}) rotate(${f1(r)})`); };
    put(J.root.g, 'transform', `translate(${f1(a.rx)},${f1(ry)}) rotate(${f1(a.rr)} 0 ${-HIP}) scale(${(1 - sq * 0.6).toFixed(3)} ${(1 + sq).toFixed(3)})`);
    const lean = a.rr * up;
    T('legN', -(a.legN + lean)); T('legNk', a.legNk); T('legNa', (a.legN - a.legNk) * up + a.ftN); T('legF', -(a.legF + lean)); T('legFk', a.legFk); T('legFa', (a.legF - a.legFk) * up + a.ftF);
    T('head', a.head);
    let aN = [a.armN, a.armNe], aF = [a.armF, a.armFe];
    if (this.hold === 'bow') { // the far hand holds the bow out, the near hand has the string: `pump` is how far it is drawn
      const c = C(a.ga * R), s = S(a.ga * R), G = [SHF[0] + 37 * c - (a.gy - 9) * s, SHF[1] + 37 * s + (a.gy - 9) * c], n = 9 + a.pump, N = [G[0] - n * c, G[1] - n * s], k = (a.ga + 22) * R, tip = (y) => [G[0] - 10.5 * C(k) - y * S(k), G[1] - 10.5 * S(k) + y * C(k)], u = tip(-46), d2 = tip(46), J2 = this.w.gun;
      aN = reach(SHN, N); aF = reach(SHF, G); put((this.w.bow ??= J2.querySelector('[data-bow]')), 'transform', `translate(${f1(G[0])} ${f1(G[1])}) rotate(${f1(a.ga + 22)})`);
      put((this.w.string ??= J2.querySelector('[data-s]')), 'd', `M${f1(u[0])} ${f1(u[1])}L${f1(N[0])} ${f1(N[1])}L${f1(d2[0])} ${f1(d2[1])}`); put((this.w.arrow ??= J2.querySelector('[data-ar]')), 'd', a.pump > 3 ? `M${f1(N[0])} ${f1(N[1])}L${f1(G[0] + 9 * c)} ${f1(G[1] + 9 * s)}` : '');
    } else if (this.kind === 'gun') {
      const g = [SHN[0] + a.gx, SHN[1] + a.gy], c = C(a.ga * R), s = S(a.ga * R), at = (x, y) => [g[0] + x * c - y * s, g[1] + x * s + y * c];
      aN = reach(SHN, at(1, 3)); aF = reach(SHF, this.hold === 'pistol' ? at(3, 4) : at(24 - a.pump * 9 - a.gate * 16, -1 + a.gate * 5));
      put(this.w.gun, 'transform', `translate(${f1(g[0])} ${f1(g[1])}) rotate(${f1(a.ga)})`);
    }
    if (this.kind === 'gun') { if (a.fn > 0.01) aN = aN.map((v, i) => v + ([a.armN, a.armNe][i] - v) * Math.min(1, a.fn)); if (a.ff > 0.01) aF = aF.map((v, i) => v + ([a.armF, a.armFe][i] - v) * Math.min(1, a.ff)); }
    T('armN', -aN[0]); T('armNe', -aN[1]); T('armF', -aF[0]); T('armFe', -aF[1]);
    if (this.kind === 'nun') {
      const e = [SHN[0] + UA * S(aN[0] * R), SHN[1] + UA * C(aN[0] * R)], q = (aN[0] + aN[1]) * R, h = [e[0] + FA * S(q), e[1] + FA * C(q)];
      const r1 = aN[0] + aN[1] + a.na, r2 = this.nb + a.rr, p1 = [h[0] + 28 * S(r1 * R), h[1] + 28 * C(r1 * R)], p2 = [p1[0] + 9 * S((r1 + r2) / 2 * R), p1[1] + 9 * C((r1 + r2) / 2 * R)];
      put(this.w.a, 'transform', `translate(${f1(h[0] - 4 * S(r1 * R))} ${f1(h[1] - 4 * C(r1 * R))}) rotate(${f1(-r1)})`);
      put(this.w.b, 'transform', `translate(${f1(p2[0])} ${f1(p2[1])}) rotate(${f1(-r2)})`);
      put(this.w.c, 'd', `M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}`);
    }
  }
}
