// Material de la tienda pública de Curnuta para el carrusel «Un cuaderno, cuatro decisiones»: node scripts/feed/curnuta.mjs → public/estudio/feed/curnuta/
// Se usa la propia vista previa de la página (tapas, hojas y una foto propia de prueba). No se agrega nada al carrito.
import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync} from 'node:fs';
const {chromium} = createRequire('/opt/node22/lib/node_modules/')('playwright');
const O = 'public/estudio/feed/curnuta/';
mkdirSync(O, {recursive: true});
const b = await chromium.launch();
const p = await (await b.newContext({viewport: {width: 1500, height: 1100}, deviceScaleFactor: 2.5, locale: 'es-AR', acceptDownloads: true})).newPage();
await p.goto('https://www.curnuta.com/index.html?producto=cuaderno-a5', {waitUntil: 'load'});
await p.waitForTimeout(3500);
const vista = async (n) => {
  await p.waitForTimeout(1500);
  const d = p.waitForEvent('download', {timeout: 15000});
  await p.getByText('Descargar vista en PNG').click();
  await (await d).saveAs(`${O}${n}.png`);
};
const disenos = await p.evaluate(() => [...document.querySelectorAll('img')].filter((i) => i.src.includes('/disenos/')).map((i) => ({src: i.src.split('?')[0], t: i.closest('button,label,li')?.innerText ?? ''})));
for (const [i, d] of [...new Map(disenos.map((x) => [x.src, x])).values()].entries()) {
  const [tipo, datos] = await p.evaluate(async (u) => {
    const r = await (await fetch(u)).blob();
    return [r.type, await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(r); })];
  }, d.src);
  writeFileSync(`${O}diseno-${i}.${tipo.split('/')[1] ?? 'jpg'}`, Buffer.from(datos, 'base64'));
}
for (const t of ['Vinilo', 'Lirio', 'Tulipanes']) {
  await p.getByText(new RegExp(`^${t}`)).first().locator('xpath=ancestor::*[self::button or self::label or self::li][1]').click();
  await vista(t.toLowerCase());
}
await p.getByText('Con mi foto').first().click();
await p.waitForTimeout(800);
await p.screenshot({path: `${O}panel-foto.png`});
await p.locator('input[type=file]').first().setInputFiles('public/estudio/feed/fotos/perro.jpg');
await p.waitForTimeout(3500);
await p.screenshot({path: `${O}panel-foto2.png`});
await vista('perro').catch((e) => console.log(e.message.slice(0, 120)));
for (const t of ['Cuadriculadas', 'Punteadas', 'Lisas', 'Rayadas']) { await p.getByText(t, {exact: true}).first().click(); }
await p.screenshot({path: `${O}panel-hojas.png`});
await b.close();
