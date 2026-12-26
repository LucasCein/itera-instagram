// Control de publicaciones del feed e historias (los Reels tienen el suyo: revisar.mjs).
//   node scripts/contenido/revisar-feed.mjs                        plan, historial, mezcla y repeticiones; regenera CALENDARIO.md
//   node scripts/contenido/revisar-feed.mjs DIA [DIA…]             archivos de la cola de esos días; arma /tmp/hoja-DIA.jpg para mirarlos
//   node scripts/contenido/revisar-feed.mjs DIA --aprobar "nota"   después de mirar todo a tamaño real: sin esto, no se publica
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs';
import {config, leer, parecido, raiz} from './comun.mjs';
import {aprobada, historias as historiasDe, huella, laminas} from './feed.mjs';

const args = process.argv.slice(2);
const dias = args.filter((a) => /^\d{4}-\d\d-\d\d$/.test(a));
const iA = args.indexOf('--aprobar');
const {publicaciones: P, historias: H} = config;
const errores = [], avisos = [];
const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const HIST = 'historial-contenidos.json', PLAN = 'planificacion-feed.json';
const historial = leer(HIST), planFeed = leer(PLAN);
const FEED = ['imagen', 'carrusel'];

const medidas = (f) => {
  const b = readFileSync(f);
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};
const etiquetas = (t) => t.match(/#[\p{L}\d_]+/gu) ?? [];

// ---------- Días de la cola ----------
for (const dia of dias) {
  const dir = `${raiz}queue/${dia}/`;
  const err = (t) => errores.push(`${dia}: ${t}`), avi = (t) => avisos.push(`${dia}: ${t}`);
  const lam = laminas(dia);
  const post = lam.length ? lam : existsSync(dir + 'post.jpg') ? ['post.jpg'] : [];
  const hist = historiasDe(dia);
  const mirar = (f, ancho, alto) => {
    const m = medidas(dir + f);
    if (!m) err(`${f} no es un JPG válido (Instagram solo acepta JPG)`);
    else if (m[0] !== ancho || m[1] !== alto) err(`${f} mide ${m.join('×')} y tiene que medir ${ancho}×${alto}`);
    if (statSync(dir + f).size > 8e6) err(`${f} pesa más de 8 MB`);
  };
  post.forEach((f) => mirar(f, P.ancho, P.alto));
  hist.forEach((h) => mirar(h.archivo, H.ancho, H.alto));
  if (lam.length) {
    if (lam.some((f, i) => f !== `carrusel-${i + 1}.jpg`)) err('faltan láminas: la numeración del carrusel tiene que ser corrida');
    if (lam.length < 2 || lam.length > 10) err(`el carrusel tiene ${lam.length} láminas (Instagram acepta de 2 a 10)`);
    else if (lam.length < P.laminas[0] || lam.length > P.laminas[1]) avi(`carrusel de ${lam.length} láminas (lo habitual: ${P.laminas.join(' a ')})`);
    if (existsSync(dir + 'post.jpg')) avi('hay carrusel y post.jpg: sale el carrusel');
  }
  if (post.length) {
    const t = existsSync(dir + 'post.txt') ? readFileSync(dir + 'post.txt', 'utf8').trim() : '';
    if (!t) err('falta post.txt');
    if (t.length > 2200) err('el texto pasa los 2200 caracteres');
    if (t.split('\n')[0].length > P.primeraLinea) avi(`la primera línea tiene ${t.split('\n')[0].length} caracteres (hasta ${P.primeraLinea})`);
    const e = etiquetas(t);
    if (e.length > P.hashtags) err(`${e.length} hashtags (máximo ${P.hashtags})`);
    const previos = historial.producciones.filter((p) => FEED.includes(p.turno) && p.fecha < dia).slice(-5);
    for (const p of previos) if (p.descripcion && e.length && etiquetas(p.descripcion).sort().join() === [...e].sort().join()) avi(`mismos hashtags que «${p.titulo}»`);
  }
  if (hist.length < H.porDia[0] || hist.length > H.porDia[1]) avi(`${hist.length} historias (lo habitual: ${H.porDia.join(' a ')}; mejor menos que de relleno)`);
  for (const h of hist) if (!h.tipo) avi(`${h.nombre} no tiene ficha en historias/${dia}.json`);
  const todo = [...post, ...(post.length ? ['post.txt'] : []), ...hist.map((h) => h.archivo)];
  const imagenes = todo.filter((f) => f.endsWith('.jpg'));
  if (iA < 0 && imagenes.length) {
    try { execFileSync('montage', ['-label', '%f', ...imagenes.map((f) => dir + f), '-resize', '520x', '-geometry', '+8+8', '-tile', '6x', `/tmp/hoja-${dia}.jpg`]); console.log(`/tmp/hoja-${dia}.jpg`); } catch { avi('no pude armar la hoja (falta ImageMagick)'); }
    console.log(`${dia}: ${post.length ? (lam.length ? `carrusel de ${lam.length}` : 'imagen') : 'sin publicación'}, ${hist.length} historias. ${todo.every((f) => aprobada(dia, f)) ? 'Aprobado.' : 'Falta mirar y aprobar: ' + todo.filter((f) => !aprobada(dia, f)).join(', ')}`);
  }
  if (iA >= 0 && todo.length && !errores.length) {
    const nota = args[iA + 1] && !/^\d{4}-/.test(args[iA + 1]) ? args[iA + 1] : null;
    if (!nota) throw new Error('Falta la nota: --aprobar "qué miraste y contra qué lo comparaste"');
    writeFileSync(dir + 'revision-feed.json', JSON.stringify({fecha: hoy, nota, aprobadas: Object.fromEntries(todo.map((f) => [f, huella(dia, f)]))}, null, 1) + '\n');
    // La publicación pasa del plan al historial, con lo que ya se sabe.
    const i = planFeed.plan.findIndex((p) => p.fecha === dia);
    let h = historial.producciones.find((p) => p.fecha === dia && FEED.includes(p.turno));
    if (post.length && !h) {
      if (i < 0) throw new Error(`${dia}: la publicación no está en ${PLAN}`);
      const {pieza, ...ficha} = planFeed.plan.splice(i, 1)[0];
      h = {...ficha, id: `${dia}-${ficha.turno}`, creado: hoy, publicado: null, recursos: pieza ? [`src/feed/piezas/${pieza}.tsx`] : null};
      const donde = historial.producciones.findLastIndex((p) => p.fecha <= dia);
      historial.producciones.splice(donde + 1, 0, h);
    }
    if (post.length) Object.assign(h, {archivo: `queue/${dia}/${post[0]}`, laminas: post.length, descripcion: readFileSync(dir + 'post.txt', 'utf8').trim(), revision: {resultado: 'aprobado', fecha: hoy, nota}, estado: h.estado === 'publicado' ? 'publicado' : 'programado'});
    writeFileSync(raiz + HIST, JSON.stringify(historial, null, 1) + '\n');
    writeFileSync(raiz + PLAN, JSON.stringify(planFeed, null, 1) + '\n');
    console.log(`${dia}: aprobado (${todo.length} archivos).`);
  }
}

// ---------- Plan, mezcla y repeticiones ----------
const reels = [...historial.producciones.filter((p) => p.turno === 'reel'), ...leer('planificacion.json').plan];
const feed = [...historial.producciones.filter((p) => FEED.includes(p.turno) && p.estado !== 'descartado'), ...planFeed.plan].sort((a, b) => a.fecha.localeCompare(b.fecha));
const fechas = readdirSync(raiz + 'historias').filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).map((f) => f.slice(0, 10)).sort();
const todasHistorias = fechas.flatMap((dia) => Object.entries(leer(`historias/${dia}.json`)).map(([k, h]) => ({...h, id: `${dia}-${k.replace('h', 'historia')}`, dia, orden: parseInt(h.cuando, 10)}))).sort((a, b) => a.dia.localeCompare(b.dia) || a.orden - b.orden || a.id.localeCompare(b.id));

