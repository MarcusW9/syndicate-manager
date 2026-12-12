// The looks: [file name, screen, css laid over the page, the heading to scroll to, a function run in the page first].
// Wall: the game draws each name as one line of text (li.fallen); `cards` rebuilds each into a card from that text.
function cards(kind) {
  document.querySelectorAll('.rx-body ul.list--plain').forEach((ul) => {
    const hall = ul.previousElementSibling?.textContent.trim() === 'Hall of Legends';
    ul.classList.add('mk-wall', hall ? 'mk-wall--hall' : 'mk-wall--fallen', `mk-wall--${kind}`);
    ul.querySelectorAll('li.fallen').forEach((li) => {
      const face = li.querySelector('.face'); const text = li.querySelector(':scope > span:last-child');
      const name = text.querySelector('strong').textContent;
      const handle = (text.childNodes[1]?.textContent ?? '').trim().replace(/"/g, '');
      const lines = [...text.querySelectorAll('.muted')].map((m) => m.textContent.trim().replace(/^·\s*/, ''));
      const head = lines[0] ?? ''; const parts = head.split(' · ');
      const legend = parts.includes('a Legend');
      const role = parts[0]; const rest = parts.slice(1).filter((x) => x !== 'a Legend');
      let when = ''; let cause = '';
      if (hall) { when = rest.join(' · ').replace(/^retired /, 'Retired '); } else {
        const m = rest.join(' · ').match(/^(.*), day (\d+)$/); cause = m ? m[1] : rest.join(' · '); when = m ? `Day ${m[2]}` : '';
      }
      const epitaph = hall ? lines[1] ?? '' : ''; const high = hall ? lines[2] ?? '' : '';
      li.className = `mk-card${legend ? ' is-legend' : ''}`;
      li.innerHTML = `<div class="mk-card__top"></div><div class="mk-card__who"><b class="mk-card__handle">${handle}</b><span class="mk-card__name">${name} · ${role}</span></div>`
        + `${legend ? '<span class="mk-card__tag">Legend</span>' : ''}`
        + `<p class="mk-card__line">${hall ? epitaph : cause}</p>${high ? `<p class="mk-card__high">${high}</p>` : ''}<p class="mk-card__when">${when}</p>`;
      li.querySelector('.mk-card__top').append(face);
      face.className = face.className.replace('face--sm', kind === 'plaque' ? 'face--md' : '');
    });
  });
}
// Leads' compact card: the handle in display caps on top, then name · role · age on one small line (as the Crew list's rows).
function handleFirst() {
  document.querySelectorAll('.rx-leadgrid .leadrow .row__main').forEach((m) => {
    const name = m.querySelector('strong').textContent; const handle = (m.childNodes[1]?.textContent ?? '').trim().replace(/"/g, '');
    const sub = m.querySelector('.muted').textContent.replace(/^(pro|rookie|veteran|solid) /, (q) => q);
    m.innerHTML = `<span class="mk-h">${handle}</span><span class="mk-s">${name} · ${sub}</span>`;
  });
}

const WALL = `
.mk-wall { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr)); gap: 10px; }
.mk-card { position: relative; display: flex; flex-direction: column; gap: 6px; padding: 12px !important; background: #17161a; border: 1px solid var(--dsp-hair); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
.mk-card::before { content: ''; position: absolute; left: -1px; top: -1px; width: 18px; height: 2px; background: #6d7787; }
.mk-wall--hall .mk-card::before { background: var(--dsp-amber); }
.mk-card__top { display: flex; }
.mk-card .face { width: 44px; height: 44px; }
.mk-wall--fallen .face { filter: grayscale(1); opacity: 0.75; }
.mk-card__who { display: grid; }
.mk-card__handle { font: 700 1rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #d9e6e4; }
.mk-card__name { font-size: 0.82rem; color: var(--muted); }
.mk-card__tag { position: absolute; top: 12px; right: 12px; padding: 0 6px; border: 1px solid var(--dsp-amber); color: var(--dsp-amber); font: 600 0.6rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; }
.mk-card__line { margin: 0; font-size: 0.86rem; line-height: 1.35; color: #c9c3c8; }
.mk-card__high { margin: 0; font-size: 0.8rem; line-height: 1.35; color: var(--muted); }
.mk-card__when { margin: auto 0 0; padding-top: 6px; border-top: 1px solid var(--dsp-hair); font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-wall--hall .mk-card__when { color: var(--dsp-amber); }
`;
// Plaques: a memorial tile, the face large and centred, the handle in caps, the cause in italics, the day on the foot.
const PLAQUE = `${WALL}
.mk-wall--plaque { grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr)); }
.mk-wall--plaque .mk-card { align-items: center; text-align: center; padding: 16px 12px 12px !important; background: linear-gradient(#1b1a1f, #141317); }
.mk-wall--plaque .mk-card .face { width: 72px; height: 72px; }
.mk-wall--plaque .mk-card__handle { font-size: 1.1rem; letter-spacing: 0.14em; }
.mk-wall--plaque .mk-card__line { font-style: italic; }
.mk-wall--plaque .mk-card__when { align-self: stretch; }
.mk-wall--plaque.mk-wall--hall .mk-card { box-shadow: inset 0 0 0 1px rgba(226, 162, 63, 0.25); }
`;
const HANDLE = `
.rx-leadgrid .leadrow .row__main .mk-h { display: block; font: 700 1rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #d9e6e4; }
.rx-leadgrid .leadrow .row__main .mk-s { display: block; font-size: 0.8rem; line-height: 1.3; color: var(--muted); }
`;
// The smallest fix: the card as it is, the role and age a size down so "pro muscle · 32" stays on one line.
const SMALLROLE = `.rx-leadgrid .leadrow .row__main .muted { font-size: 0.82rem; white-space: nowrap; }`;
export const LOOKS = [
  ['wall-now', 'wall', '', ''],
  ['wall-A-cards', 'wall', WALL, '', () => (CARDS('card'))],
  ['wall-B-plaques', 'wall', PLAQUE, '', () => (CARDS('plaque'))],
  ['tongs-now', 'tongs', '', 'Free names'],
  ['card-now', 'card', '', ''],
  ['card-A-handle-first', 'card', HANDLE, '', () => HANDLEFIRST()],
  ['card-B-small-role', 'card', SMALLROLE, ''],
];
export const PAGE_FNS = `window.CARDS = ${cards.toString()}; window.HANDLEFIRST = ${handleFirst.toString()};`;
