// Control del plan de Reels (reglas en estrategia/; números en estrategia/config.json).
// Error: falta un dato, la idea ya se hizo o la pieza no puede funcionar. Aviso: repetición de forma o mezcla corrida; se mira y se decide.
//   node scripts/contenido/revisar.mjs            revisa historial + plan y regenera PLAN-30-DIAS.md
//   node scripts/contenido/revisar.mjs --ultimas  muestra las últimas 20 producciones
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {cfg, leer, mem, parecido, pisoDe, puntos, raiz, repeticiones} from './comun.mjs';

// Lo descartado (por ejemplo, los Reels de las 19:00 desde el 26/12/2026) queda en el historial pero no cuenta.
const historial = leer('historial-contenidos.json').producciones.filter((p) => p.estado !== 'descartado' && ['reel', 'reel2', 'reel3'].includes(p.turno));
const plan = leer('planificacion.json').plan;

const ESTILOS = ['motion-tech', 'editorial', '3d-conceptual', 'cine', 'personajes', 'experimental', 'showcase'];
// «estilo» quedó reemplazado por «lenguaje» el 28/12/2026: solo se le pide a lo anterior.
const CAMPOS = ['fecha', 'turno', 'titulo', 'servicio', 'publico', 'objetivo', 'concepto', 'gancho', 'mensaje',
  'narrativa', 'direccionArtistica', 'musica', 'cta', 'referencias'];
// Lo producido antes queda solo como antecedente: se compara contra eso, pero no se vuelve a juzgar.
const DESDE = cfg.vigenciaDesde;
// La técnica es cómo está hecha la animación. Desde el 29/12 cambia todos los días (Lucas: «el estilo me refiero a la animación en sí»).
const TECNICAS = ['3d', 'collage-foto', 'ilustracion-2d', 'tipografia', 'papel-stop-motion', 'pantallas', 'trazo'];
const DESDE_TECNICA = '2026-12-29';

// Comunidad antes que venta (Lucas, 22/12/2026): para qué sirve la pieza, a qué serie pertenece y cómo termina.
const PROPOSITOS = {emocional: 'Emocional', cotidiano: 'Vida de dueño', humor: 'Humor', consejo: 'Consejo tecnológico', idea: 'Idea práctica', educativo: 'Educativo',
  crecimiento: 'Crecimiento', proyecto: 'Proyecto real', detras: 'Ítera por dentro', venta: 'Venta directa'};
const LENGUAJES = Object.keys(cfg.lenguajes);
const {series: SERIES, secciones: SECCIONES, formatos: FORMATOS, cierres: CIERRES} = cfg;
const VOCES = ['off', 'dialogo', 'sin-voz'];
const DESDE_FORMATO = '2027-01-15';
// Los sentimentales cierran con lo que haría Ítera (Lucas, 23/12/2026): al menos 2 de cada 3.
const SENTIMENTAL = (p) => ['emocional', 'cotidiano', 'crecimiento'].includes(p.proposito);
// Ritmo de edición (Lucas, 22/12/2026): la edición rápida es una alternativa, no una obligación. Se controla la variedad.
const RITMOS = {retencion: 'Rápido', 'tech-fluido': 'Tecnológico fluido', 'cine-emocional': 'Cine emocional', 'educativo-agil': 'Educativo ágil',
  '3d-hipnotico': '3D hipnótico', 'editorial-minimal': 'Editorial minimalista', 'humor-corte': 'Humor con corte', progresivo: 'Progresivo'};
// Memoria editorial de 60 días (Lucas, 27/12/2026): se exige a lo que se produce desde esa fecha; lo anterior es antecedente.
const DESDE_MEMORIA = '2027-01-17';
const COMERCIAL = (p) => p.proposito === 'venta' || p.proposito === 'proyecto';
const DESDE_COMUNIDAD = '2027-01-03';

