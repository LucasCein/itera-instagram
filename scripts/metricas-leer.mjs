// Abre las métricas cifradas y las cruza con el historial.
//   node scripts/metricas-leer.mjs [carpeta de salida=/mnt/project-files/metricas]
// Escribe metricas.json (todo) y resumen.md (tabla por Reel y por grupo). Nunca escribir la salida dentro del repo: es público.
import {createDecipheriv, privateDecrypt} from 'node:crypto';
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {config, leer, raiz} from './contenido/comun.mjs';

const salida = process.argv[2] ?? '/mnt/project-files/metricas';
const privada = readFileSync(`${process.env.CLAVE_METRICAS ?? '/mnt/project-files/metricas/clave-privada.pem'}`);
const b = (s) => Buffer.from(s, 'base64');
const fotos = readdirSync(raiz + 'metricas').filter((f) => f.endsWith('.cif')).sort().map((f) => {
  const s = leer(`metricas/${f}`);
  const d = createDecipheriv('aes-256-gcm', privateDecrypt(privada, b(s.clave)), b(s.iv));
  d.setAuthTag(b(s.firma));
  return JSON.parse(Buffer.concat([d.update(b(s.datos)), d.final()]).toString('utf8'));
});
// TikTok (vía Buffer, scripts/tiktok-buffer.mjs): la última foto, aparte.
try {
  const t = leer('metricas/tiktok/ultimo.cif');
  const d = createDecipheriv('aes-256-gcm', privateDecrypt(privada, b(t.clave)), b(t.iv));
  d.setAuthTag(b(t.firma));
  writeFileSync(`${salida}/tiktok.json`, Buffer.concat([d.update(b(t.datos)), d.final()]).toString('utf8'));
} catch { /* todavía no hay métricas de TikTok */ }
if (!fotos.length) { console.log('Todavía no hay métricas guardadas.'); process.exit(0); }
writeFileSync(`${salida}/metricas.json`, JSON.stringify(fotos, null, 1));

// Cada pieza se une al historial por el comienzo del texto; si no coincide, por fecha.
const historial = leer('historial-contenidos.json').producciones.filter((p) => p.turno.startsWith('reel'));
const limpio = (t) => (t ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
const fechaAR = (t) => new Date(Date.parse(t) - 3 * 36e5).toISOString().slice(0, 10);
const reels = new Map();
for (const f of fotos) for (const p of f.piezas) if (p.tipo === 'REELS') reels.set(p.id, p); // queda el corte más nuevo
const filas = [...reels.values()].map((p) => {
  const h = historial.find((x) => limpio(x.descripcion) && limpio(x.descripcion) === limpio(p.caption))
    ?? historial.filter((x) => x.fecha === fechaAR(p.timestamp)).find((_, __, l) => l.length === 1);
  const m = p.metricas;
  const sobre = (v) => (v === null || v === undefined || !m.reach ? null : v / m.reach);
  return {fecha: fechaAR(p.timestamp), titulo: h?.titulo ?? limpio(p.caption), corte: p.corte, h, m, envios: sobre(m.shares), guardados: sobre(m.saved), comentarios: sobre(m.comments),
    retencion: m.ig_reels_avg_watch_time && h?.duracion ? m.ig_reels_avg_watch_time / 1000 / h.duracion : null, link: p.permalink};
}).sort((x, y) => x.fecha.localeCompare(y.fecha));

const pc = (v) => (v === null || v === undefined ? 'sin dato' : `${(100 * v).toFixed(1)} %`);
const n = (v) => v ?? 'sin dato';
const mediana = (l) => { const s = l.filter((x) => x !== null && x !== undefined).sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null; };
const minimo = config.metricas.minimoPorGrupo;
const evaluadas = filas.filter((f) => f.corte >= 168);
const grupos = (campo) => {
  const g = Object.groupBy(evaluadas.filter((f) => f.h?.[campo]), (f) => f.h[campo]);
  return Object.entries(g).map(([k, l]) => `| ${k} | ${l.length}${l.length < minimo ? ' (pocos: no concluir)' : ''} | ${n(mediana(l.map((f) => f.m.reach)))} | ${pc(mediana(l.map((f) => f.envios)))} | ${pc(mediana(l.map((f) => f.guardados)))} | ${pc(mediana(l.map((f) => f.retencion)))} |`);
};
const c = fotos.at(-1).cuenta;
writeFileSync(`${salida}/resumen.md`, [
  `# Métricas al ${fechaAR(fotos.at(-1).momento)}`, '', `Seguidores: ${n(c.followers_count)}. Alcance del último día: ${n(c.reach)}. Visitas al perfil: ${n(c.profile_views)}.`, '',
  '| Día | Reel | Corte | Vistas | Alcance | Envíos | Guardados | Comentarios | Retención | Se van antes de 3 s |', '|---|---|---|---|---|---|---|---|---|---|',
  ...filas.map((f) => `| ${f.fecha} | [${f.titulo}](${f.link}) | ${f.corte} h | ${n(f.m.views)} | ${n(f.m.reach)} | ${pc(f.envios)} | ${pc(f.guardados)} | ${pc(f.comentarios)} | ${pc(f.retencion)} | ${f.m.reels_skip_rate === null || f.m.reels_skip_rate === undefined ? 'sin dato' : `${f.m.reels_skip_rate} %`} |`), '',
  ...['categoria', 'objetivo', 'rubro', 'emocion', 'serie', 'formato', 'lenguaje', 'tecnica', 'ritmo', 'tipoGancho', 'aprende'].flatMap((k) => { const g = grupos(k); return g.length ? [`## Por ${k} (medianas a los 7 días)`, '', '| Grupo | Videos | Alcance | Envíos | Guardados | Retención |', '|---|---|---|---|---|---|', ...g, ''] : []; }),
  `Los videos con publicidad paga mezclan alcance comprado: no compararlos con el resto.`, '',
].join('\n'));
console.log(`${fotos.length} fotos, ${filas.length} Reels, ${evaluadas.length} con 7 días. ${salida}/resumen.md`);
