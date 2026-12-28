// Ayuda a elegir el lenguaje audiovisual de un Reel (estrategia/lenguajes.md). Informa; no elige.
//   node scripts/contenido/lenguajes.mjs [DIA]   lo que lo rodea, la cuenta de 30 días contra la referencia y qué dio cada lenguaje
import {existsSync, readFileSync} from 'node:fs';
import {cfg, leer} from './comun.mjs';

const dia = process.argv[2] ?? new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
const reels = [...leer('historial-contenidos.json').producciones.filter((p) => p.turno === 'reel' && p.estado !== 'descartado'), ...leer('planificacion.json').plan]
  .sort((a, b) => a.fecha.localeCompare(b.fecha));
const lejos = (p) => Math.round((Date.parse(p.fecha) - Date.parse(dia)) / 864e5);

console.log(`Alrededor del ${dia}: que no se confunda con ninguno de estos.`);
for (const p of reels.filter((q) => Math.abs(lejos(q)) <= 7)) {
  console.log(`${p.fecha === dia ? '→' : ' '} ${p.fecha} ${(p.lenguaje ?? 'sin dato').padEnd(20)} ${p.titulo}${p.secundarios?.length ? ` (+ ${p.secundarios.join(', ')})` : ''}\n      ${p.direccionArtistica}`);
}

const mes = reels.filter((p) => p.lenguaje && Math.abs(lejos(p)) <= 15);
console.log(`\nEntre 15 días antes y 15 después (${mes.length} Reels). La referencia no es una cuota.`);
for (const [k, ref] of Object.entries(cfg.lenguajes)) {
  const n = mes.filter((p) => p.lenguaje === k).length;
  console.log(`  ${k.padEnd(20)} ${String(Math.round(100 * n / (mes.length || 1))).padStart(3)} %${ref ? `  referencia ${ref} %` : ''}`);
}

const resumen = '/mnt/project-files/metricas/resumen.md';
const tabla = existsSync(resumen) && readFileSync(resumen, 'utf8').split('## ').find((t) => t.startsWith('Por lenguaje'));
console.log(tabla ? `\n${tabla.trim()}` : '\nTodavía no hay Reels con lenguaje y siete días de métricas (node scripts/metricas-leer.mjs).');
