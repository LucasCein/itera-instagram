// Control de repetición de contenidos (reglas en CLAUDE.md, «Reglas contra la repetición»).
//   node scripts/contenido/revisar.mjs            revisa historial + plan y regenera PLAN-30-DIAS.md
//   node scripts/contenido/revisar.mjs --ultimas  muestra las últimas 20 producciones
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const leer = (f) => JSON.parse(readFileSync(raiz + f, 'utf8'));
const historial = leer('historial-contenidos.json').producciones;
const plan = leer('planificacion.json').plan;
// Plan propio del Reel de las 19:00 (nivel intermedio); se controla junto con el de las 12:00.
const plan2 = existsSync(raiz + 'planificacion-reel2.json') ? leer('planificacion-reel2.json').plan : [];

const ESTILOS = ['motion-tech', 'editorial', '3d-conceptual', 'cine', 'personajes', 'experimental', 'showcase'];
const CAMPOS = ['fecha', 'turno', 'titulo', 'estilo', 'servicio', 'publico', 'objetivo', 'concepto', 'gancho', 'mensaje',
  'narrativa', 'direccionArtistica', 'musica', 'cta', 'referencias'];
// El control entró en vigencia con este pedido; lo publicado antes queda solo como antecedente.
const DESDE = '2026-12-22';
// La técnica es cómo está hecha la animación. Desde el 29/12 cambia todos los días (Lucas: «el estilo me refiero a la animación en sí»).
const TECNICAS = ['3d', 'collage-foto', 'ilustracion-2d', 'tipografia', 'papel-stop-motion', 'pantallas', 'trazo'];
const DESDE_TECNICA = '2026-12-29';

// Comunidad antes que venta (Lucas, 22/12/2026): para qué sirve la pieza, a qué serie pertenece y cómo termina.
const PROPOSITOS = {emocional: 'Emocional', cotidiano: 'Vida de dueño', humor: 'Humor', consejo: 'Consejo tecnológico', idea: 'Idea práctica', educativo: 'Educativo',
  crecimiento: 'Crecimiento', proyecto: 'Proyecto real', detras: 'Ítera por dentro', venta: 'Venta directa'};
const SERIES = ['Detrás del mostrador', 'Diccionario de mostrador', 'Lo resolvés hoy', 'En criollo', 'La primera vez', 'Puertas adentro', 'La cuadra'];
// Formatos nuevos con potencial viral (Lucas, 26/12/2026): se suman a los de siempre («clasico»), no los reemplazan.
const FORMATOS = ['clasico', 'historia', 'comparacion', 'humor', 'desafio', 'transformacion', 'emocional', 'cliente', 'marca', 'futuro', 'personajes'];
const VOCES = ['off', 'dialogo', 'sin-voz'];
const DESDE_FORMATO = '2027-01-15';
const CIERRES = ['logo', 'pregunta', 'guardar', 'compartir', 'seguir', 'consulta', 'solucion'];
// Los sentimentales cierran con lo que haría Ítera (Lucas, 23/12/2026): al menos 2 de cada 3.
const SENTIMENTAL = (p) => ['emocional', 'cotidiano', 'crecimiento'].includes(p.proposito);
// Ritmo de edición (Lucas, 22/12/2026): la edición rápida es una alternativa, no una obligación. Se controla la variedad.
const RITMOS = {retencion: 'Rápido', 'tech-fluido': 'Tecnológico fluido', 'cine-emocional': 'Cine emocional', 'educativo-agil': 'Educativo ágil',
  '3d-hipnotico': '3D hipnótico', 'editorial-minimal': 'Editorial minimalista', 'humor-corte': 'Humor con corte', progresivo: 'Progresivo'};
const COMERCIAL = (p) => p.proposito === 'venta' || p.proposito === 'proyecto';
const DESDE_COMUNIDAD = '2027-01-03';

