// Renderiza las dos historias de un día: node scripts/historias.mjs AAAA-MM-DD [--foto]
// Salida: out/historias/AAAA-MM-DD-h1.mp4 y -h2.mp4 (con --foto, un PNG de control de cada una).
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const [dia, modo] = process.argv.slice(2);
const datos = JSON.parse(readFileSync(`historias/${dia}.json`, 'utf8'));
const chrome = process.env.BROWSER ? [`--browser-executable=${process.env.BROWSER}`] : [];
mkdirSync('out/historias', {recursive: true});
for (const [id, h] of Object.entries(datos)) {
  const base = `out/historias/${dia}-${id}`;
  writeFileSync(`${base}.json`, JSON.stringify(h.props));
  const args = modo === '--foto' ? ['still', 'src/index.ts', 'Historia', `${base}.png`, '--frame=130'] : ['render', 'src/index.ts', 'Historia', `${base}.mp4`, '--codec=h264', '--crf=17', '--concurrency=3', '--muted'];
  execFileSync('npx', ['remotion', ...args, `--props=${base}.json`, ...chrome], {stdio: ['ignore', 'ignore', 'inherit']});
  console.log(`${base}.${modo === '--foto' ? 'png' : 'mp4'}`);
}