for (const p of planFeed.plan) {
  for (const k of ['fecha', 'turno', 'titulo', 'mezcla', 'estilo', 'servicio', 'objetivo', 'concepto', 'gancho', 'cta', 'puntaje']) if (!p[k]) errores.push(`«${p.titulo ?? p.fecha}»: falta «${k}»`);
  if (!FEED.includes(p.turno)) errores.push(`«${p.titulo}»: turno ${p.turno}`);
  let total = 0;
  for (const [c, max] of Object.entries(P.puntaje)) { const v = p.puntaje?.[c]; if (!(v >= 0 && v <= max)) errores.push(`«${p.titulo}»: puntaje de ${c} fuera de 0 a ${max}`); else total += v; }
  if (total < P.puntajeMinimo) errores.push(`«${p.titulo}»: ${total} puntos (mínimo ${P.puntajeMinimo})`);
  if (p.fecha < hoy) avisos.push(`«${p.titulo}» quedó en el plan con fecha pasada`);
}
const nuevas = feed.filter((p) => p.mezcla); // las anteriores al 26/12/2026 no tienen ficha
nuevas.forEach((p, i) => {
  const antes = nuevas.slice(Math.max(0, i - 20), i);
  const a = antes.at(-1);
  if (a && a.fecha === p.fecha) errores.push(`${p.fecha}: dos publicaciones el mismo día`);
  if (a && p.mezcla !== 'fecha' && a.mezcla === p.mezcla) errores.push(`«${a.titulo}» y «${p.titulo}»: dos seguidas de «${p.mezcla}»`);
  if (a && a.estilo === p.estilo) errores.push(`«${a.titulo}» y «${p.titulo}»: mismo estilo seguido (${p.estilo})`);
  for (const b of antes) if (parecido(b.concepto + ' ' + b.gancho, p.concepto + ' ' + p.gancho) > 0.5) errores.push(`«${p.titulo}» se parece a «${b.titulo}»`);
  if (a?.cta && a.cta === p.cta) avisos.push(`«${a.titulo}» y «${p.titulo}» cierran igual`);
  // Con los Reels de la semana: se complementan (relacion) o hablan de otra cosa.
  for (const r of reels.filter((x) => Math.abs(Date.parse(x.fecha) - Date.parse(p.fecha)) <= 4 * 864e5)) {
    if (p.relacion !== (r.id ?? `${r.fecha}-reel`) && parecido(r.concepto + ' ' + r.gancho, p.concepto + ' ' + p.gancho) > 0.45) avisos.push(`«${p.titulo}» se parece al Reel «${r.titulo}» del ${r.fecha}: cambiarla o anotar la relación`);
  }
});
const mes = nuevas.filter((p) => p.mezcla !== 'fecha').slice(-13);
const pct = (lista, campo, k) => Math.round(100 * lista.filter((p) => p[campo] === k).length / Math.max(1, lista.length));
const lineaMezcla = (lista, campo, metas, margen, donde) => Object.entries(metas).map(([k, m]) => {
  const v = pct(lista, campo, k);
  if (lista.length >= 10 && Math.abs(v - m) > margen) donde.push(`Mezcla de ${campo === 'tipo' ? 'historias' : 'publicaciones'}: ${k} ${v} % (objetivo ${m} %)`);
  return `${k} ${v} % (objetivo ${m})`;
}).join(' · ');
const mPub = lineaMezcla(mes, 'mezcla', P.mezcla, P.margenError, errores);
const conFicha = todasHistorias.filter((h) => h.tipo);
const ultimas = conFicha.slice(-28);
const mHis = lineaMezcla(ultimas, 'tipo', H.mezcla, H.margenAviso, avisos);
conFicha.forEach((h, i) => {
  if (!(h.tipo in H.mezcla)) errores.push(`${h.id}: tipo «${h.tipo}»`);
  for (const b of conFicha.slice(Math.max(0, i - 40), i)) if (b.titulo === h.titulo) errores.push(`${h.id} repite el título de ${b.id}`);
  const [x, y] = conFicha.slice(Math.max(0, i - 2), i);
  if (y && x.estilo === h.estilo && y.estilo === h.estilo && !(h.secuencia && h.secuencia === x.secuencia)) avisos.push(`${h.id}: tres historias seguidas con el estilo «${h.estilo}»`);
});
// Cadencia de lo que viene
for (let i = 0; i < 4; i++) {
  const [a, b] = [mas(hoy, i * 7), mas(hoy, i * 7 + 6)];
  const n = nuevas.filter((p) => p.fecha >= a && p.fecha <= b && p.mezcla !== 'fecha').length;
  if (n > P.porSemana[1]) avisos.push(`Del ${a} al ${b} hay ${n} publicaciones (de ${P.porSemana.join(' a ')} por semana)`);
  else if (n < P.porSemana[0] - 1) avisos.push(`Del ${a} al ${b} hay ${n} publicaciones previstas`);
}

