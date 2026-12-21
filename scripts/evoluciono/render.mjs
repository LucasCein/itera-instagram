// Renderiza el Reel 3D en evoluciono: node scripts/evoluciono/render.mjs [salida.mp4]
// En máquinas sin acceso a remotion.media, pasá BROWSER=/ruta/a/chrome-headless-shell.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const output = path.resolve(process.argv[2] ?? 'out/evoluciono/itera-evoluciono.mp4');
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {showSafeZone: false, withAudio: true};
const chromiumOptions = {};
const composition = await selectComposition({serveUrl, id: 'Evoluciono', inputProps, browserExecutable, chromiumOptions});
let last = -1;
await renderMedia({
  serveUrl, composition, inputProps, browserExecutable, chromiumOptions, outputLocation: output, timeoutInMilliseconds: 120000,
  codec: 'h264', crf: 18, pixelFormat: 'yuv420p', audioCodec: 'aac', audioBitrate: '256k',
  x264Preset: 'slow', concurrency: 4, imageFormat: 'jpeg', jpegQuality: 95,
  onProgress: ({progress}) => {
    const p = Math.floor(progress * 10);
    if (p !== last) { last = p; console.log(`${p * 10}%`); }
  },
});
console.log(output);
