// Renderiza cada objeto dibujado con fondo transparente: node scripts/collage/objetos.mjs [nombres...] → out/collage/obj/<nombre>.png
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : ['mano', 'senala', 'celular', 'etiqueta', 'cuaderno', 'cajas', 'ticket', 'registradora', 'sello', 'reloj', 'calendario'];
fs.mkdirSync('out/collage/obj', {recursive: true});
for (const name of names) {
  const inputProps = {name};
  const composition = await selectComposition({serveUrl, id: 'ObjetoCollage', inputProps, browserExecutable});
  const output = path.resolve(`out/collage/obj/${name}.png`);
  await renderStill({serveUrl, composition, inputProps, output, browserExecutable, imageFormat: 'png'});
  console.log(output);
}
