// Builds the mockup "Under the Lucky Tide". Nothing in src/ changes. Run from the root: node docs/mockups/2027-01-02-underhull/build.mjs <out dir>
import { build } from 'vite'; import fs from 'node:fs';
const here = new URL('.', import.meta.url).pathname, out = process.argv[2];
await build({ root: here, base: './', configFile: false, logLevel: 'warn', build: { target: 'esnext', outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 9999, assetsInlineLimit: (f) => (/\.(webp|woff2?)$/.test(f) ? true : undefined), rollupOptions: { input: `${here}index.src.html`, output: { entryFileNames: 'assets/app.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } } });
fs.renameSync(`${out}/index.src.html`, `${out}/index.html`);
for (const f of fs.readdirSync(`${out}/assets`)) if (f.endsWith('.mp3')) fs.rmSync(`${out}/assets/${f}`); // the mockup is silent
