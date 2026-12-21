// Descarga de recursos → proyecto: toma las imágenes bajadas de Gemini, las guarda como originales,
// las evalúa, las procesa (formato o capa recortada) y las deja en la carpeta de destino del video.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {leer, guardar, ORIGINALES, RAIZ_REPO, hashArchivo} from './biblioteca.mjs';
import {ajustarFormato, recortarCapa, hojaContacto} from './procesar.mjs';
import {evaluarOriginal, evaluarCapa} from './evaluar.mjs';

/**
 * @param {string} idPedido
 * @param {string[]} archivos en el mismo orden que las tarjetas pendientes de la hoja
 * @param {Record<string,string>} asignar nombre → archivo (pisa el orden)
 */
export async function ingresar(idPedido, archivos, asignar = {}) {
  const b = leer();
  const pedido = b.pedidos[idPedido];
  if (!pedido) throw new Error(`No existe el pedido ${idPedido}`);
  const pendientes = pedido.items.map((k) => b.recursos[k]).filter((r) => r.estado === 'pendiente');
  const pares = [];
  const asignados = new Set(Object.values(asignar));
  const libres = archivos.filter((a) => !asignados.has(a));
  for (const r of pendientes) {
    const a = asignar[r.nombre] ?? libres.shift();
    if (a) pares.push([r, a]);
  }
  const informe = [];
  const revisar = [];
  for (const [r, archivo] of pares) {
    const meta = await sharp(archivo).metadata().catch(() => null);
    if (!meta) { informe.push({nombre: r.nombre, ok: false, errores: [`${archivo} no es una imagen`]}); continue; }
    const dirOrig = path.join(ORIGINALES, r.produccion);
    fs.mkdirSync(dirOrig, {recursive: true});
    const original = path.join(dirOrig, `${r.nombre}-v${r.version}.${meta.format === 'jpeg' ? 'jpg' : meta.format}`);
    fs.copyFileSync(archivo, original);
    const ev = await evaluarOriginal(original, r);
    const dirDest = path.resolve(RAIZ_REPO, r.destino);
    fs.mkdirSync(dirDest, {recursive: true});
    let salida;
    let evCapa = null;
    if (ev.ok) {
      if (r.capa) {
        salida = path.join(dirDest, `${r.nombre}.png`);
        await (await recortarCapa(original, r.capa)).toFile(salida);
        evCapa = await evaluarCapa(salida);
      } else {
        salida = path.join(dirDest, `${r.nombre}.jpg`);
        await (await ajustarFormato(original, r.formato)).jpeg({quality: 92, mozjpeg: true}).toFile(salida);
      }
      revisar.push(salida);
    }
    const ok = ev.ok && (!evCapa || evCapa.ok);
    Object.assign(r, {
      estado: ok ? 'revisar' : 'rechazado',
      original, origenHash: hashArchivo(original),
      archivo: salida ? path.relative(RAIZ_REPO, salida) : null,
      evaluacion: {...ev, capa: evCapa}, ingresado: new Date().toISOString(),
    });
    informe.push({nombre: r.nombre, ok, archivo: r.archivo, errores: [...ev.errores, ...(evCapa?.errores ?? [])],
      avisos: [...ev.avisos, ...(evCapa?.avisos ?? [])]});
  }
  guardar(b);
  let contacto = null;
  if (revisar.length) {
    contacto = path.join(ORIGINALES, `${idPedido}-contacto.jpg`);
    await hojaContacto(revisar, contacto);
  }
  return {informe, contacto, sinArchivo: pendientes.filter((r) => !pares.find(([x]) => x === r)).map((r) => r.nombre)};
}

/** Después de mirar la hoja de contacto: aprobar (listo) o rechazar recursos. */
export function marcar(claves, estado) {
  const b = leer();
  for (const k of claves) {
    if (!b.recursos[k]) throw new Error(`No existe ${k}`);
    b.recursos[k].estado = estado;
  }
  guardar(b);
}