// ---------- Calendario de los tres formatos ----------
const corta = (f) => new Date(f + 'T12:00:00Z').toLocaleDateString('es-AR', {weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'});
const estadoDe = (p) => (p.publicado ? 'publicado' : p.estado ?? 'idea');
const filas = [];
for (let i = -3; i < 30; i++) {
  const f = mas(hoy, i);
  const r = reels.find((x) => x.fecha === f), p = feed.find((x) => x.fecha === f);
  const hs = todasHistorias.filter((h) => h.dia === f);
  const publicadas = existsSync(raiz + 'published.md') ? readFileSync(raiz + 'published.md', 'utf8') : '';
  const his = hs.map((h) => `${h.cuando} ${h.titulo ?? 'historia'}${h.sticker ? ' (a mano)' : publicadas.includes(`- ${h.id.slice(0, 10)} ${h.id.slice(11)}\n`) ? ' ✓' : ''}`).join('<br>');
  filas.push(`| ${corta(f)} | ${r ? `**${r.titulo}**<br>${r.servicio} · ${estadoDe(r)}` : ''} | ${p ? `**${p.titulo}**<br>${p.turno}, ${p.mezcla ?? 'anterior'} · ${estadoDe(p)}${p.relacion ? `<br>acompaña a ${p.relacion}` : ''}` : ''} | ${his} |`);
}
// Qué cuenta cada Reel: para que la publicación y las historias del día lo acompañen sin repetirlo.
const temas = reels.filter((r) => r.fecha >= hoy && r.fecha < mas(hoy, 30)).sort((a, b) => a.fecha.localeCompare(b.fecha))
  .map((r) => `- **${corta(r.fecha)} · ${r.titulo}** (${r.fecha}-reel · ${r.publico}): ${r.concepto}. *Idea que deja:* ${r.mensaje}.`.replace(/([.?!»])\./g, '$1'));
writeFileSync(raiz + 'CALENDARIO.md', ['# Calendario de Ítera', '', '<!-- Generado por scripts/contenido/revisar-feed.mjs. No editar a mano. -->', '',
  `Reel todos los días a las ${config.reels.horario}. Publicaciones del feed a las ${P.horario}, de ${P.porSemana.join(' a ')} por semana. Historias a las ${H.horarios.join(', ')}. Es una guía móvil: si aparece una idea mejor, se cambia.`, '',
  `**Publicaciones:** ${mPub}`, '', `**Historias (últimas ${ultimas.length}):** ${mHis}`, '', '| Día | Reel | Publicación | Historias |', '|---|---|---|---|', ...filas, '',
  '## Qué cuenta cada Reel', '', 'Para que la publicación y las historias lo acompañen con otro ángulo, sin repetir su frase ni su escena.', '', ...temas, ''].join('\n'));

avisos.forEach((a) => console.log('aviso: ' + a));
errores.forEach((e) => console.log('ERROR: ' + e));
console.log(`${nuevas.length} publicaciones y ${conFicha.length} historias con ficha: ${errores.length} errores, ${avisos.length} avisos`);
process.exit(errores.length ? 1 : 0);
