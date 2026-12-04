# Holo cards for the rarest guns (2026-12-04)

Owner, after round 2 of `../2026-12-04-name-profile/`: "The holo is cool ... see what this holo looks like for the most rarest/
highest rarity guns". The holo card (look I) holds a gun instead of a face: a foil border (the tier's colour through teal and
violet), a rainbow sheen and fine diagonal foil lines over the card, the game's own drawing (`ui/art.js gearArt`) on a glow with
light rays, a tag (tier // type), the piece's number out of the eight Apex pieces, the name across the picture's foot, the tier's
line, what it does (`ui/gear.js itemEffect`), the history and its perks.

- Apex (gold): the three named guns of `data/apexGear.js`: Signal Ten, Last Word, Winning Post.
- Premium (purple), one tier down: the same card in violet and blue with a quieter sheen and no rays.

`desktop.png` (1440 wide) and `phone.png` (390 wide), full page. Not in the game.
Run: `node docs/mockups/2026-12-04-holo-guns/capture.mjs` (opens `index.html` through vite).

## On the screens (same day)

Owner: "How does this look on the actual screens where you see guns". `screens.mjs` stages the real game (Apex and Premium guns in
the stash, a runner carrying Signal Ten, a real job report whose drop is made Last Word) and shoots four screens as they are now
and with the holo laid over (`s<n>-<phone|desktop>-<now|holo>.png`; `sheet-screens-phone.png`, `sheet-screens-desktop.png`):

1. **Armoury › Stash**: Apex rows in a foil border with a sheen, their picture on a lit, rayed tile, "No. 03 / 08" by the name;
   Premium rows a quieter violet foil; Custom and below unchanged.
2. **A piece opened from the stash**: the full holo card in place of the row; Sell and Give to unchanged below it.
3. **A runner's page, Gear**: the Apex piece they carry as a foil row under the carry grid.
4. **The job report's Spoils**: the drop row in foil, its picture lit (the report's own drop-in glow left out under reduced motion).

## The pick (same day)

Owner: "Its too much I think it should just be on the guns outlines themselves". Built: only the frame round an Apex piece's
picture is holo (`styles.css` "Holo on the Apex frame only"). `FRAME_ONLY=1 node docs/mockups/2026-12-04-holo-guns/screens.mjs`
shoots the four screens with the game as built (`f<n>-<phone|desktop>-frame.png`).
