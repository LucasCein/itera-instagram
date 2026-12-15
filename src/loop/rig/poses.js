// Biblioteca de poses y expresiones (independiente del diseño del personaje).
// Manos: p en "espacio del personaje" (x: -1 borde izq. del cuerpo, +1 borde der.; y: -1 base, +1 tope),
// r en grados (palma mirando a cámara, dedos hacia arriba). Índice 0 = mano a la izquierda de la pantalla.
import {HANDS} from './lib.js';

const H = (p, r, shape = 'relaxed') => ({p, r, ...structuredClone(HANDS[shape])});
// espejo de una mano izquierda a derecha
export const mirror = (h) => ({...structuredClone(h), p: [-h.p[0], h.p[1], h.p[2]], r: [h.r[0], -h.r[1], -h.r[2]]});

const restL = H([-1.16, -0.45, 0.2], [0, 55, 165]);
export const NEUTRAL = {
  look: [0, 0], pupil: 1, blink: 0,
  lidU: [46, 46], lidL: [-60, -60], tilt: [0, 0],
  brow: [[0, 0], [0, 0]],
  mouth: {smile: 0.35, open: 0, width: 1, asym: 0},
  head: [0, 0, 0], body: [0, 0, 0],
  hand: [restL, mirror(restL)],
  x: {split: 0, spin: 0, tuft: 0},
  pos: [0, 0, 0], size: 1, spinY: 0,
};

export const merge = (base, patch) => {
  if (patch === undefined) return structuredClone(base);
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return structuredClone(patch);
  const out = structuredClone(base);
  for (const k of Object.keys(patch)) out[k] = merge(base[k], patch[k]);
  return out;
};
export const pose = (patch) => merge(NEUTRAL, patch);

export const EXPR = {
  neutral: pose({}),
  happy: pose({
    lidU: [52, 52], lidL: [-32, -32], brow: [[0.1, -0.1], [0.1, -0.1]], x: {split: 0.1},
    mouth: {smile: 1, open: 0.55, width: 1.25}, head: [0, -4, 7], body: [-0.03, 0, 0.12], look: [0, 0.15],
    hand: [H([-1.35, 0.55, 0.35], [0, 0, 32], 'open'), mirror(H([-1.35, 0.55, 0.35], [0, 0, 32], 'open'))],
  }),
  surprise: pose({
    lidU: [62, 62], lidL: [-72, -72], pupil: 0.78, brow: [[0.2, 0.18], [0.2, 0.18]],
    mouth: {smile: 0, open: 1, width: 0.55}, head: [0, -8, 0], body: [0.07, 0, 0.1], look: [0, 0.05], x: {split: 0.28},
    hand: [H([-0.78, 0.0, 0.85], [-10, 25, -8], 'open'), mirror(H([-0.78, 0.0, 0.85], [-10, 25, -8], 'open'))],
  }),
  confused: pose({
    lidU: [40, 22], lidL: [-58, -48], tilt: [-8, 10], brow: [[0.17, 0.25], [-0.04, -0.12]],
    mouth: {smile: -0.15, open: 0.08, width: 0.7, asym: 0.65}, head: [-8, 0, -13], look: [-0.45, 0.55], body: [0, 0, 0],
    hand: [H([-1.2, -0.45, 0.25], [0, 0, 15]), H([0.72, 0.95, 0.15], [0, -20, 150], 'pinch')],
  }),
  focus: pose({
    lidU: [10, 10], lidL: [-42, -42], tilt: [12, 12], brow: [[-0.07, -0.28], [-0.07, -0.28]],
    mouth: {smile: -0.05, open: 0, width: 0.55, asym: 0.15}, head: [14, 9, 3], look: [0.75, -0.45], pupil: 0.92, x: {spin: 0.06},
    hand: [H([-0.35, -0.62, 0.95], [-25, 10, -10], 'fist'), mirror(restL)],
  }),
  point: pose({
    lidU: [36, 36], lidL: [-40, -40], brow: [[0.08, 0.05], [0.04, -0.05]],
    mouth: {smile: 0.85, open: 0.25, width: 1.05}, head: [16, -2, -5], look: [0.85, 0.1],
    hand: [restL, H([1.55, 0.25, 0.45], [0, 0, -95], 'point')],
  }),
  present: pose({
    lidU: [40, 40], lidL: [-38, -38], brow: [[0.1, 0.06], [0.06, -0.04]],
    mouth: {smile: 0.9, open: 0.3, width: 1.1}, head: [14, -7, -6], look: [0.7, 0.55],
    hand: [H([-1.2, -0.3, 0.3], [0, 40, 150]), H([1.35, 0.85, 0.45], [0, 0, -55], 'point')],
  }),
  worried: pose({
    lidU: [54, 54], lidL: [-56, -56], tilt: [-8, -8], brow: [[0.12, 0.34], [0.12, 0.34]], pupil: 0.85,
    mouth: {smile: -0.6, open: 0.22, width: 0.85}, head: [0, -3, 0], body: [0.02, 0, 0],
    hand: [H([-0.8, 0.05, 0.85], [-10, 25, -8], 'open'), mirror(H([-0.8, 0.05, 0.85], [-10, 25, -8], 'open'))],
  }),
  joy: pose({
    lidU: [-9, -9], lidL: [-5, -5], tilt: [-6, -6], brow: [[0.14, -0.05], [0.14, -0.05]],
    mouth: {smile: 1, open: 0.7, width: 1.3}, head: [0, -8, 0], body: [-0.05, 0, 0.15],
    hand: [H([-1.4, 0.9, 0.3], [0, 0, 40], 'open'), mirror(H([-1.4, 0.9, 0.3], [0, 0, 40], 'open'))],
  }),
  facepalm: pose({
    lidU: [-9, -9], lidL: [-5, -5], brow: [[-0.02, 0.2], [-0.02, 0.2]],
    mouth: {smile: -0.35, open: 0, width: 0.8, asym: 0.3}, head: [6, 12, 6],
    hand: [H([-1.16, -0.45, 0.2], [0, 55, 165]), H([0.28, 0.32, 1.12], [-15, -10, 15], 'open')],
  }),
  type: pose({
    lidU: [30, 30], lidL: [-48, -48], tilt: [6, 6], brow: [[-0.03, -0.12], [-0.03, -0.12]],
    mouth: {smile: 0.2, open: 0, width: 0.6, asym: 0.25}, head: [0, 12, 0], look: [0, -0.7],
    hand: [H([-0.5, -0.78, 1.0], [-70, 0, 0], 'pinch'), H([0.5, -0.78, 1.0], [-70, 0, 0], 'pinch')],
  }),
  snapUp: pose({
    lidU: [44, 44], lidL: [-40, -40], brow: [[0.08, 0.06], [0.1, -0.1]],
    mouth: {smile: 0.75, open: 0, width: 0.9, asym: -0.35}, head: [-10, -4, 5], look: [0.4, 0.3],
    hand: [H([-1.16, -0.45, 0.2], [0, 55, 165]), H([1.15, 0.8, 0.5], [0, -30, -20], 'pinch')],
  }),
  thumbs: pose({
    lidU: [36, 36], lidL: [-22, -22], brow: [[0.06, -0.08], [0.06, -0.08]],
    mouth: {smile: 1, open: 0.3, width: 1.15}, head: [0, 0, -6],
    hand: [restL, H([1.25, 0.05, 0.6], [0, -20, 0], 'thumbsUp')],
  }),
};

