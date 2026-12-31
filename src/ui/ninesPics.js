// The pictures of the Nines' maze (ui/art/nines/, about 1.2 MB; vite.config.js keeps them inside this file), loaded by ui/ninesMaze.js the first time
// somebody looks in. Each becomes a class of its name, `.nz-back3`, so a thousand planes share one copy. The people are ui/folkPics.js.
import { classes } from './folkPics.js';
let PICS = {};
try { PICS = import.meta.glob(['./art/nines/*.webp', '!./art/nines/who*.webp'], { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
classes(PICS, 'nz');
