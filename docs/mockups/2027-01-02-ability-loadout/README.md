# Changing a runner's abilities by drag and drop (2027-01-02)

A working prototype, not in the game. The owner asked for abilities that aren't locked, set up by drag and drop, maybe for a small cost.

- `prototype.html`: open it and drag. `sheet.png`: the five states side by side. `shots/`: each one alone.
- `node docs/mockups/2027-01-02-ability-loadout/build.mjs` rebuilds all of it and checks that it works.

**How it works:** drag an ability onto a slot, drag a slot onto another to change the order, or drag a slot down to take the ability out. Tapping an ability and then a slot does the same. Nothing is paid until Save.

**Claude's proposals, for the owner to settle**
- ¥200 per ability swapped in. Filling an empty slot and changing the order are free.
- Upgrades on a removed ability come back to pick again.
- The specialisation stays for good.
- No changes while the runner is out.
