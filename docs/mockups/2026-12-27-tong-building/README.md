# The Tong tab and the building screen, reviewed (mockup, 2026-12-27)

Owner: "Revisit the tong menu [...] especially the building screen now as that seems a little bit out of date". Not decided; nothing in the game has changed.

`index.html` is the review with a working mockup of the building screen: a shell per district, a tap that moves into a room on a phone, the room's details under the picture, and a Tong front page that opens with how the tong stands.

- `skins.js`: the five shells (sky, roof, walls, street, sign). `shells.js`: a copy of `src/ui/sideart.js` that takes a shell; the rooms are the game's.
- `node docs/mockups/2026-12-27-tong-building/shoot.mjs` draws the pictures from `stage.html` (the game's own rooms and runners) and writes `scenes.json`. `index.html` is `page.html` with `scenes.json` put in at `/*SCENES*/`.
- `now*.jpg`: the game before.
