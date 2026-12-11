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
