// Saca fotogramas sueltos de la campaña para revisarlos: node scripts/campaign/frames.mjs 30 200 650 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const frames = process.argv.slice(2).map(Number);
const outDir = path.resolve('out/frames');
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {showSafeZone: process.env.SAFE === '1', withAudio: false};
const browserExecutable = process.env.BROWSER || undefined;
const composition = await selectComposition({serveUrl, id: 'CampanaCopiarPegar', inputProps, browserExecutable});
for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, '0')}.png`);
  await renderStill({serveUrl, composition, frame, output, inputProps, scale: 0.5, browserExecutable});
  console.log(output);
}
