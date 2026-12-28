// Tarea diaria: arma y publica el Reel y la publicación del día que estén en queue/AAAA-MM-DD/.
//   queue/AAAA-MM-DD/reel.json + reel.txt   (escenas del Reel + texto de la publicación)
//   queue/AAAA-MM-DD/carrusel-1.jpg… o post.jpg + post.txt (publicación del feed, 19:00, tres o cuatro por semana)
//   queue/AAAA-MM-DD/reel2.json + reel2.txt (segundo Reel, a la noche: apagado desde el 26/12/2026, solo con REELS_POR_DIA=2)
//   queue/AAAA-MM-DD/portada.jpg           (portada del Reel de las 12:00: scripts/portada.mjs)
//   queue/AAAA-MM-DD/reel3.json + reel3.txt (tercer Reel, se publica a la tarde, 16:00)
//   queue/AAAA-MM-DD/historia1.jpg o .mp4…       (historias, 1080×1920, sin stickers: 9:00, 12:00 y 19:00, según historias/DIA.json)
// SLOT=manana: historias. SLOT=mediodia: historias y Reel. SLOT=noche: publicación del feed e historias.
// Publica solo si AUTO_PUBLISH=true. Si no, arma todo y no sube nada (modo prueba).
import {existsSync, mkdirSync, copyFileSync, appendFileSync, readFileSync, writeFileSync, readdirSync, rmSync} from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {aprobada, historias, laminas} from './contenido/feed.mjs';

const run = (cmd, args, env = {}) => execFileSync(cmd, args, {stdio: 'inherit', env: {...process.env, ...env}});
const day = process.env.DAY || new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const dir = `queue/${day}`;
const publish = process.env.AUTO_PUBLISH === 'true';
const yes = publish ? ['--yes'] : [];
const chrome = process.env.CHROME_PATH ? [`--browser-executable=${process.env.CHROME_PATH}`] : [];
const repo = process.env.GITHUB_REPOSITORY || 'LucasCein/itera-instagram';
const branch = process.env.GITHUB_REF_NAME || 'main';
// Commit bajado de verdad (puede ser más nuevo que GITHUB_SHA si la corrida esperó a otra). Se lee antes de registrar nada.
const commit = process.env.GITHUB_ACTIONS ? execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim() : branch;
console.log(`Día ${day} · ${publish ? 'PUBLICANDO' : 'modo prueba'}`);
run('node', ['scripts/check.mjs']);
if (!existsSync(dir)) { console.log(`No hay contenido en ${dir}. Nada que hacer.`); process.exit(0); }
const log = [];
// Turno: si no viene, se deduce de la hora de Argentina (antes de 11:30 = mañana, antes de 14 = mediodía, antes de 17:30 = tarde, después = noche).
const hourAR = Number(new Intl.DateTimeFormat('en-US', {timeZone: 'America/Argentina/Buenos_Aires', hour: 'numeric', hourCycle: 'h23'}).format(new Date()));
const minAR = hourAR * 60 + Number(new Intl.DateTimeFormat('en-US', {timeZone: 'America/Argentina/Buenos_Aires', minute: 'numeric'}).format(new Date()));
const slot = process.env.SLOT || (minAR < 11 * 60 + 30 ? 'manana' : minAR < 14 * 60 ? 'mediodia' : minAR < 17 * 60 + 30 ? 'tarde' : 'noche');
// Evita publicar dos veces lo mismo (hay corridas de respaldo por si GitHub atrasa el horario).
const done = existsSync('published.md') ? readFileSync('published.md', 'utf8').split('\n') : [];
const already = (name) => done.some((l) => l === `- ${day} ${name}` || l.startsWith(`- ${day} ${name}:`));
const record = (line) => {
  log.push(line);
  if (!publish) return;
  appendFileSync('published.md', line + '\n');
  run('git', ['add', 'published.md']);
  run('git', ['commit', '-m', `Publicado: ${line.slice(2, 40)}`]);
  run('git', ['pull', '--rebase', '-q']);
  run('git', ['push']);
};
console.log('Turno:', slot);
// GitHub a veces arranca los horarios con muchas horas de atraso: si una corrida programada llega fuera de horario, no publica.
if (process.env.GITHUB_EVENT_NAME === 'schedule' && !(hourAR >= 9 && hourAR < 11) && !(hourAR >= 12 && hourAR < 14) && !(hourAR >= 19 && hourAR < 22)) {
  console.log(`Corrida programada fuera de horario (${hourAR} h en Argentina): no publico nada.`);
  process.exit(0);
}

