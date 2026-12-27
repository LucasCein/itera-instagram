// Ceyba Interno (demo pública, datos ficticios): de las 140 bolsas de cemento a su orden de compra, en un toque. No se modifica nada.
const oc0 = (p) => p.getByText('OC directa · OC-2394').first().waitFor({timeout: 20000});
export default async (g) => {
  const {p} = g;
  await p.goto('https://erp.lucascein.dev/demo', {waitUntil: 'load'});
  await p.waitForTimeout(2500);
  await p.getByText('Explorar la demo').first().click();
  await p.waitForTimeout(5000);
  await g.abrir('https://erp.lucascein.dev/stock/deliveries');
  for (let i = 0; i < 3; i++) {                                 // guía y novedades que la demo muestra al entrar
    const b = p.getByRole('button', {name: /entendido|cerrar/i}).locator('visible=true').first();
    if (await b.count()) await b.click().catch(() => {});
    await p.keyboard.press('Escape');
    await p.waitForTimeout(700);
  }
  if (!p.url().includes('deliveries')) await g.abrir('https://erp.lucascein.dev/stock/deliveries');
  await oc0(p);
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
  const oc = p.getByText('OC directa · OC-2394').first();
  await g.quieto(0.5);
  await baja(p.getByText('140', {exact: false}).filter({hasText: /BOLSA/i}).locator('visible=true').last(), 1.1, 0.42);
  g.marca('bolsas');
  await g.quieto(1.2);
  g.marca('toque');
  const b = await oc.boundingBox();
  await p.evaluate(([x, y]) => Object.assign(document.getElementById('dedo').style, {left: x + 'px', top: y + 'px', opacity: 1}), [b.x + b.width / 2, b.y + b.height / 2]);
  await g.quieto(0.3);
  await oc.click();
  await p.waitForTimeout(3500);
  await p.evaluate(() => { const d = document.getElementById('dedo'); if (d) d.style.opacity = 0; });
  g.marca('orden');
  await g.quieto(1);
  for (const [m, t] of [['solicito', 'SOLICITÓ'], ['items', 'Compra registrada por ítem']]) {
    await baja(p.getByText(new RegExp('^' + t + '$', 'i')).locator('visible=true').first(), 0.8, m === 'items' ? 0.3 : 0.42);
    g.marca(m);
    await g.quieto(0.8);
  }
  // la tabla se corre con el dedo hasta el subtotal
  const tabla = await p.getByText('MAT-001').locator('visible=true').first().elementHandle();
  const max = await tabla.evaluate((e) => { let s = e.parentElement; while (s && s.scrollWidth <= s.clientWidth + 20) s = s.parentElement; window.__t = s; return s ? s.scrollWidth - s.clientWidth : 0; });
  for (let i = 1; i <= 24; i++) {
    const k = i / 24;
    await p.evaluate((x) => { if (window.__t) window.__t.scrollLeft = x; }, max * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2) * 0.72);
    await g.quieto(1 / 30);
  }
  g.marca('precio');
  await g.quieto(1);
};
