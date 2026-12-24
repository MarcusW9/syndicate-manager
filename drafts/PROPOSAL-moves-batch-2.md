# Proposal: the moves, reviewed, and a second batch (2026-12-23)

Owner, 2026-12-23: review the moves, improve the writing, say whether they are strong enough, and propose more that make fun combinations.

**Done:** the wording of every card (changelog 2026-12-23). **Built 2026-12-24** (owner: "Go for it"): the three moves in section 3 and the fixes in section 2, two of them changed by measuring first. **Overcharge** does 12 HP more, no vent: +4. **Pinning Shot's orders**: only a medic or hacker is freed to protect, as freeing a fighter hurt the crew (`docs/sims/protect-orders-2026-12-24.md`). Numbers as built: `docs/sims/moves-2026-12-24.md`. The rest below is the proposal as it was.

Measured with `scripts/sim-moves.mjs`: `docs/sims/moves-2026-12-23.md` (assault rifles) and `docs/sims/moves-2026-12-23-starter-guns.md` (the sidearm every runner starts with). A **gain** is points of clean wins (won, nobody down) over the same crew without the piece, each about ±1 to ±1.5. The new moves ran on a prototype engine, hands-off. The numbers show strength. They do not show fun: that needs the playtest.

## 1. Are today's moves strong enough?

| | Assault rifle | Starting sidearm | Reading |
| --- | --- | --- | --- |
| Ricochet | +17 | +14 | Strong. The benchmark |
| Frag Grenade | +14 | +15 | Strong; weak against a swarm of hired guns |
| Over Here | +12 | +8 | Strong |
| Through and Through | +9 | +6 | Good |
| Jump Start | +8 | +5 | Good |
| Contagion Vector | +7 | +7 | The best payload |
| Ice Rounds, Frost Grenade, Pinning Shot | +4 to +5 | +4 to +6 | About right |
| Counter, Surge Rounds, Incendiary, Cytotoxic, Rout | +2 to +4 | +2 to +5 | Modest |
| **Overcharge** | **+0** | **+1** | Too weak: the attack lost to venting costs what the beam gains. Against a move that does nothing at all, the design reviewer measured −4 |
| **Surge Arrow** | **+0** | **+1** | Too weak: Pinning Shot does the same to everyone |
| **Breacher** | **0, fires in 0% of fights** | +2 | Stops working once a runner buys a gun |
| Spike | 0 alone, **+9 to +14** beside a status | 0, +13 to +17 | Good: the best combination piece in the game |
| Chain Reaction | 0 alone, +5 with Incendiary | 0, +6 | Fine |
| **Adrenaline Rush** | 0 alone, **+1** with Ricochet | 0, +2 | Too weak |
| **Corrosive Rounds** | 0 alone, 0 beside Spotter's Eye | 0, 0 | Too weak unless its carrier also pins |

The shotgun's three were not re-run (they need the fight map). `docs/sims/shotgun-pieces-2026-12-17.md`: Both Barrels strong, Slug and Knocked Back weak.

**Why several combinations never happen.** Most enemies have 10 to 20 HP and an assault rifle hits for 16. A combination that needs one enemy to be set up, survive, and then be hit again rarely gets its second hit. Combinations work when they trigger on something that happens anyway: a fall, a whole group, a shot at the crew, a shield.

## 2. Fixes to what is built

