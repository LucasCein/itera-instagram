// Lo que comparten la publicación diaria y los controles de publicaciones e historias.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {leer, raiz} from './comun.mjs';

export const TURNOS = ['manana', 'mediodia', 'tarde', 'noche'];
const turnoDe = (cuando) => {
  const h = parseInt(cuando, 10);
  return h < 11 ? 'manana' : h < 17 ? 'mediodia' : 'noche';
};
const archivos = (dia, patron) => {
  const d = `${raiz}queue/${dia}`;
  return existsSync(d) ? readdirSync(d).filter((f) => patron.test(f)).sort((a, b) => parseInt(a.match(/\d+/)?.[0] ?? 0, 10) - parseInt(b.match(/\d+/)?.[0] ?? 0, 10)) : [];
};
export const huella = (dia, f) => createHash('sha256').update(readFileSync(`${raiz}queue/${dia}/${f}`)).digest('hex').slice(0, 16);

/** Láminas del carrusel del día, en orden. */
export const laminas = (dia) => archivos(dia, /^carrusel-\d+\.jpg$/);
/** Historias que salen solas, con su turno según historias/DIA.json. Sin ese archivo: la primera al mediodía y la segunda a la noche. */
export const historias = (dia) => {
  const datos = existsSync(`${raiz}historias/${dia}.json`) ? leer(`historias/${dia}.json`) : {};
  return archivos(dia, /^historia\d+\.(jpg|mp4)$/).map((f, i) => {
    const n = f.match(/\d+/)[0];
    const h = datos[`h${n}`];
    return {nombre: `historia${n}`, archivo: f, turno: h?.cuando ? turnoDe(h.cuando) : i ? 'noche' : 'mediodia', ...h};
  });
};
/** Revisión (scripts/contenido/revisar-feed.mjs DIA --aprobar): cada imagen queda aprobada con su huella; si cambia, hay que mirarla de nuevo. */
export const aprobada = (dia, ...lista) => {
  const f = `${raiz}queue/${dia}/revision-feed.json`;
  const r = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).aprobadas ?? {} : {};
  const etiquetas = lista.includes('post.txt') && existsSync(`${raiz}queue/${dia}/etiquetas.json`) ? ['etiquetas.json'] : []; // a quién se etiqueta también se revisa
  return [...lista, ...etiquetas].every((x) => existsSync(`${raiz}queue/${dia}/${x}`) && r[x] === huella(dia, x));
};
