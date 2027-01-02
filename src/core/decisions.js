// Decision messages: blocking inbox messages that wait for the player to pick an option.
// A message carries { kind, options: [{ id, label }], payload }; RESOLVERS maps kind -> resolver.
// Pure logic.

import { RENEWAL_RESOLVER } from './renewals.js';
import { HEAT_RESOLVER } from './heat.js';
import { RAID_RESOLVER } from './raids.js';
import { RETIREMENT_RESOLVER } from './retirement.js';
import { POACH_RESOLVER } from './mobility.js';
import { CONTRACT_RESOLVER } from './contracts.js';
import { EXPEDITION_RESOLVER } from './expeditions.js';
import { ROOFTOP_RESOLVER } from './feuds.js';
import { TONG_DUEL_RESOLVER } from './tongduel.js';
import { copyState } from './copy.js';

/** kind -> (state, msg, optionId) => void. Mutates the (cloned) state; leaves msg.resolved to decide. */
export const RESOLVERS = {
  renewal: RENEWAL_RESOLVER,
  heat: HEAT_RESOLVER,
  raid: RAID_RESOLVER,
  retirement: RETIREMENT_RESOLVER,
  poach: POACH_RESOLVER,
  rooftop: ROOFTOP_RESOLVER, // our runner and another tong's want to settle it on a roof (core/feuds.js)
  'tong-duel': TONG_DUEL_RESOLVER, // three against three, set up between two tongs (core/tongduel.js); the answer carries who goes: 'each@a,b,c'
  contract: CONTRACT_RESOLVER, // a security post that is hit (core/contracts.js)
  expedition: EXPEDITION_RESOLVER, // an expedition's deal gone wrong (core/expeditions.js)
};

/** Resolve one option on a decision message. Returns a new state; unknown ids or kinds change nothing. */
export function resolveDecision(prev, msgId, optionId) {
  const msg = prev.inbox.find((m) => m.id === msgId);
  const base = msg?.kind === 'tong-duel' ? String(optionId).split('@')[0] : optionId;
  const resolver = msg && RESOLVERS[msg.kind];
  // A raid call's options are live (who is home changes after it is posted), and RAID_RESOLVER checks them itself.
  if (!resolver || msg.resolved || (msg.kind !== 'raid' && !msg.options?.some((o) => o.id === base && !o.disabled))) return prev;
  const state = copyState(prev);
  resolver(state, state.inbox.find((m) => m.id === msgId), optionId);
  return state;
}
