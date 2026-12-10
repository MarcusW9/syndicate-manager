# The laser blaster (2026-12-10)

Owner: "Add a weapon type of laser blaster, which is a thin beam of laser it also animates continuously over the firing period and
hence ricochets as such."

Not in the game. Stage 1 of the `add-weapon` process (`.claude/skills/add-weapon/SKILL.md`): pictures and a proposal, nothing in
`src/` until the owner picks. `lasers.js` holds the drawings (pure SVG strings, drawn like `ui/art.js`'s gear: flat planes, hard light
from the right, no outlines; the 96×32 frame, muzzle right; the cell in the 64×64 square); `build.mjs` writes the static `index.html`
and takes `desktop.png` (1440 wide) and `phone.png` (390 wide), mid-beam. Run: `node docs/mockups/2026-12-10-laser-blaster/build.mjs`.

## Round 1 (2026-12-10)

- **Four frames**, street and pro: the **Torch** (a breaker-yard cutting torch with a grip bolted on), the **Strobe** (the common
  printed slab, ring emitter, cell in the grip), the **Prism** (pro only, a clinic shell with a window over the lens stack) and the
  **Longline** (a survey carbine with a finned jacket and a bank sight). A street diode fires red; a pro beam runs in the carrier's
  chrome colour. The **cell** (the laser's magazine) is drawn as a one-cell item.
- **The beam on the fight map**, three ideas, animated with SMIL (no script): **A Bank shot** (hit, bank off the glass wall, hit a
  second), **B Chain** (refracts target to target), **C Sweep** (held on a puddle and walked, the reflection sweeping the group). In
  all three the beam is there end to end for the whole firing period, shimmers in width and has a crawl of brighter dashes running out
  from the emitter; each leg after a bounce is thinner; the places it touched scorch and cool. The final look is for the Ability Lab.
- **Why a laser, in Lantern Bay** (proposed lore): quiet to the ear, loud to the eye. No bang, no casing, nothing for forensics, but the
  beam shows in the rain and haze; and a city of glass, chrome and wet ground makes a beam bank. Cells are salvaged delivery-drone
  batteries; lens stacks, heat fins, a bank sight.
- **Rules proposal**: ¥1,800, weapon slot, 3 bag cells, damage 3 on Marksmanship, pierce 1, no close-range penalty; **Bank** on every
  hit (one more enemy for 1 less, never our own); heat +1 when fired but Stealth unspoiled. Options: Mirror Line, Dazzle (new status),
  Overcharge, or "a miss still lands" instead of Bank. Names: **Laser** with **liner** as the street word (recommended), or Laser
  blaster, Beamer, Burner.

## Round 2 (same day): the owner's picks, and a fifth frame from a reference

The owner's picks: the item is called the **Liner** (all four frames, generated names); the beam looks like **A, Bank shot**; the
"quiet to the ear, loud to the eye" lore goes into canon. On the bounce the owner asked "Should ricochet combine with a laser weapon?"
and "What's different between Mirror Line and a character that uses Ricochet with a laser weapon": nothing much, so **Mirror Line is
dropped** and **Ricochet works with a Liner** (drawn as the held beam banking through three), beside **Bank** on every hit (one more
enemy, 1 less damage). **Overcharge** is in. The numbers stand as proposed (¥1,800, 3 bag cells, damage 3 on Marksmanship, pierce 1,
no close-range penalty, heat +1 when one is fired).

Then the owner sent a reference picture (a bullpup laser blaster under blue light: a fat drum shroud with a perforated vent ring, yellow
pinstripes, a row of cooling slots, a short emitter with a big lit lens and an aiming diode under it, a holo sight, the cell dropped in
behind the grip). Drawn as a fifth frame, the **Lighthouse** (`lasers.js lighthouse`), first on the page.

## Round 3 (same day): the varieties, and Liners built from parts

The owner: "Can I see the weapon varieties and can we again consider like before, some procedural generation", then a beam-rifle
picture (three bound barrels with bone rings, a crystal tip, violet dorsal plates like scales over a dark body, a skeleton stock, a
glowing veined canister under the grip): "something like this is also cool with some more cyberpunk influence".

`round3.html` (built by `build3.mjs`; captures `round3-desktop.png`, `round3-phone.png`):
1. **Twelve Liners the game rolls today** from its own code (`rollLook`, `linerBuild`): five drawn frames, re-coloured, one mod, one charm.
2. **The owner's picture as a sixth frame, the Spine** (proposed; nouns Spine, Dragon Bone, Centipede, Backbone, Eel), pro and street.
3. **Parts** (`kit.js`): six slots (stock: none, solid, skeleton, wire brace; body: slab, shroud, spined, ribbed; barrel: one, twin,
   three bound, finned jacket, open coil; emitter: lens, crystal tip, fork, cooling crown; cell: behind the grip, canister, twin vials,
   hip-pack cable; top: none, bank sight, holo reticle, carry handle, heat fins), eleven colour schemes (six pro, five street), numbers
   from the item's seed (lengths, rings, plates, fins, depth, canister veins, a street Liner's one salvaged part), and the cyberpunk
   dress: a hanzi decal (光 線 龍 雷 鬼 福 夜 電), an LED readout, a neon cable, chevrons, a barcode; street ones wear tape.
4. **Rolled by frame**: each frame is a family of odds over the parts, so a Torch still reads as a Torch.
5. **Free rolls**, then how it would work (parts and a seed in the look, looks only to start, a save bump) and five calls for the owner.

**Built (same day):** owner: "Build from parts, add the Spine, looks only". In the game as `LINER_PARTS` (`src/data/gearLooks.js`),
`linerParts` (`src/core/looks.js`) and the parts drawer in `src/ui/linerart.js`, which replaced the five hand-drawn frames; the Spine on
both shelves; all five dress pieces; save v114.
