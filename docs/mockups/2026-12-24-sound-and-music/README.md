# Fight sounds and music (2026-12-24)

Owner: "Design new high quality sounds for the game fights and also music if possible the music should be chiller lofi digital cyberpunk and the game sounds could be better".

`index.html` plays the game's own files (`src/ui/sounds/`, `src/ui/music/`), so it always matches the game. Serve the repo to open it (`npx vite`, then `/docs/mockups/2026-12-24-sound-and-music/`): a browser won't load sounds from a file opened by itself.

- **Music:** *Lantern Hours* (`hub1`), *Wet Neon* (`hub2`), *Quiet Channel* (`job`) and its fight drums (`fight`). The names are working titles; the game doesn't show them.
- **A real fight:** `fight-recorded.mp3`, from `node scripts/preview-livebattle.mjs <dir> --record <file.webm> --sniper`.
- **Every fight sound**, take by take. "New" had no sound before.

To change one: edit it in `scripts/audio/sfx.mjs` or `music.mjs`, then `node scripts/audio/render.mjs <name>` (or `music:hub1`).

The sounds were checked by measurement (loudness, balance, clipping, loop seams, spectrograms), not by ear. The owner's ear decides.
