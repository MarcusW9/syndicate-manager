# Assess grades for scouting (2026-12-10)

Owner: "mock up the assess grades for scouting", after the Eslabong research (`docs/research/eslabong.md` 4b): before buying, Eslabong's market lets you assess a fighter, which grades each stat against the class average and gives a growth-potential letter.

Not in the game. Pictures only; nothing in `src/`.

The screen is a name's page in Crew › Leads (`ui/tongs.js renderLeadName`) after one good scouting trip (level 1: full stats, the potential read with the usual error). The name, stats and role averages are made up. Each stat is set against **the average runner of the same role in our division** (here, infiltrators on The Street), so a grade means "for what we could sign at our level", and it moves when we go up a division. The grades: S at 5 or more above the average, A at 2 to 4 above, B within 1, C 2 to 3 below, D 4 or more below.

Three ways:
- **A, a letter per stat, words for growth** (`phone-A.png`): each stat tile gets a letter and a tick on its bar where the average sits. One letter at the top for how they fit the role (the role's main stats, weighted), with a line in words. Development stays in the scout's words, so the 2026-10-23 rule (potential never a number or a star rating) holds.
- **B, letters and a ceiling range** (`phone-B.png`): the same tiles, and development as a D-to-S ladder with the letters the scout's read allows lit: two after a first look, one after a second, sure after a third. This would supersede the 2026-10-23 rule; the error stays (a range is the error shown).
- **C, the spread, no letters** (`phone-C.png`): a row per stat with the role's lowest-to-highest band in our division, its average, the name's number on it, and a word (Far above to Far below). The scout says one line. Development in words.

**Round 2** (owner: "It's not easy to tell which is above or below at a glance here"). In round 1 the letters had colours of their own (S yellow, A cyan, C orange), so colour said nothing about direction, and the average was a thin tick on a 0-to-20 bar. Now each stat's bar starts at the average: green growing right is above, orange growing left is below, grey is within one. A signed number (▲ +5, ▼ −3, ≈ −1) says by how much, and letters take the same colour. A2 and B2 add a two-line summary at the top (▲ Above: Stealth, Nerve, Hacking; ▼ Below: Piloting, Endurance, Shooting), strongest first.
- **A2** (`phone-A2.png`), **B2** (`phone-B2.png`), **C2** (`phone-C2.png`): A, B and C with that change. C2 drops the role's lowest-to-highest band for a below/above header over the bars.

**Round 3: the owner's pick is B2** ("I think B2 is good. Don't characters have more stats nowadays?"). B2 redrawn on the 18-stat line (`data/stats.js`, five groups) as the street recruit's page shows it today (`ui/crew.js renderRecruit`; the owner's capture: Hoi-yan Wong "Fishball", rookie driver, 18, her real stats). Every stat is a row: its number, a bar from the drivers' average on The Street, a letter and the gap. Judgement stays in words with no grade (`inWords`). The summary lists the four biggest gaps each way. The ceiling ladder sits in Scout's view, with the scout's sentence under it.
- **B3** (`phone-B3.png` at 390 wide, `phone-B3w.png` at 1100 wide, two columns as the page has them).
- A gap: a name from another tong (`ui/tongs.js renderLeadName`) still shows the old eight stats (`STAT_ORDER`). Building B3 there means moving that page to the 18 first.

**Round 4: simpler** (owner: "Can you simplify the screen so it's a bit easier to see"). B3 said each thing four ways (number, bar, letter, gap). B4 drops the gap column; a stat within one of the average gets no bar and a dim letter, so colour marks only real strengths and gaps; the summary is two plain lines ("Strong in ...", "Weak in ...", three each) with no box or key; the ceiling ladder is smaller with one line from the scout.
- **B4** (`phone-B4.png` at 390 wide, `phone-B4w.png` at 1100 wide).

**Round 5: a name in another tong, three states** (owner: "But doesn't this go against the existing UX, what do we see when it's not scouted?", then "mockup the three states"). B4 on the tong name's page (`ui/tongs.js renderLeadName`), moved to the 18 stats; the grades are part of what a trip reveals, as the scout levels already work (`data/rivals.js SCOUT_LEVEL_TEXT`). Somchai Suksawat again, made-up numbers.
- **1, not scouted** (`phone-S0.png`): the street word in place of the summary; every row "?" with an empty track; traits "?"; the ceiling ladder all "?", "Not seen yet"; Deal offers "Send someone to watch them".
- **2, first look** (`phone-S1.png`, level `seen`): every stat, bar and letter; Strong / Weak lines; traits still hidden; the ceiling as two lit letters with the scout's sentence; the wage "about"; Deal offers "a second look". (A second look, `sharper`, would add traits and narrow the range; not drawn.)
- **3, the full picture** (`phone-S3.png`, level `full`): traits shown; one lit letter, "A sure read"; the exact wage; "We have the full picture."
- Two rules this keeps: our own runners' pages keep the plain stat glance (its green means 10 or more; here green means above the role's average, so the grades stay on the two lead pages, each headed with what they are measured against). A street recruit (`renderRecruit`) has no scouting: stats show at once, and the ceiling is the crew's one read, so it stays a two-letter range with no "second look" line.