if (process.argv.includes('--ultimas')) {
  for (const p of historial.slice(-20)) {
    console.log(`${p.fecha} ${p.turno.padEnd(5)} ${p.estilo.padEnd(13)} ${p.titulo}\n    ${p.proposito ? PROPOSITOS[p.proposito] + (p.serie || p.seccion ? ` (${p.serie ?? p.seccion})` : '') + ' · ' : ''}${p.servicio} · ${p.publico} · ${p.objetivo} · ${p.narrativa}\n    Gancho: ${p.gancho}\n    Mensaje: ${p.mensaje}`);
  }
  process.exit(0);
}

const errores = [];
const avisos = [];
const todas = [...historial, ...plan].sort((a, b) => (a.fecha + a.turno).localeCompare(b.fecha + b.turno));
const nombre = (p) => `${p.fecha} ${p.turno} «${p.titulo}»`;

const vistas = new Set();
todas.forEach((p, i) => {
  for (const c of CAMPOS) if (p[c] === undefined || p[c] === '') errores.push(`${nombre(p)}: falta «${c}»`);
  if (p.fecha < DESDE_MEMORIA && !ESTILOS.includes(p.estilo)) errores.push(`${nombre(p)}: estilo desconocido «${p.estilo}»`);
  const clave = p.fecha + p.turno;
  if (vistas.has(clave)) errores.push(`${nombre(p)}: fecha y turno repetidos`);
  vistas.add(clave);
  if (p.fecha < DESDE || p.excepcion) return;

  const previas = todas.slice(0, i);
  if (previas.length >= 2 && p.fecha < DESDE_MEMORIA && previas.slice(-2).every((q) => q.estilo === p.estilo)) {
    avisos.push(`${nombre(p)}: tercer «${p.estilo}» consecutivo`);
  }
  for (const q of previas.slice(-10)) {
    if (parecido(p.mensaje, q.mensaje) >= 0.6) errores.push(`${nombre(p)}: mensaje muy parecido a ${nombre(q)}`);
    if (p.servicio === q.servicio) avisos.push(`${nombre(p)}: mismo servicio que ${nombre(q)}`);
  }
  for (const q of previas.slice(-20)) {
    if (parecido(p.gancho, q.gancho) >= 0.6) errores.push(`${nombre(p)}: gancho muy parecido a ${nombre(q)}`);
    if (parecido(p.concepto, q.concepto) >= 0.6) errores.push(`${nombre(p)}: concepto muy parecido a ${nombre(q)}`);
  }
  // Música, narrativa y área se miran dentro del mismo turno (el de las 19:00 rota sus propias pistas).
  const turno = previas.filter((q) => q.turno === p.turno);
  if (p.turno === 'reel' && turno.slice(-3).some((q) => q.musica === p.musica)) avisos.push(`${nombre(p)}: misma música que una de las tres anteriores`);
  if (turno.length >= 2 && turno.slice(-2).every((q) => q.narrativa === p.narrativa)) avisos.push(`${nombre(p)}: tercera narrativa «${p.narrativa}» seguida`);
  if (p.turno === 'reel' && p.fecha >= DESDE_TECNICA) {
    if (!TECNICAS.includes(p.tecnica)) errores.push(`${nombre(p)}: falta «tecnica» (${TECNICAS.join(', ')})`);
    if (turno.at(-1)?.tecnica === p.tecnica) avisos.push(`${nombre(p)}: misma técnica («${p.tecnica}») que el día anterior`);
    const semana = [...turno.slice(-6).filter((q) => q.fecha >= DESDE_TECNICA), p];
    if (semana.length === 7) {
      if (new Set(semana.map((q) => q.tecnica)).size < 4) avisos.push(`${nombre(p)}: menos de 4 técnicas distintas en 7 días`);
      if (semana.filter((q) => q.tecnica === '3d').length > 3) avisos.push(`${nombre(p)}: más de 3 videos 3D en 7 días`);
      if (semana.filter((q) => q.guion === 'dinamico').length < 2) avisos.push(`${nombre(p)}: menos de 2 guiones dinámicos en 7 días`);
      if (!semana.some((q) => q.caso)) avisos.push(`${nombre(p)}: ningún caso con nombre en 7 días`);
    }
  }
  if (p.turno === 'reel' && p.fecha >= DESDE_FORMATO) {
    if (!FORMATOS.includes(p.formato)) errores.push(`${nombre(p)}: falta «formato» (${FORMATOS.join(', ')})`);
    if (!VOCES.includes(p.voz)) errores.push(`${nombre(p)}: falta «voz» (${VOCES.join(', ')})`);
    if (p.duracion < cfg.duracion.min || p.duracion > cfg.duracion.max) errores.push(`${nombre(p)}: dura ${p.duracion} s (entre ${cfg.duracion.min} y ${cfg.duracion.max})`);
    if (p.formato !== 'clasico' && turno.at(-1)?.formato === p.formato) avisos.push(`${nombre(p)}: mismo formato («${p.formato}») que el día anterior`);
    const siete = [...turno.slice(-6).filter((q) => q.formato), p];
    if (siete.length === 7) {
      const nuevos = siete.filter((q) => q.formato !== 'clasico').length;
      if (nuevos < 2 || nuevos > 5) avisos.push(`${nombre(p)}: ${nuevos} formatos nuevos en 7 días (entre 2 y 5)`);
    }
  }
  if (p.fecha >= DESDE_COMUNIDAD) {
    if (!PROPOSITOS[p.proposito]) errores.push(`${nombre(p)}: falta «proposito» (${Object.keys(PROPOSITOS).join(', ')})`);
    if (!CIERRES.includes(p.cierre)) errores.push(`${nombre(p)}: falta «cierre» (${CIERRES.join(', ')})`);
    if (!RITMOS[p.ritmo]) errores.push(`${nombre(p)}: falta «ritmo» (${Object.keys(RITMOS).join(', ')})`);
    else if (previas.at(-1)?.ritmo === p.ritmo) avisos.push(`${nombre(p)}: mismo ritmo de edición que la publicación anterior (${p.ritmo})`);
    if (!(p.duracion > 0)) errores.push(`${nombre(p)}: falta «duracion» (segundos)`);
    const conRitmo = [...previas.slice(-9).filter((q) => q.ritmo), p];
    if (conRitmo.length === 10) {
      if (conRitmo.filter((q) => q.ritmo === p.ritmo).length > 3) avisos.push(`${nombre(p)}: ritmo ${p.ritmo} más de 3 veces en 10 publicaciones`);
      if (new Set(conRitmo.map((q) => q.ritmo)).size < 5) avisos.push(`${nombre(p)}: menos de 5 ritmos distintos en 10 publicaciones`);
      const ds = conRitmo.slice(-5).map((q) => q.duracion);
      if (Math.max(...ds) - Math.min(...ds) < 6) avisos.push(`${nombre(p)}: cinco publicaciones seguidas duran casi lo mismo`);
    }
    if (p.personaje && !['presentador', 'loop', 'duo'].includes(p.personaje)) errores.push(`${nombre(p)}: «personaje» desconocido (presentador, loop o duo)`);
    if (p.personaje && previas.slice(-4).some((q) => q.personaje)) avisos.push(`${nombre(p)}: el presentador o Loop ya aparecieron hace menos de cinco publicaciones`);
    if (p.serie && !SERIES.includes(p.serie)) errores.push(`${nombre(p)}: serie desconocida «${p.serie}»: sumala a estrategia/series.md y config.json`);
    if (p.seccion && !SECCIONES.includes(p.seccion)) errores.push(`${nombre(p)}: sección desconocida «${p.seccion}»: sumala a estrategia/series.md y config.json`);
    if (p.seccion && previas.slice(-3).some((q) => q.seccion === p.seccion)) avisos.push(`${nombre(p)}: la sección «${p.seccion}» salió hace menos de cuatro publicaciones`);
    if (p.proposito === 'venta' && previas.at(-1)?.proposito === 'venta') avisos.push(`${nombre(p)}: dos ventas directas seguidas`);
    if (p.cierre === 'solucion' && !p.solucion) errores.push(`${nombre(p)}: falta «solucion» (qué hace Ítera para resolverlo)`);
    if (SENTIMENTAL(p)) {
      const tres = [...previas.filter((q) => q.fecha >= DESDE_COMUNIDAD && SENTIMENTAL(q)).slice(-2), p];
      if (tres.length === 3 && tres.filter((q) => q.cierre === 'solucion').length < 2) avisos.push(`${nombre(p)}: menos de 2 de los últimos 3 sentimentales cierran con la solución`);
    }
    const diez = [...previas.slice(-9).filter((q) => q.proposito), p];
    if (diez.length === 10) {
      if (diez.filter(COMERCIAL).length > 4) avisos.push(`${nombre(p)}: más de 4 piezas de venta o proyecto en 10 publicaciones`);
      if (diez.filter((q) => q.proposito === 'venta').length > 3) avisos.push(`${nombre(p)}: más de 3 ventas directas en 10 publicaciones`);
      if (diez.filter((q) => q.cierre === 'consulta').length > 4) avisos.push(`${nombre(p)}: más de 4 cierres que piden una consulta en 10 publicaciones`);
      if (diez.filter((q) => ['consulta', 'solucion'].includes(q.cierre)).length > 6) avisos.push(`${nombre(p)}: más de 6 cierres comerciales (consulta o solución) en 10 publicaciones`);
      if (new Set(diez.map((q) => q.proposito)).size < 5) avisos.push(`${nombre(p)}: menos de 5 propósitos distintos en 10 publicaciones`);
      if (!diez.some((q) => q.cierre === 'logo')) avisos.push(`${nombre(p)}: ningún cierre solo con el logo en 10 publicaciones`);
    }
  }
  // Estrategia del 27/12/2026: categoría, objetivo, memoria editorial, tipo de gancho y puntaje.
  const ayer = previas.at(-1);
  if (!(p.categoria in cfg.categorias)) errores.push(`${nombre(p)}: falta «categoria» (${Object.keys(cfg.categorias).join(', ')})`);
  if (!cfg.objetivos.includes(p.objetivo)) errores.push(`${nombre(p)}: «objetivo» tiene que ser uno solo de: ${cfg.objetivos.join(', ')}`);
  for (const [campo, lista] of [['problema', mem.problemas], ['rubro', mem.rubros], ['emocion', mem.emociones]]) {
    if (!lista.includes(p[campo])) errores.push(`${nombre(p)}: «${campo}» fuera de la lista de config.json (${p[campo] ?? 'vacío'})`);
  }
  if (p.turno === 'reel' && p.fecha >= DESDE_MEMORIA) {
    if (!LENGUAJES.includes(p.lenguaje)) errores.push(`${nombre(p)}: falta «lenguaje» (${LENGUAJES.join(', ')})`);
    if (!plan.includes(p)) for (const c of ['escenario', 'camara', 'transicion', 'ganchoVisual']) if (!p[c]) errores.push(`${nombre(p)}: falta «${c}» (estrategia/memoria.md)`);
    const antes = previas.filter((q) => q.turno === 'reel').at(-1);
    if (p.lenguaje !== 'otro' && antes?.lenguaje === p.lenguaje) avisos.push(`${nombre(p)}: mismo lenguaje («${p.lenguaje}») que el día anterior: mirá los dos juntos`);
  }
  if (!p.beneficio) errores.push(`${nombre(p)}: falta «beneficio»`);
  const reels = previas.filter((q) => q.turno === 'reel');
  if (reels.length >= 3 && reels.slice(-3).every((q) => q.categoria === p.categoria)) avisos.push(`${nombre(p)}: cuarto Reel seguido de «${p.categoria}»`);
  if (reels.at(-1)?.emocion === p.emocion) avisos.push(`${nombre(p)}: misma emoción («${p.emocion}») que el día anterior`);
  for (const {grave, texto} of repeticiones(p, reels)) (grave && p.fecha >= DESDE_MEMORIA ? errores : avisos).push(`${nombre(p)}: ${texto}`);
  if (p.rubro !== 'general') {
    const {separacion, maximo30} = mem.mismoRubro;
    if (reels.slice(-separacion + 1).some((q) => q.rubro === p.rubro)) avisos.push(`${nombre(p)}: rubro «${p.rubro}» repetido en menos de ${separacion} días`);
    if (reels.slice(-29).filter((q) => q.rubro === p.rubro).length >= maximo30) avisos.push(`${nombre(p)}: más de ${maximo30} Reels de «${p.rubro}» en 30 días`);
  }
  const catorce = [...reels.slice(-13), p];
  if (p.fecha >= DESDE_MEMORIA && new Set(catorce.map((q) => q.emocion)).size < mem.emocionesMinimas14) avisos.push(`${nombre(p)}: menos de ${mem.emocionesMinimas14} emociones distintas en 14 días`);
  if (!cfg.tiposGancho.includes(p.tipoGancho)) errores.push(`${nombre(p)}: falta «tipoGancho» (${cfg.tiposGancho.join(', ')})`);
  else if (ayer?.tipoGancho === p.tipoGancho) avisos.push(`${nombre(p)}: mismo tipo de gancho («${p.tipoGancho}») que el día anterior`);
  if (p.serie && ayer?.serie === p.serie) avisos.push(`${nombre(p)}: serie «${p.serie}» dos días seguidos`);
  if (previas.length >= 2 && previas.slice(-2).every((q) => q.cierre === p.cierre)) avisos.push(`${nombre(p)}: tercer cierre «${p.cierre}» seguido`);
  try {
    if (puntos(p) < pisoDe(p)) errores.push(`${nombre(p)}: ${puntos(p)} puntos (mínimo ${pisoDe(p)} para ${p.categoria})`);
    for (const [c, min] of Object.entries(cfg.minimos)) if (p.estado !== 'programado' && p.estado !== 'publicado' && p.puntaje[c] < min) avisos.push(`${nombre(p)}: ${c} ${p.puntaje[c]}; hay que mejorarlo hasta ${min} antes de producir (estrategia/guion.md)`);
  } catch (e) { errores.push(e.message); }
  const area = (q) => q.servicio.split(':')[0];
  if (turno.length >= 2 && turno.slice(-2).every((q) => area(q) === area(p))) avisos.push(`${nombre(p)}: tercer video seguido de ${area(p)}`);
});

