import {Easing, interpolate} from 'remotion';

// Curvas de la vidriera v2. «out» para entradas, «in» para salidas, «io» para dibujos y cámaras, «back» para botones.
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  io: Easing.bezier(0.65, 0, 0.35, 1),
  back: Easing.bezier(0.34, 1.4, 0.64, 1),
};

/** Tween en segundos: valor de `from` a `to` entre a y b (clamp a ambos lados). */
export const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** Destello breve en cada corte de plano (0..1). Disimula el corte y le da «golpe». */
export const destelloCorte = (t: number, cortes: number[], dur = 0.18) =>
  cortes.reduce((m, c) => Math.max(m, t >= c ? 1 - tw(t, c, c + dur) : 0), 0);

/** Reloj que avanza por marcas [segundo, 'HH:MM'] interpolando minutos (paso del tiempo en pantalla). */
export const relojEn = (t: number, marcas: [number, string][]) => {
  const m = (s: string) => {
    const [h, mm] = s.split(':').map(Number);
    return h * 60 + mm;
  };
  let i = 0;
  while (i < marcas.length - 1 && t >= marcas[i + 1][0]) i++;
  const [ta, a] = marcas[i];
  const [tb, b] = marcas[Math.min(i + 1, marcas.length - 1)];
  let ma = m(a);
  let mb = m(b);
  if (mb < ma) mb += 24 * 60;
  const k = tb > ta ? Math.min(1, Math.max(0, (t - ta) / (tb - ta))) : 0;
  const v = Math.round(ma + (mb - ma) * k) % (24 * 60);
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};
