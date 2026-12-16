# The shotgun (2026-12-16)

Owner, picking up the shotgun after the cone was settled ("Start the item mockup"). Stage 1 of the `add-weapon` process
(`.claude/skills/add-weapon/SKILL.md`): pictures and a proposal, nothing in `src/` until the owner picks. Already decided, and only
restated on the page: the cone (`../2026-12-16-shotgun-cone/README.md`; design log 2026-12-13 and 2026-12-16), stepping out as the
runner's call, and the look (the pump's recoil and a brass shell on every blast, Ability Lab `shotgun.js`).

`shotguns.js` holds the drawings (pure SVG strings, drawn like `ui/art.js`'s gear: flat planes, hard light from the right, no outlines;
the 96×32 frame, muzzle right; shells in the 64×64 square); `build.mjs` writes the static `index.html` and takes `desktop.png` (1440
wide) and `phone.png` (390 wide). Run: `node docs/mockups/2026-12-16-shotgun/build.mjs`. Shown to the owner as the artifact "Shotgun: frames, shells, rules" (https://claude.ai/artifact/RqS67y1MsgPpNNw8Sx53U2).

## Round 1 (2026-12-16)

- **Four frames**, street and pro: the **Ferryman** (the pump gun, from the ferries' gangways), **Two Doors** (the sawn-off double),
  the **Typhoon** (a drum-fed bullpup auto) and the **Duckbill** (pro only, a clinic fan gun with a flat mouth and three choke rings).
- **Shells** drawn (a street box of brass reloads, a pro box with lit bands, a spent shell), but no ammunition item: the shells come
  with the gun.
- **Why a shotgun, in Lantern Bay** (proposed lore): the gun for when being noticed has already happened, in rooms too small for a
  rifle; a smooth barrel leaves no rifling on its shot; the ferries kept pump guns for boarders. The pro **choke ring** draws the cone
  in the shooter's optic, which is the in-world reason the round screen can show it before Go.
- **Rules proposal**: ¥1,200, weapon slot, two bag cells, rolled on Shooting, no close-range penalty, damage 5 for a full hit (the sims
  set the real number), plates take their share, 1 heat when fired, and carried with a sidearm the shotgun fights. Names: **Shotgun**
  with **sweeper** as the street word (recommended), Scattergun, or Sweeper as the item name. Shotgun-only pieces to pick from: **Slug**
  and **Knocked Back** (recommended), **Both Barrels**, **Door Breaker** (later). Parts proposed for the build, as the rifles, sidearms
  and Liners, not drawn yet.

This is proposed lore: if the owner keeps it, it goes into `WORLD.md` through the `add-lore` skill.

## Round 2 (same day): price by rarity, frames looks only

Owner: "Shouldnt the price be more for higher rarity / better stats? Doesnt that go for all guns". It does, for every item: the
type's price times the tier's (`data/gear.js TIERS`), so ¥1,200 is a Standard shotgun, Verified ¥3,000, Custom ¥4,200, Premium
¥6,000, Apex ¥9,600; only sidearms also price their frame's numbers. The page's item card now says so. Asked whether the frames
should get numbers of their own (Two Doors wide and short, Typhoon narrow and longer), the owner took Claude's view: **looks only for
now**, revisited once the sims have set the base shotgun.

## The owner's picks (same day)

All four frames; **Shotgun** with **sweeper** as the street word; the pieces **Slug**, **Knocked Back** and **Both Barrels** (not Door
Breaker); the rules and the lore as proposed. Next: stage 2, the item (`.claude/skills/add-weapon/SKILL.md`).

## Round 3 (2026-12-16): built from parts, in the game

The owner sent four reference pictures and asked: "More design variations. Make shotguns somewhat component based so there can be various combinations. Then start building". The item is now built (`GEAR.shotgun`, save v132), and its looks are rolled from parts the way the Liner's are: stock, action, barrel, magazine, shroud, muzzle, sight and side panel (`SHOTGUN_PARTS` in `src/data/gearLooks.js`, `core/looks.js shotgunParts`, drawn by `src/ui/shotgunart.js`).

- Two frames come from the pictures: the **Pug** (the stubby twin-bore pistol) and the **Crane** (the long slug gun with the looping skeleton rail). The energy gun's glowing ring and the ornate pump's lattice panel and perforated shroud are parts any frame can roll.
- Round 1's Ferryman is now the **Gangway** (the Ferryman is a canon client, Leung Ka-wai); `shotguns.js` was renamed to match. Rounds 1 and 2 are otherwise kept as they were.
- The top of `index.html` now shows six rolls a frame, drawn by the game's own code (`build.mjs` imports it). The game's gallery is `docs/screenshots/2026-12-16-shotgun/75-shotgun-gallery.png`.
