// Texturas de «03:12 · Madrugada» → out/madrugada/tex/*.png (y la pantalla de la notebook como secuencia)
// Uso: node scripts/estudio/madrugada_tex.mjs [pantalla]   (con "pantalla" renderiza también la secuencia de la UI)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const browserExecutable = process.env.BROWSER;
const out = path.resolve('out/madrugada/tex');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const still = async (id, file, inputProps = {}, frame = 0) => {
  const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
  await renderStill({serveUrl, composition, inputProps, frame, output: path.join(out, file), imageFormat: 'png', browserExecutable});
};
await still('MadFactura', 'factura.png');
await still('MadEtiqueta', 'etiqueta-340.png', {n: 340});
await still('MadEtiqueta', 'etiqueta-328.png', {n: 328});
await still('MadRotulo', 'rotulo.png');
await still('MadReloj', 'reloj.png');
await still('MadPizarra', 'pizarra.png');
// estados fijos de la pantalla para style frames
await still('MadPantalla', 'pantalla-pedido.png', {modo: 'pedidos', t: 2.6});
await still('MadPantalla', 'pantalla-flujo.png', {modo: 'pedidos', t: 8.5});
await still('MadPantalla', 'pantalla-chat.png', {modo: 'chat', t: 7});
await still('MadPantalla', 'pantalla-resumen.png', {modo: 'resumen', t: 15});
// reloj LED: 03:12 y la corrida hasta 09:00 (un cuadro por cada paso de 6 minutos)
fs.mkdirSync(path.join(out, 'led'), {recursive: true});
const pasos = [];
for (let m = 3 * 60 + 12; m <= 9 * 60; m += 6) pasos.push(m);
if (pasos[pasos.length - 1] !== 540) pasos.push(540);
for (const m of [...pasos, 193, 194]) {
  const hm = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  await still('MadLed', `led/${m}.png`, {hm});
}
console.log(out);
