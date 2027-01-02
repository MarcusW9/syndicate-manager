// How deep a crew gets by itself, without the picture. Run from the root: node docs/mockups/2027-01-02-underhull/source/sim.mjs
import { CHECKS, HP, TOP, chance, fight, foesFor, makeWay } from './world.js';
import { crewOf } from './crew.js';
import { hashRng } from '../../../../src/core/rng.js';
for (const top of [1, 2, 3, 4]) for (const rule of ['any', 'bad', 'call']) {
  const ends = [], beaten = [];
  for (let seed = 1; seed <= 300; seed++) {
    const crew = crewOf().map((op) => ({ op, hp: HP })), row = makeWay(seed, TOP[top]), roll = hashRng('sim', seed); let s = TOP[top], out = null;
    const hurt = (f, n) => { f.hp = Math.max(0, f.hp - n); }, up = () => crew.filter((f) => f.hp), brawl = (who) => { if (!fight(crew, foesFor(who, s), roll).won) out = 'beaten'; };
    for (; !out && s < 60; s++) for (const cell of row(s).cells) {
      const ev = cell.event; if (!ev || out) continue;
      if (ev[0] === 'fight') brawl(ev[1]);
      if (ev[0] === 'check' || ev[0] === 'standoff') {
        const [stat, bad] = ev[0] === 'check' ? CHECKS[ev[1]] : ['social', 'cutters'], f = up().sort((a, b) => chance(b.op, stat, s) - chance(a.op, stat, s))[0], ok = roll() * 100 < chance(f.op, stat, s);
        if (!ok && bad === 'hurt') hurt(f, 1); else if (!ok && bad !== 'none') brawl(bad);
        if (!out && (ev[1] === 'sick' ? ok : ev[0] === 'standoff')) for (const x of crew) x.hp = Math.min(HP, x.hp + 1);
      }
      if (!out && !up().length) out = 'hurt'; else if (!out && rule !== 'call' && crew.some((x) => x.hp < (rule === 'any' ? HP : 1))) out = 'hurt';
    }
    ends.push(s); if (out === 'beaten') beaten.push(seed);
  }
  ends.sort((a, b) => a - b); console.log(`from layer ${top}, turn back: ${rule}`.padEnd(36), 'levels down', [0.1, 0.5, 0.9].map((q) => ends[Math.floor(300 * q)]).join(' / '), 'driven out', Math.round(beaten.length / 3) + '%');
}
