// The runner's abilities in one list (drafts/PROPOSAL-runner-shaping.md, step 1, 2026-11-18). A read only: it changes nothing and
// rolls nothing. It gathers what today lives in four places (born traits, earned traits, a specialisation, a build's moves and
// payload) and, for what is earned by stats, how far the runner is from each gate. The screen that shows it is not built yet.
//
// Earned traits arrive as a story and their progress stays hidden (HANDOFF.md, agreed rules), so they appear only once held.
// A specialisation also needs jobs on overwatch with its kit; that count is hidden progress too, so only the stat gate is read.
import { TRAITS } from '../data/traits.js';
import { EARNED_TRAITS } from '../data/earnedTraits.js';
import { SPECIALISATIONS } from '../data/specialisations.js';
import { MOVES, PAYLOADS, PASSIVES, pieceKit, buildMoves, ABILITY_SLOTS } from '../data/builds.js';
import { roomFor } from './builds.js';
import { kitJobs } from './specialisations.js';

/** Base stats short of a gate: [{ stat, need, have }], empty when met. Base stats only, before gear and traits, as the offers read them. */
export function missingFor(op, needs = {}) {
  return Object.entries(needs)
    .map(([stat, need]) => ({ stat, need, have: op?.stats?.[stat] ?? 0 }))
    .filter((m) => m.have < m.need);
}

/**
 * Everything a runner holds, and what is gated by stats: { held, reachable }.
 *   held       [{ kind: 'born'|'earned'|'spec'|'move'|'payload'|'passive', id, name, desc }]
 *   reachable  [{ kind: 'spec'|'move'|'payload'|'passive', id, name, desc, needs, missing, kit? }] for open places only: a specialisation while
 *              they have none, a piece while there is room for it (core/builds.js roomFor: a free slot of the five, one payload at most). `missing` is empty when the stats are met; a bow piece's `kit` is its
 *              jobs carrying a bow (2026-12-07).
 */
export function abilitiesOf(op) {
  const held = [];
  for (const id of op?.traits ?? []) if (TRAITS[id]) held.push({ kind: 'born', id, name: TRAITS[id].name, desc: TRAITS[id].desc });
  for (const e of op?.earned ?? []) if (EARNED_TRAITS[e.id]) held.push({ kind: 'earned', id: e.id, name: EARNED_TRAITS[e.id].name, desc: EARNED_TRAITS[e.id].desc });
  const spec = op?.spec && SPECIALISATIONS[op.spec.id];
  if (spec) held.push({ kind: 'spec', id: op.spec.id, name: spec.name, desc: spec.desc });
  const build = op?.build ?? {};
  const pieces = { move: MOVES, payload: PAYLOADS, passive: PASSIVES };
  for (const [slot, id] of [...buildMoves(build).map((m) => ['move', m]), ['payload', build.payload], ...(build.passives ?? []).map((p) => ['passive', p])]) {
    const p = pieces[slot][id];
    if (p) held.push({ kind: slot, id: p.id, name: p.name, desc: p.desc });
  }

  const reachable = [];
  // A bow piece also carries its jobs gate (`kit`, as skillMenu: jobs carrying a bow, data/builds.js BOW_JOBS; 2026-12-07): it is offered only when
  // both are met (core/builds.js eligiblePieces).
  const gate = (kind, id, def) => reachable.push({ kind, id, name: def.name, desc: def.desc, needs: { ...(def.needs ?? {}) }, missing: missingFor(op, def.needs),
    ...(pieceKit(def) ? { kit: { ...pieceKit(def), inside: true, have: op?.track?.[pieceKit(def).kit] ?? 0 } } : {}) }); // a Liner piece's too (2026-12-10)
  if (!spec) for (const [id, def] of Object.entries(SPECIALISATIONS)) gate('spec', id, def);
  for (const slot of ['move', 'payload', 'passive']) {
    for (const [id, def] of Object.entries(pieces[slot])) if (!def.draft && roomFor(op, def)) gate(slot, id, def); // a draft piece (part B) is not reachable yet
  }
  return { held, reachable };
}

