// The one main-action button. A leaf with no imports, so any screen can use it (some screens load without ui/shared.js).
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * The red key: a screen's one main action, the same everywhere (owner, 2026-12-23; look in styles.css "The red key"). `label` is plain
 * text; `attrs` the button's own attributes (data-action ...). wide: as wide as its place up to 400px, wrapping a long label. sub: a few quieter
 * words after the label. busy: working on it, so it can't be pressed. aria: its full name, when the label leaves something out. The "›"
 * goes when it can't be pressed. Not for a list where every row has one, nor the top bar's Advance and Review decisions.
 */
export function keyBtn(label, attrs = '', { cls = '', wide = false, disabled = false, busy = false, sub = '', aria = '' } = {}) {
  const off = disabled || busy;
  return `<button class="btn btn--key${wide ? ' btn--keywide' : ''}${cls ? ` ${cls}` : ''}" ${attrs} ${off ? 'disabled' : ''}${busy ? ' aria-busy="true"' : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}>${sub ? `<span>${esc(label)} <small>${esc(sub)}</small></span>` : esc(label)}${off ? '' : '<span class="btn__arr" aria-hidden="true">›</span>'}</button>`;
}
