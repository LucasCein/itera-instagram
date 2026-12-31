// Renderiza publicaciones e historias a JPG.
//   node scripts/feed/render.mjs <pieza> <carpeta> [--previa]        una lámina → post.jpg; varias → carrusel-1.jpg, carrusel-2.jpg… en ese orden
//   node scripts/feed/render.mjs historias DIA[/hN] [DIA…] [--previa]     las de src/feed/historias/ → queue/DIA/historiaN.jpg, o .mp4 si es de video
//      DIA/h4 saca solo esa: sirve cuando el material de las otras (que no se commitea) no está en esta máquina.
//      Las que llevan "sticker" en historias/DIA.json van a /tmp/manuales/: las sube Lucas a mano y no salen solas.
//   node scripts/feed/render.mjs destacadas <carpeta>                portadas de las historias destacadas
// --previa arma /tmp/hoja.jpg para revisar. Usa una entrada propia (src/feed/entrada.tsx) y copia solo lo que hace falta: tarda segundos.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const previa = process.argv.includes('--previa');
const [pieza, ...resto] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!pieza || !resto.length) throw new Error('Uso: node scripts/feed/render.mjs <pieza> <carpeta> [--previa] · render.mjs historias DIA… [--previa]');
const browserExecutable = process.env.BROWSER || (existsSync('/opt/pw-browsers') ? readdirSync('/opt/pw-browsers').filter((d) => d.startsWith('chromium_headless_shell-'))
  .map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find(existsSync) : null) || null;
const pub = mkdtempSync(join(tmpdir(), 'feed-pub-'));
for (const c of ['fonts', 'projects', 'sets', 'estudio/feed', 'estudio/fondos', 'estudio/festivas', 'estudio/bruno', ...(pieza === 'historias' ? ['music'] : [])]) if (existsSync(`public/${c}`)) cpSync(`public/${c}`, join(pub, c), {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/feed/entrada.tsx', publicDir: pub});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, logLevel: 'error'});
const comun = {logLevel: 'error', serveUrl, browserExecutable, puppeteerInstance};
const salidas = [];
const sacar = async (id, inputProps, output) => {
  const composition = await selectComposition({...comun, id, inputProps});
  await renderStill({...comun, composition, output, inputProps, imageFormat: 'jpeg', jpegQuality: 93});
  salidas.push(output);
  console.log(output);
};
/** Grabaciones de pantalla: el formato que pide Instagram para historias (H.264, AAC, índice al principio). */
const filmar = async (clave, output) => {
  const inputProps = {clave}, crudo = join(tmpdir(), `historia-${process.pid}.mp4`);
  const composition = await selectComposition({...comun, id: 'HistoriaVideo', inputProps});
  await renderMedia({...comun, composition, inputProps, codec: 'h264', crf: 19, pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 92, audioCodec: 'aac', outputLocation: crudo});
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', crudo, '-c', 'copy', '-movflags', '+faststart', output]);
  const cuadro = `/tmp/${clave.replace('/', '-')}.jpg`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String((composition.durationInFrames / 30) * 0.8), '-i', output, '-frames:v', '1', cuadro]);
  salidas.push(cuadro);
  console.log(output);
};
try {
  if (pieza === 'historias') {
    const {props} = await selectComposition({...comun, id: 'Historia', inputProps: {}});
    for (const [dia, solo] of resto.map((r) => r.split('/'))) {
      const ficha = JSON.parse(readFileSync(`historias/${dia}.json`, 'utf8'));
      for (const clave of props.claves.filter((c) => c.startsWith(`${dia}/`) && (!solo || c === `${dia}/${solo}`))) {
        const h = clave.split('/')[1];
        if (!ficha[h]) throw new Error(`Falta ${h} en historias/${dia}.json`);
        const dir = ficha[h].sticker ? '/tmp/manuales' : `queue/${dia}`;
        mkdirSync(dir, {recursive: true});
        const base = join(dir, ficha[h].sticker ? `${dia}-${h}` : h.replace('h', 'historia'));
        if (ficha[h].video) await filmar(clave, `${base}.mp4`);
        else await sacar('Historia', {clave}, `${base}.jpg`);
      }
    }
  } else if (pieza === 'destacadas') {
    mkdirSync(resto[0], {recursive: true});
    const {props} = await selectComposition({...comun, id: 'Destacada', inputProps: {}});
    for (const nombre of props.nombres) await sacar('Destacada', {nombre}, join(resto[0], `${nombre}.jpg`));
  } else {
    const [dir] = resto;
    mkdirSync(dir, {recursive: true});
    const {props} = await selectComposition({...comun, id: 'Feed', inputProps: {pieza, lamina: 0}});
    for (const f of readdirSync(dir)) if (/^(post|carrusel-\d+)\.jpg$/.test(f)) rmSync(join(dir, f));
    for (let lamina = 0; lamina < props.total; lamina++) await sacar('Feed', {pieza, lamina}, join(dir, props.total === 1 ? 'post.jpg' : `carrusel-${lamina + 1}.jpg`));
  }
  if (previa) execFileSync('montage', [...salidas, '-resize', '620x', '-geometry', '+10+10', '-tile', `${Math.min(pieza === 'historias' ? 5 : 4, salidas.length)}x`, '/tmp/hoja.jpg']);
} finally {
  await puppeteerInstance.close({silent: true}).catch(() => {});
  rmSync(pub, {recursive: true, force: true});
  rmSync(serveUrl, {recursive: true, force: true});
}
