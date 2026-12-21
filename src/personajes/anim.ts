import {Easing} from 'remotion';

// Utilidades de animación para personajes: claves con curvas, resortes y movimiento secundario.
export const ease = {
  io: Easing.bezier(0.45, 0, 0.55, 1), // entrada y salida suaves (movimiento corporal)
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.6, 0, 0.9, 0.4), // anticipación que se acelera
  snap: Easing.bezier(0.2, 0, 0, 1), // golpe rápido que frena
  back: Easing.bezier(0.34, 1.7, 0.64, 1), // pasa de largo y vuelve (rebote)
  lin: (x: number) => x,
};
export type Ease = (x: number) => number;

// Claves: [tiempo, valor, curva para llegar a este valor]. Antes de la primera y después de la última, se mantiene.
export type Key = [number, number, Ease?];
export const k = (t: number, keys: Key[]): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = ease.io] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) {
      const p = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      return v0 + (v1 - v0) * e(Math.max(0, Math.min(1, p)));
    }
  }
  return keys[keys.length - 1][1];
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const tw = (t: number, a: number, b: number, from = 0, to = 1, e: Ease = ease.io) =>
  from + (to - from) * e(clamp01((t - a) / (b - a)));

// Resorte amortiguado desde un impulso en "at": devuelve un desplazamiento que oscila y se apaga.
export const wobble = (t: number, at: number, amp = 1, freq = 3, damp = 6) => {
  const d = t - at;
  if (d < 0) return 0;
  return amp * Math.exp(-damp * d) * Math.sin(d * freq * Math.PI * 2);
};

// Respiración / vaivén continuo.
export const breathe = (t: number, speed = 1.6, amp = 1) => Math.sin(t * speed * Math.PI) * amp;

// Ruido suave determinista (para temblores y nervios).
export const jiggle = (t: number, seed: number, amp = 1, speed = 9) =>
  amp * (Math.sin(t * speed + seed * 1.7) * 0.6 + Math.sin(t * speed * 2.3 + seed * 4.1) * 0.4);
