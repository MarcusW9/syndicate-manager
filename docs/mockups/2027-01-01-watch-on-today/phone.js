// The whole game on a made-up save, with the window on Today. The page round it (index.html) says which save and which version.
const kept = new Map(); // nothing is saved: a store of the mockup's own
Object.defineProperty(window, 'localStorage', { value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k), clear: () => kept.clear(), key: (i) => [...kept.keys()][i] ?? null, get length() { return kept.size; } } });
const q = new URLSearchParams(location.hash.slice(1)), save = q.get('s') ?? 'out';
const [{ look, top, needs }, { mountApp, render }, { V }, saves] = await Promise.all([import('./top.js'), import('../../../src/ui/app.js'), import('../../../src/ui/view.js'), fetch('./saves.json').then((r) => r.json())]);
await Promise.all([import('@fontsource/rajdhani/latin-500.css'), import('@fontsource/rajdhani/latin-600.css'), import('@fontsource/rajdhani/latin-700.css')]);
look.version = q.get('v') ?? 'a';
window.mockTop = top; window.mockNeeds = needs;
mountApp(document.getElementById('app'), saves[save]);
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-wt],[data-wt-open]'); if (!t) return;
  if (t.dataset.wt) V.wt = t.dataset.wt; else look.open = !look.open;
  const y = scrollY; render(); scrollTo(0, y);
});
addEventListener('message', (e) => { if (e.source !== parent || !['a', 'b', 'now'].includes(e.data?.v)) return; look.version = e.data.v; look.open = false; document.documentElement.dataset.wt = look.version; render(); scrollTo(0, 0); });
document.documentElement.dataset.wt = look.version;