if (process.argv.includes('--ultimas')) {
  for (const p of historial.slice(-20)) {
    console.log(`${p.fecha} ${p.turno.padEnd(5)} ${p.estilo.padEnd(13)} ${p.titulo}\n    ${p.proposito ? PROPOSITOS[p.proposito] + (p.serie ? ` (${p.serie})` : '') + ' · ' : ''}${p.servicio} · ${p.publico} · ${p.objetivo} · ${p.narrativa}\n    Gancho: ${p.gancho}\n    Mensaje: ${p.mensaje}`);
  }
  process.exit(0);
}

const VACIAS = new Set('para como esta este esto pero cuando donde desde sobre entre tiene hace solo sola todo toda todos cada quien negocio tu'.split(' '));
const palabras = (t) => new Set(
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !VACIAS.has(w)),
);
const parecido = (a, b) => {
  const [x, y] = [palabras(a), palabras(b)];
  if (!x.size || !y.size) return 0;
  const comunes = [...x].filter((w) => y.has(w)).length;
  // Piso de 5: dos palabras en común en una frase muy corta no son una repetición.
  return comunes / Math.max(5, Math.min(x.size, y.size));
};

const errores = [];
const avisos = [];
const todas = [...historial, ...plan, ...plan2].sort((a, b) => (a.fecha + a.turno).localeCompare(b.fecha + b.turno));
const nombre = (p) => `${p.fecha} ${p.turno} «${p.titulo}»`;

