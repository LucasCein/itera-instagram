// Procesado de imágenes: ajuste al formato pedido y recorte de capas sueltas (quita el fondo croma).
import sharp from 'sharp';
import {FORMATOS} from './direccion.mjs';

/** Escala y recorta al formato (cover), eligiendo el encuadre por atención visual. */
export async function ajustarFormato(entrada, formato) {
  const f = FORMATOS[formato];
  return sharp(entrada).rotate().resize({width: f.w, height: f.h, fit: 'cover', position: sharp.strategy.attention,
    kernel: 'lanczos3'}).removeAlpha();
}

/**
 * Quita un fondo croma (verde o magenta) y devuelve un PNG con transparencia, recortado al objeto con margen.
 * Incluye "despill": saca el reflejo verde/magenta de los bordes.
 */
export async function recortarCapa(entrada, fondo = 'verde', {margen = 0.04, umbralBajo = 18, umbralAlto = 70} = {}) {
  const {data, info} = await sharp(entrada).rotate().ensureAlpha().raw().toBuffer({resolveWithObject: true});
  const px = info.width * info.height;
  for (let i = 0; i < px; i++) {
    const o = i * 4;
    let r = data[o], g = data[o + 1], b = data[o + 2];
    // d = cuánto "domina" el color de croma sobre los otros canales
    const d = fondo === 'verde' ? g - Math.max(r, b) : Math.min(r, b) - g;
    let a = 1;
    if (d >= umbralAlto) a = 0;
    else if (d > umbralBajo) a = 1 - (d - umbralBajo) / (umbralAlto - umbralBajo);
    if (d > 0) {
      if (fondo === 'verde') g -= d; // g pasa a ser max(r, b)
      else { r -= d; b -= d; } // r y b bajan hasta que el más chico iguala a g
    }
    data[o] = r; data[o + 1] = g; data[o + 2] = b;
    data[o + 3] = Math.round(data[o + 3] * a);
  }
  // Limpieza de bordes: un desenfoque leve del alfa evita el serrucho.
  const img = sharp(data, {raw: {width: info.width, height: info.height, channels: 4}});
  const recortada = await img.png().toBuffer().then((buf) => sharp(buf).trim({threshold: 1}).toBuffer({resolveWithObject: true}));
  const m = Math.round(Math.max(recortada.info.width, recortada.info.height) * margen);
  return sharp(recortada.data).extend({top: m, bottom: m, left: m, right: m, background: {r: 0, g: 0, b: 0, alpha: 0}}).png();
}

/** Hoja de contacto para revisar varias imágenes juntas (las transparentes sobre damero). */
export async function hojaContacto(archivos, salida, {ancho = 360} = {}) {
  const celdas = [];
  for (const a of archivos) {
    const m = await sharp(a).metadata();
    const h = Math.round((m.height / m.width) * ancho);
    const damero = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${h}"><defs><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#ddd"/><rect width="12" height="12" fill="#fff"/><rect x="12" y="12" width="12" height="12" fill="#fff"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`);
    const capa = await sharp(a).resize({width: ancho, height: h}).png().toBuffer();
    celdas.push({buf: await sharp(damero).composite([{input: capa}]).png().toBuffer(), w: ancho, h});
  }
  const pad = 16;
  const W = celdas.length * (ancho + pad) + pad;
  const H = Math.max(...celdas.map((c) => c.h)) + pad * 2;
  let x = pad;
  const comps = celdas.map((c) => { const r = {input: c.buf, left: x, top: pad}; x += ancho + pad; return r; });
  await sharp({create: {width: W, height: H, channels: 3, background: '#F4F0FC'}}).composite(comps).jpeg({quality: 88}).toFile(salida);
  return salida;
}
