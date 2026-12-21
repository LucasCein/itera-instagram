// Historial de contenido: cada producción queda registrada para no repetir conceptos, estilos,
// servicios, públicos ni llamados a la acción, y para proponer el siguiente Reel de la rotación.
import fs from 'node:fs';
import path from 'node:path';
import {RAIZ_IA} from './biblioteca.mjs';
import {ORDEN_ESTILOS, ESTILOS} from './direccion.mjs';

const ARCHIVO = path.join(RAIZ_IA, 'historial.json');

export const SERVICIOS = [
  'página web institucional', 'tienda online', 'sistema de gestión a medida', 'automatización de tareas',
  'bot de WhatsApp para atención', 'turnos y reservas online', 'integraciones entre sistemas (stock, ventas, facturación)',
  'tableros e informes automáticos', 'catálogo mayorista con pedidos online', 'portal para clientes',
];
export const PUBLICOS = [
  'comercio de barrio', 'tienda de ropa', 'consultorio o centro de salud', 'estudio contable o jurídico',
  'mayorista o distribuidora', 'gastronomía', 'gimnasio o centro deportivo', 'emprendedor que vende por Instagram',
  'pyme industrial', 'inmobiliaria', 'profesional independiente', 'escuela o instituto',
];
export const CTAS = [
  'Escribinos por DM', 'Contanos qué tarea querés sacarte de encima', 'Pedí tu diagnóstico gratis por DM',
  'Mandanos un mensaje y te mostramos cómo quedaría', 'Escribinos «QUIERO» por DM', 'Agendá una charla de 15 minutos',
];

export function leerHistorial() {
  if (!fs.existsSync(ARCHIVO)) return {producciones: [], conceptosUsados: []};
  return JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
}

export function registrar(prod) {
  const h = leerHistorial();
  const requeridos = ['fecha', 'titulo', 'estilo', 'concepto', 'servicio', 'publico', 'cta'];
  for (const k of requeridos) if (!prod[k]) throw new Error(`Falta "${k}" en la producción`);
  if (!ESTILOS[prod.estilo]) throw new Error(`Estilo desconocido: ${prod.estilo}`);
  h.producciones.unshift(prod);
  fs.writeFileSync(ARCHIVO, JSON.stringify(h, null, 2) + '\n');
  return h;
}

// El que hace más tiempo que no se usa (o nunca).
function menosReciente(lista, usados) {
  let mejor = null, edad = -1;
  for (const x of lista) {
    const i = usados.findIndex((u) => u && u.toLowerCase() === x.toLowerCase());
    const e = i === -1 ? Infinity : i;
    if (e > edad) { edad = e; mejor = x; }
  }
  return mejor;
}

/** Propone el próximo Reel: estilo de la rotación y servicio/público/CTA menos usados. */
export function proximo() {
  const h = leerHistorial();
  const p = h.producciones;
  // Rotación: el estilo que hace más tiempo que no sale (a igualdad, el orden de ORDEN_ESTILOS).
  const estilo = menosReciente(ORDEN_ESTILOS, p.map((x) => x.estilo));
  return {
    estilo, estiloTitulo: ESTILOS[estilo].titulo, referencias: ESTILOS[estilo].referencias, principios: ESTILOS[estilo].principios,
    servicio: menosReciente(SERVICIOS, p.map((x) => x.servicio)),
    publico: menosReciente(PUBLICOS, p.map((x) => x.publico)),
    cta: menosReciente(CTAS, p.map((x) => x.cta)),
    noRepetir: [...p.map((x) => `${x.titulo}: ${x.concepto}`), ...h.conceptosUsados],
  };
}
