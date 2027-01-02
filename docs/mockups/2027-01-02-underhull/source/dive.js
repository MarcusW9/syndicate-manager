// One dive, told step by step: where they go, what they meet, and when they turn back. world.js has the rules, stage.js the picture, `ui` the page around it.
import { hashRng } from '../../../../src/core/rng.js';
import { statName } from '../../../../src/ui/shared.js';
import { CHECKS, HP, MEET, TOP, cashAt, chance, fight, foesFor, makeWay } from './world.js';
import { CHECKS as SAY, DOOR, FIGHTS, FINDS, GEAR, STANDOFF, TALK, UI } from './copy.js';
import { BAY, HOLE, makeStage } from './stage.js';

const fill = (t, o) => t.replace(/\{(\w)\}/g, (_, k) => o[k] ?? ''), yen = (n) => `¥${n.toLocaleString('en')}`;
export function dive({ box, ops, seed, layer, rule, ui, first }) {
  const top = TOP[first ? MEET[first] : layer], row = makeWay(seed, top, first), roll = hashRng('dive', seed), S = makeStage(box, row, ops), crew = S.crew; let called = false, choose = null;
  const D = { s: top, cash: 0, gear: [], trained: {}, end: null, seed, top }; for (const f of crew) f.hp = HP;
  const name = (f) => f.op.handle, pick = (a) => a[Math.floor(roll() * a.length)], up = () => crew.filter((f) => f.hp > 0), tell = (t, tone) => ui.log(t, tone), show = () => { for (const f of crew) f.limp = f.hp === HP ? 0 : f.hp ? 0.4 : 0.9; ui.state(D, crew); };
  const best = (stat) => [...up()].sort((a, b) => chance(b.op, stat, D.s) - chance(a.op, stat, D.s))[0];
  const earn = (k = 1) => { const c = Math.round(cashAt(D.s, roll()) * k / 10) * 10; D.cash += c; return yen(c); };
  const harm = (f, n = 1) => { f.hp = Math.max(0, f.hp - n); S.hurt(f); S.say(f.hp ? UI.light : UI.bad, '#ff5c6c'); show(); }, mend = () => { for (const f of crew) f.hp = Math.min(HP, f.hp + 1); show(); };

  async function check(stat, label, f, dir) {
    const p = chance(f.op, stat, D.s), ok = roll() * 100 < p; (D.trained[name(f)] ??= new Set()).add(statName(stat));
    f.to = crew.reduce((m, x) => (dir > 0 ? Math.max(m, x.wx) : Math.min(m, x.wx)), f.wx) + 46 * dir; await S.until(() => f.to == null); f.face = dir;
    ui.check({ see: label, stat: fill(UI.check, { s: statName(stat) }), who: name(f), p }); S.work(f, ['stealth', 'demolitions'].includes(stat) ? 'kneel' : ''); await S.sleep(2); S.rest(f);
    ui.check({ see: label, stat: fill(UI.check, { s: statName(stat) }), who: name(f), p, ok }); S.say(ok ? UI.passed : UI.failed, ok ? '#3de8d8' : '#ff5c6c'); await S.sleep(0.5); return ok;
  }
  /** They come out of the next room, or (`there`) are standing about in it already. */
  function come(who, dir, there) {
    const phone = box.clientWidth < 600, lead = phone ? 205 : 250, from = crew.reduce((a, f) => a + f.wx, 0) / 3, list = foesFor(who, D.s), far = there ? 70 : 0; S.open(D.at + dir, D.s);
    return { from, list, foes: list.map((q, n) => { const big = ['ripper', 'patchwork'].includes(q.kind), slot = from + dir * (lead + far + (big ? 40 : 0) + n * (q.kind === 'hound' ? (phone ? 44 : 64) : phone ? 52 : 74)), f = S.foe(q.kind, n, there ? slot : from + dir * (lead + 420 + n * 60), dir, D.s * 10 + n); f.pace = q.kind === 'hound' ? 2.3 : 1.5 * (f.slow ?? 1); if (!there) f.to = slot; else if (q.kind === 'hound') { f.deep = -165; f.box.style.zIndex = 150000; } return f; }) };
  }
  /** who: whoever it is against (copy.js FIGHTS). Returns false if they are driven out. */
  async function brawl(who, dir, quiet, met = null) {
    if (!quiet) tell(FIGHTS[who].see); ui.foe(FIGHTS[who].name); S.tighten(1);
    const { list, from, foes } = met ?? come(who, dir);
    S.lean(from + dir * (box.clientWidth < 600 ? 92 : 120));
    for (const f of up()) S.aim(f); await S.until(() => foes.every((f) => f.to == null)); for (const f of foes) { f.face = -dir; S.aim(f); }
    const r = fight(crew, list, roll); let t = 0; for (const f of crew) f.was = f.hp; // fight() has settled the health: shown blow by blow
    for (const [when, side, i, j, how] of r.blows) { await S.sleep(when - t); t = when; if (side === 'us') S.strike(crew[i], foes[j], how); else S.strike(foes[i], crew[j], how); if (how) show(); }
    await S.sleep(0.9); ui.foe(null); S.tighten(0); S.lean(null);
    if (!r.won) { S.lean(from); for (const f of crew) { S.up(f); f.to = f.wx - dir * 700; f.pace = 1.5; } show(); S.say(UI.lost, '#ff5c6c'); tell(FIGHTS.lost, 'bad'); await S.sleep(1.6); D.end = 'beaten'; return false; }
    for (const f of crew) S.up(f); S.say(UI.won, '#3de8d8'); if (!quiet || quiet === 'loot') tell(fill(FIGHTS.won, { c: earn() }), 'good'); show(); await S.sleep(1);
    for (const f of S.folk) if (!f.machine) { f.out = false; f.el.classList.remove('is-shut'); f.base = null; f.fled = dir; } if (who === 'patchwork') gear(up()[0]); return true;
  }
  const gear = (f) => { const g = pick(GEAR); D.gear.push(g); ui.got(f, g); show(); };
  async function standoff(cell, dir) {
    const f = best('social'), p = chance(f.op, 'social', D.s), from = crew.reduce((a, x) => a + x.wx, 0) / 3, phone = box.clientWidth < 600; S.open(cell.c + dir, cell.s); S.lean(from + dir * (phone ? 92 : 120)); S.tighten(1);
    for (let n = 0; n < 2; n++) { const x = S.foe(['wrecker', 'cutter'][n], n, from + dir * ((phone ? 205 : 250) + n * 62), dir, 7 + n); S.casual(x); }
    let id = null, left = 15; choose = (v) => { id = v; }; ui.choice({ talk: fill(STANDOFF.talk[1], { n: name(f), p }), left });
    while (!id && !called && left > 0) { const t = S.clock; await S.until(() => id || called || S.clock >= t + 1); if (!id) { left -= 1; ui.choice({ talk: fill(STANDOFF.talk[1], { n: name(f), p }), left }); } }
    id ??= called ? 'leave' : 'talk'; ui.choice(null); choose = null; let helped = false;
    if (id === 'leave') { tell(STANDOFF.left); S.tighten(0); S.lean(null); for (const x of S.folk) S.rest(x); await S.sleep(1); S.clear(); return true; }
    if (id === 'talk') { helped = await check('social', STANDOFF.title, f, dir); if (helped) { tell(fill(STANDOFF.talked, { n: name(f) }), 'good'); for (const x of S.folk) { S.rest(x); x.fled = dir; } } else tell(fill(STANDOFF.failed, { n: name(f) }), 'bad'); ui.check(null); }
    if (!helped) { S.clear(); if (!await brawl('cutters', dir, 'quiet')) return false; tell(STANDOFF.fought, 'good'); }
    S.tighten(0); S.lean(null); mend(); const host = S.resident(cell.c, cell.s); if (host) S.speak(host, STANDOFF.thanks, 4); await S.sleep(4); return true;
  }
  /** A Puppet on its old round: a few steps one way, a few back. */
  async function wander(f, n) { const x = f.wx; f.busy = true; f.pace = 0.5; for (let i = n; f.busy; i++) { f.to = x + (i % 2 ? 46 : -12); await S.until(() => f.to == null); await S.sleep(0.35); } f.pace = 1.5 * (f.slow ?? 1); }
  async function meet(cell, dir) {
    const [kind, id] = cell.event, l = cell.layer; D.at = cell.c;
    if (kind === 'talk') { const host = S.resident(cell.c, cell.s); if (host) S.speak(host, pick(TALK[l])); await S.sleep(3.2); return; }
    if (kind === 'find') { const f = pick(up()); S.work(f, 'kneel'); await S.sleep(1.6); const c = earn(1.2); S.say(c, '#3de8d8'); tell(fill(pick(FINDS[l]), { n: name(f), c }), 'good'); if (l > 2 && roll() < 0.25) gear(f); show(); await S.sleep(0.9); S.rest(f); return; }
    if (kind === 'door') { const f = best('awareness'), x0 = cell.c * BAY; S.lean(x0 + 215); crew.forEach((x) => { x.to = x0 + (x === f ? 92 : 340 + 62 * crew.filter((y) => y !== f).indexOf(x)); }); await S.until(() => crew.every((x) => x.to == null)); for (const x of crew) x.face = x === f ? 1 : -1; S.work(f, ''); S.speak(f, DOOR.says, 5); tell(fill(DOOR.log, { n: name(f) })); await S.sleep(5.4); S.rest(f); S.lean(null); return; }
    if (kind === 'standoff') return void await standoff(cell, dir);
    if (kind === 'fight') return void await brawl(id, dir);
    const [stat, bad] = CHECKS[id], c = SAY[id], f = best(stat), met = ['hounds', 'puppets'].includes(id) ? come(id, dir, true) : null; if (met) { S.lean(met.from + dir * (box.clientWidth < 600 ? 92 : 120)); S.tighten(1); if (id === 'puppets') met.foes.forEach(wander); await S.sleep(1.2); }
    const ok = await check(stat, c.see, f, dir), pays = c.pass.includes('{c}');
    tell(fill(ok ? c.pass : c.fail, { n: name(f), c: ok && pays ? earn(1.4) : '' }), ok ? 'good' : bad === 'none' ? '' : 'bad'); if (ok && id === 'sick') mend(); show(); if (met) for (const x of met.foes) { x.busy = false; x.to = null; if (ok && id === 'puppets') S.drop(x); } // the hounds stay where they are, and the crew goes by in front of them
    await S.sleep(1.1); ui.check(null); if (met && ok) { S.tighten(0); S.lean(null); }
    if (!ok && bad === 'hurt') { if (id === 'gas') S.flash(); harm(f); await S.sleep(1); } else if (!ok && bad !== 'none') await brawl(bad, dir, met ? '' : 'loot', met); // what they are is said once the fight starts
  }
  const enough = () => { if (!D.end) D.end = called ? 'called' : !up().length ? 'hurt' : rule !== 'call' && crew.some((f) => f.hp < (rule === 'any' ? HP : 1)) ? 'hurt' : null; return D.end; };
  async function run() {
    S.enter(row(top).cells[0]); show(); await S.sleep(0.8);
    for (; ; D.s += 1) {
      const r = row(D.s); show();
      for (const cell of r.cells) {
        if (!cell.ladder || cell.hole) { S.open(cell.c, cell.s); await S.go(cell.c * BAY + (cell.hole ? HOLE - 90 * r.dir : 200), r.dir); }
        if (cell.event) await meet(cell, r.dir); if (enough()) break;
      }
      if (D.end) break; await S.down(r.cells.at(-1).c * BAY + HOLE, D.s + 1, r.dir); S.clear(); if (called && !D.end) { D.s += 1; D.end = 'called'; show(); break; }
    }
    if (D.end === 'beaten') D.cash = Math.round(D.cash / 20) * 10;
    for (const f of crew) if (D.end !== 'beaten') S.casual(f); await S.sleep(1); ui.end(D, crew);
  }
  run(); return { S, home: () => { called = true; }, choose: (v) => choose?.(v), D };
}
