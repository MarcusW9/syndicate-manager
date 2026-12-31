// The neighbours who stand about in the Nines and on the Lucky Tide (`who<n>l` facing left, `who<n>r` right; ui/art/nines/), as the classes `.nz-who3l`.
// A file of its own, so either place can bring them in without the other's rooms.
let PICS = {};
try { PICS = import.meta.glob('./art/nines/who*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }
/** Pictures as classes, one for each file: a thousand planes share one copy. */
export function classes(pics, prefix) {
  const style = document.createElement('style');
  style.textContent = Object.entries(pics).map(([path, url]) => `.${prefix}-${path.split('/').pop().replace('.webp', '')}{background-image:url("${url}")}`).join('');
  document.head.append(style);
}
classes(PICS, 'nz');
