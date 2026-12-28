// Lo que comparten los controles de contenido: lectura, configuración, puntaje y parecido entre textos.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const raiz = fileURLToPath(new URL('../../', import.meta.url));
export const leer = (f) => JSON.parse(readFileSync(raiz + f, 'utf8'));
export const config = leer('estrategia/config.json');
export const cfg = config.reels;

const VACIAS = new Set('para como esta este esto pero cuando donde desde sobre entre tiene hace solo sola todo toda todos cada quien negocio tu'.split(' '));
const palabras = (t) => new Set(
  (t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !VACIAS.has(w)),
);
// Con `raices` compara el comienzo de cada palabra: «contesta» y «contestar» son la misma idea.
export const parecido = (a, b, raices = false) => {
  const [x, y] = [a, b].map((t) => (raices ? new Set([...palabras(t)].map((w) => w.slice(0, 6))) : palabras(t)));
  if (!x.size || !y.size) return 0;
  const comunes = [...x].filter((w) => y.has(w)).length;
  // Piso de 5: dos palabras en común en una frase muy corta no son una repetición.
  return comunes / Math.max(5, Math.min(x.size, y.size));
};

// Suma los seis criterios de estrategia/ideas.md y revisa que ninguno se pase de su máximo.
export const puntos = (p) => Object.entries(cfg.puntaje).reduce((t, [c, max]) => {
  const v = p.puntaje?.[c];
  if (!(v >= 0 && v <= max)) throw new Error(`«${p.titulo}»: puntaje de «${c}» fuera de 0 a ${max} (${v})`);
  return t + v;
}, 0);
// Lo comercial no se descarta por ser menos viral: cada categoría puede tener un piso algo menor (config.json).
export const pisoDe = (p) => cfg.puntajeMinimo - (cfg.ajustePorCategoria[p.categoria] ?? 0);

// Memoria editorial (config.memoria): en qué se repite una idea con lo hecho en los últimos 60 días. Devuelve [{grave, texto}].
export const mem = config.memoria;
const DIA = 864e5;
const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / DIA);
export const repeticiones = (p, previas) => {
  const r = [];
  const cerca = previas.filter((q) => dias(p.fecha, q.fecha) <= mem.dias);
  const de = (q) => `«${q.titulo}» (${q.fecha})`;
  if (p.problema !== 'ninguno') {
    const mismos = cerca.filter((q) => q.problema === p.problema);
    const ultimo = mismos.at(-1);
    // Cambiar el rubro o el personaje no alcanza: si el problema es el mismo, «distinto» explica qué idea nueva aporta.
    if (ultimo && dias(p.fecha, ultimo.fecha) < mem.mismoProblema.separacion) r.push({grave: true, texto: `mismo problema (${p.problema}) que ${de(ultimo)} hace ${dias(p.fecha, ultimo.fecha)} días`});
    else if (ultimo && !p.distinto) r.push({grave: true, texto: `mismo problema (${p.problema}) que ${de(ultimo)}: falta «distinto» con la idea nueva que aporta`});
    if (mismos.length >= mem.mismoProblema.maximo) r.push({grave: true, texto: `el problema «${p.problema}» ya salió ${mismos.length} veces en ${mem.dias} días`});
    if (mem.gastados.includes(p.problema) && cerca.some((q) => q.problema === p.problema && dias(p.fecha, q.fecha) < 30)) r.push({grave: true, texto: `mensaje gastado (${p.problema}): una vez por mes como mucho`});
  }
  for (const q of cerca) {
    const s = Math.max(parecido(p.concepto, q.concepto, true), parecido(p.mensaje, q.mensaje, true));
    if (s >= mem.parecido) r.push({grave: s >= 0.6, texto: `idea parecida (${Math.round(s * 100)} %) a ${de(q)}`});
  }
  return r;
};
