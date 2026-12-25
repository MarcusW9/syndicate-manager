// Which street a journey runs past (ui/journey.js, 2026-12-25): its district's sections in an order of its own, one of four lights, and what
// passes close by. All of it comes from the save's seed and the journey's id, so a journey keeps its street and nothing is saved. Picture only.
// The drawings are scripts/journey-sections.mjs, made into src/ui/art/journey/ by scripts/bake-journey-art.mjs.
import { hashRng } from '../core/rng.js';

/** Every section there is, by district: a picture each, `street-<district>-<id>.webp`. */
export const STREETS = {
  oldTown: ['shops', 'tram', 'market', 'scaffold', 'shrine', 'steps', 'tenement', 'mahjong'],
  docks: ['stacks', 'crane', 'coldstore', 'canteen', 'pier', 'repair', 'tanks', 'gate'],
  nightMarket: ['stalls', 'dragon', 'silk', 'clinic', 'parlour', 'games', 'mast', 'fortune'],
  heights: ['lobby', 'arcade', 'steps', 'demo', 'counter', 'gates', 'garden', 'bay'],
  basin: ['rail', 'stand', 'stables', 'tote', 'gate', 'float', 'undercroft', 'terrace'],
};
/** The sections a journey takes before its street comes round again. */
export const LONG = 6;
/** The light, a class on the stage (`styles.css` ".jny__air"); evening is the pictures as they are. */
export const LIGHTS = ['evening', 'night', 'rain', 'morning'];
/** What passes close by, a picture each: `front-<district>-<n>.webp`. */
export const CLOSE = 4;

function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** A journey's street: { sections, light, close }, the names of its pictures in order. */
export function streetOf(seed, id, district) {
  const rng = hashRng('street', seed, id, district);
  return {
    sections: shuffled(STREETS[district] ?? [], rng).slice(0, LONG).map((s) => `street-${district}-${s}`),
    light: LIGHTS[Math.floor(rng() * LIGHTS.length)],
    close: shuffled(Array.from({ length: CLOSE }, (_, i) => i), rng).map((i) => `front-${district}-${i}`),
  };
}
