// Control de publicaciones del feed e historias (los Reels tienen el suyo: revisar.mjs).
//   node scripts/contenido/revisar-feed.mjs                        plan, historial, mezcla y repeticiones; regenera CALENDARIO.md
//   node scripts/contenido/revisar-feed.mjs --ideas                las de reserva, ordenadas y castigadas por lo que repiten de los últimos 60 días
//   node scripts/contenido/revisar-feed.mjs DIA [DIA…]             archivos de la cola de esos días; arma /tmp/hoja-DIA.jpg para mirarlos
//   node scripts/contenido/revisar-feed.mjs DIA --aprobar "nota"   después de mirar todo a tamaño real: sin esto, no se publica
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs';
import {cfg, config, leer, mem, parecido, pisoDe, puntos, raiz, repeticiones} from './comun.mjs';
import {aprobada, historias as historiasDe, huella, laminas} from './feed.mjs';

const args = process.argv.slice(2);
const dias = args.filter((a) => /^\d{4}-\d\d-\d\d$/.test(a));
const iA = args.indexOf('--aprobar');
const {publicaciones: P, historias: H, contenido: C} = config;
const errores = [], avisos = [];
const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const HIST = 'historial-contenidos.json', PLAN = 'planificacion-feed.json';
const historial = leer(HIST), planFeed = leer(PLAN);
const lenguajes = Object.keys(cfg.lenguajes ?? {});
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
  const mirarVideo = (f) => {
    const d = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,avg_frame_rate:format=duration,size', '-of', 'json', dir + f], {encoding: 'utf8'}));
    const v = d.streams.find((x) => x.width), [a, b] = v.avg_frame_rate.split('/').map(Number), [min, max] = H.video.segundos;
    if (v.width !== H.ancho || v.height !== H.alto) err(`${f} mide ${v.width}×${v.height} y tiene que medir ${H.ancho}×${H.alto}`);
    if (v.codec_name !== 'h264' || a / b < 23 || a / b > 60) err(`${f}: tiene que ser H.264, de 23 a 60 cuadros por segundo`);
    if (d.format.duration < min || d.format.duration > max) err(`${f} dura ${d.format.duration} s (Instagram acepta de ${min} a ${max})`);
    if (d.format.size > H.video.megas * 1e6) err(`${f} pesa más de ${H.video.megas} MB`);
  };
  hist.forEach((h) => (h.archivo.endsWith('.mp4') ? mirarVideo(h.archivo) : mirar(h.archivo, H.ancho, H.alto)));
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
  if (hist.length > H.maximo) err(`${hist.length} historias (máximo ${H.maximo})`);
  else if (hist.length < H.minimo || (hist.length > H.porDia[1] && !hist.some((h) => h.secuencia))) avi(`${hist.length} historias (lo habitual: ${H.porDia.join(' a ')}; más, solo con una secuencia que lo valga)`);
  for (const h of hist) if (!h.categoria) avi(`${h.nombre} no tiene ficha en historias/${dia}.json`);
  const todo = [...post, ...(post.length ? ['post.txt'] : []), ...(post.length && existsSync(dir + 'etiquetas.json') ? ['etiquetas.json'] : []), ...hist.map((h) => h.archivo)];
  const imagenes = todo.filter((f) => /\.(jpg|mp4)$/.test(f)).map((f) => {
    if (f.endsWith('.jpg')) return dir + f;
    const tira = `/tmp/${dia}-${f}.jpg`; // el video se ve en la hoja como una tira de cuatro momentos; igual hay que mirarlo entero
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', dir + f, '-vf', 'thumbnail=60,scale=540:-1,tile=2x2', '-frames:v', '1', tira]);
    return tira;
  });
  if (iA < 0 && imagenes.length) {
    try { execFileSync('montage', ['-label', '%f', ...imagenes, '-resize', '520x', '-geometry', '+8+8', '-tile', '6x', `/tmp/hoja-${dia}.jpg`]); console.log(`/tmp/hoja-${dia}.jpg`); } catch { avi('no pude armar la hoja (falta ImageMagick)'); }
    console.log(`${dia}: ${post.length ? (lam.length ? `carrusel de ${lam.length}` : 'imagen') : 'sin publicación'}, ${hist.length} historias. ${todo.every((f) => aprobada(dia, f)) ? 'Aprobado.' : 'Falta mirar y aprobar: ' + todo.filter((f) => !aprobada(dia, f)).join(', ')}`);
  }
  const espera = [...hist, ...(post.length ? planFeed.plan.filter((p) => p.fecha === dia) : [])].filter((x) => x.espera);
  if (iA >= 0 && espera.length) err(`espera una respuesta y no se puede aprobar: ${espera.map((x) => `«${x.titulo}»`).join(', ')}. Con el OK de Lucas, se borra el campo «espera»`);
  if (iA >= 0 && todo.length && !errores.length) {
    const nota = args[iA + 1] && !/^\d{4}-/.test(args[iA + 1]) ? args[iA + 1] : null;
    if (!nota) throw new Error('Falta la nota: --aprobar "qué miraste y contra qué lo comparaste"');
    writeFileSync(dir + 'revision-feed.json', JSON.stringify({fecha: hoy, nota, aprobadas: Object.fromEntries(todo.map((f) => [f, huella(dia, f)]))}, null, 1) + '\n');
    // La publicación pasa del plan al historial, con lo que ya se sabe.
    const i = planFeed.plan.findIndex((p) => p.fecha === dia);
    let h = historial.producciones.find((p) => p.fecha === dia && FEED.includes(p.turno) && p.estado !== 'descartado');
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

const deLista = (p, quien) => {
  for (const [k, lista] of [['problema', mem.problemas], ['rubro', mem.rubros], ['emocion', mem.emociones], ['lenguaje', lenguajes]]) if (p[k] && lista.length && !lista.includes(p[k])) errores.push(`${quien}: ${k} «${p[k]}» no está en las listas de config.json`);
};
for (const p of planFeed.plan) {
  for (const k of ['fecha', 'turno', 'titulo', 'categoria', 'rubro', 'problema', 'emocion', 'estilo', 'lenguaje', 'objetivo', 'concepto', 'gancho', 'puntaje']) if (!p[k]) errores.push(`«${p.titulo ?? p.fecha}»: falta «${k}»`);
  if (!FEED.includes(p.turno)) errores.push(`«${p.titulo}»: turno ${p.turno}`);
  deLista(p, `«${p.titulo}»`);
  if (!cfg.objetivos.includes(p.objetivo)) errores.push(`«${p.titulo}»: objetivo «${p.objetivo}» (uno solo: ${cfg.objetivos.join(', ')})`);
  try {
    if (puntos(p) < pisoDe(p)) errores.push(`«${p.titulo}»: ${puntos(p)} puntos (mínimo ${pisoDe(p)})`);
    for (const [c, min] of Object.entries(P.minimos)) if (p.puntaje[c] < min) errores.push(`«${p.titulo}»: ${c} ${p.puntaje[c]} (mínimo ${min})`);
  } catch (e) { errores.push(e.message); }
  if (p.fecha < hoy) avisos.push(`«${p.titulo}» quedó en el plan con fecha pasada`);
}
const nuevas = feed.filter((p) => p.categoria); // las anteriores al 26/12/2026 no tienen ficha
const libres = nuevas.filter((p) => !p.festiva);
nuevas.forEach((p, i) => {
  const antes = nuevas.slice(Math.max(0, i - 20), i);
  const a = antes.at(-1);
  if (a && a.fecha === p.fecha) errores.push(`${p.fecha}: dos publicaciones el mismo día`);
  if (a && !p.festiva && !a.festiva && a.categoria === p.categoria && (a.emocion === p.emocion || (antes.at(-2)?.categoria === p.categoria && !antes.at(-2).festiva))) avisos.push(`«${a.titulo}» y «${p.titulo}»: seguidas de «${p.categoria}» con la misma emoción, o tres al hilo`);
  if (a?.rubro === p.rubro && p.rubro !== 'general') avisos.push(`«${a.titulo}» y «${p.titulo}»: mismo rubro seguido (${p.rubro})`);
  // Memoria de 60 días. Contra otra publicación es error; contra un Reel, aviso, salvo que lo acompañe (relacion).
  if (p.fecha >= hoy) {
    for (const {grave, texto} of repeticiones(p, antes)) (grave && p.estado !== 'programado' ? errores : avisos).push(`«${p.titulo}»: ${texto}`);
    for (const r of reels.filter((x) => x.problema === p.problema && p.problema !== 'ninguno' && Math.abs(Date.parse(x.fecha) - Date.parse(p.fecha)) < mem.mismoProblema.separacion * 864e5 && p.relacion !== (x.id ?? `${x.fecha}-reel`))) avisos.push(`«${p.titulo}»: mismo problema (${p.problema}) que el Reel «${r.titulo}» (${r.fecha}): que la idea sea otra`);
  }
  if (a && a.estilo === p.estilo) errores.push(`«${a.titulo}» y «${p.titulo}»: mismo estilo seguido (${p.estilo})`);
  for (const b of antes) if (parecido(b.concepto + ' ' + b.gancho, p.concepto + ' ' + p.gancho) > 0.5) errores.push(`«${p.titulo}» se parece a «${b.titulo}»`);
  if (a?.cta && a.cta === p.cta) avisos.push(`«${a.titulo}» y «${p.titulo}» cierran igual`);
  if (p.lenguaje && antes.length > 1 && antes.slice(-2).every((b) => b.lenguaje === p.lenguaje)) avisos.push(`«${p.titulo}»: tercera seguida en «${p.lenguaje}»`);
  // Con los Reels de la semana: se complementan (relacion) o hablan de otra cosa.
  for (const r of reels.filter((x) => Math.abs(Date.parse(x.fecha) - Date.parse(p.fecha)) <= 4 * 864e5)) {
    if (p.relacion !== (r.id ?? `${r.fecha}-reel`) && parecido(r.concepto + ' ' + r.gancho, p.concepto + ' ' + p.gancho) > 0.45) avisos.push(`«${p.titulo}» se parece al Reel «${r.titulo}» del ${r.fecha}: cambiarla o anotar la relación`);
  }
});
// Mezcla de publicaciones e historias juntas (config.contenido): lo de la última semana y todo lo que viene.
const conFicha = todasHistorias.filter((h) => h.categoria);
const cerca = (f) => f >= mas(hoy, -7) && f <= mas(hoy, 30);
const juntas = [...nuevas.filter((p) => cerca(p.fecha)), ...conFicha.filter((h) => cerca(h.dia))];
const pct = (lista, k) => Math.round(100 * lista.filter((p) => p.categoria === k).length / Math.max(1, lista.length));
for (const p of juntas) if (!(p.categoria in C.mezcla)) errores.push(`«${p.titulo}»: categoría «${p.categoria}» (van: ${Object.keys(C.mezcla).join(', ')})`);
const lineaMezcla = Object.entries(C.mezcla).map(([k, m]) => {
  const v = pct(juntas, k);
  if (juntas.length >= 20 && Math.abs(v - m) > C.margenAviso) avisos.push(`Mezcla: ${k} ${v} % (referencia ${m} %)`);
  return `${k} ${v} % (referencia ${m})`;
}).join(' · ');
conFicha.forEach((h, i) => {
  deLista(h, h.id);
  if (h.dia >= hoy && !h.problema) errores.push(`${h.id}: falta «problema»`);
  for (const b of conFicha.slice(Math.max(0, i - 40), i)) if (b.titulo === h.titulo) errores.push(`${h.id} repite el título de ${b.id}`);
  const [x, y] = conFicha.slice(Math.max(0, i - 2), i);
  if (y && x.estilo === h.estilo && y.estilo === h.estilo && !(h.secuencia && h.secuencia === x.secuencia)) avisos.push(`${h.id}: tres historias seguidas con el estilo «${h.estilo}»`);
});
// Historias: el mismo problema en más de dos días de tres semanas ya cansa, aunque cambie el dibujo.
for (const pr of new Set(conFicha.map((h) => h.problema).filter((x) => x && x !== 'ninguno'))) {
  const d = [...new Set(conFicha.filter((h) => h.problema === pr && h.dia >= hoy && h.dia <= mas(hoy, 21)).map((h) => h.dia))];
  if (d.length > 3) avisos.push(`Historias: «${pr}» aparece en ${d.length} días (${d.join(', ')})`);
}
for (const h of conFicha) if (h.dia >= hoy && h.dia <= mas(hoy, 2) && !h.sticker && !existsSync(`${raiz}queue/${h.dia}/historia${h.id.match(/\d+$/)[0]}.${h.video ? 'mp4' : 'jpg'}`)) avisos.push(`${h.id}: tiene ficha y falta el archivo`);
// Exploración: sin piezas de prueba, las métricas solo pueden repetir lo que ya hacemos (config.contenido.pruebas).
const vienen = juntas.filter((p) => (p.fecha ?? p.dia) >= hoy), pruebas = Math.round(100 * vienen.filter((p) => p.prueba).length / Math.max(1, vienen.length));
if (vienen.length >= 20 && pruebas < C.pruebas / 2) avisos.push(`Pruebas: ${pruebas} % de lo que viene (referencia ${C.pruebas} %)`);
// Cadencia de lo que viene
for (let i = 0; i < 4; i++) {
  const [a, b] = [mas(hoy, i * 7), mas(hoy, i * 7 + 6)];
  const n = libres.filter((p) => p.fecha >= a && p.fecha <= b).length;
  if (n && nuevas.filter((p) => p.fecha >= a && p.fecha <= b && p.categoria === 'autoridad').length < P.autoridadPorSemana) avisos.push(`Del ${a} al ${b} ninguna publicación muestra un proyecto o una demostración`);
  const dias = new Set(conFicha.filter((h) => h.dia >= a && h.dia <= b).map((h) => h.dia));
  const comerciales = new Set(conFicha.filter((h) => dias.has(h.dia) && h.secuencia && h.categoria === 'venta').map((h) => h.dia));
  if (dias.size >= 5 && comerciales.size < H.secuenciasComerciales[0]) avisos.push(`Del ${a} al ${b} hay secuencia comercial en ${comerciales.size} días (de ${H.secuenciasComerciales.join(' a ')})`);
  for (const d of dias) if (!conFicha.some((h) => h.dia === d && (h.participa || h.categoria === 'venta'))) avisos.push(`${d}: ninguna historia invita a responder ni a consultar`);
  if (n > P.porSemana[1]) avisos.push(`Del ${a} al ${b} hay ${n} publicaciones (de ${P.porSemana.join(' a ')} por semana)`);
  else if (n < P.porSemana[0] - 1) avisos.push(`Del ${a} al ${b} hay ${n} publicaciones previstas`);
}

// ---------- Banco de ideas ----------
if (args.includes('--ideas')) {
  const base = [...nuevas, ...reels.filter((r) => r.estado !== 'descartado')].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const lista = planFeed.reserva.map((p) => {
    const rep = repeticiones({...p, fecha: mas(hoy, 30)}, base.filter((b) => b.fecha <= mas(hoy, 30)));
    return {p, total: puntos(p) - rep.reduce((t, r) => t + (r.grave ? 15 : 5), 0), rep};
  }).sort((a, b) => b.total - a.total);
  for (const {p, total, rep} of lista) console.log(`${String(total).padStart(3)}  ${p.titulo} · ${p.categoria}, ${p.rubro}${rep.length ? '\n     repite: ' + rep.map((r) => r.texto).join('; ') : ''}${p.nota ? '\n     ' + p.nota : ''}`);
  process.exit(0);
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
  const his = hs.map((h) => `${h.cuando} ${h.titulo ?? 'historia'}${h.espera ? ' (espera OK)' : f >= hoy && !h.sticker && !existsSync(`${raiz}queue/${f}/historia${h.id.match(/\d+$/)[0]}.${h.video ? 'mp4' : 'jpg'}`) ? ' (idea)' : h.sticker ? ' (a mano)' : publicadas.includes(`- ${h.id.slice(0, 10)} ${h.id.slice(11)}\n`) ? ' ✓' : ''}`).join('<br>');
  filas.push(`| ${corta(f)} | ${r ? `**${r.titulo}**<br>${r.servicio} · ${estadoDe(r)}` : ''} | ${p ? `**${p.titulo}**<br>${p.turno}, ${p.categoria ?? 'anterior'} · ${p.espera ? 'espera el OK de Lucas' : estadoDe(p)}${p.relacion ? `<br>acompaña a ${p.relacion}` : ''}` : ''} | ${his} |`);
}
// Qué cuenta cada Reel: para que la publicación y las historias del día lo acompañen sin repetirlo.
const temas = reels.filter((r) => r.fecha >= hoy && r.fecha < mas(hoy, 30)).sort((a, b) => a.fecha.localeCompare(b.fecha))
  .map((r) => `- **${corta(r.fecha)} · ${r.titulo}** (${r.fecha}-reel · ${r.publico}): ${r.concepto}. *Idea que deja:* ${r.mensaje}.`.replace(/([.?!»])\./g, '$1'));
writeFileSync(raiz + 'CALENDARIO.md', ['# Calendario de Ítera', '', '<!-- Generado por scripts/contenido/revisar-feed.mjs. No editar a mano. -->', '',
  `Reel todos los días a las ${config.reels.horario}. Publicaciones del feed a las ${P.horario}, de ${P.porSemana.join(' a ')} por semana. Historias a las ${H.horarios.join(', ')}. Es una guía móvil: si aparece una idea mejor, se cambia.`, '',
  `**Mezcla de publicaciones e historias:** ${lineaMezcla}`, '', '| Día | Reel | Publicación | Historias |', '|---|---|---|---|', ...filas, '',
  '## Qué cuenta cada Reel', '', 'Para que la publicación y las historias lo acompañen con otro ángulo, sin repetir su frase ni su escena.', '', ...temas, ''].join('\n'));

avisos.forEach((a) => console.log('aviso: ' + a));
errores.forEach((e) => console.log('ERROR: ' + e));
console.log(`${nuevas.length} publicaciones y ${conFicha.length} historias con ficha: ${errores.length} errores, ${avisos.length} avisos`);
process.exit(errores.length ? 1 : 0);
