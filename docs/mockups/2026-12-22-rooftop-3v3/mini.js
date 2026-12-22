// The small runners on the map: the side-on figure (rig.js) inside each of the stage's own tokens, in place of the portrait. It watches where
// the token really is, so it runs whenever the token travels, and takes its blows from the same steps the stage plays.
(function () {
  const S = 0.178, FEET = 7, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), NS = 'http://www.w3.org/2000/svg';
  window.Minis = ({ st, weapon, tokens }) => {
    const all = new Map(); let time = 0; const later = []; const after = (ms, f) => later.push({ t: time + ms / 1000, f });
    const where = (g) => { const m = new DOMMatrixReadOnly(getComputedStyle(g).transform); return [m.e, m.f]; };
    function add(id, g, at) {
      g.querySelector(':scope > .mini')?.remove(); const w = weapon[id], m = document.createElementNS(NS, 'g'), el = document.createElementNS(NS, 'g'); m.setAttribute('class', 'mini'); el.setAttribute('class', 'pf'); m.append(el);
      const fig = CAST3.runners[id].fig.replace(/\bf(\d)-/g, 'm$1-').replace('<svg ', '<svg x="-60" y="-200" width="120" height="210" ');
      const f = new Fighter(w === 'nunchaku' ? 'nun' : 'gun', el, fig, CAST3.guns[w] ?? ''); f.face = id.startsWith('e:') ? -1 : 1; f.phase = Math.random() * 6;
      const bar = g.querySelector(':scope > .fs-hpbar'); g.insertBefore(m, bar); g.classList.add('has-mini'); g.dataset.pipY = 10; bar?.querySelectorAll('rect').forEach((r) => r.setAttribute('y', 10));
      all.set(id, { id, g, m, el, f, w, at: [...at], v: 0, off: Math.random() * 9, shove: 0, fall: 0, down: false, dx: 0 });
    }
    const look = (u, p) => { const dx = p[0] - u.at[0]; if (Math.abs(dx) > 1.5) u.f.face = Math.sign(dx); return clamp(Math.atan2(p[1] - u.at[1], Math.abs(dx)) * 57.3, -52, 52); };
    const aim = (u, p) => { const a = look(u, p); if (u.f.kind === 'gun') u.f.pose({ gx: 14, gy: 8, ga: a, rr: a * 0.12 + 5, legN: 38, legNk: 34, legF: -34, legFk: 12, head: a * 0.2 }, 900); };
    const kick = (u, big) => { u.f.vel.gx -= big ? 460 : 260; u.f.vel.ga -= big ? 760 : 360; u.f.vel.rr -= big ? 260 : 90; };
    const flinch = (u, from, hard) => { if (from) look(u, from); u.f.act([[0, { rr: hard ? -34 : -22, head: -24, gx: 4, gy: 20, ga: 34, armN: 24, armF: -24, legN: 48, legF: -10 }, 1500]], hard ? 0.22 : 0.12); u.m.classList.add('is-lit'); after(70, () => u.m.classList.remove('is-lit')); u.shove = 0.35; };
    const duck = (u, from) => { look(u, from); u.f.act([[0, { rr: 34, legN: 66, legNk: 104, legF: -24, legFk: 78, head: 10, gy: 18 }, 1300]], 0.22); };
    const swing = (u, ms) => { u.f.whirl = 1500; after(ms * 0.35, () => { u.f.whirl = 0; u.f.nv = -1300; u.f.act([[0, { armN: 160, armNe: 30, rr: -14 }, 1500], [0.09, { armN: 40, armNe: 0, armF: 20, rr: 24, legN: 58, legNk: 50, legF: -42 }, 2200], [0.24, { armN: 118, armNe: 10, rr: 12, legN: 58, legNk: 50, legF: -42 }, 1800]], 0.14); }); };
    const toss = (u, p) => { look(u, p); u.f.act([[0, { rr: -24, gy: 2, ga: -46, legN: 40, legF: -26, head: -8 }, 700], [0.2, { rr: 26, gy: 16, ga: 24, legN: 54, legNk: 44, legF: -44 }, 1500]], 0.2); };
    function step(s) {
      const A = all.get(s.from ?? s.id), B = all.get(s.to), pa = A && [...A.at], pb = B && [...B.at];
      if (s.do === 'fire' && A && B) {
        aim(A, pb); if (s.close || s.counter) look(B, pa); if (s.close || s.counter) swing(A, s.hitAt ?? s.dur); else if (s.look !== 'ricochet' && A.w === 'rifle') kick(A, false); else if (s.look === 'ricochet' && A.w === 'rifle') kick(A, true);
        after(s.hitAt ?? s.dur * (s.close ? 0.8 : 0.9), () => { if (!s.hit) duck(B, pa); else if (!s.fell) flinch(B, pa, s.strong); else look(B, pa); });
      } else if (s.do === 'coneBlast' && A) { aim(A, s.aim); kick(A, true); }
      else if ((s.do === 'fragBlast' || s.do === 'frostCloud') && A) { const t = s.targets.map((i) => all.get(i)?.at).filter(Boolean); if (t.length) toss(A, [t.reduce((n, p) => n + p[0], 0) / t.length, t.reduce((n, p) => n + p[1], 0) / t.length]); }
      else if (s.do === 'blastHit' && B) flinch(B, null, true);
      else if (s.do === 'special' && A) { const t = all.get(s.targets[0]); if (t) aim(A, t.at); }
      else if (s.do === 'jumpStart' && A && B) { look(A, pb); A.f.act([[0, { rr: 34, legN: 62, legNk: 84, legF: -30, legFk: 60, gy: 22, ga: 30 }, 700]], s.dur / 1000); }
    }
    function tick(dt) {
      time += dt; for (const x of later.filter((l) => l.t <= time)) { later.splice(later.indexOf(x), 1); x.f(); }
      if (!dt) return;
      for (const u of all.values()) {
        const p = where(u.g), dx = p[0] - u.at[0], v = Math.hypot(dx, p[1] - u.at[1]) / dt, down = st.drawn[u.id]?.stance === 'down', iced = !!u.g.querySelector(':scope > .fs-st--chilled'); u.v += (v - u.v) * Math.min(1, dt * 18); u.at = p; u.shove = Math.max(0, u.shove - dt);
        if (down && !u.down) { u.fall = 0.0001; u.f.clip = null; u.f.whirl = 0; u.f.pose({ d: 1, rr: -72, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 160); }
        if (!down && u.down) { u.f.base = null; u.f.el.classList.remove('is-shut'); u.fall = 0; }
        u.down = down; let air = 0;
        if (down) { u.f.run = 0; if (u.fall) { u.fall += dt; const k = clamp(u.fall / 0.42, 0, 1); air = 70 * 4 * k * (1 - k); if (k >= 1) { u.fall = 0; u.f.pose({ d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 }, 240); u.f.el.classList.add('is-shut'); } } u.dx += (u.f.face * 12 - u.dx) * Math.min(1, dt * 7); }
        else { u.dx *= Math.exp(-dt * 12); const go = u.v > 14 && !u.shove; if (go) { if (Math.abs(dx) / dt > 9 && !u.f.clip) u.f.face = Math.sign(dx); u.f.base = null; } u.f.run = go ? clamp(u.v / 110, 0.55, 1) : 0; }
        u.m.classList.toggle('is-iced', iced && !down); if (!iced || down) u.f.update(dt, time + u.off); u.f.el.classList.toggle('is-left', u.f.face < 0);
        u.el.setAttribute('transform', `translate(${u.dx.toFixed(2)} ${(FEET - air * S).toFixed(2)}) scale(${(u.f.face * S).toFixed(3)} ${S})`);
      }
      // whoever stands lower on the map is nearer: drawn last. The fallen lie under everyone.
      const order = [...all.values()].sort((a, b) => (b.down - a.down) || a.at[1] - b.at[1]); if (order.some((u, i) => order[i + 1] && u.g.compareDocumentPosition(order[i + 1].g) & Node.DOCUMENT_POSITION_PRECEDING)) for (const u of order) tokens.append(u.g);
    }
    return { add, step, tick, all, clear() { for (const u of all.values()) { u.m.remove(); u.g.classList.remove('has-mini'); } all.clear(); later.length = 0; } };
  };
})();
