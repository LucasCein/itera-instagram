// Completa historial-contenidos.json con lo que se puede leer del repo (campos y estados: estrategia/memoria.md).
//   node scripts/contenido/memoria.mjs
// No inventa: lo que no encuentra queda en null. No pisa lo escrito a mano (locución, recursos, relación…).
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {leer, raiz} from './comun.mjs';

const texto = (f) => (existsSync(raiz + f) ? readFileSync(raiz + f, 'utf8').trim() : null);
const git = (...a) => { try { return execFileSync('git', a, {cwd: raiz, encoding: 'utf8'}).trim() || null; } catch { return null; } };

const archivo = 'historial-contenidos.json';
const h = leer(archivo);
const publicado = texto('published.md') ?? '';
// De qué carpeta de voz sale cada Reel: tabla REELS de musica_reels.py («día»: (pistas, carpeta de voz, 'id@seg …')).
const voces = Object.fromEntries([...(texto('scripts/estudio/musica_reels.py') ?? '').matchAll(/^\s+'(\d{4}-\d\d-\d\d)': \('([^']+)', '([^']+)', '([^']+)'/gm)]
  .map(([, d, pistas, voz, ids]) => [d, {pistas, voz, ids: ids.split(' ').map((x) => x.split('@')[0])}]));

const guionDe = (dia) => {
  const v = voces[dia];
  if (!v) return null;
  const lineas = v.ids.map((id) => {
    const partes = `${v.voz === '.' ? '' : v.voz + '/'}${id}`.split('/').filter((x) => x);
    const [carpeta, linea] = partes.includes('..') ? partes.slice(partes.indexOf('..') + 1) : partes;
    const f = `locucion/${carpeta}.json`;
    return existsSync(raiz + f) ? leer(f).lines.find((l) => l.id === linea)?.text : undefined;
  });
  return lineas.every(Boolean) ? lineas.join(' ') : null;
};

for (const p of h.producciones) {
  const dir = `queue/${p.fecha}`;
  p.id ??= `${p.fecha}-${p.turno}`;
  p.creado ??= p.archivo ? git('log', '--diff-filter=A', '--format=%cs', '-1', '--', p.archivo) : null;
  const sale = publicado.split('\n').some((l) => l === `- ${p.fecha} ${p.turno}` || l.startsWith(`- ${p.fecha} ${p.turno}:`));
  p.publicado = sale ? p.fecha : null;
  p.descripcion ??= texto(`${dir}/${p.turno}.txt`);
  if (p.turno === 'reel') {
    p.locucion ??= guionDe(p.fecha);
    p.portada = existsSync(raiz + `${dir}/portada.jpg`) ? `${dir}/portada.jpg` : null;
    p.recursos ??= voces[p.fecha] ? [`src/estudio/${voces[p.fecha].pistas}`, `locucion/${voces[p.fecha].voz === '.' ? voces[p.fecha].pistas : voces[p.fecha].voz}.json`].filter((f) => existsSync(raiz + f)) : null;
    const c = existsSync(raiz + `${dir}/calidad.json`) ? leer(`${dir}/calidad.json`) : null;
    p.revision = c ? {resultado: c.aprobado === null ? 'pendiente' : c.aprobado ? 'aprobado' : 'rechazado', fecha: c.fecha, nota: c.nota} : null;
  }
  if (p.estado === 'descartado' || p.estado === 'evaluado') continue;
  if (sale) p.estado = 'publicado';
  else if (p.archivo && existsSync(raiz + p.archivo)) p.estado = p.revision?.resultado === 'aprobado' ? 'programado' : 'revision';
  else p.estado ??= 'produccion';
}
writeFileSync(raiz + archivo, JSON.stringify(h, null, 1) + '\n');
const cuenta = h.producciones.reduce((a, p) => ({...a, [p.estado]: (a[p.estado] ?? 0) + 1}), {});
console.log(`${h.producciones.length} piezas · ` + Object.entries(cuenta).map(([e, n]) => `${e} ${n}`).join(' · '));
