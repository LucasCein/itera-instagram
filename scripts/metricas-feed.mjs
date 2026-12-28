// Resumen de publicaciones e historias a partir de las métricas ya abiertas (primero: node scripts/metricas-leer.mjs).
//   node scripts/metricas-feed.mjs [carpeta=/mnt/project-files/metricas]   escribe resumen-feed.md. Nunca dentro del repo: es público.
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {config, leer, raiz} from './contenido/comun.mjs';

const dir = process.argv[2] ?? '/mnt/project-files/metricas';
if (!existsSync(`${dir}/metricas.json`)) { console.log('Todavía no hay métricas abiertas: corré antes scripts/metricas-leer.mjs.'); process.exit(0); }
const fotos = JSON.parse(readFileSync(`${dir}/metricas.json`, 'utf8'));
const limpio = (t) => (t ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
const local = (t) => new Date(Date.parse(t) - 3 * 36e5);
const n = (v) => v ?? 'sin dato';
const pc = (v, base) => (v === null || v === undefined || !base ? 'sin dato' : `${(100 * v / base).toFixed(1)} %`);
const mediana = (l) => { const s = l.filter((x) => typeof x === 'number').sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null; };
const minimo = config.metricas.minimoPorGrupo;

// La última medición de cada pieza pisa a las anteriores.
const ult = new Map();
for (const f of fotos) for (const p of f.piezas) if (p.tipo !== 'REELS') ult.set(p.id, p);
const piezas = [...ult.values()].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

const hist = leer('historial-contenidos.json').producciones.filter((p) => ['imagen', 'carrusel'].includes(p.turno));
const feed = piezas.filter((p) => p.tipo === 'FEED').map((p) => ({...p, dia: local(p.timestamp).toISOString().slice(0, 10), h: hist.find((x) => limpio(x.descripcion) && limpio(x.descripcion) === limpio(p.caption))}));

// Las historias no traen texto: se reconocen por el día y el orden en que salieron, que es el de published.md.
const orden = {};
for (const [, dia, nombre] of (existsSync(raiz + 'published.md') ? readFileSync(raiz + 'published.md', 'utf8') : '').matchAll(/^- (\S+) (historia\d+)$/gm)) (orden[dia] ??= []).push(nombre);
const porDia = Object.groupBy(piezas.filter((p) => p.tipo === 'STORY'), (p) => local(p.timestamp).toISOString().slice(0, 10));
const historias = Object.entries(porDia).flatMap(([dia, l]) => {
  const fichas = existsSync(`${raiz}historias/${dia}.json`) ? leer(`historias/${dia}.json`) : {};
  const claro = l.length === (orden[dia] ?? []).length; // si se subió alguna a mano, no se adivina cuál es cuál
  return l.map((p, i) => ({...p, dia, h: claro ? fichas[orden[dia][i].replace('historia', 'h')] : null}));
});
const salidas = (m, k) => m.navegacion?.detalle?.find((d) => d.dimension_values?.some((v) => v.toLowerCase() === k))?.value;

const grupos = (lista, campo, cols) => Object.entries(Object.groupBy(lista.filter((x) => x.h?.[campo]), (x) => x.h[campo]))
  .map(([k, l]) => `| ${k} | ${l.length}${l.length < minimo ? ' (pocas: no concluir)' : ''} | ${cols.map((c) => n(mediana(l.map((x) => x.metricas[c])))).join(' | ')} |`);
const tabla = (titulo, lista, campo, cols, nombres) => { const g = grupos(lista, campo, cols); return g.length ? [`## ${titulo}`, '', `| Grupo | Piezas | ${nombres.join(' | ')} |`, `|---|---|${cols.map(() => '---').join('|')}|`, ...g, ''] : []; };

// Secuencias: cuánta gente llega de la primera a la última.
const sec = Object.entries(Object.groupBy(historias.filter((x) => x.h?.secuencia), (x) => `${x.dia} · ${x.h.secuencia}`)).filter(([, l]) => l.length > 1)
  .map(([k, l]) => `| ${k} | ${l.length} | ${n(l[0].metricas.reach)} | ${n(l.at(-1).metricas.reach)} | ${pc(l.at(-1).metricas.reach, l[0].metricas.reach)} |`);

writeFileSync(`${dir}/resumen-feed.md`, ['# Publicaciones e historias', '',
  '| Día | Publicación | Horas | Alcance | Guardados | Envíos | Me gusta | Comentarios | Visitas al perfil | Seguidores |', '|---|---|---|---|---|---|---|---|---|---|',
  ...feed.map((p) => { const m = p.metricas; return `| ${p.dia} | [${p.h?.titulo ?? limpio(p.caption)}](${p.permalink}) | ${p.horas} | ${n(m.reach)} | ${pc(m.saved, m.reach)} | ${pc(m.shares, m.reach)} | ${n(m.likes ?? p.like_count)} | ${n(m.comments ?? p.comments_count)} | ${n(m.profile_visits)} | ${n(m.follows)} |`; }), '',
  ...tabla('Publicaciones por tipo (medianas)', feed, 'categoria', ['reach', 'saved', 'shares', 'profile_visits'], ['Alcance', 'Guardados', 'Envíos', 'Visitas']),
  ...tabla('Publicaciones por lenguaje visual (medianas)', feed, 'lenguaje', ['reach', 'saved', 'shares', 'profile_visits'], ['Alcance', 'Guardados', 'Envíos', 'Visitas']),
  ...tabla('Publicaciones por rubro (medianas)', feed, 'rubro', ['reach', 'saved', 'shares', 'profile_visits'], ['Alcance', 'Guardados', 'Envíos', 'Visitas']),
  '| Día | Historia | Horas | Alcance | Respuestas | Abandonos | Adelantos |', '|---|---|---|---|---|---|---|',
  ...historias.map((p) => `| ${p.dia} | ${p.h?.titulo ?? 'sin identificar'} | ${p.horas} | ${n(p.metricas.reach)} | ${n(p.metricas.replies)} | ${n(salidas(p.metricas, 'tap_exit'))} | ${n(salidas(p.metricas, 'tap_forward'))} |`), '',
  ...(sec.length ? ['## Secuencias', '', '| Secuencia | Historias | Alcance de la primera | De la última | Llegan al final |', '|---|---|---|---|---|', ...sec, ''] : []),
  ...['categoria', 'lenguaje', 'rubro'].flatMap((c) => tabla(`Historias por ${c} (medianas)`, historias, c, ['reach', 'replies', 'profile_visits'], ['Alcance', 'Respuestas', 'Visitas'])),
  'Si casi todo dice «sin dato», a la conexión le falta el permiso de estadísticas de Meta (instagram_manage_insights): hasta entonces solo hay me gusta y comentarios.', '',
  'Las consultas por mensaje y WhatsApp no llegan por la API: preguntarle a Lucas cuántas hubo y de dónde vinieron.', ''].join('\n'));
console.log(`${feed.length} publicaciones, ${historias.length} historias. ${dir}/resumen-feed.md`);
