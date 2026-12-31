import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { serviceWorkerSource } from './src/offline/serviceWorker.js';

// Offline play (DESIGN.md, 2026-10-29): after the build, write sw.js listing every built file,
// so the browser keeps a copy and the game opens without a connection.
function offline() {
  return {
    name: 'offline-copy',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // With the pictures baked, the SVG scenes (ui/districtScenes.js, ui/roomScenes.js, ui/compoundScenes.js) are never asked for: don't store them
      // (2026-12-09). Without a bake they are kept, so a picture still draws offline.
      const baked = Object.keys(bundle).some((f) => f.endsWith('.webp') && !/(^|\/)(roof-)?(far|near|mid|floor|front|look)-/.test(f)); // the rooftop fight's own pictures (ui/roofduel.js) and a journey's streets (ui/journey.js) are always there
      const built = Object.keys(bundle).filter((f) => f !== 'sw.js' && !(baked && /(^|\/)(districtScenes|roomScenes|compoundScenes)-[\w-]+\.js$/.test(f)));
      const files = ['./', ...new Set(['index.html', ...built])].map((f) => (f === './' ? f : `./${f}`));
      const version = createHash('sha256').update(built.sort().join('\n')).digest('hex').slice(0, 12);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorkerSource(files, version) });
    },
  };
}

// Relative base so the build works on GitHub Pages (any repo name)
// and later inside an iOS app shell (Capacitor loads files locally).
export default defineConfig({
  base: './',
  build: { assetsInlineLimit: (file) => (/\/art\/(nines|tide)\//.test(file) ? true : undefined) }, // the Nines' 336 small pictures ride in one file, asked for when somebody goes in (ui/ninesPics.js); so do the Lucky Tide's (ui/luckyTidePics.js)
  plugins: [offline()],
});
