// Fotogramas sueltos para revisar: node scripts/maquina/frames.mjs 1.2 4.5 ...  (segundos) → out/maquina/
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {withAudio: false, showSafeZone: process.env.SAFE === '1'};
const composition = await selectComposition({serveUrl, id: 'LaMaquina', inputProps, browserExecutable});
for (const s of process.argv.slice(2)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 60));
  const output = path.resolve(`out/maquina/f${String(frame).padStart(4, '0')}.jpg`);
  await renderStill({serveUrl, composition, inputProps, frame, output, browserExecutable, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5});
  console.log(output);
}