**Round 6: the same as our runners; the grades are dropped** (owner: "That's too unclear, why don't we just have it show up in the same way as it would for our runners"). No letters and no comparison to a role average. A tong name's stats use our runners' glance (`ui/crew.js statGlance`: two columns, 20 segments, green from 10, gold from 16), revealed by scouting as in round 5; development stays in the scout's words, as on our runners' pages (the 2026-10-23 rule holds).
- **G0, not scouted** (`phone-G0.png`): the glance with empty segments and "?".
- **G1, first look** (`phone-G1.png`): every stat; traits "?"; the scout's read in words with "First looks can be wrong".
- **G3, the full picture** (`phone-G3.png`): traits; "A sure read."
- In the game this is the tong name's page (`ui/tongs.js renderLeadName`) moving from its own eight tiles to the shared 18-stat glance.

**Round 7: the letters back, beside our runners' stats** (owner: "And last time you rated them S A etc right, can we see that somewhere on the page"). The stats stay as our runners'. A letter now reads as a rank among the same role in our division, said in words on the page: S among the best on The Street, A better than most, B the middle of the pack, C worse than most, D among the worst. An overall letter for the role sits with a line from the scout. Both at the first look.
- **H1, a Scout's grades box** (`phone-H1.png`): under the stats, the overall letter, then Best at and Worst at as lettered chips, then the key. The stat bars are untouched.
- **H2, a letter beside each stat** (`phone-H2.png`): the overall letter above the glance, a small coloured letter after each number, a line and the key below. Note the clash it keeps: a green 12 can sit beside a B, since the bar's colour is the absolute band and the letter is the rank.

**Round 8: rank badges, the words in a popup** (owner: "Can the font look a bit cooler like an actual game character, also I don't think the info needs to be there, it can be there on click as a popup"). H1's box with only the letters and the stat names: the overall rank (Infiltrator, The Street), Best at, Worst at. The key and Jax's line open in a sheet when the ⓘ or any badge is tapped (tap, never hover). Three looks for the badge, all a slanted Rajdhani letter with a colour ramp per rank (S gold, A green, B silver, C orange, D red):
- **1, metal plate** (`phone-I1.png`): a polished plate in the rank's colour, the letter dark and stamped.
- **2, neon** (`phone-I2.png`): a dark plate with a lit outline and a glowing letter.
- **3, rank letter** (`phone-I3.png`): no plate; a big gradient letter with a thick dark edge and a drop shadow, like a character's rank on a card.
- `compare-I.png` (the three side by side), `phone-I1p.png` and `phone-I3p.png` (the sheet open), `phone-I3full.png` (look 3 on the whole page). On the whole page at 390 wide, all three: `phone-I1full.png`, `phone-I2full.png`, `phone-I3page.png`, side by side in `compare-I-page.png` (owner: "How does that look on the page"). Smaller letters (owner: "Can we see them with the letters a bit smaller"): the overall badge 72 to 48 px, the small ones 34 to 24 px, the chips still 44 px tall to tap: `phone-I1sm.png`, `phone-I2sm.png`, `phone-I3sm.png`, side by side in `compare-I-small.png`.

