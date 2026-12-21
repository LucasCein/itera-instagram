// Renderiza un Still: node scripts/beto/still.mjs <id> <salida.jpg> [frame] [props-json]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [id, out, frame = '0', props = '{}'] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = JSON.parse(props);
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
await renderStill({serveUrl, composition, inputProps, frame: Number(frame), output: path.resolve(out), browserExecutable, imageFormat: 'jpeg', jpegQuality: 88});
console.log(out);
