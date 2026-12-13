// Tarea diaria: arma y publica el Reel y la publicación del día que estén en queue/AAAA-MM-DD/.
//   queue/AAAA-MM-DD/reel.json + reel.txt   (escenas del Reel + texto de la publicación)
//   queue/AAAA-MM-DD/post.json + post.txt   (diseño de la imagen + texto)
// Publica solo si AUTO_PUBLISH=true. Si no, arma todo y no sube nada (modo prueba).
import {existsSync, mkdirSync, appendFileSync, readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const run = (cmd, args, env = {}) => execFileSync(cmd, args, {stdio: 'inherit', env: {...process.env, ...env}});
const day = process.env.DAY || new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const dir = `queue/${day}`;
const publish = process.env.AUTO_PUBLISH === 'true';
const yes = publish ? ['--yes'] : [];
const chrome = process.env.CHROME_PATH ? [`--browser-executable=${process.env.CHROME_PATH}`] : [];
const repo = process.env.GITHUB_REPOSITORY || 'LucasCein/itera-instagram';
const branch = process.env.GITHUB_REF_NAME || 'main';
console.log(`Día ${day} · ${publish ? 'PUBLICANDO' : 'modo prueba'}`);
run('node', ['scripts/check.mjs']);
if (!existsSync(dir)) { console.log(`No hay contenido en ${dir}. Nada que hacer.`); process.exit(0); }
mkdirSync(`media/${day}`, {recursive: true});
const log = [];

// 1. Publicación de imagen
if (existsSync(`${dir}/post.json`)) {
  const jpg = `media/${day}/post.jpg`;
  run('npx', ['remotion', 'still', 'src/index.ts', 'Post', jpg, `--props=${dir}/post.json`, '--image-format=jpeg', '--jpeg-quality=92', ...chrome]);
  if (publish) {
    // Instagram necesita la imagen en una URL pública: la subimos al repo.
    run('git', ['add', jpg]);
    run('git', ['commit', '-m', `Imagen del ${day}`]);
    run('git', ['push']);
    await new Promise((r) => setTimeout(r, 15000));
  }
  const url = `https://raw.githubusercontent.com/${repo}/${branch}/${jpg}`;
  run('node', ['scripts/publish.mjs', 'image', url, `${dir}/post.txt`, ...yes]);
  log.push(`- ${day} imagen: ${url}`);
}

// 2. Reel
if (existsSync(`${dir}/reel.json`)) {
  let props = `${dir}/reel.json`;
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.ELEVENLABS_API_KEY || process.env.AZURE_SPEECH_KEY) {
    run('node', ['scripts/voice.mjs', props]);
    props = `${dir}/reel.voiced.json`;
  } else {
    console.log('Sin clave de voz: el Reel sale sin voz.');
  }
  // Música chill de fondo: si el día no eligió una, rota entre las de public/music.
  const pr = JSON.parse(readFileSync(props, 'utf8'));
  if (!pr.music) {
    const tracks = readdirSync('public/music').filter((f) => f.endsWith('.mp3')).sort();
    const n = Math.floor(Date.parse(day) / 86400000);
    pr.music = `music/${tracks[n % tracks.length]}`;
    props = props.replace(/\.json$/, '.music.json');
    writeFileSync(props, JSON.stringify(pr));
  }
  const mp4 = `out/${day}-reel.mp4`;
  run('npx', ['remotion', 'render', 'src/index.ts', 'Reel', mp4, `--props=${props}`, ...chrome]);
  run('node', ['scripts/publish.mjs', 'reel', mp4, `${dir}/reel.txt`, ...yes]);
  log.push(`- ${day} reel`);
}

if (publish) appendFileSync('published.md', log.join('\n') + '\n');
