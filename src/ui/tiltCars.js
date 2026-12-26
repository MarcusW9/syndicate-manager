// The city's cars on a tilted street (2026-12-26, owner: "can cars be more futuristic given this is cyberpunk setting"; from four concept
// cars they sent: shapes and lamps only, nobody's badge). Side on, nose to the right, 42 long (a rotor's blades reach a little past), standing on `b`. Light is at the ends: a blade
// of white at the nose, one red bar at the tail. Pure strings; the paint is [side, shade, edge], as everything else in ui/tiltStreet.js.
import { R, P, L, C, E, op, times } from './tiltdraw.js';

const CYAN = '#3de8d8', RED = '#ff3d5f', WHITE = '#dff7ff', LAMP = '#ffd48a', DARK = '#0b0d12', GLASS = '#1f3447', SHINE = '#9fd4ee';
/** A big wheel under the arch: bladed, with a lit ring on some. */
const wheel = (x, y, ring) => C(x, y, 4.5, DARK) + C(x, y, 3.3, '#59616f') + L(times(5, (i) => { const a = (i * Math.PI * 2) / 5 + 0.3, n = (v) => Math.round(v * 100) / 100; return `M${n(x + Math.cos(a))} ${n(y + Math.sin(a))}L${n(x + Math.cos(a + 0.45) * 3.1)} ${n(y + Math.sin(a + 0.45) * 3.1)}`; }), DARK, 1) + C(x, y, 0.9, ring ?? '#c9d2e0') + (ring ? `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="${ring}" stroke-width="0.6"/>` : '');
const shadow = (x, b) => E(x + 21, b, 22.5, 2.6, '#020306', op(0.6));
const wheels = (x, b, ring) => wheel(x + 8.4, b - 4, ring) + wheel(x + 33.2, b - 4, ring);
const tail = (x, b, y, h = 1.4) => R(x, b - y, 1.8, h, RED) + R(x, b - y, 5, 0.7, RED);

