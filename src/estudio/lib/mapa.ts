const tramo = (t: number, mapa: number[][]) => {
  let i = 0;
  while (i < mapa.length - 2 && t >= mapa[i + 1][0]) i++;
  const [a, x] = mapa[i], [b, y] = mapa[i + 1];
  return {x, y, v: Math.abs(y - x) / (b - a), r: x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a)))};
};
/** Lleva el segundo del video al segundo del render de Blender: permite estirar, frenar o rebobinar una toma sin volver a renderizarla.
 *  mapa: pares [segundo del video, segundo del render], en orden. */
export const enRender = (t: number, mapa: number[][]) => tramo(t, mapa).r;
/** Cuadro del render y cuánto se funde con el siguiente, sin cruzar nunca el corte de toma. */
export const cuadro = (t: number, mapa: number[][], fps = 24): [number, number] => {
  const {x, y, r, v: vel} = tramo(t, mapa), ini = Math.ceil(Math.min(x, y) * fps - 1e-6), fin = Math.max(ini, Math.ceil(Math.max(x, y) * fps - 1e-6) - 1);
  const v = Math.min(fin, Math.max(ini, r * fps)), f = Math.floor(v);
  if (vel > 0.84) return [Math.min(fin, Math.round(v)), 0];   // casi a velocidad real: el cuadro más cercano, sin fundido
  return [f, f < fin ? v - f : 0];
};
