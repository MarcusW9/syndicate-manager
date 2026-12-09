# Ability art: Counter and the traits (2026-12-07)

Owner: "Mockup all the art for the abilities without them for me to choose", then, asked which, "Counter and all traits".

Not in the game. Of the fourteen skills (moves, payloads, specialisations) only **Counter** has no badge: `src/ui/skillicons.js` has no
drawing for it, so the Skills tab shows an empty plate. The **traits** (10 born, 20 earned) have no pictures of their own: the octagon
badges on a runner's page (`ui/crew.js traitBadges`) borrow the small stat and gear glyphs (`ui/icons.js traitGlyph`), and twelve
traits share one with another (Hothead and Short Fuse a bolt, Loyal and Second Wind a heart, and so on).

- `art.js` holds the drawings: three ideas for Counter (the miss, then the fist; turned back; sidestep), each drawn in the skill
  badges' hand, and one picture per trait (29: Synergy is left out, partners keep their row of faces).
- `build.mjs` writes the static `index.html` (Counter at 56, 48 and 32 beside the other moves, taken from the game; a runner's shelf in
  each trait style at its real size; every trait with today's glyph, the new picture Drawn and as a Line) and takes `phone.png` (390)
  and `desktop.png` (1440). Run: `node docs/mockups/2026-12-07-ability-art/build.mjs`.
- The two trait styles are one drawing each: **Drawn** fills the shapes with the badges' three-band gradients in the trait's colour,
  **Line** outlines the same shapes in one weight (the page's `.line` rule). Colours are today's kinds: green for good, orange lately,
  red a setback, grey born (a lighter grey than the page's, so a drawn picture reads).
- Picks: Pick this on a Counter, a style for the traits, "Draw this one again" on any trait; Copy picks gives the lines to paste back.

## Round 2 (same day): Hothead's hair

Owner, on the Drawn shelf: "This is good place the hair a bit more in line with hothead". The flames are redrawn as hair: centred on the head and growing from the scalp (the head is drawn over their base), not floating to the left above it.

## Built (2026-12-08)

Owner: "Sidestep and the rest I will adjust as i notice through play" (with "This is good" on the Drawn shelf). Counter's badge is Sidestep (`src/ui/skillicons.js`); the trait pictures are Drawn, all 29 as they stand here, in `src/ui/traitart.js` (that file is now the source; `art.js` here is the mockup's copy). The born colour is the page's lighter grey, `#c3cbda`.
