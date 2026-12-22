// Renderiza las dos historias de un día: node scripts/historias.mjs AAAA-MM-DD [--foto]
// Con --foto deja queue/AAAA-MM-DD/historia1.jpg y historia2.jpg, que se publican solas a las 12:00 y a las 19:00.
// Sin --foto: out/historias/AAAA-MM-DD-h1.mp4 y -h2.mp4.
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const [dia, modo] = process.argv.slice(2);
const datos = JSON.parse(readFileSync(`historias/${dia}.json`, 'utf8'));
const chrome = process.env.BROWSER ? [`--browser-executable=${process.env.BROWSER}`] : [];
mkdirSync('out/historias', {recursive: true});
if (modo === '--foto') mkdirSync(`queue/${dia}`, {recursive: true});
for (const [id, h] of Object.entries(datos)) {
  const foto = `queue/${dia}/${id.replace(/^h/, 'historia')}.jpg`;
  const base = `out/historias/${dia}-${id}`;
  writeFileSync(`${base}.json`, JSON.stringify(h.props));
  const args = modo === '--foto' ? ['still', 'src/index.ts', 'Historia', foto, '--frame=130', '--image-format=jpeg', '--jpeg-quality=92'] : ['render', 'src/index.ts', 'Historia', `${base}.mp4`, '--codec=h264', '--crf=17', '--concurrency=3', '--muted'];
  execFileSync('npx', ['remotion', ...args, `--props=${base}.json`, ...chrome], {stdio: ['ignore', 'ignore', 'inherit']});
  console.log(modo === '--foto' ? foto : `${base}.mp4`);
}
