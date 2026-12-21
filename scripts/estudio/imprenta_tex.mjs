// Texturas de «Hecha a mano» → out/imprenta/tex/{web,pliego}.png. Antes: bash scripts/estudio/productos.sh
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const browserExecutable = process.env.BROWSER;
const out = path.resolve('out/imprenta/tex');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const [id, file] of [['ImpWeb', 'web.png'], ['ImpPliego', 'pliego.png']]) {
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  await renderStill({serveUrl, composition, frame: 0, output: path.join(out, file), imageFormat: 'png', browserExecutable});
}
// clisé = solo el área impresa del pliego (sin márgenes ni marcas de registro)
const {execFileSync} = await import('node:child_process');
execFileSync('python3', ['-c', `from PIL import Image; Image.open('${out}/pliego.png').crop((90, 70, 1690, 1070)).save('${out}/clise.png')`]);
console.log(out);