| Fix | Measured | Note |
| --- | --- | --- |
| **Breacher** triggers on any armour plate broken, not only a shot the plate stops | 0 to +2 | Changes the owner's rule of 2026-11-19. Its own trigger, so Ice Rounds cannot chill twice in one hit |
| **Adrenaline Rush** works on any enemy the runner drops, still once a fight | +1 to +6 (sidearm +2 to +8) beside Ricochet | Simplest card of the lot |
| **Overcharge** no longer vents, **and** hits harder | No vent alone: only +1 over a move that does nothing. Double damage with the vent still in: −2 (the design reviewer's probe, 6,000 fights a row) | Needs both; the pair is not measured yet. Reopens the Liner numbers of 2026-12-10 |
| **Pinning Shot** no longer keeps its carrier off Protect for the whole fight | 57% to 61% clean wins (same probe; 59% with no move at all) | `core/fight.js hasMove`: only a move with limited uses should |

Two smaller things found: Spike adds no bonus when exposed or frozen is the enemy's only status, though the comment in `strike` says it should. Corrosive on a kill was tried as well and is not worth it (+1).

## 3. New moves

### Recommended: build these three

**Payback** (Nerve 9, Shooting 8). +13 / +11 alone; fires in 93% of fights.
> Takes a free shot at an enemy who hurts another runner. Up to twice per fight, at most once a round. Works with any weapon, but a close weapon needs the enemy within reach.

- *Combinations:* **Over Here** or Loudmouth on a tough runner: the guns point at them, and each hit is answered (+11 on top of Over Here). The free shot carries the runner's payload, so with **Incendiary** it sets the shooter burning, which wakes a teammate's **Spike** (+16 / +21).
- *When something else is better:* a crew that is rarely hit; Ricochet against a crowd.
- *In the fight:* the hit lands, a line snaps back from the teammate to the shooter, one shot. Nothing for the player to press.
- *New rule:* one trigger, "an enemy's shot hurt another runner". It opens a whole family of loyalty moves.
- *Watch:* it is the strongest of the three. If it crowds out others, one use instead of two.

**I've Got You** (Nerve 8, Endurance 8). +7 / +5 on the medic; fires in 53% of fights.
> When the runner steps in front of a shot meant for another runner, that runner takes a free shot back at the enemy. Up to twice per fight, at most once a round.

- *Why:* shielding is the busiest thing a runner does after shooting, and no ability uses it. Medics almost never patch in a fight (they shield), so a move that waits for a patch never fires: that version was tried.
- *Combinations:* it is a handoff. The shot is the **covered** runner's, with their weapon and payload: cover the one with a rifle and Incendiary, not the one with a knife. With Over Here on a second runner, +4.
- *When something else is better:* on a shooter, who seldom protects. Jump Start for a crew that goes down often.
- *New rule:* one trigger, "took a shot for another runner".

**Stare Down** (Nerve 10). +8 / +5 alone; fires in 84% of fights.
> Dropping an enemy pins the next one in the group, who loses the next action. Works on every enemy dropped, with any weapon.

- *Combinations:* pinned is a status, so a teammate's **Spike** shoots the pinned one (+17 / +13). **Ricochet** dropping two pins two. **Through and Through** carries on into the enemy just pinned.
- *When something else is better:* against one tough enemy, where nobody falls; Rout when the enemy is the kind who runs.
- *New rule:* none. It is data in today's words.
- *Watch:* no limit on uses, so it needs the Pinning Shot orders fix first.

### Worth a look later

**Firebomb** (Demolitions 8): burns a whole group for 5 HP. Alone it is worth almost nothing (+1), but it feeds **Chain Reaction** (+14 / +13) and **Spike** (+17 / +12): a true combination piece. At two rounds of 5 HP it is stronger than Ricochet alone (+21), so it must stay at one. It overlaps the canisters in `drafts/PROPOSAL-elements.md` 4.1, so decide it with fire.

### Tried and dropped

- **Strobe Charge** (a group loses its action): +4 / +3, and +18 with Spike, but the Frost Grenade already does both (+4 and +21).
- **Rattle** (breaking a plate pins the enemy): about +1, even on any plate broken.
- **Back In** (a patch, or a shield, gives a spent move back): fired in 1% of fights at most.

## 4. Builds this opens

| Build | Who | What happens |
| --- | --- | --- |
| **Hit my friends, I dare you** | Over Here on a tough runner, Payback + Incendiary on a shooter, Spike on a third | The enemy shoots the tough one, gets shot back and set alight, and Spike follows |
| **The bodyguard** | I've Got You on the medic, the best gun on the runner they protect | Every blocked shot is a free shot for the best gun |
| **Nobody moves** | Ricochet + Stare Down, Spike on a teammate | One shot drops two, two more freeze up, Spike picks one off |
| **Cold open** (works today) | Frost Grenade + Spike on one runner | The throw chills a group and Spike fires at once (+21 / +17) |

## 5. Limits checked

- **No deaths on cautious or steady** in any row, at either weapon level.
- **No loops:** Payback and I've Got You have two uses and fire once a round. A free shot is not an enemy's shot, so neither can set itself off. Stare Down can chain with Through and Through, which is once a fight.
- **A caution on the measurement:** holding an attack move takes a runner off the crew's default Protect order, which alone shifts results by about 3 points. The sim compares against a stand-in move so that is not counted as the move's own strength.

## 6. For the owner

1. Which of Payback, I've Got You and Stare Down to build. Recommended: all three, Payback first.
2. The four fixes in section 2. Recommended: all four, with Overcharge measured first.
3. The names.

After that: three looks each in the Ability Lab (`/mockup-ability`), the owner picks, then the build with tests, and the planning odds on the same rules.
