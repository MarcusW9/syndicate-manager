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
