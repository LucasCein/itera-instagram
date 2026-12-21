// Fotogramas sueltos: node scripts/evoluciono/frames.mjs 1.2 4.5 ...  (segundos) → out/evoluciono/
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const browserExecutable = process.env.BROWSER || undefined;
const chromiumOptions = {};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {withAudio: false};
const composition = await selectComposition({serveUrl, id: 'Evoluciono', inputProps, browserExecutable, chromiumOptions});
for (const s of process.argv.slice(2)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 60));
  const output = path.resolve(`out/evoluciono/f${String(frame).padStart(4, '0')}.jpg`);
  await renderStill({serveUrl, composition, inputProps, frame, output, browserExecutable, chromiumOptions, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5, timeoutInMilliseconds: 60000});
  console.log(output);
}
