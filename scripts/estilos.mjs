// Renderiza los cuadros de muestra de estilos: node scripts/estilos.mjs → out/estilos/*.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const estilo of ['diario', 'libreta', 'collage', 'retro', 'iso', 'suizo']) {
  const inputProps = {estilo, label: true};
  const composition = await selectComposition({serveUrl, id: 'EstiloMuestra', inputProps, browserExecutable});
  const output = path.resolve(`out/estilos/${estilo}.jpg`);
  await renderStill({serveUrl, composition, inputProps, output, browserExecutable, imageFormat: 'jpeg', jpegQuality: 90});
  console.log(output);
}
