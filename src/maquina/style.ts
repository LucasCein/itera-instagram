import {Easing, interpolate} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
import {brand} from '../brand';

// Dirección de arte "La máquina": ilustración plana de taller casero, papel y objetos cotidianos.
// Paleta cálida (crema, terracota, mostaza, verde petróleo) y el violeta de Ítera SOLO para el pedido.
loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});

export const P = {
  wall: '#F1E6D3',
  wall2: '#E8DAC2',
  ink: '#1E2230',
  ink2: '#3A3F52',
  cream: '#FFF8EC',
  paper: '#FFFDF7',
  tape: '#EBD9AE',
  terracotta: '#D9653B',
  terracotta2: '#B84E2B',
  mustard: '#E9B44C',
  mustard2: '#C8922E',
  teal: '#2F6F73',
  teal2: '#235457',
  sage: '#8FAE8B',
  wood: '#C98F5A',
  wood2: '#A8703F',
  pink: '#E99A8E',
  violet: brand.accent,
  violetDark: brand.accentDark,
  violetLight: '#9C7BF0',
  night: '#4F5FB0',
  sky1: '#FFD9A8',
  sky2: '#F7A58A',
  sky3: '#B9A4F2',
};

export const FONT = {
  sans: brand.font,
  serif: brand.serif,
  marker: '"Permanent Marker", "Comic Sans MS", cursive',
};

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  cam: Easing.bezier(0.76, 0, 0.24, 1),
  dive: Easing.bezier(0.55, 0, 0.35, 1), // zambullida por la ventana
  back: Easing.bezier(0.34, 1.7, 0.64, 1),
  gravity: Easing.bezier(0.55, 0, 1, 0.45), // caída libre (aceleración)
};

export const tw = (f: number, a: number, b: number, from = 0, to = 1, e = ease.out) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// Resorte amortiguado: 0 → 1 con un pequeño rebote (para golpes y "aterrizajes").
export const spring01 = (t: number, freq = 2.2, damp = 6) => {
  if (t <= 0) return 0;
  return 1 - Math.exp(-damp * t) * Math.cos(freq * Math.PI * 2 * t);
};

// Golpe: sube rápido y se apaga.
export const pulse = (t: number, attack = 0.03, decay = 0.35) => {
  if (t < 0) return 0;
  if (t < attack) return t / attack;
  return Math.max(0, 1 - (t - attack) / decay) ** 2;
};