if (plan.length < 30) avisos.push(`El plan tiene ${plan.length} días: completalo hasta 30`);

// Mezcla de categorías y rubros en los próximos 30 días, y series sin episodios.
const mes = plan.slice(0, 30);
const pct = (k) => Math.round(100 * mes.filter((p) => p.categoria === k).length / mes.length);
const mezclaCategorias = Object.entries(cfg.categorias).map(([k, meta]) => {
  const dif = Math.abs(pct(k) - meta);
  const linea = `Mezcla: ${k} ${pct(k)} % (referencia ${meta} %)`;
  if (dif > cfg.margenAviso) avisos.push(linea);
  return `${k} ${pct(k)} % (referencia ${meta})`;
}).join(' · ');
const parte = (campo, k) => Math.round(100 * mes.filter((p) => p[campo] === k).length / mes.length);
const mezclaLenguajes = Object.entries(cfg.lenguajes).map(([k, ref]) => {
  if (ref && Math.abs(parte('lenguaje', k) - ref) > cfg.margenAviso) avisos.push(`Lenguajes: ${k} ${parte('lenguaje', k)} % (referencia ${ref} %)`);
  return `${k} ${parte('lenguaje', k)} %${ref ? ` (referencia ${ref})` : ''}`;
}).join(' · ');
if (Math.abs(parte('apuesta', 'nuevo') - cfg.experimentos) > cfg.margenAviso) avisos.push(`Experimentos: ${parte('apuesta', 'nuevo')} % (referencia ${cfg.experimentos} %)`);
const rubros = new Set(mes.map((p) => p.rubro).filter((r) => r && r !== 'general'));
if (rubros.size < mem.rubrosMinimos30) errores.push(`Solo ${rubros.size} rubros distintos en 30 días (mínimo ${mem.rubrosMinimos30})`);
if (!mes.some((p) => p.formato === 'marca')) avisos.push('Ninguna historia real verificada (formato «marca») en 30 días');
for (const s of SERIES) if (mes.filter((p) => p.serie === s).length < 2) avisos.push(`La serie «${s}» tiene menos de dos episodios en 30 días`);

