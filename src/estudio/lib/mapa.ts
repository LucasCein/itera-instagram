/** Lleva el segundo del video al segundo del render de Blender: permite estirar, frenar o rebobinar una toma sin volver a renderizarla.
 *  mapa: pares [segundo del video, segundo del render], en orden. */
export const enRender = (t: number, mapa: number[][]) => {
  let i = 0;
  while (i < mapa.length - 2 && t >= mapa[i + 1][0]) i++;
  const [a, x] = mapa[i], [b, y] = mapa[i + 1];
  return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a)));
};
