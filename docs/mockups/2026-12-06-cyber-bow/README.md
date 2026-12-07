# The folding bow (2026-12-06)

Owner, with a reference picture (a woman on a rainy rooftop drawing a lit compound bow): "Add a new archetype of weapon, cyber bow
(name tbd and open to suggestions) ... primarily based on a compound bow ... long range, deadly, quiet. But foldable too, so quite easy
for stealth runs or for assassinations. During battle I imagine ricochet etc might be good for it but there may also be bow only
abilities ... come up with some designs that fall in line with the current SVG designs for guns."

Not in the game. `bows.js` holds the drawings (pure SVG strings, drawn like `ui/art.js`'s gear: flat planes, hard light from the
right, no outlines, the 96×32 frame open and the 64×64 square folded); `build.mjs` writes the static `index.html` and takes
`desktop.png` (1440 wide) and `phone.png` (390 wide). Run: `node docs/mockups/2026-12-06-cyber-bow/build.mjs`.

## Round 2 (same day): the Old Moon's ears hook in, and why a bow

Owner, on the Old Moon: "its reaching outwards at the end instead of inwards. Also give it a slightly cyberpunk feel maybe through the
strings ... this is a cyberpunk world so there should be a viable reason why they're used". Redrawn: the limbs run out and down and
the stiff ears hook back up and in; the string runs from the ear tips to the dampers and across. Its new insides, and the reason for
every bow, are on the page under "Why a bow, in Lantern Bay":

- **The reason**, from canon (`WORLD.md`, Weapons and drones: "Owning one isn't the crime; being noticed using one is. Shots fired
  bring the Harbour Police and the cameras"): a bow gives the city nothing to notice. No bang, no flash, no casing, no metal for a
  scanner, nothing left behind (round 3: the arrows fall to lint); and it folds into a bag. Night Market workshops build them, as they wire the nunchaku.
- **The systems** (every frame): a **draw-lit string** (vat silk round a light core; the draw lights it, brighter the further back:
  the fight screen's tell that a shot is coming), **hush dampers** (magnetic pucks that kill the string the moment it is loosed; on
  the Old Moon they replace the bone bridges), a **bend thread** on the pro (reads the limbs' bend, draws a range line in the
  runner's optic). Round 3 replaced the first draft's homing nock (owner: finding every arrow is unrealistic) with **mayfly fibre**,
  below.
- Street Old Moon (and, since round 4, every street bow): a salvaged thread that only just lights, plain dampers. Verified: the thread, the dampers' rings and a draw meter on
  the grip in the carrier's chrome colour, the bend thread along each limb.

## Round 3 (same day): mayfly fibre, not a homing nock

Owner: "quite unrealistic for it to be found and taken home all the time... can it be some sort of nanofiber or made up material".
The arrows are **mayfly fibre**: a spun nanofibre that holds its shape only while its lacquer skin is whole. The hit cracks the skin
and the shaft unravels into grey lint in about a minute; the ceramic head shatters. No arrow, no print, no rifling: nothing for
forensics. Street arrows come from the same vats, cheaper (some fall apart in the quiver: a possible flavour line, no rule). The page
draws a spent arrow (`bows.js spentArrow`): the shaft breaking into fainter pieces and lint, the vanes gone to wisps, the head in shards.

## Round 4 (2026-12-07): the lit string and dampers on every frame

Owner: "add the lit string and dampers to the other four bows". The Old Moon's string and dampers are now shared helpers in `bows.js`
(`litString`, `damper`), drawn on all five: the pro string lit in the carrier's chrome colour, the street one a salvaged thread that
only just lights; a damper is a magnetic puck, its ring lit on the pro. Where they sit: two **string stops** off the riser on the
compounds (Jackknife, Cricket), pucks where the string leaves the limbs on the **Kingfisher**, pucks hanging from the shell on the
**Railwire**, and in place of the bone bridges on the **Old Moon**. The folded drawings carry the lit string too.

Then (owner, with a picture of the Cricket: "move the string so they sit behind the ends right now they hover over a tad"): on both
compounds the string now runs from cam centre to cam centre, behind the wheels, instead of under them and past their edges; the string
stops and the Jackknife's D-loop moved up with it.

Then (2026-12-07, owner: "Clean up the yellow round ends they're hard to visualise right now"): every cam is redrawn as a plain
wheel: a dark rim (the string's track, its ring lit on the pro), a flat face in the cam's colour with a lit top and shaded bottom, a ring
of five small lightening holes (three read as a radiation sign on the yellow) and a hub. Gone: the off-centre wedge cut-out and the black hazard dashes on the Cricket's cams. The yellow is a
touch softer (`#e0b830`).

This is proposed lore: if the owner keeps it, it goes into `WORLD.md` through the `add-lore` skill.

## Built (2026-12-07)

The owner's picks: all five frames with generated names, "Folding bow", the item and the bow-only abilities (not the overwatch or
stealth rules), and the lore made canon, written naturally. In the game: `data/gear.js GEAR.bow`, `data/gearLooks.js BOW_LOOKS`,
`ui/bowart.js` (these drawings, ported), `data/builds.js` (Through and Through, Pinning Shot, Short Circuit), `WORLD.md` "Weapons and
drones". Rules: `docs/BATTLES.md` "The folding bow". The arrowheads are not drawn in the game yet.

## The five frames

Each shown street (Standard) and pro (Verified) in the stash under the sodium lamp, pro on a runner under magenta light with green
chrome (the reference's colours), and folded.

| Frame | Kind | Street | Pro | Folds by |
| --- | --- | --- | --- | --- |
| **Jackknife** | folding compound (the reference, our way) | bare aluminium, taped grip, one cam scavenged in hazard yellow | anodised black, hex-dot light panels in the cut-outs, lit limbs and string | split limbs swing back over the riser on hinge knuckles |
| **Kingfisher** | takedown recurve | bamboo laminate | cinnabar lacquer, gold trim, carbon limbs with a light channel, red silk tassel | limbs come off at two bolts, strapped along the riser |
| **Cricket** | pocket compound | black polymer, hazard-yellow cams | graphite, lit cam rings | limbs telescope in; the smallest |
| **Railwire** | coil bow, pro only (like the smart and coil sidearms) | none | clinic white or black shell, coil rings, emitter tips, lit monofilament string | limbs slide into the shell |
| **Old Moon** | horn bow, new insides (round 2: ears hook in) | birch bark, paper talisman, a dim salvaged string, plain dampers | black lacquer, gold clouds, red silk grip with a draw meter, lit string, damper rings and bend threads | three pieces in a silk bow bag |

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
