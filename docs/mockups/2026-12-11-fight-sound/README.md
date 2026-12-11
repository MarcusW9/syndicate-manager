# Fight sound: three palettes (2026-12-11)

Owner: "Start with steps 1-3: sound, overlapping shots, play on. Can I see mockup of sound first." Step 1 of `docs/research/fight-feel-vs-eslabong.md` section 5 (the game has no sound at all); the Playback switch also previews step 2 (overlapping shots).

Open `index.html` in a browser (on an iPhone, silent switch off). Every sound is made live with the Web Audio API, so there are no audio files and nothing to license; a palette is a set of small functions (noise through filters, tones with pitch glides, a plucked string), the same way `ui/sound.js` would make them in the game.

## Round 1 (2026-12-11)

- **The stage**: a small fight (ours: Static on the perch, Mantis with an assault rifle, Sampan with a bow, Buffer with a liner, Ghost with nunchaku) plays three scripted rounds with sound and picture together: a good round (headshot, arrow, bank shot, flurry kill, a miss, return fire), a bad round (Suppress, a miss, a plate cracks, Ghost goes down, the alarm) and the finish (a pin, a kill, the last headshot, the win). Sounds are panned by where the shooter stands.
- **Three palettes**: A Street (grounded foley with a little echo), B Terminal (clean synth zaps in the interface's voice), C On the radio (A heard over the crew's radio: narrow, driven, a hiss).
- **The sound board**: 28 sounds in four groups (weapons, hits, moments, the round), each playable in A, B and C.
- **Playback**: one at a time (today's stage timings, `ui/fightstage.js MS`, 160 ms gaps) or overlapping (shots 0.17 s apart, return fire 0.35 s after the crew's first shot, the headshot, a runner going down and the alarm alone). The good round takes 6.6 s one at a time and 3.2 s overlapping.
- **How it would behave**: paces (Watch everything, Fast only big moments, Resolve the end), at most six sounds at once with big moments ducking the rest, ours heavier than theirs, a Sound row in Settings (On / Big moments only / Off, volume, 70% default), the silent switch respected, haptics with the iOS wrap.
- **Questions**: which palette; one palette or the fight in one and the taps in another; on by default; Fast with the big moments or silent.

## Round 2 (2026-12-11): sound by sound

Owner, on round 1: "Can we break it up sound by sound with options. I don't like the guitar sound really. The blaster sounds are OK but they lack depth", then "maybe refer to ElevenLabs free sounds or open-source free ones".

- **Sound by sound**: the three palettes are gone; each of the 28 sounds has 3 to 5 options (97 in all). Tapping one plays it and makes it the pick; the stage plays a round with the picks; a Your picks box copies them as text to paste back. Picks are kept in the browser.
- **The guitar is gone**: round 1's bow loose was a plucked string (it rang like a guitar). The bow's options are now a thwip, a recorded whoosh, a lit-string zap and a swish; the pin is a thunk and a strain, or an electric tether.
- **Depth for the blasters**: each shot is now two detuned oscillators through a resonant filter that closes as the pitch falls, a low thump under it (140 Hz falling to 35), a click on top and a short tail into a room. Round 1's blaster stays as an option to compare.
- **Free recordings**: 46 recordings from Meta's Open Sound pack (CC0, `sounds/LICENSE.md`), converted to small mono MP3s (732 KB in all): punches, kicks, whooshes, bone cracks, metal hits, shell casings, footsteps, two male grunts, electronic and orchestral win and loss stings, sci-fi UI ticks. It has no gunshots, so guns are synth or a recording with synth under it (Mix).
- **Not included**: plinkfx (303 CC0 game sounds as code, with gunshot, shotgun, railgun, blaster and plasma; its npm install was refused in this session; its gallery can be heard at maximilianfeix.github.io/plinkfx). ElevenLabs (sound from a description; not reachable from here, needs the owner's account; its terms for a commercial game to be checked).
- **The radio** is now a switch (Off / On) over whatever is picked.

## Round 2b (2026-12-11): each sound names itself

Owner: "It's hard to decipher which sound is which. Can clicking on one sound make it sound off?"

- In a round, each sound shows its name over the stage as it plays (ours in red), and its row on the board lights up.
- Under the controls, the round's sounds are listed in order with the option picked; tap one to hear it alone.
- Each row has ▶ Hear pick, **Solo** (the round plays only that sound) and **Mute** (the round leaves it out).

## Round 2c (2026-12-11): the license corrected; instant play

Owner: "Can't we make it so clicking on the respective button plays the sound?", "where were these sounds taken, were ElevenLabs ones also used?", "can you confirm the licensing, do I need to refer to them at all".

- **License corrected.** Rounds 2 and 2b called the recordings CC0. They are not: Meta's Open Sound repository is CC0 at the top, but the Oculus Audio Pack inside it has its own license, **CC BY 4.0**: free for a paid game, credit required. The credit line is in `sounds/LICENSE.md` and at the foot of the page; the game would need it on an About or Credits screen. No ElevenLabs sounds are used. The synth sounds are this project's own code.
- **Instant play.** The recordings now load as the page opens, so the first tap plays at once (before, the first tap waited for all 46 to download); each option shows ▶ and lights while it plays.

## Round 2d (2026-12-11): the owner's picks; more ricochets

Owner: "stick with the free sounds for now", then a list of picks for all 28 sounds, then "Miss whiz please" and "Can I have more options for ricochet".

- **The owner's picks are the page's defaults** (sidearm Street crack, assault rifle Street burst, long rifle Street boom, perch glint Sci-fi tick, bow draw Silent, bow loose Whoosh, arrow lands Punch thunk, Liner beam Round 1 hum, bank shot Deep ricochet zap, closing in Steps + gear, nunchaku Wood clacks, suppress Street rake, we hit Punch, they hit Heavy punch + grunt, plate cracks Metal hit, crit Slam, **miss Whiz**, ricochet Casing on concrete, enemy drops Body fall, ours down Grunt + fall, pinned Thunk + strain, shocked Crackle + buzz, patched up Spell, alarm Klaxon, round starts Switch, orders open Sci-fi confirm, won Electronic, pull out Electronic). Picks are kept under a new browser key (v3 since the ricochet pick), so everyone starts from these.
- **Six more ricochets** (nine in all): Long whine, Steel ping + whine, Concrete chip, Double bounce, Anvil ping, Laser deflect. Owner then: "Laser deflect I think"; it is now the ricochet pick.
- Free sounds only for now (the Oculus pack, credited, and synth); no ElevenLabs.

## Built (2026-12-11)

Owner: "yes build it with the credits section". The picks (with Laser deflect for the ricochet) are in the game: `src/ui/sound.js`, the 19 recordings they use in `src/ui/sounds/` (with their license), the setting in Save › Look (On, Big moments only, Off) and the credit in Save › Credits. Steps 2 and 3 (overlapping shots, play on) are not built yet.