const dia = (f) => new Date(f + 'T12:00:00Z').toLocaleDateString('es-AR', {weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'});
const mezcla = Object.entries(plan.reduce((a, p) => ({...a, [p.proposito]: (a[p.proposito] ?? 0) + 1}), {})).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${PROPOSITOS[e] ?? e} ${n}`).join(' · ');
writeFileSync(raiz + 'PLAN-30-DIAS.md', [
  '# Plan de Reels de las 12:00', '',
  '<!-- Generado por scripts/contenido/revisar.mjs a partir de planificacion.json. No editar a mano. -->', '',
  'Es una guía móvil: antes de producir cada video se comparan tres propuestas y puede ganar otra.', '', '**Mezcla:** ' + mezclaCategorias, '', `**Rubros:** ${[...rubros].sort().join(', ')}`, '', '**Para qué sirve cada pieza:** ' + mezcla, '', '**Lenguajes:** ' + mezclaLenguajes, '',
  '| Día | Video | Categoría | Objetivo | Rubro | Problema | Emoción | Formato | Lenguaje | Ritmo | Idea | Cierre | Puntos |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...plan.map((p) => `| ${dia(p.fecha)} | **${p.titulo}** | ${p.categoria} | ${p.objetivo} | ${p.rubro} | ${p.problema} | ${p.emocion} | ${p.formato ?? ''} | ${p.lenguaje ?? ''} | ${RITMOS[p.ritmo]}, ${p.duracion} s | ${p.concepto}${p.personaje ? ` (con ${p.personaje === 'loop' ? 'Loop' : p.personaje === 'duo' ? 'el presentador y Loop' : 'el presentador'})` : ''} | ${p.cta} | ${puntos(p)} |`), '',
].join('\n'));

// Toda pieza que pide comentar una palabra tiene su respuesta automática cargada (comentarios.json).
const respuestas = leer('comentarios.json').palabras;
for (const d of readdirSync(raiz + 'queue').filter((x) => x >= '2026-12-28')) for (const t of ['reel.txt', 'post.txt']) {
  const f = `${raiz}queue/${d}/${t}`;
  if (!existsSync(f)) continue;
  for (const [, palabra] of readFileSync(f, 'utf8').matchAll(/coment[áa](?:me|nos)? «([^»]+)»/gi)) {
    if (!respuestas.some((r) => r.palabra === palabra.toLowerCase() && r.dias?.includes(d))) errores.push(`${d} ${t}: pide comentar «${palabra}» y no hay respuesta en comentarios.json`);
  }
}

avisos.forEach((a) => console.log('aviso: ' + a));
errores.forEach((e) => console.log('ERROR: ' + e));
console.log(`${historial.length} producciones, ${plan.length} planificadas: ${errores.length} errores, ${avisos.length} avisos`);
process.exit(errores.length ? 1 : 0);
