# Today and Tong: one main thing a screen (2026-12-22)

The owner, on whether the design is good in general, was told: every block has the same weight, red means too many things, small labels are
too small and dim, and the screens you use most have no art. Then: "Yes please" to a mockup of Today and Tong. **Built 2026-12-22** (the owner:
"Yes please"). `build.mjs` swaps text in the source of commit e10773f, so it no longer runs on the built version.

Drawn by the real game with the swaps in `proposal.mjs` as the page loads: `node docs/mockups/2026-12-22-today-tong/build.mjs`
makes `shots/` (`ipad` at 1210x834, `phone` at 390x844, each `-now` and `-new`; the halls also `-whole`) `sheet-phone.png` and the three `sheet-ipad-*.png`.

**Both screens**
- The full dress (red frame, ticks, cut corners, code labels) only on what matters most; the other panels are plain boxes.
- Small labels go from about 10px to 11.5px or more, and brighter.
- A picture of the home district at the top (the City tab's own art, brightened).

**Today**
- The week sits on the picture. The top bar's week and bills are hidden here, since the same thing is just below.
- The red frame only when something waits for an answer. Otherwise the card is plain and says "All quiet".
- On a wide screen Updates moves under that card, into the space that was empty; a phone keeps its order.

**Tong**
- The tong's name is the heading, with a small pencil to rename; the rank sits beside it.
- A raid comes first, in red. New stash items are a count on the Armoury tab.
- The weekly bill is calm and lists wages, rent and elders, so its total is what Sunday takes. Only the Halls tab has it.
- Halls we can't open yet are one line each. One we can open keeps its full row and button.

Left out of the mockup: the rename box, the info button on rankings, open seats at the Elders' Table (now only on that tab), and a phone on its side.
