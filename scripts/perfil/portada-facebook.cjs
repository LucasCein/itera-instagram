// Portada de la pagina de Facebook: node scripts/perfil/portada-facebook.cjs SALIDA.png
const {chromium} = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1536, height: 695}, deviceScaleFactor: 1});
  await p.goto('file://' + path.join(__dirname, 'portada-facebook.html'), {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path: process.argv[2], type: 'png'});
  await b.close();
})();