const vistas = new Set();
todas.forEach((p, i) => {
  for (const c of CAMPOS) if (p[c] === undefined || p[c] === '') errores.push(`${nombre(p)}: falta «${c}»`);
  if (!ESTILOS.includes(p.estilo)) errores.push(`${nombre(p)}: estilo desconocido «${p.estilo}»`);
  const clave = p.fecha + p.turno;
  if (vistas.has(clave)) errores.push(`${nombre(p)}: fecha y turno repetidos`);
  vistas.add(clave);
  if (p.fecha < DESDE || p.excepcion) return;

  const previas = todas.slice(0, i);
  // Los turnos se controlan juntos: es el orden en que los ve quien sigue la cuenta.
  if (previas.length >= 2 && previas.slice(-2).every((q) => q.estilo === p.estilo)) {
    errores.push(`${nombre(p)}: tercer «${p.estilo}» consecutivo`);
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
    if (turno.at(-1)?.tecnica === p.tecnica) errores.push(`${nombre(p)}: misma técnica («${p.tecnica}») que el día anterior`);
    const semana = [...turno.slice(-6).filter((q) => q.fecha >= DESDE_TECNICA), p];
    if (semana.length === 7) {
      if (new Set(semana.map((q) => q.tecnica)).size < 4) errores.push(`${nombre(p)}: menos de 4 técnicas distintas en 7 días`);
      if (semana.filter((q) => q.tecnica === '3d').length > 3) errores.push(`${nombre(p)}: más de 3 videos 3D en 7 días`);
      if (semana.filter((q) => q.guion === 'dinamico').length < 2) avisos.push(`${nombre(p)}: menos de 2 guiones dinámicos en 7 días`);
      if (!semana.some((q) => q.caso)) avisos.push(`${nombre(p)}: ningún caso con nombre en 7 días`);
    }
  }
  if (p.turno === 'reel' && p.fecha >= DESDE_FORMATO) {
    if (!FORMATOS.includes(p.formato)) errores.push(`${nombre(p)}: falta «formato» (${FORMATOS.join(', ')})`);
    if (!VOCES.includes(p.voz)) errores.push(`${nombre(p)}: falta «voz» (${VOCES.join(', ')})`);
    if (p.duracion < 8 || p.duracion > 60) errores.push(`${nombre(p)}: dura ${p.duracion} s (entre 8 y 60)`);
    if (p.formato !== 'clasico' && turno.at(-1)?.formato === p.formato) errores.push(`${nombre(p)}: mismo formato («${p.formato}») que el día anterior`);
    const siete = [...turno.slice(-6).filter((q) => q.formato), p];
    if (siete.length === 7) {
      const nuevos = siete.filter((q) => q.formato !== 'clasico').length;
      if (nuevos < 2 || nuevos > 5) errores.push(`${nombre(p)}: ${nuevos} formatos nuevos en 7 días (entre 2 y 5)`);
    }
  }
  if (p.fecha >= DESDE_COMUNIDAD) {
    if (!PROPOSITOS[p.proposito]) errores.push(`${nombre(p)}: falta «proposito» (${Object.keys(PROPOSITOS).join(', ')})`);
    if (!CIERRES.includes(p.cierre)) errores.push(`${nombre(p)}: falta «cierre» (${CIERRES.join(', ')})`);
    if (!RITMOS[p.ritmo]) errores.push(`${nombre(p)}: falta «ritmo» (${Object.keys(RITMOS).join(', ')})`);
    else if (previas.at(-1)?.ritmo === p.ritmo) errores.push(`${nombre(p)}: mismo ritmo de edición que la publicación anterior (${p.ritmo})`);
    if (!(p.duracion > 0)) errores.push(`${nombre(p)}: falta «duracion» (segundos)`);
    const conRitmo = [...previas.slice(-9).filter((q) => q.ritmo), p];
    if (conRitmo.length === 10) {
      if (conRitmo.filter((q) => q.ritmo === p.ritmo).length > 3) errores.push(`${nombre(p)}: ritmo ${p.ritmo} más de 3 veces en 10 publicaciones`);
      if (new Set(conRitmo.map((q) => q.ritmo)).size < 5) errores.push(`${nombre(p)}: menos de 5 ritmos distintos en 10 publicaciones`);
      const ds = conRitmo.slice(-5).map((q) => q.duracion);
      if (Math.max(...ds) - Math.min(...ds) < 6) avisos.push(`${nombre(p)}: cinco publicaciones seguidas duran casi lo mismo`);
    }
    if (p.personaje && !['presentador', 'loop', 'duo'].includes(p.personaje)) errores.push(`${nombre(p)}: «personaje» desconocido (presentador, loop o duo)`);
    if (p.personaje && previas.slice(-4).some((q) => q.personaje)) avisos.push(`${nombre(p)}: el presentador o Loop ya aparecieron hace menos de cinco publicaciones`);
    if (p.serie && !SERIES.includes(p.serie)) avisos.push(`${nombre(p)}: serie nueva «${p.serie}»: sumala a CLAUDE.md y a revisar.mjs`);
    if (p.serie && previas.slice(-3).some((q) => q.serie === p.serie)) errores.push(`${nombre(p)}: la serie «${p.serie}» salió hace menos de cuatro publicaciones`);
    if (p.proposito === 'venta' && previas.at(-1)?.proposito === 'venta') errores.push(`${nombre(p)}: dos ventas directas seguidas`);
    if (p.cierre === 'solucion' && !p.solucion) errores.push(`${nombre(p)}: falta «solucion» (qué hace Ítera para resolverlo)`);
    if (SENTIMENTAL(p)) {
      const tres = [...previas.filter((q) => q.fecha >= DESDE_COMUNIDAD && SENTIMENTAL(q)).slice(-2), p];
      if (tres.length === 3 && tres.filter((q) => q.cierre === 'solucion').length < 2) errores.push(`${nombre(p)}: menos de 2 de los últimos 3 sentimentales cierran con la solución`);
    }
    const diez = [...previas.slice(-9).filter((q) => q.proposito), p];
    if (diez.length === 10) {
      if (diez.filter(COMERCIAL).length > 4) errores.push(`${nombre(p)}: más de 4 piezas de venta o proyecto en 10 publicaciones`);
      if (diez.filter((q) => q.proposito === 'venta').length > 3) errores.push(`${nombre(p)}: más de 3 ventas directas en 10 publicaciones`);
      if (diez.filter((q) => q.cierre === 'consulta').length > 4) errores.push(`${nombre(p)}: más de 4 cierres que piden una consulta en 10 publicaciones`);
      if (diez.filter((q) => ['consulta', 'solucion'].includes(q.cierre)).length > 6) errores.push(`${nombre(p)}: más de 6 cierres comerciales (consulta o solución) en 10 publicaciones`);
      if (new Set(diez.map((q) => q.proposito)).size < 5) errores.push(`${nombre(p)}: menos de 5 propósitos distintos en 10 publicaciones`);
      if (!diez.some((q) => q.cierre === 'logo')) avisos.push(`${nombre(p)}: ningún cierre solo con el logo en 10 publicaciones`);
    }
  }
  const area = (q) => q.servicio.split(':')[0];
  if (turno.length >= 2 && turno.slice(-2).every((q) => area(q) === area(p))) avisos.push(`${nombre(p)}: tercer video seguido de ${area(p)}`);
});

