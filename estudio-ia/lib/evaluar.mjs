// Evaluación visual automática: controles técnicos que detectan recursos que no sirven antes de animar.
// No reemplaza la mirada: después de esto Claude revisa la hoja de contacto a ojo (composición, estilo,
// texto o logos inventados, manos/rostros raros).
import sharp from 'sharp';
import {FORMATOS} from './direccion.mjs';

async function nitidez(entrada) {
  // Varianza del laplaciano sobre una versión de 512 px: baja = imagen borrosa.
  const {data, info} = await sharp(entrada).greyscale().resize({width: 512, height: 512, fit: 'inside'}).raw().toBuffer({resolveWithObject: true});
  const w = info.width, h = info.height;
  let s = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const l = 4 * data[i] - data[i - 1] - data[i + 1] - data[i - w] - data[i + w];
    s += l; s2 += l * l; n++;
  }
  return s2 / n - (s / n) ** 2;
}

/** Revisa la imagen descargada de Gemini (antes de procesar). */
export async function evaluarOriginal(entrada, rec) {
  const avisos = [];
  const errores = [];
  const m = await sharp(entrada).metadata();
  const st = await sharp(entrada).stats();
  const lado = Math.min(m.width, m.height);
  if (lado < 700) errores.push(`resolución muy baja (${m.width}×${m.height})`);
  else if (lado < 1000) avisos.push(`resolución justa (${m.width}×${m.height}); se va a escalar`);
  const f = FORMATOS[rec.formato];
  if (f && !rec.capa) {
    const pedida = f.w / f.h, real = m.width / m.height;
    const dif = Math.abs(Math.log(real / pedida));
    if (dif > 0.35) errores.push(`proporción ${m.width}×${m.height} muy distinta de ${rec.formato}: se perdería mucho al recortar`);
    else if (dif > 0.05) avisos.push(`proporción ${(real).toFixed(2)} en vez de ${pedida.toFixed(2)}: se recorta por atención visual`);
  }
  const desvio = st.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
  if (desvio < 6) errores.push('imagen casi lisa (¿falló la generación?)');
  const nit = await nitidez(entrada);
  if (nit < 15) avisos.push(`poca nitidez (${nit.toFixed(0)})`);
  if (rec.capa) {
    // El borde debería ser casi todo croma.
    const {data, info} = await sharp(entrada).resize({width: 256, height: 256, fit: 'fill'}).removeAlpha().raw().toBuffer({resolveWithObject: true});
    let croma = 0, total = 0;
    for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
      if (x > 3 && y > 3 && x < info.width - 4 && y < info.height - 4) continue;
      const o = (y * info.width + x) * 3;
      const [r, g, b] = [data[o], data[o + 1], data[o + 2]];
      const d = rec.capa === 'verde' ? g - Math.max(r, b) : Math.min(r, b) - g;
      if (d > 40) croma++;
      total++;
    }
    const p = croma / total;
    if (p < 0.6) errores.push(`el fondo no es croma limpio (${Math.round(p * 100)} % del borde): no se puede recortar bien`);
    else if (p < 0.9) avisos.push(`el objeto toca el borde o el fondo tiene manchas (${Math.round(p * 100)} % croma en el borde)`);
  }
  return {ok: errores.length === 0, errores, avisos, ancho: m.width, alto: m.height, nitidez: Math.round(nit)};
}

/** Revisa la capa ya recortada: que haya quedado un objeto razonable. */
export async function evaluarCapa(entrada) {
  const {data, info} = await sharp(entrada).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  let opaco = 0, semi = 0;
  for (let i = 3; i < data.length; i += 4) { if (data[i] > 240) opaco++; else if (data[i] > 15) semi++; }
  const px = info.width * info.height;
  const avisos = [];
  const errores = [];
  if (opaco / px < 0.05) errores.push('el recorte se comió casi todo el objeto');
  if (semi / px > 0.15) avisos.push('muchos bordes semitransparentes (revisar a ojo)');
  return {ok: errores.length === 0, errores, avisos, ancho: info.width, alto: info.height};
}
