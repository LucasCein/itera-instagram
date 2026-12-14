// Saca capturas (celular y escritorio, página entera) de los proyectos para los videos.
// Uso: node scripts/shots.mjs   (lee proyectos.json y guarda en public/projects/)
import {chromium} from 'playwright';
import {readFileSync, mkdirSync} from 'node:fs';
const list = JSON.parse(readFileSync('proyectos.json', 'utf8'));
mkdirSync('public/projects', {recursive: true});
const browser = await chromium.launch();
for (const p of list) {
  for (const [kind, vp] of [['movil', {width: 390, height: 844}], ['web', {width: 1280, height: 800}]]) {
    const page = await browser.newPage({viewport: vp, deviceScaleFactor: kind === 'movil' ? 2 : 1, locale: 'es-AR'});
    try {
      await page.goto(p.url, {waitUntil: 'networkidle', timeout: 45000});
      await page.waitForTimeout(2500);
      // baja de a poco para que carguen las imágenes diferidas
      for (let y = 0; y < 6000; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(200); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
      await page.screenshot({path: `public/projects/${p.id}-${kind}.jpg`, fullPage: true, type: 'jpeg', quality: 80, clip: undefined});
      console.log('ok', p.id, kind);
    } catch (e) { console.log('falló', p.id, kind, e.message); }
    await page.close();
  }
}
await browser.close();
