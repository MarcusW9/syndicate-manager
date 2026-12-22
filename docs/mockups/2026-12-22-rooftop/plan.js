// The rooftop's rolls, settled before anything moves (as the game's rounds are): a seeded list of beats with their damage. The page
// only plays them. Mockup numbers, not the game's rules. No DOM here, so node can run it (tune.mjs).
(function (root) {
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // What the call to your runner changes: press (hits more, gets hit more), read (even), wait (gets hit less, counters more)
  const CALL = { press: { hit: 0.08, open: 0.13, counter: 0, attack: 1.35 }, read: { hit: 0, open: 0, counter: 0, attack: 1 }, wait: { hit: -0.02, open: -0.1, counter: 0.12, attack: 0.8 } };
  function plan({ seed, mine = 'nun', call = 'read' }) {
    const r = rngOf(seed), C = CALL[call], foe = mine === 'nun' ? 'gun' : 'nun';
    const hp = { nun: 100, gun: 100 }, dealt = { nun: 0, gun: 0 }, landed = { nun: 0, gun: 0 }, tried = { nun: 0, gun: 0 }, beats = [];
    let far = true, shells = 4, both = false, last = '';
    const chance = (who, p) => r() < p + (who === mine ? C.hit : 0) + (who === foe ? C.open : 0);
    const roll = (a, b) => Math.round(a + r() * (b - a));
    const hit = (who, a, b, p) => { tried[who]++; if (!chance(who, p)) return 0; const v = who === 'nun' ? 'gun' : 'nun', d = Math.min(hp[v], roll(a, b)); hp[v] -= d; dealt[who] += d; landed[who]++; return d; };
    const over = () => hp.nun <= 0 || hp.gun <= 0;
    const draw = (opts) => { const o = opts.filter(([n, w]) => w > 0 && (n !== last || opts.length === 1)); let k = r() * o.reduce((s, x) => s + x[1], 0); for (const [n, w] of o) { k -= w; if (k <= 0) return n; } return o[0][0]; };
    const w = (who) => (who === mine ? C.attack : 1);
    while (!over() && beats.length < 40) {
      const b = {};
      if (far) {
        b.do = draw([['shot', shells > 0 ? 3 * w('gun') : 0], ['rush', 1.5 * w('nun')], ['reload', shells <= 0 ? 8 : 0], ['both', !both && shells >= 2 && hp.gun < 62 ? 3 : 0], ['circle', beats.length > 1 && last !== 'circle' ? 0.6 : 0]]);
        if (b.do === 'shot') { shells--; b.d = [hit('gun', 18, 25, 0.56)]; far = !!b.d[0]; }
        else if (b.do === 'both') { both = true; shells -= 2; b.d = [hit('gun', 17, 23, 0.5)]; b.d.push(over() ? 0 : hit('gun', 20, 27, 0.55)); far = !!(b.d[0] || b.d[1]); }
        else if (b.do === 'rush' || b.do === 'reload') { if (b.do === 'reload') shells = 4; b.d = [hit('nun', 10, 14, 0.68)]; far = false; }
      } else {
        b.do = draw([['flurry', 3 * w('nun')], ['leap', 1.4 * w('nun')], ['butt', 1.6 * w('gun')], ['blast', shells > 0 ? 1.9 * w('gun') : 0]]);
        if (b.do === 'flurry') { b.d = []; for (let i = 0; i < 3 && !over(); i++) b.d.push(hit('nun', 4, 8, 0.6)); b.kick = over() ? 0 : r() < 0.55 ? hit('nun', 7, 11, 0.7) : -1; far = b.kick > 0; }
        else if (b.do === 'leap') { b.d = [hit('nun', 14, 20, 0.55)]; far = !b.d[0]; }
        else if (b.do === 'butt') { b.d = [hit('gun', 13, 18, 0.62)]; if (b.d[0]) far = true; else { const c = r() < 0.45 + (mine === 'nun' ? C.counter : 0); b.counter = c ? hit('nun', 14, 19, 0.85) : 0; } }
        else if (b.do === 'blast') { shells--; b.d = [hit('gun', 27, 35, 0.58 - (mine === 'nun' ? C.counter * 0.4 : 0))]; if (b.d[0]) far = true; else b.after = hit('nun', 6, 10, 0.75); }
      }
      last = b.do; b.hp = { ...hp }; b.far = far; beats.push(b);
    }
    return { beats, win: hp.nun > 0 ? 'nun' : 'gun', hp, dealt, landed, tried };
  }
  root.Rooftop = { plan, rngOf };
})(typeof window === 'undefined' ? globalThis : window);