// 1. Publicación del feed, a las 19:00 (estrategia/publicaciones.md): carrusel-1.jpg, carrusel-2.jpg… o post.jpg, con post.txt.
// Va separada del Reel de las 12:00 para que no compitan. Solo sale lo revisado (revisar-feed.mjs DIA --aprobar); la vista previa valida también lo que falta aprobar.
// Si falla, avisa y sigue con las historias; como no queda registrada, la corrida de respaldo la vuelve a intentar.
const enCola = (f) => `https://raw.githubusercontent.com/${repo}/${commit}/${dir}/${f}`; // con el commit exacto no hay caché vieja
const modoIG = publish ? '--yes' : process.env.IG_ACCESS_TOKEN ? '--validar' : null;
const intentar = (nombre, args, registro) => {
  try {
    run('node', [...args, ...(modoIG ? [modoIG] : [])]);
  } catch (e) {
    console.log(`::error::Falló ${nombre} del ${day}: ${e.message}`);
    return;
  }
  record(registro);
};
if (slot === 'noche') {
  const tapas = laminas(day);
  const piezas = tapas.length ? tapas : existsSync(`${dir}/post.jpg`) ? ['post.jpg'] : [];
  if (already('imagen') || already('carrusel')) console.log('La publicación de hoy ya salió.');
  else if (!piezas.length) console.log('Hoy no hay publicación en el feed.');
  else if (publish && !aprobada(day, ...piezas, 'post.txt')) console.log(`::error::La publicación de ${day} no está revisada o cambió después de la revisión: no la publico.`);
  else if (tapas.length) intentar('el carrusel', ['scripts/publicar-carrusel.mjs', `${dir}/post.txt`, ...tapas.map(enCola)], `- ${day} carrusel`);
  else intentar('la imagen', ['scripts/publish.mjs', 'image', enCola('post.jpg'), `${dir}/post.txt`], `- ${day} imagen: ${enCola('post.jpg')}`);
}

// 2. Historias (estrategia/historias.md): salen a la mañana, al mediodía y a la noche según el "cuando" de historias/DIA.json.
// Si la corrida de la mañana no llegó, las suyas salen con las del mediodía.
const turnos = slot === 'mediodia' ? ['manana', 'mediodia'] : [slot];
const deEsteTurno = historias(day).filter((h) => turnos.includes(h.turno));
if (!deEsteTurno.length) console.log(`${slot === 'tarde' ? '' : '::warning::'}No hay historias de ${day} para este turno.`);
for (const h of deEsteTurno) {
  if (already(h.nombre)) console.log(`${h.nombre} de hoy ya estaba publicada.`);
  else if (publish && !aprobada(day, h.archivo)) console.log(`::error::${h.archivo} de ${day} no está revisada o cambió después de la revisión: no la publico.`);
  else intentar(h.nombre, ['scripts/publish.mjs', 'story', h.archivo.endsWith('.mp4') ? `${dir}/${h.archivo}` : enCola(h.archivo)], `- ${day} ${h.nombre}`);
}

