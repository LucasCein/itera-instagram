// Render final: node scripts/estudio/render.mjs <Composicion> [salida.mp4]
// SCALE=0.5 para un animatic rápido. AUDIO=1 incluye el sonido (AAC). PROPS='{...}' para inputProps. RANGO=548-825 rehace solo esos cuadros. BROWSER=/ruta/a/chrome-headless-shell si remotion.media está bloqueado.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [id, out] = process.argv.slice(2);
const output = path.resolve(out ?? `out/estudio/${id}.mp4`);
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: process.env.PUBLICO || undefined});
process.on("exit", () => fs.rmSync(serveUrl, {recursive: true, force: true})); // cada bundle copia todo public/ (varios GB)
const inputProps = JSON.parse(process.env.PROPS || '{}');
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
let last = -1;
await renderMedia({
  serveUrl, composition, inputProps, browserExecutable, outputLocation: output, timeoutInMilliseconds: 180000,
  chromiumOptions: {gl: process.env.GL || undefined},
  frameRange: process.env.RANGO ? process.env.RANGO.split('-').map(Number) : null,
  codec: 'h264', crf: 17, pixelFormat: 'yuv420p', x264Preset: 'slow', muted: !process.env.AUDIO, audioCodec: 'aac', audioBitrate: '192k',
  concurrency: Number(process.env.CONC || 3), imageFormat: 'jpeg', jpegQuality: 95, scale: Number(process.env.SCALE || 1),
  onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`${p * 10}%`); } },
});
console.log(output);