const STATE_ORDER = { held: 0, ready: 1, locked: 2 };

/**
 * The skills menu (2026-11-19): every move, payload and specialisation in the game, whether the runner holds it or not, for the list
 * on their page. A read only, like abilitiesOf.
 *   held   [{ slot, id }] the places, in order: the ABILITY_SLOTS shared slots (save v127, 2026-12-12), filled first with their moves in
 *          the order learned and then their payload and their passives ({ slot: 'move'|'payload'|'passive', id }), the rest { slot: null, id: null }; then the
 *          specialisation's place ({ slot: 'spec', id or null }), outside the five.
 *   items  [{ slot, id, name, desc, needs, missing, state, full, why }] held first, then ready, then locked (a stable order inside each).
 *          state 'held' (theirs), 'ready' (every gate met and room for it: they can learn it at a level-up, core/levelup.js),
 *          'locked' (a gate short, or `full`: no room, and an ability or specialisation, once learned, is not replaced). `why` says what
 *          is full: 'slots' (all five taken), 'payload' (they carry one already) or 'spec' (they have one); null when not full.
 *          A specialisation also carries `kit` { kit, inside, need, have }: jobs on overwatch with its kit (or, `inside`, on the inside team
 *          carrying it: the Stringer's bow), a gate of its own (shown since the level-ups, 2026-11-20: a requirement, not a story; owner's
 *          call 3 of 2026-11-18). A bow piece carries the same, for jobs carrying a bow (data/builds.js BOW_JOBS, 2026-12-07).
 * A draft piece (part B) is left out, as in abilitiesOf.
 */
export function skillMenu(op) {
  const build = op?.build ?? {};
  const moves = buildMoves(build).filter((id) => MOVES[id]);
  const payload = PAYLOADS[build.payload] ? build.payload : null;
  const passives = (build.passives ?? []).filter((id) => PASSIVES[id]);
  const spec = op?.spec?.id ?? null;
  const filled = [...moves.map((id) => ({ slot: 'move', id })), ...(payload ? [{ slot: 'payload', id: payload }] : []), ...passives.map((id) => ({ slot: 'passive', id }))];
  const sources = { move: MOVES, payload: PAYLOADS, passive: PASSIVES, spec: SPECIALISATIONS };
  const items = [];
  for (const slot of ['move', 'payload', 'passive', 'spec']) {
    for (const [id, def] of Object.entries(sources[slot])) {
      if (def.draft) continue;
      const needs = { ...(def.needs ?? {}) };
      const missing = missingFor(op, needs);
      const held = slot === 'spec' ? spec === id : slot === 'move' ? moves.includes(id) : slot === 'passive' ? passives.includes(id) : payload === id;
      const full = !held && (slot === 'spec' ? spec !== null : !roomFor(op, def));
      const why = !full ? null : slot === 'spec' ? 'spec' : filled.length >= ABILITY_SLOTS ? 'slots' : 'payload';
      // The jobs gate: a specialisation's jobs with its kit (on overwatch, or inside carrying it: the Stringer), a bow piece's jobs carrying a bow.
      const kit = slot === 'spec' ? { kit: def.kit, ...(def.inside ? { inside: true } : {}), need: def.jobs ?? 0, have: kitJobs(op, def) }
        : pieceKit(def) ? { ...pieceKit(def), inside: true, have: op?.track?.[pieceKit(def).kit] ?? 0 } : null; // a bow or Liner piece
      const kitShort = kit ? kit.have < kit.need : false;
      items.push({ slot, id, name: def.name, desc: def.desc, needs, missing, full, why, ...(kit ? { kit } : {}), state: held ? 'held' : !full && !missing.length && !kitShort ? 'ready' : 'locked' });
    }
  }
  items.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state]);
  const open = Array.from({ length: Math.max(0, ABILITY_SLOTS - filled.length) }, () => ({ slot: null, id: null }));
  return { held: [...filled.slice(0, ABILITY_SLOTS), ...open, { slot: 'spec', id: spec }], items };
}
