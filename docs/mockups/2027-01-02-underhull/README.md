# Under the Lucky Tide: one endless dive (2027-01-02)

**A mockup only: nothing in `src/` changed, and nothing here is canon** (the layers, the Ripper, the Patchwork, Herons gone wrong, drain eels, tunnel hounds, Puppets and the clean door are not in `WORLD.md`).

The owner asked for an endless, generated place with the Nines' "delving" feeling. The ship stays one fixed ship; the endless part is the wreckage under it. Three runners climb down by themselves,
room by room: stat checks (some failures start a fight), fights, finds, somebody to talk to, one choice, and a way home at any time.

| Layer | Levels | Who and what |
| --- | --- | --- |
| The joined hulls | 1 to 2 | Lived in; the ship's own rooms |
| The drowned wrecks | 3 to 5 | A flooded slum the Hullcutters claim; the standoff is always its first room |
| The scrapper ground | 6 to 8 | Nobody lives there; scrappers, and a Ripper |
| The deep scrap | 9 and on, for ever | Dark; stray Herons, Rippers, a Patchwork every fourth level; the clean door, once, never explained (the owner's hidden city, perhaps, much later) |

**Three new everyday enemies (same day, owner: "Yes" to drawing them).** Buttons on the start screen go straight to a fight with each; `&m=eels`, `&m=hounds` or `&m=puppets` in the address does too.

| Enemy | Where | How it fights |
| --- | --- | --- |
| Drain eels | Flooded rooms in the drowned wrecks | Rear out of the water and shock |
| Tunnel hounds | Scrapper ground (a Stealth check to get past), deep scrap | A pack of three or four; they always go for whoever is hurt worst |
| Puppets | Deep scrap (sometimes a Hacking check switches them off; sometimes they attack on sight) | Empty work suits; slow, and take the most hits of the three |

The idea is that the two bred ones come from a lab's waste, which the copy only hints at ("dumped"). No company is named.

- Build: `node docs/mockups/2027-01-02-underhull/build.mjs <out dir>` and serve it. Pictures: `source/art.mjs`, drawn by `source/bake.mjs` into `source/pics/` (80, about 470 KB).
- `#l=4&go=1&s=4` in the address starts a dive in layer 4 from seed 4.
- **Real:** the runners' and wreckers' figures, the people, the ship's rooms. **Placeholders:** every number, the crew, the weapons' names. Cash stops growing at level 10.
- **How deep they get** (`source/sim.mjs`, 300 dives, this starting crew, turning back when someone is badly hurt): half reach level 8 from the top, one in ten level 12, and 9% are beaten and driven out.
- **Checked** at 360, 390, 844x390 and 1280 wide, and with reduced motion: 35 fast dives in a row with no page errors and none stuck, and both new checks passed and failed on purpose. Not tried on a real phone.
- **The words** went through the `writer-reviewer` and the `copy-judge` (two rounds). Two are left for the owner: the scrapper ground's line on the start screen (reads twice), and "When all three are badly hurt"
  (doesn't say that losing a fight costs half the money).
