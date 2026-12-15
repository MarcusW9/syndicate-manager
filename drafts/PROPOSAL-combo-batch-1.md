# Proposal: combo batch 1, the payoffs (2026-12-12)

Owner, 2026-12-12: "I want to start developing new combos and abilities", then picked all four pieces below. This is the HANDOFF's next step
after the playtest ("the rest of the abilities and traits from the bank, starting with ones that fit today's triggers"), under the owner's
call of 2026-12-11: fewer locks, more overlapping combinations. The bank itself (2026-12-06) was never saved to the repo; this batch is
drawn from the gap in what is built instead.

## The gap

Every payload but Breacher and Rout **applies** something (infected, burning, marked, pinned, shock). Almost nothing **cashes a status in**:
Breacher reads a mark, Rout reads a mark, the Firestarter reads a burn. So a crew of appliers sits side by side without combining. Batch 1 is
four payoffs, each written only in vocabulary words and naming no other piece (`tests/vocab.test.js` holds both rules).

## The pieces (draft names, numbers and wording: Claude's, the owner's to rewrite)

| Piece | Slot | Does | Pays off | Counter |
| --- | --- | --- | --- | --- |
| **Cash In** | payload | A hit that lands past the plate deals 10 HP more for each status the target carries (any of the six), at most 3. | Anyone who applies anything | A crew with no appliers; it does nothing on its own |
| **Corrosive** | payload | A hit, or a plate crack, on a body that is burning or infected exposes it: its next hit from the crew ignores its plate and deals 10 HP more. | Incendiary, the Vectors, the Firestarter | Machines that never get infected and a crew with no fire |
| **Second Wind** | payload | Once a fight: a kill on a body carrying any status gives the killer's move back its use (a second Ricochet, Counter, Through and Through or Overcharge). | Any status, any move | A runner with no move, or one who has not used it yet |
| **Chain Reaction** | move | Once a fight: when a body that is burning or infected goes down (to anything, a tick included) and the carrier dropped it or put a status on it, it bursts: half the carrier's hit on every other enemy up in its group, no roll, plates take their share. | DoTs, crowds | Armour: a half hit rarely gets past a plate; spread-out groups |

What each is on its own: Cash In and Second Wind do nothing alone (as Spotter's Eye does nothing alone); Corrosive is a weak payload on
its own carrier's burn-less hits; Chain Reaction needs a DoT on the crew. All four are crew pieces by design, so squad composition stays
the headline (`PROPOSAL-combat-builds.md` question 1).

## The new words (`core/fight.js VOCAB`)

- **if `targetHas`** takes two group words as well as a status: `dot` (infected or burning) and `any` (any status). The "few strong tags"
  rule: pieces read a family, so a new DoT joins every payoff for free.
- **when `onLand`**: a runner's attack (a plain shot, a bounce, a carry-on, a bank, a Counter) gets past the plate, before anyone knows if it
  drops the target. The only trigger that can change the hit itself. **what `more`** `{ hp, per: 'status', cap }`: that much more HP on
  the hit. The statuses are counted as the shot is rolled (an `exposed` the hit uses up still counts).
- **when `onFall`**: an enemy goes down to anything, and this runner dropped it or put a status on it. Tick kills have no killer, so
  `onKill` can't hear them. **who `group`**: every other enemy up in the fallen body's group. **what `splash`** (a share of the carrier's
  hit): that hit on each, no roll, through `landHit` (plates as any hit, no wobble below 1). A kill from a splash is the carrier's kill, so
  their payload's onKill pieces and the fallen body's carried spreads (the Contagion jump) fire from it.
- **who `self`** and **what `refresh`**: the runner's spent move gets its use back. Once a fight per piece (`r.refreshed`). Nothing is used
  up if the move is unspent.

## Guardrails (as the engine's, unchanged in spirit)

- No loops: Chain Reaction is once a fight and its splash never fires it again; Second Wind is once a fight; a refreshed move is still
  once more, not forever.
- No status stacks (Cash In reads statuses, it adds none).
- Every effect says itself: Cash In's hit line carries `cashed` (how many statuses), the splash its own lines (`blastHit`, `blastOut`),
  Second Wind its line (`refresh`).
- The death rule is the sim's: no death on cautious or steady (`scripts/sim-combos.mjs` stops at once if it sees one).

## Order

1. These words and the four pieces, `draft: true` (never offered, not reachable), with tests. **This change.**
2. `node scripts/sim-combos.mjs` (it reads every piece, drafts included): the pairs that matter are Cash In beside each applier, Corrosive
   beside Incendiary and the Vectors, Second Wind beside Ricochet + any applier, Chain Reaction beside Contagion and Incendiary. Bars: none
   worse than no build, any "far stronger" row read with the owner, no death on cautious or steady.
3. The owner reads the numbers and the names; then three looks each in the Ability Lab (`/mockup-ability`), the owner picks.
4. Offered (drop `draft`), with the stage's looks, the owner's wording, a changelog entry and screenshots.

## Open for the owner

- Names and wording (all four are Claude's).
- Stat gates (first values: Cash In Cool 10, Corrosive Tech 10, Second Wind Cool 11, Chain Reaction Tech 10).
- Should Chain Reaction's splash ignore plates (stronger, no armour counter) or keep them (as proposed)?
