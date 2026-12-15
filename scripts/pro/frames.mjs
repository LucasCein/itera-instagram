// Fotogramas de revisión de un Reel premium: node scripts/pro/frames.mjs props.json salida.png [cuadros por escena]
// Arma una hoja con varios cuadros de cada escena para revisar composición y legibilidad.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {readFileSync, mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
import {layout} from '../../src/pro/timing.js';

const [, , propsFile, out, perArg] = process.argv;
const props = JSON.parse(readFileSync(propsFile, 'utf8'));
const per = Number(perArg || 2);
const lay = layout(props.scenes);
const frames = [];
lay.forEach((l) => { for (let k = 1; k <= per; k++) frames.push(Math.round(l.from + (l.dur * k) / (per + 0.6))); });
const dir = '/tmp/profr';
rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'ReelPro', inputProps: props, browserExecutable});
const files = [];
for (const frame of frames) {
  const output = `${dir}/f${String(frame).padStart(4, '0')}.png`;
  await renderStill({serveUrl, composition, frame, output, inputProps: props, scale: 0.4, browserExecutable});
  files.push(output);
}
execFileSync('python3', ['scripts/campaign/sheet.py', out, ...files]);
console.log(out, frames.join(' '));
