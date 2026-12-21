// Pedidos de imágenes: agrupan los recursos de una producción, con su prompt final para Nano Banana.
// Antes de pedir algo se revisa la biblioteca: lo que ya existe y sirve, se reutiliza.
import fs from 'node:fs';
import path from 'node:path';
import {armarPrompt, FORMATOS, ESTILOS} from './direccion.mjs';
import {leer, guardar, huella, buscarReutilizable, slug, RAIZ_REPO} from './biblioteca.mjs';

const hoy = () => new Date().toLocaleDateString('sv-SE', {timeZone: 'America/Argentina/Buenos_Aires'});

function validar(r) {
  if (!r.nombre) throw new Error('Falta el nombre del recurso');
  if (!r.descripcion && !r.prompt) throw new Error(`"${r.nombre}": falta descripcion o prompt`);
  if (r.formato && !FORMATOS[r.formato]) throw new Error(`"${r.nombre}": formato ${r.formato} no soportado (${Object.keys(FORMATOS).join(', ')})`);
  if (r.estilo && !ESTILOS[r.estilo]) throw new Error(`"${r.nombre}": estilo ${r.estilo} no existe (${Object.keys(ESTILOS).join(', ')})`);
  for (const ref of r.refs ?? []) {
    if (!fs.existsSync(path.resolve(RAIZ_REPO, ref))) throw new Error(`"${r.nombre}": no encuentro la referencia ${ref}`);
  }
}

/**
 * Crea (o amplía) un pedido. lote = {produccion, estilo?, destino?, recursos:[{nombre, descripcion|prompt,
 * refs?, formato?, capa?, destino?, etiquetas?, extra?}]}
 * Devuelve {pedido, nuevos, reutilizados}.
 */
export function crearPedido(lote, {forzar = false} = {}) {
  const b = leer();
  const produccion = slug(lote.produccion ?? 'suelto');
  const id = lote.id ?? `${hoy()}-${produccion}`;
  const pedido = b.pedidos[id] ?? {id, produccion, creado: new Date().toISOString(), items: []};
  const nuevos = [];
  const reutilizados = [];
  for (const r0 of lote.recursos) {
    const r = {formato: '9:16', ...r0, estilo: r0.estilo ?? lote.estilo, destino: r0.destino ?? lote.destino ?? `public/ia/${produccion}`};
    r.nombre = slug(r.nombre);
    validar(r);
    const prompt = r.prompt ?? armarPrompt({descripcion: r.descripcion, estilo: r.estilo, formato: r.formato,
      capa: r.capa, extra: r.extra, conReferencias: (r.refs ?? []).length > 0});
    const firma = huella({prompt, refs: r.refs, formato: r.formato, capa: r.capa});
    const previo = !forzar && buscarReutilizable(b, firma);
    if (previo) {
      reutilizados.push(previo);
      continue;
    }
    const clave = `${produccion}/${r.nombre}`;
    const anterior = b.recursos[clave];
    const rec = {
      clave, nombre: r.nombre, produccion, descripcion: r.descripcion ?? null, prompt, refs: r.refs ?? [],
      formato: r.formato, capa: r.capa ?? null, estilo: r.estilo ?? null, destino: r.destino,
      etiquetas: r.etiquetas ?? [], huella: firma, estado: 'pendiente', pedido: id,
      version: (anterior?.version ?? 0) + (anterior?.estado === 'listo' ? 1 : 0) || 1,
      historial: anterior?.historial ?? [],
      correccion: r.correccion ?? null,
    };
    if (anterior?.archivo) rec.historial.push({version: anterior.version, archivo: anterior.archivo, original: anterior.original});
    b.recursos[clave] = rec;
    pedido.items = pedido.items.filter((x) => x !== clave).concat(clave);
    nuevos.push(rec);
  }
  b.pedidos[id] = pedido;
  guardar(b);
  return {pedido, nuevos, reutilizados};
}

/** Pide una nueva versión de un recurso, con una instrucción de corrección. */
export function pedirCorreccion(clave, instruccion) {
  const b = leer();
  const r = b.recursos[clave];
  if (!r) throw new Error(`No existe el recurso ${clave}`);
  const refs = [...r.refs];
  if (r.original && fs.existsSync(r.original)) refs.unshift(r.original);
  return crearPedido({
    produccion: r.produccion, id: `${hoy()}-${r.produccion}-correcciones`,
    recursos: [{
      nombre: r.nombre, formato: r.formato, capa: r.capa, destino: r.destino, etiquetas: r.etiquetas, refs,
      correccion: instruccion,
      prompt: `Tomá la imagen adjunta (primera referencia) y generá una nueva versión con este cambio: ${instruccion}. `
        + `Mantené todo lo demás igual: encuadre, estilo, luz y colores. ${r.capa ? 'Conservá el fondo croma plano.' : ''} `
        + 'Sin texto, sin logotipos, sin marcas de agua.',
    }],
  }, {forzar: true});
}
