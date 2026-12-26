// Portada de los Reels: node scripts/portada.mjs DIA [DIA…]   → queue/DIA/portada.jpg (Reel de las 12:00)
// Los datos de cada una están en historias/portadas.json: segundo del video que sirve de fondo, título y estilo de letra.
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, statSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const datos = JSON.parse(readFileSync('historias/portadas.json', 'utf8'));
const dias = process.argv.slice(2);
mkdirSync('out/portadas/estudio', {recursive: true});
for (const d of dias) {
  if (!datos[d]) throw new Error(`Falta ${d} en historias/portadas.json`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(datos[d].seg), '-i', `queue/${d}/reel.mp4`, '-frames:v', '1', '-q:v', '2', `out/portadas/${d}.jpg`]);
}
// Carpeta pública mínima (fuentes y fondos): copiar public/ entera ocupa más de 1 GB.
execFileSync('cp', ['-r', 'public/fonts', 'out/portadas/']);
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`, publicDir: `${process.cwd()}/out/portadas`});
const browserExecutable = process.env.BROWSER || undefined;
for (const d of dias) {
  const {seg, ...resto} = datos[d];
  const inputProps = {...resto, fondo: `${d}.jpg`};
  const composition = await selectComposition({serveUrl, id: 'Portada', inputProps, browserExecutable});
  const output = `queue/${d}/portada.jpg`;
  await renderStill({serveUrl, composition, inputProps, output, imageFormat: 'jpeg', jpegQuality: 92, browserExecutable});
  if (statSync(output).size > 8e6) throw new Error(`${output} pesa más de 8 MB: Instagram no la acepta`);
  console.log(output);
}
execFileSync('rm', ['-rf', serveUrl]);
