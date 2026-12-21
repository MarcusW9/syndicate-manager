# Runner portraits: more detail (2026-12-21)

The owner asked how the portraits stand today and for more detailed, higher-quality versions to compare. **Nothing here is built; the owner picks first.** Open `index.html` (or `sheet.png`, `sheet-phone.png`).

Every version draws the same runner from the same seeds (`faceOf`, `anatomyOf`, `stateOf` in `src/ui/art.js`), so a pick changes the finish and not who anyone is.

| Version | What it is |
| --- | --- |
| Today | `portrait()` as shipped |
| A, cut planes | Flat, hard-edged planes as now, about four times as many; full eyes, hair in locks, a jacket per role, a skyline behind |
| B, ink | Black contour, solid shadow, halftone. Breaks the art bible's no-outlines rule |
| C, painted | Blurred modelling, strands, skin grain, an out-of-focus street. Uses SVG filters, the slowest to draw |

**Recommendation:** A everywhere; C later for the large portrait only, kept as an image.

Not drawn yet: hats, monks' robes, glasses, the respirator, jaw plate and full masks, the rifle on the back, career marks, enemy uniforms, and the other wound looks (one per severity here). Tattoos use one placeholder design.

- `portrait-next.js`: the three finishes, one geometry. Not imported by the game.
- `build.mjs`: bakes the page and the two sheets, and measures draw time.

## Round 2: stylised (same day)

The owner, on round 1: "maybe theyre even too photo realistic now so a bit uncanny ... are there art styles we can lean into?" Open `styles.html` (or `styles-sheet.png`, `styles-phone.png`). **Not decided, nothing built.**

| Style | What it is | Against the art bible |
| --- | --- | --- |
| D, chiselled | Straight cuts, big angles, no lines | Fits |
| E, screenprint | A few flat inks, half the face in black, the city light as the wall | Fits, but loud in a list |
| F, animated | Outline, larger eyes, one shadow | Breaks "no outlines" |
| G, neon sign | Tubes on a brick wall | Breaks "real skin tones" |
| H, pixel | A 48x48 grid | A new style for the whole game |

**Recommendation:** D, or E for a bolder identity. Not drawn yet: condition (injury, tired, neural load) and the gear listed above. `portrait-styles.js` draws them; `build-styles.mjs` bakes the page.