// ---------- Interpolación ----------
export function mix(a, b, t) {
  if (typeof a === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
  if (a && typeof a === 'object') { const o = {}; for (const k of Object.keys(a)) o[k] = mix(a[k], b[k], t); return o; }
  return t < 0.5 ? a : b;
}
export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};

// keys: [{t, pose, ease}] -> pose en el tiempo t
export function sample(keys, t) {
  if (t <= keys[0].t) return structuredClone(keys[0].pose);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) return mix(a.pose, b.pose, (ease[b.ease || 'inOut'])((t - a.t) / (b.t - a.t)));
  }
  return structuredClone(keys[keys.length - 1].pose);
}

// Capa procedural: respiración, balanceo, parpadeo natural.
export function idle(p, t, {blinks = [0.9, 3.4, 3.62, 6.1], amp = 1} = {}) {
  const o = structuredClone(p);
  o.body[0] += Math.sin(t * Math.PI * 2 / 3.2) * 0.012 * amp;
  o.body[2] += Math.sin(t * Math.PI * 2 / 3.2 + 0.6) * 0.045 * amp;
  o.head[2] += Math.sin(t * Math.PI * 2 / 5.1) * 1.4 * amp;
  o.head[0] += Math.sin(t * Math.PI * 2 / 7.3) * 2 * amp;
  for (const h of o.hand) { h.p[1] += Math.sin(t * Math.PI * 2 / 3.2 + 1.2) * 0.04 * amp; }
  let b = 0;
  for (const bt of blinks) {
    const d = t - bt;
    if (d >= 0 && d < 0.07) b = Math.max(b, d / 0.07);
    else if (d >= 0.07 && d < 0.2) b = Math.max(b, 1 - (d - 0.07) / 0.13);
  }
  o.blink = Math.max(o.blink, b);
  return o;
}
