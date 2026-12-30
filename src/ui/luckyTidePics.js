// The pictures of the Lucky Tide (ui/art/tide/, about 1.4 MB; vite.config.js keeps them inside this file; scripts/bake-lucky-tide.mjs makes them), loaded by
// ui/luckyTide.js the first time somebody goes aboard. Each becomes a class of its name, `.lt-b-eels`. The people are ui/folkPics.js.
import { classes } from './folkPics.js';
let PICS = {};
try { PICS = import.meta.glob('./art/tide/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
classes(PICS, 'lt');
