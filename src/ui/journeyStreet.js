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

// ---- a long job's street (ui/jobroad.js, 2026-12-26): the same pictures, with somewhere to stand at each stop
/** Where a prep stop (data/prepStops.js) stands, for the places already drawn: a section, or one by district. Any other stop is on an ordinary street. */
export const STANDS = {
  prep_docks_crane: 'crane', prep_docks_ferry: 'pier', prep_docks_tally: 'gate', prep_docks_bonded: 'coldstore',
  prep_oldtown_mahjong: 'mahjong', prep_oldtown_tram: 'tram', prep_oldtown_stairwell: 'tenement', prep_oldtown_generator: 'tenement', prep_oldtown_herbal: 'shops',
  prep_market_mahjong: 'parlour', prep_market_clinic: 'clinic', prep_market_handset: 'stalls', prep_market_neon: 'dragon',
  prep_heights_lockers: 'arcade', prep_heights_steps: 'steps', prep_heights_reception: 'lobby', prep_heights_loading: 'bay',
  prep_basin_betting: 'tote', prep_basin_undercroft: 'undercroft', prep_basin_tack: 'stables', prep_basin_laundry: 'stables',
  prep_tea_contact: { docks: 'canteen', oldTown: 'steps', nightMarket: 'stalls', heights: 'counter' }, // a tea house, or somewhere with a counter
  prep_uniform: { oldTown: 'market', nightMarket: 'silk' },
};
/** Sections that are nowhere in particular: for a stop with no picture of its own, and for the way in on the job's day. */
export const ORDINARY = {
  oldTown: ['shops', 'tenement', 'scaffold', 'steps'], docks: ['stacks', 'repair', 'tanks', 'coldstore'], nightMarket: ['fortune', 'games', 'silk', 'stalls'],
  heights: ['gates', 'garden', 'steps', 'demo'], basin: ['rail', 'terrace', 'float', 'gate'],
};
/** Stops where being caught is a searchlight in the face: the Red Lantern launch's, off the ferry pier. */
export const SPOTLIT = new Set(['prep_docks_ferry']);
const standOf = (stop, district) => { const s = STANDS[stop]; return typeof s === 'object' ? s[district] : s; };

/** A long job's street in one district: streetOf's shape, and where on it each of `stops` and the job's way in stand ({ at: { stop: n }, door: n }). */
export function roadStreet(seed, id, district, stops) {
  const rng = hashRng('road', seed, id, district); const place = {};
  for (const s of stops) { const own = standOf(s, district); if (own) place[s] = own; }
  const spare = shuffled(ORDINARY[district] ?? [], rng), next = () => spare.find((x) => !Object.values(place).includes(x)) ?? spare[0];
  for (const s of stops) place[s] ??= next();
  const door = next(), need = [...new Set([...Object.values(place), door])];
  const rest = shuffled((STREETS[district] ?? []).filter((x) => !need.includes(x)), rng);
  const list = shuffled([...need, ...rest].slice(0, LONG), rng);
  return { sections: list.map((s) => `street-${district}-${s}`), close: streetOf(seed, id, district).close,
    at: Object.fromEntries(stops.map((s) => [s, list.indexOf(place[s])])), door: list.indexOf(door) };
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
