// Banco de ideas (ideas-reserva.json) ordenado por puntaje. Cómo se puntúa: estrategia/ideas.md
//   node scripts/contenido/ideas.mjs                      todas, de la mejor a la peor, con lo que se descuenta hoy
//   node scripts/contenido/ideas.mjs --categoria venta    solo las de una categoría
//   node scripts/contenido/ideas.mjs --agregar x.json     suma una idea o una lista (con «puntaje»)
import {readFileSync, writeFileSync} from 'node:fs';
import {leer, mem, parecido, pisoDe, puntos, raiz, repeticiones} from './comun.mjs';

const archivo = 'ideas-reserva.json';
const banco = leer(archivo);
const [, , opcion, valor] = process.argv;

if (opcion === '--agregar') {
  const nuevas = [JSON.parse(readFileSync(valor, 'utf8'))].flat();
  for (const n of nuevas) {
    for (const c of ['titulo', 'categoria', 'objetivo', 'rubro', 'problema', 'beneficio', 'emocion', 'formato', 'concepto', 'gancho', 'mensaje', 'puntaje']) if (!n[c]) throw new Error(`«${n.titulo}»: falta «${c}»`);
    puntos(n); // valida los seis criterios
    for (const [c, l] of [['problema', mem.problemas], ['rubro', mem.rubros], ['emocion', mem.emociones]]) if (!l.includes(n[c])) throw new Error(`«${n.titulo}»: «${c}» fuera de la lista de config.json`);
    const doble = banco.ideas.find((i) => i.titulo === n.titulo || parecido(i.concepto, n.concepto) >= 0.6);
    if (doble) throw new Error(`«${n.titulo}» ya está en el banco o se parece demasiado a «${doble.titulo}»`);
    banco.ideas.push(n);
  }
  writeFileSync(raiz + archivo, JSON.stringify(banco, null, 1) + '\n');
  console.log(`${nuevas.length} sumadas; el banco tiene ${banco.ideas.length}.`);
  process.exit(0);
}

const recientes = [...leer('historial-contenidos.json').producciones.filter((p) => p.estado !== 'descartado'), ...leer('planificacion.json').plan].slice(-60);
const filas = banco.ideas.filter((i) => opcion !== '--categoria' || i.categoria === valor).map((i) => {
  // Descuento de hasta 25 puntos por parecerse a algo ya hecho o planificado.
  const [peor, cual] = recientes.reduce((m, r) => {
    const s = Math.max(parecido(i.gancho ?? '', r.gancho), parecido(i.concepto, r.concepto));
    return s > m[0] ? [s, r.titulo] : m;
  }, [0, '']);
  const resta = peor >= 0.35 ? Math.round(peor * 25) : 0;
  // El problema ya tratado en los últimos 60 días se muestra al lado: decide la persona (o Claude) que elige.
  const hoy = new Date().toISOString().slice(0, 10);
  const nota = i.problema ? repeticiones({...i, fecha: hoy, mensaje: i.mensaje ?? ''}, recientes.filter((r) => r.turno === 'reel' && r.fecha <= hoy)).map((x) => x.texto).join('; ') : 'sin clasificar';
  return {...i, resta, cual, nota, total: puntos(i) - resta};
}).sort((a, b) => b.total - a.total);
for (const f of filas) {
  console.log(`${String(f.total).padStart(3)} ${f.total >= pisoDe(f) ? '✔' : '·'} ${f.titulo} [${f.categoria}${f.serie ? ` · ${f.serie}` : ''}]${f.resta ? ` (−${f.resta}: se parece a «${f.cual}»)` : ''}${f.nota ? ` · ${f.nota}` : ''}`);
}
console.log(`${filas.filter((f) => f.total >= pisoDe(f)).length} de ${filas.length} llegan al mínimo.`);
