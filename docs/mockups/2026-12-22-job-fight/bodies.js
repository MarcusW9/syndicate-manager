// Small bodies on the live map, in place of the faces: a runner or a person gets the side-on figure (rig.js) in their own clothes or their
// side's uniform; a machine gets the body the game already draws for it. Each sits inside the game's own token and watches where that token
// really is, so it runs when the token travels and takes its blows from the same steps the stage plays.
(function () {
  const NS = 'http://www.w3.org/2000/svg', S = 0.178, FEET = 7, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), { figure, gearArt, machinePortrait, houndMapMarker } = GameMap;
  const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')), p = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`, line = (d, col, w = 1, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
  const SMG = `${p('M20 11H70V20H20Z', '#2b303a')}${p('M20 11H70V13.4H20Z', '#8a94a6')}${p('M70 13H86V17H70Z', '#59616f')}${p('M30 20H38V32H30Z', '#1c2028')}${p('M50 20H58V38L50 36Z', '#1c2028')}${p('M8 13H20V18H8Z', '#1c2028')}${p('M38 7H52V11H38Z', '#59616f')}`;
  const plain = { headwear: null, mask: null, glasses: false, visor: false, monk: null, splitDye: null, facialHair: null, earring: false };
  // Uniforms, after the game's faces for each side (ui/foeart.js), in the figure's own head and torso units.
  const WEAR = {
    corp: { light: '#d3dcea', clothes: { jacket: '#48516a', kind: 'coat', pants: '#2c3140', sneakers: false }, face: { ...plain, hair: 'slick' },
      chest: p('M4 -151L12.4 -149L14.6 -122L11 -106Z', '#eef1f6') + p('M9.4 -147L12 -147L14 -116L11.6 -110Z', '#c62c40'), hat: p('M7 -23.6H16.4V-18.8L8 -18.4Z', '#07090c') + line('M8 -22.4L-3 -20.6', '#07090c', 1.2) + line('M-2.6 -13q2 2 0 4q-2 2 0 4', '#c9d6e0', 0.9) },
    police: { light: '#7df9ff', clothes: { jacket: '#27375f', kind: 'bomber', pants: '#1c2744', sneakers: false }, face: { ...plain, hair: 'bald' },
      chest: p('M-14 -132H16V-112H-14Z', '#141a2b') + p('M-1 -127H15.4V-118H-1Z', '#f2f5fa') + line('M2 -122.5H12', '#141a2b', 2.6, 'stroke-dasharray="2 2.4"') + p('M-14 -109H15V-105.6H-14Z', '#d9ff57'),
      hat: p('M3 -16L16 -16.6L15.6 -6C12 -2 6 -2 2 -4Z', '#2a2f39') + p('M10 -13L17 -13.4L16.4 -6.6L11 -6Z', '#a6adb9') + p('M-18 -13C-20.6 -34 -9 -41.5 0 -41.5C10.6 -41.5 18 -34 17.4 -25.6L-2 -24.6L-4.4 -12Z', '#1f2b48') + line('M-14 -32C-9 -39 6 -40 13 -34', '#7df9ff', 1.3) + p('M4 -25.4H17.6V-18.6H5.4Z', '#7be3e8') + p('M4 -25.4H17.6V-23H4.4Z', '#e4ffff') + '<circle cx="12" cy="-29.4" r="2" fill="#ff3d5f"/>' },
    riotPolice: { light: '#7df9ff', plate: '#26345c', armour: true, shield: true, clothes: { jacket: '#1f2b48', kind: 'bomber', pants: '#161f38', sneakers: false }, face: { ...plain, hair: 'bald' },
      chest: p('M-15 -109H15.6V-104.6H-15Z', '#d9ff57'), hat: p('M-19 -10C-22 -36 -9 -43.5 0 -43.5C11.6 -43.5 19 -36 18.6 -27L-1 -26L-5 -9Z', '#1f2b48') + p('M2 -28L19.4 -29C22 -18 20 -8 15.6 -2.4L5 -4Z', '#7df9ff', 'opacity=".26"') + line('M2 -28L19.4 -29', '#e4ffff', 1.5) + line('M-17 -14C-19 -30 -14 -37 -8 -40', '#ff3d5f', 2) + line('M6 -42C13 -40 17 -35 18 -30', '#3d7bff', 2) },
    secforce: { light: '#7df9ff', plate: '#c4cad3', armour: true, clothes: { jacket: '#2b3240', kind: 'bomber', pants: '#252b37', sneakers: false }, face: { ...plain, hair: 'bald' },
      hat: p('M2 -15L16.6 -15.6L15.6 -6C12 -2 6 -2 1 -4Z', '#1a1e26') + p('M-18.4 -9C-21 -34 -9 -41.5 0 -41.5C11 -41.5 18.4 -34 17.8 -25L-1 -24L-5 -8Z', '#d6dbe3') + p('M-18.4 -9C-21 -34 -9 -41.5 0 -41.5C-9 -36 -13 -24 -5 -8Z', '#8c96a6') + p('M1 -26L18.4 -26.4L17.6 -15.4L3 -16Z', '#07090d') + line('M5 -21H17', '#7df9ff', 1.8) },
    enforcer: { light: '#ff7a5a', clothes: { jacket: '#3a2b33', kind: 'vest', pants: '#23202a', sneakers: false }, face: { ...plain, shirt: '#a51f30' },
      chest: p('M0 -151L11 -149C12 -134 11 -120 9 -112L3 -116Z', '#a51f30') + line('M0 -148Q8 -132 12.6 -146', '#ffd05a', 2), hat: p('M7 -23.6H16.4L15.6 -18.4H8Z', '#07090c') + line('M8 -22.4L-3 -20.6', '#07090c', 1.2) },
    hired: { light: '#ffb45a', clothes: { jacket: '#5b5340', kind: 'hoodie', pants: '#2d3038', sneakers: false }, face: plain,
      hat: p('M3 -15.6L16.6 -16L15.6 -6C12 -2 6 -2 2 -4Z', '#23262d') + p('M-16 2C-23 -10 -22 -31 -10 -39C-2 -43 10 -41 13.4 -31C5 -34 -3 -29 -4.6 -19C-5.4 -11 -2 -3 3 2Z', '#6b6249') + line('M13.4 -31C5 -34 -3 -29 -4.6 -19C-5.4 -11 -2 -3 3 2', '#3a3426', 1.4) },
    drone: { light: '#3de8d8', plate: '#a9b3c2', armour: true, clothes: { jacket: '#2a313d', kind: 'bomber', pants: '#39424f', sneakers: false }, face: { ...plain, hair: 'bald', skin: '#2a313d', chrome: 'none' },
      hat: line('M-9 -37L-11 -50', '#c4cad3', 1.4) + '<circle cx="-11" cy="-51" r="2" fill="#ff75ad"/>' + p('M-17.6 -9C-21 -34 -9 -40.5 0 -40.5C11 -40.5 18.4 -32 17.6 -20L16 -7C12 -1.6 4 -1 -4 -2C-12 -4 -16.4 -5 -17.6 -9Z', '#c4cad3') + p('M-17.6 -9C-21 -34 -9 -40.5 0 -40.5C-10 -34 -12 -14 -4 -2C-12 -4 -16.4 -5 -17.6 -9Z', '#7d8797') + p('M2 -26L18.2 -26.4L17.4 -15.4L4 -16Z', '#07090d') + line('M6 -21H17', '#5ff5e6', 2.6) + p('M6 -12L16.4 -12.4L15.4 -6C12 -2.4 8 -2 6 -2.6Z', '#2a313d') },
  };
  const SHIELD = `<g transform="translate(26 -104)">${p('M-3 0L13 2V74L5 80L-3 76Z', '#7df9ff', 'opacity=".34"')}${line('M-3 0L13 2V74L5 80L-3 76Z', '#bffcff', 1.8)}${line('M-2 -2.4L5 -1.4', '#ff3d5f', 5)}${line('M6 -1.2L13 -.2', '#3d7bff', 5)}${line('M1 14V62M9 16V64', '#dffeff', 1, 'opacity=".5"')}</g>`;
  let uid = 0;
  const MACHINE = { gunDrone: { size: 31, hover: 0, art: (id) => machinePortrait(id, 'gunDrone', { shell: 'gunmetal', light: '#ff3d5f' }).svg }, policeGunDrone: { size: 31, hover: 0, art: (id) => machinePortrait(id, 'policeGunDrone', {}).svg },
    policeDrone: { size: 19, hover: 9, art: (id) => machinePortrait(id, 'policeDrone', {}).svg }, houndDrone: { size: 24, hover: 0, side: -1, art: () => houndMapMarker(24) } };
  const bare = (svg) => svg.replace(/<rect x="0" y="0" width="64" height="64"[^>]*\/>/g, '').replace(/ (width|height)="SIZE"| class="art portrait"/g, '');

  window.Bodies = ({ svg, crew, seed, props = [] }) => {
    // On the tilted map people are smaller, and the map's own things (maps.js) take their turn in depth with them.
    let K = 1; for (const p of props) { p.at = [p.x0, p.base - FEET * 0.74]; p.wall = true; }
    const tokens = svg.querySelector('.sp-tokens'), all = new Map(), later = []; let time = 0; const after = (ms, f) => later.push({ t: time + ms / 1000, f });
    const litter = document.createElementNS(NS, 'g'); litter.setAttribute('class', 'litter-layer'); tokens.before(litter); // whoever fell stays lying there once the fight is over
    const where = (g) => { const m = new DOMMatrixReadOnly(getComputedStyle(g).transform); return [m.e, m.f]; };
    function add(g) {
      const id = g.dataset.op ?? g.dataset.unit, op = crew.find((c) => c.id === id), kind = op ? null : (/fs-foe--(\w+)/.exec(g.getAttribute('class')) ?? [])[1]; if (!op && !kind) return;
      const m = document.createElementNS(NS, 'g'), el = document.createElementNS(NS, 'g'); m.setAttribute('class', 'mini'); el.setAttribute('class', 'pf'); m.append(el); const n = ++uid, u = { id, g, m, el, kind, ours: !!op, v: 0, off: (n * 2.37) % 9, shove: 0, fall: 0, down: false, dx: 0, at: where(g), hp: 1 };
      const mach = MACHINE[kind];
      if (mach) { u.mach = mach; const s = mach.size; el.innerHTML = `<ellipse class="under" rx="${s * 0.36}" ry="${s * 0.12}" fill="#04060a" opacity=".5"/><g class="hull">${bare(mach.art(`foe-${seed}-${id.slice(2)}`)).replace('<svg ', `<svg x="${-s / 2}" y="${-s * 0.93}" width="${s}" height="${s}" overflow="visible" `)}</g>`; u.hull = el.querySelector('.hull'); u.tilt = 0; u.kick = 0; u.hop = 0; u.sink = 0; }
      else {
        const wear = WEAR[kind], who = op ?? { id: `foe-${seed}-${id.slice(2)}`, name: `${kind} ${id.slice(2)}`, age: 30, traits: [], stats: {}, gear: {}, role: 'combat', wear: wear ?? WEAR.hired }, w = op?.gear?.weapon?.type;
        const gun = op ? inner(gearArt(op.gear.weapon, { carrier: op, bare: true }) ?? `<svg>${SMG}</svg>`) : kind === 'drone' ? inner(gearArt({ type: 'assault' }, { bare: true })) : SMG;
        const hold = w === 'bow' || w === 'pistol' ? w : 'long', fig = figure(who, { id: `b${n}`, build: 'sd', style: 'cool', kit: wear?.armour ? 'armour' : 'street' }).replace('<svg ', '<svg x="-60" y="-200" width="120" height="210" ');
        const f = u.f = new Fighter(w === 'nunchaku' ? 'nun' : 'gun', el, fig, gun, hold); u.w = w ?? 'smg'; f.face = op ? 1 : -1; f.phase = n; f.idle = (o, t) => idle(u, o, t);
        if (wear?.shield) { const h = document.createElementNS(NS, 'g'); h.innerHTML = SHIELD; f.j.root.g.append(h); }
      }
      g.insertBefore(m, g.querySelector(':scope > .fs-hpbar')); g.classList.add('has-mini'); all.set(id, u);
    }
    // Where the rules say someone has cover, they use it (the cue's stage: a unit's spot and its cover). Behind it they stay down on a knee, gun up
    // and close, and come up now and then to aim over it at whoever is nearest; told to hunker, they stay down. In the open they stand and aim.
    let plans = []; const cue = (...c) => { plans = c.filter(Boolean).map((x) => x.stage.units); };
    const covered = (u) => { for (const p of plans) { const q = p[u.id]; if (q?.at && Math.hypot(q.at[0] - u.at[0], q.at[1] - u.at[1]) < 3) return !!q.cover && q.cover !== 'open'; } return false; };
    const KNEE = { legN: 86, legNk: 90, legF: -8, legFk: 98 }, DUCK = { legN: 104, legNk: 132, legF: -2, legFk: 116 };
    function ready(u, o, t) {
      const foe = u.foe, f = u.f, low = u.g.classList.contains('fs-hunker'), cov = low || covered(u); u.low = cov; if (!foe) return false;
      const x = foe.at[0] + (foe.sx ?? 0) - u.at[0] - (u.sx ?? 0), a = clamp(Math.atan2(foe.at[1] - u.at[1], Math.max(6, Math.abs(x))) * 57.3, -38, 38), c = (t + u.off * 1.7) % 6.2, b = Math.sin(t * 2.3), near = Math.hypot(x, foe.at[1] - u.at[1]) < 26;
      if (f.kind === 'nun') { if (!cov) return false; f.whirl = 0; const up = !low && c > 4; Object.assign(o, up ? KNEE : DUCK, { rr: up ? 14 : 24, head: up ? -8 + 7 * Math.sin(t * 1.4) : -14, armN: 58 + 3 * b, armNe: 92, armF: 46, armFe: 96 }); return true; }
      const up = !low && (near || c > 2.4), gx = f.hold === 'pistol' ? 25 : 14;
      if (cov) Object.assign(o, up ? KNEE : DUCK, up ? { rr: 7 + a * 0.1, gx, gy: 6 + b * 0.6, ga: a + b * 1.1, head: a * 0.2, pump: f.hold === 'bow' ? 13 : 0 } : { rr: 24 + b, gx: 9, gy: 19 + b * 0.6, ga: f.hold === 'bow' ? 34 : -46, head: -15 + 5 * Math.sin(t * 0.9 + u.off) });
      else if (c > 1.5) Object.assign(o, { legN: 40, legNk: 34 + 2 * b, legF: -32, legFk: 16, rr: 6 + a * 0.1, gx, gy: 7 + b * 0.8, ga: a + b * 1.4, head: a * 0.2, pump: f.hold === 'bow' ? 13 : 0 });
      else Object.assign(o, { legN: 34, legNk: 32 + 2 * b, legF: -28, legFk: 20, rr: 7, gx: 11, gy: 16 + b, ga: 30, head: 5 * Math.sin(t * 1.7) });
      return true;
    }
    // Between turns: weight goes from foot to foot, the head looks about, and the nunchaku is swung in slow turns and caught again.
    function idle(u, o, t) {
      if (u.down || ready(u, o, t)) return; const w = Math.sin(t * 1.5), b = Math.sin(t * 3.1); o.legN += 7 * w; o.legNk += 9 * Math.max(0, w) + 3 * b; o.legF += 6 * w; o.legFk += 9 * Math.max(0, -w); o.rr += 3 * w; o.head += 9 * Math.sin(t * 0.63 + u.off) * Math.max(0, Math.sin(t * 0.31));
      if (u.f.kind !== 'nun') { if (u.f.hold === 'pistol') { o.gx += 6; o.ga += 14; } o.gy += 2.4 * b; o.ga += 5 * Math.sin(t * 0.8 + 1); return; }
      const c = t % 5.4, spin = c < 3.3; if (!u.swinging) u.f.whirl = spin ? 560 + 160 * w : 0; const k = c * 3.4;
      if (spin) Object.assign(o, { armN: 66 + 16 * Math.sin(k), armNe: 48 + 16 * Math.cos(k), armF: 34 + 6 * w, armFe: 62 }); else Object.assign(o, { armN: 40 + 5 * b, armNe: 96, armF: 52, armFe: 88 });
    }
    const look = (u, q) => { const dx = q[0] - u.at[0]; if (u.f && Math.abs(dx) > 1.5) u.f.face = Math.sign(dx); else if (u.mach && Math.abs(dx) > 1.5) u.face = Math.sign(dx); return clamp(Math.atan2(q[1] - u.at[1], Math.abs(dx)) * 57.3, -52, 52); };
    const out = (u) => u.down || u.g.classList.contains('is-down'); // whoever is on the ground stays there, whatever the shot in flight says
    const aim = (u, q) => { if (out(u)) return; const a = look(u, q); if (u.mach) { u.kick = 1; return; } if (u.f.kind === 'gun') { u.aimed = time + 1.1; if (u.f.hold === 'bow') after(170, () => { u.f.vel.pump = 0; if (u.f.base) u.f.base.pump = 0; }); u.f.pose({ pump: u.f.hold === 'bow' ? 17 : 0, gx: u.f.hold === 'pistol' ? 26 : 14, gy: 8, ga: a, rr: a * 0.12 + 5, ...(u.low ? KNEE : { legN: 38, legNk: 34, legF: -34, legFk: 12 }), head: a * 0.2 }, 900); } };
    const kick = (u, big) => { if (out(u)) return; if (u.f?.hold === 'bow') return; if (u.mach) { u.kick = 1.4; return; } u.f.vel.gx -= big ? 460 : 260; u.f.vel.ga -= big ? 760 : 360; u.f.vel.rr -= big ? 260 : 90; };
    const flinch = (u, from, hard) => { if (out(u)) return; if (from) look(u, from); u.m.classList.add('is-lit'); after(70, () => u.m.classList.remove('is-lit')); u.shove = 0.35; if (u.mach) { u.tilt = hard ? 20 : 12; return; } u.f.act([[0, { rr: hard ? -34 : -22, head: -24, gx: 4, gy: 20, ga: 34, armN: 24, armF: -24, ...(u.low ? DUCK : { legN: 48, legF: -10 }) }, 1500]], hard ? 0.22 : 0.12); };
    const duck = (u, from) => { if (out(u)) return; look(u, from); if (u.mach) { u.hop = 0.4; return; } u.f.act([[0, { rr: 34, legN: 66, legNk: 104, legF: -24, legFk: 78, head: 10, gy: 18 }, 1300]], 0.22); };
    const swing = (u, ms) => { if (out(u)) return; if (u.f?.kind !== 'nun') return u.f?.act([[0, { gx: 2, ga: -50, rr: -14 }, 1400], [0.12, { gx: 20, ga: 30, rr: 24, legN: 58, legNk: 50, legF: -42 }, 2200]], 0.2); u.swinging = true; u.f.whirl = 1500; after(ms * 0.35, () => { u.f.whirl = 0; u.f.nv = -1300; u.f.act([[0, { armN: 160, armNe: 30, rr: -14 }, 1500], [0.09, { armN: 40, armNe: 0, armF: 20, rr: 24, legN: 58, legNk: 50, legF: -42 }, 2200], [0.24, { armN: 118, armNe: 10, rr: 12, legN: 58, legNk: 50, legF: -42 }, 1800]], 0.14); }); after(ms + 500, () => { u.swinging = false; }); };
    const toss = (u, q) => { if (out(u)) return; look(u, q); u.f?.act([[0, { rr: -24, gy: 2, ga: -46, legN: 40, legF: -26, head: -8 }, 700], [0.2, { rr: 26, gy: 16, ga: 24, legN: 54, legNk: 44, legF: -44 }, 1500]], 0.2); };
    function step(s) {
      const A = all.get(s.from ?? s.id), B = all.get(s.to), pa = A && [...A.at], pb = B && [...B.at];
      if (s.do === 'fire' && A && B && s.dur > 0) {
        aim(A, pb); if (s.close || s.counter) { look(B, pa); swing(A, s.hitAt ?? s.dur); } else if (A.w === 'rifle' || A.w === 'smg' || A.w === 'assault' || A.w === 'pistol' || A.w === 'liner' || A.mach) kick(A, false);
        after(s.hitAt ?? s.dur * (s.close ? 0.8 : 0.9), () => { if (!s.hit && !s.fell) duck(B, pa); else if (!s.fell) flinch(B, pa, s.strong); else look(B, pa); });
      } else if (s.do === 'coneBlast' && A && s.aim) { aim(A, s.aim); kick(A, true); }
      else if ((s.do === 'fragBlast' || s.do === 'frostCloud') && A) { const t = (s.targets ?? []).map((i) => all.get(i)?.at).filter(Boolean); if (t.length) toss(A, [t.reduce((n, q) => n + q[0], 0) / t.length, t.reduce((n, q) => n + q[1], 0) / t.length]); }
      else if (s.do === 'blastHit' && B) flinch(B, null, true);
      else if (s.do === 'special' && A) { const t = all.get(s.targets?.[0]); if (t) aim(A, t.at); }
      else if ((s.do === 'jumpStart' || s.do === 'patch') && A?.f && B) { look(A, pb); A.f.act([[0, { rr: 34, legN: 62, legNk: 84, legF: -30, legFk: 60, gy: 22, ga: 30 }, 700]], (s.dur ?? 600) / 1000); }
    }
    function person(u, dt, q, dx, iced) {
      const f = u.f, down = u.g.classList.contains('is-down'); u.shove = Math.max(0, u.shove - dt);
      u.hurt ||= down; f.limp = u.hurt && !down ? 0.8 : 0; if (u.f.w?.gun) u.f.w.gun.style.display = down && !u.fall && u.down ? 'none' : '';
      if (down && !u.down) { u.fall = 0.0001; f.clip = null; f.whirl = 0; f.pose({ d: 1, rr: -72, legN: 56, legNk: 34, legF: 24, legFk: 50, armN: 130, armNe: 14, armF: 108, armFe: 20, head: -16, gx: 18, gy: 14, ga: -20 }, 160); }
      if (!down && u.down) { f.base = null; f.el.classList.remove('is-shut'); u.fall = 0; } u.down = down; let air = 0;
      if (down) { f.run = 0; if (u.fall) { u.fall += dt; const k = clamp(u.fall / 0.42, 0, 1); air = 70 * 4 * k * (1 - k); if (k >= 1) { u.fall = 0; f.pose({ d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 }, 240); f.el.classList.add('is-shut'); } } u.dx += (f.face * 12 - u.dx) * Math.min(1, dt * 7); }
      else {
        u.dx *= Math.exp(-dt * 12); const go = u.v > 12 && !u.shove; if (go) { if (Math.abs(dx) / dt > 7 && !f.clip) f.face = Math.sign(dx); u.aimed = 0; } f.run = go ? clamp(u.v / 90, 0.55, 1) : 0;
        if (go) f.base = null; else if (!(u.aimed > time)) { f.base = null; }
      }
      if (!iced || down) f.update(dt, time + u.off); f.el.classList.toggle('is-left', f.face < 0);
      u.el.setAttribute('transform', `translate(${u.dx.toFixed(2)} ${((FEET - air * S) * K).toFixed(2)}) scale(${(f.face * S * K).toFixed(4)} ${(S * K).toFixed(4)})`);
    }
    function machine(u, dt) {
      const m = u.mach, down = u.g.classList.contains('is-down'); u.down = down; u.tilt *= Math.exp(-dt * 7); u.kick *= Math.exp(-dt * 9); u.hop = Math.max(0, u.hop - dt); u.sink += ((down ? 1 : 0) - u.sink) * Math.min(1, dt * 6); u.face ??= -1;
      const walk = u.v > 8 && !m.hover ? Math.abs(Math.sin(time * 11)) * 1.6 : 0, fly = m.hover * (1 - u.sink) + (m.hover && !down ? Math.sin(time * 2.6 + u.off) * 1.1 : 0), breathe = down || m.hover ? 0 : Math.sin(time * 2.2 + u.off) * 0.35;
      u.el.setAttribute('transform', `translate(0 ${FEET * K}) scale(${K})`); const flip = m.side ? m.side * u.face : 1;
      u.hull.setAttribute('transform', `translate(${(-u.face * u.kick * 1.8).toFixed(2)} ${(-fly - walk - breathe + (u.hop ? 2 : 0) + u.sink * (m.hover ? 1 : 3)).toFixed(2)}) rotate(${(u.tilt * -u.face + u.sink * 13).toFixed(1)}) scale(${flip} ${(1 - u.sink * 0.22).toFixed(3)})`);
    }
    // The loose barriers the rules put down for cover (fightstage.js marks) stand up, and take their turn in depth: one in front of a runner
    // hides their legs.
    let seen = null, wasK = 1, walls = [];
    function covers() {
      const list = [...svg.querySelectorAll('.fs-barrier')]; if (list[0] === seen && list.length === walls.length && wasK === K) return; seen = list[0]; wasK = K; walls.forEach((w) => w.g.remove());
      walls = list.map((r) => { const [, x, y, a] = /translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)/.exec(r.getAttribute('transform')).map(Number), full = r.classList.contains('fs-barrier--full'), c = Math.abs(Math.cos(a / 57.3)), s = Math.abs(Math.sin(a / 57.3)), l = full ? 16 : 13, w = l * c + 4 * s, deep = l * s * 0.34 + 2.4 * c, h = K < 1 ? (full ? 15 : 10.5) : full ? 12 : 7.5, g = document.createElementNS(NS, 'g'), b = y + (K < 1 ? 2.6 : 5) + deep / 2;
        g.setAttribute('class', 'cover'); g.innerHTML = `<ellipse cx="${x}" cy="${b}" rx="${w * 0.62}" ry="2.4" fill="#04060a" opacity=".5"/><rect x="${x - w / 2}" y="${b - h}" width="${w}" height="${h}" fill="#343c4b"/><rect x="${x - w / 2}" y="${b - h - deep}" width="${w}" height="${deep}" fill="#5a657a"/><path d="M${x - w / 2} ${b - h}h${w}" stroke="#8995aa" stroke-width=".6"/><path d="M${x - w / 2} ${b - h * 0.42}h${w}" stroke="#b08f34" stroke-width="1.2" stroke-dasharray="2.4 1.8"/>`; tokens.append(g); return { g, at: [x, b - 6.5], wall: true }; });
    }
    // Two fighters in reach of each other stand almost on one spot; side by side their bodies would hide one another. The picture (never the
    // rules' spot) steps aside, enough to see both. With nothing else to do, everyone faces the nearest person against them.
    let last = null, head = [1, 0];
    function apart(dt) {
      const up = [...all.values()].filter((u) => !u.down && !u.g.classList.contains('fs-hidden')); for (const u of up) u.want = 0;
      for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const a = up[i], b = up[j], need = (a.mach?.size > 25 || b.mach?.size > 25) ? 24 * K : 17 * K, dy = Math.abs(a.at[1] - b.at[1]); if (dy > 15) continue; let dx = b.at[0] - a.at[0]; const side = Math.abs(dx) < 0.6 ? (a.ours ? -1 : 1) : Math.sign(dx), gap = need * (1 - (dy / 15) ** 2 * 0.5) - Math.abs(dx); if (gap > 0) { a.want -= side * gap / 2; b.want += side * gap / 2; } }
      // Out of a fight the game walks the crew as a tight knot, which bodies would turn into a heap: they go in file instead, along the way
      // they are heading.
      const walk = !svg.classList.contains('is-fight'), n = up.length; if (walk && n) { const mid = [0, 1].map((i) => up.reduce((t, u) => t + u.at[i], 0) / n); if (last && dt) { const d = [mid[0] - last[0], mid[1] - last[1]], v = Math.hypot(...d); if (v / dt > 8) { const e = Math.min(1, dt * 5); head = [head[0] + (d[0] / v - head[0]) * e, head[1] + (d[1] / v - head[1]) * e]; } } last = mid;
        const hx = (head[0] < 0 ? -1 : 1) * Math.max(0.75, Math.abs(head[0])), hy = clamp(head[1], -0.55, 0.55);
        up.forEach((u, i) => { const k = -i, z = i % 2 ? 1 : -1; u.want = mid[0] + hx * k * 16 - hy * z * 4 - u.at[0]; u.high = mid[1] + hy * k * 13 + z * 4 - u.at[1]; }); } else last = null;
      for (const u of all.values()) { const to = u.down ? u.sx ?? 0 : walk ? u.want ?? 0 : clamp(u.want ?? 0, -13, 13); u.sy = (u.sy ?? 0) + ((walk && !u.down ? u.high ?? 0 : 0) - (u.sy ?? 0)) * Math.min(1, dt * 7); u.sx = (u.sx ?? 0) + (to - (u.sx ?? 0)) * Math.min(1, dt * 7); u.g.style.translate = `${u.sx.toFixed(2)}px ${u.sy.toFixed(2)}px`; }
      for (const u of up) { u.foe = null; if (walk) continue; let d = 1e9; const w = u.low && walls.find((q) => Math.hypot(q.at[0] - u.at[0], q.at[1] - u.at[1]) < 14 && Math.abs(q.at[0] - u.at[0]) > 2.5), s = w ? Math.sign(w.at[0] - u.at[0]) : 0; // never with their back to their own barrier
        for (const o of up) if (o.ours !== u.ours) { const e = Math.hypot(o.at[0] - u.at[0], o.at[1] - u.at[1]) + (s && Math.sign(o.at[0] - u.at[0]) !== s ? 500 : 0); if (e < d) { d = e; u.foe = o; } } }
      for (const u of up) if (u.v < 6 && !(u.aimed > time) && !u.f?.clip) { const near = u.foe; if (near) { const x = near.at[0] + near.sx - u.at[0] - u.sx; if (Math.abs(x) > 5) { if (u.f) u.f.face = Math.sign(x); else u.face = Math.sign(x); } } }
    }
    function tick(dt) {
      time += dt; const tilt = svg.classList.contains('tilt'); K = tilt ? 0.74 : 1; for (const x of later.filter((l) => l.t <= time)) { later.splice(later.indexOf(x), 1); x.f(); }
      const live = [...tokens.children]; for (const g of live) if (g.classList.contains('sp-token') && !g.classList.contains('has-mini') && !g.classList.contains('fs-knot')) add(g); for (const [id, u] of all) if (!u.g.isConnected) { all.delete(id); if (u.down) { u.m.setAttribute('transform', `translate(${u.at[0] + (u.sx ?? 0)} ${u.at[1]})`); u.m.setAttribute('class', 'mini litter'); litter.append(u.m); } }
      covers();
      for (const u of all.values()) {
        const q = where(u.g), dx = q[0] - u.at[0], v = dt ? Math.min(200, Math.hypot(dx, q[1] - u.at[1]) / dt) : 0; u.v += (v - u.v) * Math.min(1, dt * 18); u.at = q; if (!dt || u.g.classList.contains('fs-hidden')) continue; const iced = !!u.g.querySelector(':scope > .fs-st--chilled, :scope > .fs-st--frozen'); u.m.classList.toggle('is-iced', iced);
        if (u.mach) machine(u, dt); else person(u, dt, q, dx, iced);
      }
      apart(dt);
      // whoever stands lower on the map is nearer: drawn last. The fallen lie under everyone.
      if (tilt) for (const p of props) if (p.see) { const hid = [...all.values()].some((u) => { const x = u.at[0] + (u.sx ?? 0), y = u.at[1] + (u.sy ?? 0) + FEET * K; return y < p.base && y - 9 > p.top && x + 5 > p.x0 && x - 5 < p.x1; }); if (hid !== p.hid) { p.hid = hid; p.g.classList.toggle('is-through', hid); } }
      const flat = (u) => (tilt ? 0 : +!!u.down), order = [...all.values(), ...walls, ...(tilt ? props : [])].sort((a, b) => (flat(b) - flat(a)) || a.at[1] + (a.sy ?? 0) - b.at[1] - (b.sy ?? 0)); let next = null; for (const u of order.reverse()) { if (u.g.nextSibling !== next || u.g.parentNode !== tokens) tokens.insertBefore(u.g, next); next = u.g; }
    }
    return { step, tick, all, cue };
  };
})();
