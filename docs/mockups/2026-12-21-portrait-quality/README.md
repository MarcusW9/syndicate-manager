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

## Round 3: brighter (2026-12-22)

The owner, on round 2: "quite sombre or dark in their tones, I like the look of our guys in that they look somewhat happy and innocent ... higher quality but still keeping a slightly more upbeat tone". Open `bright.html` (or `bright-sheet.png`, `bright-phone.png`). **Not decided, nothing built.**

| Version | What it is | Against the art bible |
| --- | --- | --- |
| I, fresh | Today's calm face, better drawn; warm shadows, lanterns at dusk | No outlines, as now; the near-black ground and navy shadow would change |
| J, storybook | Rounder, dot eyes, blush, paper grain | The same, and softer than flat planes |
| K, bright animated | Plum outline, large eyes | Also breaks "no outlines" |

**Recommendation:** I. The smile is the resting face only; happy, stressed, tired and injured are drawn apart (rule 2, faces tell the truth). `portrait-bright.js` draws them; `build-bright.mjs` bakes the page.

## Round 4: the originals, with more detail (2026-12-22)

The owner, on round 3: "too cutesy. I actually like the originals could we work off of this art and just keep this style but give it more detail in terms of some of the little things without making them too photoreal, on these originals i dont mind the background and look in general". So rounds 1 to 3 are out as directions. Open `detail.html` (or `detail-sheet.png`, `detail-phone.png`). **Strength not picked, nothing built.**

`portrait-detail.js` takes the string the game's `portrait()` returns and adds flat shapes at the right depth, so the face, pose, light, frame and background are the shipped ones. Three strengths: 1 a touch, 2 detailed, 3 rich. **Recommendation:** 2, with today's drawing or 1 at 48px and below. In the game the details would go into `src/ui/art.js` itself rather than being spliced in. `build-detail.mjs` bakes the page.

## Round 5: the pick, 2 Detailed, with tattoos and accessories (2026-12-22)

The owner: "Detailed 2 but remove the lips you made I thnk the simple mouths original were fine", and asked for detailed tattoos and accessories to be added and shown. Open `pick.html` (or `pick-sheet.png`, `pick-phone.png`). **Nothing built in the game yet.**

`portraitDetail(op, { pick: true })` is strength 2 with the shipped mouth untouched (no lip highlight, no shadow under the lip), plus detail on the six cheek tattoos, the undercut tattoo, scars, the barcode, glasses, earring, every mask, goggles, visor, half-chrome face, cyber-eye and the three hats. `pick-samples.js` finds generated runners who wear each one; `build-pick.mjs` bakes the page. Still as shipped: the rifle, career scars and enemy uniforms; monks' robes have only a light touch.

## Built (2026-12-22)

The owner: "Build detailed portraits". The game draws them in `src/ui/facedetail.js`, from 44px up (`ART.md` "Small details"). The scripts here now ask for `detail: false` where they draw "today", so the pages still rebuild as they were.
