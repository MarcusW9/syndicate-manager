// A Puppet: an old pressure suit still walking about on old orders, with nobody in it. The game's own figure (ui/figure.js) in a wear of its own (as ui/fightwear.js has them):
// a cracked round helmet with nothing inside but wires and a small light.
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, line = (d, c, w = 1, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const plain = { headwear: null, mask: null, glasses: false, visor: false, monk: null, splitDye: null, facialHair: null, earring: false };
export const PUPPET = {
  light: '#ff9a3a', clothes: { jacket: '#b9a468', kind: 'bomber', pants: '#8f8054', sneakers: false }, face: { ...plain, hair: 'bald', skin: '#14161a', chrome: 'none' },
  chest: p('M-13 -140H14V-134H-13Z', '#6b4632') + p('M-6 -128H10V-112H-6Z', '#3a3d42') + p('M-4 -126H2V-122H-4Z', '#ff7a2a') + line('M4 -124h4M4 -120h4', '#8a949e', 1.2) + line('M-12 -150Q-18 -130 -10 -112', '#5a5f66', 3),
  hat: p('M-22 -6C-27 -36 -11 -46 1 -46C15 -46 24 -34 21 -8C12 2 -12 2 -22 -6Z', '#c4b27a') + p('M-22 -6C-27 -36 -11 -46 1 -46C-10 -38 -16 -18 -8 0C-14 0 -18 -2 -22 -6Z', '#857548') + p('M-3 -14C-5 -32 4 -38 11 -37C20 -35 22 -24 19 -12C13 -6 2 -7 -3 -14Z', '#050608')
    + line('M1 -12C4 -22 9 -19 10 -30M7 -10Q13 -18 14 -28', '#39424f', 1.5) + line('M4 -10Q9 -16 6 -24', '#a8403a', 1.2) + '<circle cx="11" cy="-21" r="6" fill="#ff9a3a" opacity=".25"/><circle cx="11" cy="-21" r="2.2" fill="#ffb45a"/>' + line('M-3 -14C-5 -32 4 -38 11 -37C20 -35 22 -24 19 -12C13 -6 2 -7 -3 -14Z', '#5a4f30', 2.4) + line('M9 -37L6 -29L11 -25L8 -18M6 -29L0 -27', '#e8f4ff', 1.1, 'opacity=".8"') + p('M-20 -4C-8 3 10 3 20 -7L19 -2C10 5 -10 5 -19 0Z', '#6b4632'),
};