// 3. Reel
// Si la portada no entra, Instagram usa el mismo cuadro del video con el que se hizo (en milisegundos).
const cuadroPortada = (dia, nombre) => {
  const seg = nombre === 'reel' && existsSync('historias/portadas.json') ? JSON.parse(readFileSync('historias/portadas.json', 'utf8'))[dia]?.seg : null;
  return String(Math.round((seg ?? 1.8) * 1000));
};
async function reel(name, idx) {
  if (already(name)) { console.log(`${name} de hoy ya estaba publicado.`); return; }
  // Video ya producido (estándar audiovisual): queue/DIA/reel.mp4 (12:00, completo) y reel2.mp4 (19:00, versión corta),
  // cada uno con su .txt. Se publica tal cual, sin renderizar.
  if (existsSync(`${dir}/${name}.mp4`)) {
    // Revisión (scripts/calidad.py): un Reel rechazado no sale. Si falta la revisión o el video cambió, sale pero avisa.
    if (name === 'reel') {
      const c = existsSync(`${dir}/calidad.json`) ? JSON.parse(readFileSync(`${dir}/calidad.json`, 'utf8')) : null;
      if (c?.aprobado === false) { console.log(`::error::El Reel de ${day} está rechazado en la revisión (${c.nota}): no lo publico.`); return; }
      if (c?.aprobado !== true) console.log(`::warning::El Reel de ${day} no tiene la revisión aprobada (scripts/calidad.py).`);
    }
    const txt = existsSync(`${dir}/${name}.txt`) ? `${dir}/${name}.txt` : `${dir}/reel.txt`;
    console.log(`Publicando video producido: ${dir}/${name}.mp4`);
    mkdirSync('out', {recursive: true});
    copyFileSync(`${dir}/${name}.mp4`, `out/${day}-${name}.mp4`); // así también queda para TikTok
    // Portada elegida (scripts/portada.mjs): portada.jpg para el Reel de las 12:00, portada2.jpg para el de las 19:00.
    const tapa = `${dir}/${name === 'reel' ? 'portada' : name.replace('reel', 'portada')}.jpg`;
    const PORTADA = existsSync(tapa) ? `https://raw.githubusercontent.com/${repo}/${commit}/${tapa}` : '';
    const modo = publish ? '--yes' : process.env.IG_ACCESS_TOKEN ? '--validar' : null;
    run('node', ['scripts/publish.mjs', 'reel', `${dir}/${name}.mp4`, txt, ...(modo ? [modo] : [])], {PORTADA, MINIATURA: cuadroPortada(day, name)});
    record(`- ${day} ${name}`);
    return;
  }
  // La plantilla vieja (JSON renderizado acá) quedó apagada desde el 21/12: Lucas quiere solo videos con el estándar nuevo.
  // Para volver a usarla: variable PLANTILLA=true.
  // Excepción (Lucas, 21/12): el Reel de las 19:00 (reel2) sin mp4 producido se renderiza en el nivel intermedio (ver abajo).
  if (process.env.PLANTILLA !== 'true' && name !== 'reel2') { console.log(`No hay ${name}.mp4 producido para ${day}: no publico Reel en este turno.`); return; }
  if (!existsSync(`${dir}/${name}.json`)) return;
  let props = `${dir}/${name}.json`;
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.ELEVENLABS_API_KEY || process.env.AZURE_SPEECH_KEY) {
    run('node', ['scripts/voice.mjs', props]);
    props = `${dir}/${name}.voiced.json`;
  } else {
    console.log('Sin clave de voz: el Reel sale sin voz.');
  }
  const pr = JSON.parse(readFileSync(props, 'utf8'));
  const n = Math.floor(Date.parse(day) / 86400000) * 3 + idx;
  const mp4 = `out/${day}-${name}.mp4`;
  let pro = process.env.PRO !== 'false';
  if (pro) try {
    // Reel premium (plantilla de calidad agencia, 60 fps): mismos guiones, escenas rediseñadas.
    // Formato (rota para que los Reels no se vean iguales): solo Loop, sin personajes, solo presentador, Loop + presentador.
    // Loop y el presentador son personajes 3D (src/loop). Con FORMAT=... se fuerza uno (vistas previas).
    // Lucas (21/12): el presentador y Loop aparecen muy de vez en cuando; la mayoría sale sin personajes.
    // n avanza 3 por día: en 14 días hay 1 Reel con presentador, 1 con Loop y 1 con los dos.
    const rueda = Array(14).fill('pantalla'); rueda[0] = 'presentador'; rueda[5] = 'loop'; rueda[10] = 'duo';
    // Desde el 28/12 los personajes aparecen donde pegan con el video (Lucas, 22/12), no por turno: "personaje" en el JSON
    // ("presentador", "loop" o "duo"), que sale de la fila del plan. Sin ese campo, el Reel va sin personajes.
    const elegido = ['presentador', 'loop', 'duo'].includes(pr.personaje) ? pr.personaje : 'pantalla';
    pr.format = process.env.FORMAT || (pr.personaje || day >= '2026-12-28' ? elegido : rueda[n % 14]);
    // Nivel intermedio (Lucas, 21/12): el Reel de las 19:00 usa sets fotorrealistas de Blender (public/sets) con la
    // interfaz proyectada sobre el teléfono o la laptop del set. NIVEL=plantilla vuelve a la plantilla anterior.
    if (name === 'reel2' && process.env.NIVEL !== 'plantilla') pr.nivel = 'intermedio';
    // Banda sonora original (música + efectos sincronizados, baja sola cuando habla la voz).
    const bed = `audio/${day}-${name}-bed.wav`;
    const tmp = props.replace(/\.json$/, '.pro.json');
    writeFileSync(tmp, JSON.stringify(pr));
    run('node', ['scripts/pro/sound.mjs', tmp, `public/${bed}`, `${day}-${name}`]);
    pr.bed = bed;
    writeFileSync(tmp, JSON.stringify(pr));
    console.log('Reel premium · Formato:', pr.format);
    const raw = mp4.replace(/\.mp4$/, '.raw.mp4');
    run('npx', ['remotion', 'render', 'src/index.ts', 'ReelPro', raw, `--props=${tmp}`, '--crf=16', '--audio-bitrate=256k', '--gl=swangle', ...chrome]);
    // Terminación para Instagram: volumen estándar, color en rango de video y arranque rápido. Volumen fijo de punta a punta:
    // loudnorm en una pasada levantaba la música en cada pausa de la voz.
    const medida = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-vn', '-af', 'ebur128', '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 27}).stderr || '';
    const lufs = Number([...medida.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1] ?? -14);
    run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high',
      '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-af', `volume=${(-14.5 - lufs).toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', mp4]);
    rmSync(raw, {force: true});
  } catch (e) {
    // Si la plantilla premium falla, no se pierde el día: se arma con la plantilla clásica.
    console.log('⚠️  Falló el Reel premium, uso la plantilla clásica:', e.message);
    pro = false;
  }
  if (!pro) {
    // Música de fondo: si el Reel no eligió una, rota entre las bases propias (scripts/estudio/bases.py).
    if (!pr.music) {
      const tracks = readdirSync('public/music').filter((f) => f.startsWith('base-') && f.endsWith('.mp3')).sort();
      pr.music = `music/${tracks[n % tracks.length]}`;
      props = props.replace(/\.json$/, '.music.json');
      writeFileSync(props, JSON.stringify(pr));
    }
    // Estilo visual: si el Reel no eligió uno, rota entre los 5 looks para que no se vean todos iguales.
    if (pr.look === undefined) {
      pr.look = (n * 3 + 1) % 5;
      props = props.replace(/(\.music)?\.json$/, '.look.json');
      writeFileSync(props, JSON.stringify(pr));
    }
    // Formato: rota entre pantalla (sin personaje) y presentador. 3 de cada 5 sin personaje. (podcast queda disponible pero fuera de la rotación: Lucas lo prefiere tipo vendedor).
    if (process.env.FORMAT) pr.format = process.env.FORMAT; // para vistas previas
    if (pr.format === undefined) {
      // Si ya está el vendedor hecho con IA (public/character/base.png), abre y cierra el video ('guia').
      const guia = existsSync('public/character/base.png');
      pr.format = [guia ? 'guia' : 'presentador', 'pantalla', 'pantalla', guia ? 'guia' : 'presentador', 'pantalla'][n % 5];
      props = props.replace(/(\.music|\.look)?\.json$/, '.fmt.json');
      writeFileSync(props, JSON.stringify(pr));
    }
    if (pr.format === 'guia' && !pr.character) {
      if (existsSync('public/character/base.png')) {
        pr.character = {base: 'character/base.png', logo: {x: 0.55, y: 0.43, w: 0.09}};
        for (const v of ['a', 'o', 'blink']) if (existsSync(`public/character/${v}.png`)) pr.character[v] = `character/${v}.png`;
      } else pr.format = 'presentador';
      props = props.replace(/(\.music|\.look|\.fmt)?\.json$/, '.char.json');
      writeFileSync(props, JSON.stringify(pr));
    }
    console.log('Música:', pr.music, '· Estilo:', pr.look, '· Formato:', pr.format);
    run('npx', ['remotion', 'render', 'src/index.ts', 'Reel', mp4, `--props=${props}`, ...chrome]);
  }
  run('node', ['scripts/publish.mjs', 'reel', mp4, `${dir}/${name}.txt`, ...yes]);
  record(`- ${day} ${name}`);
}
if (slot === 'manana') console.log('A la mañana salen solo historias.');
else if (slot === 'mediodia') await reel('reel', 0);
else if (slot === 'tarde') await reel('reel3', 2);
// Lucas (26/12/2026): un solo Reel por día, el de las 12:00. A la noche salen la publicación y las historias. Para volver a dos: variable REELS_POR_DIA=2.
else if (process.env.REELS_POR_DIA === '2') await reel('reel2', 1);
else console.log('Un Reel por día: a la noche salen la publicación y las historias.');

console.log(log.length ? log.join('\n') : 'Nada nuevo para publicar.');
