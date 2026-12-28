// Fotogramas sueltos de una composición: node scripts/estudio/frames.mjs <Composicion> <seg> <seg> ...
// → out/estudio/<Composicion>/fNNNN.jpg (mitad de resolución).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [id, ...secs] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: process.env.PUBLICO || undefined});
const inputProps = JSON.parse(process.env.PROPS || '{}');
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
const scale = Number(process.env.SCALE || 0.5);
const q = Number(process.env.Q || 85);
// Cuatro a la vez: una hoja de cuadros tarda lo que tarda el más pesado.
const cola = [...secs];
await Promise.all(Array.from({length: Number(process.env.CONC || 4)}, async () => {
  for (let s = cola.shift(); s !== undefined; s = cola.shift()) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
    const output = path.resolve(`out/estudio/${id}/f${String(frame).padStart(4, '0')}.jpg`);
    await renderStill({serveUrl, composition, inputProps, frame, output, browserExecutable, imageFormat: 'jpeg', jpegQuality: q, scale,
      chromiumOptions: {gl: process.env.GL || undefined}, timeoutInMilliseconds: 120000});
    console.log(output);
  }
}));
