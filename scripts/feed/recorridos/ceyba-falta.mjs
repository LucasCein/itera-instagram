// Ceyba Interno (demo pública, datos ficticios): del «1» en rojo del tablero al artículo que falta. No se modifica nada.
export default async (g) => {
  const {p} = g;
  await p.goto('https://erp.lucascein.dev/demo', {waitUntil: 'load'});
  await p.waitForTimeout(2500);
  await p.getByText('Explorar la demo').first().click();
  await p.waitForTimeout(5000);
  const limpiar = async () => {                                 // guía y novedades que la demo muestra al entrar
    for (let i = 0; i < 3; i++) {
      const b = p.getByRole('button', {name: /entendido|cerrar/i}).locator('visible=true').first();
      if (await b.count()) await b.click().catch(() => {});
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
    }
    // el globo de ayuda de la demo tapa los números
    await p.addStyleTag({content: '[class*="fixed"][class*="bottom"][class*="right"]{visibility:hidden!important}'});
  };
  const baja = async (loc, seg, altura) => {
    const h = await loc.elementHandle();
    const pasos = Math.round(seg * 30);
    const [a, z] = await h.evaluate((e, alt) => {
      let s = e.parentElement;
      while (s && !(s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
      window.__s = s || document.scrollingElement;
      return [window.__s.scrollTop, window.__s.scrollTop + e.getBoundingClientRect().top - innerHeight * alt];
    }, altura);
    for (let i = 1; i <= pasos; i++) {
      const t = i / pasos, k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      await p.evaluate((y) => { window.__s.scrollTop = y; }, a + (z - a) * k);
      await g.quieto(1 / 30);
    }
  };
  await g.abrir('https://erp.lucascein.dev/dashboard');
  await limpiar();
  await g.quieto(0.7);
  const uno = p.getByText('Artículos sin stock').first();
  await baja(uno, 0.9, 0.42);
  g.marca('uno');
  await g.quieto(1.2);
  const b = await uno.boundingBox();
  await p.evaluate(([x, y]) => Object.assign(document.getElementById('dedo').style, {left: x + 'px', top: y + 'px', opacity: 1}), [b.x + b.width / 2, b.y]);
  await g.quieto(0.35);
  g.marca('toque');
  await uno.click();
  await p.waitForTimeout(3500);
  await limpiar();
  await p.evaluate(() => { const d = document.getElementById('dedo'); if (d) d.style.opacity = 0; });
  await baja(p.getByText('Malla electrosoldada Q188').locator('visible=true').first(), 1.1, 0.3);
  g.marca('malla');
  await g.quieto(3.4);
};
