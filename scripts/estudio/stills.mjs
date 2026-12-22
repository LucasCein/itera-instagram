import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [id, props, list, outdir] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = JSON.parse(props);
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
for (const fr of list.split(',').map(Number)) {
  await renderStill({serveUrl, composition, inputProps, frame: fr, output: `${outdir}/${fr}.jpg`, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, scale: 0.5});
}
