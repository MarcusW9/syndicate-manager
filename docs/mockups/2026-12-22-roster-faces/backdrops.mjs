// The portrait's ground, in the two strengths being compared. Each of the four city lights has its own ground; the darker the runner's
// skin, the lighter the ground. For darker skin, amber and red grounds move off brown (to olive and to mauve) so the face doesn't sink in.
// Used by build.mjs, which swaps it into src/ui/art.js as the page loads (nothing in src/ changes).
const LIFT = {
  a: { '#3de8d8': ['#15333a', '#3b7479'], '#ff3d5f': ['#3a1a2a', '#7c5069'], '#f2b544': ['#352c1a', '#77754a'], '#9b8cff': ['#28264a', '#5f5b93'] },
  b: { '#3de8d8': ['#1f4d53', '#5b9c9c'], '#ff3d5f': ['#5a2438', '#a3718b'], '#f2b544': ['#54431f', '#a09c66'], '#9b8cff': ['#3b386b', '#8681bd'] },
};
/** Skin 0 (lightest) to 11: tones 0-4 take the dark end, 9 and up the light end. */
const ramp = (tone) => Math.min(1, Math.max(0, (tone - 4) / 5));
export const swapGround = (src, v) => {
  const old = '<rect x="0" y="0" width="64" height="64" fill="#0d1016"/>';
  if (src.split(old).length !== 2) throw new Error('art.js: the portrait ground moved');
  return src.replace(old, `<rect x="0" y="0" width="64" height="64" fill="\${MOCK_GROUND(f.skin, c.light)}"/>`)
    + `\nconst MOCK_LIFT = ${JSON.stringify(LIFT[v])}; const mockRamp = ${ramp};
function MOCK_GROUND(skin, light) { const [d, l] = MOCK_LIFT[light]; return mix(d, l, mockRamp(ART.skin.indexOf(skin))); }\n`;
};

// Round 2 (owner on A and B: "This background looks plain and the one before looked cooler cyberpunk"): the dark ground stays, and
// light does the separating. c = a neon glow behind the head; d = two neons, a second colour on the shadow side, with a thin lit edge
// down that side of the head; e = the glow as a city sky behind dark towers. The darker the skin, the stronger the light.
const NEON = `
const MOCK_PAIR = { '#3de8d8': '#ff3d8f', '#ff3d5f': '#3dc8e8', '#f2b544': '#8f7bff', '#9b8cff': '#3de8d8' };
function MOCK_NEON(v, skin, light, id, shapes) {
  const t = mockRamp(ART.skin.indexOf(skin)), o = (a, b) => (a + (b - a) * t).toFixed(2), two = MOCK_PAIR[light];
  const base = '<rect width="64" height="64" fill="#0d1016"/>';
  const halo = (col, x, y, r, a, b) => '<radialGradient id="' + id + v + 'hl" gradientUnits="userSpaceOnUse" cx="' + x + '" cy="' + y + '" r="' + r + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + o(a, b) + '"/><stop offset="0.5" stop-color="' + col + '" stop-opacity="' + (o(a, b) * 0.72).toFixed(2) + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>';
  const fill = '<rect width="64" height="64" fill="url(#' + id + v + 'hl)"/>';
  if (v === 'c') return base + '<defs>' + halo(mix(light, '#ffffff', 0.12), 32, 27, 29, 0.42, 0.82) + '</defs>' + fill;
  if (v === 'd') return base + '<defs><linearGradient id="' + id + v + 'hl" x1="0" x2="1"><stop offset="0" stop-color="' + two + '" stop-opacity="' + o(0.5, 0.85) + '"/><stop offset="0.7" stop-color="' + two + '" stop-opacity="0"/></linearGradient></defs>' + fill
    + '<g transform="translate(-1.1 -0.2)" fill="' + mix(two, '#ffffff', 0.25) + '" opacity="' + o(0.6, 1) + '">' + shapes + '</g>';
  const tower = (x, y, w, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="60" fill="' + c + '"/>';
  const lit = (x, y) => '<rect x="' + x + '" y="' + y + '" width="1.3" height="1.3" fill="' + mix(two, '#ffffff', 0.3) + '"/>';
  return base + '<defs>' + halo(mix(light, '#ffffff', 0.1), 32, 25, 33, 0.5, 0.88) + '</defs>' + fill + tower(6, 19, 9, '#10131c') + tower(15, 30, 5, '#161a26') + tower(50, 14, 8, '#10131c') + tower(45, 31, 5, '#161a26')
    + lit(11, 23) + lit(11, 27) + lit(12.8, 34) + lit(51.6, 19) + lit(51.6, 23) + lit(53, 31);
}
`;
export const swapNeon = (src, v) => {
  const old = '<rect x="0" y="0" width="64" height="64" fill="#0d1016"/><rect x="0" y="0" width="64" height="64" fill="url(#${id}bg)"/>';
  if (src.split(old).length !== 2) throw new Error('art.js: the portrait ground moved');
  const shapes = '`<path d="${head}"/>${hair.top && !hat ? `<path d="${hair.top}"/>` : ""}${hair.back && !hat ? `<path d="${hair.back}"/>` : ""}`';
  return src.replace(old, `\${MOCK_NEON('${v}', f.skin, c.light, id, ${shapes})}<rect x="0" y="0" width="64" height="64" fill="url(#\${id}bg)"/>`)
    + `\nconst mockRamp = ${ramp};${NEON}`;
};
