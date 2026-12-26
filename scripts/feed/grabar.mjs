// Graba la pantalla de una página real, cuadro por cuadro (30 por segundo), para las historias en video.
//   node scripts/feed/grabar.mjs <nombre> [ancho=390] [alto=560]     recorridos: scripts/feed/recorridos/<nombre>.mjs
// Deja public/estudio/feed/grabaciones/<nombre>/0001.jpg… (no se commitean). Es la página de verdad: se navega como un visitante,
// sin cargar datos de nadie ni terminar compras.
import {createRequire} from 'node:module';
import {mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const {chromium} = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [nombre, ancho = 390, alto = 560] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const {default: recorrido} = await import(resolve(`scripts/feed/recorridos/${nombre}.mjs`));
const dir = `public/estudio/feed/grabaciones/${nombre}`;
rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});

const nav = await chromium.launch();
const ctx = await nav.newContext({locale: 'es-AR', viewport: {width: +ancho, height: +alto}, deviceScaleFactor: 1080 / ancho, isMobile: +ancho < 700, hasTouch: true});
const p = await ctx.newPage();
let n = 0;
const marcas = {};
const CUADRO = 1000 / 30;
const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const sacar = async () => { writeFileSync(`${dir}/${String(++n).padStart(4, '0')}.jpg`, await p.screenshot({type: 'jpeg', quality: 90})); };
const g = {
  p,
  marca: (k) => { marcas[k] = n; },
  abrir: async (url) => {
    await p.goto(url, {waitUntil: 'load'});
    await p.waitForTimeout(3500);
    await p.evaluate(() => {
      const d = document.createElement('div');
      d.id = 'dedo';
      d.style.cssText = 'position:fixed;left:-99px;top:-99px;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(20,16,24,.28);border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 10px rgba(0,0,0,.3);z-index:2147483647;pointer-events:none;opacity:0';
      document.documentElement.append(d);
      document.documentElement.style.scrollBehavior = 'auto';
    });
  },
  quieto: async (seg) => {
    await sacar();
    const u = `${dir}/${String(n).padStart(4, '0')}.jpg`;
    const {copyFileSync} = await import('node:fs');
    for (let i = 1; i < seg * 30; i++) copyFileSync(u, `${dir}/${String(++n).padStart(4, '0')}.jpg`);
  },
  /** Cuadros reales mientras la página se mueve sola: se adelanta cada animación un cuadro por captura, hasta que terminan. */
  mirar: async (seg) => {
    for (let i = 0; i < seg * 30; i++) {
      const quedan = await p.evaluate((ms) => document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime < 1e5 && a.playState !== 'finished')
        .map((a) => { a.pause(); a.currentTime = Math.min(a.effect.getComputedTiming().endTime, (a.currentTime ?? 0) + ms); if (a.currentTime >= a.effect.getComputedTiming().endTime) a.finish(); }).length, CUADRO);
      await sacar();
      if (!quedan) break;
    }
  },
  ir: async (destino, seg, altura = 0.22) => {
    const desde = await p.evaluate(() => scrollY);
    const hasta = typeof destino === 'number' ? destino : await destino.evaluate((e, a) => e.getBoundingClientRect().top + scrollY - a, alto * altura);
    for (let i = 1; i <= seg * 30; i++) { await p.evaluate((y) => scrollTo(0, y), desde + (hasta - desde) * suave(i / (seg * 30))); await sacar(); }
  },
  tocar: async (loc, seg = 0.6) => {
    const b = await loc.boundingBox();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    for (let i = 1; i <= 9; i++) { await p.evaluate(([x, y, o, s]) => { const d = document.getElementById('dedo'); Object.assign(d.style, {left: x + 'px', top: y + 'px', opacity: o, transform: `scale(${s})`}); }, [x, y, Math.min(1, i / 5), i < 7 ? 1.25 - i * 0.03 : 0.85]); await sacar(); }
    await loc.click();
    const f = Math.round(seg * 30);
    for (let i = 0; i < f; i++) { await p.evaluate((o) => { document.getElementById('dedo').style.opacity = o; }, Math.max(0, 1 - i / 7)); await sacar(); }
  },
};
try {
  await recorrido(g);
  writeFileSync(`${dir}/marcas.json`, JSON.stringify({cuadros: n, ancho: +ancho, alto: +alto, marcas}, null, 1));
  console.log(`${nombre}: ${n} cuadros (${(n / 30).toFixed(1)} s)`, JSON.stringify(marcas));
} finally { await nav.close(); }
