// Mockup only: a runner's portrait head on a drawn, front-facing body (hand-drawn here for one kind of runner, a combat hacker). The face,
// hair, city light and clothes' colours are the game's own (ui/art.js, ui/figure.js outfitOf); the body, the pose and the display are new.
import { portrait, lightOf, mix } from '../../../src/ui/art.js';
import { heldArt } from '../../../src/ui/roofduel.js';
import { outfitOf } from '../../../src/ui/figure.js';

const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;

/** Units are the portrait's (the head is about 23 wide and 40 tall, centred on x 32); the feet stand at y 248. */
export function hero(op, item) {
  const L = lightOf(op), o = outfitOf(op), J = o.jacket, N = '#0b0f1c', H = '#3de8d8';
  const j = { b: mix(J, N, 0.12), d: mix(J, N, 0.5), dd: mix(J, N, 0.72), l: mix(J, L, 0.45) };
  const q = { b: mix('#333845', N, 0.15), d: '#1b1f2b', dd: '#141722', l: mix('#3a3f4c', L, 0.4) };
  const v = { b: '#20242f', d: '#151822', l: mix('#2b303d', L, 0.32) };
  const neon = (d, w = 0.8, c = L) => `<path d="${d}" stroke="${c}" stroke-width="${w * 3.4}" opacity=".25" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const line = (d, c, w = 0.6) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const gun = heldArt('pistol', op, item);
  const body = () => `
    <g class="hx-coat">${p('M10 58L-6 116L-26 168L-46 204L-30 201L-34 218L-12 205L-4 214L10 176L20 122L46 122L55 172L64 206L72 198L82 210L80 176L68 128L55 58Z', j.dd)}
      ${p('M10 58L-6 116L-26 168L-46 204L-30 201L-10 160L8 118Z', j.d)}${p('M56 78L68 128L80 176L82 210L72 198L62 150L52 110Z', j.d)}${neon('M-46 204L-30 201L-34 218L-12 205L-4 214M64 206L72 198L82 210L80 176L68 128', 0.7)}</g>
    ${p('M15 116L33 120L31 146L24 184L16 228L2 226L5 184L10 146Z', q.b)}${p('M15 116L22 118L17 150L12 186L8 227L2 226L5 184L10 146Z', q.dd)}${p('M31 124L33 120L31 146L24 184L16 228L13 228L21 182L27 146Z', q.d)}
    ${p('M31 120L49 116L54 146L59 184L65 226L51 229L42 186L34 146Z', q.b)}${p('M31 120L37 119L41 148L48 186L55 228L51 229L42 186L34 146Z', q.dd)}${p('M46 117L49 116L54 146L59 184L65 226L62 227L55 184L50 146Z', q.l)}
    ${p('M5 172L25 175L22 194L16 199L6 194Z', v.b)}${p('M5 172L12 173L10 196L6 194Z', v.d)}${p('M41 175L58 171L61 192L55 198L45 194Z', v.b)}${p('M54 172L58 171L61 192L55 198Z', v.l)}${neon('M8 183L22 185M45 184L58 182', 0.6)}
    ${p('M8 138L31 142L30 147L7 143Z', '#0f121b')}${p('M34 142L53 138L54 143L35 147Z', '#0f121b')}${p('M49 126L58 124L61 150L52 152Z', v.b)}${p('M55 125L58 124L61 150L58 151Z', v.l)}
    ${p('M1 214L18 216L17 238L13 248L-12 248L-13 243L-1 235Z', '#1a1d27')}${p('M1 214L7 215L5 238L-6 244L-13 243L-1 235Z', '#101219')}${p('M50 217L66 213L69 234L81 243L80 248L54 248L49 239Z', '#1f232e')}${p('M62 214L66 213L69 234L81 243L74 243L64 236Z', q.l)}
    ${line('M1 221L17 223M1 227L16 229M51 224L67 220M51 230L68 226', '#0a0c12', 1.3)}${p('M-13 246L13 246L13 250L-13 250ZM54 246L81 246L81 250L54 250Z', '#07080c')}${neon('M-12 246.2L13 246.2M54 246.2L80 246.2', 0.5)}
    ${p('M10 57L24 49L40 49L55 57L52 88L49 120L15 120L12 88Z', v.b)}${p('M10 57L24 49L28 60L25 90L24 120L15 120L12 88Z', v.d)}
    ${p('M22 64L42 64L44 82L32 90L20 82Z', '#2d323f')}${p('M32 64L42 64L44 82L32 90Z', v.l)}${p('M22 93L42 93L41 101L23 101ZM23 104L41 104L40 112L24 112Z', '#2a2f3b')}${p('M33 93L42 93L41 101L33 101ZM33 104L41 104L40 112L33 112Z', mix('#2a2f3b', L, 0.18))}
    ${neon('M27 72L32 75L37 72', 0.9)}${p('M14 115L50 115L50 123L14 123Z', '#0e1119')}${p('M27 114L37 114L37 124L27 124Z', '#4a5160')}${p('M33 114L37 114L37 124L33 124Z', mix('#4a5160', L, 0.4))}${p('M16 117L23 117L22 128L15 128ZM41 117L47 117L48 127L42 127Z', '#1f2430')}
    ${p('M8 57L24 48L24 68L19 96L14 126L-2 164L-9 158L5 118L10 90Z', j.b)}${p('M8 57L16 52L15 90L9 124L-5 161L-9 158L5 118L10 90Z', j.d)}${neon('M24 60L19 96L14 126L-2 164', 0.8)}
    ${p('M56 57L40 48L41 68L46 96L51 126L68 160L74 153L59 116L54 90Z', j.b)}${p('M56 57L50 54L52 90L57 120L71 156L74 153L59 116L54 90Z', j.l)}${neon('M41 60L46 96L51 126L68 160', 0.8)}
    ${p('M16 53L4 55L-4 63L-20 93L-14 101L-4 100L12 78Z', j.b)}${p('M16 53L4 55L-4 63L-20 93L-14 101L-6 82L4 64Z', j.d)}${p('M14 51L2 54L-7 65L0 74L14 68Z', v.b)}${p('M14 51L2 54L-7 65L-3 69L5 60Z', v.d)}${neon('M-4 69L13 63', 0.6)}
    <g transform="translate(-23 130) rotate(100) scale(.95) translate(-32 -21)">${gun}</g>
    ${p('M-20 92L-28 122L-17 126L-4 99Z', j.b)}${p('M-20 92L-28 122L-23 124L-13 96Z', j.d)}${p('M-26 108L-13 112L-16 122L-28 118Z', v.b)}${neon('M-26 113L-15 117', 0.6)}${p('M-29 121L-17 125L-15 134L-21 138L-29 134Z', '#11141c')}${p('M-20 124L-17 125L-15 134L-18 136Z', '#3a3f4c')}
    ${p('M48 53L60 55L68 63L86 88L80 97L70 97L52 78Z', j.b)}${p('M60 55L68 63L86 88L82 93L64 66L56 55Z', j.l)}${p('M50 51L62 54L71 65L64 74L50 68Z', v.b)}${p('M56 52L62 54L71 65L67 69L60 59Z', v.l)}${neon('M51 63L67 69', 0.6)}
    ${p('M86 89L102 62L92 57L70 88L74 97L81 97Z', j.b)}${p('M86 89L102 62L98 60L80 90L81 97Z', j.l)}${p('M80 74L91 81L97 71L86 65Z', v.b)}${neon('M83 71L94 77', 0.6, H)}${p('M91 58L102 63L109 54L107 49L103 53L104 45L100 45L98 51L96 44L92 45L93 52L88 50L87 53Z', '#151922')}${p('M91 58L93 52L98 51L104 45L103 53L107 49L109 54L105 58L98 54Z', mix('#1d222d', H, 0.45))}
    <g class="hx-holo">${p('M98 50L78 34L120 34Z', H, 'opacity=".13"')}${p('M76 4L122 0L122 34L76 36Z', H, 'opacity=".16"')}${line('M76 4L122 0L122 34L76 36Z', H, 0.9)}${line('M80 11L98 9.6M80 16L106 14M80 21L93 20.2M80 26L102 25M80 31L90 30.6', H, 1.5)}${p('M108 12L118 11L118 28L108 29Z', H, 'opacity=".45"')}${line('M113 15L113 24M110 20L113 24L116 19.6', '#eafffb', 1.1)}</g>`;
  const collar = () => `${p('M18 45L27 51L31 60L22 64L14 55Z', j.b)}${p('M18 45L22 48L20 62L14 55Z', j.d)}${p('M46 44L37 51L33 60L42 64L50 55Z', j.b)}${p('M46 44L42 47L44 62L50 55Z', j.l)}${neon('M18 45L27 51L31 60M46 44L37 51L33 60', 0.6)}`;
  return portrait(op, { size: 100, outfit: { body, collar } })
    .replace(/<rect x="0" y="0" width="64" height="64" fill="#0d1016"\/><rect[^>]*\/>/, '').replace(/viewBox="[^"]*"/, 'viewBox="-52 -10 178 264"').replace(/ width="100" height="100"/, '');
}
