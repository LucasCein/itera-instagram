import {Easing, interpolate, random} from 'remotion';
import {brand} from '../brand'; // carga DM Sans e Instrument Serif

// Identidad de campaña de Ítera: misma paleta que iteraconsultora.com.ar,
// con un "modo noche" para el problema y el "modo día" lavanda para la solución.
export const C = {
  ink: '#0B0817',
  ink2: '#151027',
  ink3: '#211A3A',
  violet: brand.accent, // #663ADA
  violet2: brand.accent2, // #6235D5
  deep: brand.accentDark, // #382078
  glow: '#8E6BFF',
  lilac: '#C9B8FF',
  lav: brand.bgA, // #F4F0FC
  lav2: brand.bgB,
  lav3: brand.bgC,
  text: brand.text,
  muted: brand.muted,
  white: '#FFFFFF',
  red: '#FF4D5E',
  green: '#22C483',
  select: 'rgba(80,140,255,0.35)',
};

export const F = {
  sans: brand.font,
  serif: brand.serif,
  mono: '"DM Sans", ui-monospace, monospace',
};

// Zona segura de Instagram Reels (1080x1920): arriba la cabecera, abajo el texto
// de la publicación y a la derecha los botones. Lo importante va adentro de esto.
export const SAFE = {top: 250, bottom: 1480, left: 90, right: 960};

export const FPS = 60;
export const BEAT = 30; // 120 BPM a 60 fps: un pulso cada 30 cuadros

// Curvas de aceleración propias de la campaña.
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo out: entradas
  in: Easing.bezier(0.7, 0, 0.84, 0), // expo in: salidas
  inOut: Easing.bezier(0.87, 0, 0.13, 1), // cortes de cámara
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // rebote corto
  soft: Easing.bezier(0.45, 0, 0.2, 1),
};

// Interpolación con límites y curva por defecto.
export const tw = (f: number, a: number, b: number, from = 0, to = 1, e = ease.out) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// Envolvente de un golpe: sube rápido y cae suave (para presiones, flashes de luz).
export const hit = (f: number, at: number, attack = 3, decay = 14) => {
  const d = f - at;
  if (d < 0) return 0;
  if (d < attack) return d / attack;
  return Math.max(0, 1 - (d - attack) / decay) ** 2;
};

export const jitter = (f: number, seed: string, amp: number) => (random(`${seed}-${f}`) - 0.5) * 2 * amp;
