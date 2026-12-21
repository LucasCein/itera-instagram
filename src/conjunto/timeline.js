// Tiempos y planos de cámara de «Cuando todo funciona en conjunto». Ajustados a la voz (src/conjunto/plan.json).
import plan from './plan.json';

const L = Object.fromEntries(plan.lines.map((l) => [l.id, l]));
const LEN = 18.2; // largo de cada trazo del isotipo (unidades de mundo)

const solve = (a, b, s) => (-b + Math.sqrt(b * b + 4 * a * s)) / (2 * a); // a·u² + b·u = s

const connect = L.d2.at - 0.15;
const launchA = L.d3.at - 0.2;
const launchB = launchA + 0.3;
const automate = L.d4.at - 0.1;
const flowGap = 0.45, flowSpeed = 6;

export const TL = {
  connect, segGap: 0.16,
  launchA, launchB,
  ringLock: launchA + solve(1.6, 2.2, LEN),
  cubeLand: launchB + solve(1.3, 2.0, LEN),
  automate, flowGap, flowSpeed,
  end: L.d5.at,
  ringClicks: () => {
    const out = [launchA + solve(1.6, 2.2, LEN)];
    for (let i = 1; i < 18; i++) out.push(automate + (i - 1) * flowGap + (LEN + 0.6) / flowSpeed);
    return out;
  },
};

// [x, y, z] mundo. Los mecanismos están en las puntas del isotipo.
const P1 = [-4.75, 0, 1.75], P2 = [-1.25, 0, 1.25], P3 = [4.75, 0, -1.75], P4 = [1.25, 0, -1.25];
const v = (p, dx, y, dz) => [p[0] + dx, y, p[2] + dz];
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const out = (x) => 1 - Math.pow(1 - x, 3);
const lin = (x) => x;

const c = [0, 1.1, 2.2, 3.3, 4.4].map((k) => k * (L.d1.at + L.d1.dur + 0.4) / 4.4);
export const SHOTS = [
  // primeros planos: cada área en su mundo
  {t0: 0, t1: c[1], ease: lin, from: {pos: v(P1, 3.4, 1.9, 4.6), tgt: v(P1, 0, 1.2, 0), fov: 32}, to: {pos: v(P1, 2.8, 1.8, 3.9), tgt: v(P1, 0, 1.2, 0), fov: 32}},
  {t0: c[1], t1: c[2], ease: lin, from: {pos: v(P2, -3.8, 2.4, 3.4), tgt: v(P2, 0, 0.9, 0), fov: 32}, to: {pos: v(P2, -3.2, 2.2, 3.1), tgt: v(P2, 0, 0.9, 0), fov: 32}},
  {t0: c[2], t1: c[3], ease: lin, from: {pos: v(P3, 4.2, 1.9, 2.8), tgt: v(P3, 0, 0.9, 0), fov: 32}, to: {pos: v(P3, 3.6, 1.8, 3.2), tgt: v(P3, 0, 0.9, 0), fov: 32}},
  {t0: c[3], t1: c[4], ease: lin, from: {pos: v(P4, -3.4, 2.4, -3.6), tgt: v(P4, 0, 1.0, 0), fov: 32}, to: {pos: v(P4, -3.9, 2.6, -2.9), tgt: v(P4, 0, 1.0, 0), fov: 32}},
  // se abre: cuatro islas sueltas
  {t0: c[4], t1: connect + 0.2, ease: out, from: {pos: [2.5, 9, 9.5], tgt: [0, 0, 0.3], fov: 40}, to: {pos: [2, 15, 19], tgt: [0, 0, 0.5], fov: 40}},
  // conectamos: las piezas suben y encajan
  {t0: connect + 0.2, t1: launchA, ease: io, from: {pos: [2, 15, 19], tgt: [0, 0, 0.5], fov: 40}, to: {pos: [-7, 12, 16], tgt: [0, 0, 0], fov: 40}},
  // simplificamos: la bolita recorre la pieza violeta y el cubo la lila
  {t0: launchA, t1: automate, ease: io, from: {pos: [-7, 12, 16], tgt: [0, 0, 0], fov: 40}, to: {pos: [-10, 6.5, 9], tgt: [-0.5, 0.4, 0], fov: 38}},
  // automatizamos: sube hasta la vista cenital, el sistema es el isotipo
  {t0: automate, t1: TL.end - 0.3, ease: io, from: {pos: [-10, 6.5, 9], tgt: [-0.5, 0.4, 0], fov: 38}, to: {pos: [0, 31, 0.5], tgt: [0, 0, -0.4], fov: 42}},
  {t0: TL.end - 0.3, t1: 99, ease: out, from: {pos: [0, 31, 0.5], tgt: [0, 0, -0.4], fov: 42}, to: {pos: [0, 36, 0.5], tgt: [0, 0, -1.8], fov: 42}},
];
