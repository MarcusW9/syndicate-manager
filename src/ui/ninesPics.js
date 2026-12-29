// The pictures of the Nines' maze (ui/art/nines/, about 1.2 MB; vite.config.js keeps them inside this file), loaded by ui/ninesMaze.js the first time
// somebody looks in. Each becomes a class of its name, `.nz-back3`, so a thousand planes share one copy.
let PICS = {};
try { PICS = import.meta.glob('./art/nines/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
const style = document.createElement('style');
style.textContent = Object.entries(PICS).map(([path, url]) => `.nz-${path.split('/').pop().replace('.webp', '')}{background-image:url("${url}")}`).join('');
document.head.append(style);
