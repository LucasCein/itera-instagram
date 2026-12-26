// Paneles del demo público de Ceyba Interno (datos ficticios), a 3x, para el carrusel «Falta hierro». node scripts/feed/erp.mjs → public/estudio/feed/erp/
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
const {chromium} = createRequire('/opt/node22/lib/node_modules/')('playwright');
(async () => {
  const b = await chromium.launch();
  const O = 'public/estudio/feed/erp/';
  mkdirSync(O, {recursive: true});
  const c = await b.newContext({locale: 'es-AR', viewport: {width: 1180, height: 1600}, deviceScaleFactor: 3});
  const p = await c.newPage();
  await p.goto('https://erp.lucascein.dev/demo', {waitUntil: 'load'});
  await p.waitForTimeout(2500);
  await p.getByText('Explorar la demo').first().click();
  await p.waitForTimeout(5000);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  const ir = async (u) => {
    await p.goto('https://erp.lucascein.dev' + u, {waitUntil: 'domcontentloaded', timeout: 20000}).catch(() => {});
    await p.waitForTimeout(3500);
  };
  const clip = (n, x, y, w, h) => p.screenshot({path: O + n + '.png', clip: {x, y, width: w, height: h}});
  await ir('/dashboard');
  await clip('alertas', 274, 292, 892, 114);
  await clip('stock', 766, 686, 392, 476);
  await clip('cheques', 766, 1176, 392, 296);
  await ir('/purchase-orders');
  await clip('ordenes', 274, 320, 890, 840);
  await ir('/stock/deliveries');
  await clip('obras', 274, 830, 890, 620);
  await b.close();
})();
