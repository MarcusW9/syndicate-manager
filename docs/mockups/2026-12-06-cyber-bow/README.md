# The folding bow (2026-12-06)

Owner, with a reference picture (a woman on a rainy rooftop drawing a lit compound bow): "Add a new archetype of weapon, cyber bow
(name tbd and open to suggestions) ... primarily based on a compound bow ... long range, deadly, quiet. But foldable too, so quite easy
for stealth runs or for assassinations. During battle I imagine ricochet etc might be good for it but there may also be bow only
abilities ... come up with some designs that fall in line with the current SVG designs for guns."

Not in the game. `bows.js` holds the drawings (pure SVG strings, drawn like `ui/art.js`'s gear: flat planes, hard light from the
right, no outlines, the 96×32 frame open and the 64×64 square folded); `build.mjs` writes the static `index.html` and takes
`desktop.png` (1440 wide) and `phone.png` (390 wide). Run: `node docs/mockups/2026-12-06-cyber-bow/build.mjs`.

## The five frames

Each shown street (Standard) and pro (Verified) in the stash under the sodium lamp, pro on a runner under magenta light with green
chrome (the reference's colours), and folded.

| Frame | Kind | Street | Pro | Folds by |
| --- | --- | --- | --- | --- |
| **Jackknife** | folding compound (the reference, our way) | bare aluminium, taped grip, one cam scavenged in hazard yellow | anodised black, hex-dot light panels in the cut-outs, lit limbs and string | split limbs swing back over the riser on hinge knuckles |
| **Kingfisher** | takedown recurve | bamboo laminate | cinnabar lacquer, gold trim, carbon limbs with a light channel, red silk tassel | limbs come off at two bolts, strapped along the riser |
| **Cricket** | pocket compound | black polymer, hazard-yellow cams | graphite, lit cam rings | limbs telescope in; the smallest |
| **Railwire** | coil bow, pro only (like the smart and coil sidearms) | none | clinic white or black shell, coil rings, emitter tips, lit monofilament string | limbs slide into the shell |
| **Old Moon** | heritage horn bow | birch bark, paper talisman | black lacquer, gold clouds, red silk grip; nothing glows (ART.md rule 6) | three pieces in a silk bow bag |

## Arrowheads

A bow shows its runner's payload (`data/builds.js PAYLOADS`) as the head on the arrow, picture only: broadhead (none), needle
(Cytotoxic/Contagion), thermite (Incendiary), tracker (Spotter's Eye), bodkin (Breacher), screamer (Rout). Two new heads for bow-only
ideas: shock head (Short Circuit) and line head (Zip Line).

## Names

Recommended: **Folding bow** for the item (plain, like Sidearm and Rifle), **snapbow** as the street word in lines. Alternatives:
Snapbow as the item name, Whisper bow / Hush bow, Stringer (slang for the carrier). Each bow would get a two-word name like the rifles
(finish word + frame noun): Scrapyard Jackknife, Vermilion Kingfisher, Hazard Cricket, Ice Railwire, Abbot's Old Moon.

## Rules proposed (first values, for the owner to pick from)

- **The item:** ¥1,400, weapon slot; damage 4 rolled on Marksmanship; −1 in among an enemy group (the rifle's `closeRange` is 2);
  Stealth +1 on job rolls; shop only at first (no loot odds move), as the nunchaku.
- **Folds to one bag cell** (`CELLS`: rifle and sidearm 3, nunchaku 2).
- **Overwatch with no heat:** Marksmanship, 2 shots, damage 4, open ground only (the rifle: damage 5, heat +1 a shot).
- **Which weapon fights** (`core/battle.js weaponOf`): with a bow and a sidearm in the bag, the bow on a stealth approach, the sidearm
  on a loud one.
- **First arrow:** on a stealth approach a bow carrier takes one shot before round 1.
- **Bow-only moves**, gated `bow: true` as Ricochet is `gun: true`: **Through and Through** (a killing arrow carries on into the next
  enemy of the group; the engine's existing words), **Pinning Shot** (a hit costs the target its next action; a new status).
  **Short Circuit** (a payload: a hit stuns a machine for a round). **Zip Line** later (a rooftop way out as a crisis choice; job rules).
- Ricochet stays a gun move (owner, 2026-12-01: "Ricochet needs a gun") unless the owner wants a bow version.
- Next: the shot's look in the Ability Lab (`/mockup-ability`); a folded bow or bow quiver on the portrait if wanted.

Building any of it needs a save bump only if the state shape changes (a new item type does not; a new status on fights in progress
might), a DESIGN.md row, a changelog entry and, if the bow enters canon, the `add-lore` skill.