/** The four shapes: each draws itself at x on b. */
const BODY = {
  // A low fastback: one line from tail to nose, the roof black glass, a square bracket of light round its face.
  fastback: (x, b, [c, d, e]) => P(`M${x} ${b - 3}V${b - 9.6}Q${x + 8} ${b - 13.6} ${x + 15} ${b - 15.4}Q${x + 22} ${b - 16.4} ${x + 28} ${b - 12.4}L${x + 40} ${b - 9.4}L${x + 42} ${b - 3}Z`, c) + P(`M${x + 6} ${b - 12}Q${x + 14} ${b - 16.6} ${x + 20} ${b - 16.2}Q${x + 25} ${b - 15.6} ${x + 30.4} ${b - 11.4}L${x + 12} ${b - 10.8}Z`, GLASS) + P(`M${x + 21} ${b - 15.8}l3 1.2l4 3h-2.6Z`, SHINE, op(0.5)) + P(`M${x + 6} ${b - 12}Q${x + 14} ${b - 16.6} ${x + 20} ${b - 16.2}l-1 .9Q${x + 13} ${b - 15.2} ${x + 6} ${b - 12}Z`, e)
    + P(`M${x + 1} ${b - 3}L${x + 12} ${b - 6.6}H${x + 30}L${x + 41} ${b - 3}Z`, d) + L(`M${x + 1} ${b - 9.4}H${x + 38}`, e, 0.7) + L(`M${x + 20} ${b - 11}V${b - 5}`, DARK, 0.5) + L(`M${x + 35} ${b - 9.4}H${x + 40}L${x + 41.6} ${b - 4.2}H${x + 38.4}`, WHITE, 0.9) + tail(x, b, 9.2),
  // A long cruiser under one glass canopy, violet at the front and green behind: two people could lie down in it.
  canopy: (x, b, [c, d, e]) => P(`M${x + 1} ${b - 9}Q${x + 7} ${b - 14.6} ${x + 16} ${b - 14.8}Q${x + 27} ${b - 14.4} ${x + 38} ${b - 8.4}Z`, '#26324a') + P(`M${x + 3} ${b - 9}Q${x + 8} ${b - 13.8} ${x + 17} ${b - 14}V${b - 9}Z`, '#4f9f8a', op(0.8)) + P(`M${x + 18} ${b - 9}V${b - 14}Q${x + 27} ${b - 13.4} ${x + 36} ${b - 8.8}Z`, '#6f6ad0', op(0.85)) + P(`M${x + 21} ${b - 13.6}h2.4l6 4.4h-3Z`, '#e6e2ff', op(0.4)) + R(x + 10, b - 11.4, 3, 2.4, DARK, op(0.55)) + R(x + 21, b - 11.4, 3, 2.4, DARK, op(0.55))
    + P(`M${x} ${b - 3}V${b - 8}Q${x + 1} ${b - 9.4} ${x + 5} ${b - 9.4}H${x + 34}Q${x + 40} ${b - 8.6} ${x + 42} ${b - 5}V${b - 3}Z`, c) + R(x + 2, b - 9.4, 33, 0.8, e) + P(`M${x + 12} ${b - 3}Q${x + 20} ${b - 7.4} ${x + 29} ${b - 3}Z`, d) + L(`M${x + 24} ${b - 7.8}H${x + 38}L${x + 40} ${b - 4}M${x + 37} ${b - 6.6}L${x + 38.2} ${b - 4.2}`, WHITE, 0.8) + tail(x, b, 7.8),
  // A tall crossover in two tones: black below, a floating roof, a spoiler over the tail lamp.
  crossover: (x, b, [c, d, e]) => P(`M${x + 1} ${b - 10}L${x + 5} ${b - 17.4}L${x + 10} ${b - 18.8}H${x + 24}L${x + 33} ${b - 11}Z`, d) + P(`M${x + 5} ${b - 11}L${x + 8} ${b - 16.8}H${x + 16}V${b - 11}ZM${x + 17} ${b - 11}V${b - 16.8}H${x + 23.4}L${x + 30.4} ${b - 11}Z`, GLASS) + P(`M${x + 19} ${b - 11.4}l3 -5.2h1.6l-3 5.2Z`, SHINE, op(0.5)) + P(`M${x + 2} ${b - 17.6}L${x + 10} ${b - 19.2}H${x + 24}l1.4 1.2H${x + 9}l-6 1.2Z`, e)
    + P(`M${x} ${b - 5}V${b - 10}Q${x + 1} ${b - 11.4} ${x + 4} ${b - 11.4}H${x + 33}Q${x + 41} ${b - 10.8} ${x + 42} ${b - 6.4}V${b - 5}Z`, c) + R(x, b - 5.4, 42, 2.6, '#23272f') + R(x + 13, b - 4.8, 15, 0.8, e) + R(x + 1, b - 11.2, 33, 0.8, e) + L(`M${x + 16.6} ${b - 10.6}V${b - 5.6}`, DARK, 0.5) + L(`M${x + 34} ${b - 9.8}H${x + 40.4}M${x + 40.6} ${b - 9.6}V${b - 6}`, WHITE, 0.9) + tail(x, b, 10.4, 3),
  // A road car that flies: a hard wedge, its four rotors folded back along the roof.
  rotor: (x, b, [c, d, e]) => P(`M${x} ${b - 3}V${b - 10}L${x + 9} ${b - 13.6}H${x + 22}L${x + 41} ${b - 7.4}L${x + 42} ${b - 3}Z`, c) + P(`M${x + 14} ${b - 13.4}H${x + 22}L${x + 35} ${b - 9}L${x + 17} ${b - 8.4}Z`, GLASS) + P(`M${x + 23} ${b - 12.6}l3 1l1 2.6h-3Z`, SHINE, op(0.5)) + P(`M${x + 11} ${b - 13.6}h3.4l3 5.2l-3.4 5.4h-6l4.4 -5.4Z`, CYAN, op(0.55)) + P(`M${x + 28} ${b - 3}L${x + 30} ${b - 8.6}L${x + 41} ${b - 7.4}L${x + 42} ${b - 3}Z`, '#c9d2e0') + P(`M${x + 38} ${b - 3}L${x + 39} ${b - 6.4}L${x + 41.6} ${b - 6}L${x + 42} ${b - 3}Z`, DARK) + L(`M${x + 1} ${b - 9.6}L${x + 9} ${b - 12.8}`, e, 0.7) + R(x + 11, b - 4.6, 16, 1.6, d) + L(`M${x + 32} ${b - 8.2}L${x + 41} ${b - 7.2}`, WHITE, 0.9) + tail(x, b, 9)
    + P(`M${x + 10} ${b - 13.4}L${x + 12} ${b - 17}H${x + 19}L${x + 21} ${b - 13.4}Z`, '#23272f') + P(`M${x - 1} ${b - 18.2}L${x + 14} ${b - 17.4}L${x + 34} ${b - 18}V${b - 16.6}L${x + 14} ${b - 15.8}L${x - 1} ${b - 16.8}Z`, '#343c4b') + [1, 29].map((k) => R(x + k, b - 19.6, 4.4, 3, DARK) + R(x + k + 0.6, b - 18.6, 3.2, 0.8, '#5fe08a')).join('') + P(`M${x - 6} ${b - 21.2}L${x + 3} ${b - 20}L${x + 14} ${b - 20.8}L${x + 3} ${b - 19.4}ZM${x + 20} ${b - 21}L${x + 31} ${b - 20}L${x + 41} ${b - 21}L${x + 31} ${b - 19.4}Z`, '#98a4b8'),
};
export const CARS = Object.keys(BODY);
/** How high each stands. */
export const carHeight = (kind) => (kind === 'rotor' ? 21 : 19);
/** A car; `ring` lights its wheels, `taxi` puts the lit sign on its roof and the band along its side. */
export const car = (x, b, paint, { kind = 'fastback', ring = null, taxi = false } = {}) => shadow(x, b) + BODY[kind](x, b, paint) + wheels(x, b, ring)
  + (taxi ? R(x + 13, b - 8.8, 15, 1.6, '#12151b', op(0.8)) + times(4, (i) => R(x + 14 + i * 3.6, b - 8.4, 1.8, 0.8, LAMP)) + R(x + 14, b - 19, 9, 3, DARK) + R(x + 14.6, b - 18.6, 7.8, 2, LAMP) : '');