**Round 9: nine badge looks in three families** (owner: "Can I see more variations, rather than just cyberpunk can I see some more cyberpunk variations and also some more anime style ones and then also some Chinese style ones"). The small grades box each time, with the five ranks in a row at its foot. Display fonts come from Google Fonts for the mockup only (Orbitron, Share Tech Mono, Bangers, Anton, M PLUS Rounded 1c, Ma Shan Zheng, Noto Serif TC); building one would mean adding that font to the game.
- **Cyberpunk** (`compare-cyber.png`): Glitch (an RGB-split letter on a scanline chip), HUD (a hexagon readout), Bracket (a lit letter between brackets).
- **Anime** (`compare-anime.png`): Gacha (a fat white-outlined letter with a sparkle), Burst (a slanted letter on a jagged shape), Shine (a rounded letter on rays).
- **Chinese** (`compare-chinese.png`): Seal (a cinnabar chop, S in gold), Brush (an ink letter in a brush circle), 特甲乙丙丁 (the old Chinese grades, special, first to fourth, in a seal frame, in place of S to D).

**Round 10: six more in the metal and neon line** (owner, with a picture of round 8's smaller letters: "can I see more variations along these lines"). The same slanted Rajdhani letter, cut corner and rank colours (S gold, A green, B silver, C orange, D red), at the smaller sizes (48 px overall, 24 px small, chips still 44 px tall to tap). No new font.
- **1, dark metal** (`w-1-darkmetal.png`): a dark plate with a lit edge in the rank's colour and a metal-gradient letter.
- **2, cut-out** (`w-2-cutout.png`): a solid gradient plate with a sheen stripe, the letter dark.
- **3, split** (`w-3-split.png`): a two-tone plate cut on the diagonal, the letter white.
- **4, tag** (`w-4-tag.png`): a dark tab with a coloured stripe down its left edge, the letter light.
- **5, diamond** (`w-5-diamond.png`): the plate turned to a diamond, the letter dark.
- **6, foil** (`w-6-foil.png`): a metal plate with a white sheen band; S in holo rainbow.
- `compare-w-close.png` (the six grades boxes side by side), `compare-w-1.png` and `compare-w-2.png` (the six on the File panel).

**Round 11: naked letters, and a tracker style** (owner, on round 8's bare rank letter: "Can we try the naked letter variations and one in destiny style"). Six letters with no plate, in Rajdhani, on the small grades box:
- **1, chrome** (`n-1-chrome.png`): a hard horizon through the letter, a thin dark edge.
- **2, hollow** (`n-2-hollow.png`): the outline only, lit in the rank's colour.
- **3, extrude** (`n-3-extrude.png`): a solid letter with stacked depth.
- **4, glow** (`n-4-glow.png`): a bare neon letter.
- **5, slash** (`n-5-slash.png`): a white edged letter on a stroke of the rank's colour.
- **6, speed** (`n-6-speed.png`): a gradient letter with speed lines.
- `compare-n-close.png` (the six side by side), `compare-n-1.png`, `compare-n-2.png`.
- **Tracker style** (`compare-d1.png` the box, `compare-d1page.png` on the page): like a shooter's quest tracker. A square tile in a thin light frame with a thin white letter, the stat's name above a dark bar, the bar filled to the stat (out of 20) in the rank's colour, the rank in words on the bar and the number at its end. Inter, from Google Fonts for the mockup only. It puts the meaning back on the page (round 8 moved it to the popup), and it is long: a row per stat.

**Round 12: the letters on the people** (owner: "Can I see this on the characters themselves"). The Leads list drawn as roster cards (portraits cut from `docs/screenshots/2026-12-10-suppress-rake/18-crew.png`, `face-1..3.png`): the overall rank on the portrait's corner, a small letter on each of the three stat tiles, a scout tag (first look, sure read, not seen; a name not seen has no letters and "?" tiles). Above, the name's page header with the rank beside the face and "better than most on The Street" under the name. In three bare letters: `people-1-extrude.png`, `people-2-glow.png`, `people-3-chrome.png`, side by side in `compare-people.png`. The rest (owner: "Please show the other variations"): `people-4-hollow.png`, `people-5-slash.png`, `people-6-speed.png`, `people-7-rank.png` (round 8's letter), `people-8-tracker.png` (the tracker tile), with extrude, in `compare-people-2.png`. The two lead names other than Somchai are placeholders for the mockup.

**Round 13: bare letters, shooter and cyberpunk** (owner: "I think we have to rule out any with the background, for me extrude right now, but try more destiny type and cyberpunk types"). No plates or tiles; on the people, like round 12. After a sci-fi shooter's clean UI: Power, a thin Inter letter after a small diamond (`people-9-dpow.png`); Rarity line, a white letter on a line of the rank's colour (`people-10-dline.png`); Emblem, a letter in a diamond outline (`people-11-ddia.png`). After a cyberpunk RPG's: Split, a red and cyan colour split (`people-12-cgl.png`); Corners, the letter in corner ticks (`people-13-ccor.png`); Slice, a glitch slice through it (`people-14-csl.png`). With extrude in `compare-people-3.png` (top row shooter, bottom row cyberpunk).

**Round 14: smaller, inside the portrait's corner** (owner: "could I see it smaller in the bottom right of the portrait, extrude and split. The problem with the others is it can only be the letter or a small pattern next to it, because otherwise it takes up too much of the character portrait"). The portrait's letter moves inside the bottom-right corner, at two sizes: small (1.5rem on a list card, 1.9rem on the name's page) and smaller (1.2rem, 1.5rem). Extrude and split: `portrait-1.png` (extrude, small), `portrait-2.png` (extrude, smaller), `portrait-3.png` (split, small), `portrait-4.png` (split, smaller), side by side in `compare-portrait.png`.

**Round 15: flat cyberpunk letters in the corner** (owner: "Are there other flat styles, cyberpunk-like, that might be good there, and the S should definitely be a different colour at least"). Each letter now in its rank's colour (round 14's split drew them near-white, so S read like the rest); S a clear gold and C pushed toward red-orange so the two part. Each look shows two list cards and a strip of five portraits, S to D: split in colour (`flat-1-xsplit.png`), offset, a flat red print behind (`flat-2-xoff.png`), scanlines (`flat-3-xscan.png`), a diagonal cut (`flat-4-xcut.png`), a cursor block after it (`flat-5-xcur.png`), a stripe before it (`flat-6-xstripe.png`; reads as "IS", "IA"). Side by side in `compare-flat.png`. A red D on a red-haired portrait is the hardest case.

**Round 16: tilted, tighter in the corner, and the other screens** (owner: "Split through letter and diagonal gap closer to bottom right corner, will it appear in other screens, if so please show. Can I also see the same variations with more tilted versions"). Round 15's six, sat tighter in the portrait's corner and slanted harder (skew 18°): `tilt-1..6-*.png`, side by side in `compare-tilt.png`. Split and cut on every screen that shows another tong's name with a face (`screens-xsplit.png`, `screens-xcut.png`, side by side in `compare-screens.png`): a tong's table, New on the street, the Anchor's slate and the Sign sheet (plus the Leads list and the name's page from round 12). On a 44 px row face the letter is 1.1rem. The Anchor's slate already chalks its own S to D under each face; there both letters show, the scout's in the corner and the Anchor's in words under it, and they can differ (Kettle: chalked S, our scout says B). Names here are mockup placeholders.

Open questions (rounds 1 to 5, now moot):
- The letters S to D are the Anchor's Book's (the street's grades of names). On a name's page the two could be read as the same thing.
- Eslabong's assess is instant and paid (250 gold). Ours is a two-day trip. A paid quick look (no traits, wider error) could sit beside the trip.
- Which average: our division, the whole city, or our own crew's runners in that role.

Run: `node docs/mockups/2026-12-10-assess-grades/build.mjs` (writes `index.html`, `phone-A/B/C.png` `phone-A2/B2/C2.png` and `phone-B3/B3w/B4/B4w.png`, `phone-S0/S1/S3.png`, `phone-G0/G1/G3.png`, `phone-H1/H2.png`, `phone-I*.png` at 390 wide and `desktop.png` at 1280).
