# The journey streets, redrawn with light (mockup, 2026-12-25)

The Docks, Old Town and the Night Market, redrawn by `ART.md` "Scenes". Waiting for the owner's approval: nothing in the game uses these yet. Glass Heights and the Basin are not drawn.

- `streets.mjs <out dir>` draws `mid-` and `floor-<district>.webp`, the same sizes and loop as `scripts/bake-journey-art.mjs`.
- `shots.mjs <out prefix>` captures the journey screen in the real game (vite on 5194). For the "after" shots, the pictures were copied over `src/ui/art/journey/` and then put back.
- `shots/` holds the before and after.