if (plan.length < 30) avisos.push(`El plan tiene ${plan.length} días: completalo hasta 30`);
if (plan2.length && plan2.length < 30) avisos.push(`El plan de las 19:00 tiene ${plan2.length} días: completalo hasta 30`);

const NOMBRES = {'motion-tech': 'Motion tecnológico', editorial: 'Editorial', '3d-conceptual': '3D conceptual', cine: 'Cinematográfico', personajes: 'Personajes', experimental: 'Experimental', showcase: 'Proyecto real'};
const dia = (f) => new Date(f + 'T12:00:00Z').toLocaleDateString('es-AR', {weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'});
const mezcla = Object.entries([...plan, ...plan2].reduce((a, p) => ({...a, [p.proposito]: (a[p.proposito] ?? 0) + 1}), {})).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${PROPOSITOS[e] ?? e} ${n}`).join(' · ');
const cuenta = Object.entries(plan.reduce((a, p) => ({...a, [p.estilo]: (a[p.estilo] ?? 0) + 1}), {})).map(([e, n]) => `${NOMBRES[e]} ${n}`).join(' · ');
writeFileSync(raiz + 'PLAN-30-DIAS.md', [
  '# Plan de Reels de las 12:00', '',
  '<!-- Generado por scripts/contenido/revisar.mjs a partir de planificacion.json. No editar a mano. -->', '',
  'Es una guía móvil: antes de producir cada video se comparan tres propuestas y puede ganar otra.', '', '**Para qué sirve cada pieza (los dos turnos):** ' + mezcla, '', '**Estilos de las 12:00:** ' + cuenta, '',
  '| Día | Video | Formato | Para qué | Serie | Técnica | Ritmo | Idea | Cierre |', '|---|---|---|---|---|---|---|---|---|',
  ...plan.map((p) => `| ${dia(p.fecha)} | **${p.titulo}** | ${p.formato ?? ''} | ${PROPOSITOS[p.proposito]} | ${p.serie ?? ''} | ${p.tecnica ?? ''} | ${RITMOS[p.ritmo]}, ${p.duracion} s | ${p.concepto}${p.personaje ? ` (con ${p.personaje === 'loop' ? 'Loop' : p.personaje === 'duo' ? 'el presentador y Loop' : 'el presentador'})` : ''} | ${p.cta} |`), '',
  ...(plan2.length ? ['## Reel de las 19:00 (nivel intermedio)', '', 'Plan aparte en planificacion-reel2.json; la tarea semanal escribe los reel2.json a partir de acá.', '',
    '| Día | Video | Para qué | Serie | Estilo | Ritmo | Idea | Cierre |', '|---|---|---|---|---|---|---|---|',
    ...plan2.map((p) => `| ${dia(p.fecha)} | **${p.titulo}** | ${PROPOSITOS[p.proposito]} | ${p.serie ?? ''} | ${NOMBRES[p.estilo]} | ${RITMOS[p.ritmo]}, ${p.duracion} s | ${p.concepto}${p.personaje ? ` (con ${p.personaje === 'loop' ? 'Loop' : p.personaje === 'duo' ? 'el presentador y Loop' : 'el presentador'})` : ''} | ${p.cta} |`), ''] : []),
].join('\n'));

avisos.forEach((a) => console.log('aviso: ' + a));
errores.forEach((e) => console.log('ERROR: ' + e));
console.log(`${historial.length} producciones, ${plan.length} planificadas a las 12:00 y ${plan2.length} a las 19:00: ${errores.length} errores, ${avisos.length} avisos`);
process.exit(errores.length ? 1 : 0);
