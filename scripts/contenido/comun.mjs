// Lo que comparten los controles de contenido: lectura, configuración, puntaje y parecido entre textos.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const raiz = fileURLToPath(new URL('../../', import.meta.url));
export const leer = (f) => JSON.parse(readFileSync(raiz + f, 'utf8'));
export const config = leer('estrategia/config.json');
export const cfg = config.reels;

const VACIAS = new Set('para como esta este esto pero cuando donde desde sobre entre tiene hace solo sola todo toda todos cada quien negocio tu'.split(' '));
const palabras = (t) => new Set(
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !VACIAS.has(w)),
);
export const parecido = (a, b) => {
  const [x, y] = [palabras(a), palabras(b)];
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