/** The crew's van: a slab-sided hauler with a cut-off nose, one light along its side and a blade of it at the front. */
export const van = (v, b) => E(v + 25, b, 27, 2.8, '#020306', op(0.6)) + P(`M${v} ${b - 4}V${b - 26}L${v + 3} ${b - 29}H${v + 33}L${v + 47} ${b - 14.6}L${v + 50} ${b - 11}V${b - 4}Z`, '#39465c') + P(`M${v} ${b - 26}L${v + 3} ${b - 29}H${v + 33}l1.6 1.6H${v + 4}l-2.6 2.6Z`, '#8b9cb8') + P(`M${v + 28} ${b - 15}V${b - 25.4}H${v + 34}L${v + 44} ${b - 15}Z`, '#1c3a48') + P(`M${v + 32} ${b - 15.6}l3 -8.2l1.6 1.6l-2.4 6.6Z`, '#9fd4ee', op(0.5)) + R(v, b - 7, 50, 3.4, '#23272f')
  + L(`M${v + 13} ${b - 27}V${b - 8}M${v + 26} ${b - 27}V${b - 8}`, '#1f2836', 0.7) + times(3, (i) => R(v + 3, b - 23 + i * 2.4, 7, 1, '#1f2836')) + R(v + 15, b - 23, 9, 5, '#1f2836') + L(`M${v + 1} ${b - 11}H${v + 27}l3 -1.6H${v + 42}`, CYAN, 1.2) + L(`M${v + 43} ${b - 13}H${v + 47.4}L${v + 49.4} ${b - 10.4}V${b - 7}`, WHITE, 1.1) + R(v, b - 17, 1.6, 7, RED) + wheel(v + 10.4, b - 4, null) + wheel(v + 40, b - 4, null);
