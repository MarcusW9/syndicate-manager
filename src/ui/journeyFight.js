// A small fight on the way, played from `fight.replay` (core/expeditions.js replayOf) by whichever screen shows it: the street (ui/journey.js) or
// the Nines' halls (ui/ninesMaze.js). This is the order of it; how a shot or a fall looks is each screen's. Nothing here decides anything.

export const LYING = { d: 1, rr: -90, legN: 12, legNk: 14, legF: 3, legFk: 6, armN: 74, armNe: 10, armF: 60, armFe: 10, head: 4, gx: 12, gy: 26, ga: 12 };
export const PUNCH = [[0, { armN: 20, armNe: 120, rr: -4 }, 1100], [0.09, { armN: 88, armNe: 2, rr: 16, legN: 54, legNk: 50, legF: -38, legFk: 6, armF: 50, armFe: 100 }, 1900]];
export const SOUND = { shotgun: 'sniper', rifle: 'sniper', assault: 'assault', liner: 'beam', bow: 'bowLoose' };

/**
 * Sets the whole fight going, and says when it is over (seconds from now). ours: the bodies of `replay.crew`, null for anyone gone since.
 * after(seconds, fn); attack(a, b, how, theirs) with how 0 missed, 1 hit, 2 down; drop(body); aim(body); add(kind, n): one of them comes on;
 * flee(body); leave(body): a neighbour goes back indoors; from: when the first shot is; long: about how many seconds the shots take, if they are not too many.
 */
export function playRounds({ foes, rounds }, ours, { after, attack, drop, aim, add, flee, leave, from, long = 8 }) {
  const all = rounds.reduce((n, r) => n + r.length, 0), gap = Math.max(0.17, Math.min(0.42, long / Math.max(1, all)));
  const at = new Map(), come = (r) => foes.forEach(([kind, round], n) => { if (round === r && !at.has(n)) at.set(n, add(kind, n)); });
  come(1);
  let t = from;
  rounds.forEach((acts, r) => {
    if (r) { after(t, () => come(r + 1)); if (foes.some(([, n]) => n === r + 1)) t += 0.7; }
    for (const [w, a, b, how] of acts) {
      after(t, () => {
        if (w === 'c') attack(ours[a], at.get(b), how, false);
        else if (w === 'e') attack(at.get(a), ours[b], how, true);
        else if (w === 'o' && at.get(a)) drop(at.get(a));
        else if (w === 'f' && at.get(a)) flee(at.get(a));
        else if (w === 'w' && ours[a]) leave?.(ours[a]);
        else if (w === 'd' && ours[a]) drop(ours[a]);
        else if (w === 'u' && ours[a]) { ours[a].out = false; ours[a].el.classList.remove('is-shut'); aim(ours[a]); }
      });
      t += gap;
    }
    t += 0.25;
  });
  return t + 0.4;
}
