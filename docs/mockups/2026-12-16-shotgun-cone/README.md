# The shotgun's cone on the real maps (2026-12-16)

Picking up HANDOFF's "The shotgun as a cone": the owner's rule (2026-12-13) is that the shot is a cone worked out on the fight map, every
enemy inside is hit, and one close by takes the full damage, less with distance. Claude's draft numbers were 25° either side, reach
about 160 of the map's 360 units, full damage within 60, about a quarter at the edge, and a **Close in** order. Before any of it goes in
`src/`, this reads those numbers on the game's own maps.

- `cone.mjs`: the study, and `--bake` writes the Ability Lab card's map (`../ability-lab/abilities/shotguncone-map.js`).
- `index.html`: those three cards on their own, shown to the owner as the artifact "Ability Lab: the shotgun's cone" (https://claude.ai/artifact/MVXNeaKeH56LaGrrTfe39Y).
- The lab card: `../ability-lab/abilities/shotguncone.js`, "The shotgun's cone on a real map" (three cards: the draft from cover, closing
  in as close fighters stand, and closing in but stopping short).

## What the maps say

800 fights: five districts (Docks, Old Town, Night Market, Glass Heights, the Basin), both zones, 20 seeds, rounds 1-4, four crew and
eight enemies in two groups of four, with the positions the player sees (`core/fightmap.js layoutFight`, `bound: true`).

```
node docs/mockups/2026-12-16-shotgun-cone/cone.mjs
```

| Shot | Caught | Distance |
| --- | --- | --- |
| From cover, draft cone (25°, reach 160) at the nearest enemy | 4.4 of 8 (middle half 3-6); 2.5 of the target's group of 4 | nearest at a median 73 (middle half 60-88) |
| From cover, 15° (an earlier probe) | about 3.3 of 8 | |
| Closed in as close fighters stand (26 short of the group's middle), draft cone at the nearest | **1.5 of 4** (middle half 1-2) | point-blank |
| Closed in, stopping 50 short of the group's middle, 30° at the middle | 2.5 of 4 (middle half 2-3) | a median 62 |

Three things follow:

1. **The fights are small.** Nearly every enemy is within 160 (the target was out of reach in 3% of shots), so the reach is not a real
   limit; the falloff is what separates near from far. And from cover the nearest enemy is usually past 60, so a shot from cover is
   rarely full damage anywhere.
2. **The draft cone is generous from cover:** it catches over half the enemy side, often reaching into the second group.
3. **Closing in the close fighters' way makes the shotgun worse.** The guards' spots spread round a group's middle (a median radius of
   30, up to 55), so a runner standing 26 from the middle has them on several sides and the cone catches one or two. That is the owner's
   "close is devastating" upside down. Stopping short in front of the group, aimed at its middle, puts the group in front of the barrel
   and near the full-damage line.

## Proposed, for the owner

- Close in for the shotgun stops about 50 short of the group's middle on the side the shooter came from, and that shot aims at the
  middle (a stand of its own in `layoutFight`, the nearest free spot if it lands on cover).
- The cone 30° either side when closed in; from cover either keep 25° or narrow it to 15° (fewer caught from range).
- Keep full damage within 60, falling to a quarter at 160.
- Still open: the damage itself (sims against a paper swarm and ordinary groups once the item exists), and a target out of reach
  (fire anyway, proposed; rare on these maps).

The three rules from 2026-12-13 stand: the cone reads the positions the player sees, fixed when the round is planned; the round screen
shows the cone and who is in it before Go; no friendly fire.

## Round 2: the owner's pick (2026-12-16)

> "From cover, the draft cone. It should be up to the character whether they step out and expose or take it from cover i guess it would
> also depend on his health etc"

Settled: the draft cone from cover (25° either side, reach 160, full damage within 60, a quarter at 160). Stepping out to close in is the
runner's own call. The rule for that call (Claude's proposal; owner: "Use this rule") follows the sniper's (`core/fight.js sniperMoves`):

| Risk level | Steps out on their own when |
| --- | --- |
| Cautious | never |
| Steady | above half their HP, and three or more of one group are up |
| Committed | above a quarter of their HP |

Stepping out: a round moving up in the open, then the shot from about 50 short of the group's middle, aimed at it, 30° either side; the
runner stays in the open while there. The player can override it on the round screen (Fire from cover / Step out), and the round screen
says the runner's call and why.
