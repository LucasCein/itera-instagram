// Banco de ideas (ideas-reserva.json) ordenado por puntaje. Cómo se puntúa: estrategia/ideas.md
//   node scripts/contenido/ideas.mjs                      todas, de la mejor a la peor, con lo que se descuenta hoy
//   node scripts/contenido/ideas.mjs --pilar educacion    solo las de un pilar
//   node scripts/contenido/ideas.mjs --agregar x.json     suma una idea o una lista (con «puntaje»)
import {readFileSync, writeFileSync} from 'node:fs';
import {cfg, leer, parecido, puntos, raiz} from './comun.mjs';

const archivo = 'ideas-reserva.json';
const banco = leer(archivo);
const [, , opcion, valor] = process.argv;

if (opcion === '--agregar') {
  const nuevas = [JSON.parse(readFileSync(valor, 'utf8'))].flat();
  for (const n of nuevas) {
    for (const c of ['titulo', 'pilar', 'formato', 'concepto', 'gancho', 'puntaje']) if (!n[c]) throw new Error(`«${n.titulo}»: falta «${c}»`);
    puntos(n); // valida los seis criterios
    const doble = banco.ideas.find((i) => i.titulo === n.titulo || parecido(i.concepto, n.concepto) >= 0.6);
    if (doble) throw new Error(`«${n.titulo}» ya está en el banco o se parece demasiado a «${doble.titulo}»`);
    banco.ideas.push(n);
  }
  writeFileSync(raiz + archivo, JSON.stringify(banco, null, 1) + '\n');
  console.log(`${nuevas.length} sumadas; el banco tiene ${banco.ideas.length}.`);
  process.exit(0);
}

const recientes = [...leer('historial-contenidos.json').producciones.filter((p) => p.estado !== 'descartado'), ...leer('planificacion.json').plan].slice(-60);
const filas = banco.ideas.filter((i) => opcion !== '--pilar' || i.pilar === valor).map((i) => {
  // Descuento de hasta 25 puntos por parecerse a algo ya hecho o planificado.
  const [peor, cual] = recientes.reduce((m, r) => {
    const s = Math.max(parecido(i.gancho ?? '', r.gancho), parecido(i.concepto, r.concepto));
    return s > m[0] ? [s, r.titulo] : m;
  }, [0, '']);
  const resta = peor >= 0.35 ? Math.round(peor * 25) : 0;
  return {...i, base: puntos(i), resta, cual, total: puntos(i) - resta};
}).sort((a, b) => b.total - a.total);
for (const f of filas) {
  console.log(`${String(f.total).padStart(3)} ${f.total >= cfg.puntajeMinimo ? '✔' : '·'} ${f.titulo} [${f.pilar}${f.serie ? ` · ${f.serie}` : ''}]${f.resta ? ` (−${f.resta}: se parece a «${f.cual}»)` : ''}`);
}
console.log(`${filas.filter((f) => f.total >= cfg.puntajeMinimo).length} de ${filas.length} llegan a ${cfg.puntajeMinimo}.`);
