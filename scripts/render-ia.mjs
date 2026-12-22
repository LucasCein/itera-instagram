// Renderiza una composición hecha con recursos de estudio-ia, sin audio.
// node scripts/render-ia.mjs <Composicion> <salida.mp4> [--frames 0,60,120 para solo cuadros sueltos]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [id = 'PruebaEstudioIA', salida = `out/${id}.mp4`, flag, lista] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable});
if (flag === '--frames') {
  for (const fr of lista.split(',').map(Number)) {
    const out = salida.replace(/\.\w+$/, `-${fr}.jpg`);
    await renderStill({serveUrl, composition, frame: fr, output: out, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable});
    console.log(out);
  }
} else {
  let last = -1;
  await renderMedia({serveUrl, composition, browserExecutable, outputLocation: path.resolve(salida), codec: 'h264', crf: 17,
    pixelFormat: 'yuv420p', muted: true, concurrency: 4, imageFormat: 'jpeg', jpegQuality: 95,
    onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`${p * 10}%`); } }});
  console.log(salida);
}
